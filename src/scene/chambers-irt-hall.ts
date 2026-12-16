import {type Batch,HALF} from './geometry.ts'
import {type Layout,type Room,position,avenue} from './hub-plan.ts'
import {blade,block,box,run,skin,corners,strip} from './hub-room.ts'
import {incline,landingCut} from './hub-paid.ts'
import {porcelain} from './bmt-ceramic.ts'
import {ceramic} from './irt-surfaces.ts'
import {across} from './nyc-sign-placement.ts'
import {controlEntry,gateArrow,label,plate} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {ticketMachine,pickets,reader,turnstiles} from './verdi-gates.ts'
import {booth} from './atlas-stack-gates.ts'
import {helpPoint,litterBin} from './nyc-furniture.ts'
import {trains} from './chambers-irt-tiles.ts'
import {blue,down,east,end,gallery,hall,iron,north,rampEnd,rampStart,roof,shaftDepth,
  shaftEnd,shaftWidth,south,start,title,top,wall,west} from './chambers-irt-plan.ts'

const steel=0xa5a7a3

function pier(state:Layout,b:Batch,v:number,u:number,paint=blue){
  block(state,box(hall,v-.166,v+.166,u-.144,u+.144))
  b.box('column',v,u,roof/2,.263,roof,.28,paint)
  for(const k of [-1,1]){
    b.box('column',v+k*.138,u,roof/2,.326,roof,.042,paint)
    for(let j=0;j<4;j++)b.rivet(v+k*.166,u+.087,2.139+j*.122,0x304b6a,k*HALF,.016,.012)
  }
  b.box('column',v,u,.118,.38,.236,.396,0x3f4550)
  b.box('steel',v,u,roof-.134,.415,.123,.424,paint)
}

function grille(b:Batch,a:number,z:number,x:number,lo=0,hi=1.093){
  const n=Math.ceil((z-a)/.123)
  for(const h of [lo+.076,lo+.162,hi-.196,hi])
    b.box('column',(a+z)/2,x,h,.061,.042,z-a,iron)
  for(let i=0;i<=n;i++){
    const d=a+i*(z-a)/n,w=i%9&&i!==n?.019:.051
    b.box('column',d,x,(lo+hi)/2,w,hi-lo,w,iron)
  }
  b.box('column',(a+z)/2,x,lo+.052,.095,.104,z-a,iron)
}

function stairGuard(b:Batch,q:Room,dir:number){
  const {l,r,a,z}=q
  for(const x of [l+.061,r-.061])grille(b,a,z,x)
  const v=dir>0?a:z
  for(let j=0;j<=16;j++)b.box('column',v,l+.053+(r-l-.106)*j/16,.54,.022,1.08,.022,iron)
  for(const h of [.055,.28,.89,1.092])b.box('column',v,(l+r)/2,h,r-l-.051,h<.1?.108:.041,.061,iron)
  b.box('paint',(dir>0?z:a)+dir*.084,(l+r)/2,.008,r-l-.123,.015,.145,0xecb329)
}

function ramp(state:Layout,b:Batch,x:number,s:number){
  const l=x-shaftWidth/2,r=x+shaftWidth/2
  const length=shaftEnd-shaftDepth
  // The ramp has an uninclined pad at both ends. Give the top pad
  // its own floor so the rolling path stays level at the moving door.
  const topPad=box(avenue(top),rampEnd,length,l,r)
  state.rooms.push(topPad)
  block(state,box(hall,rampStart+.254,shaftEnd,l,r))
  const cut=box(hall,rampStart,shaftEnd,l,r)
  incline(state,b,state.main,hall,rampStart,rampEnd,x,shaftWidth,top,roof)
  run(state,b,topPad.axis,()=>{
    b.sweep(ceramic(b,'granite'),rampEnd,length,[[l,0],[r,0]],0xd2cab8,1.8288)
    for(const u of [l+.121,r-.121])b.pipe('chrome',rampEnd,length,u,.926,.029,steel)
  })
  run(state,b,hall,()=>{
    const inside=x-s*(shaftWidth/2-.025),outside=x+s*(shaftWidth/2-.025)
    b.sweep(ceramic(b,'granite'),down,rampStart,[[l,.013],[r,.013]],0xd2cab8,1.8288)
    grille(b,rampStart,length,inside,0,1.348)
    if(s>0)for(const h of [.643,.926])
      b.pipe('chrome',down+.484,rampStart,outside-s*.106,h,.029,steel)
    if(s===-1){
      const d=down+1.046
      b.box('column',d,-wall+.088,1.136,.119,2.272,1.099,0x454344)
      b.box('steel',d,-wall+.159,1.11,.042,2.221,1.009,0x918e87)
      b.box('steel',d+.339,-wall+.21,1.142,.059,.171,.064,0xcfcabd)
      b.box('rubber',d,-wall+.203,.446,.024,.476,.795,0x252628)
      for(let i=0;i<8;i++)b.box('steel',d,-wall+.23,.247+.055*i,.037,.018,.815,0x605954)
    }
    const edge=x+s*1.219
    b.face(trains(b,s>0),-14.152,edge-s*.085,2.287,1.957,.355,-s*HALF)
  })
  return cut
}

// Crossing to the second pair of stairs remains open behind each bank.
// The two stiles by the wider gate openings stay clear for a wheelchair.
function controls(state:Layout,b:Batch,d:number,k:number){
  const main=k>0
  const n=main?2:1,reach=main?4.87:wall
  for(let i=0;i<n;i++){
    const x=main?(i?1:-1)*1.833:0
    turnstiles(b,d,k,4,x)
    block(state,box(hall,d-.693,d+.693,x-1.681,x+1.681))
    const exit=gateArrow(b,title,0,true)
    const entry=controlEntry(b,'123','',10)
    blade(b,d,x,roof,3.034,k>0?exit:entry,k>0?entry:exit)
  }
  const edge=main?3.542:1.812
  if(main)pier(state,b,d,0)
  for(const s of [-1,1]){
    const x=edge*s
    b.box('steel',d,x,.591,.151,1.182,.277,steel)
    reader(b,d+k*.112,x,k)
    const stop=s*(edge+1.193)
    b.box('steel',d,stop,.584,.14,1.168,.265,steel)
    b.box('glass',d-k*.338,stop,.558,.024,.738,.584,0x9fc1cf)
    if(!main){
      pickets(b,d,Math.min(s*reach,stop),Math.max(s*reach,stop),0,roof)
      block(state,box(hall,d-.091,d+.091,s*reach,stop))
    }else{
      // A short return links each shaft to the outside grille.
      grille(b,d,shaftEnd,s*reach,0,roof)
      pickets(b,shaftEnd,Math.min(s*reach,s*wall),Math.max(s*reach,s*wall),0,roof)
      block(state,box(hall,d-.108,shaftEnd+.042,stop,s*wall))
    }
  }
}

function decor(state:Layout,b:Batch){
  for(const k of [-1,1]){
    const x=wall*k
    for(const [a,z] of [[start,-6.91],[.746,end]]){
      const gap=k<0&&a===start
      const field=(lo:number,hi:number)=>{
        b.sweep(porcelain(b),lo,hi,[[x,0,.67],[x,1.389,1.2],[x,roof,.848]],0xfcf6f1,1.8288)
        b.box('column',(lo+hi)/2,x,.071,.081,.142,hi-lo,blue)
        b.box('tile',(lo+hi)/2,x,2.301,.039,.144,hi-lo,0xb5ada0)
        for(const h of [2.221,2.382])b.box('paint',(lo+hi)/2,x,h,.057,.023,hi-lo,0x85754f)
      }
      if(gap){
        field(a,-12.143)
        b.box('tile',-10.068,x,.596,.118,1.192,4.151,0xe8e3db)
        grille(b,-12.143,-7.99,x,1.19,roof)
        field(-7.99,z)
      }else field(a,z)
      block(state,box(hall,a,z,x-.053,x+.053))
    }
    for(const d of [-33.776,-29.267,-24.701,-20.127,-17.655,-13.081,-8.664,-3.914,2.856,7.428,12,16.572,21.144])
      if(Math.abs(d-south)>.29&&Math.abs(d-north)>1)pier(state,b,d,k*4.693)
    for(const v of [-36.37,-27.125,-21.029,-14.933,-10.361,-5.789,.307,6.403,13.979,21.599]){
      const x=k*6.011
      if(v> -12&&v< -7)continue
      strip(b,v-1.36,v+1.36,x,roof,true)
    }
    strip(b,start,end,2.325*k,roof,true)
    for(const [a,z] of [[start,shaftEnd-.172],[-6.81,end]])
      for(const t of [-.087,.087])b.pipe('column',a,z,k*4.683+t,roof-.137,.038,0x6d625c)
    for(const v of [-22.98,9.618])pier(state,b,v,k*1.96)
    for(const v of [-28.319,13.35]){
      const key=wayfinding(b,k>0?'Uptown & The Bronx':'Downtown & Brooklyn','123','',true)
      blade(b,v,k*4.016,roof,1.675,key,key)
    }
    const clock=state.main.ctx.find(q=>q.deck.uptown===(k>0))!.deck.panels
    across(b,{d:k>0?-21.311:7.442,x:0,roof,floor:0,width:1.971,height:.393,clearance:2.153},
      clock.clock,clock.clockReverse,true)
    const d=k>0?-19.786:6.737,u=k*4.435
    helpPoint(b,d,u,0,-k)
    block(state,box(hall,d-.116,d+.116,u-.129,u+.129))
    const way=wayfinding(b,k>0?'Uptown & The Bronx':'Downtown & Brooklyn','123')
    blade(b,-16.791,k*2.31,roof,2.547,way,way)
  }
  for(let i=-24;i<=16;i++){
    const d=i*1.524
    b.box('base',d,0,roof-.051,2*wall,.103,.216,0xd2c9b8)
    b.box('base',d,0,roof-.119,2*wall,.039,.164,0xbfb9ad)
  }
  // Aluminium-framed noticeboard in the middle of the paid crossing.
  for(const d of [-17.698,-13.126])pier(state,b,d,0)
  const d=-14.957
  block(state,box(hall,d-.994,d+.994,-.107,.107))
  for(const v of [d-.971,d+.971])b.box('steel',v,0,roof/2,.091,roof,.061,0xa6a8a4)
  b.box('steel',d,0,1.66,.119,1.991,1.973,0xb3b4ae)
  for(const k of [-1,1]){
    b.box('base',d,k*.073,1.66,.028,1.883,1.847,0x986e44)
    b.box('steel',d+k*.484,k*.09,1.66,.022,1.883,.039,steel)
    const key=plate(b,'chambers-notices',183,258,(p,w,h)=>{
      p.fillStyle='#ede8df';p.fillRect(0,0,w,h)
      p.fillStyle='#deb646';p.fillRect(0,0,w,56)
      label(p,'Service Change',8,27,24,w-16,'#101213')
      for(let i=0;i<13;i++){
        p.fillStyle=i%6?'#969595':'#525153'
        p.fillRect(8,69+i*13,128+26*Math.sin(i*.94),5)
      }
    })
    b.face(key,d+k*.723,k*.109,1.028,.343,.483,k*HALF)
  }
  litterBin(b,-12.447,0,0)
  block(state,box(hall,-12.795,-12.122,-.324,.324))
  for(const d of [-22.127,18.744]){
    const exit=gateArrow(b,title,0,true)
    blade(b,d,0,roof,2.757,exit,exit)
  }
}

export function chambersHall(state:Layout,b:Batch){
  const floors:Room[]=[]
  for(const q of state.main.flights){
    if(q.lift||q.axis)continue
    const hole=landingCut(state,state.main,q)
    floors.push(hole)
    const a=position(hole.axis,hole.a,hole.l),z=position(hole.axis,hole.z,hole.r)
    const rect=box(hall,a.v,z.v,a.u,z.u)
    run(state,b,hall,()=>stairGuard(b,rect,q.o.ascent!*hole.axis.c))
  }
  for(const {deck} of state.main.ctx){
    const x=position(state.main.axis,deck.d,(deck.left+deck.right)/2).u
    floors.push(ramp(state,b,x,deck.uptown?1:-1))
  }
  const paid=box(hall,start,end,-wall,wall)
  skin(state,b,corners(paid),gallery,floors,false,.841)
  skin(state,b,corners(paid),gallery+roof,[],true,1.152)
  state.rooms.push(paid,box(hall,-6.91,.021,west,east))
  run(state,b,hall,()=>{
    decor(state,b)
    controls(state,b,south,1)
    controls(state,b,north,-1)
    for(const d of [start,end]){
      b.box('column',d,0,roof/2,2*wall,roof,.115,0x282a2a)
      pickets(b,d+(d===end?-.1:.1),-wall,wall,0,roof)
    }
    booth({...state.main.ctx[0],b},-3.354,-5.237,1,0,'R116')
    block(state,box(hall,-4.329,-2.383,-6.012,-4.461))
    ticketMachine(b,-3.513,6.618,-1)
    block(state,box(hall,-4.091,-2.909,6.211,7.059))
    const key=gateArrow(b,'Hudson St & Chambers St',-1,true)
    blade(b,-5.729,0,roof,2.895,key,gateArrow(b,'Hudson St & Chambers St',1,true))
  })
}
