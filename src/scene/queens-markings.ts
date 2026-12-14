import type {Vector3} from 'three'
import type {Batch} from './geometry.ts'

// The Sunnyside cross section is measured from the median curb towards
// the shopfronts, in the driver's frame on either carriageway. NYC DOT
// Queens Boulevard (Skillman to Roosevelt), June 2024, pp. 14 and 16–19.
export const foot=.3048,inch=foot/12
export const median=10.67,queensCurb=median+50*foot
export const lanes=[median+10*foot,median+20*foot]
export const travelEdge=median+31*foot,parking=travelEdge+4*foot
export const buffer=travelEdge+8*foot,bike=buffer+3*foot,gutter=queensCurb-foot
export const white=0xe7e5d8,yellow=0xe2aa37

// TCW-1. Set back the crossing two feet and allow a ten-foot gap between
// its rear edge and the stop bar. The traffic queues use this same offset.
export const front=2*foot,back=front+8*foot,stopLine=back+10*foot
export type Roadway={
  b:Batch;paint:string
  point:(s:number,x:number,height:number)=>Vector3
}

// Distances along the road increase with traffic. Project every vertex,
// including the ends of a diagonal, onto the existing street profile.
export function band(r:Roadway,a:number,z:number,l:number,h:number,ink=white,y=.012){
  if(z<=a)return
  r.b.ribbon(r.paint,ink,Math.ceil((z-a)/2.72),(t,k)=>{
    const s=a+(z-a)*t,x=k?h:l
    return [r.point(s,x,y),x,s]
  })
}

export function stroke(r:Roadway,s:number,x:number,end:number,to:number,width:number,ink=white){
  const scale=width*.5/Math.hypot(end-s,to-x)
  r.b.ribbon(r.paint,ink,1,(t,k)=>{
    const u=s+(end-s)*t+(to-x)*(k?-scale:scale)
    const v=x+(to-x)*t+(end-s)*(k?scale:-scale)
    return [r.point(u,v,.014),v,u]
  })
}

// TAR-1 bicycling facility symbol. Two narrow wheels, rider, hands,
// fork and pedal strokes fit a 40 by 72 inch pavement stencil.
export function cyclist(r:Roadway,s:number){
  const center=(bike+gutter)*.5
  const line=(x:number,y:number,u:number,v:number,w:number)=>
    stroke(r,s+y,center+x,s+v,center+u,w)
  for(const a of [-.272,.272]){
    r.b.ribbon(r.paint,white,16,(t,k)=>{
      const angle=t*Math.PI*2,x=center+a+(.184-.071*k)*Math.cos(angle)
      const u=s-.492+(.414-.132*k)*Math.sin(angle)
      return [r.point(u,x,.014),x,u]
    })
  }
  // Draw the rider in profile, facing right, with the head above the
  // handlebars so the silhouette reads in the foreshortened street view.
  const face=[0,.5,.866,1,.866,.5,0]
  r.b.ribbon(r.paint,white,6,(t,k)=>{
    const a=t*Math.PI,u=s+.701-.209*Math.cos(a),x=center+.139+(k?1:-1)*face[Math.round(t*6)]*.127
    return [r.point(u,x,.014),x,u]
  })
  line(-.199,.119,.036,.475,.191)
  line(-.14,.158,.052,-.105,.142)
  line(.015,-.063,.016,-.545,.102)
  line(.02,.424,.145,.191,.111)
  line(.116,.208,.353,.208,.081)
  line(.221,.232,.272,-.502,.071)
  line(-.285,-.494,-.158,.045,.064)
  line(-.293,-.485,.033,-.484,.066)
  // 48-inch directional arrow with a six-inch shaft.
  const base=s+1.36
  band(r,base,base+24*inch,center-3*inch,center+3*inch,white,.014)
  r.b.ribbon(r.paint,white,1,(t,k)=>{
    const x=center+(k?1:-1)*(1-t)*8*inch
    return [r.point(base+(24+t*24)*inch,x,.014),x,t]
  })
}

export function yieldLine(r:Roadway,s:number){
  // Small inverted triangles across the cycle path before an
  // unsignalized pedestrian crossing, with tips towards the cyclist.
  for(let i=-2;i<=2;i++)r.b.ribbon(r.paint,white,1,(t,k)=>{
    const x=(bike+gutter)*.5+i*.396+(k?1:-1)*t*6*inch
    return [r.point(s+t*18*inch,x,.014),x,t]
  })
}
