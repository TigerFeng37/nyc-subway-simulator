import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Matrix4,Vector3} from 'three'
import {transferJourney} from '../src/nyc-selection.ts'
import {stationLevels} from '../src/scene/atlas-levels.ts'
import {clockRows} from '../src/scene/nyc-sign-clocks.ts'
import {plazaEdge,plazaSides,plazaStair} from '../src/scene/nyc-sign-plaza.ts'
import {lowerDrop,upperRise} from '../src/scene/outdoor-plaza-access.ts'
import {fixture,close} from './atlas-station.mjs'

const endpoints={
  '7':['34 St–Hudson Yards','Flushing–Main St'],
  '7X':['34 St–Hudson Yards','Flushing–Main St'],
  N:['Coney Island–Stillwell Av','Astoria–Ditmars Blvd'],
  W:['Whitehall St','Astoria–Ditmars Blvd']
}

// Use actual steps on both storeys, including the two vertically overlapping
// wells. Approach each landing from both track edges. A stair is a physical
// path to the other floor, with the choice appearing at the boarding edge.
for(const route of ['7','7X','N','W'])for(const dir of [-1,1]){
  test('Queensboro Plaza '+route+' '+(dir<0?'Queens':'Manhattan')+' reaches all four edges and fare control',t=>{
    const id=route[0]==='7'?'718':'R09'
    const {nyc,batch,steps}=fixture(t,id,route,dir)
    const levels=stationLevels(batch),deck=nyc.decks[0],mid=(deck.left+deck.right)/2
    const low=dir>0?0:-upperRise,high=low+upperRise,east=-dir
    assert.equal(deck.level,dir>0?1:0)
    assert.equal(levels.flights.filter(q=>q.to===high).length,4)
    assert.equal(levels.flights.filter(q=>Math.abs(q.to-low+lowerDrop)<.001).length,4)
    const tripKeys=new Set()
    function check(p,seven){
      const at=nyc.choice(p.d,p.x,p.height)
      if(p.height<low-.01){
        assert.equal(at,undefined,'a mezzanine should never offer an arriving train')
        return
      }
      const upper=Math.abs(p.height-high)<.01
      const wanted=(seven?['7','7X']:['N','W']).filter(r=>r!==route||p.height!==0)
      assert.deepEqual(at.trains.map(t=>t.route),wanted)
      const original=p.height===0&&seven===(id==='718')
      assert.equal(at.returnTo,original?undefined:route)
      assert.equal(at.where,!original&&p.height===0?'across':'track')
      for(const train of at.trains){
        assert.equal(train.link,seven?'to-718':'to-R09')
        assert.equal(train.dir,upper?-1:1)
        assert.equal(train.destination,endpoints[train.route][Number(upper)])
        const k=train.route+'-'+train.dir
        if(tripKeys.has(k))continue
        const trip=transferJourney(train.route,train.link,train.dir)
        assert.equal(trip.dir,train.dir)
        assert.equal(trip.line.stops[trip.start].code,train.link.slice(3))
        tripKeys.add(k)
      }
    }
    function move(p,d,x){
      const q=nyc.walk(p.d,p.x,d-p.d,x-p.x,p.height)
      close(q.d,d)
      close(q.x,x)
      return q
    }
    // A pair of canopy posts can flank a landing. Keep walking along
    // the centre line until there is a clear turn toward the track.
    function turn(lip,along,x,height){
      for(const gap of [.65,1.22,1.79,2.36]){
        const d=lip+along*gap,q=nyc.walk(d,mid,0,x-mid,height)
        if(Math.abs(q.x-x)<.003)return d
      }
      assert.fail('No clear turn toward the track within 2.36 m of '+lip)
    }
    for(const {o,from,to,dir:k,foot} of levels.flights.filter(q=>q.from===low)){
      close(from,low)
      for(const sign of [-1,1]){
        const x=mid+east*sign*1.92
        // On the mezzanine the paid passage follows the north wall.
        // Follow it to the nearer bank of gates before walking back.
        const street=to<low,across=street?mid-east*1.908:x
        const a=turn(foot,-k,x,from),z=turn(foot+k*(o.z-o.a),k,across,to)
        let p={d:a,x,height:low}
        check(p,sign>0)
        p=move(p,a,mid)
        p=move(p,foot+k*(o.z-o.a)/2,mid)
        close(p.height,(low+to)/2)
        assert.equal(nyc.choice(p.d,p.x,p.height),undefined)
        p=move(p,z,mid)
        close(p.height,to)
        p=move(p,z,across)
        check(p,sign>0)
        if(street){
          const gate=(z-deck.d)*east<26?21.85:34.18
          p=move(p,deck.d+east*gate,across)
          check(p,sign>0)
          p=move(p,z,across)
        }
        p=move(p,z,mid)
        p=move(p,a,mid)
        close(p.height,from)
        p=move(p,a,x)
        check(p,sign>0)
      }
    }
    assert.equal(tripKeys.size,7,'all choices except the train already waiting')
    const plan=deck.panels.plan
    for(const row of clockRows(id,dir<0,0,route,undefined,undefined,plan)){
      const right=(row.terminalEdge===1)===plan.firstRight
      assert.equal(right===(east===1),row.route[0]==='7')
      assert.equal(row.end,endpoints[row.route][Number(dir<0)])
    }
    for(const [upper,model] of [[dir<0,batch],[dir>0,steps]]){
      const list=model.group.children.filter(q=>q.material)
      const names=list.map(m=>m.material.name)
      const count=prefix=>list.reduce((n,m)=>m.material.name.startsWith(prefix)?n+m.count:n,0)
      assert.equal(count(upper?'outdoor-qbp-down-':'outdoor-qbp-up-'),4)
      assert.equal(count('outdoor-qbp-exit-'),upper?0:4)
      assert.ok(!names.some(k=>k==='nyc-other-end'))
      assert.ok(names.some(k=>k.includes(upper?'To Manhattan trains & exit':'To Astoria, Flushing & exit')))
      if(!upper)assert.ok(names.some(k=>k.includes('To both platforms')))
      assert.equal(count('outdoor-qbp-boarding-7'),2)
      assert.equal(count('outdoor-qbp-boarding-NW'),2)
      let posts=0
      const clocks=[]
      for(const mesh of list){
        const key=mesh.material.name
        const edge=key.match(/-paired-(7X?|NW)[ns]-(7X?|NW)[ns](?:-r)?-(local|express)$/)
        const split=key.match(/^outdoor-qbp-edges-(true|false)-(true|false)$/)
        const boarding=key.match(/^outdoor-qbp-boarding-(7|NW)$/)
        const post=key.startsWith(deck.panels.pole)
        const clock=key.endsWith('-clock')
        if(!edge&&!split&&!boarding&&!post&&!clock)continue
        const m=new Matrix4()
        for(let i=0;i<mesh.count;i++){
          mesh.getMatrixAt(i,m)
          const at=new Vector3().setFromMatrixPosition(m)
          const normal=new Vector3(0,0,1).transformDirection(m)
          let d=deck.d
          for(let k=0;k<4;k++){
            const p=batch.frame(d)
            d+=(at.x-p.x)*p.dx+(at.z-p.z)*p.dz
          }
          const p=batch.frame(d)
          const south=east*((at.z-p.z)*p.dx-(at.x-p.x)*p.dz-mid)
          if(clock)clocks.push((d-deck.d)*east)
          if(post){
            posts++
            // A second pair of 13-inch square signs across this narrow
            // post obscured the first letters on the perpendicular plate.
            assert.ok(Math.abs(normal.x*p.dx+normal.z*p.dz)>.999)
            const size=new Vector3().setFromMatrixScale(m)
            close(size.x,.207)
            close(size.y,.313)
          }
          if(boarding)assert.equal(south>0,boarding[1]==='7')
          if(split){
            assert.equal(split[2]==='true',upper)
            assert.equal(split[1]==='true',east*(normal.x*p.dx+normal.z*p.dz)<0)
          }
          if(edge){
            assert.equal(south>0,edge[edge[3]==='local'?1:2][0]==='7')
            assert.ok(south*east*(normal.z*p.dx-normal.x*p.dz)<0,'writing must face the platform')
          }
        }
      }
      assert.equal(posts>0,upper,'canopy posts are on the upper island')
      // The same two cabinets serve both lines. Allow for the depth
      // between the faces when approached on a different course.
      clocks.sort((a,b)=>a-b)
      assert.equal(clocks.length,2)
      assert.ok(Math.abs(clocks[0]+25.146)<.15,'western clock')
      assert.ok(Math.abs(clocks[1]-(upper?34.29:57.15))<.15,'eastern clock')
    }
  })
}

test('Queensboro Plaza keeps the diamond on the upper 7 board and the exit on descents',t=>{
  globalThis.Path2D=class{}
  t.after(()=>{delete globalThis.Path2D})
  function words(paint){
    const text=[]
    const p=new Proxy({fillText:s=>text.push(s)},{get:(p,k)=>p[k]??(()=>{})})
    paint(p,1440,218)
    return text
  }
  const upper=words(plazaEdge(true,true).paint)
  assert.ok(upper.includes('Local')&&upper.includes('Express'))
  assert.equal(upper.filter(w=>w==='7').length,2)
  assert.ok(words(plazaEdge(true,false).paint).includes('To 34 St–Hudson Yards'))
  for(const east of [false,true])for(const up of [false,true]){
    const row=words(plazaSides(up,east))
    assert.equal(row.indexOf('N')<row.indexOf('7'),east)
    assert.ok(row.includes(up?'Flushing':'Manhattan'))
    const stair=words(plazaStair(false,up,east))
    assert.equal(stair.includes('Exit'),up)
    assert.ok(stair.includes(up?'Manhattan':'Flushing'))
    assert.ok(words(plazaStair(true,true,east)).includes('Queens Plaza'))
  }
})
