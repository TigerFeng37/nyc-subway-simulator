import type {Batch} from './geometry.ts'
import {type Axis,type Layout,type Room,local,position} from './hub-plan.ts'
import {at,box,corners,line,run} from './hub-room.ts'
import {linkHall,spanFlight} from './hub-paid.ts'
import {lobby} from './paid-halls.ts'
import {cuts} from './paid-wells.ts'
import {header,stairRun} from './atlas-stack-stairs.ts'
import {wayfinding} from './union-stairs.ts'
import {panel} from './mixed-station.ts'
import {gates,turn} from './broadway-96-control.ts'
import {agent,bars,rotor} from './broadway-local-control.ts'
import {bridgeCuts,cross,curb103,directions,end103,exit104,flipped,full,main79,mezz,mezzY,mouth103,
  openings,paint,platformY,rotor79,stairs79,stairs86,steel} from './broadway-local-plan.ts'

export function streetStair(state:Layout,b:Batch,axis:Axis,z:number,x:number,w:number,street:number,y:number,sign:string){
  const a=z-stairRun(street-axis.h)
  const stair=spanFlight(state,b,state.main,axis,a,x,w,street,y,paint)
  run(state,b,axis,()=>{
    header({...state.main.ctx[0],b,f:0,y},stair.flight.o,wayfinding(b,'Exit '+sign))
  })
  return stair.low
}

export function edge(state:Layout,k:number){
  const {deck,north}=state.main.ctx.find(ctx=>ctx.deck.uptown===(k>0))!
  return ((deck.inward>0?deck.right:deck.left)-state.main.axis.x)*north
}

// Both 79th Street passages are outside fare control. The main gate
// on each side is close to one stair. At the far end of the grille is
// a full-height turnstile, with entry on the west side only.
export function west79(state:Layout,b:Batch,axis:Axis,street:number){
  for(const k of [-1,1]){
    const x=edge(state,k),gate=x+k*.832,face=main79(k),aux=rotor79(k)
    const [mouth]=openings('122',k),heads=stairs79(k)
    const above=heads.map((d,i)=>{
      const s=i?1:-1
      return streetStair(state,b,s>0?axis:flipped(axis),d*s,s*k*(k>0?16.607:16.917),
        2.103,street,platformY,'79 St|'+(s>0?'North':'South')+' side')
    })
    const hall=box(axis,heads[0]-.487,heads[1]+.487,x,k*18.417)
    lobby(state,b,state.main,hall,platformY,{above,open:[{...mouth,k:-k}],
      band:0xc69c8b,lights:[k*14.874,k*17.463]})
    gates(state,b,cross(axis,face,gate,k),0,1,mouth.street,true,{entry:directions(k),side:k})
    rotor(state,b,cross(axis,aux,gate,k),mouth.street,k>0)
    const ends=[[face-full/2,face+full/2],[aux-.947,aux+.947]].sort((p,q)=>p[0]-q[0])
    let a=hall.a
    for(const [lo,hi] of ends){
      bars(state,b,axis,a,lo,gate,platformY,k)
      a=hi
    }
    bars(state,b,axis,a,hall.z,gate,platformY,k)
    agent(state,b,axis,face+k*2.872,k*17.549,-k,k>0)
    const second=wayfinding(b,'Exit 79 St|'+(k>0?'NE':'SW')+' corner')
    const paid=wayfinding(b,directions(k),'1')
    run(state,b,axis,()=>panel(b,(face+aux)/2,k*15.02,platformY,2.348,
      k>0?second:paid,k>0?paid:second))
  }
}

// The three 86 St controls lead to five stair arms across Broadway.
// The more northerly downtown stair emerges inside The Boulevard.
export function west86(state:Layout,b:Batch,axis:Axis,street:number){
  for(const k of [-1,1]){
    const banks=openings('121',k),x=edge(state,k),gate=x+.844*k
    for(const [i,{d,w,street:title}] of banks.entries()){
      const stairs=stairs86(k).slice(2*i,2*i+2)
      const front=i?14.998:16.238
      const hall=box(axis,stairs[0][0]-(i?3.862:1.739),stairs.at(-1)![0]+(i?5.692:1.739),x,k*front)
      const arms=stairs.map(([at])=>({k,d:at,w:i?2.497:2.843}))
      const niche={k,d:d+5.431,w:2.267}
      if(!i)arms.push(niche)
      lobby(state,b,state.main,hall,platformY,{open:[{k:-k,d,w},...arms],
        lights:[k*(front-.676)],band:0x526b80})
      gates(state,b,cross(axis,d,gate,k),0,1,title,true,{entry:directions(k),side:k,compact:!!i})
      for(const [j,[at,end]] of stairs.entries()){
        const arm=cross(axis,at,0,k),half=arms[j].w/2
        const sign=i?'87 St & Broadway':'86 St|'+(j?'North':'South')+' side'
        const above=streetStair(state,b,arm,end,0,arms[j].w-.359,street,platformY,sign)
        lobby(state,b,state.main,box(arm,front,end+.368,-half,half),platformY,
          {above:[above],open:[{k:-2,d:0,w:2*half}],band:0x526b80})
      }
      if(i){
        agent(state,b,axis,d+4.459,k*14.182,-k)
      }else{
        lobby(state,b,state.main,box(axis,niche.d-niche.w/2,niche.d+niche.w/2,k*front,k*17.65),
          platformY,{open:[{...niche,k:-k}],band:0x526b80})
        agent(state,b,axis,niche.d,k*16.742,-k,k>0)
        run(state,b,axis,()=>{
          const north=wayfinding(b,'Exit 86 St|'+(k>0?'NE':'NW')+' corner')
          const south=wayfinding(b,'Exit 86 St|'+(k>0?'SE':'SW')+' corner')
          for(const u of [-1,1])panel(b,d+u*3.069,k*14.866,platformY,2.31,north,south)
        })
      }
    }
  }
}

// Link the curved wall to a straight shaft with an oblique threshold.
// Its four points also define the walkable connection and ceiling.
function exitOnly104(state:Layout,b:Batch,street:number){
  const line=state.main,q=line.axis
  const {north,deck}=line.ctx.find(c=>c.deck.uptown)!
  const x=deck.inward>0?deck.right:deck.left
  const along=(u:number)=>q.d+north*(end103+u)
  const rail={...mezz,h:q.h}
  const a=at(q,along(-exit104/2),x),z=at(q,along(exit104/2),x)
  const d=local(rail,position(q,along(0),x)).d,left=10.963
  const inner=at(rail,d-exit104/2,left),outer=at(rail,d+exit104/2,left)
  linkHall(state,b,[a,z,outer,inner],rail.h,platformY,undefined,undefined,paint,true)
  const low=streetStair(state,b,flipped(rail),18.219,-15.21,1.933,street,platformY,'104 St')
  lobby(state,b,line,box(rail,-18.633,d+2.086,left,16.741),platformY,{
    open:[{k:-1,d,w:exit104}],above:[low],lights:[12.748],band:paint})
  rotor(state,b,cross(rail,d,left,1),'104 St',true)
  bars(state,b,rail,d-exit104/2,d-.939,left,platformY,-1)
  bars(state,b,rail,d+.939,d+exit104/2,left,platformY,1)
}

function bridge(state:Layout,b:Batch,windows:Room[]){
  for(const opening of windows){
    state.blocks.push(opening)
    const points=corners(opening)
    for(let i=0;i<4;i++)line(state,b,points[i],points[(i+1)%4],mezz.h,len=>{
      const color=0x253e33
      b.box('column',len/2,0,-.217,.187,.445,len,color)
      for(const y of [-.405,-.091,.183,1.056,2.472])
        b.box('column',len/2,0,y,.196,.075,len,color)
      const n=Math.ceil(len/1.49),m=Math.ceil(len/.117)
      for(let j=0;j<n;j++)b.box('column',j*len/n,0,mezzY/2,.135,mezzY,.136,color)
      for(let j=1;j<m;j++)b.box('column',j*len/m,0,1.272,.028,2.417,.031,0x273632)
      b.pipe('steel',0,len,0,1.126,.039,steel)
      b.box('base',len/2,0,.072,.194,.146,len,0x63625a)
    })
  }
  run(state,b,mezz,()=>{
    for(let i=-4;i<=4;i++){
      const d=-58+3.048*i
      b.box('cement',d,0,mezzY-.063,23.162,.141,.314,0xbfbcad)
      b.box('column',d,0,mezzY-.142,23.162,.029,.229,0x597266)
    }
    for(const k of [-1,1]){
      b.pipe('column',-71.43,-44.18,k*1.583,mezzY-.148,.043,0x6f7067)
      b.pipe('steel',-71.43,-44.18,k*1.729,mezzY-.15,.042,steel)
      b.box('base',-58,k*1.902,.004,.119,.008,7.054,0x95826a)
    }
  })
}

export function west103(state:Layout,b:Batch,street:number){
  const {holes}=cuts(state,mezz.h)
  const windows=bridgeCuts(state.main.axis,state.main.ctx[0].north)
  const span=11.586
  const ends=[-1,1].map(k=>({k,d:mouth103(k),w:full}))
  lobby(state,b,state.main,box(mezz,-71.43,-44.18,-span,span),mezzY,{holes:[...holes,...windows],
    lights:[-10.29,-6.703,-3.119,0,3.11,6.703,10.29],open:ends,band:0x496356})
  bridge(state,b,windows)
  for(const {d,k} of ends){
    const x=curb103(k),above:Room[]=[]
    for(const s of [-1,1]){
      above.push(streetStair(state,b,s>0?mezz:flipped(mezz),s*d+8.878,s*x,1.962,
        street,mezzY,'103 St & Broadway'))
    }
    gates(state,b,cross(mezz,d,k*span,k),0,1,'103 St|'+(k<0?'NW':'NE')+' corner',true,
      {entry:'103 Street'})
    lobby(state,b,state.main,box(mezz,d-9.358,d+9.358,k*span,x+k*1.492),mezzY,
      {above,open:[{k:-k,d,w:full}],lights:[k*13.271,x],band:0x496356})
    run(state,b,mezz,()=>{
      for(const s of [-1,1]){
        const deck=wayfinding(b,directions(k),'1','',true)
        const other=turn(b,directions(-k),k*s)
        panel(b,-58+s*6.563,k*5.991,mezzY,2.477,s>0?deck:other,s>0?other:deck)
      }
      const axis=cross(mezz,-58,0,k)
      run(state,b,axis,()=>{
        const toward=turn(b,k>0?'103 St NE corner':'103 St NW corner',Math.sign(k*(-58-d)))
        panel(b,5.927,0,mezzY,2.633,toward,wayfinding(b,directions(-k),'1'))
      })
    })
  }
  agent(state,b,mezz,-52.97,10.58,-1)
  exitOnly104(state,b,street)
}
