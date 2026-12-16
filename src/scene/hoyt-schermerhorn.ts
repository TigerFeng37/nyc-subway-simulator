// Positive longitudinal distance is west toward Hoyt Street. Both the
// G for Church Avenue and the A/C for Manhattan run in that direction.
// A single N108 fare array separates the crossover from the public hall.
import type {Crossing} from './paid-station.ts'
import {HALF,PI,type Batch} from './geometry.ts'
import {inside,position,roomFrame,type Layout,type Room} from './hub-plan.ts'
import {blade,box,run} from './hub-room.ts'
import {cuts} from './paid-wells.ts'
import {lobby} from './paid-halls.ts'
import {wayfinding} from './union-stairs.ts'
import {height,ceiling as y,hoytAccess} from './hoyt-stairs.ts'
import {bondWall,loeserWall} from './hoyt-ceramic.ts'
import {control,wideLane} from './hoyt-control.ts'
import {tiledPier} from './hoyt-supports.ts'
import {serviceDoor,district,entrance,information,entryArrow,mouth,streetSide as r} from './hoyt-entrances.ts'

const frame=(h:number)=>roomFrame(0,0,h,-HALF)
const axis=frame(height),left=-10.972
const a=-16.764,z=48.768,bond=-72.238,hoytEnd=90.344,wall=12.446,mid=(wall+r)/2
const portal=(k:number)=>({k,d:mid,w:r-wall})
const booth='Exit Hoyt St & Bond St'
const first='Schermerhorn St & Hoyt St',last='Schermerhorn St & Bond St'

function structure(state:Layout,b:Batch,hall:Room){
  const slots=[-9.723,-4.876,0,4.876,9.723,14.632]
  b.sweep('base',a,z,[[left,y-.032,.85],[0,y-.032,1.24],[r,y-.032,.85]],0xf4eee2,2.438)
  for(let i=-3;i<=10;i++){
    const d=i*4.572
    const span=hall.r-hall.l,x=(hall.l+hall.r)/2
    b.box('base',d,x,y-.163,span,.177,.413,0xede9df)
    for(const u of slots){
      if(u===14.632&&d<18&&d>0||i===1&&u>=4.876)continue
      const p=position(axis,d,u)
      if(state.blocks.some(t=>inside(t,p,1.184)))continue
      state.blocks.push(box(axis,d-.322,d+.322,u-.322,u+.322))
      tiledPier(b,d,u,0,y-.211,.6096,0x777269)
    }
    // Transverse fluorescent bays over the central crossover are clear
    // of the overhead directions at the stairheads.
    for(const u of [-4.231,0,4.231,14.487]){
      const v=d+1.497
      b.box('steel',v,u,y-.213,2.55,.078,.209,0x74716d)
      for(const k of [-1,1])b.box('lamp',v+k*.047,u,y-.266,2.421,.034,.073,0xebeee9)
    }
  }
  for(const u of [-9.722,-4.876,4.876,9.722,14.632]){
    b.box('base',(a+z)/2,u,y-.138,.67,.271,z-a,0xd9d7cc)
    for(let i=0;i<2;i++)b.pipe('column',a,z,u+.381+i*.082,y-.186,.032,0x6b645c)
  }
}

function hall(state:Layout,b:Batch){
  const line=state.lines.get('A42')!,room=box(axis,a,z,left,r)
  const lights=[-8.547,-3.628,3.628,8.547,13.72,17.65]
  lobby(state,b,line,room,y,{...cuts(state,height),lights,band:0,tone:.91,
    open:[portal(-2),portal(2),mouth(23.2)]})
  control(state,b,axis,a,z,y)
  run(state,b,axis,()=>{
    structure(state,b,room)
    for(const d of [-11.3,18.47,39.287])serviceDoor(b,d,left,1,d>32)
    district(b,34.29,r)
    entrance(state,b,axis,23.2,'Schermerhorn St',false)
    information(b,-7.22,r,-1)
    information(b,3.625,left,1)
    const gate=wayfinding(b,booth),arrive=wayfinding(b,'Trains','ACG','',true)
    const west=entryArrow(b,false),east=entryArrow(b,true)
    for(const v of [-12.921,16.627,44.859]){
      blade(b,v,1.724,y,2.703,v<0?gate:arrive,v>0?gate:arrive)
      blade(b,v,16.098,y,2.664,west,east)
    }
    // The way to the wide gate runs north across the two central wells.
    const direct=roomFrame(-wideLane,0,height)
    run(state,b,direct,()=>{
      for(const d of [-4.618,3.133])blade(b,d,0,y,2.654,gate,arrive)
    })
  })
  return [{axis,a:a+2,z:z-2,lanes:[-2.48,2.48],spacing:13.906},
    {axis,a:a+.346,z:z-.317,lanes:[15.97,17.28],spacing:17.22}]
}

function passage(state:Layout,b:Batch,west:boolean){
  const line=state.lines.get('A42')!
  const lo=west?z:bond,hi=west?hoytEnd:a
  const landing=west?86.2:-67.2
  const door=mouth(landing,west)
  if(west)door.d+=.832
  lobby(state,b,line,box(axis,lo,hi,wall,r),y,{band:0,warm:true,tone:.935,
    open:[portal(west?-2:2),door]})
  run(state,b,axis,()=>{
    b.sweep('base',lo,hi,[[wall,y-.032,.82],[mid,y-.032,1.125],[r,y-.032,.82]],0xf5ecd8,2.438)
    entrance(state,b,axis,landing,west?first:last,west)
    if(west){
      serviceDoor(b,59.231,wall,1,true)
      information(b,72.832,r,-1)
      serviceDoor(b,51.041,r,-1)
    }else{
      loeserWall(b,-64.42,hi,r,y)
      bondWall(b,lo,hi,wall)
      information(b,-19.617,r,-1)
      serviceDoor(b,-27.648,r,-1)
      serviceDoor(b,-44.864,wall,1)
      // The stainless pair beyond the turn to the Bond exit marks
      // the sealed continuation toward Livingston Street.
      b.box('steel',bond+.068,mid,1.169,2.214,2.338,.097,0x626762)
      for(const k of [-1,1]){
        b.box('steel',bond+.141,mid+k*.512,1.146,1.004,2.292,.078,0x9f9d90)
        b.box('column',bond+.132,mid+k*.425,2.697,.774,.353,.031,0x363532)
      }
      b.face(wayfinding(b,'Exit '+last),bond+.188,mid,2.482,2.02,.295,PI)
    }
    for(let d=lo+1.92;d<hi-.42;d+=3.048){
      b.box('base',d-.912,mid,y-.115,r-wall,.23,.368,0xd6d0bd)
      b.box('column',d,mid,y-.222,3.779,.094,.209,0x5e594e)
      for(const k of [-1,1])b.box('lamp',d+k*.058,mid,y-.284,3.715,.035,.082,0xf1ebce)
    }
    const out=entryArrow(b,!west),inward=wayfinding(b,'Trains','ACG')
    for(const d of [lo+7.119,hi-6.13])blade(b,d,mid,y,2.826,west?out:inward,west?inward:out)
  })
  return [{axis,a:lo+.641,z:hi-.639,lanes:[mid-.913,mid+.877],spacing:18.583}]
}

export const hoyt:Crossing={
  tracks:{A42:{service:'A',grid:frame(0)}},
  access:hoytAccess,
  parts:[
    {name:'Schermerhorn Street crossover and N108',make:hall},
    {name:'Bond Street and Loeser’s passage',make:(s,b)=>passage(s,b,false),show:p=>p.h>1},
    {name:'Hoyt Street entrance',make:(s,b)=>passage(s,b,true),show:p=>p.h>1}
  ]
}
