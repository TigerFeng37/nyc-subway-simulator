// West Broadway grid, origin halfway along the two platform outlines.
// At the platforms d increases toward Franklin and x toward Church St.
import {avenue,roomFrame} from './hub-plan.ts'
import {stairRun} from './atlas-stack-stairs.ts'

export const gallery=3.934,roof=2.842,top=gallery+.305,pavement=gallery+3.421
export const blue=0x234368,iron=0x292931
export const hall=avenue(gallery)
export const start=-39.471,end=25.557,wall=7.27
export const down=-17.625,up=2.757
export const runLength=stairRun(gallery),landing=3.186
export const south=-8.835,north=.293
export const rampStart=-15.649,rampEnd=-12.024
export const shaftDepth=2.414,shaftWidth=2.187,shaftEnd=-7.83
export const title='Chambers St, West Broadway & Hudson St'
export const flights=[
  [down-runLength/2,-1],[down-landing-1.5*runLength,1],
  [up+runLength/2,-1],[up+landing+1.5*runLength,-1]
] as const

// Feet are at mezzanine level. The NW pair follows Hudson Street where
// that sidewalk breaks away from the West Broadway alignment.
export const hudson=-.486
export const exits=[
  {u:10.149,v:6.541,angle:Math.PI,width:1.893,sign:'Chambers St & West Broadway',corner:'NE'},
  {u:10.149,v:-27.97,angle:0,width:1.946,sign:'Chambers St & West Broadway',corner:'SE'},
  {u:-12.351,v:-22.09,angle:Math.PI,width:2.058,sign:'Chambers St & West Broadway',corner:'SW'},
  {u:-13.879,v:-20.025,angle:-Math.PI/2,width:1.955,sign:'Chambers St & Hudson St',corner:'SW'},
  {u:-22.409,v:10.219,angle:hudson+Math.PI,width:2.115,sign:'Chambers St & Hudson St',corner:'NW'}
]
export const car=roomFrame(-23.42,12.132,gallery,hudson)
export const axes=exits.map(e=>roomFrame(e.u,e.v,gallery,e.angle))
export const stepLength=6.15
export const west=-27.635,east=13.536
