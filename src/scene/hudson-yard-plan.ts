import {roomFrame,street} from './hub-plan.ts'

// In the station grid v points up Eleventh Avenue, u toward Hudson Boulevard.
// In the entrance galleries d points east and x points down Eleventh Avenue.
export const track=roomFrame(0,0,0)
export const lower=roomFrame(0,0,16*.3048)
export const across=street(lower.h),rise=81*.3048+8*.0254
export const upper=street(lower.h+rise),plaza=street(125*.3048)
export const landing=6.096,cap=4.128
export const width=25*.3048,half=585*.3048/2,repeat=15*.3048
export const foot=28.961
export const travel=Math.sqrt((172*.3048)**2-rise**2),depth=2.768
export const top=foot+travel+depth,head=102.27,lip=122.04
export const start=top+1.731,otherHead=110.009,otherLip=129.779
export const main=44.68,secondary=-44.68,lifts=62.809
export const south=50.942,north=-56.61
export const streetLift=roomFrame(95.441,-68.421,upper.h,Math.PI)
export const streetDepth=2.799,streetHalf=1.313
export const ramp=5.892,branch=4.286
export const light=0xf7fcff,steel=0xb0b2b2,shine=0xdbdddc,dark=0x33383c
export const entry='Hudson Blvd East & 34 St',second='Hudson Blvd East & 35 St'
export const entrances=[
  {x:secondary,r:4.708,exit:second,n:4,code:633},
  {x:main,r:4.708,exit:entry,n:4,code:621},
  {x:lifts,r:4.708,exit:entry,n:1,code:625}
]
export const platformStairs=[[-16,1],[-12,1],[-7,-1],[-3,1],[3,-1],[7,1],[12,-1],[16,-1]]
export const positionOf=(id:number)=>id===601?lifts-2.521:lifts+.446
