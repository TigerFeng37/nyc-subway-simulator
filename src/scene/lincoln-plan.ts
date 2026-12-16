// The Broadway local has shallow side platforms. At both stations the
// sidewalk stairs are on the far side of the turnstiles. The two upper
// landings at Lincoln Center lead to a paid underpass farther south.
import {type Axis,type Line,position,roomFrame} from './hub-plan.ts'
import type {BayContext} from './nyc-bay.ts'
import {HALF} from './geometry.ts'

export const pitch=4.572
export const stage='124',theatre='126'
export const titles={north:'66 St & Broadway',south:'65 St & Columbus Av',fifty:'50 St & Broadway'}
const north=8*pitch
// A flight is divided by a rail down the middle. From each platform
// descend north, take a quarter turn, then continue under the tracks.
export const cross={
  end:-14*pitch,top:-13*pitch,turn:-13*pitch+5.01,
  width:3.192,inner:14.947,
  rise:4.275,step:.171,part:1.368,run:2.431
}

export type Hall={
  axis:Axis;gate:number;w:number;up:boolean;loc:keyof typeof titles
}
export const title=(q:Hall)=>titles[q.loc]
export function hall(line:Line,ctx:BayContext):Hall{
  const {deck,id}=ctx,up=deck.uptown,s=up?1:-1
  const rear=position(line.axis,deck.d,deck.inward>0?deck.right:deck.left)
  const lc=id===stage
  // Offsets use the actual platform centers. The GTFS coordinates are
  // displaced from the centers in opposite directions at the two stops.
  const center=lc?north+(up?-3.048:13.716):-11*pitch
  const w=lc?4*pitch:5*pitch
  return {loc:lc?'north':'fifty',up,w,gate:lc?2.886:3.174,
    axis:roomFrame(rear.u,center,0,s*HALF)}
}

export function south(line:Line):Hall{
  const ctx=line.ctx.find(q=>!q.deck.uptown)!
  const {u}=hall(line,ctx).axis
  const bottom=-17*pitch,top=cross.top
  return {loc:'south',up:false,w:top-bottom,gate:6.469,
    axis:roomFrame(u,(top+bottom)/2,0,-HALF)}
}

// Fixed physical bays in both directions, clear of the murals and of
// equipment-room doors in the 50 Street extension. Each platform has
// two Help Points. The others are beside the fare lines.
const furniture={
  '124':{help:[-9,4],seat:[-12,-5,0,15],bin:[-7,2,17]},
  '126':{help:[-6,9],seat:[-15,-3,2,7,13],bin:[-4,5,14]}
}
export function lincolnSlot(id:keyof typeof furniture,offset:number){
  const i=Math.floor(offset/pitch)
  const q=furniture[id]
  return q.help.includes(i)?4:q.seat.includes(i)?8:q.bin.includes(i)?9:0
}

export function access(ctx:BayContext,line:Line){
  const q=hall(line,ctx)
  ctx.fare(q.axis.v,title(q),q.w,q.loc==='north'?(q.up?'EL237':'EL238'):undefined,true)
  if(ctx.id!==stage)return
  if(q.up)ctx.fare((cross.top+cross.end)/2,'Underpass',cross.top-cross.end,undefined,true)
  else{
    const hall=south(line)
    ctx.fare(hall.axis.v,title(hall),hall.w,undefined,true)
  }
}
