// Wells leading from the upper rail level to fare control. A long
// escalator can start a whole floor below the upper tracks. Its casing
// occupies a bay on this floor without creating a false landing.
import type {BayContext,Opening,Rect} from './nyc-bay.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {header,beltRun} from './atlas-stack-stairs.ts'
import {registerFlight} from './atlas-levels.ts'
import {reveal,type Routewell} from './atlas-service-stairs.ts'
import {serviceHall,hallBounds,type Passage} from './atlas-service-hall.ts'
import {gateArrow} from './union-signs.ts'
import {rect} from './atlas-deep-layout.ts'

export type Control={
  a:number;z:number;pad:number;rise:number
  gates:Passage[];street:string;accessible?:boolean;openEnd?:number
}
export type LevelWell={at:number;dir:number;width:number;motor?:number;code?:string}

export function upperFlight(ctx:BayContext,hall:Control,x:number,bank:LevelWell,down:Routewell['down']){
  const {b,deck,f,y,north,labels}=ctx
  const {at,dir,width,motor,code}=bank,{rise,street}=hall
  const q=accessBay(b,deck.d,x,f,y,north,labels,ctx.plan.site.post,false,false,false,true)
  if(code)q.escalator(at,dir,code,rise,0,width,undefined,motor===-1)
  else q.stair(at,dir,width,'',rise)
  const o=q.openings[0]
  reveal(ctx,o,y,f+rise)
  header(ctx,o,motor===-1?wayfinding(b,'No Entry','',''):gateArrow(b,street,0,hall.accessible??false))
  ctx.openings.push(o)
  registerFlight(ctx,o,0,rise)
  return {o,ctx,up:[street,'',true],down,low:0,high:rise} as Routewell
}

export function throughMachine(ctx:BayContext,hall:Control,x:number,at:number,dir:number,width:number,
  lower:number,down:Routewell['down']=['No Entry',''],motor=1){
  const {deck,north}=ctx,run=beltRun(hall.rise+lower)
  const d=deck.d+north*at
  const o:Opening={...rect(d-run/2,d+run/2,x-width/2,x+width/2),ascent:north*dir,opening:'both',
    entry:false,rise:hall.rise+lower}
  // The through machine's actual treads and metal enclosure are drawn
  // with the lower station. Reserve its entire footprint on this floor.
  ctx.openings.push(o)
  return {o:{...o,opening:'down',motor,exposed:9.368},ctx,up:[hall.street,'',true],
    down,low:-lower,high:hall.rise} as Routewell
}

export function paidHall(ctx:BayContext,hall:Control,wells:Routewell[],lifts:Rect[]=[]){
  const {rise,a,z,pad,gates}=hall
  const room=hallBounds(ctx,a,z,pad)
  serviceHall(ctx,rise,3.19,room,wells,[],gates,lifts,hall.openEnd)
}
