import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Course} from '../src/course.ts'
import {unionJourney,unionTracks} from '../src/union.ts'
import {routes} from '../src/nyc-services.ts'
import {citySpans} from '../src/nyc-land.ts'

test('every portal changes enclosure exactly at its mesh split, in both directions',t=>{
  let portals=0,spans=0
  for(const route of routes)for(const dir of [-1,1]){
    const {line}=unionJourney(route,dir,true,true)
    const c=new Course(line,dir,unionTracks(line)),zones=c.track.zones
    for(const [i,[d,state]] of zones.entries()){
      if(!i||zones[i-1][1]===state)continue
      portals++
      for(const delta of [-.001,0,.001])
        assert.equal(c.tunnel(d+delta),delta<0?!state:!!state,route+' '+dir+' '+d)
    }
    for(const p of citySpans(c)){
      spans++
      for(const d of [p.from+.001,p.shore,p.farShore,p.to-.001])
        assert.equal(c.tunnel(d),false,route+' '+dir+' '+p.kind+' '+d)
    }
  }
  t.diagnostic(routes.length+' services, '+portals+' directional portal transitions, '+spans+' directional crossings')
})
