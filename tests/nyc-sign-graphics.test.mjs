import assert from 'node:assert/strict'
import {test} from 'node:test'
import {mockKit} from './nyc-render-helpers.mjs'
import {Batch,fitPanel} from '../src/scene/geometry.ts'
import {field,height,red,white,wrap} from '../src/scene/nyc-sign-graphics.ts'
import {chooseTrack,controlEntry,exitSign,flushingDirections,gateArrow,heraldApproach,timesSquare,unionSigns} from '../src/scene/union-signs.ts'
import {sasDirections,sasExit,sasStairs} from '../src/scene/nyc-sign-sas.ts'
import {concoursePair} from '../src/scene/union-gallery-signs.ts'
import {passageBoard} from '../src/scene/nyc-sign-passages.ts'
import {wayfinding} from '../src/scene/union-stairs.ts'
import {legend} from '../src/scene/shuttle-signs.ts'

// Record the painted objects in panel inches. The deterministic letter
// metrics exercise the same measured layout as the browser, independent
// of the fonts installed on a particular test host.
function trace(t,route='6'){
  const kit=mockKit(t)
  const b=new Batch({dir:1,line:{code:'NYC'+route}},kit)
  const after=[]
  globalThis.document={createElement(){
    const marks=[],stack=[]
    let x=0,y=0,k=1
    const canvas={marks,getContext:()=>ctx}
    const ctx=new Proxy({
      measureText:text=>({width:text.length*50,actualBoundingBoxAscent:71}),
      save:()=>stack.push([x,y,k]),
      restore:()=>{[x,y,k]=stack.pop()},
      scale:(a,z)=>{assert.equal(Math.abs(a),z);k*=z},
      translate:(a,z)=>{x+=a*k;y+=z*k},
      rotate:angle=>marks.push({angle,x,y}),
      fillText:(text,a,z,maxWidth)=>marks.push({text,x:x+a*k,y:y+z*k,center:y,maxWidth}),
      fillRect:(a,z,w,h)=>marks.push({color:ctx.fillStyle,x:x+a*k,y:y+z*k,w:w*k,h:h*k})
    },{get:(obj,key)=>obj[key]??(()=>{})})
    return canvas
  }}
  const marks=key=>{
    const c=kit.material(key).map.image
    const inch=c.height/height
    return c.marks.map(m=>{
      const result={...m}
      for(const k of ['x','y','w','h','center'])if(k in m)result[k]=Math.round(100*m[k]/inch)/100
      return result
    })
  }
  const text=key=>marks(key).filter(m=>m.text).map(m=>m.text)
  t.after(()=>{b.dispose();for(const other of after)other.dispose()})
  return {kit,b,marks,text,after}
}

test('the enamel grid includes the 1½ inch top rail, ⅛ inch rule and a 12 inch field',t=>{
  const {b,marks}=trace(t)
  const full=marks(gateArrow(b,'14 Street',0,false))
  const compact=marks(legend(b,'east'))
  for(const [plate,width] of [[full,24],[compact,12]]){
    const rule=plate.find(m=>m.color===white)
    assert.equal(rule.y,1.5)
    assert.ok(Math.abs(rule.h-.125)<.006)
    const exit=plate.find(m=>m.color===red)
    assert.equal(exit.w,width)
    assert.ok(Math.abs(exit.y-field)<.006)
    assert.equal(exit.h,12)
    assert.ok(plate.filter(m=>m.text).every(m=>m.maxWidth===undefined),'use measured type, never stretch it')
  }
  const left=marks(gateArrow(b,'Broadway',-1,false))
  const right=marks(gateArrow(b,'Broadway',1,false))
  assert.ok(left.find(m=>m.angle<0).x<left.find(m=>m.text==='Exit').x)
  assert.ok(right.find(m=>m.angle>0).x>right.find(m=>m.text==='Broadway').x)
  assert.ok(!marks(exitSign(b,'Broadway')).some(m=>'angle' in m))
})

test('Times Square two-way connections use only an arrow and full-size route modules on both faces',t=>{
  const {b,marks,text}=trace(t,'1')
  for(const [link,routes,feet] of [['to-A27','ACE',4],['to-R16','NQRW',5],['to-725','7',4]]){
    const pair=concoursePair(b,'to-127',link)
    assert.equal(pair.width,feet*.3048)
    assert.equal(pair.height,13.625*.0254)
    for(const [key,r] of [[pair.front,'123'],[pair.back,routes]]){
      assert.deepEqual(text(key),[...r])
      const face=marks(key)
      assert.equal(face.find(m=>m.color===white).w,feet*12)
      assert.deepEqual(face.filter(m=>'angle' in m),[{angle:0,x:6,y:7.63}])
      assert.deepEqual(face.filter(m=>m.text).map(m=>[m.x,m.center]),[...r].map((_,i)=>[18+12*i,7.63]))
    }
  }
  assert.equal(concoursePair(b,'to-725').width,2*.3048)
  const single=concoursePair(b,'to-127')
  assert.equal(single.width,4*.3048)
  assert.equal(single.back,undefined)
  assert.deepEqual(text(single.front),[...'123'])
  for(const [link,end] of [['to-902','Grand Central'],['to-901','Times Square']]){
    const pair=concoursePair(b,'to-127',link)
    assert.equal(pair.width,6*.3048)
    assert.deepEqual(text(pair.back),['S','42 Street Shuttle','to '+end])
    assert.deepEqual(text(pair.front),[...'123'])
  }
})

test('a shared L island has one center disc and exchanges destinations on its other face',t=>{
  const {b,marks}=trace(t,'L')
  for(const eastRight of [true,false]){
    const m=marks(chooseTrack(b,'L03',true,eastRight))
    const bullets=m.filter(m=>m.text==='L')
    assert.equal(bullets.length,1)
    assert.equal(bullets[0].x,48)
    assert.equal(m.find(m=>m.text==='8 Av').x<48,eastRight)
    assert.equal(m.find(m=>m.text==='East Side').x>48,eastRight)
    assert.deepEqual(m.filter(m=>m.angle).map(m=>m.angle),[-Math.PI/2,Math.PI/2])
  }
})

test('Grand Central shares a single 7 between both tracks and keeps the present-day terminals on short panels',t=>{
  const {b,marks,text}=trace(t,'7')
  for(const right of [true,false]){
    const wide=flushingDirections(b,right)
    const west=['Times Square &','34 St–Hudson Yards'],east=['Main Street–','Flushing, Queens']
    assert.deepEqual(text(wide),right?[...west,'7',...east]:[...east,'7',...west])
    assert.deepEqual(marks(wide).filter(m=>m.angle).map(m=>m.angle),[-Math.PI/2,Math.PI/2])
    const short=fitPanel(b,wide,2.56,.431)
    const copy=text(short)
    assert.equal(copy.length,6)
    assert.ok(copy.includes('Hudson Yards')&&copy.includes('Queens'))
    assert.equal(copy.indexOf('Queens')>copy.indexOf('Hudson Yards'),right)
    assert.ok(!copy.includes('7'))
  }
  for(const [line,trains] of [['Flushing Line','7'],['4 Avenue','DNR'],['7 Avenue','123']]){
    assert.deepEqual(text(wayfinding(b,line,trains)),[...trains])
  }
  assert.ok(text(wayfinding(b,'Exit 4 Avenue')).includes('4 Avenue'))
  const landing=fitPanel(b,wayfinding(b,'Exit Grand Central Terminal|Metro-North, LIRR','S456'),132,height)
  assert.deepEqual(text(landing),['Exit','Grand Central Terminal','Metro-North, LIRR','S','4','5','6'])
  const discs=marks(landing).filter(m=>m.text?.length===1)
  assert.ok(discs.slice(1).every(m=>m.center===discs[1].center&&m.center>discs[0].center))
})

test('Times Square exit stairs lead with the street and keep lettered routes ahead of the numbered group',t=>{
  const {b,marks,text}=trace(t,'N')
  for(const [passage,order] of [['times-east','S123'],['times-west','ACE7']]){
    const {routes}=passageBoard(passage)
    const board=wayfinding(b,'Exit 42 St & Broadway',routes)
    assert.deepEqual(text(board),['Exit','42 St &','Broadway',...order])
    const discs=marks(board).filter(m=>m.text?.length===1)
    const letters=discs.filter(m=>/[A-Z]/.test(m.text))
    const numbers=discs.filter(m=>/[1-7]/.test(m.text))
    assert.ok(letters.every(m=>m.center===letters[0].center))
    assert.ok(numbers.every(m=>m.center===numbers[0].center))
    assert.ok(letters[0].center<numbers[0].center)
  }
})

test('the boarding edge, stair return and street stair communicate distinct choices',t=>{
  const {b,marks,text}=trace(t)
  const panels=unionSigns(b,'635',false)
  assert.ok(text(panels.local).includes('6'))
  assert.deepEqual(text(panels.express).filter(v=>/^[45]$/.test(v)),['4','5'])
  const local=dir=>marks(panels.stairReturn(dir)).find(m=>m.text==='6').x
  assert.ok((local(true)-42)*(local(false)-42)<0)
  const stair=wayfinding(b,'Exit 14 St & Broadway','NQRW','',true)
  assert.equal(marks(stair).find(m=>'angle' in m).angle,Math.PI)
  const lift=text(wayfinding(b,'To mezzanine','','EL218'))
  assert.equal(lift.join(' '),'Elevator to mezzanine')
  assert.ok(!text(stair).includes('Elevator'))
})

test('42 Street keeps all eight transfers and the elevator together across both faces',t=>{
  const {b,marks,text}=trace(t,'N')
  for(const northRight of [true,false]){
    const key=timesSquare(b,northRight)
    const rows=marks(key)
    const at=word=>rows.find(m=>m.text===word).x
    assert.equal(at('42 Street')>at('40 Street'),northRight)
    assert.equal(at('Elevator to')>at('40 Street'),northRight)
    const bullets=rows.filter(m=>m.text?.length===1)
    assert.equal(bullets.map(m=>m.text).join(''),'ACES1237')
    assert.ok(bullets.every((m,i)=>!i||m.y===bullets[0].y&&m.x>bullets[i-1].x))
    assert.deepEqual(rows.filter(m=>m.color===red).map(m=>m.w),[12,12])
    const symbol=rows.find(m=>m.w===4.6&&m.h===4.6)
    assert.equal(symbol.color,white)
    assert.ok(symbol.y>bullets[0].y&&symbol.x<at('Elevator to'))
  }
  assert.ok(marks(heraldApproach(b)).some(m=>m.color==='#1155a0'&&m.w===4.26))
  assert.deepEqual(text(heraldApproach(b)),['Exit','34 St, 35 St & Bway','PATH Penn Station MSG','B','D','F','M'])
})

test('the shuttle has a one-row entry, three-row Times Sq transfer and two-row Grand Central transfer',t=>{
  const {b,marks,text}=trace(t,'S')
  const entry=controlEntry(b,'NQRWS1237','',10)
  const map=key=>marks(key).filter(m=>m.text?.length===1)
  assert.deepEqual(text(entry),['Entry',...'NQRWS1237'])
  for(const [key,routes,rows] of [[entry,'NQRWS1237',1],[legend(b,'times'),'NQRW1237ACE',3],
    [legend(b,'east'),'4567',2],[legend(b,'sixth'),'BDFM',1]]){
    const bullets=map(key)
    assert.equal(bullets.map(m=>m.text).join(''),routes)
    assert.equal(new Set(bullets.map(m=>m.center)).size,rows)
  }
  assert.deepEqual(text(legend(b,'track4')),['Track','4'])
  assert.deepEqual(text(legend(b,'night')),['S','42 Street Shuttle','to Grand Central','except late nights','Late nights','take','7'])
})

test('the center of a Second Avenue exit stays clear for the live display',t=>{
  const {b,marks,text}=trace(t,'Q')
  for(const [id,offset,name] of [['Q03',-22,'72 Street 69 Street 2 Avenue'],['Q04',-71,'83 Street & 2 Avenue'],
    ['Q05',70,'96 Street & 2 Avenue']]){
    const key=sasExit(b,id,offset)
    assert.equal(text(key).join(' '),'Exit '+name)
    const ink=marks(key).filter(m=>m.text)
    assert.ok(ink.every(m=>m.x<42||m.x>82))
  }
  assert.deepEqual(text(sasStairs(b,'Q05')),['Q','Downtown & Brooklyn'])
  for(const right of [true,false]){
    const first=['Uptown to','96 Street'],second=['Downtown &','Brooklyn']
    const back=sasDirections(b,'Q03',right,true)
    assert.deepEqual(text(back),right?[...second,...first]:[...first,...second])
    const well=marks(back).find(m=>m.color==='#070708')
    assert.ok(marks(back).filter(m=>m.text).every(m=>m.x<well.x||m.x>well.x+well.w))
    assert.deepEqual(text(sasDirections(b,'Q05',right,true)),right?['Track 1','Track 2']:['Track 2','Track 1'])
  }
  assert.deepEqual(text(unionSigns(b,'Q03',false).local).slice(-3),
    ['Broadway Express','To Coney Island–Stillwell Avenue','Late Nights Broadway Local'])
})

test('a fitted sign reflows once per opening and releases its textures with the final station',t=>{
  const {b,kit,after,text}=trace(t)
  const make=owner=>gateArrow(owner,'Lexington Avenue & 59 Street',-1,false,'456')
  const key=make(b),size=kit.material(key).map.image
  assert.equal(fitPanel(b,key,7*12,height),key)
  const fit=fitPanel(b,key,5*12,height)
  assert.notEqual(fit,key)
  assert.equal(kit.material(fit).map.image.width,960)
  assert.equal(size.width,1344)
  assert.equal(text(fit).join(' '),text(key).join(' '))
  const other=new Batch(b.course,kit)
  after.push(other)
  assert.equal(fitPanel(other,make(other),5*12,height),fit)
  b.dispose()
  assert.ok(kit.has(key)&&kit.has(fit))
  other.dispose()
  assert.ok(!kit.has(key)&&!kit.has(fit))
})

test('a final street suffix and articles stay with their names',()=>{
  const p={measureText:s=>({width:s.length*55,actualBoundingBoxAscent:71})}
  for(const name of ['125 St','Lexington Av','Times Sq','The Bronx','via 42 St','St Lawrence']){
    assert.deepEqual(wrap(p,name,8,4),[name])
  }
})


test('a compact exit keeps airport guidance, the intersection and the subway transfers',t=>{
  const {b,marks,text}=trace(t)
  const sign=gateArrow(b,'Roosevelt Av & Broadway',0,false,'EFMR',['Q70 to LaGuardia Airport','bus'])
  assert.equal(marks(sign).find(m=>m.color===red).w,12)
  assert.equal(text(sign).join(' '),'Exit Roosevelt Av & Broadway Q70 to LaGuardia Airport E F M R')
})

test('the return face in a narrow stairway keeps both destinations and circular routes',t=>{
  const {b,marks,text}=trace(t)
  const sign=fitPanel(b,chooseTrack(b,'R11',true,true),62,height)
  assert.deepEqual(text(sign).filter(s=>s.length===1),['N','R','W'])
  assert.match(text(sign).join(' '),/Downtown & Brooklyn/)
  assert.ok(text(sign).includes('Queens'))
  assert.deepEqual(marks(sign).filter(m=>m.angle).map(m=>m.angle),[-Math.PI/2,Math.PI/2])
})
