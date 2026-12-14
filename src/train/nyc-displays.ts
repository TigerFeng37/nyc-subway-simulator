// NYC passenger information surfaces. Coordinates are in the panel's UV design
// space. The same texture serves all the matching inserts in a consist.
import { drawBullet, drawMtaLogo } from '../nyc-brand.ts'
import type { StopLabel } from './index.ts'
import { nttPanel } from './ntt-panels.ts'
import { R160_SIDE_WIDTH, r160Front, r160Side } from './r160-led.ts'
import { r211Badge, r211Legend } from './r211-led.ts'
import { nttFront, nttLed, nttMessages, nttSide } from './ntt-led.ts'

type Ctx=CanvasRenderingContext2D
const black='#090c0e', white='#f8faf9', red='#ff3215'
export function rect(c:Ctx,x:number,y:number,w:number,h:number,color:string){
  c.fillStyle=color
  c.fillRect(x,y,w,h)
}
export function text(c:Ctx,value:string,x:number,y:number,size:number,width:number,color=white,weight=700,left=false){
  c.font=weight+' '+size+'px "Helvetica Neue",Arial,"Inter Variable",sans-serif'
  c.fillStyle=color
  c.textAlign=left?'left':'center'
  c.textBaseline='middle'
  c.fillText(value,x,y,width)
}
export function circle(c:Ctx,x:number,y:number,r:number,color:string){
  c.beginPath()
  c.arc(x,y,r,0,2*Math.PI)
  c.fillStyle=color
  c.fill()
}

// Mask the negative space between actual round lamps. One path and one fill,
// drawn only when a message changes.
function matrix(c:Ctx,w:number,h:number,pitch:number,mask='#03060894'){
  c.beginPath()
  c.rect(0,0,w,h)
  const r=pitch*.44
  for(let x=pitch/2;x<w;x+=pitch)for(let y=pitch/2;y<h;y+=pitch){
    c.moveTo(x+r,y)
    c.arc(x,y,r,0,2*Math.PI)
  }
  c.fillStyle=mask
  c.fill('evenodd')
}
function diamond(c:Ctx,x:number,y:number,r:number,color:string){
  c.beginPath()
  c.moveTo(x,y-r)
  c.lineTo(x+r,y)
  c.lineTo(x,y+r)
  c.lineTo(x-r,y)
  c.closePath()
  c.fillStyle=color
  c.fill()
}

export function displayFamily(series:string){
  if(series==='R46'||series.startsWith('R6'))return 'roll'
  if(series.startsWith('R211'))return 'lcd'
  if(series.startsWith('R160')||series==='R179')return 'find'
  return 'fixed'
}
export interface Display {
  series:string
  family:ReturnType<typeof displayFamily>
  route:string
  express:boolean
  dest:string
  origin:string
  calls:readonly StopLabel[]
  printed:readonly StopLabel[]
  cursor:number
  next:string
  at:boolean
  page:number
  sideMessage?:string
  lastStop?:boolean
  platform?:boolean
}

export function frontDestination(c:Ctx,d:Display){
  if(d.family!=='lcd')return text(c,d.dest.toUpperCase(),256,64,82,485)
  paintOps(c,r211Legend(d.lastStop?'LAST STOP':d.dest))
}

export function frontRoute(c:Ctx,d:Display){
  const {family,route}=d
  if(d.series.startsWith('R160'))return r160Front(c,route)
  if(nttLed(d.series))return nttFront(c,d.series,route,d.express)
  if(family==='roll')return drawBullet(c,route,128,128,121)
  if(family==='lcd'){
    paintOps(c,r211Badge(route,false,d.express))
  }else{
    const rim=route.endsWith('X')?diamond:circle
    rim(c,128,128,121,red)
    rim(c,128,128,110,black)
    text(c,route[0],128,134,172,155,red,550)
    matrix(c,256,256,8)
  }
}

// Native panel widths at 128 px high. Match the opening aspect ratios in
// walls.destination_case so the indicator lamps and route discs stay round.
function irtDisplay(series:string){
  return series==='R142'||series==='R142A'||series==='R188'
}
export function sideWidth(series:string){
  if(series.startsWith('R160'))return R160_SIDE_WIDTH
  if(series.startsWith('R62'))return 448
  if(irtDisplay(series))return 640
  if(series.startsWith('R211'))return 358
  return 512
}

// Both masks remain visible even when only one bank of LEDs is lit.
function indicator(c:Ctx,x:number,express:boolean){
  c.save()
  for(const lit of [false,true]){
    const angular=lit===express
    c.strokeStyle=lit?(angular?'#ff3221':'#4cff97'):'#37423e'
    c.lineWidth=lit?5:3
    c.setLineDash(lit?[]:[2,2])
    c.beginPath()
    if(angular){
      c.moveTo(x,10)
      c.lineTo(x+54,64)
      c.lineTo(x,118)
      c.lineTo(x-54,64)
      c.closePath()
    }else c.arc(x,64,57,0,2*Math.PI)
    c.stroke()
  }
  c.restore()
}

function rollsign(c:Ctx,d:Display,inward:boolean){
  const {series,route,dest,origin}=d
  // A study excerpt can start partway down a line. Use the opposite
  // terminal where known, and retain the trip labels for other runs.
  const opposite:Record<string,string>={
    '3 HARLEM–148 ST':'New Lots Av','6 PELHAM BAY PARK':'Brooklyn Bridge–City Hall',
    '6X PELHAM BAY PARK':'Brooklyn Bridge–City Hall',
    'D CONEY ISLAND–STILLWELL AV':'Norwood–205 St','B BRIGHTON BEACH':'Bedford Park Blvd'
  }
  const from=opposite[route+' '+dest.toUpperCase()]??origin
  // The route drum is on the left when seen from the platform. From
  // inside the car the order reverses, but the type still reads normally.
  const irt=series.startsWith('R62'),width=sideWidth(series)
  const x=inward?width-64:64,w=width-133,left=inward?0:133
  const metal=irt?'#252626':inward?'#afa58d':'#676863'
  rect(c,0,0,width,128,'#161718')
  rect(c,left,irt?62:56,w,irt?4:16,metal)
  rect(c,inward?w:128,0,5,128,metal)
  // Shade the curved edges of each fabric roll.
  for(const y of [0,irt?66:72]){
    rect(c,left,y,w,3,'#07090a')
    rect(c,left,y+4,w,3,'#222325')
  }
  // A printed blind shows both service terminals even on the short
  // Lexington Avenue study. Its station cards still describe the trip.
  const pelham=series==='R62A'&&route.startsWith('6')&&(
    d.printed?.some(stop=>stop.code==='635')||
    /^(PELHAM BAY PARK|BROOKLYN BRIDGE[–-]CITY HALL)$/i.test(dest))
  // Printed on one line on each of the two rolls. The Lenox terminal
  // stays above New Lots even when the train is southbound.
  const lenox=series==='R62'&&route==='3'&&/^(HARLEM[–-]148 ST|NEW LOTS AV(?:ENUE)?)$/i.test(dest)
  const terminals=lenox?['148 St-Lenox Term, Manhattan','New Lots Avenue, Brooklyn']:
    pelham?['Pelham Bay Park–Bronx','Brooklyn Bridge–Manhattan']:[from,dest]
  for(const [i,terminal] of terminals.entries()){
    const y=64+(i===0?-1:1)*(irt?32:36)
    if(lenox){
      text(c,terminal,left+9,y+2,25,w-21,white,550,true)
      continue
    }
    const [first,...rest]=terminal.split('–'),second=rest.join('–')
    const line=(label:string,dy:number,size:number)=>
      text(c,label,left+(irt?9:w/2),y+dy,size,w-18,white,700,irt)
    if(second){
      line(first,-12,29)
      line(second,12,29)
    }else line(first,0,40)
  }
  if(series==='R62A'&&route.startsWith('6')){
    indicator(c,x,d.express)
    drawBullet(c,'6',x,64,37)
  }else drawBullet(c,route,x,64,lenox?46:irt?51:48)
}

// Five columns per glyph, low bit at the top. Use the preview alphabet
// plus a dash. Non-Latin destinations keep their original spelling.
const lcdCells=[
  '3e5149453e','00427f4000','4261514946','2141454b31','1814127f10',
  '2745454539','3c4a494930','0171090503','3649494936','064949291e',
  '7e0909097e','7f49494936','3e41414122','7f4141221c','7f49494941',
  '7f09090901','3e4149497a','7f0808087f','00417f4100','2040413f01',
  '7f08142241','7f40404040','7f020c027f','7f0408107f','3e4141413e',
  '7f09090906','3e4151215e','7f09192946','2649494932','01017f0101',
  '3f4040403f','1f2040201f','3f4038403f','6314081463','0304780403','6151494543',
  '0808080808'
].map(hex=>hex.match(/../g)!.map(column=>parseInt(column,16)))

function lcdLine(c:Ctx,label:string,x:number,y:number,w:number,h:number){
  const ink='#25271d'
  rect(c,x,y,w,h,'#ffe63f')
  if(!label||/[^A-Z0-9 –-]/.test(label)){
    text(c,label,x+w/2,y+h/2,h*.95,w-8,ink)
    return
  }
  // The destination strip is one bank of cells. Shorter pages leave
  // unused columns at either end. Fit longer test-network names as needed.
  const dx=w/(6*Math.max(label.length,h===40?16:1)),dy=h/8
  const start=x+(w-(label.length*6-1)*dx)/2
  for(const [i,ch] of [...label].entries()){
    if(ch===' ')continue
    const glyph=lcdCells[ch==='–'||ch==='-'?36:parseInt(ch,36)]
    for(let j=0;j<5;j++)for(let k=0;k<7;k++){
      if(glyph[j]&(1<<k))rect(c,start+(6*i+j+.08)*dx,y+(k+.58)*dy,.84*dx,.84*dy,ink)
    }
  }
}

/** Sample 16-character Broadway LCD pages. Keep the selected trip's
 * destination unchanged on other alignments, including the test network. */
export const R46_PAGE_SECONDS=3
export function r46Messages(route:string,dest:string,stops:readonly StopLabel[],express:boolean){
  if(route!=='N')return
  const end=stops.some(s=>s.code==='R20')?stops.find(s=>s.name===dest)?.code:''
  const downtown=end==='Q01'||/^Coney Island[–-]Stillwell Av$/i.test(dest)
  if(!downtown&&end!=='R17'&&!/^Astoria[–-]Ditmars Blvd$/i.test(dest))return
  return [downtown?'TO CONEY ISLAND':'TO DITMARS BLVD',express?'BROADWAY EXP':'BROADWAY LOCAL','VIA SEA BEACH']
}

export function sideDestination(c:Ctx,d:Display,inward=false){
  const {series,route,dest,family}=d
  const to=dest.toUpperCase(),w=sideWidth(series)
  if(series.startsWith('R160'))return r160Side(c,route,d.sideMessage??to)
  if(nttLed(series))return nttSide(c,series,route,d.sideMessage??
    nttMessages(series,route,dest,d.express)[0],d.express)
  if(series==='R46'){
    // A tall route cell and a half-height strip of yellow LCD segments.
    rect(c,0,0,w,128,inward?'#d9c396':'#20231f')
    if(inward){
      rect(c,6,20,56,88,'#282b24')
      rect(c,58,38,448,52,'#282b24')
    }
    lcdLine(c,route,12,26,44,76)
    lcdLine(c,d.sideMessage??to,64,44,436,40)
  }else if(family==='roll'){
    rollsign(c,d,inward)
  }else if(family==='lcd'){
    paintOps(c,r211Badge(route,true,d.express))
    paintOps(c,r211Legend(d.sideMessage??to,true))
  }else{
    text(c,route[0],52,69,112,82,white,650)
    text(c,to,300,66,66,395,white,650)
    matrix(c,w,128,6)
  }
}

// review_signs.py consumes the same commands to letter the offline fleet.
type InteriorPanel='aisle'|'header'|'strip'
export function interiorArt(d:Display,area:InteriorPanel){
  return nttPanel(d,area,connections)
}
function paintInterior(c:Ctx,d:Display,area:InteriorPanel){
  paintOps(c,interiorArt(d,area))
}

export function paintOps(c:Ctx,ops:ReturnType<typeof interiorArt>){
  for(const op of ops){
    switch(op[0]){
      case 'box':rect(c,op[1],op[2],op[3],op[4],op[5]);break
      case 'dot':circle(c,op[1],op[2],op[3],op[4]);break
      case 'logo':drawMtaLogo(c,op[1],op[2],op[3],white,'#0b1016');break
      case 'bullet':drawBullet(c,op[1],op[2],op[3],op[4]);break
      case 'lamp':lamp(c,op[1],op[2],op[3],op[4]);break
      case 'label':{
        const [,value,x,y,size,width,color,weight,left,angle]=op
        if(angle){
          c.save()
          c.translate(x,y)
          c.rotate(-angle*Math.PI/180)
          text(c,value,0,0,size,width,color,weight,left)
          c.restore()
        }else text(c,value,x,y,size,width,color,weight,left)
        break
      }
      case 'line':{
        const [,xy,stroke,width]=op
        c.save()
        c.beginPath()
        c.moveTo(xy[0],xy[1])
        for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
        c.lineCap='round'
        c.lineJoin='round'
        c.strokeStyle=stroke
        c.lineWidth=width
        c.stroke()
        c.restore()
        break
      }
      case 'grid':{
        // The small angled FIND modules are individual dot matrices.
        const [,x,y,w,h,angle,pitch]=op
        c.save()
        c.translate(x,y)
        c.rotate(-angle*Math.PI/180)
        c.fillStyle='#08090a77'
        for(let u=0;u<w;u+=pitch)c.fillRect(u,0,.52,h)
        for(let v=0;v<h;v+=pitch)c.fillRect(0,v,w,.52)
        c.restore()
        break
      }
      case 'diodes':{
        const [,xy,r,color]=op
        c.fillStyle=color
        // Keep arcs grouped in short runs for the canvas tessellator.
        for(let i=0;i<xy.length;){
          c.beginPath()
          for(let n=0;n<16&&i<xy.length;n++,i+=2){
            c.moveTo(xy[i]+r,xy[i+1])
            c.arc(xy[i],xy[i+1],r,0,2*Math.PI)
          }
          c.fill()
        }
        break
      }
    }
  }
}

export function aisle(c:Ctx,d:Display){
  if(d.family==='roll'){
    const light='#ff4c1e'
    text(c,d.at?'NOW':'NEXT',82,65,49,141,light)
    rect(c,165,24,6,80,light)
    text(c,d.next.toUpperCase(),467,67,82,556,light,650)
    return matrix(c,768,128,6)
  }
  paintInterior(c,d,'aisle')
}

function lamp(c:Ctx,x:number,y:number,r:number,lit:string){
  circle(c,x,y,r+1.4,'#3a4044')
  circle(c,x,y,r,lit||'#1c2022')
  if(lit)circle(c,x-r*.17,y-r*.24,r*.48,'#fffffaa8')
}
// Keyed by full names to avoid assigning transfers to unrelated 14 St or
// 23 St stations. A route without a known match leaves its transfer row blank.
const transfers:Record<string,string>={
  '74 st broadway':'EFMR7','court sq':'EG7','queensboro plaza':'NW7',
  'jackson hts roosevelt av':'EFMR7','times sq 42 st':'1237NQRWS',
  'grand central 42 st':'4567S','14 st union sq':'456LNQRW',
  'atlantic av barclays ctr':'2345BDNQR','59 st columbus circle':'1ABCD',
  'west 4 st washington sq':'ABCDEFM','w 4 st wash sq':'ABCDEFM',
  '42 st bryant pk':'BDFM7','broadway junction':'ACJLZ',
  'jay st metrotech':'ACFR','fulton st':'2345ACJZ',
  'coney island stillwell av':'DFNQ','myrtle wyckoff avs':'LM',
  'kew gardens union tpke':'EF','forest hills 71 av':'EFMR',
  'w 4 st washington sq':'ABCDEFM','world trade center':'23ERW',
  '42 st port authority':'ACE1237NQRWS','4 av 9 st':'FGR',
  'franklin av medgar evers college':'2345S',
  'hoyt schermerhorn sts':'ACG','34 st herald sq':'BDFMNQRW'
}
const byLine:Record<string,Record<string,string>>={
  '3':{'72 st':'12','96 st':'12','110 st malcolm x plaza':'2','116 st':'2','125 st':'2','135 st':'2'},
  '2':{'president st medgar evers college':'5','sterling st':'5','winthrop st':'5','church av':'5',
    'beverly rd':'5','newkirk av little haiti':'5','flatbush av brooklyn college':'5'},
  L:{'lorimer st':'G','6 av':'123FM','8 av':'ACE'},
  C:{'high st':'A','franklin av':'S','nostrand av':'A','utica av':'A','euclid av':'A'},
  E:{'34 st penn station':'AC','23 st':'C','14 st':'ACL','spring st':'C','canal st':'AC'},
  M:{'essex st':'FJZ','marcy av':'JZ','hewes st':'J','lorimer st':'J','flushing av':'J','myrtle av':'JZ'},
  F:{'75 av':'E','briarwood':'E'},
  G:{'bergen st':'F','carroll st':'F','smith 9 sts':'F','7 av':'F','15 st prospect park':'F',
    'fort hamilton pkwy':'F','church av':'F'},
  A:{'125 st':'BCD','145 st':'BCD','168 st':'1C','franklin av':'S','rockaway blvd':'S',
    'broad channel':'S','euclid av':'C'},
  N:{'new utrecht av':'D'},D:{'62 st':'N'},B:{'7 av':'Q','prospect park':'QS','church av':'Q',
    'newkirk plaza':'Q','kings hwy':'Q','sheepshead bay':'Q','brighton beach':'Q'}
}
function connections(stop:StopLabel,route:string){
  const key=(stop.en||stop.name).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
  const line=byLine[route[0]]
  if(line&&Object.hasOwn(line,key))return line[key]
  const services=Object.hasOwn(transfers,key)?transfers[key]:''
  return services.includes(route[0])?services.replace(route[0],''):''
}

export function header(c:Ctx,d:Display){
  paintInterior(c,d,'header')
}

export function doorMap(c:Ctx,d:Display){
  if(!d.calls.length){
    text(c,d.dest,576,96,80,1088)
    return
  }
  paintInterior(c,d,'strip')
}
