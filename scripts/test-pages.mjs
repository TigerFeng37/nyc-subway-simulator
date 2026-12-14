// Check Pages routing and caching against a running local Wrangler preview.
import assert from 'node:assert/strict'

const base='http://127.0.0.1:'+Number(process.env.PORT||8788)
async function request(path,status=200,method='GET'){
  const response=await fetch(base+path,{method,redirect:'manual'})
  assert.equal(response.status,status,method+' '+path+' returned '+response.status)
  return response
}
const home=await request('/?line=7&station=718')
const html=await home.text()
assert.match(html,/<html lang="en">/)
assert.match(home.headers.get('cache-control'),/no-cache/)
assert.match(html,/property="og:locale" content="en_US"/)
assert.equal(await (await request('/?lang=ja')).text(),html)
const health=await request('/api/health')
assert.equal((await health.json()).status,'ok')
assert.equal(health.headers.get('cache-control'),'no-store')
await request('/api/health',405,'POST')

const entry=html.match(/src="(\/assets\/[^"]+\.js)"/)?.[1]
assert.ok(entry,'missing Vite entry')
const js=await request(entry,200,'HEAD')
assert.match(js.headers.get('content-type'),/javascript/)
assert.match(js.headers.get('cache-control'),/immutable/)
for(const path of ['/models/trains/R142-cab.glb','/data/nyc13.bin','/audio/pa.wav']){
  const asset=await request(path,200,'HEAD')
  assert.doesNotMatch(asset.headers.get('content-type'),/text\/html/)
  assert.doesNotMatch(asset.headers.get('cache-control')||'',/immutable/)
}
for(const path of ['/data/missing.bin','/data/rail.json','/licenses/live.md','/licenses/Noto-Sans-JP.txt','/_worker.js','/_headers','/_routes.json']){
  await request(path,404)
}
console.log('Pages metadata, health, caching, game assets and missing paths passed.')
