import {roomFrame} from './hub-plan.ts'

// Positive d points east along Roosevelt Ave. Positive x points to track 2.
export const track=roomFrame(0,0,0),mezz=roomFrame(0,0,4.134)
export const platform=4.014,outer=10.448,roof=2.912
export const front=87.5+2.15+.224,high=3.61+2.159
export const liftRise=(37+5/12)*.3048
export const plaza='Roosevelt Av & Lippmann Plaza'
export const main='Main St & Roosevelt Av'
export const ivory=0xd6cbb3,iron=0x363835
export const gates=95.072,first=102.63,last=115.712,returnWall=5.924
export const escalators=[
  {code:'ES455',x:-3.931,a:last,rise:41*.3048,down:false},
  {code:'ES456',x:-7.594,a:first,rise:43*.3048,down:true},
  {code:'ES457',x:7.594,a:first,rise:40*.3048,down:false}
]
export const width=2.466,stairs=3.68,stairWidth=3.244
export const lift=roomFrame(-8.893,98.337,0,Math.PI),depth=2.459,half=1.242
