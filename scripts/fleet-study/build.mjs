// From the project root run node scripts/fleet-study/build.mjs.
// Supply an already bundled IIFE via --stdin for an offline build.
import {mkdir,readFile,writeFile,rename} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {text} from 'node:stream/consumers'
import {gzipSync} from 'node:zlib'

async function bundle(){
  if(process.argv.includes('--stdin'))return text(process.stdin)
  const {build}=await import('vite')
  const [{output}]=await build({configFile:false,publicDir:false,logLevel:'warn',
    build:{write:false,target:'es2022',lib:{entry:resolve('scripts/fleet-study/study.js'),formats:['iife'],name:'FleetStudy'}}})
  return output.find(item=>item.type==='chunk'&&item.isEntry).code
}

const code=await bundle()
if(!code.trim())throw Error('Empty fleet study')
const dir=resolve(process.env.TRAIN_MODELS??'public/models/trains')
const manifest=JSON.parse(await readFile(resolve(dir,'manifest.json'),'utf8'))
const family=['R160','R211'].find(name=>process.argv.includes('--'+name.toLowerCase()))
const couplings=process.argv.includes('--couplings')
const smee=process.argv.includes('--smee')
const ntt=process.argv.includes('--ntt')
const interiors=process.argv.includes('--interiors')
if([smee,ntt,family,couplings,interiors].filter(Boolean).length>1)throw Error('Select one fleet or study per build.')
const files=[],lighting=[]
async function embed(folder,name,series,kind,pilot=false){
  const glb=await readFile(resolve(folder,name))
  const doc=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)))
  const data=doc.scenes[doc.scene].extras
  if(data.code!==series||data.variant!==kind||pilot!==(data.interior==='pilot-4060'))throw Error('Unexpected model '+name)
  const payload=gzipSync(glb,{level:5}).toString('base64')
  files.push('<script type="application/octet-stream" data-model="/models/trains/'+name+'">'+payload+'</script>')
}
for(const [series,models] of Object.entries(manifest)){
  if(family&&!series.startsWith(family))continue
  if(smee&&!/^R(46|62A?|68A?)$/.test(series))continue
  if(ntt&&!/^R(142A?|143|160[AB]?|179|188|211[AST])$/.test(series))continue
  if(couplings&&!/^(R160[AB]?|R211[AS])$/.test(series))continue
  for(const kind of ['cab','coach'])await embed(dir,models[kind],series,kind)
  try{
    const name=series+'.bin'
    const grid=await readFile(resolve(dir,'lighting',name))
    lighting.push('<script type="application/octet-stream" data-lighting="/models/trains/lighting/'+name+'">'+
      gzipSync(grid,{level:5}).toString('base64')+'</script>')
  }catch(error){
    if(error.code!=='ENOENT')throw error
  }
}
// A stock-only export still works. Keep a single lighting method across
// all cars in a comparison during partial builds of the optional probes.
const grids=lighting.length*2===files.length?lighting.length:0
if(grids)files.push(...lighting)
else if(lighting.length)console.warn('Incomplete lighting pack. Using analytic lighting for every model.')
const pilot=resolve(process.env.TRAIN_PILOT??'artifacts/nyc-4060-pilot')
if(interiors&&manifest.R211A&&(process.env.TRAIN_PILOT||existsSync(pilot))){
  for(const kind of ['cab','coach'])await embed(pilot,'R211A-pilot-'+kind+'.glb','R211A',kind,true)
}
const count=files.length-grids
for(const name of ['car-ads','posters']){
  const path='art/'+name+'.png'
  files.push('<script type="application/octet-stream" data-art="/'+path+'">'+await readFile('public/'+path,'base64')+'</script>')
}
const licenses=await Promise.all(['node_modules/three/LICENSE','LICENSE','ASSETS.md','public/licenses/trains.md','public/licenses/art.md'].map(p=>readFile(p,'utf8')))
const template=await readFile('scripts/fleet-study/template.html','utf8')
const html=template.replace('/* CODE */',()=>code.replaceAll('</script','<\\/script'))
  .replace('<body>',interiors?'<body data-study="interiors">':couplings?'<body data-study="couplings">':smee?'<body data-study="smee">':ntt?'<body data-study="ntt">':'<body>')
  .replace('<!-- FILES -->',()=>files.join('\n'))+'\n<!--\n'+licenses.join('\n').replaceAll('--','–')+'\n-->\n'
const dest=process.env.STUDY_OUT??'artifacts/NYC-'+(interiors?'Interior':couplings?'Coupling':smee?'SMEE':ntt?'NTT':family??'Fleet')+'-Study.html'
await mkdir('artifacts',{recursive:true})
await writeFile(dest+'.tmp',html)
await rename(dest+'.tmp',dest)
console.log(count,'models and',grids,'light grids embedded in',dest,Math.round(Buffer.byteLength(html)/1048576),'MiB')
