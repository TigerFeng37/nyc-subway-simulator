// NYCT Sign Manual §§2.1, 2.6–7, 2.14–22 and 3.3. Work in inches inside
// each sign, independent of the canvas resolution or its size in the scene.
// The top rail replaces the black band on the hanging version.
import {drawBullet} from '../nyc-brand.ts'
import {bulletsOf} from './nyc-sign-atlas.ts'

export type Ctx=CanvasRenderingContext2D
export type Paint=(p:Ctx,w:number,h:number)=>void
export const ink='#090a0b',white='#fffefa',red='#d62327'
export const height=13.625,field=1.625,center=field+6,top=field+.5
const font='"Helvetica Neue",Helvetica,Arial,"Liberation Sans","Inter Variable",sans-serif'

export function enamel(p:Ctx,w:number,h:number){
  const inch=h/height
  p.fillStyle=ink;p.fillRect(0,0,w,h)
  p.fillStyle=white;p.fillRect(0,1.5*inch,w,inch/8)
}

// Only the module-based painters can be reflowed into an existing casing.
// Site-specific artwork (e.g. historical mosaics) has a fixed grid.
export const scalable=new WeakSet<Paint>()
export function panel(draw:Paint):Paint{
  const paint:Paint=(p,w,h)=>{
    enamel(p,w,h)
    p.save()
    const scale=h/height
    p.scale(scale,scale)
    draw(p,w/scale,height)
    p.restore()
  }
  scalable.add(paint)
  return paint
}

// Non-standard site-specific graphics use their own original pixel grids.
export function label(p:Ctx,value:string,x:number,y:number,size:number,width:number,
                      color=white,align:CanvasTextAlign='left',weight=700){
  p.font=weight+' '+size+'px '+font
  p.letterSpacing=-.018*size+'px'
  p.textAlign=align
  p.textBaseline='middle'
  p.fillStyle=color
  p.fillText(value,x,y,width)
  p.letterSpacing='0px'
}

export function dot(p:Ctx,x:number,y:number,r:number,color:string){
  p.fillStyle=color
  p.beginPath();p.arc(x,y,r,0,2*Math.PI);p.fill()
}

// A 10" arrow with a 2¼" stem and a 90° point. Its shoulder is narrower
// than its length. Rotation includes the diagonal stair directions.
export function arrow(p:Ctx,x:number,y:number,r:number,side=0,down=false,color=white){
  p.save();p.translate(x,y);p.rotate(down?Math.PI:side*Math.PI/2)
  p.scale(r/5,r/5);p.fillStyle=color
  p.fill(new Path2D('M0 -5L4.46 -.54 2.87 1.05 1.125 -.82V5H-1.125V-.82L-2.87 1.05 -4.46 -.54Z'))
  p.restore()
}

export function accessibility(p:Ctx,x:number,y:number,r:number,background:'blue'|'white'='blue'){
  p.save();p.translate(x,y);p.scale(r/24,r/24)
  const symbol=background==='white'?ink:white
  p.fillStyle=background==='white'?white:'#1155a0';p.fillRect(-24,-24,48,48)
  dot(p,-6,-15,4.1,symbol)
  p.strokeStyle=symbol;p.lineWidth=3.6
  p.beginPath();p.arc(-6,6,10.7,.34,Math.PI*1.39);p.stroke()
  p.stroke(new Path2D('M-6 -12L-4 2H8L13 15L19 13M-5 -5H6'))
  p.restore()
}

// Use the cap height of X, not CSS line-height. Measure at one large
// reference size so font hinting cannot change the line breaks at 3".
function type(p:Ctx){
  p.font='700 100px '+font
  p.letterSpacing='-1.7px'
  p.textAlign='left'
  p.textBaseline='alphabetic'
}
function advance(p:Ctx,s:string){
  const value=p.measureText?.(s)?.width
  return Number.isFinite(value)?value:50*s.length
}
function capHeight(p:Ctx){
  const h=p.measureText?.('X')?.actualBoundingBoxAscent
  return Number.isFinite(h)&&h>0?h:71.4
}

export function span(p:Ctx,s:string,cap:number){
  type(p)
  return advance(p,s)*cap/capHeight(p)
}

// Align all lines on a common left edge and baseline. Fit the type as a
// whole so a long street name never turns into a thin condensed alphabet.
export function textLine(p:Ctx,value:string,x:number,y:number,width:number,cap:number,
                         align:'left'|'right'|'center'='left',color=white){
  if(!value||width<=0)return
  p.save();type(p)
  const h=capHeight(p)
  const size=Math.min(cap,width*h/advance(p,value))
  const offset=align==='right'?width:align==='center'?width/2:0
  p.translate(x+offset,y+size)
  p.scale(size/h,size/h)
  p.textAlign=align
  p.fillStyle=color
  p.fillText(value,0,0)
  p.restore()
}

// Keep the phrase breaks supplied by the platform record. Split a long
// phrase at a word or an en dash only when a further line is available.
export function wrap(p:Ctx,copy:string,width:number,cap:number,limit=3){
  const rows=copy.split('|').filter(Boolean)
  while(rows.length<limit){
    let index=-1,over=width*1.05,replacement:string[]=[]
    for(const [i,row] of rows.entries()){
      const length=span(p,row,cap)
      if(length<=over)continue
      let best=Infinity
      for(const match of row.matchAll(/ +|–/g)){
        const a=row.slice(0,match.index),b=row.slice(match.index+match[0].length)
        if(!a||!b||/^(?:To|via|&|The|W|E|N|S)$/i.test(a)||/^(?:&|•)(?: |$)/.test(b))continue
        if(/(?:^| )(?:To|The|via|of|at|or|on|except|to|•)$/.test(a))continue
        if(/^(?:St|Sts|Sq|Av|Avs|Pl|Blvd|Pkwy|Rd|Dr|Ct)(?: &)?$/.test(b))continue
        if(a==='St'&&/^[A-Z]/.test(b))continue
        if(/\d$/.test(a)&&/^(?:St|Street|Av|Avenue)\b/.test(b))continue
        const score=Math.max(span(p,a,cap),span(p,b,cap))-(match[0]==='–'?width*.3:0)
        if(score<best){best=score;index=i;replacement=[a,b];over=length}
      }
    }
    if(index<0)break
    rows.splice(index,1,...replacement)
  }
  return rows
}

export function lines(p:Ctx,rows:string[],x:number,width:number,cap=rows.length>2?3:4.25,y=top,
                      align:'left'|'right'|'center'='left'){
  const widest=Math.max(...rows.map(s=>span(p,s,cap)))
  // Keep a descender clear of the capital below. For a three-line
  // sign preserve the bottom margin even if the last line has one too.
  const descent=rows.map(s=>/[gjpqy]/.test(s)?.355:.025)
  const pitch=descent.map(d=>1+Math.max(rows.length>2?.275:.325,d+.045))
  const block=1+pitch.slice(0,-1).reduce((a,b)=>a+b,0)+(descent.at(-1)??0)
  const size=Math.min(cap,cap*width/widest,(height-y-.08)/block)
  let at=y
  for(const [i,row] of rows.entries()){
    if(row==='Late nights ④ to'){
      const start=span(p,'Late nights ',size)
      textLine(p,'Late nights',x,at,start,size)
      drawBullet(p,'4',x+start+.58*size,at+.5*size,.58*size)
      const dx=start+size*1.41
      textLine(p,'to',x+dx,at,width-dx,size)
    }else textLine(p,row,x,at,width,size,align)
    at+=pitch[i]*size
  }
}

// The full-width Exit is a red two-foot field. The compact alternative
// takes one foot. It can carry a small arrow below the word or sit
// beside a full-size arrow, as at Grand Central and Times Square.
export function exitModule(p:Ctx,x:number,width=24,stacked=false,side=0,down=false){
  p.fillStyle=red;p.fillRect(x,field,width,12)
  textLine(p,'Exit',x+.5,top,width-1,width<=13||stacked?4.25:9)
  if(stacked)arrow(p,x+width/2,field+8.45,2.5,side,down)
}

export function bullets(p:Ctx,routes:string,x:number,y:number,r:number,gap=r*2.3){
  const group=bulletsOf(routes)
  for(const [i,route] of group.entries())drawBullet(p,route,x+(i-(group.length-1)/2)*gap,y,r)
}

// 10" discs on 12" centres, or two rows of small discs. Prefer the
// boundaries between lines over an even split through a trunk group.
const splitAfter:Record<string,number>={
  NQRW456:4,ACES1237:4,'1237NQRW':4,L456:1,LNQRW:1,NQRWJZ:4,
  '456NRW':3,'45NRW':2,'6NRW':1,NQRWL:4,RWJZ6:2,NQJZ6:2,NQ6JZ:2,
  BDFM:2,NQRW:2,'7ACE':1,'123S':3,'1237':3,'4567':2,'123ACE':3,
  ACE123:3,ACE7:3,S123:1,S456:1,NQRWS123:4,ACJZ2345:4,AC2345JZ:4
}
export function stackWidth(routes:string){
  const n=bulletsOf(routes).length
  const at=splitAfter[routes]??Math.ceil(n/2)
  return Math.max(at,n-at)*6
}

export function routeGroup(p:Ctx,routes:string,x:number,width:number,stacked=false){
  const group=bulletsOf(routes)
  if(!group.length||width<=0)return
  const index=splitAfter[routes]??Math.ceil(group.length/2)
  const stack=group.length>1&&(stacked||group.length>4&&width<group.length*9||
    group.length>2&&width/group.length<5.8)
  const groups=stack?[group.slice(0,index),group.slice(index)]:[group]
  const step=Math.min(stack?6:12,width/Math.max(...groups.map(row=>row.length)))
  const r=step*(stack?4.75/12:5/12)
  for(const [i,row] of groups.entries()){
    const y=stack?center+(i?3:-3):center
    for(const [j,route] of row.entries())drawBullet(p,route,x+(j+.5)*step,y,r)
  }
}
