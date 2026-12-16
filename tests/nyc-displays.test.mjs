import assert from 'node:assert/strict'
import test from 'node:test'
import {Group,Mesh} from 'three'
import {getTrainSpec,nycRoute} from '../src/train/fleet.ts'
import {nycSigns} from '../src/train/nyc-signs.ts'
import {frontDestination,sideDestination,r46Messages,R46_PAGE_SECONDS} from '../src/train/nyc-displays.ts'
import {unionJourney} from '../src/union.ts'
import {R160_PAGE_SECONDS,r160Messages} from '../src/train/r160-led.ts'
import {R211_PAGE_SECONDS,r211Lines,r211Legend} from '../src/train/r211-led.ts'

const stops=Array.from({length:22},(_,i)=>({name:'stop-'+i,en:'Station '+i,code:String(i)}))

function fixture(t,code,run={},labelsForRun=stops){
  const car=new Group(),spec=getTrainSpec(code)
  const sampled=[]
  const panels=['sign_side_destination','sign_side_destination2','sign_front_route']
  if(/^R(46|62A?|68A?)$/.test(spec.series)){
    panels.push('sign_side_destination_in','rider_map')
    if(spec.series.startsWith('R62'))panels.push('sign_end_route','strip_map','display_door')
  }else{
    panels.push('display_door','display_aisle')
    if(spec.series.startsWith('R211'))panels.push('sign_front_destination')
    else if(!['R142','R143'].includes(spec.series))panels.push('strip_map')
    if(spec.series==='R143')panels.push('display_ad')
  }
  for(const name of panels){
    const node=new Mesh()
    node.name=name
    car.add(node)
  }
  globalThis.Path2D=class {}
  globalThis.document={createElement(){
    const labels=[],dots=[],strokes=[],colors=[],print=[],cells=[]
    const ctx=new Proxy({
      fillRect(x,y,w,h){
        // Only a full panel clear starts a repaint. A rotated tick mark
        // may also begin at its local origin.
        if(!x&&!y&&w>=100&&h>=60)labels.length=dots.length=strokes.length=colors.length=print.length=cells.length=0
        colors.push(this.fillStyle)
        if(this.fillStyle==='#25271d')cells.push({x,y,w,h})
      },
      fill(){colors.push(this.fillStyle)},
      stroke(){strokes.push(this.strokeStyle)},
      fillText(str,x,y){labels.push(str);print.push({str,x,y,color:this.fillStyle})},
      // Stand in for a single lit pixel of the offscreen font raster.
      getImageData(x,y,w,h){
        sampled.push(labels.at(-1))
        const data=new Uint8ClampedArray(w*h*4)
        data[3]=255
        return {data}
      },
      arc(x,y,r){dots.push({x,y,r,color:this.fillStyle})}
    },{get:(o,k)=>o[k]??(()=>{})})
    return {labels,dots,colors,strokes,print,cells,getContext:()=>ctx}
  }}
  const signs=nycSigns(spec,labelsForRun.at(-1).name,'21S',labelsForRun,{calls:labelsForRun,...run})
  signs.bind(car,0)
  t.after(()=>{
    signs.dispose()
    delete globalThis.document
    delete globalThis.Path2D
  })
  const map=name=>car.getObjectByName(name).material.map
  return {signs,map,sampled,labels:name=>map(name).image.labels}
}

// Read the lit diodes themselves. The R160 route and Latin text do not use
// browser fonts, so the regular fillText spy cannot see them.
function frontLamp(image,col,row){
  return image.dots.some(d=>d.r===7*.32&&d.x===2+(col+.5)*7&&d.y===2+(row+.5)*7)
}
function sideGlyph(image,start){
  const rows=Array(11).fill(0)
  for(const {x,y,r} of image.dots){
    if(r!==3.75*.32)continue
    const col=(x-108)/3.75-.5-start,row=(y-39.625)/3.75-1.5
    if(col>=0&&col<7)rows[row]|=64>>col
  }
  return rows
}

test('all 16 car classes bind the right route, terminal and matching faces of each sign',async t=>{
  for(const code of ['R46','H','Mb','Z','R68A','Y','N','I','T','M','E','F','R160A','R160B','R179','A','G','S']){
    await t.test(getTrainSpec(code).series,t=>{
      const {map,labels,signs}=fixture(t,code)
      assert.equal(map('sign_side_destination'),map('sign_side_destination2'))
      const r160=getTrainSpec(code).series.startsWith('R160')
      const earlyLED=['Y','N','T','I','R179'].includes(code)
      if(r160){
        const front=map('sign_front_route').image
        assert.deepEqual([frontLamp(front,18,9),frontLamp(front,21,26)],
          {E:[true,true],F:[true,false],M:[false,false]}[nycRoute(code)])
        assert.ok(frontLamp(front,18,18))
      }else if(earlyLED){
        assert.ok(map('sign_front_route').image.colors.includes('#ff102b'))
        assert.equal(labels('sign_front_route').length,0)
      }else if(getTrainSpec(code).series.startsWith('R211')){
        const front=map('sign_front_route').image
        assert.deepEqual(front.labels,[])
        assert.ok(front.colors.includes({A:'#167eea',G:'#74d343',S:'#159fff'}[code]))
        assert.ok(front.dots.some(d=>d.color==='#fffff5'))
      }else assert.ok(labels('sign_front_route').includes(nycRoute(code)))
      const roll=['H','Mb','Z','R68A'].includes(code)
      const side=map('sign_side_destination').image
      if(code==='R46'){
        signs.update('stop-1',true)
        // The LCD draws STATION 21 as cells, never as browser text.
        assert.deepEqual(side.labels,[])
        assert.ok(side.cells.length>0)
      }else if(r160){
        // STATION 21 occupies the central ten slots.
        assert.deepEqual(sideGlyph(side,27),[62,127,99,96,124,62,15,3,99,127,62])
        assert.deepEqual(sideGlyph(side,108),[12,28,60,12,12,12,12,12,12,62,62])
      }else if(earlyLED){
        assert.ok(side.colors.includes(code==='I'||code==='R179'?'#ffb12f':'#ffda58'))
      }else if(roll)assert.ok(side.labels.includes('Station 21'))
      else{
        assert.deepEqual(side.labels,[])
        assert.ok(side.colors.includes({A:'#144ae0',G:'#74d343',S:'#159fff'}[code]))
        assert.deepEqual(side.dots.filter(d=>d.x>126),r211Dots('Station 21',true))
      }
      if(roll){
        const [a,b,disc]=side.print
        const inside=map('sign_side_destination_in').image
        assert.notEqual(inside,side)
        assert.deepEqual(inside.labels,side.labels)
        assert.equal(side.print[0].x-inside.print[0].x,133,'route drum left on platform, right in saloon')
        if(code==='H'||code==='Mb')assert.equal(map('sign_end_route'),map('sign_front_route'))
        assert.equal(a.str,'Station 0')
        assert.equal(b.str,'Station 21')
        assert.equal(a.x,b.x)
        assert.ok(a.y<b.y)
        assert.equal(disc.str,nycRoute(code))
      }
      const ratio=r160?5.2:['H','Mb'].includes(code)?3.5:['Y','N','T'].includes(code)?5:['A','G','S'].includes(code)?2.8:4
      assert.ok(Math.abs(side.width/side.height-ratio)<.005)
    })
  }
})

test('R160 programs abbreviate terminals, respect off-network service and fit the fixed matrix',()=>{
  assert.equal(r160Messages('F','Coney Island','LOCAL',['Lexington Av/63 St'])[1],'6 AV LOCAL/63 ST')
  assert.equal(r160Messages('M','Metropolitan Av','LOCAL',['Lexington Av–53 St'])[1],'6 AV LOCAL/53 ST')
  for(const [route,dest,pages] of [
    ['E','World Trade Center',['WORLD TRADE CTR','8 AV LOCAL','QUEENS BLVD EXP']],
    ['E','Jamaica Center–Parsons/Archer',['JAMAICA CENTER','8 AV LOCAL','QUEENS BLVD EXP']],
    ['E','Jamaica Center–York College',['JAMAICA CENTER','8 AV LOCAL','QUEENS BLVD EXP']],
    ['M','Middle Village–Metropolitan Av',['METROPOLITAN AV','6 AV LOCAL','QUEENS BLVD LCL']],
    ['M','Forest Hills - 71 Avenue',['FOREST HLS-71 AV','6 AV LOCAL','QUEENS BLVD LCL']],
    ['F','Jamaica–179 St',['JAMAICA-179 ST','6 AV LOCAL','QUEENS BLVD EXP']],
    ['FX','Coney Island–Stillwell Av',['CONEY ISLAND','6 AV LOCAL','QUEENS BLVD EXP','CULVER EXPRESS']],
    ['FX','Hoboken',['HOBOKEN','EXPRESS']],
    ['E','Kingsbridge-heights-annex',['KINGSBRIDGE-','HEIGHTS-ANNEX','LOCAL']]
  ]){
    const actual=r160Messages(route,dest,route==='FX'?'EXPRESS':'LOCAL')
    assert.deepEqual(actual,pages)
    assert.ok(actual.every(p=>p.length<=16))
  }
})

test('R160 side pages advance independently of FIND, hold LAST STOP and update on passing trains',async t=>{
  for(const lowDetail of [false,true])await t.test(lowDetail?'traffic':'player',t=>{
    const {map,signs}=fixture(t,'R160B',{lowDetail,type:'Express'})
    const side=map('sign_side_destination'),front=map('sign_front_route')
    const initial=side.version,routeVersion=front.version
    // The sharp corner of the diamond clears a lamp on the circular rim.
    assert.ok(!frontLamp(front.image,29,29))
    assert.ok(frontLamp(front.image,17,1))
    const route=()=>side.image.dots.filter(d=>d.x<97&&d.r===4*.32)
    const fixed=route()
    assert.ok(fixed.length>0)
    signs.update('stop-1',false,R160_PAGE_SECONDS-.01)
    assert.equal(side.version,initial)
    signs.update('stop-2',false,R160_PAGE_SECONDS)
    assert.equal(side.version,initial+1)
    // EXPRESS begins with E.
    assert.deepEqual(sideGlyph(side.image,41),[127,127,96,96,126,126,96,96,96,127,127])
    assert.deepEqual(fixed,route())
    signs.update('stop-21',false,5)
    assert.equal(side.version,initial+1)
    signs.update('stop-21',true,5)
    assert.deepEqual(sideGlyph(side.image,32),[96,96,96,96,96,96,96,96,96,127,127]) // L
    signs.update('stop-21',true,10)
    assert.equal(side.version,initial+2)
    signs.update('stop-0',true,0)
    // Leaving the terminal restores STATION 21, then pages on to EXPRESS.
    assert.deepEqual(side.image.labels,[])
    assert.deepEqual(sideGlyph(side.image,27),[62,127,99,96,124,62,15,3,99,127,62]) // S
    signs.update('stop-0',false,R160_PAGE_SECONDS)
    assert.deepEqual(sideGlyph(side.image,41),[127,127,96,96,126,126,96,96,96,127,127]) // E
    assert.equal(front.version,routeVersion)
  })
})

test('FIND pins ten stops, cycles five, advances the window and releases stale slots',async t=>{
  for(const code of ['M','R160A','R160B','R179']){
    await t.test(code,t=>{
      const {signs,map,labels}=fixture(t,code)
      const lamps=()=>map('display_aisle').image.dots.filter(d=>d.x>112&&d.r===2.1)
      const first=lamps()
      assert.ok(first.length>40)
      const stations=()=>labels('display_door').filter(s=>s.startsWith('Station '))
      const names=(i,n)=>stops.slice(i,i+n).map(s=>s.en)
      assert.deepEqual(stations(),names(0,15))
      assert.ok(labels('display_door').includes('This Is'))
      assert.equal(map('display_door').image.print.find(p=>p.str==='Station 1').color,
        '#ffbf42')
      const page=map('display_door'),version=page.version
      signs.update('stop-0',true,4.5)
      assert.equal(page.version,version)
      signs.update('stop-0',true,5)
      assert.deepEqual(stations(),[...names(0,10),...names(15,5)])
      signs.update('stop-0',true,10)
      assert.deepEqual(stations(),[...names(0,10),...names(20,2)])
      signs.update('stop-20',false,12)
      assert.deepEqual(stations(),names(20,2))
      assert.ok(labels('display_door').includes('Next Stop'))
      assert.ok(lamps().length>40)
      assert.notDeepEqual(lamps(),first)
    })
  }
})

test('R188 printed overlay keeps skipped stations on the map and blanks unused LED sockets',t=>{
  const {signs,map,labels}=fixture(t,'T',{type:'Express',calls:[stops[0],stops[9],stops[21]]})
  const screen=map('display_door')
  const sockets=()=>screen.image.dots.filter(d=>d.y===108&&d.r===4.6)
  const lit=()=>screen.image.dots.filter(d=>d.y>105&&d.y<108)
  assert.equal(sockets().length,64)
  assert.equal(lit().length,3)
  signs.update('stop-9',false,35)
  assert.equal(lit().length,2)
  signs.update('stop-9',false,35.6)
  assert.equal(lit().length,1)
  signs.update('stop-9',true,35.6)
  assert.equal(lit().length,2)
  assert.deepEqual(labels('display_door'),stops.map(s=>s.en))
  assert.equal(map('sign_front_route').image.dots.some(d=>d.r===121),false)
})

test('R211 uses one wide door LCD for the route, station row and destination',t=>{
  const {signs,map,labels,sampled}=fixture(t,'A')
  const stationRow=map('display_door')
  signs.update('stop-4',false,10)
  assert.ok(labels('display_door').includes('Station 4'))
  assert.ok(labels('display_door').includes('Station 21'))
  assert.equal(stationRow.image.width,6*stationRow.image.height)
  const version=stationRow.version
  signs.update('stop-4',false,11)
  assert.equal(version,stationRow.version)
  signs.update('stop-4',true,11)
  assert.ok(labels('display_door').includes('THIS IS'))
  assert.ok(labels('display_door').includes('Station 5'))
  assert.ok(labels('display_door').includes('New York City Transit'))
  signs.update('stop-4',false,12)
  assert.ok(labels('display_door').includes('NEXT STOP'))
  assert.ok(labels('display_door').includes('Station 4'))
  assert.deepEqual(sampled,[])
  for(const name of ['sign_front_destination','sign_side_destination']){
    assert.deepEqual(labels(name),[])
    const side=name==='sign_side_destination'
    assert.deepEqual(map(name).image.dots.filter(d=>!side||d.x>126),r211Dots('Station 21',side))
  }
})

test('R143 inward LED courtesy board shares no texture with the outward destination',t=>{
  const {map,signs}=fixture(t,'I')
  const inside=map('display_ad'),outside=map('sign_side_destination')
  assert.notEqual(inside,outside)
  const panel=inside.image
  assert.equal(panel.width/panel.height,5)
  for(const color of ['#ff4121','#a2ef39','#ffae34'])assert.ok(panel.colors.includes(color))
  const lamps=()=>panel.dots.filter(d=>d.r===1.62||d.r===1.34)
  assert.equal(lamps().length,160*32)
  const still=inside.version,before=lamps()
  signs.update('stop-1',true,6)
  assert.equal(inside.version,still,'station changes leave the courtesy page intact')
  const exterior=outside.version
  signs.update('stop-1',true,7.5)
  assert.notDeepEqual(lamps(),before)
  assert.equal(inside.version,still+1)
  assert.equal(outside.version,exterior)
  signs.update('stop-1',true,15)
  assert.deepEqual(lamps(),before)
})

test('R62 3 rolls keep both boroughs and the same terminal order in either direction',t=>{
  const {map}=fixture(t,'H')
  for(const dest of ['Harlem–148 St','New Lots Av']){
    for(const inward of [true,false]){
      const image=map('sign_side_destination').image
      sideDestination(image.getContext('2d'),{series:'R62',route:'3',family:'roll',origin:'72 St',dest},inward)
      assert.deepEqual(image.labels,['148 St-Lenox Term, Manhattan','New Lots Avenue, Brooklyn','3'])
      assert.equal(image.print[0].x,inward?9:142)
    }
  }
})

test('Union Square local roll keeps the 6 terminals in both directions and the trip on the guide',async t=>{
  const stops=unionJourney('6',1,false).line.stops
  for(const list of [stops,stops.toReversed()])await t.test(list.at(-1).name,t=>{
    const {labels}=fixture(t,'Mb',{},list)
    for(const area of ['sign_side_destination','sign_side_destination_in']){
      assert.deepEqual(labels(area),['Pelham Bay Park','Bronx','Brooklyn Bridge','Manhattan','6'])
    }
    assert.ok(labels('strip_map').includes(list.at(-1).name))
  })
})

test('R46 Broadway LCD cycles together inside and outside without changing the system map',async t=>{
  const stops=unionJourney('N',1,false).line.stops
  for(const list of [stops,stops.toReversed()])await t.test(list.at(-1).name,t=>{
    const {signs,map}=fixture(t,'R46',{type:'Express'},list)
    const pages=r46Messages('N',list.at(-1).name,list,true)
    assert.deepEqual(pages,[list===stops?'TO CONEY ISLAND':'TO DITMARS BLVD','BROADWAY EXP','VIA SEA BEACH'])
    const outer=map('sign_side_destination'),inner=map('sign_side_destination_in')
    const guide=map('rider_map'),version=guide.version
    assert.ok(guide.image.labels.includes('New York City Subway'))
    const first=outer.image.cells.slice()
    for(const i of [1,2,3]){
      signs.update(list[1].name,false,R46_PAGE_SECONDS*i)
      assert.deepEqual(outer.image.cells,inner.image.cells)
      assert.equal(outer.version,inner.version)
      if(i===3)assert.deepEqual(outer.image.cells,first)
      else assert.notDeepEqual(outer.image.cells,first)
      assert.equal(guide.version,version)
    }
  })
})

test('R46 lights two yellow LCD fields inside the dark housing',t=>{
  const {map}=fixture(t,'R46')
  const {colors,cells}=map('sign_side_destination').image
  assert.equal(colors.filter(c=>c==='#ffe63f').length,2)
  const columns=Array(59).fill(0)
  // The ten glyphs of STATION 21 are centered in the destination strip.
  for(const {x,y,w,h} of cells){
    if(x<64)continue
    const i=Math.round((x-282)/(w/.84)+29.5-.08)
    const bit=Math.round((y-44)/(h/.84)-.58)
    columns[i]|=1<<bit
  }
  assert.deepEqual(columns.slice(0,5),[38,73,73,73,50]) // S
  assert.deepEqual(columns.slice(-5),[0,66,127,64,0]) // 1
  assert.ok(cells.some(({x,h})=>x<64&&h>7))
})

test('R62A and R188 indicate local and express service independently of the route color',async t=>{
  for(const code of ['Mb','T','N'])for(const type of ['Local','Express']){
    await t.test(getTrainSpec(code).series+' '+type,t=>{
      const {map}=fixture(t,code,{type})
      const {strokes,labels,colors}=map('sign_side_destination').image
      const lamp=type==='Local'?'#4cff97':'#ff3221'
      if(code==='Mb'){
        assert.equal(strokes.at(-1),lamp)
        assert.ok(labels.includes(nycRoute(code)))
      }else{
        assert.equal(colors.includes(lamp),code==='T')
        assert.ok(colors.includes('#ffda58'))
        assert.equal(colors.includes('#ffce2c'),code==='N')
      }
    })
  }
})

test('Staten Island displays SI, with a red diamond on express trips',async t=>{
  for(const type of ['Local','Express'])await t.test(type,t=>{
    const {map}=fixture(t,'S',{type})
    const header=map('display_door').image
    assert.ok(header.labels.includes('SIR'))
    assert.ok(header.labels.includes(type))
    for(const key of ['sign_front_route','sign_side_destination']){
      const {labels,colors,dots}=map(key).image
      assert.deepEqual(labels,[])
      assert.equal(colors.includes('#ff3026'),type==='Express')
      assert.equal(colors.includes('#159fff'),type==='Local')
      const front=key==='sign_front_route',cx=front?128:63,cy=front?128:64
      const pitch=front?4:3.875,radius=front?31:15
      const field=dots.filter(d=>d.color===(type==='Express'?'#ff3026':'#159fff'))
      assert.ok(field.length>200)
      for(const {x,y} of field){
        const u=Math.abs(x-cx)/pitch,v=Math.abs(y-cy)/pitch
        assert.ok((type==='Express'?u+v:Math.hypot(u,v))<=radius)
      }
      // SI has a full-height vertical I separated from the curved S.
      const lit=dots.filter(d=>d.color==='#fffff5'&&d.x<cx+radius*pitch)
      const rows=new Set(lit.map(d=>d.y))
      const last=Math.max(...lit.map(d=>d.x))
      assert.equal(lit.filter(d=>d.x===last).length,rows.size)
      assert.ok(lit.some(d=>d.x<cx))
    }
  })
})

function r211Dots(dest,side=false){
  const dots=[]
  for(const [kind,xy,r,color] of r211Legend(dest,side)){
    if(kind!=='diodes')continue
    for(let i=0;i<xy.length;i+=2)dots.push({x:xy[i],y:xy[i+1],r,color})
  }
  return dots
}

test('R211 high sign separates numbered terminals and splits Tottenville on both boards',()=>{
  assert.deepEqual(r211Lines('Inwood–207 St'),['INWOOD','207 ST'])
  assert.deepEqual(r211Lines('St George'),['ST GEORGE'])
  assert.deepEqual(r211Lines('Tottenville'),['TOTTEN-','VILLE'])
  const labels=[],rows=new Set()
  const c={fillText:s=>labels.push(s),arc(x,y){if(this.fillStyle==='#fffff5')rows.add(y)},
    beginPath(){},moveTo(){},fillRect(){},fill(){}}
  frontDestination(c,{family:'lcd',dest:'Inwood–207 St'})
  assert.equal(rows.size,24)
  assert.ok(Math.abs(Math.min(...rows)+Math.max(...rows)-128)<.01)
  assert.deepEqual(labels,[])
  rows.clear()
  frontDestination(c,{family:'lcd',dest:'St George'})
  assert.equal(rows.size,16)
  assert.ok(Math.abs(Math.min(...rows)+Math.max(...rows)-128)<.01)
  assert.deepEqual(labels,[])
})

test('R211 destination and service pages use fixed grids with lit and unlit lenses',()=>{
  for(const side of [false,true])for(const name of [
    'Inwood–207 St','8 Av Express','Jamaica Center–Parsons/Archer','Ozone Park–Lefferts Blvd','LAST STOP'
  ]){
    const pitch=side?2.375:4,width=side?96:128,cx=side?242:256
    const lamps=r211Dots(name,side).filter(d=>d.r<pitch/2)
    assert.equal(lamps.length,width*32)
    assert.ok(lamps.some(d=>d.color==='#fffff5'))
    const cells=new Set()
    for(const {x,y} of lamps){
      const col=(x-cx)/pitch+(width-1)/2,row=(y-64)/pitch+15.5
      assert.ok(Number.isInteger(col)&&col>=0&&col<width)
      assert.ok(Number.isInteger(row)&&row>=0&&row<32)
      cells.add(row*width+col)
    }
    assert.equal(cells.size,width*32)
  }
})

test('R211 side service pages keep the route lit and the high display steady on every variant',async t=>{
  for(const [code,route] of [['A','Q'],['G','G'],['S','SIR']])await t.test(route,t=>{
    const {signs,map}=fixture(t,code,{route,lowDetail:true})
    const high=map('sign_front_destination'),side=map('sign_side_destination')
    const version=high.version,initial=side.version
    const badge=()=>side.image.dots.filter(d=>d.x<126)
    const first=badge()
    if(route==='Q'){
      assert.ok(first.some(d=>d.color==='#F6BC26'))
      assert.ok(!first.some(d=>d.color==='#fffff5'))
    }
    signs.update('stop-1',false,R211_PAGE_SECONDS-.01,false)
    assert.equal(side.version,initial)
    signs.update('stop-1',false,R211_PAGE_SECONDS,false)
    assert.equal(side.version,initial+1)
    assert.equal(high.version,version)
    assert.deepEqual(badge(),first)
    assert.deepEqual(side.image.dots.filter(d=>d.x>126),r211Dots('Local',true))
  })
})

test('R211 destination displays switch to LAST STOP together, including traffic',t=>{
  for(const lowDetail of [true,false]){
    const {map,signs}=fixture(t,'A',{lowDetail})
    const high=map('sign_front_destination'),side=map('sign_side_destination')
    const version=high.version
    signs.update('stop-21',false)
    assert.equal(high.version,version)
    for(const at of [true,false]){
      signs.update('stop-21',at)
      const terminal=at?'LAST STOP':'Station 21'
      assert.deepEqual(high.image.dots,r211Dots(terminal))
      assert.deepEqual(side.image.dots.filter(d=>d.x>126),r211Dots(terminal,true))
      assert.equal(high.version,side.version)
    }
  }
})
