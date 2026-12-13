// Render the placeholder advertising sheets with fictional, type-only ads.
// node scripts/art/ads.mjs  -> public/art/car-ads.png (2 x 4 cards, 1024 x 512)
//                            and public/art/posters.png (2 x 2 posters, 627 x 627)
// Replace them with generated artwork later (see the prompt pack); keep the grids.
import {existsSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright'

const cards=[
  {bg:'#f4c430',ink:'#16191c',kicker:'KETTLE & KNOT BAGELS',head:'Boiled at 4 a.m.\nGone by 9.',foot:'Twelve shops, one kettle recipe.',shape:'ring'},
  {bg:'#1d5fb4',ink:'#ffffff',kicker:'FIVECORNER SAVINGS',head:'Your rent is due.\nSo is your savings.',foot:'Open an account in five minutes.',shape:'bars'},
  {bg:'#f2efe8',ink:'#16191c',kicker:'NIGHT CLASSES  ·  PUBLIC LIBRARY',head:'Learn to code\nafter your shift.',foot:'Free with a library card.',shape:'grid',accent:'#c0281d'},
  {bg:'#c0281d',ink:'#ffffff',kicker:'FIVEBRIDGE DENTAL',head:'Smile like\nit\'s Friday.',foot:'Evening and weekend visits.',shape:'dots'},
  {bg:'#16191c',ink:'#ffffff',kicker:'RIVERSIDE NIGHT MARKET',head:'Fifty kitchens.\nOne parking lot.',foot:'Saturdays from 5 p.m.',shape:'stars',accent:'#f4c430'},
  {bg:'#2f7d5b',ink:'#ffffff',kicker:'GREENLINE BIKES',head:'The 14th St hill\nis now optional.',foot:'E-bikes from $9 a day.',shape:'wave'},
  {bg:'#e9e4d8',ink:'#16191c',kicker:'HARBOR FERRY DAY TRIPS',head:'Leave the city\nwithout leaving it.',foot:'Islands, beaches and lighthouses.',shape:'wave',accent:'#1d5fb4'},
  {bg:'#6b4a8a',ink:'#ffffff',kicker:'CITY COURTESY',head:'Backpack off.\nSeat for someone.',foot:'A reminder from your fellow riders.',shape:'ring'},
]
const posters=[
  {bg:'#f4c430',ink:'#16191c',kicker:'NOW SHOWING',head:'THE LAST\nLOCAL',foot:'A comedy about one very slow train.',shape:'ring'},
  {bg:'#16191c',ink:'#ffffff',kicker:'MUSEUM OF CITY LETTERING',head:'Letters\nthat\nlasted',foot:'Enamel, neon and paint. Open late Thursdays.',shape:'grid',accent:'#c0281d'},
  {bg:'#1d5fb4',ink:'#ffffff',kicker:'SPRING HALF MARATHON',head:'13.1 miles.\n3 bridges.',foot:'Sign up for the spring race.',shape:'bars'},
  {bg:'#2f7d5b',ink:'#ffffff',kicker:'BOROUGH FARM STANDS',head:'Picked\nyesterday.',foot:'Farm stands in every borough.',shape:'dots',accent:'#f4c430'},
]
const html=`<!doctype html><body style="margin:0"><canvas id=c></canvas><script>
function draw(ctx,x,y,w,h,a){
  ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
  ctx.fillStyle=a.bg;ctx.fillRect(0,0,w,h)
  const acc=a.accent||a.ink
  ctx.globalAlpha=.18;ctx.fillStyle=acc;ctx.strokeStyle=acc
  const s=Math.min(w,h)
  if(a.shape==='ring'){ctx.lineWidth=s*.09;ctx.beginPath();ctx.arc(w*.82,h*.42,s*.34,0,7);ctx.stroke()}
  if(a.shape==='bars')for(let i=0;i<6;i++)ctx.fillRect(w*.62+i*s*.07,h*(.2+.1*i),s*.045,h)
  if(a.shape==='grid')for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%3===0)ctx.fillRect(w*.6+i*s*.06,j*s*.06+h*.1,s*.05,s*.05)
  if(a.shape==='dots')for(let i=0;i<40;i++){ctx.beginPath();ctx.arc(w*.55+(i%8)*s*.07,h*.15+Math.floor(i/8)*s*.13,s*.022,0,7);ctx.fill()}
  if(a.shape==='stars')for(let i=0;i<12;i++){ctx.beginPath();const cx=w*.6+(i*97%300)/300*w*.38,cy=h*.1+(i*53%300)/300*h*.8;for(let k=0;k<10;k++){const r=k%2?s*.015:s*.04,t=k*Math.PI/5;ctx.lineTo(cx+r*Math.sin(t),cy-r*Math.cos(t))}ctx.fill()}
  if(a.shape==='wave'){ctx.lineWidth=s*.03;for(let k=0;k<5;k++){ctx.beginPath();for(let i=0;i<=40;i++){const px=w*.45+i*w*.0138;ctx.lineTo(px,h*(.25+k*.14)+Math.sin(i*.5+k)*s*.03)}ctx.stroke()}}
  ctx.globalAlpha=1
  const pad=s*.08
  ctx.fillStyle=acc;ctx.fillRect(pad,pad,s*.1,s*.018)
  ctx.fillStyle=a.ink;ctx.textBaseline='top'
  ctx.font='700 '+Math.round(s*.055)+'px Helvetica, Arial, sans-serif'
  ctx.fillText(a.kicker,pad,pad+s*.05,w-pad*2)
  const lines=a.head.split('\\n'),size=Math.min(s*.17,(h-pad*2-s*.28)/lines.length/1.02)
  ctx.font='800 '+Math.round(size)+'px Helvetica, Arial, sans-serif'
  lines.forEach((l,i)=>ctx.fillText(l,pad,pad+s*.15+i*size*1.02,w-pad*2))
  ctx.font='500 '+Math.round(s*.05)+'px Helvetica, Arial, sans-serif'
  ctx.textBaseline='bottom';ctx.fillText(a.foot,pad,h-pad,w-pad*2)
  ctx.globalAlpha=.6;ctx.font='500 '+Math.round(s*.03)+'px Helvetica, Arial, sans-serif'
  ctx.textAlign='right';ctx.fillText('Fictional advertisement',w-pad*.6,h-pad*.4);ctx.restore()
}
window.sheet=(w,h,cols,rows,list)=>{
  const c=document.getElementById('c');c.width=w;c.height=h
  const ctx=c.getContext('2d')
  list.forEach((a,i)=>draw(ctx,(i%cols)*w/cols,Math.floor(i/cols)*h/rows,w/cols,h/rows,a))
  return c.toDataURL('image/png')
}
</script>`
const executablePath=process.env.CHROME||(existsSync(chromium.executablePath())?undefined:'/opt/pw-browsers/chromium')
const browser=await chromium.launch({executablePath})
try{
  const page=await browser.newPage()
  await page.setContent(html)
  const save=async(path,args)=>{
    const url=await page.evaluate(a=>window.sheet(...a),args)
    writeFileSync(path,Buffer.from(url.split(',')[1],'base64'))
  }
  await save('public/art/car-ads.png',[2048,2048,2,4,cards])
  await save('public/art/posters.png',[1254,1254,2,2,posters])
  console.log('Wrote public/art/car-ads.png and public/art/posters.png')
}finally{await browser.close()}
