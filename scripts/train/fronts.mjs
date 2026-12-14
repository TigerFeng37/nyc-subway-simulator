// Run from the repository root after rebuilding stock, changing service
// assignments or revising front signage. No live URL or saved browser is used.
import {build} from 'vite'
import {chromium} from 'playwright'
import {existsSync} from 'node:fs'
import {mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
const out=process.env.FRONT_OUT||'public/art/front'
const requested=process.argv.slice(2)
const [{output}]=await build({configFile:false,publicDir:false,logLevel:'warn',
  build:{write:false,lib:{entry:'scripts/train/front-view.js',formats:['iife'],name:'frontViewer'}}})
await mkdir(out,{recursive:true})
const chrome=process.env.CHROME?{executablePath:process.env.CHROME}:existsSync(chromium.executablePath())?{}:{channel:'chrome'}
const browser=await chromium.launch({...chrome,args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({locale:'en-US'})
  page.on('pageerror',e=>console.error(e.message))
  page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,500))})
  await page.route('**/*',route=>{
    const path=new URL(route.request().url()).pathname
    if(path==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Train front render</title>'})
    if(/^\/models\/trains\/lighting\/R\d+[ABST]?\.bin$/.test(path))
      return existsSync('public'+path)?route.fulfill({path:'public'+path}):route.fulfill({status:204})
    if(/^\/models\/trains\/R\d+[ABST]?-(cab|coach)\.glb$|^\/art\/(car-ads|posters)\.png$/.test(path))
      return route.fulfill({path:'public'+path})
    return route.abort()
  })
  await page.goto('http://127.0.0.1/')
  await page.addScriptTag({content:output.find(file=>file.type==='chunk').code})
  const jobs=await page.evaluate(()=>frontViewer.jobs())
  for(const job of jobs){
    if(requested.length&&!requested.includes(job.code.slice(3))&&!requested.includes(job.series))continue
    const url=await page.evaluate(job=>frontViewer.portrait(job),job)
    if(!url.startsWith('data:image/webp;base64,'))throw Error('WebP encoding failed')
    const data=Buffer.from(url.split(',')[1],'base64')
    await writeFile(join(out,job.file),data)
    console.log(job.file,data.length)
  }
}finally{await browser.close()}
