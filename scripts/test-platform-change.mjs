// PORT=... node scripts/test-platform-change.mjs against a local app server.
// Use only visible controls. Catch a restart even if its loading screen
// disappears again before Playwright polls for the new destination.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
const base='http://127.0.0.1:'+Number(process.env.PORT||5287)
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader'],...(
  process.env.CHROME?{executablePath:process.env.CHROME}:existsSync(chromium.executablePath())?{}:{channel:'chrome'})})
async function ride(line,id,mobile=false){
  const size=mobile?{width:390,height:844}:{width:1280,height:760}
  const page=await browser.newPage({viewport:size,isMobile:mobile,hasTouch:mobile,locale:'en-US'})
  page.setDefaultTimeout(30000)
  const errors=[],requests=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,280))})
  page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])})
  page.on('request',r=>{
    const path=new URL(r.url()).pathname
    if(/^\/(models|materials|audio|art|data)\//.test(path)&&!path.includes('/front/'))requests.push(path)
  })
  await page.addInitScript(()=>localStorage.setItem('ts:prefs:v1',JSON.stringify({quality:'low',light:'day',muted:true,shake:false})))
  const shot=async name=>{
    if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+line+'-'+size.width+'-'+name+'.jpg',quality:91})
  }
  const button=page.locator('.board-train')
  const wait=page.locator('.change-trains')
  const press=key=>page.keyboard.press(key)
  const use=(locator,key)=>mobile?locator.tap():press(key)
  const open=route=>button.locator('[aria-label="'+route+'"]').waitFor({timeout:15000})
  const check=async()=>{
    assert.ok(await page.evaluate(()=>window.firstCanvas===document.querySelector('#view')&&
      !window.restarted&&!window.lost&&!window.firstCanvas.getContext('webgl2').isContextLost()))
    assert.deepEqual(errors,[])
    assert.deepEqual(requests.filter((path,i)=>requests.indexOf(path)<i),[],'already loaded assets requested again')
  }
  // A new formation may stop with a coupler directly across from the
  // original door. Use the same distance guidance as a walking rider.
  const walkToDoor=async()=>{
    await page.waitForFunction(()=>document.querySelector('#phase').textContent.startsWith('Doors open'))
    if(await button.isVisible())return
    const guide=await page.locator('#meters').innerText()
    assert.match(guide,/Open door [↑↓←→]/)
    const key=guide.includes('↑')?'w':guide.includes('↓')?'s':guide.includes('←')?'a':'d'
    await page.keyboard.down(key)
    try{await button.waitFor({timeout:4000})}finally{await page.keyboard.up(key)}
  }
  const board=async route=>{
    await open(route)
    const car=(await button.innerText()).match(/Car \d+/)[0]
    const before=requests.length
    await use(button,'e')
    await page.waitForSelector('[data-view=passenger][aria-pressed=true]')
    assert.equal(await page.locator('#car-id').innerText(),car)
    assert.equal(await page.locator('.trip-title .route-bullet').getAttribute('aria-label'),route)
    await check()
    console.log('Boarded',route,car,'additional requests:',requests.slice(before))
  }
  const alight=async()=>{
    await use(page.locator('#alight'),'e')
    await page.waitForSelector('#game.on-foot')
    await button.waitFor()
  }
  const moveAcross=async target=>{
    if(mobile){
      const pad=await page.locator('.walk-pad').boundingBox()
      await page.mouse.move(pad.x+pad.width*.12,pad.y+pad.height*.5)
      await page.mouse.down()
    }else await page.keyboard.down('a')
    try{await target.waitFor({timeout:10500})}
    finally{if(mobile)await page.mouse.up();else await page.keyboard.up('a')}
  }
  const faster=async()=>{await press('t');await press('t')}
  try{
    await page.goto(base+'/?line='+line+'&station='+id)
    await page.locator('[data-do="ride"]:visible').first().click()
    await page.waitForSelector('#view',{timeout:60000})
    await page.waitForSelector('#loading',{state:'hidden',timeout:120000})
    await page.evaluate(()=>{
      const canvas=window.firstCanvas=document.querySelector('#view')
      canvas.addEventListener('webglcontextlost',()=>window.lost=true)
      new MutationObserver(()=>window.restarted=true).observe(document.querySelector('#loading'),{attributes:true,attributeFilter:['hidden']})
    })
    await open(line)
    await shot('start')
    if(line==='S'){
      const destination=await page.locator('.trip-dest').innerText()
      await board('S')
      await faster()
      const exit=page.locator('#pause-layer [data-act=alight]')
      await exit.waitFor({timeout:95000})
      await exit.click()
      await page.waitForSelector('#game.on-foot')
      await wait.waitFor()
      assert.equal(await button.isVisible(),false,'inbound terminal train only unloads')
      await shot('terminal')
      await press('Space')
      await walkToDoor()
      await board('S')
      assert.notEqual(await page.locator('.trip-dest').innerText(),destination)
    }else if(id==='634'){
      await board('6')
      await faster()
      await page.waitForFunction(()=>Number(document.querySelector('#speed-value').textContent)>4)
      await press('e')
      await page.getByText('Cancel next exit').waitFor()
      await press('e')
      await page.getByText('Get off next stop').waitFor()
      await press('e')
      await page.waitForSelector('#game.on-foot',{timeout:75000})
      await open('6')
      assert.match(await page.locator('#next-name').innerText(),/Union Sq/)
      await button.waitFor({state:'hidden'})
      await page.waitForFunction(()=>Number(document.querySelector('#speed-value').textContent)>18)
      await shot('train-left')
      assert.match(await page.locator('#next-name').innerText(),/Union Sq/)
      await press('2')
      assert.ok(await page.locator('#game.on-foot').isVisible())
      await press('Space')
      await board('6')
      await press('p')
      const stops=page.locator('.resume-stats>div').last()
      assert.equal(await stops.locator('b').innerText(),'1')
    }else if(line==='6'){
      await moveAcross(button.locator('[aria-label="4"]'))
      await shot('across')
      await use(page.locator('#ride-info'),'l')
      await page.waitForSelector('#route-title')
      assert.match(await page.locator('#route-title').innerText(),/Utica Av/)
      assert.match(await page.locator('#route-layer .call.now').innerText(),/You are here/)
      await page.locator('[data-act="route-close"]').first().click()
      await open('4')
      if(!mobile){
        await press('g')
        await page.waitForSelector('#continue')
        assert.equal(await page.locator('#selected-marker button').innerText(),'You')
        await page.locator('#continue').click()
        await open('4')
      }
      await board('4')
      await shot('inside')
      await alight()
      await open('4')
      await shot('off')
      await use(wait,'x')
      const choices=page.locator('.service-list button')
      await choices.first().waitFor()
      assert.equal(await choices.count(),2)
      assert.match(await choices.first().innerText(),/Utica Av/)
      assert.match(await choices.last().innerText(),/Flatbush Av/)
      const box=await page.locator('.service-list').boundingBox()
      assert.ok(box.x>=0&&box.x+box.width<=size.width&&box.y+box.height<=size.height)
      await shot('choice')
      if(mobile)await choices.last().tap()
      else{
        await press('Escape')
        assert.equal(await choices.first().isVisible(),false)
        await press('x');await press('ArrowDown');await press('Enter')
      }
      await button.waitFor({state:'hidden'})
      await press('2')
      assert.ok(await page.locator('#game.on-foot').isVisible(),'cannot jump onto an approaching train')
      await faster()
      await board('5')
      await press('t')
      await press('g')
      await page.waitForSelector('#continue')
      assert.equal(await page.locator('#union-station').inputValue(),id)
      assert.equal(await page.locator('#railbar [aria-pressed=true]').getAttribute('data-line'),'NYC5')
      await page.locator('#continue').click()
      await alight()
      await press('Space')
      await button.waitFor({state:'hidden'})
      await faster()
      await board('5')
    }else if(line==='C'){
      await moveAcross(wait.locator('[aria-label="A"]'))
      await wait.click()
      const choices=page.locator('.service-list button')
      await choices.first().waitFor()
      assert.equal(await choices.count(),2)
      assert.match(await choices.first().innerText(),/Far Rockaway/)
      assert.match(await choices.last().innerText(),/Lefferts Blvd/)
      await shot('branch')
      await choices.last().click()
      await faster()
      await walkToDoor()
      await board('A')
      assert.match(await page.locator('.trip-title').innerText(),/Lefferts Blvd/)
    }else{
      const destination=await page.locator('.trip-dest').innerText()
      await moveAcross(page.locator('.change-trains[title*="8 Av"]'))
      await press('Space')
      await walkToDoor()
      await open('L')
      await shot('return')
      await board('L')
      assert.notEqual(await page.locator('.trip-dest').innerText(),destination)
    }
    await check()
    console.log('Passed',line,id,size.width,'×',size.height,'with the same WebGL canvas')
  }catch(error){
    await shot('failed')
    console.error('Failed',line,id,await page.locator('#game').innerText().catch(()=>''),errors)
    throw error
  }finally{await page.close()}
}
try{
  await ride('L','L03')
  await ride('6','634')
  await ride('6','635')
  await ride('6','635',true)
  await ride('C','A31')
  await ride('S','902')
}finally{await browser.close()}
