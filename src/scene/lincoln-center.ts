import {avenue} from './hub-plan.ts'
import {type Crossing} from './paid-station.ts'
import {access,stage,theatre} from './lincoln-plan.ts'
import {controls} from './lincoln-controls.ts'
import {underpass} from './lincoln-crossunder.ts'

export const lincolnCenter:Crossing={
  tracks:{[stage]:{service:'1',grid:avenue(0)}},
  access,parts:[
    {name:'Broadway and the Lincoln Center concourse',make:controls},
    {name:'65 Street underpass',make:underpass}
  ]
}

export const fiftiethStreet:Crossing={
  tracks:{[theatre]:{service:'1',grid:avenue(0)}},
  access,parts:[{name:'Paramount Plaza and 50 Street',make:controls}]
}
