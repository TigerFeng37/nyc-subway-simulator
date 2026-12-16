// Archer station boxes are rectilinear. The rails outside the end walls
// turn away underneath the fare areas, particularly on the York loop.
import type {Course} from './course.ts'
import type {District} from './nyc-mixed-stations.ts'
import {smoothstep} from './lines.ts'

export const archerStop=(id?:string)=>id==='G05'||id==='G06'||id==='G07'
export function archerPlace(c:Course,at:number,d:number,x:number,y:number){
  const p=c.place(at,x,y)
  p.x+=p.dx*(d-at)
  p.z+=p.dz*(d-at)
  p.pitch=0
  return p
}

// At 153 St ES440 is eight feet shorter than ES438 at Parsons.
// Keep the two sidewalk heights, with the grade between the exits.
export const centerGrade=(v:number)=>-2.5354*(1-smoothstep(-32,110,v))
const vanWyckGrade=(v:number)=>-.6096*(1-smoothstep(17,128,v))
export const vanWyckNorth=[-14.344,8.862,19.122,27.97]
export const vanWyckSouth=[141.392,169.662,7.603,28.827]
export const vanWyckPlazas=[[-23.634,13.514,12.009,37.027],[138.015,173.861,5.713,29.717]]

// Street mesh and well locations use the same station grid as the rooms.
// The offsets are the measured island centres relative to the GTFS stop.
function site(id:string,code:string,x:number,z:number,angle:number,along:number,across:number,
              street:number,h:number,slots:number[][]):District{
  const s=Math.sin(angle),c=Math.cos(angle)
  const u=-along*s-across*c,v=-along*c+across*s
  const reserve:District['bounds'][]=[]
  const trenches:NonNullable<District['trenches']>=[]
  for(const [a,b,l,r] of slots){
    const p=[a,a,b,b],q=[l,r,l,r]
    const east=p.map((d,i)=>u+s*d+c*q[i])
    const north=p.map((d,i)=>v+c*d-s*q[i])
    reserve.push([Math.min(...east)-.7,Math.max(...east)+.7,Math.min(...north)-.7,Math.max(...north)+.7])
    trenches.push([id,a+.154,b-.154,(r-l)/2-.154,(r+l)/2])
  }
  // This single 20.4 m mass is the old generic model of the station
  // roof and footbridge, now drawn with open tracks beneath them.
  if(id==='G06')reserve.push([21.8,22.8,-72.9,-71.9])
  return {site:code,x,z,street,tracks:{[id]:{u,v,h,angle}},
    bounds:[Math.min(...reserve.map(r=>r[0]))-19,Math.max(...reserve.map(r=>r[1]))+19,
      Math.min(...reserve.map(r=>r[2]))-19,Math.max(...reserve.map(r=>r[3]))+19],reserve,trenches,cutPavement:true,
    setback:(east,south)=>archerSetback(id,s,c,east,south),
    grade:id==='G06'?undefined:(east,south)=>
      (id==='G05'?centerGrade:vanWyckGrade)((east-x-u)*s+(z-south-v)*c)}
}

export const archerSites=[
  site('G07','280',14604.577,3609.657,2.786,21.63,-2.44,18.3,5.803,vanWyckPlazas),
  site('G05','278',15933.101,3656.277,1.282,18.05,2.5,14.6,2.636,[
    [-116.223,-96.065,15.766,22.452],[-64.125,-34.54,11.075,20.37],[-50.463,-31.439,-29.388,-11.134],
    [112.418,135.25,0,17.804],[135.25,155.86,-40.74,-13.834]
  ]),
  site('G06','279',15354.455,3841.085,1.19,-10.8,-2.54,13.7,3.464,[
    [-25.56,-.22,14.295,22.36],[25.305,46.77,14.295,22.36],
    [-18.833,14.22,22.36,44.671],[-1.083,9.225,-37.377,-16.662],[23.326,33.634,-37.377,-16.662]
  ])
]

// The low-detail block survey fills the forecourts in front of several
// buildings. Set back just those masses to meet the edge of the custom
// podiums. Each row gives a Mercator footprint centre, then the clearance
// along and across the street, in metres. Keep roof and facade together.
const forecourts:Record<string,number[][]>={
  G07:[[14543.25,3572.75,-7.672,0]],
  G05:[[16080.5,3557,20.48,0],[15882.5,3631.5,5.8,0]],
  G06:[[15395,3800,6.115,0],[15345.75,3810.75,-6.302,0],
    [15456.25,3834.5,14.56,13.941],[15344.25,3867,-24.426,0],
    [15400.75,3987.5,0,7.922],[15374.5,3992.25,0,17.68]]
}
function archerSetback(id:string,s:number,c:number,east:number,south:number){
  const row=forecourts[id]?.find(v=>v[0]===east&&v[1]===south)
  if(!row)return
  return {x:s*row[2]+c*row[3],z:s*row[3]-c*row[2]}
}

