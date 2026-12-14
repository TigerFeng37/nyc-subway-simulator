// Run from the repository root with node scripts/road-study/build.mjs.
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {build} from 'vite'

const [{output}]=await build({configFile:false,publicDir:false,logLevel:'warn',
  build:{write:false,target:'es2022',lib:{entry:resolve('scripts/road-study/study.js'),formats:['iife'],name:'RoadStudy'}}})
const js=output.find(o=>o.type==='chunk'&&o.isEntry).code
const asset=name=>readFile('public/materials/'+name,'base64')
const [page,sky,paving,license,three,assets]=await Promise.all([
  readFile('scripts/road-study/template.html','utf8'),
  asset('kloofendal_38d_partly_cloudy_puresky.hdr'),asset('aerial_asphalt_01_Diffuse.jpg'),
  ...['LICENSE','node_modules/three/LICENSE','ASSETS.md'].map(name=>readFile(name,'utf8'))
])
const html=page.replace('SKY_DATA',sky).replace('PAVING_DATA',paving)
  .replace('/* STUDY */',()=>js.replaceAll('</script','<\\/script'))+
  '\n<!--\n'+[license,three,assets].join('\n').replaceAll('--','–')+'\n-->\n'
await mkdir('artifacts',{recursive:true})
await writeFile('artifacts/NYC-Road-Fleet.html',html)
console.log('Built artifacts/NYC-Road-Fleet.html')
