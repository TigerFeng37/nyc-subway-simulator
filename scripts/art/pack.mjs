// Pack generated images into the sheets the game loads.
// node scripts/art/pack.mjs <folder>
// Looks for these files (PNG, JPEG or WebP) and packs every complete set:
//   car-ad-1 ... car-ad-8   -> public/art/car-ads.png      2 x 4 cards of 1024 x 512
//   poster-1 ... poster-4   -> public/art/posters.png      2 x 2 squares of 627 x 627
//   facade-1 ... facade-4   -> public/art/facades.png      2 x 2 squares of 627 x 627 (tileable)
//   tree-1 ... tree-4       -> public/art/riverside-trees.png  2 x 2 squares, transparent background
// Each image is scaled to cover its cell and centre-cropped.
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {extname,join} from 'node:path'
import {chromium} from 'playwright'

const dir=process.argv[2]
if(!dir){console.error('Usage: node scripts/art/pack.mjs <folder>');process.exit(1)}
const find=name=>['.png','.jpg','.jpeg','.webp'].map(e=>join(dir,name+e)).find(existsSync)
const sets=[
  {prefix:'car-ad',count:8,out:'public/art/car-ads.png',w:2048,h:2048,cols:2,rows:4,alpha:false},
  {prefix:'poster',count:4,out:'public/art/posters.png',w:1254,h:1254,cols:2,rows:2,alpha:false},
  {prefix:'facade',count:4,out:'public/art/facades.png',w:1254,h:1254,cols:2,rows:2,alpha:false},
  {prefix:'tree',count:4,out:'public/art/riverside-trees.png',w:1254,h:1254,cols:2,rows:2,alpha:true},
]
const mime={'.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp'}
const executablePath=process.env.CHROME||(existsSync(chromium.executablePath())?undefined:'/opt/pw-browsers/chromium')
const browser=await chromium.launch({executablePath})
try{
  const page=await browser.newPage()
  await page.setContent('<canvas id=c></canvas>')
  for(const set of sets){
    const files=Array.from({length:set.count},(_,i)=>find(set.prefix+'-'+(i+1)))
    if(files.some(f=>!f)){
      if(files.some(Boolean))console.warn(`Skipping ${set.prefix}: need ${set.prefix}-1 to ${set.prefix}-${set.count}`)
      continue
    }
    const urls=files.map(f=>`data:${mime[extname(f).toLowerCase()]};base64,${readFileSync(f).toString('base64')}`)
    const png=await page.evaluate(async({set,urls})=>{
      const c=document.getElementById('c');c.width=set.w;c.height=set.h
      const ctx=c.getContext('2d',{alpha:set.alpha})
      const cw=set.w/set.cols,ch=set.h/set.rows
      for(let i=0;i<urls.length;i++){
        const img=new Image();img.src=urls[i];await img.decode()
        const k=Math.max(cw/img.width,ch/img.height),w=img.width*k,h=img.height*k
        const x=(i%set.cols)*cw,y=Math.floor(i/set.cols)*ch
        ctx.save();ctx.beginPath();ctx.rect(x,y,cw,ch);ctx.clip()
        ctx.drawImage(img,x+(cw-w)/2,y+(ch-h)/2,w,h);ctx.restore()
      }
      return c.toDataURL('image/png')
    },{set,urls})
    writeFileSync(set.out,Buffer.from(png.split(',')[1],'base64'))
    console.log('Wrote',set.out)
  }
}finally{await browser.close()}
