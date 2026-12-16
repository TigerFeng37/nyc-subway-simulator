import {Vector3,type Camera} from 'three'
import type {Dir} from '../lines.ts'
import type {Simulation} from '../simulation.ts'
import {atlasRoutes} from '../nyc-atlas.ts'
import {platformDepartures,type Departure} from '../nyc-platform-choice.ts'
import type {Train} from '../train/index.ts'
import {platformStart} from '../union.ts'
import {local,position,type Local} from './hub-plan.ts'
import {passengerDoors,passengerPlatforms,type WaitingRoom} from './commuter-platform.ts'
import type {Station} from './station.ts'

// A call is offered only by a motion controller with a fully open door
// bank. The stop ID can be different from the station that owns the scene.
export type TrainCall=Departure&{train:Train;side:Dir;dwell:number}
export type Doorway=TrainCall&{car:number;z:number;distance:number;guide?:string}

// When we board the express, the local we stepped off becomes background
// traffic. Keep its clock, without keeping any of the old scene alive.
export class DepartureTimes{
  private times=new Map<string,{id:string;close?:number;next:number}>()
  remember(s:Simulation){
    const id=s.current.nyc?.id
    if(!s.onFoot||!id)return
    const close=s.phase==='open'?s.elapsed+s.dwell:
      s.phase==='closing'?s.elapsed-s.stage:
      s.phase==='closed'?s.elapsed-s.stage-3.6:
      s.phase==='driving'&&s.stage<s.nextArrival?s.elapsed-s.stage-4.5:undefined
    this.times.set(s.course.line.code.slice(3)+'/'+s.course.dir,{id,close,next:s.elapsed+s.nextArrival})
  }
  get(route:string,dir:number){return this.times.get(route+'/'+dir)}
}

const point=new Vector3(),target=new Vector3()
export function nearestDoor(eye:Vector3,call:TrainCall,best?:Doorway,guide?:Camera){
  const {train,route,dir,id,side}=call
  const path=atlasRoutes[route],at=path.indexOf(id)
  // Terminating movements unload first. A turnback has its own departure.
  if(at<0||!path[at+dir]||id==='H01'&&dir===1)return best
  const {thresholdWidth,doorWidth}=train.stock.spec
  for(let car=0;car<train.cars.length;car++){
    const node=train.cars[car]
    if(!node.visible)continue
    node.worldToLocal(point.copy(eye))
    // Signed gap in the actual car frame rejects the far side of the
    // train. Floor height rejects galleries and stacked platforms.
    const gap=side*point.x-thresholdWidth/2
    if(gap<.08||gap>2.22||Math.abs(point.y-train.floor-1.61)>.3)continue
    const row=side<0?train.layout[car].left:train.layout[car].right
    for(const z of row){
      const along=Math.abs(point.z-z)
      const near=along<=doorWidth/2+1.25
      if(!near&&(!guide||along>35))continue
      const distance=Math.hypot(gap,along)
      if(best){
        const reachable=!best.guide
        if(reachable&&!near||reachable===near&&distance>=best.distance)continue
      }
      best={...call,car,z,distance}
      if(!near&&guide){
        // Direct a rider between cars along the platform, in their own
        // view coordinates. Never point them through the side of a car.
        target.set(point.x,point.y,z)
        guide.worldToLocal(node.localToWorld(target))
        best.guide=Math.abs(target.x)>Math.abs(target.z)?target.x<0?'←':'→':target.z<0?'↑':'↓'
      }
    }
  }
  return best
}

export function platformAt(station:Station,eye:Local){
  const onDeck=(room:WaitingRoom,q:Local)=>{
    const {ctx:{deck}}=room
    if(Math.abs(q.height-room.level)>.01||q.d<deck.a||q.d>deck.z||q.x<deck.left||q.x>deck.right)return
    const {b,station:{st}}=room.ctx
    return {room,d:q.d,x:q.x,edge:platformDepartures(b.course,st,deck,q.x)}
  }
  for(const batch of [station.batch,station.steps]){
    if(!batch.group.visible)continue
    for(const room of passengerPlatforms(batch)){
      const at=onDeck(room,eye)
      if(at)return at
    }
  }
  const hub=station.nyc?.times?.state
  if(!hub)return
  const p=position(hub.main.axis,eye.d,eye.x,eye.height)
  for(const line of hub.lines.values()){
    if(line===hub.main||!line.drawn||!line.batch.group.visible)continue
    const q=local(line.axis,p)
    for(const room of passengerPlatforms(line.batch)){
      const at=onDeck(room,q)
      if(at)return at
    }
  }
}

// Store a waiting position relative to the track, not the course origin.
// A platform reached via a connecting passage may have its own rotation.
export function waitingPosition(at:NonNullable<ReturnType<typeof platformAt>>,camera:Camera){
  const {d,x,room:{ctx:{deck,b}}}=at
  const left=x-deck.left,right=deck.right-x
  return {offset:d-deck.d,inset:Math.min(left,right),side:left<right?1:-1,
    yaw:camera.rotation.y-b.frame(d).yaw,pitch:camera.rotation.x}
}

// Step onto clear flooring next to the actual vestibule, including the
// staggered doors of intermediate cars and the chord of a curved track.
export function landing(station:Station,car?:number,z=0,waiting?:ReturnType<typeof waitingPosition>){
  const {st,batch,nyc}=station
  const room=passengerPlatforms(batch).find(r=>r.boardsHere)
  if(!room)return nyc?.spawn()??platformStart(st)
  const {deck,blocks,openings}=room.ctx
  const objects=[...blocks,...openings]
  const clear=(d:number,x:number)=>x>=deck.left+.42&&x<=deck.right-.42&&d>=deck.a+1.9&&d<=deck.z-1.9&&
    !objects.some(q=>d>q.a-.34&&d<q.z+.34&&x>q.l-.34&&x<q.r+.34)
  const origin=waiting?deck.d+waiting.offset*waiting.side*st.side:platformStart(st).d
  if(waiting){
    const x=st.side*(st.edge+waiting.inset)
    if(clear(origin,x))return {index:st.index,d:origin,x,height:0,
      yaw:waiting.yaw+(waiting.side===st.side?0:Math.PI),pitch:waiting.pitch}
  }
  const doors=passengerDoors(batch.course,st)
  const score=(door:typeof doors[number])=>car===undefined?Math.abs(door.d-origin):
    100*Math.abs(car-door.car)+Math.abs(door.z-z)
  doors.sort((a,b)=>score(a)-score(b))
  for(const door of doors){
    for(const inset of car===undefined?[1.56,1.23,.97,.69]:[1.03,.78,1.36,.59]){
      const x=door.edge+door.side*inset
      for(const offset of [0,.46,-.46,.86,-.86]){
        const d=door.d+offset
        if(!clear(d,x))continue
        return {index:st.index,d,x,height:0,yaw:door.side*(car===undefined?.48:.84),pitch:-.065}
      }
    }
  }
  return nyc?.spawn()??platformStart(st)
}
