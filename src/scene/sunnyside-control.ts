import {type Batch} from './geometry.ts'
import {type Axis,type Layout} from './hub-plan.ts'
import {box,run,blade} from './hub-room.ts'
import {pickets} from './verdi-gates.ts'
import {gates} from './willets-point-fares.ts'
import {cage} from './bergen-control.ts'
import {vending} from './queens-fares.ts'
import {booth} from './atlas-stack-gates.ts'
import {wayfinding} from './union-stairs.ts'
import {type Sunnyside,type House,cross,hall,gate,limits,green,steel} from './sunnyside-plan.ts'

const span=5.92
export function fareBanks(state:Layout,b:Batch,site:Sunnyside,h:House){
  const {a,z}=limits(site,h)
  const width=1.049*h.lanes
  const title=h.title+' & Queens Blvd'
  function panel(axis:Axis,d:number,l:number,r:number){
    state.blocks.push(box(axis,d-.074,d+.074,l,r))
    pickets(b,d,l,r,0,2.739)
    b.box('column',d,(l+r)/2,2.57,r-l,.155,.124,green)
  }
  function sideGates(k:number){
    const d=k*4.563,x=-h.mid
    gates(state,b,cross,d,x,h.lanes,width,k,k<0?'Manhattan':'Flushing',title,true,2.841)
    panel(cross,d,x-gate,x-width/2)
    panel(cross,d,x+width/2,x+gate)
    run(state,b,hall,()=>{
      for(const s of [-1,1]){
        panel(hall,h.mid+gate*s,Math.min(d,k*span),Math.max(d,k*span))
      }
    })
  }
  run(state,b,cross,()=>{
    for(const k of [-1,1]){
      const d=k*span
      panel(cross,d,-z+3.446,-h.mid-gate)
      panel(cross,d,-h.mid+gate,-a-3.446)
      if(h.separate)sideGates(k)
    }
  })
  if(h.separate){
    run(state,b,hall,()=>{
      booth({...state.main.ctx[0],b},h.mid-3.069,0,1,0,'Station Agent')
      state.blocks.push(box(hall,h.mid-4.146,h.mid-1.976,-.912,.912))
    })
    vending(state,b,cross,0,-h.mid-4.429,1,site.id==='715'?3:2)
  }else{
    run(state,b,hall,()=>{
      for(const k of h.ends){
        const d=h.mid+k*gate
        if(h.lanes){
          gates(state,b,hall,d,0,h.lanes,width,-k,'All trains',title,true,2.899)
          panel(hall,d,-span,-width/2)
          panel(hall,d,width/2,span)
        }else{
          // The auxiliary Rawson exit has paired full-height rotors.
          run(state,b,cross,()=>{
            for(const s of [-1,1]){
              cage(b,s*1.786,-d,-k,false)
              state.blocks.push(box(hall,d-.721,d+.721,s*1.062,s*2.51))
            }
          })
          panel(hall,d,-span,-2.499)
          panel(hall,d,2.499,span)
          blade(b,d,0,2.836,2.062,wayfinding(b,'All trains','7'),wayfinding(b,'Exit '+title))
          for(const s of [-1,1]){
            b.box('steel',d,s*.916,.658,.112,1.298,.487,steel)
            b.box('paint',d,s*.913,1.176,.162,.211,.588,green)
          }
        }
      }
      if(!h.full)return
      const u=h.mid-gate-1.417
      booth({...state.main.ctx[0],b},u,-3.87,1,0,'Station Agent')
      state.blocks.push(box(hall,u-1.017,u+1.017,-4.741,-3.052))
    })
    if(h.full)for(const k of [-1,1])
      vending(state,b,hall,h.mid+k*(gate+3.123),4.831,-1,2)
  }
}
