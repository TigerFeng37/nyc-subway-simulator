// White Plains Road. Switch toes are in metres from each station
// anchor, measured on IRT-F-2 (south) or IRT-W-2 (north of West Farms).
// Widths have to accommodate the simulated train even on the older el.
import type {PointPlan} from './nyc-station-points.ts'
import type {Course} from './course.ts'
import {mix,smoothstep} from './lines.ts'

export const jackson={toe:319.73,heel:260.66,center:434,start:365.42,end:502.58,steel:604.5,mouth:741.06}

const hostos={id:'222',midpoint:true,end:1,pair:0} as const
const west={id:'220',midpoint:true} as const
const park={id:'213',midpoint:true,end:-1} as const
const hill={id:'207',midpoint:true,end:-1} as const
export const whitePlainsPoints:PointPlan[]=[
  {...hostos,near:108.45,far:151.54,single:'west'},
  {...hostos,near:163.39,far:205.94,single:'east'},
  // 235 diverges from the east local at the foot of the FM fork.
  // 237 and 257 face the opposite way on either side of Jackson.
  {...west,end:-1,pair:1,near:jackson.heel,far:319.3,single:'east'},
  {...west,end:-1,pair:1,near:171.26,far:195.07,single:'west'},
  {...west,end:1,pair:0,near:84.7,far:120.15,single:'west'},
  {...park,pair:0,near:163.85,far:190.51,single:'west'},
  {...park,pair:1,near:171.08,far:193.71,single:'west'},
  {...park,pair:0,near:223.94,far:253.99,single:'east'},
  {...park,pair:1,near:222.84,far:250.52,single:'east'},
  // South of 219 Street, beyond the old Third Avenue inclines.
  {...hill,pair:1,near:104.28,far:126.29,single:'west'},
  {...hill,pair:0,near:130.83,far:151.54,single:'east'},
  {...hill,pair:1,near:174.18,far:195.35,single:'east'},
  {...hill,pair:0,near:192.78,far:216.1,single:'west'}
]

// Elevation of the avenue under the old flying junction. At the
// abutment the ground is just below the ties. A walled cut reaches
// the Harlem River side of the Mott Haven portal.
export function jacksonGround(u:number,level:number){
  return mix(level,-.764,smoothstep(270,jackson.steel,u))+
    6.404*smoothstep(jackson.steel,jackson.mouth,u)
}

const origin=new WeakMap<Course,number>()
export function jacksonDistance(c:Course,d:number){
  if(c.line.code!=='NYC2'&&c.line.code!=='NYC5')return -Infinity
  if(!origin.has(c))origin.set(c,c.scenery.find(st=>st.nyc?.id==='220')?.d??NaN)
  return (d-origin.get(c)!)*c.dir
}
