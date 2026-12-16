// Each station has its own tangent. v increases toward Inwood. x is
// measured east from the midpoint between the two outermost tracks.
import type {District} from './nyc-mixed-stations.ts'

export type Head={
  d:number;x:number;angle:number;width:number;street:string
  exit?:boolean;inside?:boolean
}
export function outside(d:number,x:number,k:number,street:string,width=2.429,exit=false,inside=false):Head{
  return {d,x,angle:k>0?0:Math.PI,width,street,exit,inside}
}
export function indSite(id:string,site:string,x:number,z:number,u:number,v:number,angle:number,
  h:number,street:number,bays:[number,number,number,number][]):District{
  const c=Math.cos(angle),s=Math.sin(angle)
  const reserve:[number,number,number,number][]=bays.map(([a,b,l,r])=>{
    const width=(Math.abs(b-a)*Math.abs(s)+Math.abs(r-l)*Math.abs(c))/2
    const depth=(Math.abs(b-a)*Math.abs(c)+Math.abs(r-l)*Math.abs(s))/2
    const east=u+(a+b)*s/2+(l+r)*c/2,north=v+(a+b)*c/2-(l+r)*s/2
    return [east-width,east+width,north-depth,north+depth]
  })
  const bounds:[number,number,number,number]=[Math.min(...reserve.map(q=>q[0]))-2,Math.max(...reserve.map(q=>q[1]))+2,
    Math.min(...reserve.map(q=>q[2]))-2,Math.max(...reserve.map(q=>q[3]))+2]
  return {site,x,z,street,tracks:{[id]:{u,v,h,angle}},bounds,reserve,
    trenches:bays.map(([a,z,l,r])=>[id,a,z,(r-l)/2,(r+l)/2])}
}

export const inwoodSite=indSite('A02','143',5913.073,-14828.355,-17.133,-4.791,1.231165,2.497,9.8,
  [[-124,-88,-22.53,-10.13],[-123.9,-72.4,10.13,24.9],[38,75,-19.801,-10.6],[44,80,10.6,24.63]])
export const dyckmanSite=indSite('A03','144',5291.239,-14540.469,-54.891,-33.125,1.034624,.2385,7.5415,
  [[-10,20,-27.8,-14.721],[53,102,-37.2,-13.471],[27,89,12.852,32.12]])

export const inwoodHeads=[
  outside(-113.99,-17.34,-1,'207 St & Broadway'),
  outside(-80.27,15.22,1,'207 St & Broadway'),
  outside(-118.17,19.08,-1,'207 St & Broadway'),
  outside(48.59,-14.14,1,'Isham St & Broadway'),
  outside(65.03,21.2,1,'Isham St & Broadway')
]
export const dyckmanHeads=[
  outside(-1.37,-23.26,-1,'Thayer St & Broadway'),
  outside(76.37,-34.24,1,'Dyckman St & Broadway',2.567,false,true),
  outside(94.23,-17.97,1,'Dyckman St & Broadway',2.569,false,true),
  outside(79.27,15.98,1,'Dyckman St & Broadway',2.434,true),
  outside(77.81,25.8,1,'Dyckman St & Broadway',2.432,true),
  outside(36.63,15.981,-1,'Dyckman St & Broadway',2.434,true),
  outside(46.42,27.9,-1,'Dyckman St & Broadway',2.423,true)
]

const bridgeNorth='177 St & Fort Washington Av',bridgeSouth='175 St & Fort Washington Av'
export const bridgeHeads=[
  outside(70.41,-9.85,1,bridgeNorth),
  outside(62.87,-17.63,-1,bridgeNorth),
  outside(45.75,-21.95,-1,bridgeNorth),
  outside(63.7,17.85,-1,bridgeNorth),
  outside(-120.67,-14.86,-1,bridgeSouth),
  outside(-105.34,19.23,1,bridgeSouth)
]
// Two separate stair aprons and the bus station's basement arcade.
export const bridgeSite=indSite('A07','147',4242.506,-12521.897,-.362,-1.793,.2977301,
  37.734,48.3156,[[37,87,-26.223,-6.034],[52,86,5.491,22.653],[-132,-90,-21.163,-6.034],
    [-133,-90,6.034,24.731],[174,215,17.68,48.297]])
bridgeSite.cutPavement=true
