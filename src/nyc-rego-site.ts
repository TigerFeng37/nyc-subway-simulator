// Sidewalks around the IND local stops. Coordinates of the top tread are
// in the platform midpoint tangent (positive d goes to Forest Hills).
// Entrances are independent of the direction and of the stopping track.
import {outside,indSite,type Head} from './nyc-ind-west.ts'

export const regoStreet=7.266,regoRise=3.9624,regoRoof=2.972
export const regoHalf=13.258
type Range=[number,number,number,number]
type Entry=Head&{k:number;area:Range}
function stair(d:number,x:number,k:number,name:string,width=2.414,inside=false):Entry{
  const a=d-(k>0?11.559:6.096),z=d+(k>0?6.096:11.559)
  return {...outside(d,x,k,name,width,false,inside),k,area:[a,z,x-3.056,x+3.056]}
}
export const regoHeads:Record<string,Entry[]>={
  G09:[
    stair(-72.757,-20.853,1,'67 Av & Queens Blvd'),
    stair(-64.969,37.212,1,'67 Av & Queens Blvd'),
    stair(85.966,-32.821,1,'67 Dr & Queens Blvd'),
    stair(62.637,25.599,-1,'67 Dr & Queens Blvd')
  ],
  G10:[
    stair(-95.098,-30.278,-1,'63 Rd & Queens Blvd',2.213),
    stair(-97.579,30.201,-1,'63 Rd & Queens Blvd',2.213),
    stair(5.752,-29.719,1,'63 Dr & Queens Blvd'),
    stair(-6.124,30.848,-1,'63 Dr & Queens Blvd',2.547,true),
    stair(82.541,-35.545,1,'64 Av & Queens Blvd'),
    stair(82.988,29.627,1,'64 Rd & Queens Blvd')
  ],
  G11:[
    stair(-.715,-35.621,1,'59 Av & Queens Blvd',3.302),
    stair(-93.762,35.418,-1,'Woodhaven Blvd & Queens Blvd'),
    stair(96.818,-34.526,1,'92 St & Queens Blvd'),
    stair(-27.743,43.173,1,'Woodhaven Blvd & Queens Blvd')
  ],
  G12:[
    stair(-21.303,.035,-1,'Broadway & Justice Av',3.438),
    stair(3.61,-8.578,1,'Broadway & Justice Av'),
    stair(135.56,-26.905,1,'54 Av & Queens Blvd'),
    stair(131.172,39.579,1,'54 Av & Queens Blvd'),
    stair(161.507,26.161,1,'54 Av & Queens Blvd')
  ],
  G13:[
    stair(-80.3,-4.707,-1,'82 St & Broadway'),
    stair(-89.471,25.954,-1,'Britton Av & Broadway'),
    stair(91.831,-8.835,1,'Elmhurst Av & Broadway',2.631,true),
    stair(77.521,26.632,-1,'45 Av & Broadway'),
    stair(106.432,25.439,1,'45 Av & Broadway')
  ]
}

// The city survey uses area-equivalent rectangles, including in front
// of recessed storefronts. Move each affected footprint just clear of
// its stair and sidewalk. Rows are the source east and south coordinates
// followed by offsets along and across this station's own tangent.
const corners:Record<string,number[][]>={
  G09:[[11490.25,941,0,2.21],[11675.5,947,0,-4.38],[11689.25,954.5,3.89,-5.75],
    [11524.75,956.25,.46,3.01],[11607,998,0,7.02],[11631,1018.25,2.24,0]],
  G10:[[10789.5,408.5,0,-12.28],[10857,534.5,0,-6.97],[10920.5,565.5,0,-5.47],
    [10719.5,570,0,3.93],[10828.5,621.75,0,4.8],[10887,648.75,0,3.63]],
  G11:[[10146,135.25,0,-.72]],
  G12:[[9490.25,-293.25,-1.62,-1.08],[9459.75,-272,-1.71,2.31],
    [9527.75,-237.5,1.87,-2.30],[9598.75,-156.5,-1.17,-2.59],[9501.5,-115.75,1,2.19]],
  G13:[[9043,-911.5,-.13,-.99],[8998.25,-858.5,-3.78,.67],[9190,-795.75,.46,-4.14]]
}

// Hoffman Drive forms the far side of the public island. Keep both
// sides of the stair open, including the seating toward Hoffman Park.
regoHeads.G11[1].area=[-111.894,-76.518,32.362,50.499]

function site(id:string,complex:string,x:number,z:number,u:number,v:number,bearing:number,h:number){
  const result=indSite(id,complex,x,z,u,v,bearing,h-regoStreet,h,regoHeads[id].map(s=>s.area))
  const s=Math.sin(bearing),c=Math.cos(bearing)
  result.setback=(x,z)=>{
    const q=corners[id].find(([a,b])=>a===x&&b===z)
    if(q)return {x:q[2]*s+q[3]*c,z:q[3]*s-q[2]*c}
  }
  if(id==='G11'){
    // Replace only this one rectangular survey envelope with the folded
    // Queens Center frontage. Keep its entire block on the same grid.
    const u=10065.75-x,v=z-61.25
    result.reserve!.push([u-.091,u+.091,v-.091,v+.091])
    result.bounds=[-244,116,-89,218]
  }
  result.cutPavement=true
  // Overlap the apron edge so there is no daylight seam on a diagonal.
  for(const cut of result.trenches!){cut[1]+=.112;cut[2]-=.112;cut[3]-=.112}
  return result
}
export const regoSites=[
  site('G09','262',11579.76,943.6,5.672,5.139,2.163955,26.8),
  site('G10','263',10830.3,573.72,4.713,-1.772,2.01995,11.3),
  site('G11','264',10187.13,210.84,-49.335,21.162,2.017258,6.4),
  site('G12','265',9512.83,-224.31,-8.206,34.995,2.753,6.7),
  site('G13','266',9108.45,-829.82,1.058,4.119,2.223057,14.9)
]
