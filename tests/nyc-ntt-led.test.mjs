import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Mesh } from 'three'
import { getTrainSpec } from '../src/train/fleet.ts'
import { frontRoute, sideDestination, sideWidth } from '../src/train/nyc-displays.ts'
import { nycSigns } from '../src/train/nyc-signs.ts'
import { nttLed, nttMessages } from '../src/train/ntt-led.ts'
import { R160_PAGE_SECONDS } from '../src/train/r160-led.ts'

function panel(){
  const dots=[],boxes=[],labels=[]
  const context={
    beginPath(){},moveTo(){},fill(){},scale(){},save(){},restore(){},
    fillRect(x,y,w,h){
      if(!x&&!y&&w>=256)dots.length=boxes.length=labels.length=0
      boxes.push({x,y,w,h,color:this.fillStyle})
    },
    arc(x,y,r){dots.push({x,y,r,color:this.fillStyle})},
    fillText(label){labels.push(label)}
  }
  return {dots,boxes,labels,getContext:()=>context}
}

function paint(series,route,dest,express=false,sideMessage){
  const front=panel(),side=panel(),display={series,route,dest,express,sideMessage}
  frontRoute(front.getContext(),display)
  sideDestination(side.getContext(),display)
  assert.equal(side.boxes[0].w,sideWidth(series))
  assert.equal(front.boxes[0].w,256)
  assert.deepEqual(front.labels,[])
  return {front,side}
}

// Sample diode centres and recover each stroke from the bright cores.
function rows(board,width,height,x,y,pitch,color){
  const masks=Array(height).fill(0)
  for(const lamp of board.dots){
    if(lamp.color!==color||Math.abs(lamp.r-.32*pitch)>1e-6)continue
    const u=(lamp.x-x)/pitch+(width-1)/2
    const v=(lamp.y-y)/pitch+(height-1)/2
    if(u<-.01||v<-.01||u>=width||v>=height)continue
    assert.ok(Math.abs(u-Math.round(u))<1e-6&&Math.abs(v-Math.round(v))<1e-6)
    masks[Math.round(v)]|=1<<(width-1-Math.round(u))
  }
  return masks
}

test('red destination rings retain their large numerals behind the curved lens',()=>{
  for(const [series,route,expected] of [
    ['R142','2',[0x3fc,0x03c,0xfff]],['R142A','4',[0x01e,0x38e,0x00e]],
    ['R188','7',[0xfff,0x038,0x0e0]],['R143','L',[0xe00,0xe00,0xfff]],
    ['R179','C',[0x1f8,0xe00,0x1f8]]
  ]){
    assert.equal(nttLed(series),true)
    const {front}=paint(series,route,'Station 21')
    const glyph=rows(front,12,19,128,128,series==='R179'?7.72:7.26,'#ff6460')
    assert.deepEqual([glyph[0],glyph[9],glyph[18]],expected,series)
    const rim=front.dots.filter(lamp=>lamp.color==='#ff102b'&&Math.hypot(lamp.x-128,lamp.y-128)>100)
    assert.equal(rim.length,336)
    // The side of the wider B Division lens samples a clamped UV.
    assert.ok(front.dots.every(({x,y,r})=>Math.min(x,y,256-x,256-y)>r+2))
  }
  for(const series of ['R62A','R68','R160B','R211T'])assert.equal(nttLed(series),false)
})

test('IRT side cells carry a separate large route, twenty red or olive sockets and backlit lettering',()=>{
  for(const [series,route,dest,text] of [
    ['R142','2','Flatbush Avenue–Brooklyn College','TO FLATBUSH AV'],
    ['R142A','4','Woodlawn','TO WOODLAWN'],['R188','7','Flushing–Main St','MAIN ST']
  ]){
    const {side}=paint(series,route,dest)
    const cells=side.boxes.filter(b=>b.color===(series==='R188'?'#262719':'#3c2018'))
    assert.equal(cells.length,20)
    const letters=side.boxes.filter(b=>b.color==='#ffda58')
    const lit=cells.map(cell=>letters.some(({x,w})=>x>=cell.x&&x+w<=cell.x+cell.w))
    const offset=Math.round((20-text.length)/2)
    assert.deepEqual(lit,Array.from({length:20},(_,i)=>(text[i-offset]??' ')!==' '))
    assert.deepEqual(side.labels,[])
    assert.equal(side.boxes.some(b=>b.color==='#ffce2c'),series!=='R188')
  }
})

test('the R188 changes both illuminated rims while its stepped amber 7 stays lit',()=>{
  for(const [route,express,diamond] of [['7',false,false],['7',true,true],['7X',false,true]]){
    const {front,side}=paint('R188',route,'Main St',express)
    const outline=side.dots.filter(lamp=>lamp.color===(diamond?'#ff3221':'#4cff97'))
    assert.equal(outline.length,diamond?144:172)
    const top=front.dots.filter(l=>l.color==='#ff102b'&&l.y<24&&Math.abs(l.x-128)>16)
    assert.equal(top.length===0,diamond)
    for(const lamp of outline){
      const x=Math.abs(lamp.x-63),y=Math.abs(lamp.y-64)
      const radius=diamond?x+y:Math.hypot(x,y)
      assert.ok(Math.min(Math.abs(radius-54),Math.abs(radius-57.75))<1e-6)
    }
    assert.deepEqual(rows(side,10,14,63,64,3.27,'#fff088'),
      [1023,1023,3,3,12,12,48,48,192,192,192,192,192,192])
  }
})

test('R143 and R179 amber boards have different lamp pitches and row counts',()=>{
  for(const [series,route,nx,ny,pitch] of [['R143','L',112,8,4.26],['R179','C',144,9,4.28]]){
    const {side}=paint(series,route,'1')
    assert.deepEqual(side.labels,[])
    const glyph=rows(side,12,ny+11,38,64,pitch,'#fff088')
    assert.equal(glyph[0],route==='L'?0xe00:0x1f8)
    assert.equal(glyph.at(-1),route==='L'?0xfff:0x1f8)
    assert.deepEqual(rows(side,4,ny,289.5,64,428/nx,'#fff088'),
      [6,14,...Array(ny-3).fill(6),15])
    assert.equal(side.dots.filter(l=>l.x>72&&(l.color==='#fff088'||l.color==='#27241b')).length,nx*ny)
  }
})

test('service pages follow the selected route and preserve off-network terminals',()=>{
  for(const [series,route,dest,express,expected] of [
    ['R142','2','Wakefield – 241 Street',true,['TO WAKEFIELD-241 ST','7 AV EXPRESS','BRONX LOCAL']],
    ['R142A','4','Crown Heights–Utica Av',true,['CROWN HTS-UTICA','LEXINGTON AV EXP','EASTERN PKWY EXP']],
    ['R188','7X','Main St',true,['MAIN ST','FLUSHING EXP']],
    ['R188','7','34 St–Hudson Yards',false,['34 ST-HUDSON YARDS','FLUSHING LCL']],
    ['R143','L','Canarsie–Rockaway Pkwy',false,['CANARSIE','ROCKAWAY PKWY','14 ST LOCAL']],
    ['R143','L','Broadway Junction',false,['BWAY JUNCTION','14 ST LOCAL']],
    ['R179','C','Euclid Av',false,['EUCLID AV','8 AV LOCAL','FULTON ST LCL']]
  ])assert.deepEqual(nttMessages(series,route,dest,express),expected)
  for(const [series,route,limit] of [['R142','2',20],['R179','C',14]]){
    const dest='North International Airport Terminal 2'
    const pages=nttMessages(series,route,dest,false)
    assert.ok(pages.every(p=>p.length<=limit))
    assert.equal(pages.pop(),'LOCAL')
    assert.equal(pages.join('').replaceAll(' ',''),dest.toUpperCase().replaceAll(' ',''))
    // Characters outside the LED font fall back to the printed overlay.
    const {side}=paint(series,route,'Café 21')
    assert.deepEqual(side.labels,['CAFÉ 21'])
    assert.ok(!side.boxes.some(b=>b.color==='#ffda58'))
    assert.ok(!side.dots.some(d=>d.x>72&&d.color==='#fff088'))
  }
})

test('simulator and passing trains share a single timed page across both sides',t=>{
  globalThis.document={createElement:panel}
  t.after(()=>{delete globalThis.document})
  for(const [code,destination] of [['Y','Flatbush Av'],['N','Woodlawn'],['T','Main St'],['I','8 Av'],['R179','Euclid Av']]){
    for(const lowDetail of [false,true]){
      const stops=[{name:'origin',en:'Origin'},{name:'terminal',en:destination}]
      const spec=getTrainSpec(code),car=new Group()
      const signs=nycSigns(spec,'terminal','21S',stops,{calls:stops,lowDetail,type:code==='T'?'Express':'Local'})
      const [front,a,b]=['sign_front_route','sign_side_destination','sign_side_destination001'].map(name=>{
        const obj=new Mesh()
        obj.name=name
        car.add(obj)
        return obj
      })
      signs.bind(car,0)
      const side=a.material.map
      assert.equal(side,b.material.map)
      assert.equal(side.image.width,sideWidth(spec.series)*(lowDetail?1:2))
      const version=side.version,routeVersion=front.material.map.version
      const image=()=>JSON.stringify([side.image.boxes,side.image.dots])
      const first=image()
      signs.update('origin',false,R160_PAGE_SECONDS-.01)
      assert.equal(side.version,version)
      signs.update('origin',false,R160_PAGE_SECONDS)
      assert.equal(side.version,version+1)
      assert.notEqual(image(),first)
      signs.update('terminal',true,9)
      const held=image()
      assert.notEqual(held,first)
      signs.update('terminal',true,27)
      assert.equal(side.version,version+2)
      assert.equal(image(),held)
      signs.update('origin',false,0)
      assert.equal(image(),first)
      assert.deepEqual(side.image.labels,[])
      assert.equal(front.material.map.version,routeVersion)
      signs.dispose()
    }
  }
})
