import * as T from 'three'
import {litVariant} from './sun-shadow.ts'

// The lit shader's cost is set by what is compiled into it, not only by what runs: a light
// that is off but present, or the cabin sun map and street-light terms in a tunnel, slow
// every pixel (about 8 ms of 35 on the elevated cab). So a light that has been dark for a
// while is hidden (which drops it from the program and from the shadow pass), and the
// near-sun and structure-light code is compiled out where it cannot apply.
//
// A different program must never be built in the middle of a frame. Three keeps every
// program a material has used, so a state that was compiled once can be re-entered at once.
// A new state is compiled in the background first (KHR_parallel_shader_compile), the frames
// keep drawing the current state, and the switch is made when the programs are linked.
// Loading compiles the full state (everything on), so lighting that returns (a headlamp
// entering a tunnel, a saloon light on a camera change) goes back to a state that is ready;
// the lean states are built one program at a time, a few frames apart, as they are wanted.

type Flags={near:boolean,structure:boolean}
export type LitWant=Flags&{/** a state change is expected soon (portal ahead): hold the full state */soon:boolean}

/** Seconds a light must stay dark, and a branch unused, before it is dropped. */
const hold=2
/** Per group (see world.ts), where it should be longer: the platform lamps go dark between every two stations. */
const holds=[hold,hold,8]
// OFF BY DEFAULT. Building the other program in the background (compile + link) is not
// enough on Metal/ANGLE: the first frame that draws a program in a new state also pays for
// its GPU pipeline, which only a draw can create. With a few hundred lit programs that is a
// single frame of 0.4 to 13 s (zero programs compiled in it), whichever group is switched:
// the compiled-out near-sun/structure code (5.9 s in a tunnel ride), the headlamp+fill group
// (10 s), the bounce light (13 s), the platform lamps (1.5 s). The baseline (everything
// always compiled in) never has that frame. Turn a switch on only together with a way to
// draw every program of the new state once before it is shown.
/** Which groups may be dropped at all (a group not listed keeps its lights in the program). */
export const droppable:boolean[]=[false,false,false]
/** Whether the near-sun and structure-light code may be compiled out. */
export const compileOut={near:false,structure:false}
const active=()=>droppable.some(Boolean)||compileOut.near||compileOut.structure

export class LitVariants{
  private applied:Flags={near:true,structure:true}
  private ready=new Set<string>()
  private idle=new Map<unknown,number>()
  private busy=false
  private first=true
  private stopped=false
  private renderer:T.WebGLRenderer
  private scene:T.Scene
  private compileTarget:(run:()=>void)=>void
  private lastFrame:()=>{object:T.Object3D,material:T.Material}[]
  constructor(renderer:T.WebGLRenderer,scene:T.Scene,compileTarget:(run:()=>void)=>void,lastFrame:()=>{object:T.Object3D,material:T.Material}[]){
    this.renderer=renderer;this.scene=scene;this.compileTarget=compileTarget;this.lastFrame=lastFrame
  }

  private key(f:Flags,on:readonly boolean[]){
    return (f.near?'n':'-')+(f.structure?'s':'-')+on.map(v=>v?'1':'0').join('')
  }
  private dwell(id:unknown,wanted:boolean,now:number,wait=hold){
    if(wanted){this.idle.delete(id);return true}
    const since=this.idle.get(id)??(this.idle.set(id,now),now)
    return now-since<wait
  }

  /**
   * Call once per frame, after the lights' intensities are set and before drawing. `groups`
   * are lights that go dark together (a group is dropped only when all of its lights are
   * dark), which keeps the number of different programs small.
   */
  update(now:number,camera:T.Camera,groups:readonly (readonly T.Light[])[],want:LitWant){
    if(this.stopped||!active())return
    const t=now/1e3
    // Loading drew everything in the default full state, so that is the one compiled state;
    // the lean state is built in the background from here, not on the first frame.
    if(this.first){this.first=false;this.ready.add(this.key({near:true,structure:true},groups.map(()=>true)))}
    this.camera=camera
    if(this.job&&--this.rest<=0)this.step()
    // Dropping waits for `hold` seconds of disuse; adding is immediate. Ahead of a portal the
    // full state is wanted, which has long been compiled.
    const full=want.soon
    const on=groups.map((g,i)=>full||!(droppable[i]??true)||this.dwell(i,g.some(l=>l.intensity>0),t,holds[i]??hold))
    const flags:Flags=full?{near:true,structure:true}:{
      near:!compileOut.near||this.dwell('near',want.near,t),structure:!compileOut.structure||this.dwell('structure',want.structure,t)
    }
    const target=this.key(flags,on),current=this.key(this.applied,groups.map(g=>g[0].visible))
    if(target===current)return
    if(this.ready.has(target))this.apply(groups,on,flags)
    else if(!this.busy)this.build(groups,on,flags,target)
  }

  private apply(groups:readonly (readonly T.Light[])[],on:boolean[],flags:Flags){
    groups.forEach((g,i)=>{for(const l of g)l.visible=on[i]})
    const changed=flags.near!==litVariant.near||flags.structure!==litVariant.structure
    litVariant.near=this.applied.near=flags.near
    litVariant.structure=this.applied.structure=flags.structure
    // The programs of a material are cached per key, but it only looks again after a change.
    if(changed)this.refresh()
  }
  private refresh(){
    const seen=new Set<T.Material>()
    this.scene.traverse(o=>{
      const m=(o as T.Mesh).material as T.Material|T.Material[]|undefined
      for(const x of Array.isArray(m)?m:m?[m]:[])if(!seen.has(x)){seen.add(x);x.needsUpdate=true}
    })
  }

  private job?:{on:boolean[],flags:Flags,target:string,objects:T.Object3D[],at:number,programs:{isReady():boolean}[]}

  private build(groups:readonly (readonly T.Light[])[],on:boolean[],flags:Flags,target:string){
    // Everything that can draw: the last frame's list, and every visible object (reflection
    // captures and probes draw things the main camera does not). A program missed here would
    // be built on the spot, in the middle of a frame, the first time it is seen.
    const items=this.lastFrame()
    this.scene.traverseVisible(o=>{
      const m=(o as T.Mesh).material as T.Material|T.Material[]|undefined
      if(!m||!((o as T.Mesh).isMesh))return
      for(const x of Array.isArray(m)?m:[m])items.push({object:o,material:x})
    })
    // one object per distinct program: material plus the geometry traits that change it
    const picked=new Map<string,T.Object3D>()
    for(const {object,material} of items){
      const g=(object as T.Mesh).geometry as T.BufferGeometry|undefined
      const o=object as T.Mesh&T.InstancedMesh&T.SkinnedMesh
      // what else a program is keyed on, besides the material
      const k=material.id+'|'+o.isInstancedMesh+(o.instanceColor?'c':'')+(o.isSkinnedMesh?'s':'')+(o.receiveShadow?'r':'')+
        (o.morphTargetInfluences?.length??'')+'|'+(g?Object.keys(g.attributes).join()+(g.morphAttributes.position?'m':''):'')
      if(!picked.has(k))picked.set(k,object)
    }
    if(!picked.size)return
    this.busy=true
    this.job={on,flags,target,objects:[...picked.values()],at:0,programs:[]}
    this.groups=groups
  }
  private groups:readonly (readonly T.Light[])[]=[]

  private rest=0
  /**
   * Hand the driver a few objects at a time, so that submitting a whole state never costs a
   * frame. Making one program costs tens of milliseconds of the main thread: after such a step
   * the next few frames are left alone.
   */
  private step(){
    const job=this.job!,groups=this.groups,begin=performance.now()
    const all=groups.flat(),saved=all.map(l=>l.visible),was={...this.applied}
    const proxy=new T.Scene()
    proxy.matrixWorldAutoUpdate=false
    try{
      groups.forEach((g,i)=>{for(const l of g)l.visible=job.on[i]})
      litVariant.near=job.flags.near;litVariant.structure=job.flags.structure
      const batch:T.Object3D[]=[]
      do{batch.push(job.objects[job.at++])}while(job.at<job.objects.length&&performance.now()-begin<3)
      proxy.children=batch
      this.compileTarget(()=>{this.renderer.compile(proxy,this.camera!,this.scene)})
      for(const o of batch){
        const m=(o as T.Mesh).material as T.Material|T.Material[]
        for(const x of Array.isArray(m)?m:[m]){
          const program=(this.renderer.properties.get(x) as {currentProgram?:{isReady():boolean}}).currentProgram
          if(program&&!job.programs.includes(program))job.programs.push(program)
          // Look again at the programs of the state being drawn.
          x.needsUpdate=true
        }
      }
    }catch(e){
      console.warn('lit-variants: compile failed',e)
      job.at=job.objects.length
    }finally{
      proxy.children=[]
      all.forEach((l,i)=>{l.visible=saved[i]})
      litVariant.near=was.near;litVariant.structure=was.structure
    }
    if(performance.now()-begin>15)this.rest=4
    if(job.at<job.objects.length)return
    const {programs,target}=job
    this.job=undefined
    const poll=()=>{
      if(this.stopped)return
      if(programs.every(p=>p.isReady())){this.ready.add(target);this.busy=false;return}
      setTimeout(poll,32)
    }
    poll()
  }

  private camera?:T.Camera

  dispose(){this.stopped=true}
}
