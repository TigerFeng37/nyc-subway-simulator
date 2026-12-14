import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {getTrainSpec,nycRoute,doorCentres,carLayout,stockChoices} from '../src/train/fleet.ts'
import {routeColor} from '../src/nyc-brand.ts'

const directory=process.env.TRAIN_MODELS ? pathToFileURL(process.env.TRAIN_MODELS+'/')
  : new URL('../public/models/trains/',import.meta.url)
const files=JSON.parse(await readFile(new URL('manifest.json',directory),'utf8'))

// Base equipment keys in src/train/fleet.ts; stockChoices adds the alternatives.
const fleetKeys=['G','M','Mb','H','T','C','Y','Z','N','F','A','I','S','E']
// Feed key, model, displayed route, cars, openings per side, clear inches.
const cases=[
  ['G','R211T','G',5,4,58],
  ['M','R160','M',8,4,50],
  ['Mb','R62A','6',6,3,50],
  ['H','R62','3',10,3,50],
  ['T','R188','7',11,3,54],
  ['C','R211A','C',10,4,58],
  ['Y','R142','2',10,3,54],
  ['Z','R68','D',8,4,50],
  ['N','R142A','4',10,3,54],
  ['F','R160','F',10,4,50],
  ['A','R211A','A',10,4,58],
  ['I','R143','L',8,4,50],
  ['S','R211S','SIR',5,4,58],
  ['E','R160','E',10,4,50],
  ['R46','R46','N',8,4,50],
  ['R68A','R68A','B',8,4,50],
  ['R160A','R160A','M',8,4,50],
  ['R160B','R160B','F',10,4,50],
  ['R179','R179','C',8,4,50]
]

test('each feed key selects an NYC train, service bullet and standard-gauge third rail',()=>{
  assert.deepEqual(new Set(cases.map(row=>row[0])),new Set([...fleetKeys,...Object.values(stockChoices).flat()]))
  assert.deepEqual(new Set(cases.map(row=>row[1])),new Set(Object.keys(files)))
  for(const [code,series,route,count,nDoors,inches] of cases){
    const train=getTrainSpec(code)
    assert.equal(train.series,series,code)
    assert.equal(train.count,count,code)
    assert.equal(nycRoute(code),route,code)
    assert.equal(train.band,parseInt(routeColor(route).slice(1),16),code)
    assert.equal(train.doors.length,nDoors,code)
    assert.equal(train.doorWidth,Math.round(inches*25.4)/1000,code)
    assert.equal(train.gauge,1.435,code)
    assert.equal(train.wire,0,code)
    assert.ok(train.height-train.floor>2.29,code)
    assert.ok(train.width>train.gauge+1,code)
  }
})

test('course dimensions and sliding distances match every exported cab and coach',async()=>{
  // Read the original node pivots and POSITION bounds before runtime batching.
  // nyc-models.test.mjs separately loads the full meshes and raycasts them.
  const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' expected near '+b)
  for(const [code,series] of cases)for(const variant of ['cab','coach']){
    const filename=files[series][variant]
    assert.equal(filename,series+'-'+variant+'.glb')
    const bytes=await readFile(new URL(filename,directory))
    const doc=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
    const f=getTrainSpec(code)
    const {length,width,thresholdWidth,height,floor,doorWidth,coachLeft}=f
    const doors=variant==='cab'?f.doors:f.coachDoors
    const banks=variant==='coach'&&coachLeft?{doorCentres:{L:coachLeft,R:doors}}:{}
    assert.deepEqual(doc.scenes[doc.scene].extras,{code:series,variant,length,width,thresholdWidth,height,floor,doorWidth,doors,...banks})
    for(const [side,s] of [['L',-1],['R',1]])for(const [i,z] of (banks.doorCentres?.[side]??doors).entries()){
      for(const [leaf,move] of [['a',-1],['b',1]]){
        const node=doc.nodes.find(n=>n.name==='door_'+side+(i+1)+'_'+leaf)
        assert.ok(node,filename)
        const [x,y,pivot]=node.translation
        close(x,s*(width/2-.05))
        close(y,floor+1.01)
        const bounds=doc.meshes[node.mesh].primitives.map(p=>doc.accessors[p.attributes.POSITION])
        const edges=bounds.flatMap(b=>[pivot+b.min[2],pivot+b.max[2]])
        const seam=move<0?Math.max(...edges):Math.min(...edges)
        close(seam,z)
        close(Math.max(...edges)-Math.min(...edges),doorWidth/2)
      }
    }
  }
})

test('reversing the trailing cab preserves doorway spacing and slide clearance',()=>{
  for(const [code] of cases)for(const dir of [-1,1])for(const side of [-1,1]){
    const t=getTrainSpec(code)
    const offsets=[]
    for(let car=0;car<t.count;car++){
      const center=(car-(t.count-1)*.5)*t.length
      const doors=doorCentres(t,car,side,dir)
      doors.forEach(z=>{
        assert.ok(Math.abs(z)+t.doorWidth<t.length/2,code)
        offsets.push(center+z)
      })
    }
    for(let j=1;j<offsets.length;j++)assert.ok(offsets[j]-offsets[j-1]>2*t.doorWidth,code)
  }
})

test('mutating one journey cannot change another using the same NYC class',()=>{
  const local=getTrainSpec('M')
  local.doors.fill(0)
  local.coachDoors.fill(0)
  local.series='test'
  assert.equal(getTrainSpec('M').series,'R160')
  assert.equal(getTrainSpec('E').doors[0],-6.02)
  assert.equal(getTrainSpec('E').coachDoors[0],-6.735)
  assert.throws(()=>getTrainSpec('X'),RangeError)
  assert.throws(()=>nycRoute('toString'),RangeError)
})

test('IRT A-car doors face one another and B/C openings alternate through both coupled sets',()=>{
  for(const [line,dir,order] of [['T',1,'ACBBBAABBBA'],['T',-1,'ABBBAABBBCA'],['Y',1,'ABBBAABBBA'],['N',-1,'ABBBAABBBA']]){
    const train=getTrainSpec(line)
    for(let i=0;i<train.count;i++){
      const {type,left,right,reversed}=carLayout(train,i,dir)
      assert.equal(type,order[i])
      assert.equal(reversed,order[i]==='A'&&i>0&&order[i-1]!=='A')
      if(type==='A'){
        assert.deepEqual(left,right)
        assert.equal(left[1],reversed?-.43:.43)
      }else{
        assert.deepEqual(left,[-5.39,-.43,4.53])
        assert.deepEqual(right,[-4.53,.43,5.39])
      }
    }
  }
})

test('A Division, 60 ft and 75 ft cars keep distinct full-scale envelopes',()=>{
  for(const [code,series] of cases){
    const f=getTrainSpec(code)
    const short=['R62','R62A','R142','R142A','R188'].includes(series)
    const long=['R46','R68','R68A'].includes(series)
    // The R143/R160 pitch is exactly 60 ft 6 in including coupling space.
    assert.equal(Math.round((f.length-.0889)/.3048),short?51:long?75:60,series)
    assert.equal(f.width<2.7,short,series)
    assert.ok(Math.abs(f.truckSpacing-(short?10.9728:long?16.4592:13.589))<1e-6,series)
    assert.equal(f.length>22,long,series)
    if(long)assert.equal(f.count*f.length,182.88)
  }
})

test('NYCT sheet dimensions distinguish car pitch, body and threshold widths',()=>{
  const inches=(value,expected)=>assert.ok(Math.abs(value-expected*.0254)<.00051,expected+' inches')
  for(const [code,series] of cases){
    const f=getTrainSpec(code)
    assert.ok(f.width<=f.thresholdWidth)
    if(f.length<16)inches(f.length,616)
    if(['R62','R62A'].includes(series)){
      inches(f.thresholdWidth,106+7/16)
      inches(f.length/2+f.doors[0],117.75+1.75)
      inches(f.length/2-f.doors.at(-1),116.75+1.75)
    }
    if(f.length>22 || series==='R143' || series.startsWith('R160')){
      inches(f.length,(f.length>22?896.5:722.5)+3.5)
      inches(f.thresholdWidth,120)
    }
    const pitch=f.length>22?218.25:series.startsWith('R62')?189:null
    if(pitch)for(const row of [f.doors,f.coachDoors]){
      for(let i=1;i<row.length;i++)inches(row[i]-row[i-1],pitch)
    }
  }
})

test('coupled units use the right car roles, offsets and reversed door banks',()=>{
  for(const [line,order] of [['I','ABBAABBA'],['R46','ABBAABBA'],['R160B','ABBBAABBBA'],
    ['R179','ABBAABBA'],['A','ABBBAABBBA'],['G','ABBBA'],['S','ABBBA']]){
    const train=getTrainSpec(line)
    for(let i=0;i<train.count;i++){
      const {type,left,right,reversed}=carLayout(train,i)
      assert.equal(type,order[i])
      assert.equal(reversed,(type==='A'&&i>0&&order[i-1]==='B')||(line==='R46'&&i%4===2))
      const doors=type==='A'?train.doors:train.coachDoors
      assert.deepEqual(right,reversed?doors.toReversed().map(z=>-z):doors)
      assert.deepEqual(left,right)
    }
  }
})
