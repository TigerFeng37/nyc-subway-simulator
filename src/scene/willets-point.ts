import type {Crossing} from './paid-station.ts'
import {track} from './willets-point-plan.ts'
import {willetsAccess} from './willets-point-platform.ts'
import {gallery,viaduct} from './willets-point-hall.ts'
import {fanPlaza} from './willets-point-plaza.ts'
import {passerelle} from './willets-point-bridge.ts'
import {remnants} from './willets-point-remnants.ts'

export const willetsPoint:Crossing={
  tracks:{'702':{service:'7',grid:track}},
  access:willetsAccess,
  parts:[
    {name:'Roosevelt Avenue • riveted viaduct',make:viaduct},
    {name:'Willets Point Blvd • original platform & tower',make:remnants},
    {name:'Willets Point • mezzanine & ramps',make:gallery},
    {name:'Citi Field • fan plaza',make:fanPlaza},
    {name:'Passerelle • US Open & LIRR',make:passerelle}
  ]
}
