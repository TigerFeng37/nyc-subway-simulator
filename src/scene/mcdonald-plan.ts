// Suspended houses of the former BMT Culver elevated. Metres north and
// east of the platform centre. Street coordinates are the bottom treads.
// A zero direction descends across the road instead of alongside it.
type Landing=[v:number,x:number,dir:-1|0|1]
export type House={
  street:string;v:number;front:1|-1;stairs:Landing[]
  pair?:boolean;unattended?:boolean;closed?:boolean
  bypass?:'west'|'both'
  signs?:{route:string;north:string;south:string}
  timber?:boolean
}

export const houses:Record<string,House[]>={
  F29:[
    {street:'Ditmas Av & McDonald Av',v:-66.24,front:-1,pair:true,
      stairs:[[-76.78,-22.75,0],[-90.14,10.887,-1]]},
    {street:'Cortelyou Rd & McDonald Av',v:86.12,front:1,unattended:true,bypass:'both',
      stairs:[[107.03,-10.822,1],[106.75,14.26,1]]}
  ],
  F30:[
    {street:'18 Av & McDonald Av',v:65.861,front:1,
      stairs:[[82.39,-11.25,1],[89.57,11.45,1]]},
    {street:'Lawrence Av & McDonald Av',v:-95.281,front:-1,unattended:true,
      stairs:[[-119.32,-11.03,-1],[-119.73,10.47,-1]]}
  ],
  F31:[
    {street:'Avenue I & McDonald Av',v:74.179,front:1,
      stairs:[[92.9,-12.08,1],[93.7,10.858,1]]},
    {street:'Avenue J & McDonald Av',v:-96.68,front:-1,closed:true,
      stairs:[[-118.19,-10.806,-1],[-117.52,12.14,-1]]}
  ],
  F32:[
    {street:'Bay Pkwy & McDonald Av',v:19.058,front:-1,pair:true,
      stairs:[[41.3,-10.928,1],[-.23,-18.61,0],[-.64,10.952,-1]]}
  ],
  F33:[
    {street:'Avenue N & McDonald Av',v:-73.438,front:-1,
      stairs:[[-91.36,-10.891,-1],[-91.72,10.854,-1]]},
    {street:'Avenue M & McDonald Av',v:96.425,front:1,unattended:true,bypass:'west',
      stairs:[[117.49,-10.916,1],[118.3,10.906,1]]}
  ],
  F34:[
    {street:'Avenue P & McDonald Av',v:-17.167,front:-1,pair:true,
      stairs:[[-39.45,-10.93,-1],[3.61,10.91,1]]}
  ],
  F35:[
    {street:'Kings Hwy & McDonald Av',v:65.984,front:1,
      stairs:[[82.12,11.68,1],[81.79,-10.94,1]]},
    {street:'Avenue S & McDonald Av',v:-80.701,front:-1,unattended:true,
      stairs:[[-101.3,-13.2,-1],[-101.56,10.09,-1]]}
  ],
  F36:[
    {street:'Avenue U & McDonald Av',v:61.263,front:1,
      stairs:[[88.59,10.804,1],[78.42,-10.97,1]]},
    {street:'Gravesend Neck Rd & McDonald Av',v:-96.581,front:-1,closed:true,
      stairs:[[-118.35,10.862,-1],[-117.99,-10.831,-1]]}
  ],
  F38:[
    {street:'86 St & Avenue X',v:75.233,front:1,
      stairs:[[92.44,11.47,1],[106.71,-10.78,1]]}
  ]
}

export const drop=5.023,green=0x21483e,ivory=0xe1dcc9,iron=0x202928
export const gateV=2.633,stairCentre=9.36,landing=stairCentre-4.84
export const islands=(id:string)=>id==='F30'||id==='F35'||id==='A65'
export const bypass=(q:House,s:number)=>!!q.bypass&&(q.bypass==='both'||s<0)
export function extent(id:string,q:House){
  if(id==='A65')return q.unattended?{a:69.245,z:94.518,width:6.128}:
    {a:-114.352,z:-84.292,width:6.128}
  const back=q.v-q.front*(id==='F35'&&!q.unattended?27.617:islands(id)?14.569:4.437)
  const face=q.v+q.front*(q.closed?12.759:q.pair?13.172:8.935)
  return {a:Math.min(back,face),z:Math.max(back,face),width:islands(id)?8.234:5.987}
}
export function belowHouse(id:string,v:number){
  if(id==='F39')return Math.abs(v)<18.387
  return houses[id]?.some(q=>{
    const {a,z}=extent(id,q)
    return v>a-1.115&&v<z+1.115||Math.abs(v-q.v)<15.231
  })
}
