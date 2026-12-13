import type {Course,Platform} from '../course.ts'
import type {Network,Line,Stop} from '../lines.ts'
import {canvasMap,font,type Surfaces} from './materials.ts'
import {random} from './geometry.ts'
import {bulletOf,drawBullet,type Bullet} from '../train/nyc.ts'
type Ctx=CanvasRenderingContext2D
const text=(c:Ctx,t:string,x:number,y:number,size:number,col:string,w:number,align:CanvasTextAlign='center',weight=700)=>{
  c.fillStyle=col;c.font=weight+' '+size+'px '+font
  c.textAlign=align;c.textBaseline='middle';c.fillText(t,x,y,w)
}
const arrow=(c:Ctx,x:number,y:number,dir:number,size:number,col:string)=>{
  c.save();c.translate(x,y);c.rotate(dir);c.fillStyle=col
  const p= new Path2D('M-1 -.16H.39L0 -.56L.29 -.83L1.04 0L.29 .83L0 .56L.39 .16H-1Z')
  c.scale(size,size);c.fill(p);c.restore()
}
/** Transfer complexes share an id in rail.json. Names alone repeat (86 St, 7 Av). */
const sameStation=(a:Stop,b:Stop)=>a.id&&b.id?a.id===b.id:a.name===b.name
/** One bullet per route letter, in the usual trunk-line order. */
function routesAt(net:Network,stop:Stop,skip?:string){
  const seen=new Map<string,Bullet>()
  for(const l of Object.values(net)){
    if(!l.stops.some(s=>sameStation(s,stop)))continue
    const b=bulletOf(l.code)
    if(b.text===skip||seen.has(b.text))continue
    seen.set(b.text,{...b,diamond:false})
  }
  const order='1234567ACEBDFMGJZLNQRWS'
  return [...seen.values()].sort((a,b)=>(order.indexOf(a.text)+99)%99-(order.indexOf(b.text)+99)%99)
}
const black='#16191c',white='#fafaf7'
/** Black porcelain-enamel signs with a thin white rule across the top. */
function blackSign(p:Ctx,w:number,h:number){
  p.fillStyle=black;p.fillRect(0,0,w,h)
  p.fillStyle=white;p.fillRect(0,Math.round(h*.06),w,Math.max(3,Math.round(h*.025)))
}
/**
 * Tile-mosaic station name: the design is drawn at low resolution, then laid
 * as square tesserae with grout lines and a little glaze variation. The border
 * pattern is an original stepped motif, not a copy of any station's artwork.
 */
function mosaic(p:Ctx,w:number,h:number,name:string,trim:string,field:string,seed:number){
  const cell=8,cols=Math.floor(w/cell),rows=Math.floor(h/cell)
  const draft=document.createElement('canvas')
  draft.width=cols;draft.height=rows
  const d=draft.getContext('2d')!
  d.fillStyle=trim;d.fillRect(0,0,cols,rows)
  // Stepped border band.
  d.fillStyle=field
  for(let x=0;x<cols;x+=6){
    const k=Math.floor(x/6)%2
    d.fillRect(x,2+k,3,1);d.fillRect(x+3,3-k,3,1)
    d.fillRect(x,rows-3-k,3,1);d.fillRect(x+3,rows-4+k,3,1)
  }
  d.fillStyle=field;d.fillRect(5,6,cols-10,rows-12)
  d.fillStyle=trim;d.fillRect(6,7,cols-12,1);d.fillRect(6,rows-8,cols-12,1)
  for(const x of [3,cols-4]){
    d.fillStyle=field;d.fillRect(x-1,rows/2-3,3,6)
    d.fillStyle=trim;d.fillRect(x,rows/2-2,1,4)
  }
  d.fillStyle='#1d2a3a'
  d.font='700 '+Math.round(rows*.36)+'px Georgia, "Times New Roman", serif'
  d.textAlign='center';d.textBaseline='middle'
  d.fillText(name.toUpperCase(),cols/2,rows/2+1,cols-16)
  const px=d.getImageData(0,0,cols,rows).data
  p.fillStyle='#b8b3a6';p.fillRect(0,0,w,h)
  const rng=random(seed)
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    const i=4*(y*cols+x),k=.9+rng()*.18
    p.fillStyle=`rgb(${Math.min(255,px[i]*k)},${Math.min(255,px[i+1]*k)},${Math.min(255,px[i+2]*k)})`
    p.fillRect(x*cell+1,y*cell+1,cell-1.6,cell-1.6)
  }
}
export function signs(kit:Surfaces,c:Course,st:Platform,net:Network,queue?:(()=>string)[],palette?:{trim:string,field:string}){
  const keys:string[]=[]
  const code=st.stop.code,line:Line=c.line
  const route=bulletOf(line.code)
  const next=c.stations[st.index+1]?.stop
  const last=c.stations.at(-1)!.stop
  const links=routesAt(net,st.stop,route.text)
  const all=[route,...links]
  const make=(id:string,w:number,h:number,draw:(ctx:Ctx,w:number,h:number)=>void,brightness=.97)=>{
    const key=code+'_'+st.index+'_'+id
    keys.push(key)
    const paint=()=>kit.sign(key,canvasMap(w,h,draw),brightness)
    if(queue)queue.push(paint)
    else paint()
    return key
  }
  const bullets=(p:Ctx,list:Bullet[],x:number,y:number,r:number,dir=1)=>{
    list.forEach((b,i)=>drawBullet(p,b,x+dir*i*r*2.25,y,r))
  }
  // Wall and hanging station-name sign: white name left, served routes right.
  const name=make('name',1536,320,(p,w,h)=>{
    blackSign(p,w,h)
    text(p,st.stop.en||st.stop.name,60,h*.56,150,white,w-90-all.length*150,'left',700)
    bullets(p,all.slice(0,6).reverse(),w-90,h*.56,62,-1)
  })
  const tablet=make('tablet',1024,384,(p,w,h)=>{
    mosaic(p,w,h,st.stop.en||st.stop.name,palette?.trim??'#2f6f4f',palette?.field??'#f2efe4',st.index*97+code.length)
  },.92)
  const pole=make('column',256,1024,(p,w,h)=>{
    blackSign(p,w,h)
    const words=(st.stop.en||st.stop.name).split(/[\s-]+/)
    const size=Math.min(92,560/Math.max(3,words.length*1.25))
    words.forEach((word,i)=>text(p,word,w/2,300+(i-(words.length-1)/2)*size*1.12,size,white,w-26))
    all.slice(0,4).forEach((b,i)=>drawBullet(p,b,w/2,720+i*76,32))
  },.78)
  const platform=make('platform',1280,256,(p,w,h)=>{
    blackSign(p,w,h)
    drawBullet(p,{...route,diamond:false},92,140,62)
    const to=last.en||last.name
    text(p,(next&&next.name!==last.name?'To '+to:'Last stop'),190,112,72,white,w-220,'left')
    text(p,(line.stops.length>2?'Next: '+(next?.en||next?.name||to):''),194,192,40,'#c9cdd1',w-220,'left',500)
  },1.1)
  const exit=make('exit',1024,256,(p,w,h)=>{
    blackSign(p,w,h)
    arrow(p,100,140,-Math.PI/2,66,white)
    text(p,'Exit',190,140,112,white,280,'left')
    if(links.length){
      p.fillStyle=white;p.fillRect(470,52,4,170)
      text(p,'Transfer',510,96,52,white,420,'left',600)
      bullets(p,links.slice(0,5),540,180,36)
    }else text(p,'Street',510,140,72,'#c9cdd1',420,'left',500)
  },1.1)
  const map=make('map',2048,512,(p,w,h)=>{
    // Route diagram in the spirit of a line map: one coloured line, black dots
    // for stops, white dots for transfers, slanted names.
    p.fillStyle='#f4f4f0';p.fillRect(0,0,w,h)
    p.fillStyle=black;p.fillRect(0,0,w,88)
    drawBullet(p,{...route,diamond:false},58,44,34)
    text(p,line.name||'',112,44,42,white,1100,'left',700)
    text(p,'Not a real-time map',w-36,44,28,'#c9cdd1',500,'right',500)
    const order=c.stations
    const delta=(w-125)/Math.max(1,order.length-1)
    p.fillStyle=route.color;p.fillRect(62,372,w-125,22)
    order.forEach((item,i)=>{
      const x=i*delta+62
      const hot=item.index===st.index
      const transfer=routesAt(net,item.stop,route.text).length>0
      p.fillStyle=transfer?'#fff':black
      p.beginPath();p.arc(x,383,transfer?15:9,0,Math.PI*2);p.fill()
      if(transfer){p.lineWidth=5;p.strokeStyle=black;p.stroke()}
      p.save();p.translate(x+6,350);p.rotate(-Math.PI/3)
      text(p,item.stop.en||item.stop.name,0,0,Math.min(26,delta*.9),hot?'#c0281d':black,300,'left',hot?800:600)
      p.restore()
      if(hot){p.fillStyle='#c0281d';p.beginPath();p.moveTo(x,412);p.lineTo(x-16,440);p.lineTo(x+16,440);p.fill()}
    })
    text(p,'You are here',62,480,26,'#c0281d',600,'left',700)
  },.82)
  // Arrival countdown clock.
  const led=make('led',1024,256,(p,w,h)=>{
    p.fillStyle='#050707';p.fillRect(0,0,w,h)
    const to=last.en||last.name
    const rng=random(st.index*13+5)
    const first=1+Math.floor(rng()*6)
    ;[[first,60],[first+4+Math.floor(rng()*6),182]].forEach(([min,y],k)=>{
      text(p,String(k+1),36,y,64,'#ffb43a',60)
      drawBullet(p,{...route,diamond:false},116,y,42,true)
      text(p,to,180,y,64,'#ffb43a',600,'left',600)
      text(p,min+' min',w-26,y,64,'#ffb43a',220,'right',600)
    })
    for(let i=0;i<h;i+=5){p.fillStyle='#0008';p.fillRect(0,i,w,1.4)}
    for(let i=0;i<w;i+=5){p.fillStyle='#0006';p.fillRect(i,0,1,h)}
  },1.8)
  // Car-stop marker for the head of the train.
  const stop=make('stop',256,256,(p,w,h)=>{
    p.fillStyle=white;p.fillRect(0,0,w,h)
    p.fillStyle=black;p.fillRect(10,10,w-20,h-20)
    text(p,String(line.train.count),w/2,h*.47,150,white,w-40,'center',800)
    text(p,'CAR',w/2,h*.83,34,white,w-40,'center',600)
  },.85)
  // Small name plate fixed to the columns.
  const plate=make('plate',640,174,(p,w,h)=>{
    blackSign(p,w,h)
    text(p,st.stop.en||st.stop.name,w/2,h*.58,76,white,w-40)
  },.78)
  return {name,tablet,pole,platform,exit,map,led,stop,plate,refreshLanguage:()=>{},dispose:()=>kit.remove(keys)}
}
