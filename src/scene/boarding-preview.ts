import {Scene,type WebGLRenderer} from 'three'
import {Course} from '../course.ts'
import {transferJourney} from '../nyc-selection.ts'
import {unionTracks} from '../union.ts'
import type {TrainCall} from './boarding.ts'
import type {Batch} from './geometry.ts'
import type {Surfaces} from './materials.ts'
import {Station} from './station.ts'
import {trackSection} from './way.ts'

// Stage only the stop at the other end of an open doorway. The visible
// train provides the stock, and the scene shares the current texture
// library. There's no network work here and no clock running in preview.
export class BoardingPreview{
  readonly call:TrainCall
  readonly course:Course
  readonly plan:ReturnType<typeof transferJourney>
  private station?:Station
  private root=new Scene()
  readonly track=new Map<number,Batch>()
  constructor(call:TrainCall){
    this.call=call
    const {route,id,dir,train:{stock:{spec}}}=call
    const plan=this.plan=transferJourney(route,`to-${id}`,dir)
    plan.line={...plan.line,train:spec,model:spec.series}
    this.course=new Course(plan.line,plan.dir,unionTracks(plan.line))
  }
  matches(call:TrainCall){
    const prev=this.call
    return prev.train===call.train&&prev.id===call.id&&prev.route===call.route&&prev.dir===call.dir
  }
  prepare(kit:Surfaces,renderer:WebGLRenderer,length:number){
    const c=this.course
    if(!this.station){
      const st=c.stations[c.travelIndex(this.plan.start)]
      if(st.outside)return
      this.station=new Station(c,kit,st,{[c.line.code]:c.line},this.root,renderer)
      return
    }
    if(this.station.pending){
      const until=performance.now()+4
      while(this.station.pending&&performance.now()<until)this.station.prepare()
      return
    }
    // Only warm the immediate tunnel, one section per frame. Outdoor
    // sections use a separate set of materials loaded by the city.
    const n=this.track.size
    if(n>=7)return
    const i=Math.floor(this.station.st.d/length)+(n%2?(n+1)/2:-n/2)
    const a=i*length,z=a+length
    if(c.tunnel(a)&&c.tunnel(z)&&c.tunnel((a+z)/2))
      this.track.set(i,trackSection(c,kit,a,z))
  }
  attach(scene:Scene){
    const station=this.station
    if(station){
      station.prepare(true)
      scene.add(...this.root.children)
      this.station=undefined
    }
    for(const b of this.track.values())scene.add(b.group)
    return station
  }
  dispose(){
    this.station?.dispose()
    this.station=undefined
    for(const b of this.track.values())b.dispose()
    this.track.clear()
  }
}
