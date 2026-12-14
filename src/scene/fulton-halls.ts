// The A/C mezzanine is split by the two levels of the Nassau Street
// railway. Doorways through both platform walls are at grade. Neither
// side of the transfer hall passes above or through the other track.
import type {Batch} from './geometry.ts'
import type {Axis,Room} from './hub-plan.ts'
import {position} from './hub-plan.ts'
import {at,blade,box,room,run,side,skin,strip,wall,type XY} from './hub-room.ts'
import {wayfinding} from './union-stairs.ts'
import {fareControl} from './fare-control.ts'
import {connector} from './union-gallery-signs.ts'
import {broad,cross,doorways,fultonY,hallHeight,lex,loft,william,willY,type FLine,type Plan} from './fulton-plan.ts'
import {holes,turnHead} from './fulton-vertical.ts'

export const westEnd=-9.327,eastEnd=5.647
export const eastWidth=5.392
export const westernWidth=4.584
const williamLip=123.153
const bronze=0x87704b
const navy=0x3b5068

// Use the physical wall positions on each side rather than relying on
// the height of the currently active player. Each bridge can be walked
// in either direction, from a projected platform or the native one.
export function doorway(state:Plan,b:Batch,q:FLine,up:boolean,i:number,u:number){
  const ctx=q.ctx.find(c=>c.deck.uptown===up)!
  const {deck,north}=ctx
  const axes=q.axis
  const x=deck.inward<0?deck.left:deck.right
  const pair=doorways(ctx.id,up)[i]
  const [a,z]=pair.map(o=>position(axes,deck.d+north*o,x))
  const [p,r]=[a,z].sort((a,b)=>a.v-b.v)
  const floor:XY[]=[[p.u,p.v],[u,p.v],[u,r.v],[r.u,r.v]]
  skin(state,b,floor,axes.h)
  skin(state,b,floor,axes.h+hallHeight,[],true)
  for(const [a,z] of [[0,1],[2,3]])wall(state,b,floor[a],floor[z],axes.h,hallHeight)
  state.rooms.push(box(cross(axes.h),Math.min(u,p.u,r.u)-.859,Math.max(u,p.u,r.u)+.859,-r.v,-p.v))
}

export function mainRoom(state:Plan,b:Batch,q:Room,y=hallHeight){
  room(state,b,q,y,holes(state,q),holes(state,q,true))
}

export function light(state:Plan,b:Batch,q:Room,off:number[],height=hallHeight){
  run(state,b,q.axis,()=>{
    for(const x of off)strip(b,q.a+.083,q.z-.083,x,height,true)
  })
}

function cap(state:Plan,b:Batch,q:Room,text:string,lanes:number,id:'229'|'418'|'M22',end:number){
  const ref=state.lines.get(id)!.ctx[0]
  const p={...q.axis}
  const {u,v}=position(p,end>0?q.z:q.a,0)
  const axis:Axis={u,v,h:p.h,s:p.c,c:-p.s,d:0,x:0}
  run(state,b,axis,()=>fareControl({...ref,b,f:0,y:hallHeight},
    {a:q.l,z:q.r,x:0,s:end,street:text,lanes,upper:true}))
}

export function west(state:Plan,b:Batch){
  const q=box(cross(0),-164.518,westEnd,-westernWidth,westernWidth)
  mainRoom(state,b,q)
  side(state,b,q,-1,hallHeight,[],navy)
  side(state,b,q,1,hallHeight,[[-128.744,-73.971]],navy)
  cap(state,b,q,'Fulton St & Broadway',4,'418',-1)
  light(state,b,q,[-2.876,2.876])
  const lower=[...state.lines.values()].find(q=>q.id.startsWith('M22')&&!q.axis.h)!
  doorway(state,b,lower,true,0,westEnd)
  run(state,b,q.axis,()=>{
    const west=wayfinding(b,'Fulton Center','45'),east=wayfinding(b,'Brooklyn & Jamaica','JZ')
    for(const u of [-141.336,-110.119,-70.03,-34.813,-8.871]){
      const key=u===-141.336?wayfinding(b,'Uptown','45'):east
      const back=u===-141.336?wayfinding(b,'Downtown','45'):west
      blade(b,u,0,hallHeight,3.191,key,back)
    }
  })
}

export function east(state:Plan,b:Batch){
  const q=box(cross(0),eastEnd,97.173,-eastWidth,eastWidth)
  mainRoom(state,b,q)
  for(const s of [-1,1,-2,2])side(state,b,q,s,hallHeight,[],navy)
  light(state,b,q,[-4.723,4.925])
  run(state,b,q.axis,()=>{
    const straight=wayfinding(b,'William Street','23')
    const back=wayfinding(b,'Broad St','JZ')
    for(const u of [35.846,49.964,63.918,80.377])blade(b,u,0,hallHeight,2.857,straight,back)
    blade(b,9.014,1.224,hallHeight,1.833,back,straight)
  })
  // One floor above the eastern passage the route doubles back.
  // Ascending from below a passenger turns right at the flat landing.
  const turn=box(cross(broad/2),8.613,turnHead+3.194,-3.187,3.187)
  mainRoom(state,b,turn)
  for(const s of [-1,1,-2,2])side(state,b,turn,s,hallHeight)
  light(state,b,turn,[-2.827,2.827])
  const upper=box(cross(broad),eastEnd,27.113,-5.695,5.695)
  mainRoom(state,b,upper)
  for(const s of [-1,1])side(state,b,upper,s,hallHeight)
  const high=[...state.lines.values()].find(q=>q.id.startsWith('M22')&&q.axis.h>0)!
  doorway(state,b,high,false,0,eastEnd)
  cap(state,b,upper,'Fulton St & Nassau St',5,'M22',1)
  light(state,b,upper,[-4.617,4.617])
  run(state,b,upper.axis,()=>{
    blade(b,21.156,0,hallHeight,3.194,wayfinding(b,'Exit Nassau St & Fulton St'),wayfinding(b,'Broad St','JZ'))
  })
}

export function williamTransfer(state:Plan,b:Batch){
  const w=william(loft)
  const main=box(w,-97.395-willY,6.791-willY,-6.627,6.627)
  const north=box(w,11.562-willY,51.174-willY,-4.33,4.33)
  mainRoom(state,b,main)
  mainRoom(state,b,north)
  for(const s of [-1,1])side(state,b,north,s,hallHeight)
  side(state,b,north,-2,hallHeight)
  cap(state,b,north,'William St & Fulton St',5,'229',1)
  const width=5.514
  const edge=box(cross(loft),80.498,williamLip,-width,width)
  mainRoom(state,b,edge)
  for(const s of [-1,1,-2])side(state,b,edge,s,hallHeight,[],bronze)
  const atSide=(v:number)=>w.d+(v-w.v+w.s*main.l)/w.c
  const cut:[number,number]=[atSide(-width),atSide(width)]
  side(state,b,main,-1,hallHeight,[cut],bronze)
  side(state,b,main,1,hallHeight,[],bronze)
  side(state,b,main,2,hallHeight,[],bronze)
  cap(state,b,main,'John St & William St',4,'229',-1)
  const lo=at(w,cut[0],main.l),hi=at(w,cut[1],main.l)
  const floor:XY[]=[[edge.z,-width],lo,hi,[edge.z,width]]
  skin(state,b,floor,loft)
  skin(state,b,floor,loft+hallHeight,[],true)
  for(const [i,j] of [[0,1],[2,3]])wall(state,b,floor[i],floor[j],loft,hallHeight,bronze)
  state.rooms.push(box(edge.axis,edge.z-.478,Math.max(lo[0],hi[0])+.488,-width,width))
  light(state,b,edge,[-4.677,4.786])
  light(state,b,main,[-3.212,3.212])
  light(state,b,north,[-2.742,2.742])
  run(state,b,w,()=>{
    const key=wayfinding(b,'William St','23','',true),west=wayfinding(b,'Fulton Center','ACJZ45')
    for(const v of [-86.094,-53.121,-7.676,35.124])
      blade(b,v-willY,0,hallHeight,2.886,v>0?key:west,key)
  })
  run(state,b,edge.axis,()=>{
    const william=wayfinding(b,'William St','23')
    blade(b,100.696,0,hallHeight,3.266,william,wayfinding(b,'Nassau St','ACJZ', '',true))
    blade(b,119.308,0,hallHeight,3.144,william,connector(b,'to-A38'))
  })
}

export function lexNorth(state:Plan,b:Batch){
  const line=state.lines.get('418')!
  for(const up of [false,true]){
    const edge=up?-129.373:-149.229
    const out=up?-111.728:-164.892
    const cuts=doorways('418',up)[1]
    const q=box(cross(lex),edge,out,-(cuts[1]+fultonY),-(cuts[0]+fultonY))
    mainRoom(state,b,q)
    doorway(state,b,line,up,1,edge)
    for(const s of [-1,1])side(state,b,q,s,hallHeight)
    cap(state,b,q,'Broadway & Fulton St',up?5:4,'418',up?1:-1)
    light(state,b,q,[-3.657,3.657])
    run(state,b,q.axis,()=>{
      const key=wayfinding(b,up?'Uptown & The Bronx':'Downtown & Brooklyn','45')
      const back=wayfinding(b,'Exit Broadway & Fulton St')
      blade(b,out+(up?-2.314:2.314),0,hallHeight,2.921,up?back:key,up?key:back)
    })
  }
}
