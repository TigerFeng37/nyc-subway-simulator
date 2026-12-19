import assert from 'node:assert/strict'
import test from 'node:test'
import {Raycaster} from 'three'
import {prospectMouth} from '../src/nyc-brighton.ts'
import {routes} from '../src/nyc-services.ts'
import {spanAt} from '../src/nyc-land.ts'
import {trackOffsets} from '../src/union.ts'
import {Batch} from '../src/scene/geometry.ts'
import {dyrePortal} from '../src/scene/dyre-tunnel.ts'
import {prospectBores} from '../src/scene/brighton-tunnel.ts'
import {cityPortal} from '../src/scene/nyc-open.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'

test('portal shells cover the lining and clear every daylight track and adjacent road',t=>{
  const kit=mockKit(t)
  let gates=0,custom=0,manhattan=0,williamsburg=0
  for(const route of routes)for(const dir of [1,-1]){
    const c=course(route,dir)
    for(const [i,[d,underground]] of c.track.zones.entries()){
      if(!i||c.track.zones[i-1][1]===underground)continue
      const st=c.nearestScenery(d),id=st.nyc.id
      gates++
      const b=new Batch(c,kit),k=underground?-1:1,day=d+k*.01
      const dyre=id==='504'||id==='505'
      const prospect=id==='D26'&&Math.abs((st.d-d)*dir-prospectMouth)<.01
      if(dyre)dyrePortal(b,d,id==='505')
      else if(prospect){
        const end=d-k*2
        prospectBores(b,Math.min(end,d),Math.max(end,d),st,
          u=>trackOffsets(c,u,st,d-k),()=>{})
      }else cityPortal(b,d)
      b.finish(true)
      b.group.updateMatrixWorld(true)
      const hits=(p,q)=>{
        const v=q.sub(p)
        return new Raycaster(p,v.clone().normalize(),0,v.length()).intersectObjects(b.group.children)
      }
      const rails=trackOffsets(c,d,c.nearestScenery(day),day)
      const label=route+' '+dir+' '+id+' at '+d
      const through=(x,y)=>{
        const h=hits(b.coord(d-k*.9,x,y),b.coord(d+k*.9,x,y))
        assert.equal(h.length,0,label+' x='+x+' y='+y+' '+h[0]?.object.material.name)
      }
      const side=c.line.train.width*.5+.05
      for(const rail of rails)for(const dx of [-side,0,side])for(const y of [.24,1.76,c.line.train.height])
        through(rail+dx,y)
      if(dyre||prospect||id==='109'||id==='720')custom++
      else{
        // Away from the face there must still be an exterior lid, and
        // the train envelope stays clear through both returns.
        const back=d-k*6
        assert.ok(hits(b.coord(back,0,12),b.coord(back,0,4)).length,label)
        for(const dx of [-side,side])for(const y of [.3,c.line.train.height])
          for(const u of [-12,-8,-4,0,4]){
            const p=b.coord(d+u*k,dx,y),q=b.coord(d+(u+4)*k,dx,y)
            assert.equal(hits(p,q).length,0,label+' at '+u)
          }
      }
      const kind=spanAt(c,day)?.kind
      const x=(rails[0]+rails.at(-1))*.5
      if(kind==='manhattan'){
        manhattan++
        for(const dx of [-3.5,0,3.5])through(x+dx,6.12)
        for(const s of [-1,1])through(x+s*5.5,1.42)
      }
      if(kind==='williamsburg'){
        williamsburg++
        for(const s of [-1,1])for(const y of [.28,1.53,2.9])through(x+s*5.34,y)
      }
      b.dispose()
    }
  }
  t.diagnostic(gates+' directional mouths, including '+custom+' custom portals')
  assert.equal(gates,102)
  assert.equal(custom,16)
  assert.equal(manhattan,16)
  assert.equal(williamsburg,6)
})
