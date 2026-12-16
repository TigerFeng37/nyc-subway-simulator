import type {Crossing} from './paid-station.ts'
import type {Layout} from './hub-plan.ts'
import {type Batch} from './geometry.ts'
import {box,run} from './hub-room.ts'
import {cuts} from './paid-wells.ts'
import {slab} from './willets-point-steel.ts'
import {concreteArches} from './sunnyside-arches.ts'
import {viaductHall} from './sunnyside-house.ts'
import {fareBanks} from './sunnyside-control.ts'
import {sunnysidePlatform} from './sunnyside-platform.ts'
import {curb,rail,hall,green,grey,stone,type Sunnyside,viaductSites} from './sunnyside-plan.ts'

// Paved precinct between the paired stair towers. The railings stop at
// each entrance and the walker remains inside the median pedestrian area.
function plaza(state:Layout,b:Batch,site:Sunnyside){
  const axis=curb(site)
  run(state,b,axis,()=>{
    for(const h of site.houses){
      const a=h.mid-h.span,z=h.mid+h.span
      const left=h.ends.includes(-1)?a-.452:a,right=h.ends.includes(1)?z+.452:z
      state.rooms.push(box(axis,left,right,-10.075,10.075))
      slab(b,a,z,-10.03,10.03,0,.248,grey)
      for(let i=0;i<12;i++){
        const d=a+i*(z-a)/12
        b.box('paint',d,0,0,20.087,.006,.018,0x484744)
      }
      for(let i=-6;i<=6;i++)b.box('paint',h.mid,i*1.526,0,.018,.007,z-a,0x554f43)
      for(const k of h.ends){
        const d=h.mid+k*h.span
        for(let j=-3;j<=3;j++){
          b.pole('column',d-k*.297,j*1.429,.487,.092,.977,green)
          b.pole('paint',d-k*.297,j*1.429,.865,.107,.086,stone)
          state.blocks.push(box(axis,d-k*.297-.081,d-k*.297+.081,j*1.429-.091,j*1.429+.091))
        }
      }
    }
  })
}

export const sunnysideStations=viaductSites.map((site):Crossing=>({
  tracks:{[site.id]:{service:'7',grid:rail}},
  access(ctx,line){sunnysidePlatform(ctx,line,site)},
  parts:[{name:site.title+' • Queens Boulevard viaduct',make(state,b){
    const {above}=cuts(state,hall.h)
    for(const h of site.houses){
      viaductHall(state,b,site,h,above)
      fareBanks(state,b,site,h)
    }
    concreteArches(state,b,site)
    plaza(state,b,site)
  }}]
}))
