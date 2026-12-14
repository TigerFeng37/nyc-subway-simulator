import {cycle,signalPhase} from './street-signals.ts'
import {signalized,type Road} from './street-corners.ts'
import {roadCar,streetSeed} from './road-fleet.ts'

type Stop={at:number;brake:number;go:number;delay:number}
const ramp=3.56,gap=7.76,lag=.96,offsetToLine=5.81
const queueLength=3*gap+3.35
function waves(flow:number,seed:number){
  return Array.from({length:32},(_,i)=>{
    const id=streetSeed(seed+i,flow)
    let behind=0
    return Array.from({length:3+id%2},(_,j)=>{
      const car=roadCar(streetSeed(id%1000003,j+flow*8),'avenue')
      const position=behind
      behind+=gap-.32*car.variation
      return {...car,behind:position,lag:j*lag}
    })
  })
}

// A closed-form trajectory in survey order. Every wave encounters the
// same signal phases. Looking up a time (including a rewind) therefore
// needs no traffic simulation history, even across streamed tile edges.
export function avenueLane(length:number,dir:number,flow:number,roads:Road[],seed:number){
  const side=dir*flow,speed=flow>0?9.21:8.74
  const offset=flow>0?3.74:32.61
  const stops:Stop[]=[],fleet=waves(flow,seed)
  const measure=(d:number)=>side>0?d:length-d
  const signals=roads.filter(signalized).map(row=>({
    enter:measure(row.d)-row.width*.5,exit:measure(row.d)+row.width*.5,
    phase:signalPhase(dir>0?row.d:length-row.d)
  }))
  if(side<0)signals.reverse()
  let delay=0
  for(let i=0;i<signals.length;i++){
    const first=signals[i],at=first.enter-offsetToLine
    // If the stopped queue would obstruct a previous crossing, wait
    // upstream of both. Intersect their green windows, counting travel
    // between arms and the time for the last driver's rear bumper.
    let from=0,to=31
    for(;;){
      const row=signals[i]
      const shift=(row.phase-first.phase+cycle*1.5)%cycle-cycle*.5
      from=Math.max(from,-shift-(row.enter-first.enter)/speed)
      to=Math.min(to,33.5-shift-(row.exit-at+queueLength)/speed-3*lag)
      const next=signals[i+1]
      if(!next||next.enter-row.exit>queueLength+offsetToLine)break
      i++
    }
    const arrival=at/speed+delay
    const phase=(arrival+offset+first.phase+cycle)%cycle
    if(phase>=from&&phase<to)continue
    const brake=arrival-ramp/2
    const wait=(from-phase+cycle)%cycle
    const go=Math.max(brake+ramp+.24,arrival+wait+.59)
    delay=go+ramp/2-at/speed
    stops.push({at,brake,go,delay})
  }
  // Find the last deceleration already started (or the last stop
  // behind a distance when selecting just the visible waves).
  function preceding(value:number,key:'at'|'brake'){
    let lo=0,hi=stops.length
    while(lo<hi){
      const mid=(lo+hi)>>1
      if(stops[mid][key]<=value)lo=mid+1
      else hi=mid
    }
    return stops[lo-1] as Stop|undefined
  }
  function motion(t:number){
    const stop=preceding(t,'brake')
    if(!stop||t>=stop.go+ramp)return {along:speed*(t-(stop?.delay??0)),brake:0}
    const leave=Math.max(t-stop.go,0),arrive=Math.max(0,stop.brake+ramp-t)
    return {along:stop.at+speed*(leave*leave-arrive*arrive)/(2*ramp),brake:t<stop.go?1:0}
  }
  function timeAt(x:number){return x/speed+(preceding(x,'at')?.delay??0)}
  function each(seconds:number,from:number,to:number,draw:(d:number,side:number,
    car:ReturnType<typeof roadCar>,brake:number)=>void){
    const lo=measure(side>0?from:to),hi=measure(side>0?to:from)
    const clock=seconds-offset
    const first=Math.floor((clock-timeAt(hi+45)-10)/cycle)
    const last=Math.ceil((clock-timeAt(lo-5)+ramp)/cycle)
    for(let i=first;i<=last;i++){
      const cars=fleet[(i%fleet.length+fleet.length)%fleet.length]
      for(const car of cars){
        const state=motion(clock-cycle*i-car.lag),x=state.along-car.behind
        if(x>=lo&&x<hi)draw(measure(x),side,car,state.brake)
      }
    }
  }
  return {each,motion,stops}
}
