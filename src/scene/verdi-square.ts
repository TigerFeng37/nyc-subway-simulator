// Two independently gated street crossovers on the same railway. Both
// are reachable without leaving the paid area or changing camera modes.
import {smoothstep} from '../lines.ts'
import {type Crossing} from './paid-station.ts'
import {avenue} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {access,floor} from './verdi-stairs.ts'
import {elevators} from './verdi-lifts.ts'
import {gates} from './verdi-gates.ts'
import {original} from './verdi-kiosk.ts'
import {pavilion} from './verdi-pavilion.ts'
import {square} from './verdi-plaza.ts'
import {kiosk,north,plaza} from './verdi-plan.ts'

export const verdi:Crossing={
  tracks:{'123':{service:'1',grid:avenue(0)}},
  access,
  parts:[
    {name:'1904 · Broadway and W 71 St',make(state,b){
      floor(state,b,kiosk)
      run(state,b,plaza,()=>{gates(state,b,kiosk);original(state,b)})
      return [{axis:plaza,a:-14.58,z:-4.67,lanes:[-1.076,1.076],spacing:8}]
    },show:p=>p.v<18||p.h>1.228},
    {name:'Verdi Square · W 72 and 73 St',make(state,b){
      floor(state,b,north)
      run(state,b,plaza,()=>{gates(state,b,north);pavilion(state,b)})
      return [{axis:plaza,a:37.14,z:54.348,lanes:[-1.042,1.042],spacing:9}]
    },show:p=>p.v>3||p.h>1.228},
    {name:'Verdi Square · Hydraulic elevators',make:elevators},
    {name:'Broadway · Verdi Square and W 72 St',make:square,show:p=>p.h>1.23}
  ],
  daylight(p){
    const sky=smoothstep(.3,2.16,p.h)
    return {outside:smoothstep(1.43,4.17,p.h)*(p.v>10?.724:.419),sky}
  }
}
