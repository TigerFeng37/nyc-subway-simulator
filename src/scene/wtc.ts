import {avenue,street} from './hub-plan.ts'
import type {District} from './downtown.ts'
import {approaches} from './atlas-stacked.ts'
import {wtcAccess,cortlandtWall,wtcClear} from './wtc-access.ts'
import {northTransfer} from './wtc-north.ts'
import {wtcSouth,wtcTransfer} from './wtc-south.ts'
import {onIRT} from './oculus-plan.ts'
import {greenwichAccess} from './oculus-irt.ts'
import {transit,wtcServices,mezz,broadway,parkV} from './wtc-plan.ts'

export const wtc:District={
  name:'World Trade Center',
  services:wtcServices,
  axis:transit,
  curved:['138'],
  access:wtcAccess,
  wall:cortlandtWall,
  keepClear:wtcClear,
  openEnd:(ctx,offset)=>ctx.id==='E01'&&offset<0,
  layers:[
    {label:'Park Place paid mezzanine',build:northTransfer,visible:p=>p.v> -68},
    {label:'Cortlandt transfer',build:wtcSouth,visible:p=>p.v< -21},
    {label:'Greenwich Street platforms',build:greenwichAccess,visible:onIRT,motor:true}
  ],
  transfer:wtcTransfer,
  rails(line){
    approaches(line.ctx[0],line.id==='E01'?'end':undefined)
  },
  aisles:(_,parts)=>[
    {b:parts[0],axis:avenue(mezz),a:2.635,z:108.753,lanes:[-3.265,1.785,10.09],spacing:14.996},
    {b:parts[0],axis:avenue(mezz),a:116.044,z:305.307,lanes:[-11.37,-3.275],spacing:21.901},
    {b:parts[0],axis:street(broadway),a:58.641,z:106.387,lanes:[-parkV-2.17,-parkV+2.17],spacing:11.661},
    {b:parts[1],axis:avenue(0),a:-122.448,z:-86.22,lanes:[4.257,6.541],spacing:12.792},
    {b:parts[1],axis:avenue(0),a:-177.581,z:-141.611,lanes:[2.178,3.82],spacing:10.591}
  ]
}
