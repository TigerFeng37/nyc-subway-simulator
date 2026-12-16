// A 7 mezzanine under the elevated platforms, a glass escalator house,
// two angular passages and the former moving-walkway lobby on 44 Drive.
// Axes follow OSM platforms 426103110/3, 510552245, 721007405 and 818637922.
import {court} from '../nyc-mixed-stations.ts'
import type {Crossing} from './paid-station.ts'
import type {Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {mapped,position,type Layout,type Line} from './hub-plan.ts'
import {at,box,run} from './hub-room.ts'
import {linkHall} from './hub-paid.ts'
import {cuts,wells} from './paid-wells.ts'
import {girders,lobby} from './paid-halls.ts'
import {wayfinding} from './union-stairs.ts'
import {gateArrow} from './union-signs.ts'
import {glassBank,mixed,panel} from './mixed-station.ts'
import {courtCeiling,courtHouse,courtMural} from './court-square-finish.ts'

import {seven,cross,queens,flush,g,e,pass,slope,railEnd,esStart,
  lower,upper,under,over,white,green,red,crosstownCar,lift7,platformTower} from './court-square-plan.ts'
import {streetLift,streetD,streetW,upperAccess} from './court-square-street.ts'
import {courtSeven,topVestibules} from './court-square-platform.ts'
import {skylineTower} from './court-square-ely.ts'
import {courtRamp,head,inner,outer} from './court-square-ramp.ts'
import {crosstownBoarding,directionMosaic,workStart,workEnd} from './court-square-tile.ts'
import {liftWell,glassLift} from './flushing-lift.ts'
export {lower,upper,under,over,flush,g,e,pass,slope,railEnd,esStart} from './court-square-plan.ts'

function entrance(ctx:BayContext,line:Line){
  const {id,deck:{uptown:up}}=ctx
  if(id==='719')return courtSeven(ctx,line)
  if(id==='G22'){
    crosstownBoarding(ctx)
    const q=wells(ctx,line,lower,under,'Brooklyn','G')
    q.stairs(-88.23,-1,2.26,0,'to-719')
    q.stairs(-70.401,-1,2.231,0,'to-719')
    q.stairs(-43.456,1,2.22,0,'to-F09')
    q.stairs(-28.19,-1,2.225,0,'to-F09')
    liftWell(ctx,line,crosstownCar,lower,'EL469')
    q.stairs(-4.687,-1,2.151,0,'to-719')
    q.stairs(10.554,-1,2.151,0,'to-719')
    return
  }
  const q=wells(ctx,line,lower,under,up?'Queens':'Manhattan & Brooklyn','EF',undefined,'Exit 44 Dr & 21 St')
  if(up)ctx.blocks.push(mapped(queens.grid,{a:workStart-.856,z:workEnd+7.911,l:7.19,r:8.357},line.axis))
  q.stairs(-90.275,-1,2.336)
  q.stairs(91.557,1,2.202,0,'to-G22')
}

function elevators(state:Layout,b:Batch){
  topVestibules(state,b)
  glassLift(state,b,platformTower(1),'EL445X',[
    [lower,'Transfer corridor','To 7 mezzanine','7'],
    [upper,'7 mezzanine','Flushing or transfer','EFG',true],
    [seven.grid.h,'Flushing platform','Exit or transfer','EFG',true]
  ],2.791,state.main.id==='719'?2:0)
  glassLift(state,b,platformTower(-1),'EL447',[
    [upper,'7 mezzanine','Manhattan','7'],
    [seven.grid.h,'Manhattan platform','Exit or transfer','EFG']
  ],2.791,state.main.id==='719'?1:0)
  glassLift(state,b,crosstownCar,'EL469',[
    [cross.grid.h,'G platform','Exit to mezzanine','7EF'],
    [lower,'Mezzanine','To Church Av','G',true]
  ],under,state.main.id==='G22'?0:1)
}

function el(state:Layout,b:Batch){
  const line=state.lines.get('719')!,axis=flush()
  const q=box(axis,-105.729,-65.872,railEnd,-railEnd)
  const {above}=cuts(state,upper)
  const up=platformTower(1),down=platformTower(-1)
  lobby(state,b,line,q,over,{above:[...above,up,down],holes:[up,streetLift],band:0x486779,breaks:[-94.6,-89.741,-87.318],
    open:[{k:1,d:-94.6,w:6.08},{k:-1,d:streetD,w:streetW},{k:1,d:streetD,w:streetW}],
    lights:[-8.72,-3.139,0,3.139,8.72],tone:1.133})
  upperAccess(state,b)
  girders(state,b,line,{...q,l:-4.556,r:4.556},over,white,[-3.115,3.115],-87.224,5.486,4)
  run(state,b,axis,()=>{
    const rail=wayfinding(b,'Manhattan & Flushing','7')
    const lines=wayfinding(b,'Crosstown, Queens Blvd','GEF','',true)
    const exit=gateArrow(b,'23 St & Jackson Av',-1,true)
    panel(b,-89.741,.158,over,3.137,rail,lines)
    for(const k of [-1,1]){
      const face=wayfinding(b,k<0?'Manhattan':'Flushing','7')
      panel(b,-87.318,k*5.932,over,2.289,face,exit)
    }
    panel(b,-94.6,0,over,2.7,rail,exit)
  })
  courtHouse(state,b,axis)
  return [{axis,a:-91.5,z:-66.747,lanes:[-1.275,1.275],spacing:12.3}]
}

function transfer(state:Layout,b:Batch){
  glassBank(state,b,{axis:slope,id:'G22',a:esStart,to:upper,y:under,cap:over,paint:white,glass:true,
    width:6.08,units:[[-2.101,'ES461X',false],[-.401,'ES462X',true]],stair:[1.831,2.319]})
  const line=state.lines.get('G22')!,axis=flush(lower)
  const width=6.08,center=-94.6,left=center-width/2,right=center+width/2
  const q=box(axis,left,right,-esStart,34)
  lobby(state,b,line,q,under,{band:green,lights:[-esStart+1.175,32.557],
    open:[{k:1,d:center,w:width},{k:-1,d:center,w:width},{k:2,d:30,w:5.71}]})
  // EL445X opens to all three levels. The low door is reached along
  // the north side of the glass house, separately from the street lift.
  const wing=box(axis,right,lift7+3.043,4.212,34)
  lobby(state,b,line,wing,under,{above:[platformTower(1)],band:green,lights:[7.226,16.858,23.372,30.39],open:[{k:-2,d:30,w:5.71}]})
  run(state,b,axis,()=>{
    panel(b,-85.414,23.284,under,2.073,wayfinding(b,'Elevator to Flushing','7'),wayfinding(b,'Crosstown','G'))
  })
  const to7=gateArrow(b,'23 St & Jackson Av',0,true,'7')
  const east=wayfinding(b,'Brooklyn, Queens Blvd','GEF')
  run(state,b,slope,()=>{
    panel(b,esStart-1.59,0,under,2.932,to7,east)
  })
  run(state,b,{...slope,h:upper},()=>{
    panel(b,railEnd+1.28,0,over,3.434,wayfinding(b,'Manhattan & Flushing','7'),wayfinding(b,'To subway','GEF','',true))
  })
  linkHall(state,b,[at(axis,left,34),at(axis,right,34),at(g,-98,-8),at(g,-107,-8)],lower,under,east,to7,green)
}

function crosstown(state:Layout,b:Batch){
  const line=state.lines.get('G22')!,q=box(g,-109.283,21.376,-8,7.27)
  const {holes}=cuts(state,lower,l=>l===line)
  lobby(state,b,line,q,under,{holes,band:green,lights:[-5.886,-2.919,2.86,5.68],
    breaks:[-94.77,-65.819,-32.312,-18.992,-1.926],
    open:[{k:-1,d:-102.5,w:9},{k:-1,d:-24.8,w:7.6},
      {k:2,d:.51,w:5.867,exit:'Jackson Av & Thomson Av',lanes:0,highExit:true},
      {k:1,d:-101.425,w:5.638,exit:'Jackson Av & 45 Rd',lanes:0,highExit:true},
      {k:1,d:-23.203,w:8.576,exit:'Jackson Av & Court Sq',lanes:5,highExit:false}]})
  girders(state,b,line,q,under,green,[-2.254,2.254],-94.71,6.096,3)
  run(state,b,g,()=>{
    const lines=wayfinding(b,'Queens Boulevard','EF')
    const west=gateArrow(b,'23 St & Jackson Av',0,true,'7')
    const exit=gateArrow(b,'Jackson Av & Thomson Av',0,false,'G')
    for(const d of [-94.77,-65.819,-32.312])panel(b,d,-4.749,under,2.934,lines,west)
    panel(b,-18.992,-4.726,under,2.952,exit,lines)
    panel(b,-1.926,0,under,3.112,exit,wayfinding(b,'Transfers','EF7'))
    // The station's pre-transfer concourse narrows to a long strip
    // against the old eastern offices above the southbound track.
    b.box('column',-60.16,2.72,under*.5,.145,under,51.824,0x456354)
    for(let d=-84.15;d<-35;d+=3.048){
      b.box('steel',d,2.619,1.16,.107,2.193,.132,0x405349)
      b.box('column',d+1.553,2.634,.985,.072,1.842,2.82,0x8f8675)
    }
    state.blocks.push(box(g,-86.073,-34.247,2.473,7.27))
  })
  return [{axis:g,a:-103.344,z:13.351,lanes:[-5.512,-3.791],spacing:14.87}]
}

function boulevard(state:Layout,b:Batch){
  const line=state.lines.get('F09')!
  const {holes}=cuts(state,lower,l=>l===line)
  for(const west of [true,false]){
    const hall=box(e,west?-109.093:77.633,west?-82.131:108.318,-10.939,west?10:inner)
    const opened=holes.filter(q=>(position(q.axis,(q.a+q.z)/2,(q.l+q.r)/2).u<-47)===west)
    lobby(state,b,line,hall,under,{holes:opened,band:red,lights:[-8.662,-2.486,2.486,8.434],
      breaks:[81.24,95.78],
      open:west?[{k:-2,d:-5.967,w:7.892,lanes:3,highExit:false,exit:'44 Dr & 21 St'},
        {k:-2,d:5.425,w:6.628,lanes:0,highExit:'paired',exit:'44 Dr & 21 St'}]:
        [{k:1,d:(head+1.415+108.318)/2,w:108.318-head-1.415}]})
    girders(state,b,line,hall,under,red,[-3.62,3.671],hall.a+3.66,5.486,3)
  }
  run(state,b,e,()=>{
    for(const k of [-1,1]){
      b.face(directionMosaic(b,k>0),-109.043,k*.941,1.612,1.343,.361,Math.PI)
      panel(b,-99.127,k*4.936,under,2.859,
        wayfinding(b,k>0?'Queens':'Manhattan','EF'),gateArrow(b,'44 Dr & 21 St',0,false))
    }
    const gate=wayfinding(b,'Manhattan & Queens','EF')
    for(const d of [81.24,95.78])
      panel(b,d,0,under,3.573,wayfinding(b,'Crosstown, Flushing','G7'),gate)
  })
  return [{axis:e,a:80.36,z:104.555,lanes:[-.896,.896],spacing:11.7}]
}

function passage(state:Layout,b:Batch){
  const toward=wayfinding(b,'Queens Boulevard','EF'),back=wayfinding(b,'Crosstown, Flushing','G7')
  linkHall(state,b,[at(g,-28.6,-8),at(g,-21,-8),at(pass,-36,-2.92),at(pass,-36,-10.126)],lower,under,toward,back,green)
  linkHall(state,b,[at(pass,32.42,-10.18),at(pass,32.42,-3.1),at(e,105.8,outer),at(e,97,outer)],lower,under,toward,back,red)
  const line=state.lines.get('G22')!
  for(const north of [false,true]){
    const start=north?13.66:-36,end=north?32.42:-13.66
    const q=box(pass,start,end,-11.65,-.988)
    lobby(state,b,line,q,under,{lights:[-9.76,-6.78,-3.72],band:0,breaks:[-32.419,-15.233,16.67,29.015],
      open:[{k:-2,d:north?-6.319:-6.523,w:north?10.662:7.206},
        {k:2,d:north?-6.64:-6.319,w:north?7.08:10.662}]})
  }
  courtCeiling(state,b,pass)
  run(state,b,pass,()=>{
    courtMural(b)
    for(const d of [-32.419,-15.233,16.67,29.015])panel(b,d,-6.327,under,3.362,toward,back)
  })
  return [{axis:pass,a:-35.283,z:31.086,lanes:[-3.75,-6.975,-8.491],spacing:12.917}]
}

export const courtSquare:Crossing={
  tracks:{'719':seven,G22:cross,F09:queens},access:entrance,...mixed(court,['719']),
  parts:[
    {name:'Court Sq elevators',make:elevators},
    {name:'Skyline Tower',make:skylineTower,show:p=>p.h<6.411},
    {name:'Jackson Avenue',make:el,show:p=>p.h>-.811},
    {name:'ES461X & ES462X',make:transfer,show:p=>p.h>-.811},
    {name:'Crosstown',make:crosstown,show:p=>p.h<6.411},
    {name:'Queens Boulevard',make:boulevard,show:p=>p.h<6.411},
    {name:'Queens-bound ramp',make:courtRamp,show:p=>p.h<6.411},
    {name:'44 Drive passage',make:passage,show:p=>p.h<6.411}
  ]
}
