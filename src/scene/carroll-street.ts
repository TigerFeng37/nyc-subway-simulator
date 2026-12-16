import type {Crossing} from './paid-station.ts'
import {avenue} from './hub-plan.ts'
import {bergenSigns} from './bergen-local.ts'
import {president,presidentMouth} from './carroll-president.ts'
import {secondPlace,placeMouth} from './carroll-place.ts'

export const carrollStreet:Crossing={
  tracks:{F21:{service:'F',grid:avenue(0)}},
  access(ctx,line){
    presidentMouth(ctx)
    placeMouth(ctx,line)
    bergenSigns(ctx)
  },
  parts:[
    {name:'President Street controls',make:president},
    {name:'Second Place crossover',make:secondPlace}
  ]
}
