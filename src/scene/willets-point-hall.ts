import type {Batch} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {blade,box,run} from './hub-room.ts'
import {cuts} from './paid-wells.ts'
import {wayfinding} from './union-stairs.ts'
import {gateArrow} from './union-signs.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {centralControl,gates} from './willets-point-fares.ts'
import {brace,column,flight,floor,guard,slab,tubes} from './willets-point-steel.ts'
import {track,mezz,hall,outer,landing,rampFoot,rampHead,rampEnd,rampX,rampWidth,
  bay,flank,porch,entry,streetStair,paint,green,steel,worn,citi,west,park,
  walkCenter,slotWidth} from './willets-point-plan.ts'

const cross=5.11
const inner=6.103

// At each end of the mezzanine a transverse passage connects two
// opposing island stair pairs. These are open-air steel galleries.
function eastWest(state:Layout,b:Batch,k:number){
  const a=landing-cross,z=landing+cross
  floor(state,b,mezz,k*flank,k*a,inner,outer)
  floor(state,b,mezz,k*a,k*z,-.72,outer)
  state.rooms.push(box(mezz,k*(flank-.66),k*(z-.3),inner,outer))
  state.rooms.push(box(mezz,k*(a-.264),k*(z+.263),-.09,4.363))
  run(state,b,mezz,()=>{
    const rail=(u:number,v:number,x:number)=>guard(b,Math.min(k*u,k*v),Math.max(k*u,k*v),x,0,0,true,green)
    rail(flank,a,inner);rail(a,z,-.72)
    if(k<0){
      rail(flank,14.9,outer)
      rail(18.96,z,outer)
    }else rail(flank,z,outer)
    // Local and express control. The eastern and western lanes are
    // independent of the two banks on the Manhattan ramp approaches.
    gates(state,b,mezz,k*14.49,9.93,k<0?6:7,6.507,k,'Local & Express')
    for(const x of [inner+.362,outer-.392]){
      const center=k*(flank+z)/2
      b.box('column',center,x,3.21,.238,.326,z-flank,green)
      tubes(b,Math.min(k*z,k*flank),Math.max(k*z,k*flank),x+(x>11?-.324:.324),3.12)
    }
    for(const u of [flank+.145,17.911,24.687,29.03,z-.152]){
      if(u<29.2){
        b.box('column',k*u,(inner+outer)/2,3.39,outer-inner,.214,.164,paint)
      }
      for(const x of [inner+.159,outer-.156]){
        if(x<9&&u>29||k<0&&x>11&&u===17.911)continue
        column(b,k*u,x,0,3.131)
        brace(b,k*u,x,3.189,x>11?-.704:.704)
        state.blocks.push(box(mezz,k*u-.172,k*u+.172,x-.169,x+.169))
      }
    }
    const d=k*landing
    for(const u of [-4.867,-2.286,2.286,4.867]){
      b.box('column',d+u,7.1,3.216,15.79,.229,.151,green)
      for(const x of [1.96,5.792,9.624,13.456])
        b.box('lamp',d+u,x,3.061,2.223,.052,.122,0xfffbe9)
    }
    for(let i=0;i<4;i++){
      const p=d+k*(i-1.5)*2.286
      b.box('base',p,1.96,3.54,5.267,.182,2.274,0x898275)
    }
  })
  run(state,b,hall,()=>{
    const half=(k>0?20:19)*.3048/4
    guard(b,-.72,1.93-half,-k*a,0,0,true,paint)
    guard(b,1.93+half,inner,-k*a,0,0,true,paint)
    guard(b,-.72,1.93-half,-k*z,0,0,true,paint)
    guard(b,1.93+half,outer,-k*z,0,0,true,paint)
    for(const u of [1,-1]){
      // The passage straddles the opposing stair pair, leaving a
      // central trough completely clear under the cross-girders.
      const lane=-k*landing+u*2.17
      blade(b,4.808,lane,3.257,3.076,wayfinding(b,'Exit '+citi),wayfinding(b,'Local & Express','7'))
    }
  })
}

function ramp(state:Layout,b:Batch,k:number){
  const x=rampX(k),width=rampWidth(k),l=-outer-width
  const dir=(a:number,z:number):[number,number]=>k>0?[a,z]:[-z,-a]
  floor(state,b,mezz,...dir(flank,rampFoot),l,-outer)
  state.rooms.push(box(mezz,...dir(flank-.661,rampFoot+.21),l,-outer))
  const low=k<0?0:mezz.h
  flight(state,b,track,...dir(rampFoot,rampHead),x,width,low,-k*mezz.h,2,false,0x928c80)
  floor(state,b,track,...dir(rampHead,rampEnd),l,-outer)
  state.rooms.push(box(track,...dir(rampHead-.211,rampEnd),l,-outer+.861))

  run(state,b,mezz,()=>{
    gates(state,b,mezz,k*11.974,x,k>0?7:6,width-.252,k,west)
    guard(b,...dir(flank,rampFoot),l,0,0,false,paint)
  })
  run(state,b,track,()=>{
    guard(b,...dir(rampHead,rampEnd),l,0,0,true,paint)
    const len=rampHead-rampFoot,slope=-k*mezz.h
    const [a,z]=dir(rampFoot,rampHead)
    slab(b,a,z,l-.166,-outer,low+3.66,.137,0x9d9e96,slope,'column')
    for(const edge of [l+.093,-outer-.093]){
      slab(b,a,z,edge-.105,edge+.105,low+3.527,.32,paint,slope,'column')
      for(let i=0;i<=8;i++){
        const h=low+slope*i/8,d=a+len*i/8
        column(b,d,edge,h,3.277)
        brace(b,d,edge,h+3.345,edge<x?.667:-.667)
        if(edge>x||i===8)continue
        b.box('column',d,x,h+3.289,width,.203,.156,paint)
        b.box('lamp',d+.091,x,h+3.123,2.352,.044,.091,0xfff6e4)
      }
    }
    // Flat caps above the two landings, with a strong outer fascia
    // continuous with the edge girder on the sloping section.
    slab(b,...dir(flank,rampFoot),l-.166,-outer,mezz.h+3.66,.137,0x9d9e96)
    slab(b,...dir(rampHead,rampEnd),l-.166,-outer,3.66,.137,0x9d9e96)
    for(const edge of [l+.101,-outer-.125])column(b,k*(rampEnd-.143),edge,0,3.516)
    const toExit=wayfinding(b,'Exit '+citi,'','',true)
    const toTrain=wayfinding(b,west,'7')
    blade(b,k*(rampHead+.47),x,3.487,3.483,k>0?toTrain:toExit,k>0?toExit:toTrain)
  })
  run(state,b,{...hall,h:0},()=>guard(b,l,-outer,-k*rampEnd,0,0,true,paint))
}

function office(state:Layout,b:Batch){
  // Back-of-house enclosure in the northwest quadrant of the bridge.
  const d=6.706,x=-4.647
  state.blocks.push(box(mezz,d-3.107,d+3.107,x-8.165,x+8.165))
  b.box('column',d,x,1.623,6.117,3.246,16.36,0x817a69,Math.PI/2)
  for(const s of [-1,1]){
    const u=x+s*8.153
    b.sweep(exteriorSkin(b,'siding'),d-3.108,d+3.108,[[u,.081],[u,3.15]],0xbeb39a,1.524)
    b.box('column',d,u,.134,.078,.268,6.21,green)
    b.box('column',d,u,3.135,.117,.197,6.21,paint)
  }
  for(const u of [-10.476,-4.22,1.223]){
    b.box('column',d-3.132,u,1.113,1.056,2.226,.085,paint)
    b.box('paint',d-3.183,u,1.128,.976,2.147,.028,worn)
    for(let j=0;j<9;j++)b.box('column',d-3.206,u,.23+j*.044,.793,.021,.031,green)
    b.box('steel',d-3.242,u+.391,.996,.049,.178,.085,steel)
  }
}

export function gallery(state:Layout,b:Batch){
  cuts(state,mezz.h)
  floor(state,b,mezz,-flank,flank,-porch,outer)
  for(const k of [-1,1]){
    eastWest(state,b,k)
    ramp(state,b,k)
  }
  run(state,b,hall,()=>{
    centralControl(state,b)
    for(const k of [-1,1]){
      guard(b,-porch,-outer-rampWidth(k),-k*flank,0,0,true,green)
      guard(b,-outer,k<0? -14.733:inner,-k*flank,0,0,true,green)
      if(k<0)guard(b,-11.801,inner,-k*flank,0,0,true,green)
    }
    for(const x of [-flank+.186,-3.52,3.782,flank-.186]){
      b.box('column',(-porch+outer)/2,x,3.318,.173,.308,porch+outer,green)
      tubes(b,-porch,outer,x+(x<0?.341:-.341),3.106)
    }
    for(const d of [-porch+.252,-15.648,-10.231,-5.816,-1.358,3.21,7.75,12.148]){
      b.box('column',d,0,3.514,flank*2,.204,.157,paint)
    }
    slab(b,-porch,-outer,-flank,flank,3.751,.179,0x978b7e)
    for(const x of [-flank+.19,flank-.19]){
      column(b,-porch+.118,x,0,3.399)
      guard(b,-porch,-porch+.087,x)
    }
    for(const d of [-12.807,3.985]){
      blade(b,d,entry,3.221,3.386,wayfinding(b,'Exit '+park),wayfinding(b,'Exit '+citi))
    }
    for(const k of [-1,1]){
      const end=k<0?-flank:flank
      b.rod('paint',b.coord(-porch,end,1.117),
        b.coord(-porch,entry+k*streetStair/2,1.117),.045,paint)
    }
  })
  run(state,b,mezz,()=>{
    office(state,b)
    guard(b,-flank,-walkCenter-slotWidth/2,outer,0,0,true,paint)
    guard(b,-walkCenter+slotWidth/2,flank,outer,0,0,true,paint)
    for(const k of [-1,1]){
      const enter=wayfinding(b,west,'7')
      const exit=gateArrow(b,citi,-k,false)
      blade(b,k*7.96,-17.823,3.187,3.09,k>0?enter:exit,k>0?exit:enter)
    }
  })
  return [
    {axis:hall,a:-18.76,z:outer-.494,lanes:[-.88,1.794],spacing:11.8},
    {axis:mezz,a:-landing,z:landing,lanes:[7.01,8.998],spacing:12.7}
  ]
}

// The three roads remain independent over the mezzanine. Outside it,
// riveted steel frames and transverse members carry all three platforms.
export function viaduct(state:Layout,b:Batch){
  run(state,b,track,()=>{
    const bearers=[-14.94,14.94,-8.837,8.837,-2.109,5.758]
    for(const x of bearers){
      b.box('column',0,x,-2.594,.196,.231,43*bay,green)
      b.box('paint',0,x,-2.714,.36,.041,43*bay,paint)
    }
    for(let i=-21;i<=21;i++){
      const d=i*bay
      for(const x of bearers){
        const h=-2.72
        b.box('column',d,x,-1.855,.257,1.632,.162,green)
        b.box('paint',d,x,h,.381,.094,.266,paint)
      }
      if(Math.abs(i)<10||i%2)continue
      const h=-2.431
      b.box('column',d,0,h,outer*2,.69,.383,green)
      for(const s of [-1,1]){
        b.box('steel',d,0,h+s*.319,outer*2,.071,.612,paint)
        for(const x of [14.01,4.916]){
          column(b,d,s*x,-9.597,6.793,false,.509)
          brace(b,d,s*x,-2.579,-s*1.417)
        }
      }
    }
    const u=flank-.013
    for(const d of [-u,u]){
      for(const x of [-21.967,4.823,14.374])column(b,d,x,-9.597,4.372,false,.445)
      b.box('column',d,-3.221,-5.386,37.321,.567,.438,green)
    }
    for(const x of [-outer,outer]){
      for(const a of [-38.605,27.643]){
        b.box('paint',a+5.504,x,-5.312,.297,.426,11.008,green)
        column(b,a,x,-9.597,4.319,false,.395)
      }
    }
  })
}
