// Survey anchors for an interchange with both an outdoor and an indoor
// platform. u and v are metres east and north of a single GTFS point.
// Angles follow the northbound chainage in each station drawing.
import type {Course} from './course.ts'
import {smoothstep} from './lines.ts'

type Mark={u:number;v:number;h:number;angle:number}
type Bounds=[number,number,number,number]
export type District={
  site:string;x:number;z:number;street:number;tracks:Record<string,Mark>
  bounds:Bounds;reserve?:Bounds[];voids?:Bounds[];radius?:number
}
export const court:District={
  site:'606',x:3773.516,z:-1338.515,street:4.5,
  tracks:{
    '719':{u:1.54,v:6.58,h:13.897,angle:.244813},
    G22:{u:114.815,v:-56,h:-2.666,angle:1.085213},
    F09:{u:-41.08,v:86.46,h:-2.066,angle:1.821303}
  },
  bounds:[-56,131,-137,94],reserve:[[-41,12,-104,-64]],
  voids:[[-2.445,-89.886,7.813,4.871],[74.577,10.19,4.99,4.99]]
}

export const jackson:District={
  site:'616',x:8317.492,z:-1319.031,street:20.5,
  tracks:{
    '710':{u:-.907,v:.04,h:29.697,angle:1.43322},
    G14:{u:4.314,v:-22.4,h:12.834,angle:2.08273}
  },
  bounds:[-117,106,-94,51],reserve:[[-110,-72,-24,11],[6,65,-33,.5]],
  voids:[[18.15,-12.75,8.934,5.943],[-88.1,2.646,7.996,4.048]]
}

export const bronx:District={
  site:'604',x:5412.704,z:-10359.291,street:9.4,
  tracks:{
    '414':{u:0,v:0,h:19.197,angle:.419833},
    D11:{u:22.91,v:-29.88,h:2.074,angle:1.9581}
  },
  bounds:[-39,72,-66,34],reserve:[[6,20,-12,11]],
  voids:[[13.146,1.194,4.697,5.717]]
}

export const parkSlope:District={
  site:'608',x:18.642,z:7201.987,street:11.596,
  tracks:{
    F23:{u:0,v:0,h:19.934,angle:-1.003823},
    R33:{u:124.586,v:63.947,h:2.534,angle:.56397}
  },
  bounds:[-16,108,-68,11],
  reserve:[[-5,41,-37,9],[39,56,-29,-6],[75,118,-65,-31]],
  voids:[[59.347,-13.12,5.46,6.103],[82.428,-27.761,5.514,6.032]]
}

const sites=[court,jackson,bronx,parkSlope]
type Fit={x:number;z:number;d:number;site:District}
const cache=new WeakMap<Course,Fit[]>()
export function district(id?:string){
  return id?sites.find(q=>id in q.tracks):undefined
}

export function districtOrigins(c:Course){
  const known=cache.get(c)
  if(known)return known
  const list:Fit[]=[]
  for(const st of c.scenery){
    const id=st.nyc?.id
    const site=district(id)
    if(!id||!site||list.some(o=>o.site===site))continue
    const {u,v}=site.tracks[id],rails=st.nyc!.decks!.rails
    const q=c.place(st.d-(id==='414'?4.5:0),(rails[0]+rails.at(-1)!)/2)
    list.push({site,d:st.d,x:q.x-u-site.x,z:q.z+v-site.z})
  }
  cache.set(c,list)
  return list
}

// Use one transform for the curb, the outside stairs, the building
// parcels and the visible ground, regardless of the originating line.
export function districtWeight(site:District,x:number,z:number){
  const [a,b,l,r]=site.bounds,u=x-site.x,v=site.z-z
  return 1-smoothstep(0,site.radius??76,Math.max(a-u,u-b,l-v,v-r))
}
export function districtAt(list:Fit[],x:number,z:number){
  for(const place of list)if(districtWeight(place.site,x,z)>0)return place
}
export function districtClear(list:Fit[],x:number,z:number){
  for(const {site:q} of list){
    const u=x-q.x,v=q.z-z
    if(q.reserve?.some(([l,r,a,b])=>l<u&&u<r&&a<v&&v<b))return true
  }
  return false
}
