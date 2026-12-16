// d increases toward Flushing. The subway and the diagonal 49 Avenue
// bridge each keep their own rectangular stair grid.
import {roomFrame} from './hub-plan.ts'
import {stairRun} from './atlas-stack-stairs.ts'

export const huntersTrack=roomFrame(0,0,0)
export const huntersMezz=roomFrame(0,0,4.052)
export const curb=7.303
export const skew=Math.atan2(.525,.851)
export const avenue49=roomFrame(-5.11,67.16,huntersMezz.h,skew)
export const sidewalk={...avenue49,h:curb}
export const barrier=roomFrame(avenue49.u,avenue49.v,huntersMezz.h,skew+Math.PI/2)
export const hallHeight=2.777
export const steel=0x555851,black=0x20211f,green=0x386d60,teal=0x447c72,white=0xf4f1e5
export const platformSteps=[[29.714,1],[47.414,-1]]
export const stairX=5.986,stairWidth=1.922
export const west=-45.617,east=15.322,fareLine=4.614
export const streetRun=stairRun(curb-huntersMezz.h)
export const streetSteps=[
  {center:-38.766,k:-1,x:.416,title:'Exit 21 St'},
  {center:-.891,k:-1,x:0,title:'Exit 49 Av'},
  {center:8.155,k:1,x:0,title:'Exit 49 Av & LIRR'}
]
