// Run with a local development or preview server. Exercise only controls
// available to riders, including the continuation at the downtown terminal.
import assert from 'node:assert/strict'
import {existsSync,mkdirSync} from 'node:fs'
import {chromium} from 'playwright'

const base='http://127.0.0.1:'+Number(process.env.PORT||5287)
const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:
  existsSync(chromium.executablePath())?{}:{channel:'chrome'})
const screenshots=process.env.CITY_HALL_SHOTS
if(screenshots)mkdirSync(screenshots,{recursive:true})
async function journey(through){
  const mobile=!through
  const label=through?'6-downtown':'6X-mobile'
  const viewport=mobile?{width:390,height:844}:{width:1280,height:760}
  const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile})
  page.setDefaultTimeout(60000)
  const errors=[],outdoor=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',msg=>{
    if(msg.type()==='error'||/too many active textures|exceed.*texture units/i.test(msg.text()))errors.push(msg.text())
  })
  page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])})
  page.on('request',r=>{
    const path=new URL(r.url()).pathname
    if(/puresky\.hdr|facades\.png|nyc-tidal\.bin|\/data\/(buildings|sky|city13)\./.test(path))outdoor.push(path)
  })
  await page.addInitScript(()=>localStorage.setItem('ts:prefs:v1',JSON.stringify({quality:'low',light:'day',muted:true,shake:false})))
  const pick=key=>page.locator('[data-do="'+key+'"]:visible').first().click()
  const press=code=>page.keyboard.press(code)
  const view=mode=>page.locator('[data-view="'+mode+'"]').click()
  const ready=()=>page.waitForSelector('#game:visible #heads-up:visible',{timeout:120000})
  const shot=async name=>{
    if(screenshots)await page.screenshot({path:screenshots+'/'+label+'-'+name+'.jpg',quality:94})
  }
  const faster=async()=>{await press('KeyT');await press('KeyT')}
  try{
    await page.goto(base+(through?'/?line=6&station=639':'/?line=6X&stock=R142'),{waitUntil:'domcontentloaded'})
    await page.waitForSelector('#card')
    if(mobile){
      await pick('search')
      await page.locator('#query').fill('old city hall')
      await page.waitForSelector('#matches [data-do=city-hall]')
      await shot('search')
      await press('Enter')
      assert.equal(await page.locator('#union-station').inputValue(),'640')
      assert.match(await page.locator('#card').innerText(),/R142.*10 cars/s)
      assert.equal(await page.locator('#card [data-do=city-hall]').getAttribute('aria-pressed'),'true')
      await shot('card')
      await pick('stops')
      assert.match(await page.locator('#modal').innerText(),/240-foot platform/)
      await shot('details')
      await page.locator('#modal .done').click()
    }
    await pick('ride')
    await ready()
    const canvas=await page.locator('#view').elementHandle()
    if(through){
      await view('window')
      // The platform entrance picks a physical door, so the initial
      // window seat need not be in the first car.
      const car=Number((await page.locator('#car-id').innerText()).split(' ')[1])
      for(let i=0;i<Math.abs(4-car);i++)await page.locator(car<4?'[data-act=next-car]':'[data-act=prev-car]').click()
      await faster()
      const loop=page.locator('[data-act=city-hall]')
      await loop.waitFor({state:'visible',timeout:90000})
      await shot('choice')
      await loop.click()
      await page.waitForSelector('#pause-layer',{state:'hidden'})
      assert.equal(await page.locator('#car-id').innerText(),'Car 4')
      assert.equal(await page.locator('#time-rate').innerText(),'1×')
    }
    assert.ok(await canvas.evaluate(el=>el===document.querySelector('#view')))
    await page.waitForSelector('[data-view=window][aria-pressed=true]')
    await page.locator('.walk-lookout').getByText('Swap sides').click()
    await press('KeyO')
    await shot('window')
    await page.locator('#ride-info').click()
    assert.match(await page.locator('#route-layer').innerText(),/Old City Hall\s*240 ft · No stop/)
    await shot('route')
    await press('Escape')
    await press('KeyG')
    await page.waitForSelector('#continue:visible')
    assert.equal(await page.locator('#union-station').inputValue(),'640')
    await shot('map')
    await pick('continue')
    await view('platform')
    const views=page.getByRole('combobox',{name:'Station views'})
    await views.waitFor({state:'attached'})
    await press('KeyO')
    await page.waitForFunction(()=>document.querySelector('select[aria-label="Station views"]')?.value==='Guastavino vaults')
    for(const name of ['Glass dome','Mezzanine','Skylight over the stairs','Platform skylights','Leaded glass detail','Skylight shadows','Bronze tablets']){
      await views.selectOption({label:name})
      await page.waitForFunction(name=>document.querySelector('#toast')?.textContent===name,name)
      if(screenshots){
        await page.locator('#toast').waitFor({state:'hidden'})
        await shot(name.toLowerCase().replaceAll(' ','-'))
      }
      if(name==='Glass dome'&&!mobile){
        await press('KeyP')
        await page.locator('[data-act=photo]').click()
        await page.waitForSelector('dialog.photo-mode .photo-save:enabled')
        assert.match(await page.locator('dialog.photo-mode header').innerText(),/Old City Hall/)
        await shot('photo')
        await page.locator('.photo-back').click()
        await page.locator('[data-act=resume]').click()
      }
      if(name==='Glass dome'&&mobile){
        await page.setViewportSize({width:844,height:390})
        await shot('landscape')
      }
    }
    await view('window')
    await faster()
    await page.waitForFunction(()=>document.querySelector('#when')?.textContent==='Ahead')
    await shot('ahead')
    await page.waitForFunction(()=>document.querySelector('#when')?.textContent==='Passing')
    assert.equal(await page.locator('#meters').innerText(),'No stop')
    await shot('passing')
    await press('KeyO')
    await shot('opposite')
    await page.waitForSelector('[data-act=turn]:visible',{timeout:90000})
    assert.equal(await page.locator('#pause-title').innerText(),'Back at Brooklyn Bridge')
    assert.equal(await page.locator('[data-act=city-hall]').count(),0)
    await shot('return')
    assert.deepEqual(outdoor,[])
    await page.locator(through?'[data-act=turn]':'[data-act=restart]').click()
    await ready()
    if(through){
      await page.waitForSelector('[data-view=platform][aria-pressed=true]')
      assert.doesNotMatch(await page.locator('.trip-title').innerText(),/Old City Hall/)
      assert.ok(await canvas.evaluate(el=>el===document.querySelector('#view')))
    }else await page.waitForSelector('[data-view=window][aria-pressed=true]')
    await shot('onward')
    assert.deepEqual(errors,[])
    console.log(label,'passed')
  }catch(err){
    await shot('failure')
    console.error(label,errors)
    throw err
  }finally{await page.close()}
}

try{
  await journey(false)
  await journey(true)
}finally{await browser.close()}
