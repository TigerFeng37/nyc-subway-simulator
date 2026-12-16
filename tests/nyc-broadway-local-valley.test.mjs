import assert from 'node:assert/strict'
import test from 'node:test'
import {position} from '../src/scene/hub-plan.ts'
import {platformDepartures} from '../src/nyc-platform-choice.ts'
import {updateEscalator} from '../src/scene/union-stairs.ts'
import {valleyRail,valleyHall,valleyStreet,valleyTurn} from '../src/scene/broadway-local-valley.ts'
import {belts,doorway,east,west,stair} from '../src/scene/broadway-local-valley-plan.ts'
import {crossLevel} from './cross-level.mjs'
import {close} from './atlas-station.mjs'

const P=(d,x)=>position(valleyRail,d,x)
const M=(d,x)=>position(valleyHall,d,x)
const S=(d,x)=>position(valleyStreet,d,x)
const T=(d,x)=>position(valleyTurn,d,x)

function beltDirection(data){
  const {state,nyc,at,batch}=data
  const motors=state.main.flights.filter(q=>q.o.motor)
  assert.deepEqual(motors.map(q=>q.o.motor),[1,-1,1])
  for(const [i,{o}] of motors.entries()){
    const {code,foot,head,v}=belts[i],s=Math.sign(head-foot)
    const step=batch.group.children.find(q=>q.material?.name==='union-'+code+'-tread')
    const start=at(o.motor<0?S(foot-s*.341,v):M(head+s*.351,v))
    const end=at(o.motor<0?M(head,v):S(foot,v))
    const to=nyc.walk(start.d,start.x,end.d-start.d,end.x-start.x,start.height)
    close(to.height,start.height,'reverse entry at '+code)
    assert.ok(Math.abs(start.d-to.d)<.556)
    const y=()=>step.instanceMatrix.array[16*Math.floor(step.count/2)+13]
    // Stay between two returns of an individual mesh instance.
    updateEscalator(batch,.109)
    const a=y()
    updateEscalator(batch,.319)
    assert.ok((y()-a)*o.motor>.023,'tread movement on '+code)
  }
}

for(const dir of [1,-1])test('125 St on Broadway • both platforms to the sidewalks • '+dir,t=>{
  const data=crossLevel(t,'116','1',dir)
  const {plan,state,course,allFlights,both,trace}=data
  assert.equal(plan.rails.length,3)
  for(const {deck} of state.main.ctx){
    assert.ok(!deck.island)
    const options=platformDepartures(course,state.main.st,deck,deck.inward>0?deck.left+.738:deck.right-.738)
    assert.deepEqual(options.trains.map(q=>[q.route,q.dir]),[['1',deck.uptown?-1:1]])
  }
  assert.equal(allFlights(),9)
  beltDirection(data)
  for(const [d,x] of [[-40.017,-7.935],[-6.63,7.865]]){
    const v=d<-20?-26.366:-20.831
    both('platform to R174',[P(d,x),M(v,x),M(v,0),M(doorway,0)])
  }
  trace('west down and up loop',[
    M(doorway,0),M(doorway,-9.481),M(-17.719,west+1.151),M(-17.719,west),
    S(-45.751,west),S(-45.751,-22.181),S(12.587,-22.181),S(12.587,west),
    M(-17.719,west),M(-17.719,west+1.151),M(doorway,-9.481),M(doorway,0)
  ])
  const {axis,o}=state.main.flights[4]
  const down=[M(doorway,0),M(stair.door,0),M(stair.door,7.817),position(axis,o.z+.633,0,stair.down),
    position(axis,-.661,0),T(-15.082,east),S(-34.227,east)]
  both('S1 street stair and turn',down)
  trace('east up loop',[...down,S(-34.227,20.538),S(-46.723,20.538),S(-46.723,east),
    M(-16.428,east),M(-16.428,east-1.151),M(doorway,9.481),M(doorway,0)])
})
