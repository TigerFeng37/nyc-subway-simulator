// Run from the project root. A pre-bundled IIFE may be supplied on stdin.
import {mkdir,readdir,readFile,rename,writeFile} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {resolve,extname} from 'node:path'
import {text} from 'node:stream/consumers'
import {gzipSync} from 'node:zlib'

async function bundle(){
  if(process.argv.includes('--stdin'))return text(process.stdin)
  const {build}=await import('vite')
  const [{output}]=await build({configFile:false,publicDir:false,logLevel:'warn',
    build:{write:false,target:'es2022',lib:{entry:resolve('scripts/walkthrough/walk.js'),formats:['iife'],name:'R211TWalk'}}})
  return output.find(item=>item.type==='chunk'&&item.isEntry).code
}
const code=await bundle()
if(!code.trim())throw Error('Empty walkthrough')
const materials=(await readdir('public/materials')).filter(name=>/\.(jpg|hdr)$/.test(name)).sort()
const paths=[
  ...materials.map(name=>'materials/'+name),
  ...['riverside-trees','car-ads','posters','facades'].map(id=>'art/'+id+'.png'),
  ...['cab','coach'].map(id=>'models/trains/R211T-'+id+'.glb')
]
const grid='models/trains/lighting/R211T.bin'
if(existsSync('public/'+grid))paths.push(grid)
const media={'.jpg':'image/jpeg','.png':'image/png','.glb':'model/gltf-binary','.hdr':'image/vnd.radiance'}
const files=[]
for(const path of paths){
  const bytes=await readFile('public/'+path)
  const type=media[extname(path)]??'application/octet-stream'
  const compress=path.endsWith('.glb')||path.endsWith('.hdr')||path===grid
  const payload=(compress?gzipSync(bytes,{level:5}):bytes).toString('base64')
  files.push('<script type="application/octet-stream" data-file="/'+path+'" data-mime="'+type+'"'+(compress?' data-gzip':'')+'>'+payload+'</script>')
}
const licenses=await Promise.all(['node_modules/three/LICENSE','LICENSE','ASSETS.md','public/licenses/trains.md'].map(p=>readFile(p,'utf8')))
const template=await readFile('scripts/walkthrough/template.html','utf8')
const html=template.replace('/* CODE */',()=>code.replaceAll('</script','<\\/script'))
  .replace('<!-- FILES -->',()=>files.join('\n'))+'\n<!--\n'+licenses.join('\n').replaceAll('--','–')+'\n-->\n'
const dest='artifacts/NYC-R211T-Walkthrough.html'
await mkdir('artifacts',{recursive:true})
await writeFile(dest+'.tmp',html)
await rename(dest+'.tmp',dest)
console.log('Embedded',paths.length,'files in',dest,Math.round(Buffer.byteLength(html)/1048576),'MiB')
