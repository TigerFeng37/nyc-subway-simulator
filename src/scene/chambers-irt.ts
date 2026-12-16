// The Chambers Street IRT control has two paid halves. The center
// half of the mezzanine, with the Hudson Street elevator, is outside
// the fare line. The two halves communicate via either platform.
import type {Crossing} from './paid-station.ts'
import {avenue} from './hub-plan.ts'
import {daylightRamp} from './hub-light.ts'
import {chambersAccess} from './chambers-irt-platform.ts'
import {chambersHall} from './chambers-irt-hall.ts'
import {chambersLifts} from './chambers-irt-lifts.ts'
import {chamberExits} from './chambers-irt-exits.ts'
import {pavement} from './chambers-irt-plan.ts'
import {chambersStreet} from './chambers-irt-street.ts'
import {clockUpdate} from './hub-clock.ts'

export const chambersIRT:Crossing={
  tracks:{'137':{service:'1',grid:avenue(0),curved:true}},
  access:chambersAccess,
  daylight:p=>daylightRamp(p.h,pavement-1.34,pavement-.079),
  parts:[
    {name:'West Broadway mezzanine',make:chambersHall},
    {name:'Chambers elevators',make:chambersLifts},
    {name:'Chambers Street entrances',make:chamberExits},
    {name:'Bogardus Plaza',make:chambersStreet,update:clockUpdate,show:p=>p.h>3.817}
  ]
}
