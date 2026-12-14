import * as T from 'three'
import type {Batch} from './geometry.ts'

const narrow=new T.CylinderGeometry(.49,.5,1,14)
const concrete=0x867b6d,metal=0x7c8b91,iron=0x424441

// Beyond Grand Ferry Park, only the low utility buildings and a single
// high round stack project above the old terminal yard. Approximate the
// industrial silhouette from the public 2014 survey, viewed from water.
export function piers(b:Batch){
  b.box('base',450.63,40.25,1.15,59.32,5.12,91.11,concrete)
  b.box('base',413.84,51.77,1.18,46.72,4.77,31.85,0x80716a)
  for(const [x,n,w,d,h] of [[33.41,418.67,36.17,12.27,13.53],[42.69,448.86,12.85,14.43,17.43],
    [29.36,451.69,12.53,8.27,12.21],[45.54,469.28,10.44,18.84,15.87],[55.76,456.44,13.59,31.74,9.8]]){
    b.box('base',n,x,(h+3)/2,w,h-3,d,metal)
    b.box('base',n,x,h,w+.32,.48,d+.39,0xbdc0bc)
    for(let i=0;i<4;i++)b.box('base',n-2.9+1.95*i,x-w/2,h-2.77,.23,2.56,1.48,0x515b60)
    b.box('base',n,x-1,h+.69,w*.61,.93,d*.32,0x95a1a1)
  }
  b.place(narrow,'base',436.1,37.33,20.55,5.89,33.46,5.91,0x94a0a2)
  b.place(narrow,'base',436.1,37.33,37.32,5.41,.17,5.45,iron)
  for(const y of [15.87,20.36,27.65,32.26,36.04])
    b.place(narrow,'base',436.1,37.33,y,6.02,.37,6.04,0x6f7b7f)
  // Abandoned mooring cells north of the site. The access trestle
  // follows the older bulkhead, perpendicular to the narrow catwalk.
  for(const [u,n,w] of [[-65,460.36,8.97],[-60.91,561.17,13.76],[-52.47,616.09,12.61]]){
    b.place(narrow,'base',n,u,.71,w,5.32,w,0x62574a)
    b.place(narrow,'base',n,u,3.31,w+.29,.49,w+.29,concrete)
    for(const side of [-1,1])b.box('base',n+side*w*.28,u,3.92,.75,.9,.83,iron)
  }
  const connection=(a:number,d:number,x:number,z:number,w:number)=>{
    const p=b.coord(a,x,3.56),q=b.coord(d,z,3.56)
    b.rod('base',p,q,.42,iron,w)
    for(let j=1;j<7;j++){
      const t=j/7
      b.box('base',a*(1-t)+d*t,x*(1-t)+z*t,1.28,.43,4.91,.46,iron)
    }
  }
  connection(460.37,561.17,-65,-60.91,.96)
  connection(561.17,616.09,-60.91,-52.47,1.45)
  connection(574.43,570,-58.9,20.3,2.17)
  b.box('base',574,-57.31,5.02,9.77,2.81,15.25,0x7b4134)
  b.box('base',574,-57.31,6.51,9.87,.28,15.31,0x9c594c)
}
