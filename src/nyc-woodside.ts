// Origin of the diagonal Main Line crossing in the 7 station grid.
// The same bearing keeps procedural buildings, trees and street lights
// off the six tracks and both sets of platform stair landings.
export const woodsideBearing=1.021,woodsideOffset=25.164
const c=Math.cos(woodsideBearing),s=Math.sin(woodsideBearing)
export function woodsideBridge(u:number,v:number,pad:number){
  const d=(u-woodsideOffset)*c+v*s,x=v*c-(u-woodsideOffset)*s
  return d>-184-pad&&d<173+pad&&x> -17.764-pad&&x<26.657+pad
}
export function woodsideCanopy(east:number,south:number){
  if(east<7178||east>7502||south< -1383||south> -989)return false
  const x=east-7339.87,z=south+1183.42
  return woodsideBridge(x*.99035-z*.13858,x*.13858+z*.99035,4.728)
}
