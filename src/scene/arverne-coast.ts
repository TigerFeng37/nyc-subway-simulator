import {mix,smoothstep} from '../lines.ts'

// Stations are projected into the same east/south grid as the buildings.
// Read from the state ortho in metres, with the narrowest visible dune
// cut just east of the welcome center. Columns are easting, south edge
// of the street, center of the boardwalk and a reference swash line.
const profile=[
  [15600,16370,16470,16605],[16400,16188,16282,16438],[17000,15977,16135,16318],
  [17360,15874,16034,16204],[17560,15891,16024,16177],[17700,15867,16005,16152],
  [17880,15842,15983,16133],[18060,15819,15966,16121],[18132,15810,15960,16108],
  [18270,15792,15951,16095],[18390,15766,15956,16092],[18486,15724,15958,16098],
  [18570,15672,15961,16096],[18690,15578,15969,16084],[18760,15560,15965,16079],
  [18900,15542,15954,16066],[19080,15525,15931,16047],[19310,15817,15909,16028],
  [19700,15712,15856,15968],[20500,15692,15717,15880]
]
export function coast(x:number,column:1|2|3){
  let i=1
  while(i<profile.length-1&&profile[i][0]<x)i++
  const a=profile[i-1],b=profile[i]
  return mix(a[column],b[column],(x-a[0])/(b[0]-a[0]))
}

export function arverneGround(x:number,z:number,grade:number){
  if(x<16000||x>20200||z<15500)return grade
  const board=coast(x,2)
  if(z<board-45)return grade
  // Fade below the modeled beach before the tideline. The broad mesh
  // would otherwise draw the city atlas straight across the ocean.
  const end=smoothstep(16000,16600,x)*(1-smoothstep(19600,20200,x))
  return mix(grade,Math.min(-1.6,grade),end*smoothstep(board-45,board+42,z))
}

export function arverneBuilding(x:number,z:number){
  return x===18140.75&&z===15861.5||x===18809.75&&z===15611
}

export function arvernePlanting(x:number,z:number){
  return x>17360&&x<19091&&z>coast(x,1)-4
}
