// 4 Av–9 St has one station house on either side of the street.
// The R's two fare areas are on the platforms. Each R platform reaches
// only one of the two IND houses, at the far southern end of its wall.
import {parkSlope} from '../nyc-mixed-stations.ts'
import {type Layout,type Line,type Room,type Axis,local,position,roomFrame} from './hub-plan.ts'
import type {Crossing} from './paid-station.ts'
import type {Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {HALF} from './geometry.ts'
import {track,mixed,panel} from './mixed-station.ts'
import {header,stairRun} from './atlas-stack-stairs.ts'
import {girders,lobby} from './paid-halls.ts'
import {cuts,wells} from './paid-wells.ts'
import {at,box,run} from './hub-room.ts'
import {linkHall,spanFlight} from './hub-paid.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {plate,gateArrow,label,transferFace} from './union-signs.ts'
import {connector} from './union-gallery-signs.ts'
import {member} from './outdoor-frame.ts'

const ind=track(parkSlope,'F23','F'),bmt=track(parkSlope,'R33','R')
const street=11.506,midway=15.315,ceil=2.847,lower=2.964
const sage=0x448172,cream=0xe0cca4,navy=0x385558
const level=()=>({...ind.grid,h:street})
export const fourth=level(),upper={...fourth,h:midway},ninth=bmt.grid,passage={...ninth,h:street}
const start=-86.721,runLength=stairRun(street-ninth.h)
export const high=start-runLength
const transverseRun=stairRun(midway-street)
export const crossFoot=2.171,crossHead=crossFoot+transverseRun
const wellWidth=2.359,wellX=13.904
const bayWidth=3.552
const rows=[
  {east:false,along:-36.78,l:-51.922,r:-32.179,front:-48.466},
  {east:true,along:-100.013,l:-108.19,r:-89.033,front:-94.793}
]
export function turn(east:boolean,k:number){
  const row=rows[east?1:0]
  const {u,v}=position(fourth,row.along,0)
  return roomFrame(u,v,street,parkSlope.tracks.F23.angle+k*HALF)
}

function stairs(ctx:BayContext,line:Line){
  const up=ctx.deck.uptown
  if(ctx.id==='F23'){
    const group=wells(ctx,line,midway,ceil,up?'Manhattan & Queens':'Church Av & Coney Island','FG','to-R33')
    group.stairs(-4.317,1,2.118)
    group.stairs(up?-44.701:-28.74,1,2.168)
    group.stairs(-91.774,1,2.187)
    return
  }
  const {b,f,y,north,labels}=ctx
  const street=up?'4 Av & 9 St NE corner':'4 Av & 9 St NW corner'
  ctx.fare(-38.166,street,11.364)
  ctx.fare(-82.657,'',7.531,undefined,true)
  const v=line.axis.x+north*(up?wellX:-wellX)
  const bank=accessBay(b,line.axis.d,v,f,y,north,labels,sage,false,up,false,true)
  bank.stair((start+high)/2,-1,wellWidth,'',passage.h-ninth.h,0,false,'to-F23','openBelow')
  const o=bank.openings[0]
  line.flights.push({ctx,o,axis:line.axis,from:ninth.h,to:passage.h,link:'to-F23'})
  header(ctx,o,connector(b,'to-F23'))
  const landing=f+passage.h-ninth.h
  header({...ctx,f:landing,y:landing+lower},o,wayfinding(b,up?'Manhattan':'Bay Ridge','R','',true),true)
  // Run from the rear of the far south platform through the long tile
  // stair. There is no new hole in the boarding platform or running way.
  const top=passage.h-ninth.h
  const length=o.z-o.a,flight=(length-1.16)/2
  const profile=[[0,0],[flight,top/2],[flight+1.16,top/2],[length,top]]
  const dir=(d:number)=>line.axis.d+(start-d)*north
  for(let j=0;j<3;j++){
    const [a,h]=profile[j],[z,t]=profile[j+1]
    const rod=(x:number,c:number,w:number,d:number,color:number,material='column')=>
      member(b,material,b.coord(dir(a),v+x,h+f+c),b.coord(dir(z),v+x,t+f+c),w,d,color)
    for(const k of [-1,1]){
      const x=k*(wellWidth/2+.042)
      rod(x,1.291,.195,4.129,cream,'cement')
      for(const y of [.29,2.48])rod(x-k*.103,y,.039,.181,sage,'paint')
    }
    rod(0,2.943,wellWidth+.296,.137,0xafa28b,'cement')
    for(let d=a+.732;d<z;d+=2.638){
      const at=f+h+(t-h)*(d-a)/(z-a)
      b.box('steel',dir(d),v,at+2.842,1.991,.144,.249,navy)
      b.box('lamp',dir(d),v,at+2.739,1.778,.075,.157,0xfff6d7)
    }
  }
}

function tunnels(state:Layout,b:Batch){
  const line=state.lines.get('R33')!
  for(const k of [-1,1]){
    const x=k*wellX
    const lowerRoom=box(ninth,start,-78.892,k*11.112,k*16.104)
    lobby(state,b,line,lowerRoom,lower,{lights:[x],band:sage,
      open:[{k:-k,d:-82.657,w:7.531},{k:-2,d:x,w:wellWidth}]})
    run(state,b,ninth,()=>{
      const near=wayfinding(b,k>0?'Manhattan':'Bay Ridge','R')
      const heading=plate(b,'fourth-south-'+k,1344,218,transferFace('Trains','FG',k))
      b.box('rubber',-82.657,k*16.066,2.226,.067,.474,3.441,0x202126)
      b.face(heading,-82.657,k*16.023,2.226,3.323,.43,-k*HALF)
      panel(b,-85.166,x,lower,1.942,near,connector(b,'to-F23'))
    })
    // The 9 St fare vestibule can be inspected up to its turnstiles.
    state.rooms.push(box(ninth,-43.521,-32.811,k*10.479,k*12.19))
    const end=-109.52
    const mouth=box(passage,end,high,x-2.187,x+2.187)
    const center=-107.211
    lobby(state,b,line,mouth,lower,{lights:[x-.961,x+.961],band:sage,
      open:[{k:2,d:x,w:wellWidth},{k,d:center,w:bayWidth}]})
    const edge=x+k*2.187
    const row=rows[k>0?1:0]
    const endDoor=row.front+k*2.137
    linkHall(state,b,[at(passage,center-bayWidth/2,edge),at(passage,center+bayWidth/2,edge),
      at(fourth,endDoor,13.721+bayWidth/2),at(fourth,endDoor,13.721-bayWidth/2)],street,lower,
      wayfinding(b,'Manhattan & Coney Island','FG'),
      wayfinding(b,k>0?'Manhattan':'Bay Ridge','R','',true),sage)
  }
}

function plaque(b:Batch,axis:Axis,state:Layout,k:number,d:number,x:number){
  const tile=plate(b,'fourth-tablet-'+k,1116,179,(p,w,h)=>{
    p.fillStyle='#ece3ba';p.fillRect(0,0,w,h)
    p.fillStyle='#497961';p.fillRect(0,7,w,h-14)
    label(p,k>0?'TO MANHATTAN':'TO CONEY ISLAND',w*.5,h*.523,96,w-74,'#fff7e4','center',800)
    p.fillStyle='#c7d4bb99'
    for(let j=0;j<29;j++)p.fillRect(j*w/29,0,2,h)
    for(let j=0;j<4;j++)p.fillRect(0,j*h/4,w,2)
  })
  run(state,b,axis,()=>{
    b.box('paint',d,x,1.856,.035,.582,3.594,sage)
    b.face(tile,d,x-k*.022,1.856,3.582,.573,-k*HALF)
  })
}

function houses(state:Layout,b:Batch){
  const line=state.lines.get('F23')!,{above}=cuts(state,midway)
  for(const row of rows){
    const {l,r,east,along,front}=row
    const wells:Room[]=[]
    for(const k of [-1,1]){
      const axis=turn(east,k)
      const {low}=spanFlight(state,b,line,axis,crossFoot,0,2.48,midway,lower,sage)
      wells.push(low)
      const a=east?-104.51:-51.928,z=east?-85.271:2.146
      const near=7.615,far=14.67
      const q=box(upper,a,z,near*k,far*k)
      const holes=above.filter(t=>{
        const p=local(upper,position(t.axis,(t.a+t.z)/2,(t.l+t.r)/2))
        return p.d>a&&p.d<z&&p.x*k>0
      })
      const cut=box(upper,along-1.241,along+1.241,k*(near+.002),k*crossHead)
      lobby(state,b,line,q,ceil,{holes:[cut],above:holes,lights:[k*8.585,k*13.679],
        band:sage,warm:true,breaks:[along],open:[{k:-k,d:along,w:2.482}]})
      // Close the stair's central portion below the railway stringers.
      run(state,b,axis,()=>{
        const m=(near+crossFoot)/2
        b.box('cement',m,0,5.672,2.685,.217,near-crossFoot+.109,0x8f836f)
        for(const s of [-1,1]){
          b.box('paint',m,s*1.293,4.23,.144,2.901,near-crossFoot+.105,cream)
          b.box('paint',m,s*1.203,4.91,.097,.291,near-crossFoot+.115,sage)
        }
        panel(b,crossFoot-.752,0,lower,2.393,wayfinding(b,k>0?'Manhattan & Queens':'Coney Island','FG'),
          wayfinding(b,'4 Avenue','R','',true))
      })
      run(state,b,upper,()=>{
        const name=wayfinding(b,k>0?'Manhattan & Queens':'Church Av & Coney Island','FG')
        const below=wayfinding(b,east?'Manhattan':'Bay Ridge','R','',true)
        panel(b,along,k*12.387,ceil,3.057,name,below)
        if(!east)panel(b,-17.31,k*11.839,ceil,2.938,name,below)
      })
    }
    const main=box(fourth,l,r,-13.792,11.945)
    lobby(state,b,line,main,lower,{above:wells,band:sage,lights:[-11.245,-6.469,-1.522,1.522,6.469,10.939],
      warm:true,breaks:[along],open:[{k:1,d:front,w:4.274},
        {k:east?2:-2,d:-.446,w:9.674,lanes:4,exit:'4 Av & 10 St'}]})
    girders(state,b,line,{...main,l:-1.905,r:1.905},lower,sage,[],l+3.446)
    plaque(b,fourth,state,-1,along,-13.726)
    const hall=box(fourth,front-2.137,front+2.137,11.945,15.497)
    const arm=east?1:-1
    lobby(state,b,line,hall,lower,{lights:[13.728],band:sage,
      open:[{k:-1,d:front,w:4.274},{k:arm*2,d:13.721,w:bayWidth}]})
    run(state,b,fourth,()=>{
      const d=along+(east?3.226:-3.226)
      panel(b,d,.012,lower,3.363,gateArrow(b,'4 Av & 10 St',0,false),
        wayfinding(b,east?'Manhattan':'Bay Ridge','R','',true))
    })
  }
}

export const fourthAvenue:Crossing={
  tracks:{F23:ind,R33:bmt},access:stairs,...mixed(parkSlope,['F23']),
  parts:[
    {name:'9 Street transfer stairs',make:tunnels,show:p=>p.h<15.132},
    {name:'4 Avenue west and east houses',make:houses,show:p=>p.h>6.18}
  ]
}

