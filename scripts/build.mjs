import {build} from 'vite'
import {readFile,writeFile,copyFile} from 'node:fs/promises'
import {resolve} from 'node:path'

const common={configFile:false,logLevel:'warn'}
await build({...common,build:{outDir:'dist/client',emptyOutDir:true,chunkSizeWarningLimit:950,target:'es2022'}})
await copyFile('LICENSE','dist/client/licenses/MIT.txt')
await copyFile('ASSETS.md','dist/client/licenses/ASSETS.md')
const shell=await readFile('dist/client/index.html','utf8')
await build({...common,publicDir:false,plugins:[{
  name:'embedded-index',
  resolveId(id){if(id==='virtual:game-index')return '\0game-index'},
  load(id){if(id==='\0game-index')return 'export default '+JSON.stringify(shell)}
}],build:{
  outDir:'dist/server',emptyOutDir:true,target:'es2022',minify:true,
  lib:{entry:resolve('worker/index.js'),formats:['es'],fileName:()=> 'index.js'},
  rolldownOptions:{output:{codeSplitting:false}}
}})
const code=await readFile('dist/server/index.js','utf8')
if(code.includes('node:fs')||code.includes('node:zlib')||code.includes('process.env.')||code.includes('__vite-browser-external'))
  throw Error('Server build contains local-only runtime dependencies')
// Wrangler config for `wrangler deploy --config dist/server/wrangler.json`.
// WORKER_NAME renames the Worker. CUSTOM_DOMAIN (comma separated) attaches hostnames in a Cloudflare zone you own.
const domains=(process.env.CUSTOM_DOMAIN||'').split(',').map(d=>d.trim()).filter(Boolean)
await writeFile('dist/server/wrangler.json',JSON.stringify({name:process.env.WORKER_NAME||'nyc-subway-simulator',main:'index.js',
 compatibility_date:'2026-05-01',workers_dev:true,...(domains.length?{routes:domains.map(pattern=>({pattern,custom_domain:true}))}:{}),
 assets:{directory:'../client',binding:'ASSETS',run_worker_first:['/','/index.html']}},null,1))
console.log('Client and Worker ready. Worker bytes',Buffer.byteLength(code))
