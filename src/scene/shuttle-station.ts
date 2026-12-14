// Small stages bound the cost of creating the public halls as the station
// streams into view. Their surfaces and collision rooms share one plan.
import {shuttle,hall,access,type Hall} from './shuttle-plan.ts'
import {island,soffit,columns,runningWalls} from './shuttle-islands.ts'
import {edgeSigns} from './shuttle-signs.ts'
import {tail} from './shuttle-access.ts'
import {timesHall,timesHeaders} from './shuttle-times.ts'
import {rescue,corridor,sixthAve} from './shuttle-bryant.ts'
import {madisonHall,grandSigns,vanderbiltHall,lexPassage} from './shuttle-grand.ts'
import type {BayContext} from './nyc-bay.ts'

export function shuttleTasks(id:string,get:()=>BayContext){
  if(!shuttle(id))return
  const stages:((h:Hall)=>void)[]=[access,island,soffit,runningWalls,columns,tail,edgeSigns]
  if(id==='901')stages.push(madisonHall,vanderbiltHall,lexPassage,grandSigns)
  else stages.push(timesHall,timesHeaders,rescue,corridor,sixthAve)
  return stages.map(stage=>()=>stage(hall(get())))
}
