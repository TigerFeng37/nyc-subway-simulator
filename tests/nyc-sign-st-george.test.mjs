import assert from 'node:assert/strict'
import {test} from 'node:test'
import {fixture} from './atlas-station.mjs'

for(const dir of [-1,1])test('St George keeps both trains on their shared island, direction '+dir,t=>{
  const {nyc,batch,keys}=fixture(t,'S31','SIR',dir)
  const [active,...idle]=nyc.decks
  const faces=({panels})=>[panels.clock,panels.clockReverse]
  const screens=new Set(idle.flatMap(faces))
  assert.equal(idle.length,5)
  for(const key of faces(active)){
    assert.ok(keys.has(key)&&!screens.has(key),'live clock must belong to the occupied island')
  }
  for(const key of screens)assert.ok(keys.has(key))
  const texture=key=>batch.kit.material(key).map
  nyc.update(0,0,122,false,0)
  const idleVersions=()=>Array.from(screens,key=>texture(key).version)
  const baseline=idleVersions()
  const activeFaces=faces(active).map(key=>{
    const tex=texture(key),words=[],arrows=[]
    const ctx=new Proxy({fillText:s=>words.push(s),scale:(x,y)=>{if(y===1)arrows.push(x)}},
      {get:(p,k)=>p[k]??(()=>ctx)})
    tex.image.getContext=()=>ctx
    return {tex,words,arrows}
  })
  // Explicit track lists override open doors, including an empty track.
  const inbound={uptown:['NYCSIR'],downtown:[]}
  const empty={uptown:[],downtown:[]}
  for(const [player,counter,reported] of [[1,0],[1,1],[0,1],[0,0],
    [dir<0?1:0,dir>0?1:0,inbound],[0,0,empty]]){
    const versions=activeFaces.map(({tex})=>tex.version)
    for(let i=0;i<2;i++){
      if(reported)nyc.update(1,1,122,true,0,0,reported)
      else nyc.update(player,counter,122,!!player,0)
    }
    for(const [i,{tex,words,arrows}] of activeFaces.entries()){
      assert.equal(tex.version,versions[i]+1,'unchanged arrivals must not redraw')
      assert.equal(words.filter(s=>s==='Now').length,player+counter)
      assert.equal(words.includes('Last stop'),!!(dir<0?player:counter))
      assert.ok(words.includes('Tottenville'))
      if(player||counter){
        const side=(player?1:-1)*(i?-1:1)
        assert.deepEqual(arrows,[side,-side],'each row must point to its own track')
      }
      words.length=arrows.length=0
    }
    assert.deepEqual(idleVersions(),baseline,'other islands must keep their scheduled times')
  }
  nyc.update(0,0,182,false,0)
  assert.deepEqual(idleVersions(),baseline.map(v=>v+1),'scheduled clocks must still count down')
})

for(const [id,route] of [['247','2'],['M23','J']])test(id+' has independent side-platform clocks despite matching destinations',t=>{
  const {nyc,batch,keys}=fixture(t,id,route,1)
  const clocks=nyc.decks.map(({panels})=>{
    assert.ok(keys.has(panels.clock))
    return batch.kit.material(panels.clock).map
  })
  const versions=()=>clocks.map(tex=>tex.version)
  nyc.update(0,0,122,false,0)
  const [a,b]=versions()
  nyc.update(1,0,122,true,0)
  assert.deepEqual(versions(),[a+1,b])
  nyc.update(1,1,122,true,0)
  assert.deepEqual(versions(),[a+1,b+1])
})
