import {drawgearProfile} from '../../src/train/fleet.ts'

// Cab mode shows the inward-facing cabs at a unit break. A single
// five-car unit instead shows the lead car's passenger end and a coach.
export function coupledPair(layout,car){
  const split=layout.findIndex(c=>c.cab&&c.reversed)
  const first=car===0?(split===layout.length-1?0:split):1
  return [first,first+1]
}

// Use the rail sweep under the cars for both the live and still previews.
// Positive running distance is toward -Z, including on a left-hand curve.
export function railPath(origin=0,radius=0){
  if(!radius)return s=>({x:0,y:0,z:-s})
  return s=>({x:origin-radius*Math.cos(s/radius),y:0,z:-radius*Math.sin(s/radius)})
}

/** Two car roots in increasing Z order, metres and radians. The signed
 * track radius and its centre on X are both zero for straight track. */
export function couplingPose({series,length,truckSpacing},degrees){
  const gear=drawgearProfile(series)
  if(!gear)throw new RangeError('No articulated drawgear for '+series)
  return pairOnCurve(length,truckSpacing,gear.drawbarLength,degrees)
}

// R211T bellows meet at the coupling plane. The flexible passage in
// gangway.ts warps both sides of the joint into one continuous surface.
export function gangwayPose({length,truckSpacing},degrees){
  return pairOnCurve(length,truckSpacing,0,degrees)
}
function pairOnCurve(length,truckSpacing,arm,degrees){
  const reach=length/2-arm
  const angle=Math.max(-12,Math.min(12,degrees))*Math.PI/360
  const c=Math.cos(angle),s=Math.sin(angle)
  // Swing each body about its pivot at ±arm on Z, keeping contact at zero.
  const cars=[-1,1].map(side=>({x:reach*s,z:side*(arm+reach*c),yaw:side*angle}))
  if(!s)return {cars,origin:0,radius:0}
  // The circle through all four truck centres has its centre at the
  // intersection of the perpendicular bisectors of the two cars.
  const origin=(reach+arm*c)/s
  const radius=Math.sign(s)*Math.hypot((arm+reach*c)/s,truckSpacing/2)
  return {cars,origin,radius}
}
