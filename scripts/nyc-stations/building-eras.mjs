// Run from the project root with Node 24+. Pass --city for current NYC
// Open Data or --city=year-built.csv for a saved copy of the same query.
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {constructionEra,eras,localEra} from '../../src/scene/nyc-eras.ts'
import {districts} from '../../src/scene/nyc-districts.ts'

const read=name=>{
  const bytes=gunzipSync(readFileSync('public/data/nyc-'+name+'.bin'))
  return bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
}
const t=districts(new Int32Array(read('buildings')),read('districts'))
const counts=()=>eras.map(()=>0)
const row=(name,n)=>{
  const sum=n.reduce((a,b)=>a+b)
  const share=v=>(100*v/sum).toFixed(1)+'%'
  console.log('| '+[name,sum.toLocaleString('en-US'),...n.map(share),share(n[0]+n[1])].join(' | ')+' |')
}
console.log('| Scope | Sites | '+eras.join(' | ')+' | Through 1945 |')
console.log('|---|'+'---:|'.repeat(eras.length+2))
const city=process.argv.find(s=>s==='--city'||s.startsWith('--city='))
if(city){
  const url=new URL('https://data.cityofnewyork.us/resource/5zhs-2jue.csv')
  // Match the same feature filter as footprints.py. BIN starts with the
  // borough code. Aggregate on the server to avoid fetching geometries.
  url.search=new URLSearchParams({
    $select:'substring(bin::text,1,1) as borough,construction_year,count(*) as footprints',
    $where:'feature_code=2100',$group:'borough,construction_year',
    $order:'borough,construction_year',$limit:'5000'
  })
  const data=city==='--city'?await fetch(url).then(r=>{
    if(!r.ok)throw Error(r.status+' '+r.statusText)
    return r.text()
  }):readFileSync(city.slice(7),'utf8')
  const lines=data.trim().split(/\r?\n/)
  if(lines.shift()!=='"borough","construction_year","footprints"'||!lines.length||lines.length>=5000)
    throw Error('Unexpected or truncated NYC response')
  const borough=['Citywide','Manhattan','Bronx','Brooklyn','Queens','Staten Island']
  const rows=borough.map(counts)
  for(const line of lines){
    const match=/^"([1-5])",(?:"([0-9]{1,4})")?,"(\d+)"$/.exec(line)
    if(!match)throw Error('Unexpected NYC row '+line)
    const [,id,y,n]=match,bucket=constructionEra(+(y||0))
    rows[+id][bucket]+=+n;rows[0][bucket]+=+n
  }
  for(const [i,name] of borough.entries())row(name,rows[i])
}
const packed=counts()
let estimated=0
for(let i=0;i<t.blocks.length;i+=8){
  const year=t.blocks[i+7]
  packed[constructionEra(year)]++
  if(!year&&localEra(t,i)!==5)estimated++
}
row('Simulator',packed)
console.log('\nSimulator counts in column order',packed.join(', '))
console.log('Undated sites with a nearby comparison',estimated,'of',packed[5])
