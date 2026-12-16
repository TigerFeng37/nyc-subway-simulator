// Deterministic screenshot harness for comparing lighting/shading between two checkouts.
// Usage: node scripts/shading-shots.mjs --root <repoDir> --out <dir> [--port 5310] [--only name]
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {mkdirSync} from 'node:fs'
import {resolve,join} from 'node:path'

const arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i>=0?process.argv[i+1]:d}
const root=resolve(arg('root',process.cwd()))
const out=resolve(arg('out','shots'))
const port=Number(arg('port',5310))
const only=arg('only')
const settle=Number(arg('settle',5000))
mkdirSync(out,{recursive:true})

// Scenarios: 7 train elevated at 74 St-Broadway (Roosevelt Av); underground at Grand Central on the 6.
const base='http://127.0.0.1:'+port
const ELEV='/?line=7&station=710&dir=1'
const ELEV6='/?line=6&station=611&dir=1'
const UNDER='/?line=6&station=631&dir=1'
const shots=[
  {name:'cab-elevated-day',url:ELEV,light:'day',view:'cab'},
  {name:'exterior-elevated-day',url:ELEV,light:'day',view:'exterior',reuse:true},
  {name:'cab-elevated-golden',url:ELEV,light:'golden',view:'cab'},
  {name:'cab-underground',url:UNDER,light:'day',view:'cab'},
  {name:'cab-elevated-night',url:ELEV,light:'night',view:'cab'},
  {name:'exterior-elevated-night',url:ELEV,light:'night',view:'exterior',reuse:true},
  {name:'exterior-elevated-night-low',url:ELEV,light:'night',view:'exterior',quality:'low'},
  {name:'platform-elevated-night',url:ELEV,light:'night',view:'platform'},
  {name:'platform-underground',url:UNDER,light:'night',view:'platform'},
  {name:'exterior-elevated6-night',url:ELEV6,light:'night',view:'exterior'},
  {name:'exterior-underground',url:UNDER,light:'night',view:'exterior'},
].filter(s=>!only||s.name===only||(s.reuse&&only===s.name))

const server=await createServer({configFile:false,root,logLevel:'warn',server:{host:'127.0.0.1',port,strictPort:true}})
await server.listen()
let browser
try{
  const args=['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']
  try{browser=await chromium.launch({channel:'chrome',headless:true,args})}
  catch(e){console.warn('Chrome unavailable, using bundled chromium:',e.message.split('\n')[0]);browser=await chromium.launch({headless:true,args})}
  let context,page,current
  const fresh=async(light,quality)=>{
    await context?.close()
    context=await browser.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1,locale:'en-US',timezoneId:'America/New_York'})
    await context.addInitScript(([light,quality])=>{
      localStorage.setItem('ts:language:v1','en')
      localStorage.setItem('ts:prefs:v1',JSON.stringify({quality,ambientOcclusion:'on',light,muted:true,announcements:false,shake:false,assist:false}))
    },[light,quality])
    page=await context.newPage()
    page.on('pageerror',e=>console.warn('pageerror:',e.message))
    page.on('console',m=>{if(m.type()==='error')console.warn('console.error:',m.text().slice(0,300))})
  }
  for(const s of shots){
    const t0=Date.now()
    const key=s.url+'|'+s.light+'|'+(s.quality||'high')
    if(!(s.reuse&&current===key)){
      await fresh(s.light,s.quality||'high')
      await page.goto(base+s.url,{waitUntil:'domcontentloaded'})
      await page.waitForSelector('#card',{timeout:60000})
      await page.locator('[data-do="drive"]:visible').first().click()
      await page.waitForSelector('#view',{timeout:60000})
      await page.waitForSelector('#loading',{state:'hidden',timeout:180000})
      await page.waitForSelector('#heads-up',{timeout:60000})
      current=key
    }
    await page.mouse.move(0,0)
    await page.locator('[data-view="'+s.view+'"]').click()
    await page.waitForSelector('[data-view="'+s.view+'"][aria-pressed="true"]')
    // Hide the HUD (H) so only the 3D scene is compared.
    if(await page.locator('#heads-up:visible').count())await page.keyboard.press('KeyH')
    await page.waitForTimeout(settle)
    const file=join(out,s.name+'.png')
    await page.screenshot({path:file})
    const meter=await page.evaluate(()=>window.__film?.meter?.()).catch(()=>undefined)
    console.log(file,((Date.now()-t0)/1000).toFixed(1)+'s',meter?JSON.stringify(meter):'')
    if(await page.locator('#heads-up:visible').count()===0)await page.keyboard.press('KeyH')
  }
}finally{
  await browser?.close()
  await server.close()
}
