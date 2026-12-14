// Verify the self-contained file in a browser with no network. Use
// --phone for a touch viewport and --reduced for the paused entry path.
import {chromium} from 'playwright'
import {existsSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const args=process.argv.slice(2)
const phone=args.includes('--phone'),reduced=args.includes('--reduced')
const path=args.find(s=>!s.startsWith('--'))||'artifacts/NYC-Platform-Views.html'
assert.ok(existsSync(path),'Build the gallery first with node scripts/union-study/build.mjs --scenery')
const viewport=phone?{width:390,height:844}:{width:1360,height:768}
const browser=await chromium.launch({
  channel:process.env.PLAYWRIGHT_CHANNEL??(existsSync(chromium.executablePath())?undefined:'chrome'),
  args:['--enable-unsafe-swiftshader']
})
try{
  const page=await browser.newPage({offline:true,viewport,isMobile:phone,hasTouch:phone,
    reducedMotion:reduced?'reduce':'no-preference'})
  const errors=[]
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  page.on('pageerror',e=>errors.push(e.message.slice(0,400)))
  page.on('requestfailed',r=>errors.push(r.url().slice(0,100)))
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url().slice(0,100))})
  const ready=async id=>{
    await page.waitForFunction(id=>document.body.dataset.ready==='true'&&document.body.dataset.site===id||
       !document.getElementById('retry').hidden,id,{timeout:90000})
    assert.deepEqual(errors,[])
    assert.equal(await page.locator('body').getAttribute('data-site'),id)
  }
  const paint=async()=>page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))))
  const press=key=>page.keyboard.press(key)
  const tap=selector=>phone?page.locator(selector).tap():page.locator(selector).click()
  const read=id=>page.locator('#'+id).textContent()
  const button=()=>page.locator('#play').getAttribute('aria-label')
  const change=async(i,id)=>{
    await tap('#select')
    await tap('[data-site="'+i+'"]')
    await ready(id)
    assert.equal(await page.locator('[data-site="'+i+'"]').getAttribute('aria-pressed'),'true')
  }
  await page.goto(pathToFileURL(path).href,{waitUntil:'domcontentloaded',timeout:90000})
  await ready('R03')
  assert.equal(await button(),reduced?'Play motion':'Pause motion')
  if(!reduced)await press('Space')
  assert.equal(await button(),'Play motion')
  const sites=[
    ['R03','26.9',[['RFK Bridge',316],['Midtown Manhattan',256],['Bridge towers',318],['RFK & Hell Gate',330],['Hell Gate Bridge',343]]],
    ['718','44.6',[['Silvercup Studios',282],['Midtown spires',272],['Queensboro Bridge',293]]],
    ['F22','87.5',[['Lower Manhattan',339],['Culver Viaduct',327],['World Trade Center',342],['Downtown Brooklyn',22]]]
  ]
  const bitmap=async()=>page.screenshot({type:'jpeg',quality:87,clip:{
    x:Math.round(viewport.width*.25),y:Math.round(viewport.height*.27),
    width:Math.round(viewport.width*.5),height:Math.round(viewport.height*.39)}})
  for(const [i,[id,elevation,views]] of sites.entries()){
    if(i)await change(i,id)
    assert.ok((await read('height')).includes(elevation))
    assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth&&document.body.scrollHeight<=innerHeight))
    let prior
    for(const [title,azimuth] of views){
      await paint()
      assert.equal(await read('landmark'),title)
      const heading=Number.parseInt(await read('azimuth'))
      assert.ok(Math.abs(heading-azimuth)<=1,title+' heading')
      const pixels=await bitmap()
      assert.ok(pixels.length>2000&&(!prior||!prior.equals(pixels)),title+' must change the actual scene')
      prior=pixels
      await tap('#next')
    }
    assert.equal(await read('landmark'),views[0][0])
    await paint()
    const sun=await bitmap()
    await page.locator('#clock').evaluate(b=>{b.value='1347';b.dispatchEvent(new Event('input'))})
    await paint()
    assert.equal(await read('time'),'10:27 PM')
    assert.ok(!(await bitmap()).equals(sun),id+' after sunset')
    // Last night preset, then dawn, then late morning.
    await press('t');await press('t');await press('t')
    await paint()
    assert.equal(await read('time'),'11:00 AM')
    await tap('#closer');await paint()
    assert.ok(!(await bitmap()).equals(sun),id+' zoom')
    await press('r');await paint()
    assert.equal(await button(),'Play motion')
    console.log(id,views.length,'views, zoom, clock and pause passed')
  }
  await tap('#help')
  assert.ok(await page.locator('#about').isVisible())
  await press('Escape')
  await press('h')
  assert.ok(await page.locator('#overlay').isHidden())
  const start=await read('azimuth')
  await page.mouse.move(104,280);await page.mouse.down();await page.mouse.move(205,294,{steps:3})
  await page.mouse.up();await paint()
  assert.notEqual(await read('azimuth'),start)
  await press('r');await paint()
  assert.equal(await read('azimuth'),start)
  await press('h')
  await change(0,'R03')
  await press('Space')
  assert.equal(await button(),'Pause motion')
  assert.deepEqual(errors,[])
  console.log(phone?'Phone':'Desktop','passed offline')
}finally{await browser.close()}
