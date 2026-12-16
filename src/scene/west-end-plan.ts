import type {WestHouse} from '../nyc-west-end.ts'
import {westHouse} from '../nyc-west-end.ts'
import type {Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {avenue,type Layout,type Line} from './hub-plan.ts'
import {box,room,run} from './hub-room.ts'
import {cuts,wells} from './paid-wells.ts'
import {conventional} from './brighton-kings-gates.ts'
import {rotors,ticketMachine} from './verdi-gates.ts'
import {litterBin,woodBench} from './nyc-furniture.ts'
import {stationBooth} from './outdoor-concourse.ts'
import {facing,bars} from './sheepshead-plan.ts'
import {directions,spans} from './outdoor-members.ts'
import {controlEntry,towardExit,crewDoor} from './union-signs.ts'
import {readerLane} from './outdoor-ocean-walk.ts'
import {wayfinding} from './union-stairs.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {member} from './outdoor-frame.ts'
import {bayWindow} from './west-end-glass.ts'

export const hall=avenue(0)
export const green=0x315d53,pine=0x1d423c,cream=0xd9d1b4,silver=0xacae9e
export const roof=2.591,navy=0x171d1c
export const pavement=(p:WestHouse)=>avenue(p.platform-p.rise)
export const house=(state:Layout)=>westHouse(state.main.id)!

export function westAccess(ctx:BayContext,line:Line){
  const p=westHouse(ctx.id)!,up=ctx.deck.uptown,k=up?1:-1
  const q=wells(ctx,line,0,roof,up?'Manhattan & The Bronx':'Coney Island','D',undefined,'Exit '+p.exit)
  if(p.interchange){
    q.stairs(-19.12,-1,2.22)
    q.stairs(1.847,1,2.22)
    q.ride(up?-9.946:-6.518,up?1:-1,up?'EL377':'EL378',0,2.231,2.413)
  }else{
    const wide=p.id==='B23'&&up
    const side=k*(wide?.604:up?.444:.358)
    if(p.paired){
      q.stairs(p.paired[0],-1,1.995,side)
      q.stairs(p.paired[1],1,1.995,side)
    }else q.stairs(p.single??(p.id==='B23'?-54.561:19.715),-p.out,1.995,side)
    if(p.annex){
      const north=wells(ctx,line,0,roof,up?'Manhattan & The Bronx':'Coney Island','D',undefined,'Exit '+p.annex.street)
      north.stairs(p.annex.foot-25,-1,1.992,side)
    }
  }
}

function screen(b:Batch,a:number,z:number,x:number,k:number){
  if(z<=a)return
  const d=(a+z)/2,w=z-a
  b.box('column',d,x,.153,.133,.306,w,pine)
  b.box('column',d,x,roof-.077,.172,.154,w,green)
  for(const h of [.628,2.416])b.box('column',d,x,h,.129,.088,w,green)
  const board=exteriorSkin(b,'siding')
  b.sweep(board,a,z,[[x-k*.049,.244],[x-k*.049,.603],[x+k*.046,.603],[x+k*.046,.244]],cream,1.241)
  b.sweep(board,a,z,[[x-k*.058,2.41],[x-k*.058,roof],[x+k*.058,roof],[x+k*.058,2.41]],cream,1.241)
  b.sweep(exteriorSkin(b,'wire'),a,z,[[x,.651],[x,2.398]],0x526055,1.016)
  const count=Math.ceil(w/1.532)
  for(let i=0;i<=count;i++){
    const v=a+w*i/count
    b.box('column',v,x,roof/2,.135,roof,.107,green)
    for(const j of [.35,2.221])b.box('steel',v,x+k*.072,j,.014,.111,.068,0x91a193)
  }
  for(const h of [1.26,1.884])b.box('column',d,x,h,.087,.059,w,green)
}
function endWall(b:Batch,d:number,w:number,k:number,tall:boolean,front=0,cherry=false){
  if(front){
    const frame=cherry?0x8d3024:green
    for(const [l,r] of [[-w,-front-1.109],[-front+1.109,front-1.109],[front+1.109,w]]){
      const x=(l+r)/2,span=r-l
      if(span<.024)continue
      b.box('column',d,x,1.297,span,2.596,.163,green)
      if(span<.3)continue
      b.box('base',d,x,.421,span-.103,.678,.199,cream)
      if(cherry){
        const blocks=exteriorSkin(b,'glass-block')
        for(const sign of directions)b.face(blocks,d+sign*.123,x,1.58,span-.228,1.421,sign>0?Math.PI:0)
      }else b.box('glass',d,x,1.578,span-.201,1.474,.214,0x789292)
      for(let u=l+.674;u<r;u+=.712)b.box('column',d,u,1.576,.074,1.568,.24,green)
    }
    for(const s of directions){
      const x=front*s
      for(const j of directions){
        const edge=x+j*1.089
        b.box('column',d,edge,1.26,.115,2.524,.214,frame)
        b.box('column',d+.464,edge,1.089,.084,2.169,.922,frame)
        b.box('glass',d+.464,edge,1.549,.097,.944,.719,0x81a7aa)
      }
      b.box('column',d,x,2.38,2.297,.379,.255,frame)
      const q=facing(b,d,x,k)
      q.sign(wayfinding(b,'To Trains','D'),.137,0,2.376,1.979,.317,1)
      q.sign(wayfinding(b,'Exit'),-.137,0,2.376,1.979,.317,-1)
    }
    return
  }
  if(tall&&k>0){
    for(const side of directions){
      const a=5.684
      b.box('column',d,side*(w+a)/2,roof/2,w-a,roof,.223,green)
      b.box('cement',d,side*(w+a)/2,1.285,w-a-.278,2.217,.244,0xb7a99a)
      b.box('column',d,a*side,1.383,.126,1.943,.269,green)
    }
    b.box('cement',d,0,.286,11.527,.578,.216,0xc1b6a1)
    b.box('column',d,0,2.458,11.527,.264,.194,green)
    for(let i=-4;i<=4;i++)b.box('column',d,i*1.263,1.438,.044,1.881,.117,pine)
    bayWindow(b,d)
    return
  }
  b.box('column',d,0,1.239,2*w,2.478,.151,pine)
  for(const y of [.28,2.416])b.box('column',d,0,y,2*w+.176,.168,.267,green)
  const count=Math.floor(2*w/1.067)
  for(let i=0;i<count;i++){
    const u=w*((i+.5)*2/count-1)
    b.box('paint',d,u,1.36,2*w/count-.074,2.005,.197,cream)
    b.box('glass',d,u,1.693,2*w/count-.138,1.202,.209,tall?0x78a099:0x5f746d)
    b.box('column',d,u,1.74,2*w/count,.058,.227,green)
    b.box('column',d,u,1.687,.047,1.25,.237,green)
  }
  const x=facing(b,d,0,k)
  x.box('column',.191,0,1.648,3.62,.561,.249,green)
  x.sign(wayfinding(b,'NYC Transit'),.322,0,1.648,3.523,.494,1)
}

export function westHall(state:Layout,b:Batch){
  const p=house(state)
  const {start:a,end:z,gate:d,half:w,mid:m,out:k}=p
  const q=box(hall,a,z,-w,w),open=2.371
  const holes=cuts(state,0).above.map(o=>{
    const {d,x,c}=o.axis
    return box(hall,(o.a-d)*c,(o.z-d)*c,(o.l-x)*c,(o.r-x)*c)
  })
  const main=holes.filter(o=>o.a>a&&o.z<z)
  if(p.annex)northHouse(state,b,p,holes.filter(o=>o.a>z))
  room(state,b,q,roof,[],main,1.079)
  run(state,b,hall,()=>{
    const length=z-a,t=(a+z)/2
    b.box('cement',t,0,-.141,2*w+.175,.263,length+.035,0x928875)
    for(const s of directions){
      const x=s*w
      const side=!p.front||p.id==='B17'
      if(side){
        screen(b,a,m-open,x,s)
        screen(b,m+open,z,x,s)
      }else screen(b,a,z,x,s)
      endWall(b,s>0?z:a,w,s,!!p.interchange,s<0?p.front:0,p.id==='B14')
      for(const v of side?[m-open,m+open]:[]){
        b.box('column',v,x,1.246,.198,2.51,.181,pine)
        b.box('paint',v,x,.235,.207,.451,.188,0xe4b43f)
      }
      b.box('column',t,x,-.198,.298,.441,length+.379,pine)
      for(const y of [-.418,-.039])b.box('column',t,x,y,.341,.058,length+.462,green)
      for(const y of [roof-.134,roof-.25])b.pipe('rubber',a,z,x-s*.114,y,.034,0x42423c)
      for(let v=a+.26;v<z;v+=3.031){
        if(Math.abs(v-m)<open+.42)continue
        b.box('column',v,x+s*.107,1.147,.124,3.027,.187,green)
        for(const y of [-.073,.293,roof-.179])b.pole('steel',v,x+s*.173,y,.027,.083,silver)
      }
      // The steel hangers carry the gallery below the track stringers.
      for(let v=a+.316;v<z;v+=4.152){
        b.box('column',v,0,-.329,2*w+.258,.243,.212,green)
        member(b,'column',b.coord(v,x-s*1.431,-.407),b.coord(v,x-.04*s,-1.227),.133,.17,pine)
      }
    }
    for(const u of [-6.247,-2.962,2.962,6.247]){
      spans(a,z,u-.114,u+.114,holes,(a,z)=>{
        const mid=(a+z)/2,len=z-a
        if(len<.18)return
        b.box('column',mid,u,roof-.064,.23,.116,len,0x888c81)
        for(let j=a+1.208;j<z-1.21;j+=2.545){
          b.box('lamp',j,u,roof-.153,.206,.071,2.344,0xfff0bf)
          for(const s of directions)b.box('steel',j+s*1.196,u,roof-.144,.239,.073,.069,green)
        }
      })
    }
    for(let v=a+.149;v<z;v+=2.443)
      spans(v-.064,v+.064,-w,w,holes,(a,z,l,r)=>{
        b.box('column',(a+z)/2,(l+r)/2,roof-.051,r-l,.086,z-a,pine)
      })
    conventional(state,b,hall,d,k,0,-w,w,'D',p.exit,p.tripods)
    const machines=p.ticket??(p.interchange?2:1)
    const edge=(k>0?z:a)-.477*k
    for(let i=0;i<machines;i++){
      const x=(p.front?-2.561:-w+1.647)+i*.907
      ticketMachine(b,edge,x,k)
      state.blocks.push(box(hall,edge-.32,edge+.32,x-.403,x+.403))
    }
    if(p.interchange){
      const x=7.836
      for(const s of directions){
        woodBench(b,20.854,x*s,0,-s)
        state.blocks.push(box(hall,19.344,22.352,s*(x-.427),s*(x+.414)))
        litterBin(b,12.822,x*s,0)
        state.blocks.push(box(hall,12.454,13.142,s*(x-.368),s*(x+.368)))
      }
    }
    const u=p.front?3.207:4.983,s=d+2.09*k
    stationBooth(facing(b,s,u,k),0,0,pine)
    state.blocks.push(box(hall,s-1.169,s+1.169,u-1.181,u+1.181))
    if(!p.interchange){
      for(let x=-w+.101;x<w-.056;x+=.206){
        b.box('sleeper',t,x,.012,.204,.018,length-.125,0xb39c7b)
      }
      for(let d=a+.18;d<z;d+=3.16)b.box('steel',d,0,.021,w*2-.15,.009,.023,0x85775f)
    }
    for(const s of directions){
      const q=facing(b,d-2.582*k,s*(p.interchange?3.615:6.83),k)
      q.box('paint',0,0,2.339,3.464,.328,.108,navy)
      q.sign(wayfinding(b,s>0?'Manhattan & The Bronx':'Coney Island','D'),.062,0,2.34,3.419,.312,1)
      q.sign(wayfinding(b,'Exit '+p.street),-.062,0,2.34,3.419,.312,-1)
    }
  })
  return [{axis:hall,a:k>0?a+1.778:d+1.858,z:k>0?d-1.858:z-1.778,
    lanes:[-1.044,1.044],spacing:p.interchange?9.316:p.id==='B13'?4.217:6.954}]
}

// Two passageways go around the shuttered north house at 71 St,
// 79 St and Fort Hamilton Parkway. Only the main house has a crossover.
function northHouse(state:Layout,b:Batch,p:WestHouse,holes:ReturnType<typeof box>[]){
  const {foot:d,x,street}=p.annex!
  const a=d-31.444,z=d-10.095,gate=d-15.693,h=2.46
  const len=z-a,mid=(a+z)/2,w=9.116,core=5.698
  const q=box(hall,a,z,-w,w)
  room(state,b,q,roof,[],holes)
  state.blocks.push(box(hall,a,z,-core,core))
  run(state,b,hall,()=>{
    b.box('column',mid,0,-.193,w*2+.095,.372,len,green)
    b.box('base',mid,0,1.258,2*core,2.541,len-.108,cream)
    for(const s of directions){
      const u=x*s,c=facing(b,gate,u,1)
      screen(b,a,z,w*s,s)
      b.box('column',a,(core+w)*s/2,1.294,w-core,roof,.177,pine)
      b.box('column',mid,s*core,1.722,.137,1.33,len-.186,pine)
      for(let i=0;i<14;i++){
        const v=a+len*(i+.5)/14
        b.box('paint',v,s*(core+.084),1.71,.047,1.148,len/14-.082,0x778477)
      }
      const cap=(w+core)/2
      for(const j of directions){
        const l=cap+j*1.23
        b.box('column',z,s*l,1.296,.934,2.611,.167,green)
        b.box('base',z,s*l,1.306,.837,2.419,.179,cream)
      }
      const door=facing(b,z,0,1)
      door.box('column',0,s*3.178,1.115,1.941,2.241,.169,pine)
      door.sign(crewDoor(b),.095,s*3.178,1.356,.787,.315,1)
      const entry=controlEntry(b,'D'),exit=towardExit(b,street)
      if(p.id!=='B13')rotors(b,gate,[u-s*.972])
      else{
        c.box('steel',0,s*.924,.629,.336,1.223,1.176,silver)
        for(let j=0;j<3;j++){
          const t=j*2*Math.PI/3
          b.rod('steel',c.at(.382,s*.757,.868),c.at(.382+.373*Math.cos(t),s*.381,.868+.378*Math.sin(t)),.033,silver)
        }
      }
      readerLane(c,0,'D',exit,entry)
      const l=Math.min(u,s*core),r=Math.max(u,s*core)
      if(s>0)bars(b,gate,u+.574,w)
      else bars(b,gate,-w,u-.574)
      state.blocks.push(box(hall,gate-.737,gate+.737,s*core,u-.47*s),
        box(hall,gate-.737,gate+.737,u+.47*s,w*s))
      b.box('column',gate,(l+r)/2,2.321,r-l,.17,.144,green)
      b.box('column',mid,s*w,h,.128,.316,len,pine)
      for(const o of holes.filter(o=>o.l*s>0)){
        const v=o.z+.487
        b.box('lamp',(v+z)/2,u,h,.226,.064,z-v,0xfff0c9)
      }
    }
  })
}
