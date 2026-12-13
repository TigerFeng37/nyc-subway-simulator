import * as T from 'three'
import {Batch,HALF,PI,tint,random} from './geometry.ts'
import {type Course,type Platform} from '../course.ts'
import {gapAt,gateOfTunnel,proportions} from './way.ts'
import {type Network,clamp} from '../lines.ts'
import type {Surfaces} from './materials.ts'
import {signs} from './signs.ts'

/**
 * New York platform look. Each station gets one tile trim colour from a small
 * palette (picked from its stop id, so it never changes between visits):
 *  - narrow-car (numbered route) stations: white tile, a thin coloured trim
 *    line and framed mosaic name tablets;
 *  - wide-car (lettered route) stations: white tile with a broad coloured
 *    band at head height and black name signs.
 * Columns are riveted I-beams. Elevated platforms keep steel and concrete.
 */
const trims=[0x2f6f4f,0x8a2f3d,0x2d4f8a,0xb88a1e,0x6b4a8a,0x2f7d86,0xa65a2b,0x556b2f,0x9b3b5a,0x46607a,0x7a5a3a,0x3a3a3a]
const columnPaints=[0x26412f,0x1d1f21,0x2a3f5a,0x5c2a2a,0x4a4f52]
const hex=(n:number)=>'#'+n.toString(16).padStart(6,'0')
function hash(s:string){let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0}
export class Station {
  batch:Batch
  slideA:Batch
  slideB:Batch
  steps:Batch
  st:Platform
  labels:ReturnType<typeof signs>
  private readonly side:number
  private readonly t:Course['line']['train']
  private readonly a:number
  private readonly z:number
  private readonly gap:number
  private readonly edge:number
  private readonly floor:number
  private readonly y:number
  private readonly wall:number
  private readonly farWall:number
  private readonly c:Course
  /** tile, trim, dado, ceiling */
  private readonly palette:number[]
  private readonly column:number
  /** Narrow-car stations: mosaic tablets instead of a broad band. */
  private readonly mosaic:boolean
  private readonly stacked:boolean
  private readonly elevated:boolean
  private readonly seed:number
  private readonly group:T.Group
  private jobs:(()=>void)[]=[]
  constructor(c:Course,kit:Surfaces,st:Platform,net:Network,scene:T.Scene,renderer?:T.WebGLRenderer){
    this.st=st;this.c=c;this.t=c.line.train
    this.a=st.d-st.half;this.z=st.d+st.half
    this.side=st.side
    const key=st.stop.id??st.stop.code??st.stop.name
    this.seed=hash(key)
    const trim=trims[this.seed%trims.length]
    this.palette=[0xf1efe8,trim,tint(trim,.55).getHex(),0x8f918d]
    this.column=columnPaints[(this.seed>>>5)%columnPaints.length]
    this.mosaic=this.t.width<2.9
    this.stacked=st.layout==='stacked'
    this.elevated=st.outside
    this.gap=gapAt(c,st.d)
    this.edge=st.edge
    this.floor=this.t.floor-.026
    // NYC platforms have low ceilings: about 3.4 m clear over the platform.
    this.y=Math.min(proportions(c).roof+.18,this.floor+3.45)
    this.wall=st.side===1?-2.48:-this.edge-clamp(st.width||5.3,4.1,7.7)
    this.farWall=this.stacked?(st.side>0?this.gap-this.edge:2.45):this.gap-this.wall
    this.batch=new Batch(c,kit,'Station / '+st.stop.name)
    this.slideA=new Batch(c,kit,'Unused A');this.slideB=new Batch(c,kit,'Unused B')
    this.steps=new Batch(c,kit,'Unused steps')
    if(renderer){
      const finish=kit.material(this.wallFinish())
      if(finish instanceof T.MeshStandardMaterial){
        for(const source of [finish.map,finish.normalMap,finish.roughnessMap])
          if(source)this.jobs.push(()=>renderer.initTexture(source))
      }
    }
    const sheets:(()=>string)[]=[]
    this.labels=signs(kit,c,st,net,sheets,{trim:hex(trim),field:'#f2efe4'})
    this.group=new T.Group()
    this.group.name=st.stop.name
    // Canvas text, texture transfer and modelling run in separate frames,
    // well ahead of the platform. Nothing partial enters the visible scene.
    for(const paint of sheets){
      this.jobs.push(()=>{
        const texture=kit.material(paint()).map!
        if(renderer)renderer.initTexture(texture)
      })
    }
    this.jobs.push(()=>this.platform(),()=>this.furniture(),()=>this.canopy(),()=>this.ends())
    for(const b of [this.batch,this.slideA,this.slideB,this.steps])
      this.jobs.push(()=>this.group.add(b.finish().group))
    this.jobs.push(()=>scene.add(this.group))
    if(!renderer)this.prepare(true)
  }
  get pending(){return this.jobs.length>0}
  prepare(immediate=false){
    do{this.jobs.shift()?.()}while(immediate&&this.jobs.length)
  }
  private wallFinish(){
    return this.elevated?'cement':'tile'
  }
  private platform(){
    const {batch:b,a,z,wall,farWall,side,gap,y,floor:f,st,edge:e}=this
    const [tiles,trim,dark]=this.palette
    const luminous=(d:number)=>{
      const pool=Math.cos((d-st.d)*Math.PI/5.8)**2
      return .93+(.35+.5*pool)*.33
    }
    const apron=(left:number,right:number)=>{
      b.sweep('cement',a,z,[[left,-.39,.17],[left,.37,.38],[left+.135,f-.15,.54],[right-.135,f-.15,.54],[right,.37,.38],[right,-.39,.17]],0xa4a39d,2)
      // Worn grey concrete with a darker trowelled finish near the walls.
      b.sweep('bed',a,z,[[left,f-.16,.55],[left,f,.9],[left+1.05,f,1.0],[(left+right)/2,f,.95],[right-1.05,f,1.0],[right,f,.9],[right,f-.16,.38]],0xb9b5ac,2.5,1.55,undefined,luminous)
      for(const s of [-1,1]){
        const x=s<0?left:right
        if((x===wall||x===farWall)&&side<0)continue
        // Yellow detectable-warning strip right at the platform edge.
        const mark=x-s*.32
        b.sweep('bumps',a,z,[[mark-.3,f+.014],[mark+.3,f+.014]],0xffffff,.3,2)
        b.sweep('steel',a,z,[[x+s*.01,.72],[x+s*.01,.77]],0x8c949b)
        b.sweep('base',a,z,[[x-s*.003,f+.006],[x+s*.012,f+.006]],0x6a6c6c)
        b.sweep('reflection',a,z,[[x-s*1.27,f+.022],[x-s*2.48,f+.022]],0xe2ebff,1)
      }
    }
    if(side>0)apron(e,gap-e)
    else {apron(wall,-e);if(!this.stacked)apron(gap+e,farWall)}
    b.sweep('bed',a,z,[[wall,-.41],[farWall,-.41]],0x4f4e4c,2.8)
    const wallMat=this.wallFinish()
    for(const [x,sign] of [[wall,1],[farWall,-1]]){
      const high=this.elevated?f+1.15:y
      b.sweep(wallMat,a,z,[[x,-.36,.19],[x,.86,.52],[x,1.36,.83],[x,2.7,1.08],[x,high,.6]],this.elevated?0xb8b5ae:tiles,b.kit.tile[wallMat],1.6,undefined,luminous)
      if(!this.elevated){
        // Dark base course, then either a thin trim line (mosaic stations) or a
        // broad coloured band with black edge lines (band stations).
        const bands:[number,number,number][]=this.mosaic?
          [[f+.15,.3,dark],[f+.33,.04,trim],[2.95,.05,trim],[3.05,.03,dark]]:
          [[f+.15,.3,dark],[f+2.12,.035,0x1b1d1f],[f+2.32,.36,trim],[f+2.52,.035,0x1b1d1f]]
        for(const [height,size,color] of bands){
          if(height<high)b.sweep('paint',a,z,[[x+.012*sign,height-size/2],[x+.012*sign,height+size/2]],color)
        }
      }else b.sweep('steel',a,z,[[x,high-.03],[x,high+.065]],0x5d646a)
      const facing=sign*HALF
      // Opposite walls start two campaigns apart, so the four faces of each
      // pair of boards show all four prints.
      let campaign=(this.seed+(sign===1?0:2))%4
      const posters=(d:number,h:number,inset:number)=>{
        for(const dz of [-.8,.8]){
          b.box('steel',d+dz,x+inset*sign,h,.06,1.36,1.4,0x2b2e31)
          b.face('ad'+campaign,d+dz,x+(inset+.032)*sign,h,1.28,1.28,facing,tint(0xffffff,.69))
          campaign=(campaign+1)%4
        }
      }
      let index=0
      for(let d=st.d-Math.floor((st.half-3)/4.7)*4.7;d<z-2.06;d+=4.7,index++){
        const isLabel=Math.abs(d-st.d)<1||index%3===1
        if(this.elevated){
          b.box('steel',d,x+sign*.12,high/2+.66,.16,high+1.4,.16,0x4f565c)
          if(isLabel){
            b.box('paint',d,x+.21*sign,2.55,.08,.66,3.24,0x16191c)
            b.face(this.labels.name,d,x+.26*sign,2.55,3.14,.6,facing)
          }
          continue
        }
        if(isLabel&&this.mosaic){
          // Framed tile tablet set into the wall, with a narrow raised border.
          b.box('paint',d,x+.03*sign,2.45,.04,.98,2.66,tint(trim,.8))
          b.face(this.labels.tablet,d,x+.052*sign,2.45,2.5,.94,facing)
        }else if(isLabel){
          b.box('paint',d,x+.05*sign,1.86,.07,.56,2.7,0x101214)
          b.face(this.labels.name,d,x+.088*sign,1.86,2.66,.55,facing)
        }else if(index%5===2&&side<0){
          b.box('paint',d,x+.09*sign,1.6,.14,1.05,3.9,0x23272a)
          b.face(this.labels.map,d,x+.162*sign,1.6,3.82,.955,facing)
        }else posters(d,1.58,.04)
      }
    }
  }
  /** Riveted steel I-beam column, flanges facing the tracks. */
  private ibeam(d:number,x:number,f:number,top:number,color:number){
    const b=this.batch,h=top-f,w=.3,t=.024
    for(const o of [-1,1])b.box('base',d,x+o*(w/2-t/2),f+h/2,t,h,w,color)
    b.box('base',d,x,f+h/2,w-2*t,h,.018,color)
    // Base plate, cap and a row of rivet heads up each flange.
    b.box('steel',d,x,f+.012,w+.08,.024,w+.08,tint(color,.8))
    b.box('base',d,x,top-.05,w+.06,.1,w+.06,color)
    if(this.seed%3===0)b.box('paint',d,x,f+1.2,w+.004,.05,w+.004,0xf2f0ea)
    for(let y=f+.3;y<top-.2;y+=.36)for(const o of [-1,1])
      b.pole('steel',d+o*(w/2-.05),x+o*(w/2+.002),y,.012,.012,tint(color,1.15))
  }
  private furniture(){
    const {side:s,batch:b,st,floor:f,y,edge:e,gap}=this
    const count=Math.floor((st.half-3)/4.6)
    const center=s>0?gap/2:(this.wall-e)/2
    const column=s>0?e+2.3:-(e+2.2)
    const start=st.d-count*4.6
    const stairs=st.d-9.5
    for(let i=0;i<count*2+1;i++){
      const d=start+i*4.6
      const nearStair=d>stairs-1.5&&d<stairs+10.4
      const far=s<0?gap-column:gap-e-2.3
      for(const x of this.stacked?[column]:[column,far]){
        if(s>0&&Math.abs(x-column)<1&&x!==column)continue
        if(s>0&&nearStair&&Math.abs(x-center)<1.25)continue
        this.ibeam(d,x,f,y,this.column)
        b.face('shadow',d,x,f+.026,1.4,1.2,0,0xffffff,-HALF)
        const delta=x===column?-s:s
        // Station name on the column, facing the track.
        const signX=x+delta*.165
        if(i%2===0){
          b.box('steel',d,signX,f+2.05,.02,1.06,.3,0x2a2d30)
          b.face(this.labels.pole,d,signX+delta*.012,f+2.05,.27,1.04,delta*HALF)
        }else{
          b.box('steel',d,signX,f+2.25,.02,.12,.42,0x2a2d30)
          b.face(this.labels.plate,d,signX+delta*.012,f+2.25,.4,.11,delta*HALF)
        }
      }
      if(nearStair)continue
      if(i%3===1&&i<count*2-1)this.bench(d+2.3,column+s*.25,s)
      if(i%4===0&&i<count*2-1)this.bin(d+1.2,column+s*.45)
      if(i%5===3&&i<count*2-1){
        const x=column+s*.24
        b.box('paint',d+2.3,x,f+1.49,.1,1.12,3.2,0x23272a)
        b.face(this.labels.map,d+2.3,x-s*.055,f+1.49,3.1,1,-s*HALF)
        for(const o of [-1,1])b.box('steel',d+2.3+o*1.3,x,f+.52,.07,1.04,.07,0x3a3f43)
      }
    }
    this.stairs(stairs,s>0?center:this.wall+1.26)
  }
  private stairs(d:number,x:number){
    const {batch:b,floor:f,y}=this
    const count=Math.ceil((y-f)/.178)
    const width=this.side>0?2.14:1.64
    for(let j=0;j<count;j++){
      const h=(j+1)*.178
      b.box('base',d+j*.28,x,f+h/2,width,h,.282,0x9c968c)
      // Diamond-plate nosing with a yellow edge.
      b.box('steel',d+j*.28-.12,x,f+h,width,.012,.05,0x9da1a3)
      b.box('paint',d+j*.28-.135,x,f+h+.006,width,.01,.022,0xe0b532)
    }
    for(const o of [-1,1]){
      const xx=x+o*(width/2+.057)
      b.box('tile',d+count*.14,xx,(f+y)/2,.106,y-f,count*.29,0xeeeae0)
      b.rod('steel',b.coord(d,xx-o*.1,f+.86),b.coord(d+count*.28,xx-o*.1,y+.86),.022,0xb9bcbd)
    }
    b.box('rubber',d-.48,x,y-.62,width+.29,.5,.06,0x16191c)
    b.face(this.labels.exit,d-.515,x,y-.62,width+.19,.47,0)
  }
  /** Long wooden slatted bench on steel legs. */
  private bench(d:number,x:number,s:number){
    const {batch:b,floor:f}=this
    for(let j=0;j<4;j++){
      b.box('paint',d,x+s*(j-1.5)*.1,f+.45,.085,.035,2.4,0x8a5a33)
    }
    for(let j=0;j<3;j++)b.box('paint',d,x+s*(.21+j*.01),f+.6+j*.11,.03,.08,2.4,0x82532f,0,0,-s*.1)
    for(const o of [-1,0,1]){
      b.box('steel',d+o*1.05,x,f+.215,.4,.43,.05,0x2b2f31)
      b.box('steel',d+o*1.05,x+s*.22,f+.6,.04,.4,.05,0x2b2f31)
    }
    b.face('shadow',d,x,f+.03,1.1,3.2,0,0xffffff,-HALF)
  }
  private bin(d:number,x:number){
    const {batch:b,floor:f}=this
    b.pole('rubber',d,x,f+.42,.27,.84,0x202325)
    b.pole('steel',d,x,f+.86,.28,.04,0x3d4245)
  }
  private canopy(){
    const {batch:b,side:s,st,a,z,gap,wall,farWall,y,edge:e}=this
    const ceiling=this.palette[3]
    const widths=farWall-wall
    const open=this.elevated
    const roofMin=open?Math.max(wall,-4.6):wall-.24,roofMax=open?Math.min(farWall,gap+4.6):farWall+.24
    b.sweep('cement',a,z,[[roofMin,y+.24,.48],[(roofMin+roofMax)/2,y+.24,1],[roofMax,y+.24,.48]],ceiling,2.3)
    // Shallow jack arches between the steel roof girders.
    const div=1.52
    for(let x=roofMin;x<roofMax;x+=div){
      const arc=[0,.2,.4,.6,.8,1].map(t=>[x+div*t,y+.07+.13*Math.sin(Math.PI*t)] as [number,number])
      b.sweep('cement',a,z,arc,tint(ceiling,.92),1,4.2)
      b.sweep('steel',a,z,[[x-.08,y+.06],[x-.08,y-.02],[x+.08,y-.02],[x+.08,y+.06]],0x3c4245)
    }
    for(let d=a;d<z;d+=4.6){
      b.box('steel',d,gap/2,y-.04,roofMax-roofMin,.16,.2,0x3c4245)
      if(open)b.box('steel',d,gap/2,y-.116,widths,.19,.18,0x4f4a44)
    }
    // Fluorescent strip fixtures in long runs.
    const lightY=y-.2
    const xs=this.stacked?[s*(e+.8),s*(e+2.6)]:[s*(e+.8),s*(e+2.6),gap-s*(e+.8),gap-s*(e+2.6)]
    if(s>0)xs.push(gap/2)
    for(const x of xs){
      b.sweep('steel',a,z,[[x-.09,lightY+.03],[x-.09,lightY+.2],[x+.09,lightY+.2],[x+.09,lightY+.03]],0x6d7375)
      for(let d=st.d-Math.floor((st.half-1.4)/2.4)*2.4;d<z-1.16;d+=2.4){
        b.box('lamp',d,x,lightY,.11,.05,2.3,0xe9f2ff)
      }
    }
    // Hanging direction signs and the arrival clocks between column bays.
    let j=0
    for(let d=st.d+2.3-Math.floor((st.half+.6)/13.8)*13.8;d<z-3.1;d+=13.8,j++){
      const x=s*(e+1.35)
      const h=Math.min(y-.5,this.floor+2.45)
      const key=j%3===2?this.labels.exit:this.labels.platform
      const width=j%3===2?2.08:2.54
      b.box('rubber',d,x,h,width,.52,.08,0x16191c)
      b.face(key,d-.042,x,h,width-.04,.5,0)
      b.face(key,d+.042,x,h,width-.04,.5,PI)
      for(const off of [-.76,.76])b.box('steel',d,x+off,(y+h)/2,.03,y-h,.03,0x3c4245)
      if(j%3===0){
        b.box('rubber',d+2.4,x,h,2.45,.657,.17,0x131719)
        b.face(this.labels.led,d+2.308,x,h,2.37,.593,0)
        b.face(this.labels.led,d+2.492,x,h,2.37,.593,PI)
        for(const off of [-.72,.72])b.box('steel',d+2.4,x+off,(y+h)/2,.038,y-h,.038,0x3c4245)
      }
    }
  }
  private ends(){
    const {batch:b,a,z,st,c,side,edge,gap,wall,y,floor}=this
    const x=side*(edge+.29)
    const rng=random(this.seed)
    for(const d of [a,z]){
      gateOfTunnel(b,d)
      const dir=d===z?-1:1
      const endWidth=side>0?gap-edge*2:-wall-edge
      const center=side>0?gap/2:(wall-edge)/2
      if(!this.elevated){
        b.box('tile',d,center,(y+floor)/2,endWidth,y-floor+.25,.28,this.palette[0])
        b.box('paint',d+dir*.15,center,floor+1.04,.95,2.1,.05,0x5b6064)
        b.box('rubber',d+dir*.18,center,floor+1.7,.5,.18,.02,0x16191c)
        if(side<0&&!this.stacked)b.box('tile',d,gap-center,(y+floor)/2,endWidth,y-floor,.22,this.palette[0])
      }else{
        b.box('steel',d,center,floor+.65,endWidth,1.22,.1,0x5f6266)
      }
      // End-of-platform gate.
      for(const xx of [side*(edge+.36),gap-side*(edge+.36)]){
        b.pole('base',d+dir*.5,xx,floor+.6,.03,1.2,0x2b2e31)
        b.box('paint',d+dir*.5,xx-side*.4,floor+1.0,.8,.06,.04,rng()>.5?0xd9b52a:0xf0f0ea)
      }
    }
    // Car-stop marker for the head of the train.
    const at=st.d+c.halfTrain+2.7
    b.box('steel',at,x,1.91,.044,1.75,.045,0x3c4245)
    b.box('base',at,x,2.602,.44,.443,.08,0x16191c)
    b.face(this.labels.stop,at-.044,x,2.602,.407,.407,0)
  }
  /** No platform screen doors in New York. Kept for the world loop. */
  update(_open:number){}
  dispose(){
    this.jobs.length=0
    this.group.removeFromParent();this.labels.dispose()
    this.batch.dispose();this.slideA.dispose();this.slideB.dispose();this.steps.dispose()
  }
}
