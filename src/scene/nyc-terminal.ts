import {trackOffsets} from '../union.ts'
import type {BayContext} from './nyc-bay.ts'
import {terminalPlan} from './nyc-terminal-plan.ts'
import {stopBeam,turnout,yardRoads} from './nyc-terminal-track.ts'
import {terminalEnds} from './nyc-terminal-ends.ts'
import {cityHallLoop} from './nyc-terminal-loop.ts'

export {terminalLimits,terminalCuts,terminalRail,terminalPowerGap,terminalConcourse} from './nyc-terminal-plan.ts'

// Only the physical service endpoints are decorated here. The L's western
// stops and the two unused Canal tracks retain their dedicated builders.
export function terminalDetails(ctx:BayContext){
  const {b,station}=ctx
  const q=terminalPlan(b.course).ends.find(q=>q.st===station.st)
  if(!q)return
  for(const h of q.buffers){
    const x=trackOffsets(b.course,h.d,q.st)[h.index]
    stopBeam(b,q.id,h.d,x,q.k)
  }
  if(q.id!=='D43')for(const x of q.crossings)turnout(ctx,q,x)
  if(q.loop)cityHallLoop(ctx,q)
  terminalEnds(ctx,q)
  yardRoads(ctx,q)
}
