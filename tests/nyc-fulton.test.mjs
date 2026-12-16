import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from './atlas-station.mjs'
import {position,local} from '../src/scene/hub-plan.ts'
import {lex,ac,loft,broad,william,willY,nassau,grade} from '../src/scene/fulton-plan.ts'
import {inside} from '../src/scene/hub-plan.ts'

import {allFlights,follow} from './downtown-walk.mjs'
const rail=(q,d,x=0)=>{const {u,v}=position(q,d,x);return [u,v,q.h]}
const w=(v,x=0,h=loft)=>rail(william(h),v-willY,x)
// Walk the entire cross street, turn at William Street to reach the
// 2/3, and cross between the two J/Z trains only by walking the A/C
// island. The IRT also has two ways under Broadway, a storey apart.
const paths={
 full:[[-132,0,lex],[-128.182,0,lex],[-114.392,0],[-98.881,0],[-96.892,0],[-84.41,0,ac],
       [-84.41,1.637,ac],[34.51,1.637,ac],[34.51,0,ac],[19.85,0],
       [19.85,-3.261],[79.11,-3.261],[79.11,2.842],[95.114,2.842,loft],[115.492,2.842,loft],
       w(1.1),w(-9.44),w(-22.441,0,0),w(-22.441,.623,0)],
 jz:[[-6,3],[-22,3],[-22,0],[-9.15,0,ac],[-9.15,1.772,ac],[34.253,1.772,ac],
      [34.253,0,ac],[19.853,0],[19.853,-3.452],[10.477,-3.452],[10.477,1.3255],[21.9,1.3255,broad/2],
      [21.9,-1.3255,broad/2],[10.642,-1.3255,broad],[10.642,-2.867,broad],[2.714,-2.867,broad]],
 cross:[[-132,0,lex],[-128.182,0,lex],[-114.392,0],[-114.392,-2.415],[-163.04,-2.415],[-163.04,0],[-149.31,0,lex],[-144.593,0,lex]],
 south:[[-144.748,-43.718,lex],[-153.878,-43.718,lex],[-153.878,-59.891],[-130.24,-59.891],
        [-115.168,-59.891],[-115.168,-39.61],[-116.73,-17.363],[-119.622,-17.363],[-119.622,-32.917,lex],
        [-131.256,-32.917,lex]],
 west:[[-132,-32.8,lex],[-124.538,-32.8,lex],[-119.622,-32.8,lex],[-119.622,-17.019],[-106.811,-17.019],[-106.811,-34.766],[-98.389,-34.766]],
 grade:[[-131.712,-32.833,lex],[-111.01,-32.833,lex],[-111.01,-20.225,lex],[-91.346,-20.225,grade]],
 dey:[[-144.748,-43.718,lex],[-153.878,-43.718,lex],[-153.878,-59.891],[-113.062,-59.891],
      [-113.062,-73.914],[-214.152,-73.914]],
 john:[rail(nassau(true),-70,4.172),rail(nassau(true),-123.785,4.172)]
}


const links={
  full:['to-418','to-A38','to-418','to-M22','to-A38'],
  jz:['to-M22','to-418','to-M22','to-229','to-M22'],
  cross:['to-418','to-A38','to-418'],
  south:['to-418','to-229'],
  west:[],grade:[],john:[],dey:['to-418','to-229','to-R25']
}

for(const [id,route] of [['229','2'],['418','4'],['A38','A'],['M22','J']])
  for(const dir of [1,-1])test('Fulton paid walks from '+route+' dir '+dir,t=>{
    const {nyc,steps}=fixture(t,id,route,dir)
    const {lines,rooms}=nyc.times.state
    assert.deepEqual([...lines.keys()].sort(),['229','418','A38','M22','M22-alt'])
    const ind=lines.get('A38'),west=lines.get('418'),will=lines.get('229')
    const both=[lines.get('M22'),lines.get('M22-alt')]
    assert.deepEqual(both.map(q=>q.axis.h).sort((x,y)=>x-y),[0,broad])
    for(const line of both){
      assert.equal(line.st.nyc.id,'M22')
      assert.equal(line.batch.course.dir,line.axis.h>0?1:-1)
    }
    assert.equal(ind.flights.filter(q=>!q.lift).length,10)
    assert.equal(will.flights.filter(q=>!q.lift&&!q.axis).length,7)
    assert.equal(west.flights.filter(q=>q.o.motor).length,4)
    assert.deepEqual([...lines.values()].flatMap(l=>l.flights.map(q=>q.lift).filter(Boolean)).sort(),
      ['EL719','EL720','EL721','EL732'])
    assert.ok(!rooms.some(q=>inside(q,{u:0,v:0,h:0})),'Nassau must split the mezzanine')
    for(const [k,path] of Object.entries(paths)){
      assert.deepEqual(follow(nyc,path),links[k],k)
      assert.deepEqual(follow(nyc,path.toReversed()),links[k].toReversed(),k+' return')
    }
    for(const l of lines.values())assert.ok(l.drawn,l.id+' remained unbuilt')
    const sky=steps.group.getObjectByName('Fulton St / Fulton Center pavilion')
    const metal=sky.children.find(q=>q.material.name==='fulton-reflector')
    assert.equal(metal.geometry.index.count,56*18*6)
    assert.ok(sky.children.some(q=>q.material.name==='fulton-oculus'))
    // Try to enter the circular void from the balcony above the IND.
    const axis=nyc.times.state.main.axis
    const at=local(axis,{u:-110,v:-34.766,h:lex})
    const goal=local(axis,{u:-98,v:-34.766,h:lex})
    const p=nyc.walk(at.d,at.x,goal.d-at.d,goal.x-at.x,at.height)
    const edge=position(axis,p.d,p.x,p.height)
    assert.ok(edge.u< -106.9&&edge.u> -107.2)
    // Paid flights, the upper J/Z switchback and both public Dey stairs.
    allFlights(nyc)
  })
