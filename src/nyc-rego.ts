// Local stops from 67 Avenue to Elmhurst. Cross sections through the
// four MTA DOS D alignments in the order D1, D3, D4, D2. Distances are
// metres. The two inner roads pass between the two local platforms.
import {smoothstep,type Dir} from './lines.ts'
import type {TrackStop} from './course.ts'

export const regoPitch:Record<string,number[]>={
  G09:[4.181,4.228,4.225],
  G10:[4.088,3.703,4.116],
  G11:[4.121,4.267,4.263],
  G12:[4.286,4.158,4.389],
  G13:[4.111,4.072,4.132]
}

// Bearing of each survey axis clockwise from north, then terms of
// dx/dv = first + second * v fitted through the mean of all four
// alignments. v is zero at the platform midpoint, positive to Jamaica.
// 63 Dr is straight. At Grand the residual bend is below survey error.
const arcs:Record<string,[number,number,number]>={
  G09:[2.118,.0459875,.00080321],
  G11:[2.028,-.0107428,.00092188],
  G13:[2.208,.0150571,.00063308]
}

export function regoBends(points:TrackStop[],dir:Dir){
  const stations=points.filter(p=>p.nyc&&arcs[p.nyc.id])
  if(!stations.length)return
  const reverse=dir<0?Math.PI:0
  return (d:number,raw:number)=>{
    for(const station of stations){
      const v=(station.d-d)*dir
      if(Math.abs(v)>=238)continue
      const [axis,first,second]=arcs[station.nyc!.id]
      const angle=Math.PI/2+axis+Math.atan(first+second*v)+reverse-raw
      return raw+Math.atan2(Math.sin(angle),Math.cos(angle))*(1-smoothstep(124,238,Math.abs(v)))
    }
    return raw
  }
}
