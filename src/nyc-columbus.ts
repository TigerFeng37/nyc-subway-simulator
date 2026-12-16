// 59 Street. The station grid follows Eighth Avenue, with the IRT
// at an angle. Distances are in metres from the upper platform centre.
import {outside,type Head} from './nyc-ind-west.ts'

export const irtTurn=-.6996,circleStreet=7.303,turnMid=circleStreet/2
export const avenueCenter=18.28,circleCenter=2.2
export const northEdge=57.746,southEdge=-90.526,westWall=4.461
const avenue='8 Av',seventh='57 St & '+avenue,eighth='58 St & '+avenue
const broadway='60 St & Broadway',park='Central Park South & Broadway',west='60 St & Central Park West'
export const circleIRT=[
  outside(110.232,-20.869,1,broadway),outside(104.338,-17.476,1,broadway),
  outside(56.734,-17.417,1,broadway),outside(20.934,-17.427,-1,broadway),
  outside(-89.497,22.942,-1,park),outside(-93.227,39.692,-1,park)
]
export function across(v:number,u:number,east:boolean,title:string,width=2.333):Head{
  return {d:v,x:u,width,angle:east?Math.PI/2:-Math.PI/2,street:title}
}
export const circleIND={
  O18:across(37.516,-11.042,false,west,3.219),
  M13:outside(59.612,39.243,-1,west,2.368),
  S1:across(-100.086,-11.38,false,eighth,2.236),
  S4:outside(-110.834,35.587,-1,eighth,2.263),
  O21:across(-181.419,-1.024,false,seventh),
  S2:across(-188.691,39.935,true,seventh),
  H57:across(-218.27,-20.331,false,seventh),
  H8:outside(-240.675,1.896,-1,seventh,2.324,false,true),
  O5:across(-218.016,45.166,true,seventh)
}
export const car276={u:-5.456,v:-93.173},car280={u:2.294,v:46.722}
export const axes58={east:3.582,west:-11.394,a:-98.674,z:-94.657}
