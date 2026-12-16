// Drive the real simulation through the closed stations in Chromium.
// Optional DISUSED_SHOTS saves the same passenger views at both quality levels.
import assert from 'node:assert/strict'
import {existsSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {chromium} from 'playwright'
import {createServer} from 'vite'

const out=process.env.DISUSED_SHOTS
if(out)mkdirSync(out,{recursive:true})
const server=await createServer({configFile:false,appType:'custom',logLevel:'error',cacheDir:'.cache/disused-test',
  server:{host:'127.0.0.1',port:0,watch:null,hmr:false}})
server.middlewares.use('/ride-test.html',(_req,res)=>{
  res.setHeader('Content-Type','text/html')
  res.end('<!doctype html><link rel="icon" href="data:,"><style>body{margin:0}canvas{width:100vw;height:100vh;display:block}</style><canvas></canvas>')
})
let browser
const errors=[]
try{
  await server.listen()
  browser=await chromium.launch({
    ...(process.env.CHROME?{executablePath:process.env.CHROME}:existsSync(chromium.executablePath())?{}:{channel:'chrome'}),
    args:process.platform==='darwin'?['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']:[]
  })
  for(const [route,dir,kind,u,side,quality] of [
    ['6',1,'worth',105,1,'high'],['6',-1,'18th',31,1,'low'],
    ['1',1,'91st',46,1,'low'],['FX',-1,'bergen',75,1,'high'],
    ['Q',-1,'myrtle',105,1,'high'],['N',1,'myrtle',95,-1,'low'],
    ['6',-1,'bleecker',28,1,'high'],['4',1,'bridge',15,1,'low'],
    ['Q',1,'dekalb',21,-1,'low'],['7',-1,'steinway',1.1,1,'high'],
    ['Z',-1,'manor',227,1,'high'],['L',1,'canarsie',-241,-1,'low'],
    ['Q',1,'neck',256,1,'high']
  ]){
    const label=[route,dir,kind,quality].join('-')
    const page=await browser.newPage({viewport:{width:1120,height:640},timezoneId:'America/New_York'})
    page.on('pageerror',e=>errors.push([label,e.message]))
    page.on('console',m=>{
      if(m.type()==='error'||/too many active textures|exceed.*texture units|context lost/i.test(m.text()))
        errors.push([label,m.text()])
    })
    page.on('response',r=>{if(r.status()>=400)errors.push([label,r.status(),r.url()])})
    await page.goto(server.resolvedUrls.local[0]+'ride-test.html')
    const result=await page.evaluate(async({route,dir,kind,u,side,quality})=>{
      localStorage.setItem('ts:prefs:v1',JSON.stringify({light:'day',quality,muted:true,shake:false}))
      const [{Course},{unionJourney,unionTracks},{RailWorld},{Simulation},{disused,atSite}]=await Promise.all([
        import('/src/course.ts'),import('/src/union.ts'),import('/src/scene/world.ts'),
        import('/src/simulation.ts'),import('/src/nyc-disused.ts')])
      const plan=unionJourney(route,dir,false,true),line=plan.line
      const course=new Course(line,dir,unionTracks(line))
      const layout=disused(course),site=layout.sites.find(p=>p.kind===kind)
      const id={manor:'J14',canarsie:'L29',neck:'D38'}[kind],exterior=kind==='neck'
      const target=id?course.scenery.find(st=>st.nyc.id===id).d+dir*u:
        kind==='steinway'?layout.loop[0].d+dir*u:atSite(site,u)
      const from=course.before(target)
      plan.start=from.i
      const sim=new Simulation(course,plan,'ride')
      const next=sim.target
      const canvas=document.querySelector('canvas')
      const world=new RailWorld(canvas,sim,{[line.code]:line},exterior?'exterior':'passenger')
      window.ride={world,sim,next}
      // Use the regular door cycle and autopilot even when skipping frames.
      const advance=d=>{
        while(sim.position<d&&sim.elapsed<600&&sim.current===from)
          sim.step(d-sim.position<5?1/60:.2)
        if(sim.current!==from||sim.position<d||sim.target!==next||!sim.speed||sim.doors)
          throw Error('The train did not run through '+kind)
      }
      advance(target-55-(exterior?course.halfTrain:0))
      await world.open(()=>{})
      if(!exterior)world.passengerChoice(Math.floor(line.train.count/2),false)
      const draw=async frames=>{
        for(let i=0;i<frames;i++){
          world.render()
          await new Promise(resolve=>requestAnimationFrame(resolve))
        }
      }
      await draw(3)
      const offer=world.viewControls,car=world.listenerCar,position=sim.position
      if(exterior){
        if(offer?.kind!==kind||!world.showExteriorLookout()||world.mode!=='exterior'||world.rot.y>=-1||sim.position!==position)
          throw Error('Wrong exterior view for '+kind)
      }else if(offer?.kind!==kind||world.showWindowLookout()?.name!==offer.subject||
        world.mode!=='window'||world.aimSide!==side||world.listenerCar!==car||sim.position!==position)
        throw Error('Wrong window view for '+kind)
      await draw(2)
      advance(target+sim.position-world.eyeDistance)
      await draw(4)
      // Check the final composited frame, including shading and visibility.
      world.render()
      if(canvas.clientWidth!==innerWidth||canvas.clientHeight!==innerHeight||window.__render.quality!==quality)
        throw Error('Unexpected viewport or graphics settings')
      const sample=document.createElement('canvas')
      sample.width=80;sample.height=45
      const ctx=sample.getContext('2d')
      ctx.drawImage(canvas,0,0,80,45)
      const pixels=ctx.getImageData(0,0,80,45).data
      const colors=new Set()
      for(let i=0;i<pixels.length;i+=4)colors.add((pixels[i]>>3)*1024+(pixels[i+1]>>3)*32+(pixels[i+2]>>3))
      // Some structures reuse the existing tunnel and outdoor finishes.
      const key={canarsie:'coney-stabled',manor:'brooklyn-manor-paint'}[kind]??'disused-'+kind
      const active=world.viewControls?.kind===kind&&
        (kind==='dekalb'||kind==='steinway'||kind==='neck'||world.kit.has(key))
      return {offset:world.eyeDistance-target,active,
        shutter:kind!=='myrtle'||world.kit.has('myrtle-motion'),colors:colors.size,
        from:from.nyc.id,to:next.nyc.id,triangles:world.renderer.info.render.triangles}
    },{route,dir,kind,u,side,quality})
    if(out)await page.screenshot({path:join(out,label+'.jpg'),quality:94})
    const arrived=await page.evaluate(()=>{
      const {world,sim,next}=window.ride
      world.dispose()
      while(sim.current!==next&&sim.elapsed<700)sim.step(.2)
      return sim.current===next
    })
    await page.close()
    assert.deepEqual(errors,[])
    assert.ok(arrived&&result.active&&result.shutter&&Math.abs(result.offset)<1&&
      result.colors>24&&result.triangles>3000,label+' '+JSON.stringify(result))
    console.log(label,result.from+' → '+result.to,'passed')
  }
}finally{
  await browser?.close()
  await server.close()
}
