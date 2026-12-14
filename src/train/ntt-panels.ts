// Interior signs on New Technology Trains. Keep the drawing instructions in
// design pixels so the live canvas and the offline lettered cars share the
// same map, including lamp positions, timetable windows and transfer marks.
import {stationName} from '../i18n.ts'
import { routeColor } from '../nyc-brand.ts'
import type { StopLabel } from './index.ts'
import type { Display } from './nyc-displays.ts'
import { getR160Glyph } from './r160-led.ts'

import { Sheet, accessible, bullets, chair, markerOffset, type Links } from './ntt-sheet.ts'
import { hoodStrip, hoodLegend, lineStrip } from './route-strips.ts'
import { r211Panel } from './r211-panels.ts'

const white='#f8faf9',black='#090c0e',amber='#ffbf42'

const brackets:Record<string,number[]>={
  '(':[3,6,6,12,12,12,12,12,6,6,3],
  ')':[12,6,6,3,3,3,3,3,6,6,12]
}

// The aisle units use short call names. The strip above the doors retains
// the full, disambiguated name and every station on the printed overlay.
function aisleName(name:string){
  const full=name.toUpperCase().replace(/[–—]/g,'-')
  return full.replace(/-MEDGAR EVERS COLLEGE|-BROOKLYN COLLEGE|-LEHMAN COLLEGE|-LITTLE HAITI/,'')
    .replace('PORT AUTHORITY','PORT AUTH').replace('WASHINGTON SQ','WASH SQ')
    .replace('BROADWAY','BWAY').replace('QUEENSBORO','QNSBORO').replace('PARKWAY','PKWY')
    .replace('FLUSHING-MAIN ST','MAIN ST').replace('METROPOLITAN AV','METROPOLITAN')
    .replace('MIDDLE VILLAGE-','').replace('CONEY ISLAND-STILLWELL AV','CONEY ISLAND')
}

// 8713 and the earlier cars have a separate route field at far left.
// A 7 × 11 letter uses the same lamps as the R160 side destination.
// Short messages occupy the centre of a full bank of unlit emitters.
function aisleBoard(d:Display){
  const p=new Sheet()
  const wide=d.series.startsWith('R160'),lcd=d.family==='lcd'
  const w=wide?1152:768,h=wide?123:128
  const color=lcd?'#fcfcff':d.series.startsWith('R142')?'#ff3053':'#ff522d'
  const line=d.route==='SIR'?'SI':d.route[0]
  const ink=d.route==='4'||d.route[0]==='6'?'#67f257':d.route==='2'?color:'#ffc044'
  p.box(0,0,w,h,'#111114')

  function light(xy:number[],fill:string,pitch:number){
    p.ops.push(['diodes',xy,pitch*.82,fill+'66'],['diodes',xy,pitch*.51,fill],
      ['diodes',xy,Math.min(2.1,pitch*.43),'#fff7d89c'])
  }
  const spacing=wide?7:5.2,rows=wide?9.2:8.6
  function lettering(word:string,x:number,right:number,fill:string,route=false){
    const glyphs=Array.from(word,ch=>brackets[ch]??getR160Glyph(ch))
    if(!glyphs.every(Boolean))return false
    const count=glyphs.reduce((n,g)=>n+(g===brackets['(']||g===brackets[')']?5:8),-1)
    const pitch=Math.min(spacing,(right-x)/count)
    // Beyond this length a dense font keeps the name legible and complete.
    if(pitch<3.7)return false
    const nx=Math.floor((right-x)/pitch)
    const origin=(x+right-(nx-1)*pitch)/2
    const off:number[]=[],on:number[]=[]
    for(let row=0;row<11;row++){
      const y=h/2+(row-5)*rows
      let col=Math.floor((nx-count)/2)
      for(let i=0;i<nx;i++)off.push(origin+i*pitch,y)
      for(const g of glyphs){
        const n=g===brackets['(']||g===brackets[')']?4:7
        for(let i=0;i<n;i++)if(g![row]&(1<<(n-1-i)))on.push(origin+(col+i)*pitch,y)
        col+=n+1
      }
    }
    p.ops.push(['diodes',off,Math.min(2.7,pitch*.38),route?'#302920':'#272326'])
    light(on,fill,pitch)
    return true
  }

  if(lcd){
    // Car 4199 shows a coloured route disc ahead of the white characters.
    const blue=d.route==='SIR'?'#188bef':routeColor(d.route)
    const ring:number[]=[],lit:number[]=[]
    for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++){
      if(Math.hypot(i,j)>10.5)continue
      const col=i+(line.length===1?3:7),glyph=getR160Glyph(line[Math.floor(col/8)])
      const set=col>=0&&col%8<7&&((glyph?.[j+5]??0)&(64>>(col%8)))
      const bank=set?lit:ring
      bank.push(58+i*5,h/2+j*5)
    }
    p.ops.push(['diodes',ring,2.9,blue])
    light(lit,white,5)
  }else lettering('('+line+')',4,112,ink,true)

  const name=aisleName(d.next)
  const message=d.at?name:name+' NEXT'
  if(!lettering(message,124,w-8,color)){
    // Unusually long labels still use the full station name.
    const x=d.at?124:242
    if(!d.at)p.text('NEXT',180,h/2,48,110,color,700)
    p.text(d.next.toUpperCase(),(x+w)/2,h/2,83,w-x-14,color,700)
  }
  return p.ops
}

function service(d:Display){
  const mode=d.express?'Express':'Local'
  const terminal=(d.calls.at(-1)?.en||d.dest).toLowerCase()
  const line=d.route[0]
  // The simulator also runs these cars on other networks. Only show a
  // New York trunk name when the trip has a matching terminal.
  const trunk=
    (line==='A'&&/inwood|rockaway|lefferts|ozone/.test(terminal))||
    (line==='C'&&/euclid|168 st/.test(terminal))||
    (line==='E'&&/jamaica|world trade/.test(terminal))?'8 Av':
    (line==='M'&&/forest hills|metropolitan/.test(terminal))||
    (line==='F'&&/jamaica|coney island/.test(terminal))?'6 Av':
    line==='G'&&/church av|court sq/.test(terminal)?'Crosstown':''
  return {mode,title:(trunk?trunk+' '+mode:mode)}
}

function routePanel(d:Display){
  const p=new Sheet()
  const {route,family,dest,express}=d
  const {mode,title}=service(d)
  p.box(0,0,384,192,black)
  if(family==='find'){
    // The FIND controller is a separate LCD. The line disc occupies its
    // lower right corner, leaving room for an optional second trip line.
    const ice='#e6f1ff'
    p.text(title,12,29,45,357,ice,500,true)
    p.text(dest,13,73,30,358,ice,500,true)
    if(/^[EFM]/.test(route)&&d.calls.some(s=>/kew gardens|forest hills/i.test(s.en||s.name)))
      p.text('via Queens Blvd',13,105,25,235,ice,500,true)
    p.bullet(route,316,135,51)
  }else if(d.series==='R188'){
    for(const [i,label] of ['Local','Express'].entries()){
      const x=90+161*i
      p.bullet(i===0?'7':'7X',x,48,39)
      p.lamp(x,100,6.6,(i===1)===express?'#ff981f':'')
      p.text(label,x,122,21,126,white,500)
    }
    p.text('Flushing Line',18,166,37,343,white,700,true)
  }else{
    // The adjacent line strip owns the direction lamps. Keep the route
    // badge and destination fixed as the station lamps flash.
    const line=route[0]==='2'?'Seventh Avenue':route[0]==='4'?'Lexington Avenue':'14 St–Canarsie'
    p.text(dest,17,37,31,350,white,650,true)
    p.bullet(route,51,128,39)
    p.text((line+' Line'),103,121,29,271,white,600,true)
    p.text(mode,104,149,19,216,'#c1c4c8',500,true)
  }
  return p.ops
}

function printedBoard(d:Display,links:Links){
  const p=new Sheet()
  const {printed,route,calls,cursor}=d
  const count=Math.max(64,printed.length)
  const slots=new Map(printed.map((stop,i)=>[Math.round(i*(count-1)/Math.max(1,printed.length-1)),stop]))
  const upcoming=new Set(calls.slice(cursor).map(s=>s.name))
  const pitch=1018/(count-1),gap=pitch*Math.floor((count-1)/Math.max(1,printed.length-1))
  const size=Math.min(24,gap*.65)
  p.box(0,0,1152,192,black)
  p.line([14,108,1060,108],routeColor(route),19)
  // Replaceable masks cover every unused LED. Only occupied sockets have
  // a black bezel. A faint impression remains under the coloured film.
  const blank=route==='2'?'#cb2030':route==='4'?'#008c4d':route==='L'?'#757e84':'#8d3295'
  for(let i=0;i<count;i++){
    const x=34+i*pitch,stop=slots.get(i)
    if(!stop){
      p.dot(x,108,4.6,blank)
      continue
    }
    const active=stop.name===calls[cursor]?.name
    const lit=active?d.page===0:upcoming.has(stop.name)
    p.lamp(x,108,4.6,lit?active?'#ff680d':'#ff9c20':'')
    const name=stationName(stop),a=p.tilt(x,92,46)
    const ada=accessible(stop,d)
    const length=ada?93:111
    const split=name.length>17&&gap>58?name.split(/[–—]/):[name]
    if(split.length===2){
      a.label(split[0],0,-10,18,92)
      a.label(split[1],0,10,18,103)
    }else a.label(name,0,0,size,length,white,600)
    if(ada)chair(p,...a.at(markerOffset(name,size,length),0),Math.min(8,gap*.29))
    bullets(p,links(stop,route),x,123,Math.min(64,gap*.94))
  }
  return p.ops
}

function findBoard(d:Display,links:Links){
  const p=new Sheet()
  const {calls,cursor,route}=d
  const red='#ff334b',rail='#999a98'
  p.box(0,0,1152,192,black)
  // The leading display is a separate LED matrix in a permanent red
  // outline. The other modules branch off the printed silver spine.
  const active=p.tilt(33,154,39)
  p.line([...active.at(0,-18),...active.at(207,-18),...active.at(207,20),
    ...active.at(0,20),...active.at(0,-18)],red,3.3)
  function module(stop:StopLabel,plate:ReturnType<Sheet['tilt']>,u:number,width:number){
    const name=stationName(stop),transfers=links(stop,route)
    plate.label(name,u,-7,20,width,amber,550)
    if(transfers)plate.label([...transfers].join(' '),u,11,15,width,'#58e561',550)
    plate.grid(u,-16,width,34,1.82)
  }
  if(calls[cursor]){
    const last=cursor===calls.length-1
    active.label(last?'Last Stop':d.at?'This Is':'Next Stop',5,-43,31,140,red,550)
    active.grid(5,-58,140,30,2.56)
    module(calls[cursor],active,6,194)
  }
  p.line([86,152,94,162,634,162],rail,4)
  p.line([676,162,989,162],rail,4)
  for(let i=0;i<4;i++)p.line([642+i*7,165,646+i*7,159],rail,2)
  p.tilt(656,148,39).label('Further Stops',0,0,17,137,'#8891af',650)
  // Stations 2–10 are permanent. Only the five sockets to the right of
  // the break change when the controller requests another page.
  for(let i=1;i<15;i++){
    const offset=i+(i>=10?5*d.page:0),stop=calls[cursor+offset]
    const x=108+61.5*(i-1)+(i>=10?51:0)
    const row=p.tilt(x,162,39)
    row.line(0,0,32,4,rail)
    if(stop)module(stop,row,38,175)
    if(stop||i<10){
      p.text(String(offset+1),x-3,178,18,22,white,600)
      p.text('Stops',x+10,180,11,30,'#c0c2c3',500,true)
    }
  }
  return p.ops
}

export function nttPanel(d:Display,area:'aisle'|'header'|'strip',links:Links){
  if(area==='aisle')return aisleBoard(d)
  if(area==='header')return hoodStrip(d.series)?hoodLegend(d):routePanel(d)
  if(d.family==='find')return findBoard(d,links)
  if(d.family==='lcd')return r211Panel(d,links)
  return lineStrip(d)??printedBoard(d,links)
}
