// Local survey grid along Centre Street. The J/Z track bed is lower,
// though its two paid mezzanines are close to the IRT overpass height.
import {roomFrame} from './hub-plan.ts'

export const services={'640':'4',M21:'J'} as const
export const upper=5.354,lower=-5.164,municipal=5.017,bmt=-2.153
export const nassauU=35.527,nassauV=54.27
export const irt=(h=0)=>roomFrame(0,0,h,-.016)
export const nassau=(h=bmt)=>roomFrame(nassauU,nassauV,h)
export const transit=(id:string)=>id==='640'?irt():nassau()

export const westRoom=15.384,eastRoom=20.262,rampV=-1.889
export const jSouth:[number,number][]=[[-66.712,-1],[-36.519,1]]
export const jNorth:[number,number][]=[[34.171,-1],[61.601,1]]
export const irtOver:[number,number][]=[[32.129,-1],[10.213,1],[-42.614,-1],[-62.132,1]]
export const reade=65.271
