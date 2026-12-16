import type {District} from '../nyc-mixed-stations.ts'

// Local Mercator metres. The platform pair is a little north of the
// GTFS mark. Street, elevator roof and both courses use the same origin.
export const chambersSite:District={
  site:'327',x:-1625.102,z:2172.86,street:6.512575,
  tracks:{'137':{u:8.99,v:13.931,h:-.842425,angle:.538287}},
  bounds:[-44,58,-41,63],cutPavement:true,
  trenches:[['137',-33.4,22.3,22.22,-6.973]],
  // Survey blocks are independent rectangles. Move the four street
  // fronts just enough for the actual path beside the railings.
  setback(x,z){
    const shift=(u:number,v:number)=>({x:u*.85858+v*.51265,z:u*.51265-v*.85858})
    if(Math.hypot(x+1635.75,z-2135)<.42)return shift(-6.97,0)
    if(Math.hypot(x+1586.25,z-2164.75)<.42)return shift(1.915,0)
    if(Math.hypot(x+1613.5,z-2203)<.42)return shift(2.631,0)
    if(Math.hypot(x+1652.25,z-2170.25)<.42)return shift(-2.51,-2.965)
  }
}
