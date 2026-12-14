import { routeColor } from '../nyc-brand.ts'
import { Sheet } from './ntt-sheet.ts'

// The 4064 side view shows 32 columns under the route, a much finer
// 96-column bank under the text, and unused glass above and below it.
const white='#fffff5'
export const R211_PAGE_SECONDS=3

// Draw in banks so a repaint batches many lamps into each canvas path.
// The glow carries the colour into distant mip levels, while the smaller
// lens leaves a visible gap between adjacent LEDs at platform distance.
function light(p:Sheet,xy:number[],pitch:number,color:string){
  if(!xy.length)return
  p.ops.push(['diodes',xy,pitch*.69,color===white?'#cfe5ff70':color+'88'],
    ['diodes',xy,pitch*.415,color])
}

// Sample the heavier route alphabet at lamp centres. Both sizes use the
// same outlines, with twice as many rows in the cab window.
function routeLamp(label:string,x:number,y:number,height:number){
  const u=x/height,v=y/height
  if(Math.abs(v)>=.5)return false
  if(label==='A'){
    const outer=.295+.36*v
    return Math.abs(u)<outer&&(Math.abs(u)>outer-.20||v>.07&&v<.24)
  }
  if(label==='E'||label==='F')
    return Math.abs(u)<.36&&(u<-.16||v<-.32||Math.abs(v+.025)<.09&&u<.29||label==='E'&&v>.32)
  if(label==='C'||label==='G'||label==='Q'){
    const ring=Math.hypot(u/.46,v/.5)<1&&Math.hypot(u/.26,v/.32)>1
    if(label==='Q')return ring||u>.04&&u<.48&&Math.abs(v-u*.88-.11)<.105
    if(label==='G')return ring&&(u<0||v<-.12||v>0)||u>.02&&u<.45&&v>=0&&v<.16
    return ring&&(u<0||Math.abs(v)>.12)
  }
  // SI has a narrow upright I beside the S, even on the smaller diamond.
  if(label==='SI'&&u>.25&&u<.47)return true
  const col=Math.floor(12*u+(label==='SI'?6:4)),row=Math.floor(12*v+6)
  return col>=0&&col<8&&!!((masks.get(label[0])?.[row]??0)&(128>>col))
}

export function r211Badge(route:string,side=false,express=false){
  const si=route==='SIR',diamond=si&&express
  const p=new Sheet(),size=side?32:64,pitch=side?3.875:4
  const height=(side?1:2)*(diamond?12:si?16:18)
  const dark:number[]=[],field:number[]=[],letter:number[]=[]
  // Account for the brighter emitters behind smoked glass. The other
  // colours on a vehicle still use the ordinary printed route palette.
  const color=diamond?'#ff3026':si?'#159fff':route==='G'?'#74d343':/^[ACE]$/.test(route)?
    side?'#144ae0':'#167eea':/^[BDFM]$/.test(route)?'#ff9026':routeColor(route)
  const ink=/^[NQRW]$/.test(route)?dark:letter
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=i+.5-size/2,y=j+.5-size/2
    const inside=(diamond?Math.abs(x)+Math.abs(y):Math.hypot(x,y))<=size/2-1
    if(!inside&&!side)continue // Leave the glass around the front badge clear.
    const bank=!inside?dark:routeLamp(si?'SI':route,x,y,height)?ink:field
    bank.push((side?63:128)+x*pitch,(side?64:128)+y*pitch)
  }
  if(!side)p.ops.push(['diodes',[...field,...letter,...dark],pitch*.75,'#0b1016'])
  p.ops.push(['diodes',dark,pitch*.35,'#1c232b'])
  light(p,field,pitch,color)
  light(p,letter,pitch,white)
  return p.ops
}

// Never attach a New York street or borough to a service on a different
// network. These short programme names also drive the interior legend.
export function r211Service(route:string,terminal:string,express:boolean){
  const mode=express?'Express':'Local'
  const name=terminal.toLowerCase()
  const trunk=route==='A'&&/inwood|rockaway|lefferts|ozone|euclid|207 st/.test(name)||
    route==='C'&&/euclid|168 st/.test(name)?'8 Av':
    route==='G'&&/church av|court sq/.test(name)?'Crosstown':
    route==='B'&&/brighton beach|bedford park|145 st/.test(name)||
    route==='F'&&/coney island|avenue x|av x|jamaica|179 st/.test(name)?'6 Av':
    route==='Q'&&/96 st|coney island/.test(name)?'Broadway':''
  if(route==='SIR')return {mode,title:mode,trunk:''}
  return {mode,title:trunk?trunk+' '+mode:mode,trunk}
}

export function r211Messages(route:string,destination:string,express:boolean,mode:string){
  const {title,trunk}=r211Service(route,destination,express)
  const pages=[destination]
  if(route==='SIR'||trunk)pages.push(title)
  else pages.push(mode)
  if(route==='F'&&trunk)pages.push('VIA 63 ST')
  if(route==='B'&&trunk)pages.push('BRIGHTON EXP')
  return pages
}

export function r211Lines(destination:string){
  const label=destination.normalize('NFKC').trim().toUpperCase().replace(/\s+/g,' ')
  if(label==='TOTTENVILLE')return ['TOTTEN-','VILLE']
  if(label==='FAR ROCKAWAY–MOTT AV'||label==='FAR ROCKAWAY-MOTT AV')return ['FAR','ROCKAWAY']
  const parts=label.split(/\s*[–—]\s*|\s*-\s*(?=\d)/)
  if(parts.length>1)return [parts[0],parts.slice(1).join('-')]
  if(label.length>10&&label.includes(' ')){
    const spaces=Array.from(label.matchAll(/ /g),m=>m.index)
    const mid=label.length/2
    const cut=spaces.reduce((a,b)=>Math.abs(a-mid)<Math.abs(b-mid)?a:b)
    return [label.slice(0,cut),label.slice(cut+1)]
  }
  return [label]
}

// Eight columns and twelve rows. Keep the open counters and squared
// terminals of the white display. A space occupies half a character.
const masks=new Map(Object.entries({
  A:'183c66c3c3c3ffffc3c3c3c3',B:'fcfec7c3c7fefec7c3c7fefc',
  C:'3c7ee7c3c0c0c0c0c3e77e3c',D:'f8fce6c3c3c3c3c3c3e6fcf8',
  E:'ffffc0c0c0fefec0c0c0ffff',F:'ffffc0c0c0fefec0c0c0c0c0',
  G:'3c7ee7c3c0c0dfdfc3e77f3d',H:'c3c3c3c3c3ffffc3c3c3c3c3',
  I:'7e7e18181818181818187e7e',J:'1f1f060606060606c6ee7c38',
  K:'c3c7cedcf8f0f0f8dccec7c3',L:'c0c0c0c0c0c0c0c0c0c0ffff',
  M:'c3c3e7ffffdbdbc3c3c3c3c3',N:'c3c3e3e3f3d3dbcfcbc7c7c3',
  O:'3c7ee7c3c3c3c3c3c3e77e3c',P:'fcfec7c3c3c7fefcc0c0c0c0',
  Q:'3c7ee7c3c3c3c3c3cbef7e3b',R:'fcfec7c3c3c7fefcd8ccc6c3',
  S:'3c7ee7c3e07c3e07c3e77e3c',T:'ffff18181818181818181818',
  U:'c3c3c3c3c3c3c3c3c3e77e3c',V:'c3c3c3c3c3c3c3c3663c1818',
  W:'c3c3c3c3c3dbdbdbffff66c3',X:'c3c3c3c3663c3c66c3c3c3c3',
  Y:'c3c3c3c3663c181818181818',Z:'ffff03070e1c3870e0c0ffff',
  0:'3c7ee7c3c7cbd3e3c3e77e3c',1:'183878181818181818187e7e',
  2:'3c7ee7c3070e1c3870e0ffff',3:'7efe060c181e0703c3e77e3c',
  4:'060e1e3666c6ffff06060606',5:'ffffc0c0fcfe0703c3e77e3c',
  6:'1c3860c0fcfec7c3c3e77e3c',7:'ffff03060c0c181830303030',
  8:'7effc3c3c37e7ec3c3c3ff7e',9:'3c7ee7c3c3e77f3f03060c38',
  '-':'0000000000ffff0000000000','/':'030306060c0c30306060c0c0',
  ' ':'000000000000000000000000'
}).map(([ch,hex])=>[ch,hex.match(/../g)!.map(row=>parseInt(row,16))]))

// For names outside the bitmap alphabet, rasterize into the controller's
// lamp buffer. The visible canvas still receives only individual LEDs.
function sampleLine(line:string,width:number,height:number){
  const canvas=document.createElement('canvas')
  canvas.width=width
  canvas.height=height
  const c=canvas.getContext('2d')!
  c.font='500 '+(height-1)+'px "Inter Variable",sans-serif'
  c.textAlign='center'
  c.textBaseline='middle'
  c.fillText(line,width/2,height/2,width-2)
  const pixels=c.getImageData(0,0,width,height).data
  return (x:number,y:number)=>pixels[(y*width+x)*4+3]>=96
}

// Fit the characters to whole columns, keeping the board's pitch fixed
// across pages. Even PARSONS/ARCHER retains a dark inter-letter column.
function legendLine(line:string,width:number,height:number){
  const chars=Array.from(line),glyphs=chars.map(ch=>masks.get(ch))
  const spaces=chars.filter(ch=>ch===' ').length
  const advance=Math.min(10,Math.floor((width-4*spaces+1)/(chars.length-spaces)))
  if(advance<6||!glyphs.every(g=>g!==undefined))return sampleLine(line,width,height)
  const gap=advance===10?2:1,stroke=advance-gap
  const span=advance*(chars.length-spaces)+spaces*4-gap
  const cells=new Uint8Array(width*height)
  let start=Math.floor((width-span)/2)
  for(const [i,glyph] of glyphs.entries()){
    if(chars[i]===' '){start+=4;continue}
    for(let row=0;row<height;row++){
      const mask=glyph[Math.floor((row+.5)*12/height)]
      for(let col=0;col<stroke;col++){
        const bit=Math.floor((col+.5)*8/stroke)
        if(mask&(128>>bit))cells[row*width+start+col]=1
      }
    }
    start+=advance
  }
  return (x:number,y:number)=>!!cells[y*width+x]
}

export function r211Legend(destination:string,side=false){
  const p=new Sheet(),lines=r211Lines(destination)
  const width=side?96:128,pitch=side?2.375:4
  // Use both rows of the display for a single line of denser characters.
  const tall=lines.length===1&&Array.from(lines[0]).some(ch=>!masks.has(ch))
  const height=tall?24:lines.length===1&&!side?16:12
  const dark:number[]=[],on:number[]=[]
  if(side){
    p.box(126,0,232,128,'#070b10')
    p.box(126,23,232,82,'#11191e')
  }
  const rows=lines.map((line,i)=>({
    start:tall?4:side?2+i*16:lines.length===1?8:3+i*14,
    lit:legendLine(line,width,height)
  }))
  for(let y=0;y<32;y++){
    const row=rows.find(r=>y>=r.start&&y<r.start+height)
    for(let x=0;x<width;x++){
      const bank=row?.lit(x,y-row.start)?on:dark
      bank.push((side?242:256)+(x+.5-width/2)*pitch,64+(y-15.5)*pitch)
    }
  }
  p.ops.push(['diodes',dark,pitch*.35,side?'#242e34':'#1c242e'])
  light(p,on,pitch,white)
  return p.ops
}
