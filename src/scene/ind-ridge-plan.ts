// Two different sidewalk elevations for each of the IND's deep
// stations in Washington Heights. d goes toward Inwood, x to the east.
import {smoothstep} from '../lines.ts'
import type {District} from '../nyc-mixed-stations.ts'
import {outside,indSite} from '../nyc-ind-west.ts'
import {position,roomFrame} from './hub-plan.ts'
import {heights} from './atlas-deep-layout.ts'

export const ridgeSites={
  A05:indSite('A05','145',4708.46,-13818.961,-12.086,-17.634,.52102563,
    24.9925,67.7,[[-4,43,-6.5,35.342]]),
  A06:indSite('A06','146',4388.855,-13001.843,16.669,68.077,.2655282,
    36.034,72.4128,[[46,95,-15,34.642]])
}
export type Ridge=keyof typeof ridgeSites
export const longRise=15.824
export const escEnd=-79.8-(Math.ceil(longRise/.196)+6)*.35
export const southHeads=[
  outside(-169.74,-20.46,1,'181 St & Fort Washington Av',2.331),
  outside(-178.05,-13.06,-1,'181 St & Fort Washington Av',2.321),
  outside(-173.34,19.27,1,'181 St & Fort Washington Av',2.312),
  outside(-183.72,8.55,-1,'181 St & Fort Washington Av',2.313)
]
export function landings(id:Ridge){
  const site=ridgeSites[id],park=id==='A05'
  const {u,v,h,angle:tangent}=site.tracks[id]
  const line={grid:roomFrame(u,v,h,tangent),service:'A' as const}
  const {grid}=line,mezz={...grid,h:grid.h+heights[id]}
  const street={...grid,h:site.street},house={...grid,h:street.h-(park?3.214:0)}
  const ramp=park?{...grid,h:grid.h+.624}:mezz
  const start=position(ramp,park?31.36:81.532,park?33.896:29.043)
  const end=position(ramp,park?71.47:73.94,park?116.66:79.14)
  const angle=Math.atan2(end.u-start.u,end.v-start.v)
  const span=Math.hypot(end.u-start.u,end.v-start.v)
  const tube=roomFrame(start.u,start.v,ramp.h,angle)
  const lower={...tube,h:ramp.h-(park?2.463:1.057)}
  const south={...grid,h:mezz.h+longRise},southern={...south,h:south.h+4.825}
  const face=park?22.08:20.463,center=park?31.745:71.745,pitch=3.648
  const edge=park?8.432:8.122,extension=edge+(park?6.578:8.473)
  const a=park?25.23:64.78,z=park?38.26:78.71
  return {line,grid,mezz,house,street,tube,span,lower,ramp,south,southern,face,center,pitch,a,z,
    edge,extension,park,bank:park?[115,116,120]:[117,118,119],rise:house.h-mezz.h}
}

// A public passage and the lifts connect each pair of terraces without
// crossing fare control. Each portal meets a separate patch of terrain.
function valley(id:Ridge):District{
  const site=ridgeSites[id],tower=site.tracks[id]
  const {lower,span}=landings(id)
  const p=position(lower,span,0)
  const s=indSite(id,site.site,site.x,site.z,p.u,p.v,Math.atan2(lower.s,lower.c),
    tower.h,lower.h,[[-12,22,-26,26]])
  // Keep both ends in the *same* survey transform through the bend.
  // Blending back to the map's next tangent mid-hill otherwise moves
  // the terrain onto the stairs and the asphalt across the passage.
  site.bounds=site.bounds.map((x,i)=>i%2?Math.max(x,s.bounds[i]):Math.min(x,s.bounds[i])) as District['bounds']
  site.grade=(east,south)=>{
    const d=(east-site.x-p.u)*lower.s+(site.z-south-p.v)*lower.c
    return (lower.h-site.street)*smoothstep(-span*.794,-8.627,d)
  }
  site.cutPavement=true
  return {...site,street:lower.h,grade:undefined,bounds:s.bounds,reserve:s.reserve,cutPavement:true,
    tracks:{...site.tracks,passage:s.tracks[id]},trenches:[['passage',-span-3,8.877,4.619]],radius:32}
}
export const valleys={A05:valley('A05'),A06:valley('A06')}
const {tracks:{A06:{u,v,angle,h}}}=ridgeSites.A06
export const high181=indSite('A06','146',4388.855,-13001.843,u,v,angle,
  h,landings('A06').southern.h,[[-188.56,-149.811,-27.52,-7.117],[-193.112,-149.871,7.117,27.437]])
high181.cutPavement=true
high181.trenches!.push(['A06',-189.828,-80.034,7.119])
