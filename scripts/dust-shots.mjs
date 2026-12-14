// Underground dust screenshots.
// Usage: node scripts/dust-shots.mjs [low|high|auto] [--ios] [--compare] [--out tmp/dust] [--port 5311] [--only name] [--tag suffix]
// --compare shoots every view twice (?dust=0 "before", ?dust=1 "after") and prints the mean luminance of the darkest 5% of pixels.
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve,join} from 'node:path'

const arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i>=0?process.argv[i+1]:d}
const quality=['low','high','auto'].find(q=>process.argv.includes(q))||'high'
const phone=process.argv.includes('--ios')
const compare=process.argv.includes('--compare')
const root=process.cwd()
const out=resolve(arg('out','tmp/dust'))
const port=Number(arg('port',5311))
const only=arg('only')
const tag=arg('tag',quality+(phone?'-ios':''))
mkdirSync(out,{recursive:true})
const base='http://127.0.0.1:'+port
const iosUA='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'

// Ride (auto-pilot) at 4x until window.__dust (the world's density, exposed by ?dust) satisfies `until`,
// then drop to 1x so the frame is taken a few metres past the trigger. Digit5 = front view, Digit6 = platform.
// window.__dust jumps 0 -> 1 across a portal; >=.85 is about 10 m inside.
const shots=[
  {name:'cab-tunnel',url:'/?line=6&station=631&dir=1',key:'Digit5',until:'d>=.99',fast:true},
  {name:'platform',url:'/?line=6&station=631&dir=1',key:'Digit6'},
  {name:'cab-portal',url:'/?line=6&station=612&dir=1',key:'Digit5',until:'d>=.85&&d<.95',fast:true},
  {name:'city-hall',url:'/?line=6&station=640&dir=1&loop=1',key:'Digit6',cityHall:true},
].filter(s=>!only||s.name===only)

const server=await createServer({configFile:false,root,logLevel:'warn',server:{host:'127.0.0.1',port,strictPort:true}})
await server.listen()
let browser
// Returns luminance (0-255) arrays for a PNG.
async function lum(file){
  const p=await browser.newPage()
  const v=await p.evaluate(async b64=>{
    const img=new Image();img.src='data:image/png;base64,'+b64;await img.decode()
    const c=document.createElement('canvas');c.width=img.width;c.height=img.height
    const g=c.getContext('2d');g.drawImage(img,0,0)
    const d=g.getImageData(0,0,c.width,c.height).data,l=[]
    for(let i=0;i<d.length;i+=4)l.push(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2])
    return {w:c.width,h:c.height,l}
  },readFileSync(file).toString('base64'))
  await p.close();return v
}
const mean=(l,ix)=>ix.reduce((a,i)=>a+l[i],0)/ix.length
// Darkest 5% of pixels (by "before" luminance) and the far bore: the darkest 30% of the central
// rectangle (x 25-75%, y 30-70%). The same pixel sets are measured in both frames.
async function measure(before,after){
  const B=await lum(before),A=await lum(after),n=B.l.length
  const order=[...Array(n).keys()].sort((i,j)=>B.l[i]-B.l[j])
  const dark=order.slice(0,Math.floor(n*.05))
  const centre=order.filter(i=>{const x=(i%B.w)/B.w,y=Math.floor(i/B.w)/B.h;return x>=.25&&x<=.75&&y>=.3&&y<=.7})
  const far=centre.slice(0,Math.floor(centre.length*.3))
  const f=ix=>[mean(B.l,ix),mean(A.l,ix)]
  // Halo ring: pixels within 12-30 px of a "before" pixel brighter than 230 (separable box dilation).
  const dil=(m,r)=>{
    const {w,h}=B,t=new Uint8Array(n),o=new Uint8Array(n)
    for(let y=0;y<h;y++){let last=-1e9
      for(let x=0;x<w;x++){if(m[y*w+x])last=x;if(x-last<=r)t[y*w+x]=1}
      last=1e9
      for(let x=w-1;x>=0;x--){if(m[y*w+x])last=x;if(last-x<=r)t[y*w+x]=1}}
    for(let x=0;x<w;x++){let last=-1e9
      for(let y=0;y<h;y++){if(t[y*w+x])last=y;if(y-last<=r)o[y*w+x]=1}
      last=1e9
      for(let y=h-1;y>=0;y--){if(t[y*w+x])last=y;if(last-y<=r)o[y*w+x]=1}}
    return o
  }
  const cut=Math.min(230,B.l.reduce((a,v)=>Math.max(a,v),0)-12),src=Uint8Array.from(B.l,v=>v>cut?1:0),inner=dil(src,12),outer=dil(src,30)
  const ring=[];for(let i=0;i<n;i++)if(outer[i]&&!inner[i])ring.push(i)
  return {dark:f(dark),far:f(far),ring:ring.length?f(ring):[0,0]}
}
try{
  const args=['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']
  try{browser=await chromium.launch({channel:'chrome',headless:true,args})}
  catch(e){browser=await chromium.launch({headless:true,args})}
  for(const s of shots){
    const pair={}
    for(const mode of compare?['before','after']:['after']){
      const t0=Date.now()
      const context=await browser.newContext({viewport:phone?{width:844,height:390}:{width:1280,height:720},deviceScaleFactor:1,locale:'en-US',timezoneId:'America/New_York',...(phone?{userAgent:iosUA,hasTouch:true,isMobile:true}:{})})
      await context.addInitScript(q=>{
        localStorage.setItem('ts:language:v1','en')
        localStorage.setItem('ts:prefs:v1',JSON.stringify({quality:q,ambientOcclusion:'on',light:'day',muted:true,announcements:false,shake:false,assist:false}))
      },quality)
      const page=await context.newPage()
      page.setDefaultTimeout(180000)
      page.on('pageerror',e=>console.warn('pageerror:',e.message))
      page.on('console',m=>{if(m.type()==='error')console.warn('console.error:',m.text().slice(0,300))})
      const file=join(out,s.name+'-'+tag+(compare?'-'+mode:'')+'.png')
      try{
        await page.goto(base+s.url+'&dust='+(mode==='before'?0:1),{waitUntil:'domcontentloaded'})
        await page.waitForSelector('#card')
        await page.locator('[data-do="ride"]:visible').first().click()
        await page.waitForSelector('#view')
        await page.waitForSelector('#loading',{state:'hidden',timeout:180000})
        await page.waitForSelector('#heads-up')
        await page.mouse.move(0,0)
        if(s.cityHall){
          // The loop opens with a pause card; resume, then settle on the platform view.
          const resume=page.locator('[data-act=resume]:visible')
          if(await resume.count())await resume.first().click()
        }
        await page.keyboard.press(s.key)
        if(s.fast){
          await page.keyboard.press('KeyT');await page.keyboard.press('KeyT')
          // window.__dust is the unforced density, so "before" shots trigger at the same place.
          await page.waitForFunction(`(()=>{const d=window.__dust;return d!==undefined&&(${s.until})})()`,null,{polling:'raf',timeout:240000})
          await page.keyboard.press('KeyT')
        }
        if(await page.locator('#heads-up:visible').count())await page.keyboard.press('KeyH')
        await page.waitForTimeout(s.fast?600:3000)
        await page.screenshot({path:file})
        pair[mode]=file
        console.log(file,((Date.now()-t0)/1000).toFixed(1)+'s')
      }catch(e){
        console.warn(s.name,mode,'failed:',e.message.split('\n')[0])
        await page.screenshot({path:file.replace('.png','-failure.png')}).catch(()=>{})
      }finally{await context.close()}
    }
    if(compare&&pair.before&&pair.after){
      const m=await measure(pair.before,pair.after),pc=([b,a])=>'before '+b.toFixed(2)+' after '+a.toFixed(2)+' delta '+((a-b)/255*100).toFixed(2)+'% of full scale'
      console.log(s.name,'darkest-5%:',pc(m.dark))
      console.log(s.name,'far bore  :',pc(m.far))
      console.log(s.name,'halo ring :',pc(m.ring))
    }
  }
}finally{
  await browser?.close()
  await server.close()
}
