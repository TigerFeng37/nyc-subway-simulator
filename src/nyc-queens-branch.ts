import {smoothstep} from './lines.ts'

// Former LIRR Rockaway Beach Branch. At Jamaica Avenue the disused
// track crosses *under* the el and *over* the street. Distances in this
// block are west from 104 St and heights are absolute metres (NAVD88).
export const manor={crossing:223.66,over:25.94,rail:19.39,street:13.8,skew:.1039}
export function manorSpace(id:string,west:number,pad=0){
  return id==='J14'&&Math.abs(west-manor.crossing)<10.8+pad
}

// The next crossing is below the Liberty Avenue el. Use u south along
// the old railroad from Liberty, v east/south from Rockaway Blvd (A61)
// along the A. Beyond the curve v = u + lead. The two western beds
// gradually become the through pair south of Rockaway Boulevard.
export const ozone={lead:274,split:108,bank:146,end:477,crossing:322}
export const abandonedEnds=[140.6,175.9,267.2,442.4]
export function oldCenter(u:number){
  return -.071*(245-Math.min(245,u))
}
export function abandonedRoad(u:number,i:number){
  return oldCenter(u)+1.93-3.94*i+(i===3?3.94*smoothstep(280,397,u):0)
}
export function eastBank(u:number){
  return abandonedRoad(u,3)-2.48+3.98*smoothstep(443,ozone.end,u)
}
