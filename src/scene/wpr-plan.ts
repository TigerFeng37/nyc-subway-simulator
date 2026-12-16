// Measurements in the grid of each elevated stop. The bent line and the
// painted enclosure sit on different axes in the real street intersection.
// Street stair marks are the foot of the bottom flight, positive d north.
import {atlasGround} from '../nyc-atlas.ts'
import {exitStreets} from './nyc-sign-exits.ts'

export const spruce=0x235345,red=0x864335,cream=0xcdc6aa,blue=0x33575d
export const wprStreet=(id:string)=>1.097-atlasGround(id)
export const wprName=(id:string)=>id==='201'?'2':'25'
export const wprTrain=(id:string,s:number)=>s<0?'Manhattan':id>'213'?'Wakefield & Dyre Av':'Wakefield'

export type Street=[d:number,side:number,k:number,es?:string]
export type Mezz={
  a:number;z:number;cross:number;wide:number;exit:string
  stairs:[d:number,k:number][];street:Street[]
  east?:[d:number,k:number][]
  // Signed normal of a fare line spanning the mezzanine. Where absent
  // the pairs of tripods and exit gates face the sidewalks, opposite the
  // waiting area and between the two flights up to each platform.
  gate?:[d:number,k:number,n:number];bank?:number
}
export type Site={drop:number;halls:Mezz[]}

function dual(id:string,c:number,street:Street[],span=10.31):Site{
  const reach=span+6.38
  return {drop:4.528,halls:[{a:c-reach,z:c+reach,cross:c,wide:9.925,exit:exitStreets[id],
    stairs:[[c-span,-1],[c+span,1]],street}]}
}

export const halls:Record<string,Site>={
  '204':dual('204',12.68,[[35.14,-1,1],[-9.78,1,-1]]),
  '205':dual('205',12.44,[[45.98,-1,1],[46.13,1,1]],14.772),
  '206':dual('206',-25.86,[[-6.04,-1,1],[-45.67,1,-1]],9.188),
  '207':dual('207',-36.67,[[-16.59,-1,1],[-56.75,1,-1]]),
  '209':dual('209',9.92,[[30.28,-1,1],[-10.44,1,-1]]),
  '210':dual('210',-3.46,[[15.61,-1,1],[-22.53,1,-1]]),
  '211':{drop:3.518,halls:[
    {a:-80.33,z:-28.31,wide:9.864,cross:-61.133,exit:exitStreets['211'],
      stairs:[[-54.873,1]],street:[[-84.93,-1,-1],[-94.28,1,-1,'ES122']],gate:[-72.96,-1,3]},
    {a:40.86,z:87.541,wide:9.864,cross:60.31,exit:'Pelham Pkwy N & White Plains Rd',
      stairs:[[49.787,-1],[70.711,1]],street:[[94.6,-1,1],[94.58,1,1]],gate:[80.121,1,0]}
  ]},
  '212':dual('212',18.41,[[44.65,-1,1],[48.41,1,1],[-9.71,1,-1]]),
  '214':{drop:wprStreet('214')-20*.3048,halls:[
    {a:-24.44,z:29.119,wide:9.915,cross:.519,exit:exitStreets['214'],
      stairs:[[-12.671,-1],[12.421,1]],street:[[14.11,-1,-1],[64.07,-1,1,'ES106'],[17.78,1,-1],[58.12,1,1]],
      gate:[23.483,1,5]},
    // The north end of the Wakefield side is 38.5 m farther south.
    {a:29.579,z:88.451,wide:9.915,cross:47.716,exit:'E 178 St & Boston Rd',
      stairs:[[38.216,-1],[62.974,1]],east:[[38.216,-1],[56.813,1]],
      street:[[105.18,-1,1]],gate:[83.221,1,0]}
  ]},
  '218':{drop:wprStreet('218')-30.4167*.3048,halls:[
    {a:-8.941,z:38.913,wide:9.781,cross:16.703,exit:exitStreets['218'],
      stairs:[[5.266,-1],[28.417,1]],street:[[8.247,-1,0],[30.44,-1,1,'ES108'],[-1.53,1,-1]],
      gate:[-3.041,-1,3]}
  ]}
}

export const cars:Record<string,{code:string;d:number;x:number;k:number;lower?:boolean}[]>={
  '205':[{code:'EL192',d:39.39,x:-17.19,k:1,lower:true},
    {code:'EL193',d:9.41,x:7.79,k:1},{code:'EL194',d:14.512,x:-7.79,k:-1}],
  '211':[{code:'EL136',d:-75.746,x:-16.105,k:-1,lower:true},
    {code:'EL137',d:-66.19,x:-7.842,k:1},{code:'EL138',d:-67.69,x:7.842,k:1}]
}
export const wprBent=(id:string,d:number)=>halls[id]?.halls.some(q=>d>q.a-2.471&&d<q.z+2.471)
