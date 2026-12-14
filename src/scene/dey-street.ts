// Unpaid passage between separate stations. The doors lead out through
// a fare array first. At the other end the player can select a new
// service on the far side of the second control line.
import {HALF,type Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {local,roomFrame,type Axis,type Layout,type Point} from './hub-plan.ts'
import {blade,box,room,run,side,strip} from './hub-room.ts'
import {fareControl} from './fare-control.ts'
import {plate,label} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'

const length=91.44
const half=4.4196
const top=3.413
export const fultonGate=roomFrame(-124.152,-73.914,0,-Math.PI/2)
export function deyWalk(state:Layout,b:Batch,axis:Axis,west:boolean){
  const near=state.lines.get(west?'418':'R25')!.ctx[0]
  const q=box(axis,0,length,-half,half)
  room(state,b,q,top)
  state.rooms.push(box(axis,-.721,.49,-half+.077,half-.077))
  for(const k of [-1,1])side(state,b,q,k,top,[],0x748287)
  run(state,b,axis,()=>{
    const go=wayfinding(b,west?'Cortlandt St & PATH':'Fulton Center',west?'RW':'ACJZ2345')
    const back=wayfinding(b,west?'Fulton Center':'Cortlandt St & PATH',west?'ACJZ2345':'RW')
    const notice=plate(b,'dey-exit-reentry',1536,216,(p,w,h)=>{
      p.fillStyle='#131419';p.fillRect(0,0,w,h)
      label(p,'Exit and re-enter',42,h/2,108,w-84,'#fafafa')
    })
    for(const x of [-3.224,-1.273,1.273,3.224])strip(b,0,length,x,top)
    for(let d=1.071;d<length;d+=1.524)for(const s of [-1,1]){
      b.box('steel',d,half*s,top/2,.13,top,.048,0x8d8d89)
      b.box('chrome',d,(half-.077)*s,.193,.115,.386,.09,0x65665e)
    }
    for(const d of [4.87,22.328,46.712,70.357,86.487])blade(b,d,0,top,3.385,go,back)
    for(const d of [1.183,length-1.102])blade(b,d,0,top,3.157,notice,notice)
    for(const d of [14.59,35.926,54.218,78.602])for(const s of [-1,1]){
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

export function deyWest(state:Layout,b:Batch){
  // The paid lobby turns through the existing fare array. The public
  // connector then bends west beneath Broadway toward Church Street.
  const lower=roomFrame(0,0,0,HALF)
  const q=box(lower,-124.152,-102.652,69.168,78.334)
  room(state,b,q,top)
  for(const k of [1,2])side(state,b,q,k,top)
  state.rooms.push(box(lower,-118.952,-107.994,62.429,69.788))
  run(state,b,q.axis,()=>{
    for(const x of [70.491,76.856])strip(b,q.a,q.z,x,top)
    blade(b,-121.871,74.194,top,3.622,wayfinding(b,'Fulton Center'),wayfinding(b,'Oculus • PATH','RW'))
  })
  deyWalk(state,b,fultonGate,true)
}
