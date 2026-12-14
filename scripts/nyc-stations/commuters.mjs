// Geometry LODs and a guttered texture atlas, shared by all stations.
// Run after commuters.py. No mesh processing is needed in the simulator.
import {readFile,writeFile} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
import {MeshoptSimplifier as opt} from 'three/addons/libs/meshopt_simplifier.module.js'
import {chromium} from 'playwright'

const work='artifacts/station-work/humans/'
const people=JSON.parse(await readFile(work+'wardrobe.json','utf8'))
const buf=await readFile(work+'wardrobe.bin')
const images=new Map()
const width=4096,height=2560,gap=5
for(const m of people)for(const {material:[id,ao],tag} of m.parts){
  const size=tag==='shoes'?256:tag==='eyes'||tag==='brow'?128:512
  images.set(id,{id,ao,tag,size})
}
const tiles=[...images.values()].sort((a,b)=>b.size-a.size)
for(let i=0,area=0;i<tiles.length;i++){
  const t=tiles[i],n=512/t.size,k=area%(512*512)/t.size**2
  const cell=Math.floor(area/(512*512))
  t.x=512*(cell%8)+(k%n)*t.size
  t.y=512*Math.floor(cell/8)+Math.floor(k/n)*t.size
  area+=t.size**2
  if(t.y+t.size>height)throw Error('Atlas capacity exceeded')
}
// Spend most of the skin texels on the face and ears.
const plain=[[0,0],[1,1]]
const skinX=[[0,0],[.68,.2],[1,1]],skinY=[[0,0],[.19,.13],[.78,.87],[1,1]]
const map=(v,points)=>{
  v=Math.min(1,Math.max(0,v))
  for(let i=1;i<points.length;i++){
    const [h,b]=points[i],[l,a]=points[i-1]
    if(v<=h)return a+(b-a)*(v-l)/(h-l)
  }
}
async function materials(){
  const browser=await chromium.launch(process.env.CHROME?{channel:process.env.CHROME}:{})
  try{
    const page=await browser.newPage()
    await page.evaluate(([w,h])=>{
      const canvas=document.createElement('canvas')
      canvas.width=w;canvas.height=h
      window.ctx=canvas.getContext('2d')
      ctx.imageSmoothingQuality='high'
    },[width,height])
    const png=async id=>'data:image/png;base64,'+(await readFile(work+id)).toString('base64')
    for(const {id,ao,tag,x,y,size} of tiles){
      const main=await png(id),shade=ao?await png(ao):null
      await page.evaluate(async ({main,shade,x,y,size,gap,xs,ys})=>{
        const {ctx}=window
        const rect=size-2*gap
        for(const src of [main,shade]){
          if(!src)continue
          const im=new Image()
          im.src=src;await im.decode()
          ctx.save()
          if(src===shade){
            ctx.globalCompositeOperation='multiply'
            ctx.globalAlpha=.56
          }
          ctx.beginPath()
          ctx.rect(x,y,size,size)
          ctx.clip()
          for(let i=1;i<xs.length;i++)for(let j=1;j<ys.length;j++){
            const [u,a]=xs[i-1],[v,b]=xs[i],[s,c]=ys[j-1],[t,d]=ys[j]
            const left=x+gap+rect*a,top=y+gap+rect*(1-d)
            ctx.drawImage(im,u*im.width,(1-t)*im.height,(v-u)*im.width,(t-s)*im.height,
              left,top,(b-a)*rect+.5,(d-c)*rect+.5)
          }
          ctx.restore()
        }
        // Repeat the nearest texels around each island to protect distant mips.
        const left=x+gap,top=y+gap
        for(const s of [0,1]){
          ctx.drawImage(ctx.canvas,left+s*(rect-1),top,1,rect,x+s*(size-gap),top,gap,rect)
          ctx.drawImage(ctx.canvas,x,top+s*(rect-1),size,1,x,y+s*(size-gap),size,gap)
        }
      },{main,shade,x,y,size,gap,xs:tag==='skin'?skinX:plain,ys:tag==='skin'?skinY:plain})
    }
    const sheet=await page.evaluate(()=>window.ctx.canvas.toDataURL('image/webp',.90))
    if(!sheet.startsWith('data:image/webp;'))throw Error('WebP encoder required')
    const out=Buffer.from(sheet.split(',')[1],'base64')
    await writeFile('public/models/commuters.webp',out)
    console.log('commuters.webp',out.length)
  }finally{await browser.close()}
}

const budgets={
  skin:[5220,1270,320,112],coat:[4800,1290,420,170],pants:[1840,618,216,85],
  shoes:[830,280,80,34],hair:[2150,640,175,54],eyes:[172,100,0,0],brow:[192,88,0,0]
}
const shade={skin:0,eyes:0,brow:0,hair:1,coat:2,pants:3,shoes:4}
const short=x=>Math.min(65535,Math.max(0,Math.round(65535*x)))

function reduce(person){
  const vertices=[],lods=[[],[],[],[]]
  for(const p of person.parts){
    const {offset,vertices:n,tag,count,material:[id]}=p
    const src=new Float32Array(buf.buffer,buf.byteOffset+offset,n*16)
    let indices=new Uint32Array(buf.buffer,buf.byteOffset+offset+n*64,count)
    const {x,y,size}=images.get(id),skin=tag==='skin'
    const attrs=new Float32Array(n*5)
    for(let i=0;i<n;i++)attrs.set(src.subarray(i*16+3,i*16+8),i*5)
    const remap=new Map()
    for(let step=0;step<4;step++){
      const goal=budgets[tag][step]*3
      if(!goal)continue
      if(indices.length>goal){
        const a=step>1?.002:.009,b=step>1?.004:.022
        const flags=step<1?['Permissive']:['Permissive','Prune']
        ;[indices]=opt.simplifyWithAttributes(indices,src,16,attrs,5,[a,a,a,b,b],null,goal,.18,flags)
      }
      for(const v of indices){
        let mapped=remap.get(v)
        if(mapped===undefined){
          mapped=vertices.length
          const row=src.slice(v*16,v*16+16)
          row[6]=(x+gap+map(row[6],skin?skinX:plain)*(size-2*gap))/width
          row[7]=1-(y+gap+(1-map(row[7],skin?skinY:plain))*(size-2*gap))/height
          let slot=shade[tag]
          if(slot===2&&row[1]<person.joints[0][1]-.032)slot=3
          vertices.push({row,slot})
          remap.set(v,mapped)
        }
        lods[step].push(mapped)
      }
    }
  }
  const n=vertices.length
  if(n>65535)throw Error('Index overflow')
  // All resolutions share vertex arrays. Write array by array for gzip.
  const P=new Int16Array(n*3),N=new Int8Array(n*4),UV=new Uint16Array(n*2)
  const J=new Uint8Array(n*4),W=new Uint8Array(n*4)
  vertices.forEach(({row,slot},i)=>{
    for(let j=0;j<3;j++){
      P[3*i+j]=Math.round(row[j]*16384)
      N[4*i+j]=Math.round(row[3+j]*127)
    }
    N[4*i+3]=slot
    UV[2*i]=short(row[6]);UV[2*i+1]=short(row[7])
    let rest=255
    for(let j=3;j>=0;j--){
      J[4*i+j]=row[8+j]
      W[4*i+j]=j?Math.round(row[12+j]*255):rest
      rest-=W[4*i+j]
    }
  })
  const header=new Uint32Array([n,...lods.map(l=>l.length)])
  console.log(n+' vertices, triangles',lods.map(l=>l.length/3).join(' / '))
  const data=[header,new Float32Array(person.joints.flat()),P,N,UV,J,W,...lods.map(l=>new Uint16Array(l))]
  const pad=(4-data.reduce((sum,a)=>sum+a.byteLength,0)%4)%4
  return Buffer.concat([...data.map(a=>Buffer.from(a.buffer)),Buffer.alloc(pad)])
}
await opt.ready
if(!process.env.MESH_ONLY)await materials()
const out=gzipSync(Buffer.concat([Buffer.from([78,89,67,1,people.length,20,4,0]),...people.map(reduce)]),{level:9})
await writeFile('public/models/commuters.bin',out)
console.log('commuters.bin',out.length)
