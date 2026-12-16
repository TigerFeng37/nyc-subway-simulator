// The WTC district uses a Church Street grid. Greenwich diverges about
// 14 degrees from that grid.
import {local,position,roomFrame,type Axis,type Point} from './hub-plan.ts'

// The two IRT lift rises differ by a quarter inch. Take their mean on
// the shared crossunder.
export const balcony=-3.127
export const mainFloor=balcony-(19*12+8.875)*.0254
export const streetLevel=balcony+(20*12+7.5)*.0254
export const lowerRoof=3.559,upperRoof=3.357
export const westGate=7.069
export const greenwichAngle=-.243128
export const greenwich=(h=balcony)=>roomFrame(-110.458,-228.314,h,greenwichAngle)
export const railPoint=(p:Point)=>local(greenwich(),p)
export const onIRT=(p:Point)=>{
  const {d,x}=railPoint(p)
  return d> -106&&d<103&&Math.abs(x)<79
}
export function turn(axis:Axis,d:number,x:number,angle:number,height=axis.h){
  const p=position(axis,d,x)
  return roomFrame(p.u,p.v,height,Math.atan2(axis.s,axis.c)+angle)
}
export function frontFace(d:number){
  return d>=-26.435&&d<=20.512
}

// Continuous deck edge behind the wider platform rooms. The short
// opening at center extends into the upper retail gallery.
export const westBays=[[-77.77,-51.872],[18.413,77.767]]
export const eastBays=[[-77.77,-58.561],[-14.933,-3.117],[17.671,55.413]]
