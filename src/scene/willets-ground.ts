import {mix,smoothstep} from '../lines.ts'

// Lower only the coarse skirt below the surveyed pavement and ballast.
// The road and the running structure continue to use the route grade.
export function willetsFloor(x:number,z:number,y:number){
  // Only the two bridge decks climb over the creek. The land stays low.
  if(x>12440&&x<13005&&z> -2790&&z< -1970){
    const shore=Math.min(x-12440,13005-x,z+2790,-1970-z)
    y=mix(y,Math.min(2.14,y),smoothstep(0,88,shore))
  }
  if(x<11642||x>12639||z< -2820||z> -1183)return y
  const inset=Math.min(x-11735,12538-x,z+2726,-1296-z)
  return mix(y,Math.min(y,2.26),smoothstep(-90,-20,inset))
}

// Keep tree crowns out of the yard, two stadium parking forecourts and
// the elevated footway. The tree line below the 7 is planted separately.
export function coronaPaving(x:number,z:number){
  if(x>11616&&x<11849&&Math.abs(z+1966-.187*Math.max(0,x-11684))<13)return true
  if(x>12510&&x<12897&&z> -2800&&z< -2036&&Math.abs(z+2450+.53*(x-12766))<22)return true
  if(x<11620||x>12542||z< -2480||z> -1698)return false
  const south=z+2185+(x-12178)*.394
  if(south<0)return x>=11766&&x<12510&&south> -225
  if(south<113)return x>11754&&x<12511
  return x>11860&&z< -1763-.459*(x-11860)
}
export function coronaBuilding(x:number,z:number){
  return x===12080.25&&z===-2116.75||x===12332.5&&z===-2110.5||x===12156.5&&z===-2055.5||
    x===12467.75&&z===-2110.75||
    x>12014&&x<12060&&z> -2026&&z< -2010||x===12344.75&&z===-2007||x===12259.25&&z===-2001.75||
    x===12190.5&&z===-1916||x===12153&&z===-1908.25||x===12128.5&&z===-1891.75
}
