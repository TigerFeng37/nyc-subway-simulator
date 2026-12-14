// A car and its landing doors use a common local frame. Positive d
// points into the car from the bottom lobby, and x is across the opening.
// Pass through=true for a top landing opening on the opposite side.
import {BoxGeometry,BufferGeometry,Color,Float32BufferAttribute,Group} from 'three'
import {clamp} from '../lines.ts'
import type {Batch} from './geometry.ts'
import {position,local,type Axis,type Layout,type Point} from './hub-plan.ts'

type Stage='parked'|'opening'|'boarding'|'closing'|'travelling'|'leaving'|'returning'
export type LiftSpec={
  axis:Axis
  rise:number
  code:string
  width?:number
  depth?:number
  door?:number
  through?:boolean
  startUp?:boolean
}
export type Elevator={
  readonly stage:Stage
  readonly floor:number
  readonly clear:number
  spec:LiftSpec
  step:(a:Point,z:Point,dt:number)=>Point|undefined
}
const banks=new WeakMap<Layout,Elevator[]>()
export function hubLifts(s:Layout){return banks.get(s)??[]}

type Tint=[x:number,y:number,d:number,w:number,h:number,l:number,color:number]
const unit=new BoxGeometry().toNonIndexed()

// Group the many sheet-metal pieces of each moving leaf and cabin. Keep
// ownership with its station batch for shader setup and GPU disposal.
function sheet(b:Batch,parent:Group,key:string,pieces:Tint[]){
  const pts:number[]=[],uv:number[]=[],normals:number[]=[],colors:number[]=[]
  const src=unit.attributes
  for(const [x,y,d,w,h,l,color] of pieces){
    const c=new Color(color)
    for(let i=0;i<src.position.count;i++){
      pts.push(x+w*src.position.getX(i),y+h*src.position.getY(i),-d+l*src.position.getZ(i))
      normals.push(src.normal.getX(i),src.normal.getY(i),src.normal.getZ(i))
      uv.push(src.uv.getX(i),src.uv.getY(i))
      colors.push(c.r,c.g,c.b)
    }
  }
  const g=new BufferGeometry()
  for(const [name,array,size] of [['position',pts,3],['normal',normals,3],['uv',uv,2],['color',colors,3]] as const)
    g.setAttribute(name,new Float32BufferAttribute(array,size))
  parent.add(b.ownMesh(g,b.kit.material(key,true)))
}

function model(state:Layout,b:Batch,spec:LiftSpec,w:number,d:number,door:number){
  const p=state.frame(spec.axis,0)
  const root=new Group(),cab=new Group()
  root.position.set(p.x,p.y,p.z);root.rotation.y=p.yaw
  root.name='Elevator / '+spec.code
  cab.name=spec.code+' / Cabin'
  b.group.add(root)
  root.add(cab)
  const steel=0xaaa99c,black=0x232326
  const floor:Tint[]=[[0,-.051,d/2,w,.102,d,0x595a56],[0,2.435,d/2,w,.113,d,0xb0b0a9]]
  const lining:Tint[]=[]
  const lamps:Tint[]=[]
  for(const k of [-1,1]){
    const x=(w/2-.049)*k
    lining.push([x,1.174,d/2,.09,2.348,d,steel],[x-k*.058,.107,d/2,.053,.214,d,0x676962])
    for(let j=1;j<6;j++)lining.push([x-k*.047,1.24,d*j/6,.014,2.14,.015,black])
    for(const y of [.793,1.011]){
      lining.push([x-k*.145,y,d/2,.049,.049,d-.582,0xe1dfd8])
      for(const end of [.325,d/2,d-.325])lining.push([x-k*.095,y,end,.131,.044,.042,0x8b8b82])
    }
    for(const y of [1.269,1.37]){
      lining.push([x-k*.069,y,.436,.046,.104,.177,black],[x-k*.101,y,.438,.032,.062,.061,0xdad8d0])
    }
    for(let i=0;i<5;i++)lamps.push([k*w*.276,2.29,.33+i*(d-.66)/4,.341,.029,.165,0xfff7dd])
  }
  if(!spec.through){
    lining.push([0,1.174,d-.041,w,2.348,.082,steel])
    for(let i=-2;i<=2;i++)lining.push([i*w*.163,1.24,d-.089,.012,2.16,.018,0x565951])
    for(const y of [.793,1.011])lining.push([0,y,d-.189,w-.335,.047,.047,0xdddcd2])
  }
  const doors:{k:number;leaf:Group;level:number}[]=[]
  function pair(group:Group,level:number,where:number){
    for(const k of [-1,1]){
      const leaf=new Group()
      leaf.name=spec.code+' / '+(level===-1?'Car':'Landing '+level)+' / '+k
      group.add(leaf)
      const x=door*k/4
      const y=level===1?spec.rise:0
      const parts:Tint[]=[[x,y+1.092,where,door/2,2.186,.054,steel],
        [k*.019,y+1.092,where,.044,2.186,.064,black]]
      for(const side of [-1,1])parts.push(
        [k*.207,y+1.525,where+side*.033,.12,.538,.023,0x343838],
        [k*.207,y+1.525,where+side*.046,.072,.47,.011,0x64767a],
        [x,y+.119,where+side*.031,door/2-.058,.162,.022,0x938e7f])
      sheet(b,leaf,'steel',parts)
      doors.push({k,leaf,level})
    }
  }
  for(const k of spec.through?[1,-1]:[1]){
    const edge=k===1?0:d
    pair(cab,spec.through?k===1?-2:-3:-1,edge+k*.124)
    for(const s of [-1,1]){
      const span=(w-door)*.5
      lining.push([s*(door+span)/2,1.199,edge+k*.181,span,2.398,.083,0x87877d])
      lining.push([s*(door/2+.213),2.025,edge+k*.247,.183,.123,.044,black])
      for(let j=0;j<4;j++)lining.push([s*(door/2+.208),1.134+j*.118,edge+k*.241,.093,.083,.034,black])
    }
    lining.push([0,2.269,edge+k*.167,door,.166,.184,0x756e62])
    floor.push([0,.006,edge+k*.072,door,.013,.194,0x6d6c63])
  }
  pair(root,0,.034)
  pair(root,1,spec.through?d-.034:.034)
  sheet(b,cab,'base',floor)
  sheet(b,cab,'steel',lining)
  sheet(b,cab,'lamp',lamps)
  return (height:number,level:number,open:number)=>{
    cab.position.y=height
    for(const q of doors)q.leaf.position.x=(q.level===-1||q.level===level||q.level===-2-level)
      ?q.k*open*(door/2+.01):0
  }
}

export function installLift(state:Layout,b:Batch,spec:LiftSpec):Elevator{
  const {axis,rise,through=false,width=3.47,depth=2.902,door=1.858}=spec
  const pose=model(state,b,spec,width,depth,door)
  const acceleration=1.229,cruise=Math.min(3.731,Math.sqrt(acceleration*rise))
  const ramp=cruise/acceleration,duration=rise/cruise+ramp
  const travel=(t:number)=>t<ramp?.5*acceleration*t*t:
    t<duration-ramp?cruise*(t-ramp/2):rise-.5*acceleration*(duration-t)**2
  const ease=(v:number)=>v*v*(3-2*v)
  const slide=.912
  let stage:Stage='parked',time=0,level=spec.startUp?1:0
  let height=level*rise,open=0,occupied=false
  const arrive=()=>{
    level=1-level
    height=rise*level
    time=0
    stage='opening'
  }
  function step(p:Point,next:Point,dt:number):Point|undefined{
    const a=local(axis,p),z=local(axis,next)
    const side=Math.abs(a.height)<.003?0:Math.abs(a.height-rise)<.003?1:-1
    // A station respawn or X hand-off must not drag the new observer
    // back into the previous cabin on the next movement sample.
    if(occupied&&(a.d<-.923||a.d>depth+.923||Math.abs(a.x)>width/2||Math.abs(a.height-height)>.21)){
      level=height>rise/2?1:0
      occupied=false;stage='parked';time=0;open=0;height=rise*level
      pose(height,level,open)
    }
    const approach=through&&side===1?depth-a.d:a.d
    const entering=through&&side===1?depth-z.d:z.d
    const doorway=door/2-.296
    const atDoor=side>=0&&approach>=-2.173&&approach<depth&&
      Math.abs(a.x)<(approach>.425?width/2:door/2+.447)
    if(!occupied&&!atDoor&&stage==='parked')return
    const inside=through&&level===1?depth-a.d:a.d
    if(stage==='parked'&&atDoor&&approach<.092){
      time=0
      stage=level===side?'opening':'returning'
    }
    if(stage==='opening'){
      time=Math.min(time+dt,slide)
      open=ease(time/slide)
      if(time>=slide){stage=occupied?'leaving':'boarding';time=0}
    }else if(stage==='boarding'){
      if(!atDoor||side!==level){
        open=Math.max(0,open-dt/slide)
        if(open===0)stage='parked'
      }else if(open<1){
        open=Math.min(1,open+dt/slide)
      }else if(inside>.781&&inside<depth-.286&&level===side){
        time+=dt
        if(time>.594){occupied=true;stage='closing';time=0}
      }else time=0
    }else if(stage==='closing'){
      time=Math.min(time+dt,slide)
      open=1-ease(time/slide)
      if(time>=slide){stage='travelling';time=0}
    }else if(stage==='travelling'||stage==='returning'){
      time=Math.min(time+dt,duration)
      height=level?rise-travel(time):travel(time)
      if(time>=duration)arrive()
    }else if(stage==='leaving'&&inside<-.415){
      occupied=false;stage='boarding';time=0
    }
    pose(height,level,open)
    const inner=through&&level===1?depth-a.d:a.d
    const proposed=through&&level===1?depth-z.d:z.d
    if(!occupied){
      if(!atDoor||approach<-.587&&entering<-.587)return
      if(approach<.425&&Math.abs(a.x)>doorway)return
      if(side!==level||stage!=='boarding'||open<.986){
        if(entering<=-.424||entering<=approach)return
        return p
      }
    }
    if(stage==='travelling'||stage==='closing'||occupied&&stage==='opening')
      return position(axis,a.d,a.x,height)
    if(inner<-.455&&proposed<inner)return
    const xBound=inner<.449?doorway:width/2-.328
    const x=clamp(z.x,-xBound,xBound)
    const stop=Math.abs(x)>doorway?.475:-.593
    const d=clamp(proposed,stop,depth-.374)
    return position(axis,through&&level===1?depth-d:d,x,height)
  }
  const control:Elevator={
    spec,step,get floor(){return height+axis.h},get stage(){return stage},get clear(){return open}
  }
  pose(height,level,open)
  const list=banks.get(state)??[]
  list.push(control)
  banks.set(state,list)
  return control
}

export function liftStep(state:Layout,p:Point,next:Point,dt:number){
  for(const lift of hubLifts(state)){
    const q=lift.step(p,next,dt)
    if(q)return q
  }
}
