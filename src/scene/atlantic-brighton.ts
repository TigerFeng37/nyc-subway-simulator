// Three separate B/Q mezzanines. Hanson Place is exit-only at the
// platform. The two central and south transfer galleries connect to
// one another by walking on the Brighton island or along the IRT.
import type {Batch} from './geometry.ts'
import {blade,box,endPad,run,strip} from './hub-room.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {gateArrow} from './union-signs.ts'
import {guard} from './atlas-stack-stairs.ts'
import {reveal} from './atlas-service-stairs.ts'
import {brightonAxis,lower,overhead,ml,type Plan} from './atlantic-plan.ts'
import {linkD} from './atlantic-main.ts'
import {fare,hall,ladder,pier} from './atlantic-halls.ts'

const axis=brightonAxis(lower),top=brightonAxis(0)
export const brightonEnd=-76.23
const up=overhead(0),roof=overhead(lower)

export function brightonHall(state:Plan,b:Batch){
  const station=state.lines.get('D24')!,ctx=station.ctx[0]
  // The upper LIRR/Hanson landing is a spur of the paid middle hall.
  // The up-only escalator and ordinary stair are parallel.
  const stair=ladder(state,b,'D24',axis,-10.51,3.129,1,1.886,0)
  const x=5.023
  const es=accessBay(b,0,x,0,roof,1,ctx.labels,0x767971,false,false,false,true)
  run(state,b,axis,()=>{
    es.escalator(-10.51,1,'ES310',-lower,0,1.645,undefined,false,'LIRR & Hanson Pl',11.85)
    const o=es.openings[0]
    station.flights.push({ctx,o,axis,from:lower,to:0})
    state.blocks.push({...endPad(o,-1),axis},{...endPad(o,1),axis:top})
    reveal({...ctx,b},o,roof,-lower)
    guard({...ctx,b,f:-lower},o)
    blade(b,-17.685,4.023,roof,3.719,gateArrow(b,'Hanson Pl • LIRR',0,false),wayfinding(b,'Brighton Line','BQ'))
  })
  const low={...es.openings[0],axis},high={...low,axis:top}
  hall(state,b,{id:'D24',...box(top,-18.93,9.869,1.453,10.308),doors:[[1,-3.844,7.714]]},
    [1.891,6.566,9.135],[stair.high,high])
  fare(state,b,'D24',top,1.935,10.308,-1,11.558,'Hanson Pl & Flatbush Av • LIRR',5,undefined,true)
  run(state,b,top,()=>{
    const exit=gateArrow(b,'Hanson Pl • LIRR',1,false)
    blade(b,-3.374,3.086,up,1.847,exit,wayfinding(b,'Brighton Line','BQ','',true))
    blade(b,-3.374,x,up,1.547,exit,wayfinding(b,'No Entry'))
  })
  hall(state,b,{id:'D24',...box(axis,-30.814,30.143,-6.55,6.55),
    doors:[[-1,...linkD]]},[-4.766,-1.917,1.865,4.776],[],[stair.low,low])
  run(state,b,axis,()=>{
    for(const d of [-27.184,-11.831,.789,9.084,24.837])pier(state,b,axis,d,-2.683,.403)
    for(const d of [-14.383,8.153,25.19]){
      const north=d<15?wayfinding(b,'4 Avenue & IRT','2345DNR'):wayfinding(b,'Both directions','BQ')
      const south=d>20?wayfinding(b,'4 Avenue & IRT','2345DNR'):gateArrow(b,'Hanson Pl • LIRR',0,false)
      blade(b,d,-4.059,roof,2.829,north,south)
    }
    strip(b,-30.125,29.268,-.004,roof-.105)
  })
  // No opening through the staff section between this room and the
  // central hall. Both flights return to the same B/Q platform.
  hall(state,b,{id:'D24',...box(axis,56.488,90.768,-5.534,5.834),doors:[[-1,65.475,77.654],
      [1,78.21,89.116]]},[-3.975,-1.781,1.807,4.287])
  fare(state,b,'D24',axis,71.5645,-5.534,1,12.179,'Hanson Pl & Ashland Pl',4)
  fare(state,b,'D24',axis,83.663,5.834,-1,10.906,'Hanson Pl & St Felix St',3)
  run(state,b,axis,()=>{
    blade(b,73.471,0,roof,2.626,gateArrow(b,'Hanson Pl',1,false),gateArrow(b,'Hanson Pl',1,false))
    blade(b,58.947,0,roof,2.731,gateArrow(b,'Hanson Pl',-1,false),wayfinding(b,'Brighton Line','BQ'))
  })
  hall(state,b,{id:'D24',...box(axis,brightonEnd,-33.925,-3.357,3.836),
    doors:[[-2,-ml/2,ml/2]]},[-2.337,2.428])
  run(state,b,axis,()=>{
    for(const d of [-69.441,-60.66])blade(b,d,0,roof,3.629,wayfinding(b,'Both directions','BQ'),
      gateArrow(b,'Barclays Center',0,false,'2345'))
  })
}
