import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {close,fixture} from './atlas-station.mjs'
import {stockOptions} from '../src/rolling-stock.ts'
import {channelLookouts} from '../src/scene/channel-lookouts.ts'

for(const dir of [-1,1]){
  test('Broad Channel platform views · A '+dir,t=>{
    const {course:c,stop:st,batch,steps,nyc,plan,f}=fixture(t,'H04','A',dir)
    const deck=plan.decks[0],live=channelLookouts(c,st),all=channelLookouts(c,st,true)
    assert.deepEqual(all.slice(0,live.length),live)
    assert.equal(all.at(-1).name,'Noel Road overpass')
    assert.equal(all.length,dir===1?3:4)
    assert.ok(live.some(v=>v.name==='Jamaica Bay'))
    for(const {name,offset,x,bearing,tilt,fov} of all){
      const d=st.d+offset,p=c.frame(d),eye=batch.coord(d,x,f+1.61)
      close(eye.y,5.444,'eye NAVD88')
      assert.ok(d>plan.a&&d<plan.z&&x>deck.left&&x<deck.right,name)
      for(const step of [-.035,.035]){
        const next=nyc.walk(d,x,step,step,0)
        close(next.d,d+step,name);close(next.x,x+step,name);close(next.height,0,name)
      }
      const vx=Math.sin(bearing*Math.PI/180),vz=-Math.cos(bearing*Math.PI/180)
      const sight=new T.Vector3(vx,Math.tan(tilt*Math.PI/180),vz).normalize()
      const objects=new T.Raycaster(eye,sight,.002,20).intersectObjects([batch.group,steps.group])
      const hit=objects.find(h=>h.object.material.name!=='reflection')
      assert.ok(!hit,name+' blocked by '+hit?.object.material.name)
      assert.ok(fov>=14&&fov<=24,name)

      const toward=(vx*p.dz-vz*p.dx)*Math.sign(x)
      if(toward>0&&live.some(v=>v.name===name)){
        for(const stock of stockOptions(c.line)){
          const half=Math.max(stock.width,stock.thresholdWidth)/2
          const along=(p.dx*vx+p.dz*vz)*(Math.abs(x)-half)/toward
          assert.ok(Math.abs(offset+along)>stock.count*stock.length/2,name+' through '+stock.series)
        }
      }
    }
  })
}
