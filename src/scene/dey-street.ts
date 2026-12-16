// Unpaid passage between separate stations. The doors lead out through
// a fare array first. At the other end the player can select a new
// service on the far side of the second control line.
import {HALF,type Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {local,roomFrame,type Axis,type Layout,type Point} from './hub-plan.ts'
import {blade,block,box,room,run,side,strip} from './hub-room.ts'
import {fareControl} from './fare-control.ts'
import {plate,label} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {deyOpening,deyFacade,deyEntrance,deySide} from './fulton-dey.ts'
import type {Plan} from './fulton-plan.ts'

const length=91.44
const half=4.4196
const top=3.413
export const fultonGate=roomFrame(-124.152,-73.914,0,-Math.PI/2)
export function deyWalk(state:Layout,b:Batch,axis:Axis,west:boolean){
  const near=state.lines.get(west?'418':'R25')!.ctx[0]
  const q=box(axis,0,length,-half,half)
  room(state,b,q,top,[],west?[deyOpening(0)]:[],.684)
  state.rooms.push(box(axis,-.721,.49,-half+.077,half-.077))
  const toward=(d:number)=>west?d:length-d
  const dir=west?1:-1
  run(state,b,axis,()=>{
    const go=wayfinding(b,west?'Cortlandt St & PATH':'Fulton Center',west?'RW':'ACJZ2345')
    const back=wayfinding(b,west?'Fulton Center':'Cortlandt St & PATH',west?'ACJZ2345':'RW')
    const notice=plate(b,'dey-exit-reentry',1536,216,(p,w,h)=>{
      p.fillStyle='#131419';p.fillRect(0,0,w,h)
      label(p,'Exit and re-enter',42,h/2,108,w-84,'#fafafa')
    })
    // At the Broadway end a lower steel soffit covers the lobby.
    // Beyond the junction, the lamps sit in a folded diamond grid.
    const edge=-124.152-deySide[0],span=(length-edge)/10
    for(let i=0;i<10;i++)for(const s of [-1,1])for(const t of [-1,1]){
      const d=toward(edge+(i+.5+t*.25)*span),x=s*half*.5
      const l=Math.hypot(half,span/2)
      const yaw=-t*s*dir*Math.atan2(half,span/2)
      b.box('column',d,x,top-.077,.242,.154,l+.119,0x969899,yaw)
      b.box('lamp',d,x,top-.161,.124,.028,l-.239,0xfffbee,yaw)
    }
    for(const x of [-3.311,-1.087,1.087,3.311])for(let i=0;i<20;i++){
      const d=toward((i+.5)*edge/20)
      if(Math.abs(x+dir*2.898)<.89&&Math.abs(d-toward(28.638))<1.59)continue
      b.pole('steel',d,x,top-.05,.153,.099,0x83817c)
      b.pole('lamp',d,x,top-.103,.101,.018,0xfff6df)
    }
    for(const s of [-1,1]){
      const cut=west&&s===1
      const start=-124.152-deySide[1]
      const intervals=cut?[[0,start],[edge,length]]:[[0,length]]
      for(const [a,z] of intervals){
        const d=(a+z)/2
        b.box('base',d,s*half,top/2,.066,top,z-a,0xe1e2db)
        b.box('steel',d,(half-.061)*s,.117,.091,.234,z-a,0x787974)
        for(let u=a;u<z;u+=1.219){
          b.box('steel',u,s*(half-.053),top/2,.031,top,.016,0x686766)
        }
      }
    }
    if(!west){
      const d=toward(28.638),x=2.898
      deyFacade(state,b,d,x)
      block(state,box(axis,d-1.224,d+1.224,x-1.196,x+1.196))
    }
    for(const x of [-2.636,2.636]){
      const d=toward(18.118)
      b.pole('steel',d,x,top/2,.249,top,0xa2a099)
      b.pole('steel',d,x,.104,.276,.208,0x63605b)
      block(state,box(axis,d-.254,d+.254,x-.254,x+.254))
    }
    for(const u of [62.831,82.238]){
      const d=toward(u),x=dir*(half-.649)
      b.box('steel',d,x,1.164,1.31,2.328,5.301,0xaba9a5)
      b.box('rubber',d,x-dir*.661,1.514,.045,1.483,4.707,0x4b4844)
      for(let i=0;i<28;i++)b.box('steel',d,x-dir*.691,.833+i*.049,.051,.041,4.621,0xaba9a5)
      b.box('chrome',d,x-dir*.709,.751,.186,.062,4.832,0xafaea6)
      block(state,box(axis,d-2.664,d+2.664,x-.707,x+.707))
    }
    for(const d of [4.87,22.328,46.712,70.357,86.487])blade(b,d,0,top,3.385,go,back)
    for(const d of [1.183,length-1.102])blade(b,d,0,top,3.157,notice,notice)
    for(const u of [14.59,35.926,54.218,76.263]){
      const d=toward(u),s=-dir
      b.box('column',d,(half-.082)*s,1.717,.133,1.588,2.744,0x232831)
      b.face('ad'+((Math.floor(d)+s)&3),d,(half-.162)*s,1.717,2.593,1.438,-s*Math.PI/2)
    }
  })
  const door:Axis={...axis,s:axis.c,c:-axis.s,x:0,d:0}
  run(state,b,door,()=>fareControl({...near,b,f:0,y:top,
    id:west?'R25':'418'} as BayContext,{a:-half,z:half,x:-length,s:1,upper:true,lanes:6,
    street:west?'Cortlandt Street':'Fulton Center'}))
}
export function deyChoice(axis:Axis,p:Point,west:boolean){
  const {d,x,height}=local(axis,p)
  if(Math.abs(height)<.001&&Math.abs(x)<half&&d>=length-2.548&&d<=length+.119)
    return west?'to-R25' as const:'to-418' as const
}

export function deyWest(state:Plan,b:Batch){
  // The paid lobby turns through the existing fare array. The public
  // connector then bends west beneath Broadway toward Church Street.
  const lower=roomFrame(0,0,0,HALF)
  const q=box(lower,-124.152,-102.652,69.168,78.334)
  room(state,b,q,top,[],[],.684)
  for(const k of [1,2])side(state,b,q,k,top)
  state.rooms.push(box(lower,-118.952,-107.994,62.429,69.788))
  run(state,b,q.axis,()=>{
    for(const x of [70.491,76.856])strip(b,q.a,q.z,x,top)
    blade(b,-121.871,74.194,top,3.622,wayfinding(b,'Fulton Center'),wayfinding(b,'Oculus • PATH','RW'))
  })
  deyWalk(state,b,fultonGate,true)
  deyEntrance(state,b)
}
