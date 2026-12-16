// node scripts/union-study/check.mjs --walk
// node --experimental-vm-modules scripts/union-study/check.mjs
import assert from 'node:assert/strict'
import {worldArt} from '../art/world-files.mjs'
import {existsSync,readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import vm from 'node:vm'
import {stationData} from '../nyc-stations/datasets.mjs'

// Use the platform and camera implementations directly, without creating a
// WebGL context. Check the projections on the horizontal view axes.
function checkWalk(RailWorld,NYCPlatform){
  const model=Object.assign(Object.create(NYCPlatform.prototype),{
    decks:[{a:-10,z:10,left:-10,right:10}],openings:[],blocks:[]
  })
  for(const base of [.34,-.145])for(const side of [-1,1])for(const turn of [0,Math.PI/2,Math.PI,-1.2]){
    const angle=turn+side*base,co=Math.cos(angle),si=Math.sin(angle)
    for(const [key,forward,across] of [['W',-1,0],['A',0,-1],['S',1,0],['D',0,1]]){
      const eye={index:1,d:0,x:0,yaw:side*base}
      const camera=Object.assign(Object.create(RailWorld.prototype),{
        mode:'platform',sim:{stopped:true,current:{side}},platformEye:eye,
        stations:new Map([[1,{nyc:model}]]),rot:{x:turn},walked:0})
      camera.walk(forward,across)
      assert.ok(Math.abs(eye.d*co-eye.x*si+forward)<1e-6,key+' forward axis')
      assert.ok(Math.abs(eye.d*si+eye.x*co-across)<1e-6,key+' lateral axis')
    }
  }
  console.log('64 walking directions passed')
}

if(process.argv.includes('--walk')){
  const {RailWorld}=await import('../../src/scene/world.ts')
  const {NYCPlatform}=await import('../../src/scene/nyc-platform.ts')
  checkWalk(RailWorld,NYCPlatform)
}else{
  const html=readFileSync('artifacts/NYC-Subway-Simulator.html','utf8')
  for(const file of stationData){
    if(file==='nyc-map-platforms.json')continue
    const link=html.split('download="'+file+'" href="data:application/json;base64,')[1]
    assert.ok(link&&Buffer.from(link.split('"')[0],'base64').equals(readFileSync('src/data/'+file)),file)
  }
  const {imports}=JSON.parse(html.match(/<script type="importmap">(.+?)<\/script>/)[1])
  const modules=new Map()
  for(const [id,data] of Object.entries(imports)){
    const code=Buffer.from(data.split(',')[1],'base64').toString()
    modules.set(id,new vm.SourceTextModule(code,{identifier:id}))
  }
  const entry=html.match(/<script>import\('([^']+)'\)/)[1]
  await modules.get(entry).link(id=>modules.get(id))
  for(const mod of modules.values()){
    if(mod.identifier!==entry)await mod.evaluate()
  }
  const source=file=>modules.get('study/src/'+file+'.ts').namespace
  checkWalk(source('scene/world').RailWorld,source('scene/nyc-platform').NYCPlatform)
  const {Course}=source('course')
  const {unionJourney,unionTracks}=source('union')
  const paths=new Set()
  for(const [,path,compressed,packed] of html.matchAll(/data-path="([^"]+)" data-mime="[^"]+"( data-gzip)?>([^<]+)<\/script>/g)){
    const bytes=Buffer.from(packed,'base64')
    assert.ok((compressed?gunzipSync(bytes):bytes).equals(readFileSync('public'+path)),path)
    paths.add(path)
  }
  const {inspection}=modules.get('study/scripts/union-study/trip.js').namespace
  const {routes}=source('nyc-selection')
  const {stockOptions}=source('rolling-stock')
  for(const file of ['/data/nyc-buildings.bin','/data/nyc-districts.bin','/data/nyc-tidal.bin','/data/nyc12.bin',
    '/art/riverside-trees.png','/art/nyc-facades.png','/art/windscreen-grime.png','/art/side-window-grime.png',
    '/models/commuters.bin','/models/commuters.webp',
    ...worldArt.map(name=>'/art/nyc-'+name+'.webp'),
    '/materials/red_brick_03_Diffuse.jpg','/materials/red_brick_03_nor_gl.jpg','/materials/road_damaged_Diffuse.jpg',
    '/audio/rail.js','/audio/traction.js','/audio/pa.js','/audio/field.wav','/audio/regions.json','/audio/nyc.wav',
    '/audio/nyc.json','/audio/pa.wav','/audio/pa.json']){
    assert.ok(paths.has(file),'Missing offline asset '+file)
  }
  const served=new Set()
  let approaches=0
  for(const route of routes)for(const dir of [1,-1]){
    const {line}=unionJourney(route,dir,true,true)
    for(const {series} of stockOptions(line)){
      for(const variant of ['cab','coach'])assert.ok(paths.has('/models/trains/'+series+'-'+variant+'.glb'),series)
      const grid='/models/trains/lighting/'+series+'.bin'
      if(existsSync('public'+grid))assert.ok(paths.has(grid),grid)
    }
    const course=new Course(line,dir,unionTracks(line))
    for(const station of course.stations){
      const {id}=station.nyc
      served.add(id)
      const sim=inspection(course,route,id,station.index!==0)
      if(station.index){
        assert.ok(sim.phase==='driving'&&sim.remaining<=215)
        for(let i=0;i<5000&&sim.mode==='ride';i++)sim.step(.05)
        approaches++
      }
      assert.equal(sim.phase,'open')
      assert.equal(sim.current.index,station.index)
      assert.equal(sim.position,station.d)
      sim.useDoor();sim.step(4);assert.equal(sim.phase,'closed')
      sim.useDoor();sim.step(3);assert.equal(sim.phase,'open')
      const staticView=inspection(course,route,id)
      assert.equal(staticView.current,station)
    }
  }
  assert.equal(served.size,496)
  assert.equal(approaches,1669)
  console.log(modules.size,'linked modules,',paths.size,'matching assets,',served.size,'station records,',approaches,'approaches and door cycles passed')
}
