// Run from the project root with node scripts/test-cab.mjs [--trace].
// Check real cab and passenger canvases on the GLBs without a server or feed.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {chromium} from 'playwright'
import {build} from 'vite'

const fixture='cab-fixture.js'
const [{output}]=await build({
  configFile:false,publicDir:false,logLevel:'warn',
  plugins:[{
    name:'cab-fixture',
    resolveId:id=>id.endsWith(fixture)?id:null,
    load:id=>id.endsWith(fixture)?`
      import '@fontsource-variable/inter'
      export {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
      export {nycCab} from './src/train/nyc-cab.ts'
      export {nycSigns} from './src/train/nyc-signs.ts'
      export {nycRoute,getTrainSpec,carNumber} from './src/train/fleet.ts'
      export {aisle,sideDestination,sideWidth,displayFamily,frontDestination,frontRoute} from './src/train/nyc-displays.ts'
      export {nttLed,nttMessages} from './src/train/ntt-led.ts'
      export {r211Messages} from './src/train/r211-led.ts'
      export {r160Front,r160Messages,r160Side} from './src/train/r160-led.ts'
      export {nycNetwork} from './src/trip-planner.ts'
    `:null
  }],
  build:{write:false,lib:{entry:fixture,formats:['iife'],name:'cabFixture'}}
})

// getImageData can promote a frequently sampled canvas to software while
// the fresh reference still uses GPU antialiasing. Use one rasterizer for
// both so repeated repaints can be compared byte for byte.
const chrome=process.env.CHROME?{executablePath:process.env.CHROME}:
  existsSync(chromium.executablePath())?{}:{channel:'chrome'}
const browser=await chromium.launch({...chrome,args:['--disable-accelerated-2d-canvas']})
try {
  const page=await browser.newPage({locale:'en-US'})
  await page.route('http://127.0.0.1/**',route=>{
    const path=new URL(route.request().url()).pathname
    if(path==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Cab test</title>'})
    if(/^\/models\/trains\/R\d+[ABST]?-cab\.glb$/.test(path))
      return route.fulfill({path:process.env.TRAIN_MODELS&&path.startsWith('/models/')?
        process.env.TRAIN_MODELS+'/'+path.split('/').at(-1):'public'+path})
    return route.abort()
  })
  await page.goto('http://127.0.0.1/')
  await page.addStyleTag({content:output.find(file=>file.type==='asset'&&file.fileName.endsWith('.css')).source})
  await page.addScriptTag({content:output.find(file=>file.type==='chunk').code})
  const {errors,summary,trace}=await page.evaluate(async verbose=>{
    const {GLTFLoader,nycCab,nycSigns,nycRoute,nycNetwork,getTrainSpec,carNumber,
      aisle,sideDestination,sideWidth,displayFamily,frontDestination,frontRoute,
      nttLed,nttMessages,r211Messages,r160Front,r160Messages,r160Side}=cabFixture
    const net=nycNetwork(),all=Object.values(net)
    // One representative line per rolling-stock series covers every cab model.
    const lines=[...new Map(all.toReversed().map(line=>[line.train.series,line])).values()].toReversed()
    const stops=all.flatMap(line=>line.stops)
    const inter=await document.fonts.load('700 45px "Inter Variable"','1234567890 NEW YORK CITY SUBWAY')
    if(!inter.length)throw Error('Cab fonts did not load')

    const errors=[],trace=[],draws=new WeakMap()
    const summary={lines:lines.length,stops:stops.length,frames:0,labels:0,rasters:0,mostCompressed:{}}
    const check=(ok,msg)=>{if(!ok&&errors.length<30)errors.push(msg)}
    // Retain just the current frame of each canvas, even when only the
    // speed readout or just the route map is updated.
    const ctx=CanvasRenderingContext2D.prototype
    const text=ctx.fillText
    // The transparent route disc clears its canvas before each repaint.
    for(const op of ['fillRect','clearRect']){
      const paint=ctx[op]
      ctx[op]=function(x,y,w,h){
        if(!x&&!y&&w===this.canvas.width&&h===this.canvas.height)draws.set(this.canvas,[])
        return paint.apply(this,arguments)
      }
    }
    ctx.fillText=function(value,x,y,maxWidth){
      text.apply(this,arguments)
      const m=this.measureText(value),t=this.getTransform()
      const fit=Math.min(1,(maxWidth??Infinity)/m.width)
      const a=t.transformPoint({x:x-m.actualBoundingBoxLeft*fit,y:y-m.actualBoundingBoxAscent})
      const b=t.transformPoint({x:x+m.actualBoundingBoxRight*fit,y:y+m.actualBoundingBoxDescent})
      draws.get(this.canvas)?.push({value,fit,left:a.x,top:a.y,right:b.x,bottom:b.y,color:this.fillStyle})
    }
    const japanese=/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]/u
    // The R46 LCD and LED matrices paint rectangular segments or
    // circles, so intercepting fillText cannot verify the route or terminal.
    // Compare actual bound pixels to the expected program for this trip.
    function raster(car,area,tag,w,h,paint,scale=2){
      const {map,alphaTest}=car.getObjectByName(area).material,image=map.image
      check(!map.flipY&&image.width===scale*w&&image.height===scale*h,tag+' '+area+' raster dimensions')
      const ref=document.createElement('canvas')
      ref.width=w*scale;ref.height=h*scale
      const ctx=ref.getContext('2d',{alpha:alphaTest>0})
      if(!alphaTest){
        ctx.fillStyle='#0b1016'
        ctx.fillRect(0,0,ref.width,ref.height)
      }
      ctx.scale(scale,scale)
      paint(ctx)
      const pixels=canvas=>canvas.getContext('2d').getImageData(0,0,w*scale,h*scale).data
      const a=pixels(ref),b=pixels(image)
      check(a.some((v,i)=>i%4===0&&v>190)&&a.every((v,i)=>v===b[i]),tag+' '+area+' wrong image')
      summary.rasters++
      return b
    }
    // Inspect each bank independently. A lit route can otherwise hide an
    // empty side message. Every label must resolve into lamps.
    function r211Raster(car,area,tag,w,h,paint){
      const pixels=raster(car,area,tag,w,h,paint)
      const {map,alphaTest}=car.getObjectByName(area).material
      check(!draws.get(map.image)?.length,tag+' '+area+' printed lettering over LEDs')
      if(area==='sign_front_route'){
        check(alphaTest>0&&pixels[3]===0&&pixels.at(-1)===0,tag+' route cutout')
      }
      const banks=area==='sign_side_destination'?[[0,126],[126,w]]:[[0,w]]
      for(const [left,right] of banks){
        let rows=0
        for(let y=0;y<h*2;y++){
          let lit=false,runs=0
          for(let x=left*2;x<right*2;x++){
            const i=4*(y*w*2+x)
            const bright=pixels[i+3]>127&&Math.max(pixels[i],pixels[i+1],pixels[i+2])>190
            if(bright&&!lit)runs++
            lit=bright
          }
          if(runs>=6)rows++
        }
        check(rows>=6,tag+' '+area+' missing distinct LEDs at '+left)
      }
    }
    function speedBox(car,value,tag){
      const canvas=car.getObjectByName('cab_velocity').material.map.image
      const rgb=canvas.getContext('2d').getImageData(0,0,162,90).data
      const probes=[[17,2],[32,15],[32,41],[17,54],[2,41],[2,15],[17,28]]
      const digits=[63,6,91,79,102,109,125,7,127,111]
      let read=''
      for(const left of [41,87]){
        const mask=probes.reduce((n,[u,v],k)=>n+(rgb[((v+16)*162+left+u)*4]>200?1<<k:0),0)
        if(mask)read+=digits.indexOf(mask)
      }
      check(read===value,tag+' red speed box reads '+read)
    }
    function inspect(car,area,tag,en){
      const map=car.getObjectByName(area)?.material.map,canvas=map?.image
      const labels=draws.get(canvas)??[]
      check(labels.length&&map.flipY===false,tag+' missing '+area)
      for(const [i,d] of labels.entries()){
        const at=tag+' '+area+' '+d.value
        if(verbose)trace.push(at)
        summary.labels++
        check(!japanese.test(d.value),at+' contains Japanese')
        check(d.left>=-1&&d.right<=canvas.width+1&&d.top>=-1&&d.bottom<=canvas.height+1,at+' outside texture UVs')
        const overlap=labels.slice(0,i).find(a=>Math.min(a.right,d.right)-Math.max(a.left,d.left)>1&&
          Math.min(a.bottom,d.bottom)-Math.max(a.top,d.top)>1)
        check(!overlap,at+' overlaps '+overlap?.value)
        const key='en '+area
        if(d.fit<(summary.mostCompressed[key]?.fit??1))summary.mostCompressed[key]={fit:d.fit,at}
      }
      return labels.map(d=>d.value)
    }

    const loader=new GLTFLoader()
    const seen=new Set(lines.map(line=>line.train.series))
    const alternatives=['R46','R68A','R160A','R160B','R179'].filter(code=>!seen.has(getTrainSpec(code).series))
      .map(code=>({...net.NYCN,code,train:getTrainSpec(code)}))
    for(const {code,train,stops,max} of [...lines.map(line=>({...line,code:line.train.code})),...alternatives]){
      const {scene}=await loader.loadAsync('/models/trains/'+train.series+'-cab.glb')
      const car=scene.clone(),legacy=train.series==='R46'||train.series.startsWith('R6'),route=nycRoute(code)
      const r160=train.series.startsWith('R160'),hood=train.series.startsWith('R62')
      const family=displayFamily(train.series),digital=family==='lcd'||family==='find'
      const screen=car.getObjectByName('cab_screen'),speed=car.getObjectByName('cab_speed')
      const original=screen.material
      check(Boolean(speed)===!legacy,code+' secondary speed display')
      const cab=nycCab(car,train)
      const signs=nycSigns(train,stops.at(-1).name,'21S',stops,{calls:stops,type:'Local'})
      signs.bind(car,0)
      const logo=car.getObjectByName('mta_roundel').material
      const disk=logo.map.image.getContext('2d')
      const pixel=(x,y)=>disk.getImageData(x,y,1,1).data.join(',')
      check(logo.alphaTest>0&&pixel(0,0)==='0,0,0,0'&&pixel(128,52)==='8,23,156,255'&&
        pixel(34,128)==='255,255,255,255',code+' MTA cutout or lettering missing')
      const main=screen.material.map
      for(const [pass,lang] of ['en'].entries()){
        const tag=code+' '+train.series+' '+lang,en=true
        const name=s=>en?s.en:s.name
        const inspectPanel=area=>inspect(car,area,tag,en)
        const frame=(kmh,notch,left,right,stop,at)=>{
          const state=tag+' '+stop.code+' '+[kmh,notch,left,right,at].join('/')
          cab.update(kmh,notch,left,right,stop.name,at,max)
          signs.update(stop.name,at)
          summary.frames++
          const dial=inspect(car,'cab_screen',state,en)
          const doors=left&&right?'Both open':left?'Left open':right?'Right open':'Closed'
          const handle=notch===-9?'EB':notch<0?'B'+(-notch):notch>0?'P'+notch:'N'
          const where=at?'AT':'NEXT'
          const readout=String(Math.round(kmh/1.609344))
          const gauge=[readout,'mph',String(Math.round(max/1.609344)),handle,'LIMIT','NOTCH',where,name(stop),doors]
          check(gauge.every(s=>dial.includes(s)),state+' missing cab value, got '+dial.join(', '))
          if(kmh>max)check(draws.get(main.image)[0].color==='#ff593f',state+' overspeed indicator')
          if(legacy)speedBox(car,readout,state)
          if(speed){
            check(inspectPanel('cab_speed').includes(readout),state+' secondary speed')
            // Aisle controllers paint diode banks for most Latin names.
            // Sampling pixels also covers NEXT, aliases and the route lamp.
            raster(car,'display_aisle',state,r160?1152:768,r160?123:128,
              c=>aisle(c,{series:train.series,family,route,next:name(stop),at}),1)
          }
          if(digital){
            const film=car.getObjectByName('display_door').material.map
            const labels=draws.get(film.image).map(t=>t.value)
            check(labels.includes(name(stop)),state+' active station missing on digital strip')
          }
        }
        const paper=car.getObjectByName('rider_map')??car.getObjectByName('rider_map_screen')
        const map=paper.material.map,v=main.version,g=map.version
        frame(0,-3,0,1,stops[0],true)
        check(screen.material.map===main&&main.version>v,tag+' stale instruments')
        check(map.version===g&&draws.get(map.image)?.some(s=>s.value==='New York City Subway'),
          tag+' wall map missing or reprinted')
        const rendered=main.version
        cab.update(0,-3,0,1,stops[0].name,true,max)
        check(main.version===rendered,tag+' unchanged display repainted')
        check(!!car.getObjectByName('display_door')===(!legacy||hood),tag+' incorrect board type')
        check(!!car.getObjectByName('display_ad')===(train.series==='R143'),tag+' incorrect matrix type')
        if(legacy){
          const poster=inspectPanel('rider_guide')
          check(poster.includes('A little more room')&&!poster.includes('21S'),tag+' missing courtesy poster')
          const cloth=car.getObjectByName('sign_front_route').material
          const disc=cloth.map.image.getContext('2d')
          check(cloth.alphaTest>0&&disc.getImageData(0,0,1,1).data[3]===0&&
            disc.getImageData(256,256,1,1).data[3]===255,tag+' route disc cutout')
        }
        const terminal=name(stops.at(-1)).toUpperCase()
        const display={series:train.series,family,route,dest:terminal,express:false}
        if(family==='lcd'){
          r211Raster(car,'sign_front_route',tag,256,256,c=>frontRoute(c,display))
          r211Raster(car,'sign_front_destination',tag,512,128,c=>frontDestination(c,display))
        }else if(r160)raster(car,'sign_front_route',tag,256,256,c=>r160Front(c,route))
        else if(nttLed(train.series))raster(car,'sign_front_route',tag,256,256,c=>frontRoute(c,{series:train.series,route,family,express:false}))
        else check(inspectPanel('sign_front_route').includes(route),tag+' wrong route')
        if(r160){
          const pages=r160Messages(route,terminal,'LOCAL',stops.map(s=>s.en))
          raster(car,'sign_side_destination',tag,666,128,c=>r160Side(c,route,pages[0]))
        }else if(train.series==='R46'){
          for(const key of ['sign_side_destination','sign_side_destination_in'])
            raster(car,key,tag,512,128,c=>sideDestination(c,{series:train.series,route,dest:terminal,family},key.endsWith('_in')))
        }else if(!legacy){
          const mode='LOCAL'
          const pages=family==='lcd'?r211Messages(route,name(stops.at(-1)),false,mode):
            nttMessages(train.series,route,name(stops.at(-1)),false,mode)
          const verify=family==='lcd'?r211Raster:raster
          verify(car,'sign_side_destination',tag,sideWidth(train.series),128,
            c=>sideDestination(c,{...display,sideMessage:pages[0]}))
        }else{
          const labels=inspectPanel('sign_side_destination').map(label=>label.toUpperCase())
          check(labels.includes(terminal)||terminal.split('–').every(part=>labels.includes(part)),tag+' destination')
          if(legacy)check(inspectPanel('sign_side_destination_in').map(s=>s.toUpperCase()).join('|')===
            labels.join('|'),tag+' printed rolls disagree')
        }
        check(inspectPanel('sign_car_number').includes(train.number)&&inspectPanel('rider_notices').includes(train.number),tag+' vehicle number')
        for(const stop of stops)frame(45,3,0,0,stop,false)
        frame(max+1,0,0,0,stops[0],false)
        frame(12,-9,0,0,stops[0],false)
        frame(0,-3,0,0,stops[0],true)
        frame(0,-3,1,0,stops[0],true)
        frame(0,-3,1,1,stops[0],true)
        frame(0,-3,0,1,stops[0],true)
      }
      cab.dispose()
      signs.dispose()
      check(screen.material===original,code+' cab material was not restored')

      const calls=stops.slice(0,6).toReversed()
      const reverse=nycSigns(train,stops[0].name,'34',stops,{calls})
      reverse.bind(scene,train.count-1)
      if(digital){
        const board=scene.getObjectByName('display_door').material.map.image
        const names=draws.get(board).map(t=>t.value)
        check(names.includes(calls[0].en),code+' reverse next stop')
      }
      const subway=scene.getObjectByName('rider_map')??scene.getObjectByName('rider_map_screen')
      check(draws.get(subway.material.map.image).some(t=>t.value==='New York City Subway'),code+' reverse map')
      check(inspect(scene,'sign_car_number',code+' reverse',true).includes(String(carNumber(train,train.count-1))),
        code+' last vehicle number')
      reverse.dispose()
    }
    return {errors,summary,trace}
  },process.argv.includes('--trace'))
  if(trace.length)console.log(trace.join('\n'))
  console.log(summary)
  assert.ok(summary.lines>=10)
  assert.deepEqual(errors,[])
} finally { await browser.close() }
