// Run against npm start. Use the same production build and device descriptor
// for both engines. Playwright WebKit runs on the host, not on an iPhone.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {chromium,devices,webkit} from 'playwright'

const engine=process.argv[2]??'chrome'
assert.ok(['chrome','webkit'].includes(engine))
const desktop=process.argv.includes('--desktop')
const trace=process.argv.includes('--trace')
const base='http://127.0.0.1:'+Number(process.env.PORT||5287)
const chrome=process.env.CHROME?{executablePath:process.env.CHROME}:existsSync(chromium.executablePath())?{}:{channel:'chrome'}
const browser=engine==='webkit'?await webkit.launch():await chromium.launch({...chrome,args:['--enable-precise-memory-info']})
try{
  const portrait={width:393,height:852},landscape={width:852,height:393}
  const page=await browser.newPage(desktop?{viewport:{width:1366,height:812}}:{...devices['iPhone 15 Pro'],viewport:portrait})
  const press=selector=>desktop?page.locator(selector).click():page.locator(selector).tap()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  await page.addInitScript(({desktop,trace})=>{
    localStorage.setItem('ts:prefs:v1',JSON.stringify({quality:'high',light:'day'}))
    if(!desktop){
      const media=window.matchMedia.bind(window)
      window.matchMedia=q=>q==='(display-mode: standalone)'?{matches:true}:media(q)
    }
    let start
    document.addEventListener('click',e=>{
      if(e.target.closest('[data-do=ride],[data-do=drive]')){
        start=performance.now()
        window.sample=null
      }
    },true)
    // Measure actual link requests, including temporary materials which
    // have already been disposed by the time renderer.info is sampled.
    const events=window.__THREE_DEVTOOLS__=new EventTarget()
    events.addEventListener('observe',({detail:r})=>{
      if(!r.isWebGLRenderer)return
      const gl=r.getContext(),link=gl.linkProgram.bind(gl)
      const compile=r.compileAsync.bind(r),submit=r.compile.bind(r)
      const result={links:0,warmLinks:0,warmMs:0}
      // Optional, heavier diagnostics. Never change material hooks or keys.
      // Keep this pass separate from timing and JS heap comparisons.
      const pairs=new Set(),stages=new WeakMap()
      if(trace){
        const source=gl.shaderSource.bind(gl),attach=gl.attachShader.bind(gl),store=gl.texStorage2D.bind(gl)
        const shaders=new WeakMap()
        gl.shaderSource=(shader,text)=>{
          shaders.set(shader,text.replace(/#define SHADER_NAME .*/g,''))
          source(shader,text)
        }
        gl.attachShader=(program,shader)=>{
          stages.set(program,(stages.get(program)??[]).concat(shaders.get(shader)))
          attach(program,shader)
        }
        // Match the earlier iOS estimate. Count requests, including reused
        // and freed storage. This cannot measure resident or peak GPU bytes.
        let bytes=0
        gl.texStorage2D=(target,levels,format,w,h)=>{
          bytes+=w*h*(format===gl.RGBA16F?8:4)*(levels>1?1.33:1)*(target===gl.TEXTURE_CUBE_MAP?6:1)
          result.estimatedStorageMiB=+(bytes/1048576).toFixed(2)
          store(target,levels,format,w,h)
        }
      }
      gl.linkProgram=p=>{
        if(trace){
          pairs.add(stages.get(p).join('\0'))
          result.distinctSources=pairs.size
        }
        result.links++
        link(p)
      }
      r.compile=(...args)=>{
        const t=performance.now(),set=submit(...args)
        if(args[0].isScene){
          result.submitMs=Math.round(performance.now()-t)
          result.materials=set.size
        }
        return set
      }
      r.compileAsync=async(...args)=>{
        const t=performance.now(),before=result.links
        const scene=await compile(...args)
        result.warmMs=Math.round(performance.now()-t)
        result.warmLinks=result.links-before
        return scene
      }
      const overlay=document.querySelector('#loading')
      const observer=new MutationObserver(()=>{
        if(!overlay.hidden)return
        observer.disconnect()
        result.openMs=Math.round(performance.now()-start)
        result.linksAtOpen=result.links
        const times=[]
        const tick=()=>{
          const t=performance.now()
          times.push(t)
          if(times.length<61)return requestAnimationFrame(tick)
          const intervals=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
          window.sample={...result,live:r.info.programs.length,lost:gl.isContextLost(),
            heapMiB:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):undefined,
            width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,
            meanFrameMs:+((t-times[0])/60).toFixed(2),p95FrameMs:+intervals[56].toFixed(2)}
        }
        requestAnimationFrame(tick)
      })
      observer.observe(overlay,{attributes:true,attributeFilter:['hidden']})
    })
  },{desktop,trace})
  await page.goto(base+'/?line=6&station=635')
  const rows=[]
  for(const mode of ['ride','drive','ride']){
    if(!desktop)await page.setViewportSize(mode==='ride'?portrait:landscape)
    assert.equal(await page.locator('#union-station').inputValue(),'635')
    assert.match(await page.locator('#card').innerText(),/Lexington Av Local/)
    assert.match(await page.locator('#card .model').innerText(),/R62A/)
    await press('[data-do='+mode+']')
    await page.waitForFunction(()=>!!window.sample,null,{timeout:120000})
    const row=await page.evaluate(()=>window.sample)
    assert.deepEqual(errors,[])
    assert.ok(row.width*row.height>0&&row.width*row.height<=(desktop?4200000:960000))
    assert.equal(row.lost,false)
    assert.ok(row.warmLinks>0)
    assert.equal(await page.locator('#game').getAttribute('data-mode'),mode)
    if(!desktop)assert.equal(await page.locator('[data-act=full]').isVisible(),false)
    rows.push({mode,...row})
    await press('[data-act=pause]')
    await press('[data-act=exit]:visible')
    await page.waitForSelector('#card')
  }
  assert.deepEqual(errors,[])
  console.log(JSON.stringify({engine,version:browser.version(),desktop,trace,rows}))
}finally{await browser.close()}
