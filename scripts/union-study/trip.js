import {unionJourney} from '../../src/union.ts'
import {Simulation} from '../../src/simulation.ts'

// The viewer can also put a stationary train at the far terminus. Keep
// that convenience out of the main simulation's trip validity rules.
export function inspection(course,route,id,approach=false){
  const plan=unionJourney(route,course.dir,false,true)
  const station=course.stations.find(s=>s.nyc.id===id)
  const terminal=station.index===course.stations.length-1
  plan.start=course.stations[station.index-(approach||terminal?1:0)].i
  const sim=new Simulation(course,plan,approach?'ride':'drive')
  if(approach){
    for(let i=0;i<12000&&sim.remaining>215;i++)sim.step(.1)
  }else if(terminal){
    sim.current=sim.target=station
    sim.position=station.d
  }
  holdAtArrival(sim)
  return sim
}

export function holdAtArrival(sim,arrived=()=>{}){
  sim.events=name=>{
    if(name==='opened'){
      if(sim.mode==='ride')sim.switchMode()
      if(sim.phase==='end')sim.phase='open'
      arrived(sim.current)
    }
  }
}
