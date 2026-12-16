// Avenue H station. The two platform ramps emerge directly onto
// opposite sides of the embankment. The older stairs meet underneath.
import type {Course,Platform} from '../course.ts'
import {section} from '../union.ts'
import {hRise} from '../nyc-avenue-h.ts'
import type {Lookout} from './nyc-lookouts.ts'
import type {Crossing} from './paid-station.ts'
import {wells} from './paid-wells.ts'
import {westH} from './brighton-h-west.ts'
import {cottageH} from './brighton-h-porch.ts'
import {avenueHgrounds} from './brighton-avenue-h-ground.ts'
import {avenueHgate,avenueHrooms,upper} from './brighton-avenue-h-plan.ts'

export const avenueH:Crossing={
  tracks:{D32:{service:'Q',grid:upper}},
  access(ctx,line){
    const man=ctx.deck.uptown
    const q=wells(ctx,line,0,2.391,man?'Manhattan':'Coney Island','Q',undefined,'Exit Avenue H')
    q.stairs(46.224,-1,2.087,man?.31:-.31)
  },
  parts:[
    {name:'Avenue H entrances and underpass',make:avenueHrooms},
    {name:'Manhattan Beach Junction and Avenue H',make:avenueHgrounds},
    {name:'Avenue H landmark',make:cottageH},
    {name:'Avenue H western entrance and ramps',make:westH}
  ],
  walking:{step:avenueHgate}
}

export function avenueHLookouts(c:Course,st:Platform):Lookout[]{
  const {a,z,decks,rails}=section(st),deck=decks.find(d=>!d.opposite)
  if(!deck)return []
  const k=-c.dir,mid=(rails[0]+rails.at(-1)!)/2
  function view(name:string,d:number,x:number,q:number,v:number,tilt:number,fov:number,top=false){
    const bearing=(349.55+Math.atan2(v-x,q-d)*180/Math.PI)%360
    return {name,offset:(a+z)/2-st.d+k*d,x:mid+k*x,height:top?0:-hRise,bearing,tilt,fov}
  }
  const s=Math.sign(k*((deck.left+deck.right)/2-mid))
  return [
    view('Avenue H station house',69.012,28.498,60.7,24.79,5.1,53),
    view('Avenue H underpass',62.542,16.741,62.164,6.238,4,57),
    view('Avenue H west ramp',73.447,-22,85.717,-17.231,13,61),
    view('Avenue H platform',-.174,s*9.537,47,s*10.099,1.97,55,true)
  ]
}
