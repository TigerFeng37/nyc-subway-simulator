// Views stay on the open deck. Use a bearing relative to the actual
// platform tangent so either side of the station works in reverse too.
import type {Course,Platform} from '../course.ts'
import {myrtleCrossing,myrtleSpan} from '../nyc-old-el.ts'
import {section} from '../union.ts'
import type {Lookout} from './nyc-lookouts.ts'

export function disusedLookouts(c:Course,st:Platform):Lookout[]{
  const id=st.nyc?.id
  if(id!=='B12'&&id!=='R24'&&id!=='M11')return []
  const plan=section(st),deck=plan.decks.find(d=>!d.opposite)!
  const center=(deck.left+deck.right)/2
  const view=(name:string,d:number,x:number,turn:number,tilt:number,fov:number)=>({
    name,offset:d-st.d,x,bearing:(turn-c.frame(d).yaw*180/Math.PI+360)%360,tilt,fov
  })
  if(id==='M11'){
    const {d,x}=myrtleCrossing(c,plan)
    const middle=d-(center-x)*myrtleSpan.cosine/myrtleSpan.sine
    // Step back to the far edge for a sightline over a stopped train.
    // The second view looks more broadly across the rails between trains.
    const k=c.line.code==='NYCM'?-c.dir:c.dir
    return [
      view('Myrtle Av upper level',middle-k*26.44,center-k*1.58,k>0?71:251,18,33),
      view('Upper platform',middle-25,center+2.04,49,12,48),
      view('Upper girders',middle-8.31,center-1.81,27,24,59)
    ]
  }
  const culver=id==='B12',k=culver?c.dir:-c.dir
  const head=deck.d-k*(culver?21.334:4.619),x=center+(culver?0:-k*1.839)
  const turn=k>0?0:180
  return [
    view(culver?'Culver shuttle stairs':'City Hall lower level',head-k*.533,x,turn,-30,51),
    view('Closed gate',head-k*4.201,x+k*.43,turn-5,-5,52)
  ]
}
