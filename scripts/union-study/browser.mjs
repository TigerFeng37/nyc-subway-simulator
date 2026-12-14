// Optional browser QA for the fully local HTML. No dev server is needed.
// Run with CHROME_CHANNEL=chrome for an existing desktop Chrome install.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'

const path=pathToFileURL(resolve('artifacts/NYC-Subway-Simulator.html'))
const folder='artifacts/station-work/offline'
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL,args:['--enable-unsafe-swiftshader']})
const errors=[]
await mkdir(folder,{recursive:true})
try{
  const check=async(width,height,mobile)=>{
    const page=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile})
    page.on('pageerror',e=>errors.push(e.message.slice(0,275)))
    page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
    page.on('requestfailed',r=>{if(r.url().startsWith('file:'))errors.push(r.url())})
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,280))})
    const wait=async()=>{
      await page.locator('#loading').waitFor({state:'hidden',timeout:50000})
      const overflow=await page.evaluate(()=>[...document.querySelectorAll('header,footer,#hud button,#hud select')].filter(b=>{
        const rect=b.getBoundingClientRect()
        return rect.width&&(rect.left<-.2||rect.top<-.2||rect.right>innerWidth+.2||rect.bottom>innerHeight+.2)
      }).map(b=>b.id||b.dataset.route||b.tagName))
      assert.deepEqual(overflow,[],width+'px overflow '+overflow)
    }
    const shot=async name=>page.screenshot({path:folder+'/'+name+'.jpg',quality:94})
    const choose=async code=>{
      await page.locator('#browse').click()
      assert.equal(await page.locator('#services button').count(),30)
      await page.locator('[data-route="'+code+'"]').click()
      await wait()
      assert.equal(await page.locator('[aria-pressed=true][data-route]').getAttribute('data-route'),code)
    }
    const find=async (q,id)=>{
      await page.locator('#browse').click()
      await page.locator('#search').fill(q)
      await page.locator('[data-stop="'+id+'"]').click()
      await wait()
      assert.equal(await page.locator('#station').inputValue(),id)
    }
    await page.goto(path.href)
    await wait()
    await shot('start-'+width)
    assert.equal(await page.locator('#station').inputValue(),'635')
    assert.equal(await page.locator('.walk-pad').isVisible(),mobile)
    assert.equal(await page.locator('[data-view=platform]').getAttribute('aria-pressed'),'true')
    for(const [mode,key] of [['front','5'],['exterior','6'],['platform','1']]){
      const button=page.locator('[data-view='+mode+']')
      if(mobile)await button.tap()
      else await page.keyboard.press(key)
      assert.equal(await button.getAttribute('aria-pressed'),'true')
    }
    if(mobile){
      await choose('R')
      assert.equal(await page.locator('#station').inputValue(),'R20')
      await shot('broadway-'+width)
      await page.locator('#browse').click()
      await shot('picker-'+width)
      await page.locator('#done').click()
      await find('Stillwell','D43')
      await shot('coney-'+width)
    }else{
      await page.locator('#station').selectOption('636')
      await wait()
      await page.locator('#freeze').click()
      await page.keyboard.down('w');await page.waitForTimeout(680);await page.keyboard.up('w')
      await shot('astor')
      await page.locator('#reverse').click()
      await wait()
      assert.equal(await page.locator('#station').inputValue(),'636')
      await page.locator('#freeze').click()
      for(const code of ['4','N','L','R']){
        await choose(code)
        await shot('route-'+code)
      }
      await page.locator('#station').selectOption('R23')
      await wait()
      await page.locator('#approach').click()
      await wait()
      assert.equal(await page.locator('[data-view=cab]').getAttribute('aria-pressed'),'true')
      await shot('approach')
      await page.locator('#station').selectOption('R20')
      await wait()
      await page.locator('#ride').click()
      await page.waitForFunction(()=>document.querySelector('#state').textContent.includes('Doors closing'))
      await shot('depart')
      await choose('SIR')
      await shot('staten')
      await page.locator('#light').selectOption('dusk')
      await find('aqueduct','H01')
      assert.ok(await page.locator('#reverse').isDisabled())
      await shot('aqueduct')
      await choose('7X')
      await page.locator('#light').selectOption('golden')
      await page.locator('[data-view=front]').click()
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
      await shot('flushing-golden')
      await page.locator('[data-view=platform]').click()
      await page.locator('#light').selectOption('dusk')
      await shot('flushing')
      await page.locator('#station').selectOption('718')
      await wait()
      await shot('queensboro-upper')
      await page.locator('#reverse').click()
      await wait()
      assert.equal(await page.locator('#station').inputValue(),'718')
      await shot('queensboro-lower')
      // Both the player's train and the other division are embedded.
      assert.equal(await page.locator('script[data-path*="/R46-"],script[data-path*="/R188-"]').count(),0)
      // Switching to the shared L/J/Z strip keeps the stop and passenger view.
      await choose('J')
      assert.equal(await page.inputValue('#stock'),'R179')
      const station=await page.inputValue('#station')
      await page.locator('[data-view=passenger]').click()
      await page.selectOption('#stock','R143')
      await wait()
      assert.equal(await page.inputValue('#stock'),'R143')
      assert.equal(await page.inputValue('#station'),station)
      assert.equal(await page.locator('[data-view=passenger]').getAttribute('aria-pressed'),'true')
      assert.equal(await page.locator('script[data-path*="/R143-"]').count(),0)
      await shot('canarsie-equipment-on-j')
      await choose('A2')
      await page.locator('#browse').click()
      await shot('picker-'+width)
      await page.locator('#search').fill('Broadway')
      await shot('search-'+width)
      await page.keyboard.press('Escape')
    }
    await page.close()
    console.log(width+' × '+height,'passed')
  }
  await check(1280,740,false)
  await check(390,844,true)
  await check(768,355,true)
}finally{
  await browser.close()
  if(errors.length)console.error(errors.slice(0,4))
}
assert.deepEqual(errors,[])
