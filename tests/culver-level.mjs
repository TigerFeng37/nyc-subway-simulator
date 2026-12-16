// Low headwall caps can protrude into an otherwise clear mezzanine.
// Cast down from shin height on the finished station, including the
// platform batch below the paid hall.
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {local} from '../src/scene/hub-plan.ts'

export function floorAt(visit,points){
  if(!process.env.ATLAS_RAYS)return
  const {state,data:{batch,steps,nyc}}=visit
  batch.group.updateMatrixWorld(true)
  steps.group.updateMatrixWorld(true)
  for(const point of points){
    const q=local(state.main.axis,point)
    const p=nyc.times.point(q.d,q.x,q.height+.477)
    const cast=new Raycaster(new Vector3(p.x,p.y,p.z),new Vector3(0,-1,0),0,.681)
    const hit=cast.intersectObjects([steps.group,batch.group])[0]
    assert.ok(hit&&Math.abs(hit.distance-.477)<.021,
      JSON.stringify(point)+' floor at '+(hit?.distance-.477)+' '+hit?.object.material.name)
  }
}
