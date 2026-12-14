// Run from the project root. A pre-bundled IIFE may be supplied on stdin.
import {mkdir,readdir,readFile,writeFile} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {resolve,extname} from 'node:path'
import {text} from 'node:stream/consumers'

async function bundle(){
  if(process.argv.includes('--stdin'))return text(process.stdin)
  const {build}=await import('vite')
  const [{output}]=await build({configFile:false,publicDir:false,logLevel:'warn',
    build:{write:false,target:'es2022',lib:{entry:resolve('scripts/light-study/study.js'),formats:['iife'],name:'NYCStudy'}}})
  return output.find(item=>item.type==='chunk'&&item.isEntry).code
}

const code=await bundle()
if(!code.trim())throw Error('Empty lighting study')
const materials=(await readdir('public/materials')).filter(name=>/\.(jpg|hdr)$/.test(name)).sort()
const paths=[
  ...materials.map(name=>'materials/'+name),
  ...['riverside-trees','car-ads','posters','facades'].map(id=>'art/'+id+'.png'),
  ...['cab','coach'].map(id=>'models/trains/R188-'+id+'.glb')
]
const grid='models/trains/lighting/R188.bin'
if(existsSync('public/'+grid))paths.push(grid)
const media={'.jpg':'image/jpeg','.png':'image/png','.glb':'model/gltf-binary','.hdr':'image/vnd.radiance'}
const files=[]
for(const path of paths){
  const content=await readFile('public/'+path,'base64')
  const type=media[extname(path)]??'application/octet-stream'
  files.push('<script type="application/octet-stream" data-file="/'+path+'" data-mime="'+type+'">'+content+'</script>')
}
const licenses=await Promise.all(['node_modules/three/LICENSE','LICENSE','ASSETS.md'].map(p=>readFile(p,'utf8')))
const template=await readFile('scripts/light-study/template.html','utf8')
const html=template.replace('/* CODE */',()=>code.replaceAll('</script','<\\/script'))
  .replace('<!-- FILES -->',()=>files.join('\n'))+'\n<!--\n'+licenses.join('\n').replaceAll('--','–')+'\n-->\n'
await mkdir('artifacts',{recursive:true})
await writeFile('artifacts/NYC-Light-Study.html',html)
console.log('Embedded',paths.length,'files in artifacts/NYC-Light-Study.html')
