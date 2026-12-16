import type {Crossing} from './paid-station.ts'
import {track} from './main-street-plan.ts'
import {mainStreetPlatform} from './main-street-platform.ts'
import {westernHall} from './main-street-halls.ts'
import {easternHall} from './main-street-east.ts'
import {lippmannPlaza} from './main-street-plaza.ts'

export const flushingMain:Crossing={
  tracks:{'701':{service:'7',grid:track}},
  access:mainStreetPlatform,
  parts:[
    {name:'Main Street • mezzanine',make:westernHall,show:p=>p.v<94},
    {name:'Main Street • eastern concourse',make:easternHall},
    {name:'Lippmann Plaza • Roosevelt Avenue',make:lippmannPlaza}
  ]
}
