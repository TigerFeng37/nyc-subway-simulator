import type {Course,Platform} from '../course.ts'
import type {Network,Stop} from '../lines.ts'
import {canvasMap,font,type Surfaces} from './materials.ts'
import {drawBullet,drawMtaLogo} from '../nyc-brand.ts'
import {atlasStops,routeLabel} from '../nyc-atlas.ts'
import {nycRoute} from '../train/fleet.ts'
import {stationName} from '../i18n.ts'

type Ctx=CanvasRenderingContext2D
type Paint=(ctx:Ctx,w:number,h:number)=>void
const ink='#0b0c0e',white='#fcfcfa'
const face='"Helvetica Neue",Helvetica,Arial,'+font
function text(p:Ctx,label:string,x:number,y:number,size:number,width:number,
              align:CanvasTextAlign='left',color=white,family=face){
  p.fillStyle=color
  p.font='bold '+size+'px '+family
  p.textAlign=align
  p.textBaseline='middle'
  p.fillText(label,x,y,width)
}
function enamel(p:Ctx,w:number,h:number){
  p.fillStyle=ink;p.fillRect(0,0,w,h)
  p.fillStyle=white;p.fillRect(0,h*.074,w,h*.018)
}
function up(p:Ctx,x:number,y:number,r:number){
  p.save()
  p.translate(x,y);p.scale(r,r)
  p.fillStyle=white
  p.fill(new Path2D('M-.155 1V-.39L-.65 .106L-.887 -.132L0 -1L.887 -.132L.65 .106L.155 -.39V1Z'))
  p.restore()
}

// Carry the wall's tile colors through the lettering surround. Older
// tablets have a decorative border and serif type. The later IND style
// uses block letters on a black field with simple rectangular bands.
type Glaze={band:number,border:number}
const css=(color:number)=>'#'+color.toString(16).padStart(6,'0')
function tablet(p:Ctx,w:number,h:number,stop:Stop,scheme:Glaze,historic:boolean){
  const field=css(scheme.border),band=css(scheme.band)
  const pearl='#f1e8cb',ochre='#c69a50'
  const colors=historic?[field,ochre,band,pearl,field]:[field,band,band,ink]
  let seed=0
  for(const char of stop.name)seed=(seed*31+char.charCodeAt(0))>>>0
  for(const [i,col] of colors.entries()){
    const d=i*12
    p.fillStyle=col;p.fillRect(d,d,w-2*d,h-2*d)
  }
  if(historic)for(const x of [48,w-48])for(const y of [48,h-48]){
    p.save();p.translate(x,y);p.rotate(Math.PI/4)
    for(const [i,col] of [field,ochre,pearl,band].entries()){
      const span=33-i*8
      p.fillStyle=col;p.fillRect(-span,-span,2*span,2*span)
    }
    p.restore()
  }
  text(p,stationName(stop).toUpperCase(),w/2,h/2+7,129,w-180,'center',historic?pearl:white,
       historic?'Georgia,"Times New Roman",'+font:face)
  // Run the grout over the lettering, and vary the glaze without a new
  // random pattern appearing whenever the platform is reloaded.
  for(let y=0;y<h;y+=12)for(let x=0;x<w;x+=12){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    p.fillStyle=seed&256?'#ffe9bc':'#160d0a'
    p.globalAlpha=(seed&255)/2300
    p.fillRect(x+1,y+1,11,11)
  }
  p.globalAlpha=1
  p.fillStyle='#160e095e'
  for(let x=0;x<w;x+=12)p.fillRect(x,0,1,h)
  for(let y=0;y<h;y+=12)p.fillRect(0,y,w,1)
}

// A narrow column plate can accommodate up to three lines. Keep the
// separator when wrapping hyphenated names in English.
function columnRows(name:string){
  // A station number and its street suffix are one unit on a column plate.
  const streets=name.split(/\s*[–-]\s*/).filter(Boolean)
  if(streets.length===2&&/^\d+ (?:St|Av|Rd|Dr|Pl)$/.test(streets[0]))return streets
  const parts=name.split(/(?<=[–-])|\s+/)
  return parts.length>3?[...parts.slice(0,2),parts.slice(2).join(' ')]:parts
}

export function signs(kit:Surfaces,c:Course,st:Platform,net:Network,queue?:(()=>string)[],
                      scheme:Glaze={band:0x25759c,border:0x112e47},historic=false,
                      overrides?:Record<string,string>){
  const route=st.nyc?routeLabel(c.line.code):nycRoute(c.line.train.code),last=c.stations.at(-1)!.stop
  const next=c.stations[st.index+1]?.stop
  const connections=new Map<string,string[]>()
  for(const line of Object.values(net)){
    if(line.code===c.line.code)continue
    const service=st.nyc?routeLabel(line.code):nycRoute(line.train.code)
    if(service===route)continue
    for(const stop of line.stops){
      const key=st.nyc?atlasStops[stop.code]?.complexId:stop.name
      const list=connections.get(key)??[]
      if(!list.includes(service))list.push(service)
      connections.set(key,list)
    }
  }
  const links=connections.get(st.nyc?atlasStops[st.nyc.id].complexId:st.stop.name)??[]
  const sheets=new Map<string,Paint>()
  const make=(id:string,w:number,h:number,draw:Paint,brightness=.95)=>{
    if(overrides?.[id])return overrides[id]
    // Two services can share a stop index while the connecting platform
    // is being prepared. Each owns its train-specific notices.
    const key=c.line.code+'_'+c.dir+'_'+st.stop.code+'_'+st.index+'_'+id
    sheets.set(key,draw)
    const paint=()=>kit.sign(key,canvasMap(w,h,draw),brightness)
    if(queue)queue.push(paint)
    else paint()
    return key
  }
  const name=make('name',1536,320,(p,w,h)=>{
    enamel(p,w,h)
    const services=[route,...links]
    const r=services.length>3?57:75
    const step=2*r+14,first=w-48-r-(services.length-1)*step
    text(p,stationName(st.stop),46,185,165,first-r-85)
    services.forEach((token,i)=>drawBullet(p,token,first+step*i,170,r))
  })
  const plaque=st.outside?name:make('tablet',1152,240,(p,w,h)=>tablet(p,w,h,st.stop,scheme,historic),.83)
  const pole=make('column',384,324,(p,w,h)=>{
    enamel(p,w,h)
    const rows=columnRows(stationName(st.stop))
    const longest=Math.max(...rows.map(word=>word.length))
    const size=Math.min(138,240/rows.length,880/longest)
    // Leave a long unbroken name readable at a smaller point size.
    const compact=rows.length===1&&size<110
    if(compact)drawBullet(p,route,w/2,115,61)
    const mid=compact?241:184
    rows.forEach((label,i)=>text(p,label,w/2,mid+(i-(rows.length-1)/2)*size,size,w-36,'center'))
    for(const x of [12,w-12])for(const y of [41,h-13]){
      p.fillStyle='#5e6263';p.beginPath();p.arc(x,y,4,0,Math.PI*2);p.fill()
    }
  },.89)
  const platform=make('platform',1280,256,(p,w,h)=>{
    enamel(p,w,h)
    drawBullet(p,route,136,140,96)
    text(p,next?('To '+stationName(last)):'Last stop',
         274,105,109,965)
    text(p,next?('Next stop '+stationName(next)):stationName(st.stop),
         277,207,58,953)
  },1.03)
  const exit=make('exit',1024,256,(p,w,h)=>{
    enamel(p,w,h)
    up(p,116,140,80)
    p.fillStyle='#df2419';p.fillRect(229,51,305,179)
    text(p,'Exit',379,155,139,268,'center')
    if(links.length){
      text(p,'Transfer',579,83,67,420)
      const step=Math.min(108,425/links.length)
      links.forEach((token,i)=>drawBullet(p,token,573+step*(i+.5),182,step*.445))
    }else text(p,'Street',578,153,118,397)
  },1.03)
  const led=make('led',1024,256,(p,w,h)=>{
    p.fillStyle='#090b09';p.fillRect(0,0,w,h)
    drawBullet(p,route,116,126,82)
    const yellow='#ffc052',green='#72e493',ledFace='"Courier New",monospace,'+font
    text(p,stationName(last),237,79,87,754,'left',yellow,ledFace)
    text(p,next?('Next stop '+stationName(next)):'Last stop',
         239,186,62,749,'left',green,ledFace)
    p.fillStyle='#0007'
    for(let i=0;i<h;i+=5)p.fillRect(220,i,w,1)
    for(let i=220;i<w;i+=5)p.fillRect(i,0,1,h)
  },1.3)
  const stop=make('stop',256,256,(p,w,h)=>{
    p.fillStyle=white;p.fillRect(0,0,w,h)
    p.fillStyle=ink;p.fillRect(8,8,w-16,h-16)
    text(p,String(c.line.train.count),w/2,142,201,207,'center')
  },.88)
  const operator=make('operator',640,174,(p,w,h)=>{
    p.fillStyle=white;p.fillRect(0,0,w,h)
    drawMtaLogo(p,89,87,72)
    text(p,'New York City',181,63,65,429,'left',ink)
    text(p,'Subway',181,127,65,429,'left',ink)
  },.79)
  return {name,plaque,pole,platform,exit,led,stop,operator,
          dispose:()=>kit.remove([...sheets.keys()])}
}
