import type {Crossing} from './paid-station.ts'
import {mixed,track} from './mixed-station.ts'
import {localSites,type BroadwayStop} from './broadway-local-sites.ts'
import {cathedral,columbia,morningside} from './broadway-local-north.ts'
import {platform,number,line103,mezz} from './broadway-local-plan.ts'
import {walking} from './broadway-local-control.ts'
import {west79,west86,west103} from './broadway-local-halls.ts'
import {sidewalks} from './broadway-local-street.ts'
import {valley} from './broadway-local-valley.ts'
import {heights,heightsAccess} from './broadway-local-heights.ts'

// These local stations have no extra railway or quick transfer. The
// same station walker carries the rider all the way out to the curb.
function stop(id:BroadwayStop):Crossing{
  const site=localSites[id],street=site.street
  const line=id==='119'?line103:track(site,id,'1')
  const ground={...id==='119'?mezz:line.grid,h:street}
  const upper=id==='113'||id==='114'||id==='115'
  return {
    tracks:{[id]:line},...mixed(site,[]),walking,access:upper?heightsAccess:id==='117'||id==='118'?morningside:platform,
    parts:[
      {name:number[id]+' Street │ fare control',make(state,b){
        if(upper)heights(state,b,line.grid,street,id)
        else if(id==='117')columbia(state,b,line.grid,street)
        else if(id==='118')cathedral(state,b,line.grid,street)
        else if(id==='119')west103(state,b,street)
        else if(id==='121')west86(state,b,line.grid,street)
        else west79(state,b,line.grid,street)
      }},
      {name:number[id]+' Street │ Broadway',make:(state,b)=>sidewalks(state,b,ground,id),
        show:p=>p.h>street-6.331}
    ]
  }
}

export const broadwayLocal=[stop('113'),stop('114'),stop('115'),valley,stop('117'),stop('118'),stop('119'),stop('121'),stop('122')]
