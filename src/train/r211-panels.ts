// One 1.50 m by .25 m LCD. The route identity stays in the same
// position as the train switches between the trip strip and the stop.
import {stationName} from '../i18n.ts'
import { routeColor } from '../nyc-brand.ts'
import type { Display } from './nyc-displays.ts'
import { Sheet, accessible, bullets, chair, markerOffset, type Links } from './ntt-sheet.ts'
import { r211Service } from './r211-led.ts'

const white='#fbfbfd',black='#080a0f',silver='#9ea9ba'
export const STATION_SECONDS=5
export const CAR_ROW={x:566,y:137,w:558,h:48}

function lineColor(route:string){
  return route==='SIR'?'#1076db':/^[ACE]$/.test(route)?'#1453df':
    route==='G'?'#64ac32':/^[BDFM]$/.test(route)?'#fc681f':routeColor(route)
}

function identity(p:Sheet,d:Display){
  const {route,dest,express}=d
  const terminal=d.calls.at(-1)?.en||dest
  const {title,trunk}=r211Service(route,terminal,express)
  const sir=route==='SIR'
  const label=title
  const airport=route==='A'&&/far rockaway/i.test(terminal)
  let extra='',boroughs:string[]=[]
  if(airport){
    extra='JFK-AirTrain'
    boroughs=['MANHATTAN','BROOKLYN','QUEENS']
  }else if(trunk&&route==='F'){
    extra='via 63 St'
    boroughs=['QUEENS','MANHATTAN','BROOKLYN']
  }else if(sir)boroughs=['STATEN ISLAND']
  else if(trunk&&route==='G')boroughs=['QUEENS','BROOKLYN']
  else if(trunk&&route==='B')boroughs=['BRONX','MANHATTAN','BROOKLYN']
  else if(trunk)boroughs=/euclid|brighton/i.test(terminal)?['MANHATTAN','BROOKLYN']:['BROOKLYN','MANHATTAN']
  p.dot(60,48,34,lineColor(route))
  p.text(route,60,49,sir?26:52,60,/^[NQRW]$/.test(route)?black:white,700)
  p.text(sir?dest:label,25,102,18,156,white,600,true)
  p.text(sir?label:airport?'Far Rockaway':dest,25,120,17,158,white,600,true)
  if(extra)p.text(extra,25,137,16,153,white,600,true)
  for(const [i,borough] of boroughs.entries()){
    p.text(borough,26,(extra?151:140)+i*10,9,139,'#dcdde2',600,true)
  }
}

function tripStrip(p:Sheet,d:Display,links:Links){
  const {calls,cursor,route}=d
  const color=lineColor(route),title=route==='G'?'#90cf64':/^[ACE]$/.test(route)?'#6598ff':color
  const count=calls.length-cursor
  if(count<=0)return
  // Lafayette Av example: eight dots follow the highlighted next call.
  // A short gap precedes three scrolling stops and a fixed terminal cap.
  const further=count>10
  const firstCount=further?9:Math.max(1,count-1)
  const ids=Array.from({length:firstCount},(_,i)=>i)
  if(further){
    const start=9+3*d.page
    for(let i=start;i<Math.min(start+3,count-1);i++)ids.push(i)
  }
  if(count>1)ids.push(count-1)
  const point=(i:number)=>i===0?237:i===ids.length-1?995:
    further?i>=9?802+(i-9)*55:320+(i-1)*55:324+(i-1)*Math.min(92,584/Math.max(1,ids.length-3))
  const y=137
  for(let i=1;i<ids.length;i++){
    const a=point(i-1),b=point(i)
    if(further&&i===9||ids[i]>ids[i-1]+1){
      const gap=a+Math.min(42,(b-a)/2)
      p.line([a,y,gap-16,y],color,10)
      p.line([gap+16,y,b,y],color,10)
      for(let j=-1;j<=1;j++)p.dot(gap+10*j,y,3.3,color)
      if(i===9)p.tilt(gap+12,y-9,42).label('FURTHER STOPS',0,0,15,137,title)
    }else p.line([a,y,b,y],color,10)
  }
  for(const [i,id] of ids.entries()){
    const x=point(i),stop=calls[cursor+id]
    const first=i===0,last=i===ids.length-1,cap=first||last
    const row=p.tilt(x,y,42)
    const ada=accessible(stop,d)
    if(cap){
      row.line(0,0,174,21,color)
      const label=last?'LAST STOP':'NEXT STOP'
      row.label(label,12,-22,20,127,title,650)
    }
    const full=stationName(stop)
    const name=last&&route==='A'&&/^Far Rockaway/i.test(full)?'Far Rockaway':full
    const size=cap?16.5:14.5,limit=ada?126:151
    row.label(name,16,0,size,limit,white,600)
    if(ada)chair(p,...row.at(16+markerOffset(name,size,limit),0),6.5)
    p.dot(x,y,cap?9:7,white)
    p.dot(x,y,cap?6.6:5.9,black)
    if(!first){
      p.text(String(id+1),x,y+.3,9,10,white,700)
      p.text('Stops',x+10,y+.3,9,31,white,600,true)
    }
    bullets(p,links(stop,route),x,149,52)
    if(route==='SIR'&&(stop.en||stop.name)==='St George')
      p.text('SI Ferry',x,165,12,67,white,500)
  }
}

function stopPanel(p:Sheet,d:Display,links:Links){
  const {calls,cursor,route}=d
  const color=lineColor(route)
  const here=calls[cursor],next=calls[cursor+1]
  p.text(next?'THIS IS':'LAST STOP',211,22,13,112,color,650,true)
  if(next)p.line([205,45,205,159],color,7)
  p.line([205,45,484,45],color,27)
  p.dot(205,45,10.5,white)
  p.dot(205,45,8.2,black)
  p.text(here?stationName(here):d.next,222,45,21,260,white,600,true)
  if(next){
    p.dot(205,159,10,color)
    p.dot(205,159,8,black)
    p.text('NEXT STOP',223,144,13,237,color,600,true)
    p.text(stationName(next),223,160,15,260,white,600,true)
  }
  if(!here)return
  const stop=here.en||here.name
  const routes=links(here,route)
  const bus=stop==='Kings Hwy'&&/^[FQB]$/.test(route)?'B82 SBS':
    route==='A'&&/^Howard Beach/.test(stop)?'JFK AirTrain':
    stop==='St George'&&route==='SIR'?'Staten Island Ferry':''
  if(!routes&&!bus)return
  p.text('Transfer/connection for',223,71,12,255,white,500,true)
  for(const [i,line] of Array.from(routes).entries())p.bullet(line,235+i*23,92,10)
  if(bus){
    const y=routes?117:94
    p.dot(231,y,7,white)
    p.box(226,y-4,10,8,black)
    p.box(227,y-3,8,4,white)
    p.dot(228,y+4,1.5,black)
    p.dot(234,y+4,1.5,black)
    p.text(bus,244,y,13,229,white,500,true)
  }
}

// The Brighton Line and Culver Line have different Kings Hwy stations.
// Only draw a direction-specific plan for the documented Brighton view.
export function hasPlatform(d:Display){
  return d.route==='Q'&&d.calls[d.cursor]?.en==='Kings Hwy'&&
    /^(96 St|Avenue M|Av M)$/i.test(d.calls[d.cursor+1]?.en||d.dest)
}

function stair(p:Sheet,x:number,lift=false,reverse=false){
  const y=108
  p.box(x-9,y-9,18,18,white)
  p.box(x-8,y-8,16,16,lift?'#48638d':black)
  if(lift){
    p.box(x-5,y-5,10,11,white)
    p.box(x-4,y-4,3.5,9,black)
    p.box(x+.5,y-4,3.5,9,black)
  }else{
    const sign=reverse?-1:1
    const path:number[]=[x-6*sign,y+5]
    for(let k=1;k<=4;k++)path.push(x+(3*k-6)*sign,y+8-3*k,x+(3*k-6)*sign,y+5-3*k)
    p.line(path,white,1.45)
  }
}

function platform(p:Sheet,d:Display){
  const plan=d.platform&&hasPlatform(d)
  p.line([589,134,589,108,1109,108,1109,134],silver,1.1)
  p.line([589,134,1109,134],'#e8ee53',3)
  if(!plan){
    p.ops.push(['logo',630,60,32])
    p.text('New York City Transit',680,61,39,402,white,700,true)
    return
  }
  for(const [x,label] of [[675,'North side Kings Hwy'],[862,'South side Kings Hwy'],[1040,'Quentin Rd']] as const){
    p.line([x,9,x,21],white,2)
    p.line([x-6,16,x,22,x+6,16],white,2)
    p.text(label,x,36,14,170,white,500)
  }
  p.text('Downstairs for',747,81,12,104,white,500,true)
  p.bullet('B',840,81,8)
  p.bullet('Q',859,81,8)
  p.text('to Brighton Bch & Coney Island',871,81,12,228,white,500,true)
  for(const x of [635,775,809,880,962,1059])stair(p,x,false,x===809||x===962)
  stair(p,834,true)
  p.text('Manhattan-bound',802,124,11,94,white,500)
  p.bullet('Q',861,124,7)
  p.text('this platform',910,124,11,74,white,500)
}

// Draw just the car strip. These small rows are cached on one texture and
// the correct one is selected at each doorway, even on a reversed cab.
export function formation(route:string,count:number,index:number,right=false){
  const p=new Sheet(),color=lineColor(route)
  const left=23,span=520,pitch=span/count
  const sign=right?1:-1,arrow=right?550:14
  p.box(0,0,CAR_ROW.w,CAR_ROW.h,black)
  p.line([arrow-sign*8,10,arrow+sign*5,10],color,2)
  p.line([arrow-sign*1,4,arrow+sign*5,10,arrow-sign*1,16],color,2)
  for(let i=0;i<count;i++){
    const x=left+(right?count-1-i:i)*pitch+pitch/2
    const active=i===index
    p.box(x-pitch/2+2,3,pitch-4,15,active?color:'#596581')
    p.text(String(i+1),x,11,10,pitch-6,active&&route==='Q'?black:white,600)
    if(!active)continue
    p.line([x-3,24,x,21,x+3,24],color,2)
    const labelX=Math.min(CAR_ROW.w-38,Math.max(38,x))
    p.line([labelX-30,33,labelX+30,33],color,14)
    p.text('You are here',labelX,33,10,64,route==='Q'?black:white,600)
  }
  return p.ops
}

export function r211Panel(d:Display,links:Links){
  const p=new Sheet()
  p.box(0,0,1152,192,black)
  identity(p,d)
  if(d.at){
    p.line([523,5,523,187],white,1)
    stopPanel(p,d,links)
    platform(p,d)
  }else tripStrip(p,d,links)
  return p.ops
}
