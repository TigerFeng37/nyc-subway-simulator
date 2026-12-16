// Test against npm run dev. Enter the game with the public route picker,
// start once at the landing, then walk and use the actual elevator panel.
// The test page exposes references without adding a debug API to the app.
import {chromium} from 'playwright'
import {existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const base='http://127.0.0.1:'+Number(process.env.PORT||5287)
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader'],...(
  process.env.CHROME?{executablePath:process.env.CHROME}:existsSync(chromium.executablePath())?{}:{channel:'chrome'})})
async function ride(line,id,code,mobile=false){
 const size=mobile?{width:390,height:844}:{width:1030,height:648}
 const page=await browser.newPage({viewport:size,hasTouch:mobile,isMobile:mobile,locale:'en-US'})
 page.setDefaultTimeout(65000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
 const report=async phase=>{
   const r=await page.evaluate(()=>({stage:window.rider?.stage,mode:window.rider?.world.mode,station:window.rider?.sim.current.nyc?.id,eye:window.rider?.world.platformEye,stageOfCar:window.car?.stage,floor:window.car?.floor,panel:window.car?.panel?.floor}))
   console.log(code,phase,JSON.stringify(r))
   if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+code+'-'+size.width+'-'+phase+'.jpg',quality:90})
 }
 try{
  if(page.routeWebSocket)await page.routeWebSocket('**',()=>{})
  await page.addInitScript(()=>localStorage.setItem('ts:prefs:v1',JSON.stringify({quality:'low',light:'day',muted:true,shake:false})))
  for(const [file,script] of [['game','const open=Game.prototype.open; Game.prototype.open=function(){window.rider=this;return open.call(this)}'],['scene/hub-lift','window.liftsAt=hubLifts'],['scene/hub-plan','window.positions={local,position}'],['scene/atlas-levels','window.levelsAt=stationLevels']]){
    await page.route('**/src/'+file+'.ts*',async route=>{
      const response=await route.fetch()
      await route.fulfill({response,body:(await response.text())+'\n'+script+'\n'})
    })
  }
  await page.goto(base+'/?line='+line+'&station='+id)
  await page.locator('[data-do="ride"]:visible').first().click()
  await page.waitForSelector('#game.on-foot',{timeout:100000})
  await page.waitForSelector('#loading',{state:'hidden',timeout:100000})
  await page.waitForFunction(()=>window.rider?.stage==='on'&&window.rider.world.canWalk)
  // Shader compilation can trigger the normal long-frame pause on
  // software WebGL. Use Resume Trip if the operating system stalls.
  await page.evaluate(()=>setInterval(()=>{
    if(window.rider.stage==='pause')document.querySelector('#pause-layer [data-act=resume]')?.click()
  },410))
  await page.keyboard.press('t')
  await page.keyboard.press('t')
  const desc=await page.evaluate(({id,code})=>{
    const {world:w,sim:s}=window.rider
    if(s.current.nyc.id!==id)throw Error('wrong stop '+s.current.nyc.id)
    const station=w.stations.get(s.current.index)
    const state=station.nyc.times?.state??window.levelsAt(station.batch)?.liftSite
    const {position,local}=window.positions
    const list=window.liftsAt(state)
    const car=window.car=list.find(l=>l.spec.code===code)
    if(!car)throw Error('missing '+code+' in '+list.map(c=>c.spec.code))
    const {axis,rise,travel=0,through,depth=2.902,labels}=car.spec
    const view=d=>{
      const p=position(axis,d,0,0)
      return state.main?local(state.main.axis,p):{d:p.v,x:p.u,height:p.h}
    }
    const eye=view(-1.22),target=view(.71)
    w.rot.x=w.rot.y=0
    w.platformEye={...eye,index:s.current.index,yaw:-Math.atan2(target.x-eye.x,target.d-eye.d),pitch:-.04}
    return {axis,rise,travel,through,depth,labels}
  },{id,code})
  await report('landing')
  await page.waitForFunction(()=>window.car.stage==='boarding')
  const panel=page.locator('.lift-destinations')
  async function move(key,until){
    await page.keyboard.down(key)
    try{await page.waitForFunction(until,null,{timeout:10500})}finally{await page.keyboard.up(key)}
  }
  if(!desc.labels||desc.labels.length===2){
    await move('w',()=>window.car.stage==='closing'||window.car.stage==='travelling')
    assert.equal(await panel.isVisible(),false)
    await page.waitForFunction(()=>window.car.stage==='travelling')
    await report('travel')
    await page.waitForFunction(()=>window.car.stage==='leaving')
  }else{
    await move('w',()=>!!window.car.panel)
    await page.keyboard.press('w',{delay:193})
    await panel.waitFor()
    const names=await panel.locator('button').allTextContents()
    assert.deepEqual(names,desc.labels.slice(1).reverse())
    const boxes=await panel.locator('button').evaluateAll(el=>el.map(b=>{
      const {x,y,width,height}=b.getBoundingClientRect()
      const free=document.elementFromPoint(x+width/2,y+height/2)===b
      return {x,y,width,height,free}
    }))
    for(const {x,y,width,height,free} of boxes)
      assert.ok(x>=0&&x+width<=size.width+.5&&y>=0&&y+height<=size.height+.5&&height>=44&&free,JSON.stringify(boxes))
    await report('panel')
    if(mobile)await panel.getByRole('button',{name:names[1]}).tap()
    else{
      await page.keyboard.press('e')
      assert.equal(await page.evaluate(()=>document.activeElement.textContent),names[0])
      await page.keyboard.press('ArrowRight')
      assert.equal(await page.evaluate(()=>document.activeElement.textContent),names[1])
      await page.keyboard.press('Enter')
    }
    await panel.waitFor({state:'hidden'})
    await page.waitForFunction(()=>window.car.stage==='travelling')
    await report('travel')
    await page.waitForFunction(name=>window.car.panel?.floor===name,names[1])
    await report('middle')
    const top=desc.labels.at(-1)
    await panel.getByRole('button',{name:top}).click()
    await page.waitForFunction(name=>window.car.panel?.floor===name,top)
  }
  await report('arrive')
  const height=await page.evaluate(()=>window.car.floor)
  assert.ok(Math.abs(height-desc.axis.h-desc.rise)<.002)
  await move(desc.through?'w':'s',()=>window.car.stage==='boarding')
  assert.equal(await panel.isVisible(),false)
  await report('out')
  assert.deepEqual(errors,[])
 }catch(e){await report('failed').catch(()=>{});console.error('errors',errors);throw e}
 finally{await page.close()}
}
try{
 for(const test of [['C','A45','EL339'],['C','A45','EL339',true],['4','415','EL101'],['4','621','EL126'],['7','726','EL601'],
  ['4','418','EL716'],['4','418','EL717X'],['5','418','EL717X',true],['4','418','EL718X'],['5','418','EL729X',true],
  ['R','R25','EL726X'],['W','R25','EL727X',true],
  ['1','137','EL336'],['2','137','EL337'],['3','137','EL338',true],
  ['1','138','EL712'],['1','138','EL713',true],['1','138','EL736'],
  ['4','418','EL728X'],['5','418','EL728X',true],
  ['2','229','EL732'],['3','229','EL732',true],['A','A38','EL719'],['C','A38','EL720',true],['A','A38','EL721'],
  ['F','F01','EL432'],['F','F01','EL433',true],
  ['E','G07','EL408'],['E','G07','EL409',true],
  ['E','G06','EL448X'],['J','G06','EL448X',true],['J','G06','EL449X'],['Z','G06','EL450X',true],
  ['E','G05','EL412'],['J','G05','EL412',true],
  ['E','G06','EL411'],['Z','G06','EL411',true],['J','G05','EL413'],['E','G05','EL413',true],
  ['F','F35','EL796'],['F','F35','EL797',true],
  ['A','A48','EL345'],['C','A48','EL346',true],
  ['A','A55','EL342'],['C','A55','EL343',true],
  ['A','A61','EL487'],['A2','A61','EL488',true],
  ['A2','A65','EL463'],
  ['4','631','EL205'],['6','631','EL206',true],['7','723','EL244'],
  ['6','635','EL217'],['L','L03','EL218'],['N','R20','EL219',true],['R','R20','EL220'],
  ['E','G08','EL438'],['R','G08','EL439',true],['F','F06','EL435',true],['E','F06','EL436']]){
   const key=test[2]+(test[3]?'m':'')
   if(process.argv.length<3||process.argv.includes(key))await ride(...test)
 }
}finally{await browser.close()}
