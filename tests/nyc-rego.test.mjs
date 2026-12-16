import test from 'node:test'
import assert from 'node:assert/strict'
import {course} from './nyc-render-helpers.mjs'
import {section,trackOffsets} from '../src/union.ts'

// DOS centreline separations (D1 to D2), then lateral departure from
// the platform midpoint tangent at +/-90m. Both express routes see
// the same platforms as the stopping services.
const measured={
  G09:[4.181,4.228,4.225,3.24],
  G10:[4.088,3.703,4.116,0],
  G11:[4.121,4.267,4.263,3.73],
  G12:[4.286,4.158,4.389,0],
  G13:[4.111,4.072,4.132,2.56]
}
for(const dir of [1,-1])test('Queens Boulevard local platforms follow D1–D2 and clear car overhang, direction '+dir,()=>{
  for(const route of ['M','R','F','FX','E']){
    const c=course(route,dir),half=c.lengthOfCar/2
    for(const [id,reading] of Object.entries(measured)){
      const st=c.scenery.find(s=>s.nyc.id===id)
      const where=route+' at '+id
      const {rails,decks}=section(st)
      assert.equal(rails.length,4,where)
      assert.equal(decks.length,2,where)
      assert.ok(decks[0].left>rails[0]&&decks[1].right<rails.at(-1),where)
      assert.equal(c.stations.some(s=>s.nyc.id===id),route==='M'||route==='R',where)
      const f=c.frame(st.d)
      for(const v of [-90,0,90]){
        const d=st.d-dir*v,p=c.frame(d)
        const shift=dir*(f.dz*(p.x-f.x)-f.dx*(p.z-f.z))
        assert.ok(Math.abs(shift-(v?reading[3]:0))<.04,where+' '+shift)
        const t=trackOffsets(c,d)
        for(let j=0;j<3;j++)assert.ok(Math.abs(t[j]-t[j+1]-reading[dir>0?j:2-j])<.002,where+' '+t)
      }
      for(let d=-st.half-half;d<=st.half+half;d+=1.5){
        for(const side of [-1,1])for(let j=0;j<=16;j++){
          const i=-half+2*half*j/16
          if(Math.abs(d-i)<=st.half)
            assert.ok(c.bodyEdge(st.d+d,i,side)<st.edge-.09,where+' '+d)
        }
      }
    }
  }
})
