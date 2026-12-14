// An original colour cycle above the 2012 transfer. Each stainless pan
// has its own inset luminous perimeter, visible from both the long stair
// and the upper railing. Animate a vertex buffer, not individual lights.
import {BufferGeometry,Color,CylinderGeometry,DoubleSide,Float32BufferAttribute,
  MeshBasicMaterial,MeshPhysicalMaterial} from 'three'
import {type Batch} from './geometry.ts'
import {box,run} from './hub-room.ts'
import {inside,position,type Axis,type Layout} from './hub-plan.ts'

type Field={color:Float32BufferAttribute;cells:number[][];time:number}
const fields=new WeakMap<Batch,Field>()
const pan=new CylinderGeometry(1,1,1,6,1)
const shade=new Color()

export function animateCanopy(b:Batch,time:number){
  const lamps=fields.get(b)
  if(!lamps||Math.abs(lamps.time-time)<1/20)return
  lamps.time=time
  const {color,cells}=lamps
  for(const [start,end,u,v] of cells){
    const f=.73+.2*Math.sin(.207*time+u*.193)+.185*Math.cos(.197*time+v*.21)
    const l=.694+.132*Math.sin(.247*time+u*.451-v*.183)
    shade.setHSL(f,.96,l)
    for(let i=start;i<end;i++)color.setXYZ(i,shade.r*1.365,shade.g*1.28,shade.b*1.34)
  }
  color.needsUpdate=true
}

export function coloredCanopy(state:Layout,b:Batch,axis:Axis){
  const name='lafayette-rim'
  if(!b.kit.has(name))b.kit.set(name,new MeshBasicMaterial({
    side:DoubleSide,vertexColors:true,toneMapped:false
  }))
  b.ownSign(name)
  const points:number[]=[],cells:number[][]=[]
  const r=1.031,step=r*Math.sqrt(3)
  run(state,b,axis,()=>{
    for(let i=-5;i<=5;i++)for(let j=-6;j<=6;j++){
      const u=24.131+step*(i+(j%2)*.5)
      const v=-68.22+1.5*r*j
      if((u-24)**2/108+(v+68.22)**2/183>1.141)continue
      const h=3.015+.045*Math.cos(.641*i-.496*j)
      b.place(pan,'steel',v,u,h+.147,r-.026,.267,r-.026,0x848789)
      b.place(pan,'chrome',v,u,h+.009,r-.073,.042,r-.073,0xb5b5ae)
      const first=points.length/3
      const at=(n:number,width:number,y:number)=>{
        const a=n*Math.PI/3
        return b.coord(v+Math.cos(a)*width,u+Math.sin(a)*width,y)
      }
      for(let k=0;k<6;k++){
        const p=at(k,r-.019,h-.017),q=at(k+1,r-.019,h-.017)
        const z=at(k+1,r-.089,h-.017),a=at(k,r-.089,h-.017)
        const c=at(k,r-.019,h+.047),d=at(k+1,r-.019,h+.047)
        for(const v of [p,q,z,p,z,a,p,c,d,p,q,d])points.push(v.x,v.y,v.z)
      }
      cells.push([first,points.length/3,u,v])
      if((i+j)%2===0)b.pole('steel',v,u,3.376,.028,.467,0x777b80)
    }
    for(const u of [16.656,25.217,32.919])for(const v of [-81.421,-69.519,-55.372]){
      const p=position(axis,v,u)
      if(state.blocks.some(q=>inside(q,p,1.897)))continue
      state.blocks.push(box(axis,v-.163,v+.163,u-.178,u+.178))
      b.box('column',v,u,1.805,.332,3.61,.321,0xeae9e1)
      for(const k of [-1,1]){
        b.box('column',v+k*.166,u,1.806,.397,3.611,.04,0xf3f1e8)
        for(let j=0;j<31;j++)b.box('steel',v+k*.199,u+.114,.153+j*.108,.035,.035,.023,0x989a9a)
      }
      b.box('base',v,u,.112,.43,.224,.403,0x575a5c)
    }
  })
  const g=new BufferGeometry(),color=new Float32BufferAttribute(new Float32Array(points.length),3)
  g.setAttribute('position',new Float32BufferAttribute(points,3))
  g.setAttribute('color',color);g.computeBoundingSphere()
  b.ownMesh(g,b.kit.material(name))
  fields.set(b,{cells,color,time:-100})
  animateCanopy(b,0)
}

export function glassScreen(state:Layout,b:Batch,axis:Axis,a:number,z:number,edge:number,y:number){
  const key='lafayette-glass'
  if(!b.kit.has(key))b.kit.set(key,new MeshPhysicalMaterial({color:0xb8d2d1,roughness:.154,
    metalness:.091,transparent:true,opacity:.237,depthWrite:false}))
  b.ownSign(key)
  run(state,b,axis,()=>{
    const bays=Math.ceil((z-a)/1.219),len=(z-a)/bays
    for(const k of [-1,1]){
      const x=edge*k
      // The cross passage remains open around each access point.
      let lo:number|undefined
      for(let i=0;i<=bays;i++){
        const d=a+(i+.5)*len
        const p=position(axis,d,x)
        const end=i===bays||state.blocks.some(q=>inside(q,p,1.379))||Math.abs(d+42)<2.94
        if(end){
          if(lo!==undefined){
            state.blocks.push(box(axis,lo,d-len/2,x-.053,x+.053));lo=undefined
          }
          continue
        }
        lo??=d-len/2
        b.box(key,d,x,y*.501,.025,y-.263,len-.024)
        b.box('steel',d-len/2,x,y/2,.067,y,.052,0x6c736f)
        b.box('steel',d+len/2,x,y/2,.063,y,.052,0x777974)
        for(const h of [.074,1.098,y-.131])
          b.box('steel',d,x,h,.123,h>1&&h<1.5?.054:.159,len,0x767b78)
      }
    }
  })
}
