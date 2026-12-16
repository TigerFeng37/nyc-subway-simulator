// East of Hunters Point Avenue, increasing toward Queens. Distances
// projected on the 720 platform tangent from OSM 25166041, 220185428,
// 220185420 and 220185422. The approach curves left above the LIRR.
import type {Course} from './course.ts'
import {mix,smoothstep} from './lines.ts'
import type {PointPlan} from './nyc-station-points.ts'
import type {YardFootprint} from './nyc-irt-yards.ts'

export const huntersMouth=94.325,huntersBridge=234.72,huntersEnd=458
export const archRail=-6.05
export const huntersPoints:PointPlan={id:'720',end:1,pair:0,midpoint:true,near:109.24,far:144.955}

export function huntersReach(c:Course,d:number){
  if(c.line.code!=='NYC7'&&c.line.code!=='NYC7X')return
  const st=c.nearestScenery(d)
  if(st.nyc?.id!=='719'&&st.nyc?.id!=='720')return
  const mark=st.nyc.id==='720'?st:c.scenery.find(s=>s.nyc?.id==='720')
  if(!mark)return
  const u=(mark.d-d)*c.dir
  if(u>=huntersMouth-.001&&u<huntersEnd)return u
}

// The Arch Street shed and the LIRR are in the cut. The surface roads
// beside Court Square have their own datum, well above the shop rails.
export function huntersGround(u:number,arch:number,court:number){
  const ground=mix(arch,archRail,smoothstep(huntersMouth,224,u))
  return mix(ground,court,smoothstep(436,602,u))
}

// Measured on the platform and yard axes, in the same city projection
// as the district mesh. Keep the blocks lining 49 Avenue behind the cut.
export const archStreetSite:YardFootprint=(()=>{
  function extent(x:number,z:number){
    const a=x-3465.47,b=z+803.33
    if(Math.abs(a)>642||Math.abs(b)>449)return -Infinity
    const u=(3*a-b)/Math.sqrt(10),v=(a+3*b)/Math.sqrt(10)
    const along=(u-235)*.985-(v+11.55)*.173+235
    const across=(v+11.55)*.985+(u-235)*.173
    const control=Math.min(u-31,102-u,v+30,12-v)
    const throat=Math.min(along-12,275-along,across-24,44-across)
    const shop=Math.min(along-77,391-along,across+84,26-across)
    const line=Math.min(along-238,560-along,across+42,56-across)
    return Math.max(control,throat,shop,line)
  }
  return {
    inside:(x,z)=>extent(x,z)>-3.46,
    floor:(x,z,y)=>mix(y,Math.min(y,archRail-.655),smoothstep(-33,-3,extent(x,z)))
  }
})()
