import type {Batch} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {box,blade,at,run} from './hub-room.ts'
import {paidHall,linkHall,incline} from './hub-paid.ts'
import {wayfinding} from './union-stairs.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {houseStair} from './fort-george-tunnel.ts'
import {rotor,bars} from './broadway-local-control.ts'
import {cross} from './broadway-local-plan.ts'
import {broadwayBlock} from './broadway-local-blocks.ts'
import {queensBank,vending} from './queens-fares.ts'
import {streetFlight,trim,pavement,road} from './ind-west-street.ts'
import {southHeads,escEnd,landings,type Ridge} from './ind-ridge-plan.ts'

function bennett(state:Layout,b:Batch){
  const {ramp,mezz,z,extension,edge}=landings('A05')
  const depth=edge+10.041,low=31.36-1.709,high=31.36+1.709
  // The exit bypass is just below the unpaid mezzanine.
  state.rooms.push(box(ramp,low,high,edge+7.37,depth+.422))
  state.rooms.push(box({...ramp,h:ramp.h-.624},low,high,edge-1.563,edge+.422))
  paidHall(state,b,box(ramp,low,z,depth,29.842),2.723,[],[],
    [[-1,low,high],[1,low,high],[2,25.081,29.842]],[21.152,25.34,28.643],trim)
  const stem=cross(ramp,31.36,20.331,1)
  rotor(state,b,stem,'Bennett Av',true,'A')
  bars(state,b,ramp,32.302,z,20.331,2.721,-1)
  bars(state,b,ramp,low,30.418,20.331,2.721,-1)
  const length=stairRun(mezz.h-ramp.h),base=18.809+length,half=2.14
  const stair=cross(ramp,z+half,base,-1)
  houseStair(state,b,stair,0,0,2*half,mezz.h-ramp.h,0x979184)
  const end=z+2*half
  paidHall(state,b,box(ramp,z,end,base,29.842),2.724,[],[],
    [[-1,z,end],[-2,base,29.842]],[base+1.018,28.85],trim)
  paidHall(state,b,box(mezz,z,end,extension,18.809),3.093,[],[],
    [[1,z,end],[-2,extension,18.809]],[16.682],trim)
  state.rooms.push(box(stair,-.771,.231,-half,half),
    box({...stair,h:mezz.h},length-.238,length+.77,-half,half))
  run(state,b,ramp,()=>{
    blade(b,35.328,27.736,2.724,3.106,wayfinding(b,'Elevators to Fort Washington Av'),wayfinding(b,'Exit Bennett Av'))
  })
  run(state,b,mezz,()=>{
    blade(b,37.217,17.097,3.164,2.952,wayfinding(b,'Exit Bennett Av'),wayfinding(b,'Downtown & Uptown','A'))
  })
}

function overlook(state:Layout,b:Batch){
  const {mezz,z,face,extension}=landings('A06')
  paidHall(state,b,box(mezz,z,84.354,extension,25.117),2.996,[],[],
    [[-2,extension,face],[1,79.376,83.688]],[17.538,19.112,22.126,24.178],trim)
  const s=cross(mezz,81.532,21.361,1)
  run(state,b,s,()=>blade(b,0,0,2.996,3.261,wayfinding(b,'Exit Overlook Terrace'),
    wayfinding(b,'Trains & Elevators','A')))
}

export function passage(state:Layout,b:Batch,id:Ridge){
  const {ramp,tube,span,lower,park}=landings(id)
  if(park)bennett(state,b)
  else overlook(state,b)
  const w=park?1.709:2.156,lo=park?31.36:81.532,x=park?29.842:25.117
  // The uphill walls follow the station box. Mate those to the
  // oblique, gently descending tunnel without a step at the join.
  linkHall(state,b,[at(ramp,lo+w,x),at(ramp,lo-w,x),at(tube,0,w),at(tube,0,-w)],
    ramp.h,2.763,undefined,undefined,trim)
  incline(state,b,state.main,tube,0,span-5.926,0,2*w,lower.h,2.763,true)
  const rise=lower.h-ramp.h
  b.onRail(d=>{
    const frame=state.frame(tube,d)
    frame.y+=rise*d/(span-5.926)
    return frame
  },()=>{
    const exit=wayfinding(b,park?'Exit Bennett Av':'Exit Overlook Ter & 184 St')
    const trains=wayfinding(b,'Trains & Elevators','A')
    for(const d of [4.612,span-12.32])blade(b,d,0,2.734,2.912,exit,trains)
    for(const s of [-1,1]){
      const x=s*(w-.021)
      for(const y of [1.847,2.093])b.sweep('column',0,span-5.926,[[x,y],[x,y+.046]],0x382d2e)
      b.sweep('paint',0,span-5.926,[[x,1.893],[x,2.093]],trim)
      for(const y of [2.433,2.535])b.pipe('steel',0,span-5.926,x-s*.088,y,.036,0x746859)
      for(let u=2.46;u<span-5.926;u+=6.096){
        b.box('column',u,x-s*.044,2.485,.146,.308,.054,0x514c49)
        if(u>8&&u<span-10)b.box('column',u,x,.997,.048,1.742,.111,0x958573)
      }
    }
  })
  const gate=park?2.631:3.153
  paidHall(state,b,box(lower,span-5.926,span,-4.276,4.276),3.924,[],[],
    [[-2,-w,w],[2,-gate,gate]],[-2.728,-.886,.886,2.728],trim)
}

const far=-157.91
export function southHall(state:Layout,b:Batch){
  const {south,southern}=landings('A06'),y=3.061
  const cuts=southHeads.map(q=>streetFlight(state,b,south,q,southern.h,y))
  const title='181 St & Fort Washington Av'
  paidHall(state,b,box(south,far,escEnd,-6.715,6.715),y,[],[],
    [[2,-2.548,2.548],[-2,-6.715,6.715]],[-4.165,-1.604,1.604,4.165],trim)
  paidHall(state,b,box(south,-189.83,far,-25.201,23.677),y,[],cuts,[[2,-6.715,6.715]],
    [-23.922,-18.814,-14.416,-10.633,-5.133,-1.552,1.552,5.133,10.836,14.271,17.421,21.736],trim)
  queensBank(state,b,south,-142.512,-6.715,6.715,-1,title,'A',y,5,'Station Agent')
  vending(state,b,south,-146.095,-6.034,1,1)
  run(state,b,south,()=>{
    const trains=wayfinding(b,'Uptown & Downtown','A')
    const exit=wayfinding(b,'Exit '+title)
    for(const d of [-119.316,-137.69,-155.27,-173.529])blade(b,d,0,y,3.084,trains,exit)
    for(const k of [-1,1]){
      for(let j=0;j<6;j++){
        const d=-161.167-j*4.572,x=k*6.237
        state.blocks.push(box(south,d-.231,d+.231,x-.201,x+.201))
        b.box('column',d,x,y/2,.239,y,.241,0x863743)
        b.box('column',d,x,.266,.344,.532,.344,0x4b4742)
        b.box('steel',d,x,y-.138,.391,.277,.393,0x755454)
      }
    }
  })
}

export function southCorners(state:Layout,b:Batch){
  const {south,southern}=landings('A06')
  const title={name:'181 Street',routes:'A',entry:'Uptown & Downtown'}
  pavement(state,b,south,southern.h,title,southHeads.slice(0,2),[-188.56,-149.811,-27.52,-7.117])
  pavement(state,b,south,southern.h,title,southHeads.slice(2),[-193.112,-149.871,7.117,27.437])
  run(state,b,southern,()=>{
    road(b,-212,-73,7.117,[-171.14])
    broadwayBlock(state,b,southern,-175.127,-212.126,-28.13,-50.874,22.714)
    broadwayBlock(state,b,southern,-175.251,-214.55,28.201,49.351,24.314)
  })
}
