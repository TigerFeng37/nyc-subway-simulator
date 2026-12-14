// R142, R142A, R188, R143 and R179 exterior boards. The side displays
// have two different technologies. The IRT cars use separate backlit LCD
// cells, the L and C use LED matrices. See scripts/train/nyc/IRT.md.
type Ctx=CanvasRenderingContext2D

export function nttLed(series:string){
  return series==='R142'||series==='R142A'||series==='R188'||series==='R143'||series==='R179'
}

// A short destination and one or more service pages. Only use a New York
// trunk line for a recognised destination on the appropriate route.
export function nttMessages(series:string,route:string,destination:string,express:boolean,
  service=express?'EXPRESS':'LOCAL'){
  const terminal=destination.normalize('NFKC').trim().toUpperCase()
    .replace(/\s+/g,' ').replace(/\s*[-–—−]\s*/g,'-')
    .replace(/\b(?:AVENUE|AVE)\b/g,'AV').replace(/\bSTREET\b/g,'ST')
    .replace(/\bBOULEVARD\b/g,'BLVD').replace(/\bPARKWAY\b/g,'PKWY')
  const mode=express?'EXP':'LCL',long=express?'EXPRESS':'LOCAL'
  if(series==='R142'&&route==='2'){
    if(/^FLATBUSH AV(?:-BROOKLYN COLLEGE)?$/.test(terminal))
      return ['TO FLATBUSH AV','7 AV '+long,'EASTERN PKWY LCL']
    if(/^(WAKEFIELD-)?241 ST$/.test(terminal))
      return ['TO WAKEFIELD-241 ST','7 AV '+long,'BRONX LOCAL']
  }
  if(series==='R142A'&&route==='4'){
    if(terminal==='WOODLAWN')return ['TO WOODLAWN','LEXINGTON AV '+mode,'JEROME AV LOCAL']
    if(/^(?:CROWN HTS-|CROWN HEIGHTS-)?UTICA AV$/.test(terminal))
      return ['CROWN HTS-UTICA','LEXINGTON AV '+mode,'EASTERN PKWY '+mode]
    if(terminal==='NEW LOTS AV')return ['TO NEW LOTS AV','LEXINGTON AV '+mode]
  }
  if(series==='R188'&&route[0]==='7'){
    const page='FLUSHING '+(express||route==='7X'?'EXP':'LCL')
    if(/^(FLUSHING-)?MAIN ST$/.test(terminal))return ['MAIN ST',page]
    if(/^(?:34 ST-)?HUDSON YARDS$/.test(terminal))return ['34 ST-HUDSON YARDS',page]
    if(/^(?:METS-)?WILLETS POINT$/.test(terminal))return ['METS-WILLETS POINT',page]
  }
  if(series==='R143'&&route==='L'){
    if(/^8 AV(?:[-/]14 ST)?$/.test(terminal))return ['8 AV','14 ST '+long]
    if(/^(?:CANARSIE(?:-ROCKAWAY PKWY)?|ROCKAWAY PKWY)$/.test(terminal))
      return ['CANARSIE', 'ROCKAWAY PKWY','14 ST '+long]
    if(terminal==='BROADWAY JUNCTION')return ['BWAY JUNCTION','14 ST '+long]
  }
  if(series==='R179'&&route==='C'&&['168 ST','EUCLID AV'].includes(terminal))
    return [terminal,'8 AV '+long,'FULTON ST '+mode]
  // Preserve the whole off-network name. Do not change lamp pitch or
  // stretch individual cells to fit a long word on the first page.
  const pages:string[]=[],limit=series==='R143'||series==='R179'?14:20
  const letters=Array.from(terminal)
  while(letters.length>limit){
    const first=letters.slice(0,limit)
    const split=Math.max(first.lastIndexOf(' '),first.lastIndexOf('-'))
    pages.push(letters.splice(0,split>0?split+1:limit).join('').trim())
    if(letters[0]===' ')letters.shift()
  }
  if(letters.length)pages.push(letters.join(''))
  if(service!==terminal)pages.push(service)
  return pages
}

function box(c:Ctx,x:number,y:number,w:number,h:number,color:string){
  c.fillStyle=color
  c.fillRect(x,y,w,h)
}

// Round emitters, including the dark lenses. Batch them into short paths
// to keep the redraw cost bounded on the passing train as well as the cab.
type Spot=[number,number]
type Light=readonly [off:string,glow:string,lit:string,core:string]
const scarlet:Light=['#231a1e','#ff122e60','#ff102b','#ff6460']
const amber:Light=['#27241b','#ff770079','#ffb12f','#fff088']
const local:Light=['#27332b','#18ed6c70','#4cff97','#ddffba']
const express:Light=['#302423','#ff070864','#ff3221','#ffb090']

function lenses(c:Ctx,points:Spot[],radius:number,color:string){
  c.fillStyle=color
  for(let i=0;i<points.length;i+=16){
    c.beginPath()
    for(let j=i;j<Math.min(i+16,points.length);j++){
      const [x,y]=points[j]
      c.moveTo(x+radius,y)
      c.arc(x,y,radius,0,2*Math.PI)
    }
    c.fill()
  }
}

function illuminate(c:Ctx,points:Spot[],pitch:number,hue:Light){
  lenses(c,points,.89*pitch,hue[1])
  lenses(c,points,.48*pitch,hue[2])
  lenses(c,points,.32*pitch,hue[3])
}

function matrix(c:Ctx,cx:number,cy:number,nx:number,ny:number,pitch:number,hue:Light,
  on:(x:number,y:number)=>boolean){
  const dark:Spot[]=[],lit:Spot[]=[]
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
    const point:Spot=[cx+(x-(nx-1)/2)*pitch,cy+(y-(ny-1)/2)*pitch]
    if(on(x,y))lit.push(point)
    else dark.push(point)
  }
  lenses(c,dark,.397*pitch,hue[0])
  illuminate(c,lit,pitch,hue)
}

// The 7 has two separate banks around its central numeral. The second
// bank remains visible through the cover when its lamps are extinguished.
function surround(c:Ctx,x:number,y:number,front:boolean,diamond:boolean){
  const round:Spot[]=[],angular:Spot[]=[]
  const pitch=front?6.5:3.9
  const count=front?112:86
  // Keep the last two texels dark. The rectangular B Division lens
  // extends beyond the square insert and samples its clamped edges.
  for(const radius of front?[108,114,120]:[54,57.75]){
    for(let i=0;i<count;i++){
      const t=2*Math.PI*i/count
      round.push([x+radius*Math.cos(t),y+radius*Math.sin(t)])
    }
    const n=front?28:18
    for(let i=0;i<n;i++){
      const a=radius*i/n,b=radius-a
      angular.push([x+a,y+b],[x+b,y-a],[x-a,y-b],[x-b,y+a])
    }
  }
  const color=front?scarlet:diamond?express:local
  lenses(c,diamond?round:angular,.383*pitch,front?'#1e1719':diamond?local[0]:express[0])
  illuminate(c,diamond?angular:round,pitch,color)
}

// The front module uses twelve columns and nineteen rows. Each hex digit
// represents four lamps. The C side board has one additional row, the
// smaller side 7 has a separate ten by fourteen lamp module.
const digits:Record<string,number[]>={
  2:[0x3fc,0x7fe,0xfff,0xf0f,0xe07,0x007,0x007,0x00f,0x01e,0x03c,0x078,0x0f0,0x1e0,0x3c0,0x780,0xf00,0xfff,0xfff,0xfff],
  4:[0x01e,0x03e,0x03e,0x07e,0x07e,0x0ee,0x1ce,0x1ce,0x38e,0x38e,0x70e,0xe0e,0xfff,0xfff,0xfff,0x00e,0x00e,0x00e,0x00e],
  7:[0xfff,0xfff,0xfff,0x007,0x00f,0x00e,0x01e,0x01c,0x03c,0x038,0x078,0x070,0x070,0x0f0,0x0e0,0x0e0,0x0e0,0x0e0,0x0e0],
  L:[...Array(16).fill(0xe00),0xfff,0xfff,0xfff],
  C:[0x1f8,0x3fc,0x7fe,0x78f,0xf07,0xe07,0xe00,0xe00,0xe00,0xe00,0xe00,0xe00,0xe00,0xe07,0xf07,0x78f,0x7fe,0x3fc,0x1f8]
}

function number(c:Ctx,key:string,cx:number,pitch:number,front:boolean,rows=19){
  const glyph=digits[key]
  const light=front?scarlet:amber
  matrix(c,cx,front?128:64,12,rows,pitch,light,(x,y)=>{
    const row=y<10?y:y-(rows-19)
    return glyph?!!(glyph[row]&(0x800>>x)):lcdBit(key,Math.floor(x*8/12),Math.floor(y*12/rows))
  })
}

export function nttFront(c:Ctx,series:string,route:string,isExpress=false){
  const diamond=route.endsWith('X')||series==='R188'&&isExpress
  box(c,0,0,256,256,'#0d0e11')
  surround(c,128,128,true,diamond)
  number(c,route[0],128,diamond?6.45:series==='R179'?7.72:7.26,true)
}

// Condensed backlit characters. Two adjacent bits form a full stroke,
// with separate small corner fillets. The twelve rows describe the mask,
// not a dot matrix. Printed hairlines subdivide the larger route cell.
const lcd:Record<string,string>={
  A:'3c7ec3c3c3c3ffffc3c3c3c3', B:'fcfec3c3c3fefec3c3c3fefc',
  C:'7effc3c3c0c0c0c0c3c3ff7e', D:'fcfec7c3c3c3c3c3c3c7fefc',
  E:'ffffc0c0c0fcfcc0c0c0ffff', F:'ffffc0c0c0fcfcc0c0c0c0c0',
  G:'7effc3c3c0c0cfcfc3c3ff7e', H:'c3c3c3c3c3ffffc3c3c3c3c3',
  I:'181818181818181818181818', J:'0303030303030303c3c3ff7e',
  K:'c3c3c6ccd8f0f0d8ccc6c3c3', L:'c0c0c0c0c0c0c0c0c0c0ffff',
  M:'c3c3e7e7ffffdbdbc3c3c3c3', N:'c3c3e3e3f3dbdbcfc7c7c3c3',
  O:'7effc3c3c3c3c3c3c3c3ff7e', P:'feffc3c3c3fffec0c0c0c0c0',
  Q:'7effc3c3c3c3c3c3dbcffe7b', R:'feffc3c3c3fffed8ccc6c3c3',
  S:'7effc3c0c07efe0303c3ff7e', T:'ffff18181818181818181818',
  U:'c3c3c3c3c3c3c3c3c3c3ff7e', V:'c3c3c3c3c3c36666663c3c18',
  W:'c3c3c3c3dbdbffffe7e7c3c3', X:'c3c366663c18183c6666c3c3',
  Y:'c3c3c366663c181818181818', Z:'ffff0303060c183060c0ffff',
  0:'7effc3c3c3c3c3c3c3c3ff7e', 1:'383818181818181818181818',
  2:'7effc303037efec0c0c0ffff', 3:'7effc303033e3e0303c3ff7e',
  4:'c3c3c3c3c3ffff0303030303', 5:'ffffc0c0c0feff0303c3ff7e',
  6:'7effc0c0c0feffc3c3c3ff7e', 7:'ffff0303060c181818181818',
  8:'7effc3c3c37effc3c3c3ff7e', 9:'7effc3c3c3ff7f0303c3ff7e',
  '-':'0000000000ffff0000000000','/':'030306060c0c181830306060',
  ' ':'000000000000000000000000'
}
const segments=new Map(Object.entries(lcd).map(([ch,rows])=>
  [ch,rows.match(/../g)!.map(v=>parseInt(v,16))]))
function lcdBit(key:string,x:number,y:number){
  return Boolean((segments.get(key)?.[y]??0)&(128>>x))
}

// The large numeral is a separate, custom LCD mask. The 2 on 6727 and
// the 4 have diagonal strokes, unlike the digits in the station name.
// Draw as horizontal bands so the desktop proofs need no font or paths.
function routeCell(c:Ctx,key:string){
  if(key!=='2'&&key!=='4')return character(c,key,14,22,56)
  const runs:number[][]=[]
  for(let row=0;row<84;row++){
    const band=(l:number,r:number)=>runs.push([14+7*l,22+row,7*(r-l)])
    const t=(row+.5)/7
    if(key==='4'){
      if(t>=7.3&&t<9.15)band(0,8)
      else{
        band(5.1,7)
        if(t<7.3)band(5.1-t*.70,Math.min(5.1,7.35-t*.70))
      }
    }else if(t<3.6){
      const r=4*Math.sqrt(1-(1-t/3.6)**2)
      if(t<1.9)band(4-r,4+r)
      else{
        const inner=2*Math.sqrt(1-((3.6-t)/1.7)**2)
        band(4-r,4-inner)
        band(4+inner,4+r)
      }
    }else if(t<10){
      const d=t-3.6
      band(Math.max(0,6-d*1.06+Math.min(.45,d*.5)),8-d+Math.min(.95,d*.88))
    }else band(0,8)
  }
  for(const [u,v,w] of runs)box(c,u-.9,v-.3,w+1.8,1.6,'#ff8e005a')
  for(const [u,v,w] of runs)box(c,u,v,w,1.05,'#ffce2c')
  for(let i=1;i<6;i++)box(c,14,22+14*i,56,.62,'#80381772')
  for(let i=1;i<8;i++)box(c,14+7*i,22,.5,84,'#80381766')
}

function character(c:Ctx,ch:string,x:number,y:number,width:number){
  const pitch=width/8
  const runs:number[][]=[]
  for(let row=0;row<12;row++){
    // The rounded ends of a tube ease into both outside stems.
    if((row===0||row===11)&&segments.get(ch)?.[row]===0x7e){
      for(let i=0;i<4;i++){
        const edge=1-Math.sqrt(1-(1-(i+.5)/4)**2)
        const v=row===0?i/4:12-(i+1)/4
        runs.push([x+pitch*edge,y+pitch*v,pitch*(8-2*edge),pitch/4])
      }
      continue
    }
    for(let col=0;col<8;){
      if(!lcdBit(ch,col,row)){col++;continue}
      const start=col
      while(col<8&&lcdBit(ch,col,row))col++
      runs.push([x+pitch*start,y+pitch*row,pitch*(col-start),pitch])
    }
  }
  for(const [u,v,w,h] of runs)box(c,u-.6,v-.5,w+1.2,h+1,'#ff8e005a')
  for(const [u,v,w,h] of runs)box(c,u,v,w,h+.16,'#ffda58')
}

// The L and C have closer spaced amber diodes. Their letters have
// individual widths, a single column between letters and a wider blank.
const alphabet:Record<string,string>={
  A:'0c1e33333f333333',B:'3e33333e3333333e',C:'1e3330303030331e',
  D:'3c3633333333363c',E:'7c6060786060607c',F:'7c60607860606060',
  G:'1e3330303733331e',H:'3333333f33333333',I:'7830303030303078',
  J:'030303030303331e',K:'33363c383c363333',L:'606060606060607c',
  M:'63777f6b63636363',N:'63737b6f67636363',O:'1e3333333333331e',
  P:'3e33333e30303030',Q:'1e333333333b371f',R:'3e33333e3c363333',
  S:'1e33301e0303331e',T:'7e18181818181818',U:'333333333333331e',
  V:'33333333331e0c0c',W:'6363636b7f776341',X:'6363361c1c366363',
  Y:'6666663c18181818',Z:'7f03060c1830607f',
  0:'1e3333333333331e',1:'183818181818183c',2:'1e3303060c18303f',
  3:'1e33031e0333331e',4:'060e1626467f0606',5:'3f30303e0333331e',
  6:'1e30303e3333331e',7:'3f03060c18181818',8:'1e33331e3333331e',
  9:'1e3333331f03031e','-':'0000007c00000000','/':'0306060c18303060',
  ' ':'0000000000000000'
}
// The R179 photograph puts nine lamps in the 1, against eight in the
// R143's upright strokes. Keep the longer stems, adjust diagonals and S.
const r179:Record<string,string>={
  4:'060e1626467f060606',5:'3f3030303e0303331e',7:'3f03060c1818181818',
  S:'1e3330381e0703331e',V:'33333333331e0c0c0c',X:'6363361c081c366363',
  N:'6363737b6f67636363',Y:'666666663c18181818'
}
function font(nine:boolean){
  const columns=new Map<string,number[]>()
  for(const [ch,data] of Object.entries(alphabet)){
    const mask=nine?r179[ch]??data:data
    const rows=mask.match(/../g)!.map(v=>parseInt(v,16))
    if(nine&&rows.length===8)rows.splice(3,0,rows[2])
    const bits=Array.from({length:7},(_,x)=>rows.reduce((acc,row,y)=>acc|((row>>(6-x))&1)<<y,0))
    while(bits.length&&!bits[0])bits.shift()
    while(bits.length&&!bits.at(-1))bits.pop()
    columns.set(ch,ch===' '?[0,0,0]:bits)
  }
  return columns
}
const shortFont=font(false),tallFont=font(true)

function translated(c:Ctx,label:string,x:number,width:number){
  // Labels outside the LED font keep their own spelling.
  c.fillStyle='#ffd16b'
  c.textAlign='center'
  c.textBaseline='middle'
  c.font='700 39px "Inter Variable",sans-serif'
  c.fillText(label,x+width/2,65,width)
  for(let y=44;y<86;y+=2)box(c,x,y,width,.42,'#090a0c96')
}

export function nttSide(c:Ctx,series:string,route:string,message:string,isExpress:boolean){
  const cells=Array.from(message.toUpperCase())
  if(series==='R143'||series==='R179'){
    const tall=series==='R179',nx=tall?144:112
    const columns=tall?tallFont:shortFont
    box(c,0,0,512,128,'#151618')
    box(c,7,16,62,96,'#0f1011')
    box(c,72,45,435,38,'#0c0c0d')
    number(c,route[0],38,tall?4.28:4.26,false,tall?20:19)
    const supported=cells.every(ch=>columns.has(ch))
    const bits=supported?cells.flatMap(ch=>[...columns.get(ch)!,0]):[]
    const start=Math.floor((nx-bits.length+1)/2)
    matrix(c,289.5,64,nx,tall?9:8,428/nx,amber,(x,y)=>!!(bits[x-start]&(1<<y)))
    if(!supported)translated(c,message,73,430)
    return
  }
  const flushing=series==='R188'
  box(c,0,0,640,128,'#141418')
  if(flushing){
    surround(c,63,64,false,isExpress||route==='7X')
    matrix(c,63,64,10,14,3.27,amber,(x,y)=>route[0]==='7'
      ?y<2||Math.floor(x/2)===Math.max(1,5-Math.floor(y/2))
      :lcdBit(route[0],Math.floor(x*8/10),Math.floor(y*12/14)))
  }else{
    box(c,10,17,64,94,'#07090b')
    box(c,13,20,58,88,'#301914')
    routeCell(c,route[0])
  }
  const x0=flushing?125:77,step=(630-x0)/20
  const supported=cells.every(ch=>segments.has(ch))
  const start=Math.round((20-cells.length)/2)
  const width=flushing?19.7:20.65
  box(c,x0-2,41,634-x0,46,'#090b0b')
  for(let i=0;i<20;i++){
    const x=x0+i*step
    box(c,x+1.45,44,step-2.9,40,flushing?'#262719':'#3c2018')
    box(c,x+1.45,44,step-2.9,1.2,'#544030')
    const ch=cells[i-start]
    if(supported&&ch&&ch!==' ')character(c,ch,x+step/2-width/2,64-.75*width,width)
  }
  if(!supported)translated(c,message,x0,630-x0)
}
