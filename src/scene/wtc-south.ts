// From Vesey Street the E platform opens between the stop beams. The
// passage narrows south of the gates, ending in a dogleg at the very
// north end of the downtown BMT platform.
import type {Batch} from './geometry.ts'
import {HALF} from './geometry.ts'
import {avenue,local,position,roomFrame,street,type Layout,type Point} from './hub-plan.ts'
import {at,blade,box,room,run,side,strip,wall,type XY} from './hub-room.ts'
import {installLift} from './hub-lift.ts'
import {corridor} from './hub-corridor.ts'
import {fareControl} from './fare-control.ts'
import {wayfinding} from './union-stairs.ts'
import {connector} from './union-gallery-signs.ts'
import {litterBin,helpPoint} from './nyc-furniture.ts'
import {gateArrow} from './union-signs.ts'
import {landing,roof} from './downtown-access.ts'
import {deyWalk,deyChoice} from './dey-street.ts'
import {church,gateNorth,gateSouth,local as center,railEnd,under} from './wtc-plan.ts'

function throat(state:Layout,b:Batch){
  const neck=box(avenue(0),railEnd-7.41,railEnd,center-1.79,center+1.79)
  const south=box(avenue(0),-111.947,neck.a,-6.12,13.973)
  room(state,b,neck,roof);room(state,b,south,roof)
  state.rooms.push(box(neck.axis,neck.a-.54,neck.z+2.191,neck.l+.172,neck.r-.172))
  for(const k of [-1,1])side(state,b,neck,k,roof)
  side(state,b,south,2,roof,[[neck.l,neck.r]],0x503a53)
  side(state,b,south,-2,roof,[[2.972,11.377]],0x503a53)
  side(state,b,south,-1,roof,[[-106.524,-92.862]],0x503a53)
  side(state,b,south,1,roof,[[-104.557,-90.431]],0x503a53)
  run(state,b,neck.axis,()=>{
    const ctx=state.lines.get('E01')!.ctx[0]
    for(const [a,z,s,street] of [[-106.524,-92.862,1,'Oculus • PATH'],[-104.557,-90.431,-1,'Church St & Fulton St']] as const)
      fareControl({...ctx,b,f:0,y:roof},{a,z,x:s>0?south.l:south.r,s,street,upper:true,lanes:7})
    for(const x of [-3.822,.778,5.215,7.148,11.978]){
      strip(b,south.a,x>5&&x<8?neck.z:south.z,x,roof)
      if(x>4&&x<8)continue
      for(const v of [-108.184,-96.122,-86.977]){
        b.box('base',v,x,roof/2,.528,roof,.528,0xe1dfd3)
        b.box('paint',v,x,1.731,.573,.383,.573,0x514355)
        b.box('base',v,x,.235,.596,.471,.596,0x4d4541)
        state.blocks.push(box(south.axis,v-.302,v+.302,x-.302,x+.302))
      }
    }
    const c=connector(b,'to-R25')
    const e=wayfinding(b,'Uptown & Queens','E')
    for(const v of [neck.a+2.305,-94.49,-111.377])blade(b,v,center,roof,3.099,e,c)
    const path=gateArrow(b,'Oculus • PATH',-1,false),church=gateArrow(b,'Church St & Fulton St',1,false)
    blade(b,-88.756,center,roof,3.081,gateArrow(b,'Vesey St & Church St',0,false),path)
    blade(b,-105.76,center,roof,3.081,church,connector(b,'to-R25'))

  })
  const bounds:[[number,number],[number,number]][]=[
    [[2.972,south.a],[11.377,south.a]],[[2.972,-129.233],[11.377,-129.233]],
    [[1.359,-145.778],[6.637,-145.778]],[[.475,-160.331],[4.824,-160.331]],
    [[.475,-178.543],[4.824,-178.543]]
  ]
  for(let i=1;i<bounds.length;i++){
    const [p,q]=bounds[i-1],[t,u]=bounds[i]
    corridor(state,b,[p,q,u,t],0,roof)
    for(const [a,z] of [[p,t],[q,u]])wall(state,b,a,z,0,roof,0x656b6a)
    const x=(p[0]+q[0])/2,width=(t[0]+u[0])/2-x,span=Math.hypot(width,t[1]-p[1])
    run(state,b,roomFrame(x,p[1],0,Math.atan2(-width,p[1]-t[1])),()=>{
      for(const k of [-1,1])strip(b,-span,0,k*1.12,roof)
      if(i%2===0)blade(b,-span/2,0,roof,2.932,connector(b,'to-E01'),connector(b,'to-R25'))
    })
  }
  const [west,east]=bounds.at(-1)!
  const a=at(church(),gateNorth,-7.252),z=at(church(),gateSouth,-7.252)
  const low:XY=[west[0],z[1]]
  corridor(state,b,[west,east,a,z,low],0,roof,[0,2])
  for(const [p,q] of [[east,a],[z,low],[low,west]])wall(state,b,p,q,0,roof,0x556067)
  run(state,b,street(0),()=>{
    for(const k of [-1,1])strip(b,west[0],z[0],-(a[1]+z[1])/2+k*1.213,roof)
    blade(b,12.139,-(a[1]+z[1])*.5,roof,2.987,wayfinding(b,'Downtown & Brooklyn','RW'),connector(b,'to-E01'))
  })
}

const underLevel=church(under)
const nearGate=14.896
const mouth=position(underLevel,-.276,nearGate+6.12)
const east=roomFrame(mouth.u,mouth.v,under,HALF-.0651)
export function crossUnder(state:Layout,b:Batch){
  const q=box(underLevel,-9.273,24.671,-15.752,nearGate)
  landing(state,b,q)
  const line=state.lines.get('R25')!
  for(const {o,lift} of line.flights){
    if(!lift)continue
    const dir=-o.ascent!
    const p=position(line.axis,dir>0?o.a:o.z,(o.l+o.r)/2,under)
    const axis={...p,d:0,x:0,s:dir*line.axis.s,c:dir*line.axis.c}
    const train=lift==='EL726X'?'Downtown R/W':'Uptown R/W'
    installLift(state,b,{axis,code:lift,rise:-under,width:o.r-o.l-.282,depth:o.z-o.a,door:1.213,
      through:true,labels:['Dey St passageway',train]})
  }
  for(const k of [-2,2])side(state,b,q,k,roof)
  side(state,b,q,-1,roof,[[-4.696,5.073]],0x767765)
  side(state,b,q,1,roof,[[-4.6956,4.1436]],0x767765)
  run(state,b,q.axis,()=>{
    const ctx=state.lines.get('R25')!.ctx[0]
    for(const d of [-7.345,7.459,18.961])for(const x of [-11.904,-1.728,1.728,11.904]){
      const c=0x5c7264
      b.box('column',d,x,roof/2,.377,roof,.412,c)
      b.box('steel',d,x,.204,.452,.408,.49,0x5c534d)
      b.box('steel',d,x,roof-.202,.47,.403,.508,c)
      for(const k of [-1,1]){
        b.box('column',d+k*.192,x,roof/2,.046,roof,.425,c)
        for(const h of [.61,1.263,1.883,2.563])
          b.box('steel',d+k*.221,x,h,.021,.029,.03,0x8d8b74)
      }
      state.blocks.push(box(q.axis,d-.258,d+.258,x-.245,x+.245))
    }
    for(const k of [-1,1]){
      const d=7.459,x=11.904*k
      helpPoint(b,d,x-k*.393,0,-k)
      litterBin(b,d+1.144,x,0)
      state.blocks.push(box(q.axis,d-.203,d+.203,x-k*.669,x))
      state.blocks.push(box(q.axis,d+.81,d+1.479,x-.34,x+.34))
      // Shuttered service bays flank the long wall beyond the stairs.
      const u=3.691*k
      b.box('column',q.z-.07,u,1.379,4.883,2.758,.132,0x4f5550)
      b.box('steel',q.z-.14,u,1.302,4.524,2.605,.126,0x737b75)
      for(let j=0;j<34;j++)b.box('steel',q.z-.212,u,.106+j*.072,4.51,.018,.039,0x505852)
    }
    for(const x of [-11.064,-3.173,.038,3.229,10.554])strip(b,q.a,q.z,x,roof)
    fareControl({...ctx,b,f:0,y:roof},{a:-4.696,z:5.073,x:q.l,s:1,upper:true,lanes:6,street:'Oculus • PATH'})
    fareControl({...ctx,b,f:0,y:roof},{a:-4.6956,z:4.1436,x:q.r,s:-1,upper:true,openRear:true,
      lanes:6,street:'Dey St Passageway • Fulton Center'})
    run(state,b,east,()=>{
      const dest=wayfinding(b,'Exit Dey Street • Fulton Center'),path=wayfinding(b,'Exit Oculus • PATH')
      for(const d of [-30.724,-21.016,-11.304])blade(b,d,0,roof,3.244,dest,path)
    })
    for(const s of [-1,1]){
      const k=wayfinding(b,s<0?'Downtown & Brooklyn':'Uptown & Queens','RW')
      blade(b,2.083,6.328*s,roof,2.475,k,wayfinding(b,'Exit Dey Street'))
    }
  })
  state.rooms.push(box(q.axis,-2.721,2.155,q.r-.673,q.r+6.835))
  deyWalk(state,b,east,false)
}

export function wtcTransfer(_state:Layout,p:Point){
  const lobby=deyChoice(east,p,false)
  if(lobby)return lobby
  if(Math.abs(p.h)>.001)return
  if(Math.abs(p.u-center)<2.391&&p.v<railEnd+4.92&&p.v>railEnd-.071)return 'to-R25' as const
  if(Math.abs(p.u-center)<1.888&&p.v<railEnd-.071&&p.v>railEnd-2.389)return 'to-E01' as const
  const q=local(church(),p)
  if(q.d>gateSouth+.026&&q.d<gateNorth-.026){
    if(q.x> -7.345&&q.x< -4.104)return 'to-E01' as const
    if(q.x<= -7.345&&q.x> -9.367)return 'to-R25' as const
  }
}

export function wtcSouth(state:Layout,b:Batch){
  throat(state,b)
  crossUnder(state,b)
}
