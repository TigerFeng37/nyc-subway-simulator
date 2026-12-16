// Each of these deep IND island stations has independent fare control.
// The positive platform direction is always toward the East River.
import type {Crossing} from './paid-station.ts'
import {avenue} from './hub-plan.ts'
import {highAccess,highGallery,highEnd} from './dumbo-high.ts'
import {yorkAccess,yorkRamp,yorkTower} from './dumbo-york.ts'

export const highStreet:Crossing={
  tracks:{A40:{service:'A',grid:avenue(0)}},
  access:highAccess,
  parts:[
    {name:'High Street lower mezzanine',make:highGallery},
    {name:'Cadman Plaza West',make:(state,b)=>highEnd(state,b,true),show:p=>p.v>27||p.h>4},
    {name:'Adams Street and Red Cross Place',make:(state,b)=>highEnd(state,b,false),show:p=>p.v<-27||p.h>4}
  ]
}

export const yorkStreet:Crossing={
  tracks:{F18:{service:'F',grid:avenue(0)}},
  access:yorkAccess,
  parts:[
    {name:'York Street pedestrian tunnel',make:yorkRamp,show:p=>p.v>5||p.h>0},
    {name:'Rutgers Street ventilation tower',make:yorkTower,show:p=>p.h>4}
  ]
}
