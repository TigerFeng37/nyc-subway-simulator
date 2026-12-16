import {broadway96Site} from '../nyc-broadway-96.ts'
import type {Crossing} from './paid-station.ts'
import type {Batch} from './geometry.ts'
import {type Layout,mapped} from './hub-plan.ts'
import {box,corners,run,skin} from './hub-room.ts'
import {mixed} from './mixed-station.ts'
import {cuts} from './paid-wells.ts'
import {houseEdge,irt,mezz,middle,pass,platformAccess,plaza,street} from './broadway-96-plan.ts'
import {sidePlatforms} from './broadway-96-tile.ts'
import {gates} from './broadway-96-control.ts'
import {south,underpass} from './broadway-96-halls.ts'
import {lifts} from './broadway-96-lifts.ts'
import {vaulting,shimmer} from './broadway-96-vault.ts'
import {entries} from './broadway-96-entry.ts'
import {median} from './broadway-96-median.ts'

function headhouse(state:Layout,b:Batch){
  entries(state,b)
  const {holes}=cuts(state,street)
  const openings=holes.map(o=>{
    const t=mapped(o.axis,o,plaza)
    return box(plaza,Math.max(t.a,middle-houseEdge),Math.min(t.z,middle+houseEdge),t.l,t.r)
  })
  const shell=box(plaza,middle-9.914,middle+9.914,-7.376,7.376)
  skin(state,b,corners(shell),street,openings,false,1.127)
  state.rooms.push(box(plaza,middle-9.771,middle+9.771,-7.081,7.081))
  for(const k of [-1,1]){
    const vestibule=box(plaza,middle+k*9.914,middle+k*15.009,-4.31,4.31)
    state.rooms.push(box(plaza,middle+k*9.013,middle+k*15.009,-4.204,4.204))
    skin(state,b,corners(vestibule),street,[],false,1.127)
    gates(state,b,plaza,middle+k*4.845,k,(k>0?'96':'95')+' Street & Broadway')
    state.blocks.push(box(plaza,middle+k*4.142,middle+k*9.982,4.187,4.936))
    state.blocks.push(box(plaza,middle+k*4.142,middle+k*9.982,-4.187,-4.936))
  }
  run(state,b,plaza,()=>{
    for(const k of [-1,1])
      b.box('stone',middle+k*9.74,0,-.12,14.82,.231,.316,0x757571)
  })
}

export const broadway96:Crossing={
  tracks:{'120':irt},
  ...mixed(broadway96Site,[]),
  access(ctx,line){
    platformAccess(ctx,line)
    if(ctx.deck.uptown)sidePlatforms(ctx)
  },
  parts:[
    {name:'Broadway │ EL145 and EL146',make:lifts},
    {name:'Broadway │ North underpass',make:underpass,show:p=>p.h<pass.h+8.01},
    {name:'94 Street │ South crossover',make:south},
    {name:'Broadway │ Median headhouse',make:headhouse,show:p=>p.h>mezz.h-4.98},
    {name:'Broadway │ 95 St and 96 St approaches',make:median,show:p=>p.h>mezz.h-2},
    {name:'Broadway │ Bloemendaal',make:vaulting,update:shimmer,show:p=>p.h>mezz.h-2.49}
  ]
}
