// Fixed mask artwork. The paper never reverses with the train. A stop is
// addressed by its GTFS platform group, so e.g. Lorimer St on the J cannot
// accidentally light Lorimer St on the L. Only the indicator bulbs change.
import {atlasRoutes,atlasStops,atlasComplexes} from '../nyc-atlas.ts'
import {routeColor} from '../nyc-brand.ts'
import type {Display} from './nyc-displays.ts'
import type {StopLabel} from './index.ts'
import {Sheet,chair,markerOffset} from './ntt-sheet.ts'

const white='#f8faf9',film='#101418',amber='#ff9c20',orange='#ff680d'
export const combinedStrip=(series:string)=>series==='R143'||series==='R142'
export const hoodStrip=(series:string)=>series==='R62'||series==='R62A'

const key=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const aliases:Record<string,string>={
  'bedford pk blvd lehman college':'405','sutphin blvd archer av jfk':'G06',
  'jamaica center':'G05','essex st':'M18','myrtle av broadway':'M11',
  'e 105 st':'L28','149 st grand concourse':'222'
}
const printedName=(id:string)=>atlasStops[id].name.replaceAll('-','–')

// The study and static proofs also pass short excerpts with generated
// IDs. Match those by name on just the selected service. In particular,
// do not match a numbered mock stop to an unrelated numbered GTFS stop.
function circuit(d:Display,ids:string[]){
  const names=new Map(ids.map(id=>[key(printedName(id)),id]))
  function match(stop:StopLabel){
    const label=key(stop.en||stop.name)
    const id=names.get(label)??aliases[label]
    return id&&ids.includes(id)?id:ids.includes(stop.code)&&stop.code.length===3?stop.code:undefined
  }
  const calls=d.calls.map(match)
  const pending=new Set(calls.slice(d.cursor))
  const active=calls[d.cursor]
  const right=ids.indexOf(calls.at(-1)??'')>=ids.indexOf(calls[0]??'')
  const on=(id:string)=>!pending.has(id)?'':id!==active?amber:d.at||d.page===0?orange:''
  return {right,on,matched:calls.some(Boolean)}
}

function arrow(p:Sheet,x:number,y:number,right:boolean){
  const dx=right?1:-1
  const points:number[]=[]
  for(let i=-5;i<=5;i++)points.push(x+dx*i*3,y)
  for(let i=1;i<=4;i++)for(const s of [-1,1])points.push(x+dx*(5-i)*3,y+s*i*3)
  p.ops.push(['diodes',points,2.3,'#ff740a88'],['diodes',points,1.4,'#ffc047'])
}

function stopMark(p:Sheet,id:string,skip:string,x:number,pitch:number,lit:string,y=101){
  const stop=atlasStops[id]
  const ada=stop.ada.north&&stop.ada.south
  const size=Math.min(17,pitch*.56),length=ada?87:104
  const plate=p.tilt(x,y-15,46),label=printedName(id)
  plate.label(label,0,0,size,length,white,530)
  if(ada)chair(p,...plate.at(markerOffset(label,size,length)-3,0),Math.min(6.3,pitch*.28))
  p.lamp(x,y,Math.min(5.9,pitch*.257),lit)
  const lines=new Set(atlasComplexes[stop.complexId].stops.flatMap(k=>atlasStops[k].routes)
    .filter(line=>!skip.includes(line)&&line.length===1))
  const links=[...lines].sort()
  const cols=Math.min(links.length,Math.max(2,Math.floor(pitch/10)))
  if(!cols)return
  const step=Math.min(14,pitch*.94/cols,54/Math.ceil(links.length/cols))
  for(const [i,line] of links.entries()){
    const row=Math.floor(i/cols),n=Math.min(cols,links.length-row*cols)
    p.bullet(line,x+(i%cols-(n-1)/2)*step,y+22+(row+.5)*step,step*.466)
  }
}

function combinedCanarsie(d:Display){
  const p=new Sheet()
  const {route}=d
  const l=atlasRoutes.L,j=atlasRoutes.J.toReversed()
  const main=route==='L',joint=route==='J'||route==='Z'
  const c=circuit(d,main?l:j)
  p.box(0,0,1536,192,film)
  // The pull-out film runs from 8 Av to Canarsie on the left, Broad St
  // to Jamaica Center on the right. Broadway Junction has two sockets.
  p.bullet('L',29,101,23)
  p.bullet('J',714,101,23)
  p.bullet('Z',766,101,23)
  for(const [ids,start,line,selected] of [[l,71,'L',main],[j,807,'JZ',joint]] as const){
    const pitch=22.25,last=start+(ids.length-1)*pitch
    p.line([start-4,101,last+4,101],routeColor(line[0]),19)
    for(const [i,id] of ids.entries())stopMark(p,id,line,start+i*pitch,pitch,selected?c.on(id):'')
    if(selected&&c.matched)arrow(p,c.right?last+39:start-38,c.right?143:47,c.right)
  }
  p.ops.push(['logo',218,175,8])
  p.text('New York City Transit',230,175,10,111,white,600,true)
  return p.ops
}

function combinedIrt(d:Display){
  const p=new Sheet()
  const two=atlasRoutes['2'],five=atlasRoutes['5']
  const c=circuit(d,d.route==='5'?five:two)
  const green=routeColor('5'),red=routeColor('2')
  p.box(0,0,1536,192,film)
  // Borough Hall has distinct platform IDs but one shared legend, giving
  // 64 positions. The two Wall St and Fulton St legends remain separate.
  const fork=two.indexOf('222')+1
  const ids=[...five.slice(0,five.indexOf('213')),...two.slice(0,fork),
    ...five.slice(five.indexOf('222')+1,five.indexOf('423')),...two.slice(fork)]
  const x=(id:string)=>33+ids.indexOf(id)*22.15
  const both=x('213'),split=x('222'),join=x('232')
  const a=x('416'),b=x('420'),end=x('247')
  // Route bypasses run below the socket row so neither crosses the print.
  p.line([x('501'),101,x('505'),101,x('505')+16,118,both-12,118,both,106,
    split,106,a,101,b,101,b+16,117,join-14,117,join,106,x('235'),106,
    x('236'),118,x('238'),118,x('239'),106,end,106],green,8)
  p.line([x('201'),97,split,97,a,117,b,117,x('224'),97,end,97],red,8)
  for(const id of ids){
    const single=two.includes(id)?red:green
    if(id!=='232'&&(!two.includes(id)||!five.includes(id)))p.box(x(id)-10,93,20,16,single)
    stopMark(p,id,'25',x(id),22.15,c.on(id)||(id==='232'?c.on('423'):''))
  }
  for(const [line,title,x0] of [['2','7 Av Express',35],['5','Lexington Av Express',235]] as const){
    p.bullet(line,x0,165,16)
    p.text(title,x0+23,165,21,211,white,530,true)
  }
  if(c.matched)arrow(p,c.right?1502:25,c.right?148:33,c.right)
  return p.ops
}

// The R62/A and single-route NTT inserts retain their fixed terminal order
// even when the run is a three-stop excerpt or skips local stations.
export function lineStrip(d:Display){
  if(d.series==='R143')return combinedCanarsie(d)
  const alternate=d.series==='R142'&&/^(1|6X?)$/.test(d.route)
  if(d.series==='R142'&&!alternate)return combinedIrt(d)
  const route=d.route[0]
  if(!/^[13467S]$/.test(route))return
  const ids=route==='7'?atlasRoutes['7'].toReversed():atlasRoutes[route]
  const c=circuit(d,ids)
  if(!c.matched)return
  const p=new Sheet(),pitch=1004/Math.max(1,ids.length-1)
  // Optional 1 and 6 assignments fit a single-line insert into the
  // R142's continuous 8:1 case. The normal 2/5 diagram is unchanged.
  const x=alternate?384:0
  p.box(0,0,1152+x,192,film)
  if(alternate){
    p.bullet(d.route,66,95,44)
    p.text(route==='1'?'Broadway–7 Av':'Lexington Av',124,80,32,248,white,650,true)
    p.text(d.express?'Express':'Local',125,116,24,240,white,550,true)
  }
  p.line([8+x,104,1038+x,104],routeColor(route),20)
  for(const [i,id] of ids.entries())stopMark(p,id,route,x+20+i*pitch,pitch,c.on(id),104)
  arrow(p,x+1102,104,c.right)
  return p.ops
}

export function hoodLegend(d:Display){
  const p=new Sheet(),route=d.route[0]
  const title=route==='1'?'Broadway–7 Av Local':route==='3'?'7 Av Express':
    route==='6'?(d.express?'Pelham Express':'Lexington Av Local'):route==='S'?'42 St Shuttle':d.dest
  p.box(0,0,384,192,film)
  p.bullet(d.route,55,83,42)
  p.text(title,113,68,31,255,white,700,true)
  p.text(d.dest,114,106,22,255,white,500,true)
  p.ops.push(['logo',30,161,12])
  p.text('New York City Transit',49,161,16,231,white,600,true)
  return p.ops
}
