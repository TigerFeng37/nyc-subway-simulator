import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {routes} from '../src/nyc-services.ts'
import {Course} from '../src/course.ts'
import {Simulation} from '../src/simulation.ts'
import {unionTracks} from '../src/union.ts'
import {carLayout,doorCentres} from '../src/train/fleet.ts'
import {walkAlong} from '../src/scene/aisle.ts'
import {frontFile} from '../src/train-front.ts'
import {canChangeStock,selectStock,stockOptions} from '../src/rolling-stock.ts'
import {callsAt,canBoard,changeLine,complex,departure,directionName,featuredStations,findTrips,initialTrip,itinerary,lineGrid,nycNetwork,stationSign,variants} from '../src/trip-planner.ts'

test('an unlinked visit leaves both the line and origin open for selection',()=>{
  const net=nycNetwork()
  for(const query of ['', '?lang=en', '?dir=-1&stock=R142', '?line=Unknown&station=bad'])
    assert.equal(initialTrip(net,query),undefined)
  for(const line of Object.values(net))
    assert.deepEqual(changeLine(undefined,line),initialTrip(net,'?line='+line.code.slice(3)))
  const {line,index}=findTrips(net,undefined,'Hudson Yards').stations[0]
  assert.equal(line.stops[index].code,'726')
  assert.equal(initialTrip(net,'?station=L03').line,net.NYCL)
})

test('featured stations have distinct previews and playable departures, including the through loop',()=>{
  const net=nycNetwork(),picks=featuredStations(net),origins=new Set()
  for(const {trip,caption} of picks){
    const {line,start,dir}=trip,id=line.stops[start].code
    assert.equal(net[line.code],line)
    assert.ok(caption)
    origins.add(id)
    const preview=readFileSync('public/art/stations/'+id+'.webp')
    assert.equal(preview.toString('ascii',8,12),'WEBP')
    const sim=new Simulation(new Course(line,dir,unionTracks(line)),trip,'ride')
    assert.equal(sim.current.stop.code,id)
    if(id==='640'){
      assert.equal(line,net.NYC6)
      assert.ok(sim.cityHall)
    }else{
      assert.ok(canBoard(line,start,dir))
      assert.notEqual(sim.target.stop.code,id)
    }
  }
  assert.ok(origins.has('640'))
  assert.equal(origins.size,picks.length)
})

test('the directory covers every pattern, and switching lines follows the physical complex',()=>{
  const net=nycNetwork()
  assert.deepEqual(Object.keys(net),routes.map(r=>'NYC'+r))
  const services=lineGrid.flatMap(key=>variants(net['NYC'+key])??[key])
  assert.deepEqual(services.sort(),[...routes].sort())
  const plan=initialTrip(net,'?line=6&station=635')
  assert.equal(plan.line,net.NYC6)
  assert.equal(plan.line.stops[plan.start].code,'635')
  assert.deepEqual(stationSign(plan.line.stops[plan.start]),['14 Street','Union|Square'])
  const l=changeLine(plan,net.NYCL)
  assert.equal(l.line.stops[l.start].code,'L03')
  assert.equal(changeLine(l,net.NYC6).start,plan.start)
  assert.equal(initialTrip(net,'?line=R&station=635').line.stops[initialTrip(net,'?line=R&station=635').start].code,'R20')
  assert.equal(initialTrip(net,'?line=L&dir=-1').dir,-1)
  for(const line of Object.values(net)){
    assert.equal(departure(line,0,-1).dir,1)
    assert.equal(departure(line,line.stops.length-1,1).dir,-1)
    for(const dir of [1,-1])for(const [i,stop] of line.stops.entries()){
      const journey=departure(line,i,dir)
      const steps=itinerary(journey)
      assert.ok(steps.length>1,line.code+' '+stop.code)
      assert.equal(steps[0].index,i)
      assert.equal(steps.at(-1).index,journey.dir===1?line.stops.length-1:0)
      assert.ok(directionName(line,i,journey.dir))
      if(journey.dir===1)assert.ok(!steps.some(s=>line.stops[s.index].code==='H01'))
    }
  }
})

test('search handles station abbreviations, named complexes, branches and similarly named stops',()=>{
  const net=nycNetwork()
  for(const [q,id] of [['Union Square','635'],['14th Street Union Square','635'],['Times Square','127'],
    ['Grand Central','631'],['Bedford Avenue','L08'],['14','635'],['L03','L03']]){
    const {line,index}=findTrips(net,net.NYC6,q).stations[0]
    assert.equal(line.stops[index].code,id,q)
  }
  const rows=findTrips(net,net.NYC6,'23 Street').stations
  const groups=rows.map(({line,index})=>complex(line.stops[index]))
  assert.ok(groups.length>=4)
  assert.equal(new Set(groups).size,groups.length)
  assert.deepEqual(findTrips(net,net.NYC6,'station').stations,[])
  const at=net.NYCA.stops[net.NYCA.home]
  const paths=callsAt(net,at).map(c=>c.line.code)
  assert.ok(paths.includes('NYCA')&&paths.includes('NYCA2'))
  const {lines,linesFirst}=findTrips(net,net.NYCL,'6X')
  assert.equal(linesFirst,true)
  assert.equal(lines[0],net.NYC6X)
})

const options={
  J:'R179-8 R143-8',Z:'R179-8 R143-8',
  '1':'R62A-10 R142-10','6':'R62A-10 R142-10','6X':'R62A-10 R142-10',
  A:'R211A-10 R211T-10 R179-10 R46-8',A2:'R211A-10 R211T-10 R179-10 R46-8',
  C:'R211A-10 R211T-10 R179-8 R46-8',M:'R160-8 R179-8 R160A-8',
  F:'R160-10 R179-10 R160B-10',FX:'R160-10 R179-10 R160B-10',
  G:'R211T-5 R211A-5',E:'R160-10 R211A-10',B:'R68A-8 R46-8 R68-8',D:'R68-8 R46-8',
  N:'R46-8 R68-8',Q:'R46-8 R211A-10 R68-8',W:'R46-8 R68-8'
}

test('only compatible assignments are selectable, including by link, and every cab front exists',()=>{
  const net=nycNetwork(),images=new Set()
  for(const line of Object.values(net)){
    const id=line.code.slice(3),choices=stockOptions(line)
    assert.equal(canChangeStock(line),Object.hasOwn(options,id))
    assert.deepEqual(choices[0],line.train)
    assert.equal(choices.map(t=>t.series+'-'+t.count).join(' '),options[id]??line.train.series+'-'+line.train.count)
    for(const train of choices){
      assert.equal(train.band,Number.parseInt(line.color.slice(1),16))
      const files=[1,-1].map(dir=>frontFile({...line,train},dir))
      assert.equal(files[0]!==files[1],train.series.startsWith('R211'))
      for(const file of files)images.add(file)
    }
  }
  for(const file of images){
    const image=readFileSync(new URL('../public/art/front/'+file,import.meta.url))
    assert.equal(image.toString('ascii',8,12),'WEBP',file)
    assert.ok(image.length>10000&&image.length<120000,file)
  }
  assert.equal(initialTrip(net,'?line=Q&stock=r211a').line.train.series,'R211A')
  assert.equal(initialTrip(net,'?line=L&stock=R46').line.train.series,'R143')
  assert.equal(selectStock(net,net.NYC7,'R211T'),false)
  assert.equal(selectStock(net,net.NYCSIR,'R211A'),false)
})

test('changing stock keeps the selected station, color, family, path and active game independent',()=>{
  const net=nycNetwork(),plan=initialTrip(net,'?line=A2&station=A27&dir=-1')
  const live={...plan.line},station=live.stops[plan.start]
  const before=callsAt(net,station)
  assert.equal(selectStock(net,plan.line,'R179'),true)
  assert.equal(live.train.series,'R211A')
  assert.equal(plan.dir,-1)
  assert.equal(plan.line.path,live.path)
  assert.equal(plan.line.stops[plan.start],station)
  assert.equal(callsAt(net,station),before)
  assert.equal(net.NYCA.model,'R179')
  assert.equal(net.NYCA2.model,'R179')
  assert.equal(net.NYCC.model,'R211A')
  assert.notEqual(net.NYCA.train,net.NYCA2.train)
  assert.equal(net.NYCA.train.number,'3010')
  assert.ok(findTrips(net,plan.line,'R179').lines.includes(plan.line))
  assert.equal(selectStock(net,net.NYCA,'R211A'),true)
  assert.equal(net.NYCA2.train.series,'R211A')
  assert.equal(selectStock(net,net.NYC6X,'R142'),true)
  assert.equal(net.NYC6.model,'R142')
  assert.equal(net.NYC1.model,'R62A')
  assert.equal(selectStock(net,net.NYCF,'R179'),true)
  assert.equal(net.NYCFX.model,'R179')
})

test('factory R160 interiors are available on their assigned services alongside the retrofit',()=>{
  const net=nycNetwork()
  assert.ok(selectStock(net,net.NYCM,'R160A'))
  assert.ok(selectStock(net,net.NYCFX,'R160B'))
  assert.deepEqual([net.NYCM,net.NYCF,net.NYCFX].map(line=>[line.train.series,line.train.count]),
    [['R160A',8],['R160B',10],['R160B',10]])
  assert.equal(net.NYCE.train.series,'R160')
  assert.equal(selectStock(net,net.NYCM,'R160B'),false)
  assert.ok(selectStock(net,net.NYCF,'R160'))
  assert.equal(net.NYCFX.train.series,'R160')
})

test('J and Z accept the R143 without replacing the scheduled R179 or changing the L',()=>{
  for(const route of ['J','Z']){
    const net=nycNetwork(),other=route==='J'?'Z':'J'
    const line=net['NYC'+route]
    assert.equal(line.train.series,'R179')
    const plan=initialTrip(net,'?line='+route+'&stock=R143')
    assert.equal(plan.line.train.series,'R143')
    assert.equal(plan.line.train.count,8)
    assert.equal(frontFile(plan.line,1),'R143-'+route+'.webp')
    assert.equal(net['NYC'+other].train.series,'R179')
    assert.equal(net.NYCL.train.series,'R143')
    assert.equal(selectStock(net,line,'R179'),true)
    assert.equal(line.train.series,'R179')
  }
})

test('outermost door openings fit the modeled platform spans in both directions for all stock choices',()=>{
  const net=nycNetwork()
  for(const line of Object.values(net)){
    if(!canChangeStock(line))continue
    const tracks=unionTracks(line)[line.code]
    for(const train of stockOptions(line))for(const [i,track] of tracks.entries()){
      const reach=(train.count-1)*train.length/2+train.doorWidth/2
      for(const {side,span,nyc} of track.stops){
        const first=-doorCentres(train,0,side,i?-1:1)[0]
        const last=doorCentres(train,train.count-1,side,i?-1:1).at(-1)
        assert.ok(reach+Math.max(first,last)<=span/2,line.code+' '+nyc.id+' '+train.series)
      }
    }
  }
})

test('open gangways connect only cars in the same R211T five-car unit',()=>{
  const net=nycNetwork()
  selectStock(net,net.NYCA,'R211T')
  const spec=net.NYCA.train
  const train={length:spec.length,openGangway:true,layout:Array.from({length:spec.count},(_,i)=>carLayout(spec,i))}
  assert.equal(walkAlong(train,0,1000).car,4)
  assert.equal(walkAlong(train,9,-1000).car,5)
  assert.equal(walkAlong(train,4,1000).z,spec.length/2-2.92)
  assert.equal(walkAlong(train,5,-1000).z,-spec.length/2+2.9)
  assert.equal(walkAlong(train,2,11).car,3)
  assert.equal(walkAlong(train,8,-11).car,7)
})

test('the York College rename keeps the former Parsons/Archer search and all three trains',()=>{
  const net=nycNetwork()
  for(const term of ['York College','Parsons/Archer','Jamaica Center - York College']){
    const {line,index}=findTrips(net,undefined,term).stations[0]
    const stop=line.stops[index]
    assert.equal(stop.code,'G05')
    assert.match(stop.name,/York College/)
    assert.deepEqual(stationSign(stop),['Jamaica Center','York College'])
    assert.deepEqual(callsAt(net,stop).map(c=>c.line.code).sort(),['NYCE','NYCJ','NYCZ'])
  }
})
