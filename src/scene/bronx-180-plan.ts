import {east180Site} from '../nyc-bronx-180.ts'
import {local,position,roomFrame} from './hub-plan.ts'
import {track} from './mixed-station.ts'

// Metres along the rail centreline, increasing toward the yard throat.
// The passage runs from the elevated platforms out to Morris Park Av.
export const irt=track(east180Site,'213','2')
export const hall=12.06,roof=2.975,step=.644
export const under={...irt.grid,h:hall}
const angle=east180Site.tracks['213'].angle
export const estate=roomFrame(0,0,hall,angle)
const clock=position(estate,-2.22,0)
export const passage=roomFrame(clock.u,clock.v,hall,angle+Math.PI/2)
export const court={...passage,h:hall-step}
export const rear={...estate,h:east180Site.street+.19}
const foot=local(under,clock)
export const crossing=foot.d,edge=9.98,west=edge-foot.x
export const iron=0x83974f,ivory=0xf7e8cf

export {climb} from './hub-short-flight.ts'
