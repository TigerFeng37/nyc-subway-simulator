// At Clinton and Kingston the fare control is on the same floor as
// the train. Rockaway only uses this arrangement at its eastern end.
import {avenue,position,type Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Crossing} from './paid-station.ts'
import type {Batch} from './geometry.ts'
import {localRibs} from './fulton-local.ts'
import {shell,flight,controlRow} from './fulton-ticket.ts'

const mint=0x76a280,gold=0xcda051,wine=0x893332
const grid=avenue(0)
const clinton='Clinton Av & Fulton St',washington='Washington Av & Fulton St'
const kingston='Kingston Av & Fulton St',throop='Throop Av & Fulton St'

function doors(ctx:BayContext){
  const up=ctx.deck.uptown
  if(ctx.id==='A44')return [
    {d:up?96.876:90.942,w:11.938,label:clinton,paint:mint,stairs:[-1,1],
      short:3,tall:0,booth:up,machine:up,help:true},
    {d:up?-92.825:-95.478,w:10.211,label:washington,paint:mint,stairs:[-1],
      short:up?0:3,tall:up?2:0,machine:!up,help:!up}
  ]
  if(ctx.id==='A47')return [
    {d:up?5.092:2.123,w:13.716,label:up?throop:kingston,paint:gold,stairs:[-1,1],
      short:3,booth:up,machine:up,help:up}
  ]
  return [{d:-89.306,w:10.776,label:'Rockaway Av & Fulton St',paint:wine,stairs:[-1,1],
    short:0,tall:up?2:0,exitOnly:true,machine:up,help:up}]
}

export function directAccess(ctx:BayContext){
  for(const q of doors(ctx))ctx.fare(q.d,q.label,q.w,undefined,true)
}

export function directRooms(state:Layout,b:Batch){
  const aisles=[]
  for(const ctx of state.main.ctx){
    const {deck}=ctx,s=deck.uptown?1:-1
    const back=position(state.main.axis,deck.d,deck.inward>0?deck.right:deck.left)
    const x=(offset:number)=>back.u+s*offset
    const gate=3.676,depth=8.343
    for(const q of doors(ctx)){
      const d=back.v+q.d,a=d-q.w/2,z=d+q.w/2
      const west=q.label===clinton
      const lo=ctx.id==='A50'?(s>0?-118.1:-131.81):q.label===washington&&s<0?-106.97:a
      const hi=west?(s>0?116.02:103.55):z
      shell(state,b,grid,lo,hi,x(0),x(depth),-s,a,z,q.paint,[x(1.177),x(4.741),x(7.344)])
      state.rooms.push(box(grid,a+.237,z-.237,x(-.784),x(gate-.831)))
      run(state,b,grid,()=>{
        controlRow(ctx,b,x(gate),s,{...q,d,inbound:s>0?'Manhattan':'Euclid Av'})
        for(const k of q.stairs){
          const v=k<0?lo+.171:hi-.171
          flight(b,v,x(depth-1.267),k,q.label.split(' & ')[0])
        }
      })
      aisles.push({axis:grid,a:a+.576,z:z-.576,lanes:[x(1.321)],spacing:9.464})
    }
  }
  return aisles
}

function local(id:string,name:string):Crossing{
  return {
    tracks:{[id]:{service:'C',grid}},
    access(ctx){directAccess(ctx);localRibs(ctx)},
    parts:[{name,make:directRooms}]
  }
}
export const clintonWashington=local('A44','Clinton Avenue and Washington Avenue end controls')
export const kingstonThroop=local('A47','Kingston and Throop mid-platform entrances')
