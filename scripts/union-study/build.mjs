// From the project root run node scripts/union-study/build.mjs (Node 24+).
// All imports point at embedded modules. There is no runtime dev server.
import {stripTypeScriptTypes} from 'node:module'
import {linkSync,mkdirSync,readdirSync,readFileSync,renameSync,unlinkSync,writeFileSync,existsSync} from 'node:fs'
import {extname,posix} from 'node:path'
import {gzipSync} from 'node:zlib'
import {stationData} from '../nyc-stations/datasets.mjs'
import {worldArt} from '../art/world-files.mjs'
import {services} from '../../src/nyc-services.ts'
import {getTrainSpec} from '../../src/train/fleet.ts'

const imports={}
function embed(file){
  const key='study/'+file
  if(key in imports)return key
  imports[key]=''
  let code=readFileSync(file,'utf8')
  if(file.endsWith('.ts'))code=stripTypeScriptTypes(code,{mode:'strip'})
  if(file.endsWith('.json'))code='export default '+JSON.stringify(JSON.parse(code))
  // Scene modules use static ESM imports and re-exports only. JSON becomes
  // a normal JS default export so file:// needs no JSON assertion support.
  code=code.replace(/(\bfrom\s*|\bimport\s*)(['"])(three(?:\/addons\/[^'"]+)?|\.\.?\/[^'"\n]+)\2(?:\s*with\s*\{\s*type\s*:\s*['"]json['"]\s*\})?/g,
    (_,prefix,quote,spec)=>{
      const path=spec==='three'?'node_modules/three/build/three.module.js':
        spec.startsWith('three/addons/')?spec.replace('three/addons/','node_modules/three/examples/jsm/'):
        posix.join(posix.dirname(file),spec)
      return prefix+quote+embed(path)+quote
    })
  imports[key]='data:text/javascript;base64,'+Buffer.from(code).toString('base64')
  return key
}
// --scenery [output.html] packages the scenic platforms separately, without
// replacing a user's full-simulator build or its Union Square bookmark.
const scenery=process.argv[2]==='--scenery'
// Both builds use the original door warning. The local L train preview
// also includes a field recording of the R160 terminal announcement.
const recorded=process.argv[2]==='--local-pa'
const source=scenery?'scripts/scenery-study':'scripts/union-study'
const entry=embed(source+'/study.js')
// Include the D even when viewing from the Q. Stillwell has multiple
// working tracks, each of which requests its own fleet at the terminal.
// The full ride also offers factory interiors without a default route.
// Cars and light grids are still inflated only when requested.
const series=scenery?
  [...new Set(['W','7','N','F','FX','Q','D','4','1','A'].map(route=>getTrainSpec(services[route][1]).series))]:
  Object.keys(JSON.parse(readFileSync('public/models/trains/manifest.json','utf8')))
const files=[
  'data/nyc-buildings.bin','data/nyc-districts.bin','data/nyc12.bin','data/nyc-parcels.bin','data/nyc-roofscape.bin',
  'data/nyc-tidal.bin',
  ...scenery?[]:['audio/field.wav','audio/regions.json','audio/nyc.wav','audio/nyc.json',
    'audio/pa.wav','audio/pa.json','audio/pa.js','audio/traction.js','audio/rail.js'],
  'models/commuters.bin','models/commuters.webp',
  ...readdirSync('public/materials').filter(name=>/\.(jpg|hdr)$/.test(name)).sort().map(name=>'materials/'+name),
  ...['posters','facades','nyc-facades','car-ads','riverside-trees','windscreen-grime','side-window-grime'].map(name=>'art/'+name+'.png'),
  ...worldArt.map(name=>'art/nyc-'+name+'.webp'),
  ...series.flatMap(series=>['cab','coach'].map(kind=>'models/trains/'+series+'-'+kind+'.glb')),
  ...series.map(id=>'models/trains/lighting/'+id+'.bin').filter(file=>existsSync('public/'+file))
]
const mime={'.bin':'application/octet-stream','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.glb':'model/gltf-binary','.hdr':'image/vnd.radiance',
  '.wav':'audio/wav','.json':'application/json','.js':'text/javascript'}
const assets=files.map(file=>{
  const type=mime[extname(file)]
  const useRecording=recorded&&(file==='audio/pa.json'||file==='audio/pa.wav')
  const bytes=readFileSync(useRecording?'artifacts/audio/recorded/'+posix.basename(file):'public/'+file)
  const compressed=file.endsWith('.glb')||file.endsWith('.hdr')||file.startsWith('models/trains/lighting/')
  const data=compressed?gzipSync(bytes):bytes
  return `<script type="application/octet-stream" data-path="/${file}" data-mime="${type}"${compressed?' data-gzip':''}>${data.toString('base64')}</script>`
})
// RailWorld loads this face before it paints street names and curb signs.
const condensed=readFileSync('node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal.woff2','base64')
const notices=['LICENSE','node_modules/three/LICENSE','node_modules/@fontsource/barlow-condensed/LICENSE','ASSETS.md','public/data/README.md','public/licenses/trains.md','public/licenses/art.md','public/licenses/data.md','public/licenses/audio.md']
  .map(file=>file+'\n\n'+readFileSync(file,'utf8')).join('\n\n').replaceAll('&','&amp;').replaceAll('<','&lt;')
const survey=stationData.filter(name=>name!=='nyc-map-platforms.json').map(name=>{
  const bytes=readFileSync('src/data/'+name)
  return '<a download="'+name+'" href="data:application/json;base64,'+bytes.toString('base64')+'">'+name+'</a>'
})
const html=readFileSync(source+'/template.html','utf8')
  .replace('<style>','<style>\n@font-face{font-family:"Barlow Condensed";font-weight:600;src:url(data:font/woff2;base64,'+condensed+') format("woff2")}')
  .replace('data-pa="standard"',recorded?'data-pa="recorded"':'data-pa="standard"')
  .replace('<!-- PA NOTE -->',recorded?
    'Newer trains play Charlie Pellett’s door warning recorded by carroll27 and a terminal call recorded by jerk01. Station names are synthesized.':
    'Newer trains play Charlie Pellett’s door warning recorded by carroll27 at 50th Street. Station names are synthesized.')
  .replace('<!-- SURVEY -->',()=>survey.join(' · '))
  .replace('/* WALK */',()=>readFileSync('src/nyc-walk.css','utf8'))
  .replace('<!-- NOTICES -->',()=>notices)
  .replace('<!-- ASSETS -->',()=>assets.join('\n'))
  .replace('<!-- MODULES -->',()=>`<script type="importmap">${JSON.stringify({imports})}</script>
<script>import('${entry}').catch(reportErrorMessage)</script>`)
mkdirSync('artifacts',{recursive:true})
const output=recorded?'artifacts/audio/NYC-Recorded-PA.html':
  scenery?process.argv[3]||'artifacts/NYC-Platform-Views.html':'artifacts/NYC-Subway-Simulator.html'
writeFileSync(output+'.tmp',html)
renameSync(output+'.tmp',output)
// Existing file bookmarks from the Union Square study stay usable.
if(!scenery&&!recorded){
  const previous='artifacts/NYC-Union-Square.html'
  if(existsSync(previous))unlinkSync(previous)
  linkSync(output,previous)
}
console.log(output,Object.keys(imports).length,'modules,',files.length,'assets,',(Buffer.byteLength(html)/1048576).toFixed(1),'MiB')
