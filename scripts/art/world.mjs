// Pack original PNGs as GPU texture sheets, retaining foliage alpha.
// Pass the source folder named in World-Detail.md and optional sheet IDs.
import {chromium} from 'playwright'
import {readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {worldSheets,strips} from './world-files.mjs'
const root=process.argv[2]
if(!root)throw Error('Usage: node scripts/art/world.mjs <source directory>')
const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chrome'})
try{
  const page=await browser.newPage()
  for(const [id,files] of Object.entries(worldSheets)){
    if(process.argv.length>3&&!process.argv.slice(3).includes(id))continue
    const name='nyc-'+id
    const bytes=await Promise.all(files.map(file=>readFile(join(root,'nyc-'+file+'.png'),'base64')))
    const {data,size}=await page.evaluate(async ({input,rows,compact})=>{
      const sheets=await Promise.all(input.map(async bytes=>{
        const src=new Image()
        src.src='data:image/png;base64,'+bytes
        await src.decode()
        return src
      }))
      const px=sheets[0].width,columns=Math.min(2,sheets.length)
      const out=document.createElement('canvas')
      const unit=448
      out.width=compact?4*unit:px*columns
      out.height=compact?sheets.length*unit/4:px*Math.ceil(sheets.length/columns)
      const ctx=out.getContext('2d')
      ctx.imageSmoothingQuality='high'
      sheets.forEach((img,i)=>{
        const x=(i%columns)*px,y=Math.floor(i/columns)*px
        const strips=rows[i]??(compact?Array.from({length:4},(_,n)=>
          [0,img.height*n/4,img.width,img.height*(n+1)/4]):undefined)
        if(strips)strips.forEach(([left,top,right,bottom],n)=>{
          if(left<0||top<0||right>img.width||bottom>img.height)throw Error('Strip outside source sheet')
          if(compact){
            ctx.drawImage(img,left,top,right-left,bottom-top,n*unit,i*unit/4,unit,unit/4)
            return
          }
          const a=Math.round(n*px/4),b=Math.round((n+1)*px/4)
          ctx.drawImage(img,left,top,right-left,bottom-top,x,y+a,px,b-a)
        })
        else {
          if(img.width!==px||img.height!==px)throw Error('Expected square sheets of equal size')
          ctx.drawImage(img,x,y)
        }
      })
      const webp=out.toDataURL('image/webp',.93)
      if(!webp.startsWith('data:image/webp;'))throw Error('WebP encoder unavailable')
      return {data:webp.split(',')[1],size:out.width+'×'+out.height}
    },{input:bytes,rows:files.map(f=>strips[f]),compact:id==='retail'})
    const packed=Buffer.from(data,'base64')
    await writeFile('public/art/'+name+'.webp',packed)
    console.log(name,size+'px',packed.length,'bytes')
  }
}finally{await browser.close()}
