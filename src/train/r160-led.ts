// R160 exterior signs. Matrix dimensions and dwell time are visual estimates.
// Keep a single animation clock for the entire train, independent of FIND.
export const R160_PAGE_SECONDS=3
export const R160_SIDE_WIDTH=666 // 5.2:1 opening, 128 design pixels high
const slots=16

// The simulator also runs these cars on test lines. Match the actual
// destination before displaying a New York trunk line on the service page.
const terminals:Record<string,string>={
  'JAMAICA CTR-PARSONS/ARCHER':'JAMAICA CENTER',
  'JAMAICA CTR-YORK COLLEGE':'JAMAICA CENTER',
  'JAMAICA CTR':'JAMAICA CENTER',
  'CONEY ISLAND-STILLWELL AV':'CONEY ISLAND',
  'MIDDLE VILLAGE-METROPOLITAN AV':'METROPOLITAN AV',
  'FOREST HILLS-71 AV':'FOREST HLS-71 AV'
}
export function r160Messages(route:string,destination:string,service:string,calls:readonly string[]=[]){
  const label=destination.normalize('NFKC').toUpperCase().trim().replace(/\s+/g,' ')
    .replace(/\s*[-–—−]\s*/g,'-').replace(/\bAVENUE\b|\bAVE\b/g,'AV').replace(/\bSTREET\b/g,'ST')
    .replace(/\bBOULEVARD\b/g,'BLVD').replace(/\bCENTER\b/g,'CTR').replace(/\bPARKWAY\b/g,'PKWY')
  const terminal=terminals[label]??label
  if(route==='E'&&['WORLD TRADE CTR','JAMAICA CENTER','JAMAICA-179 ST'].includes(terminal))
    return [terminal,'8 AV LOCAL','QUEENS BLVD EXP']
  // Include the crossing only if this run actually calls there.
  const via=/^Lexington Av(?:e(?:nue)?)?[ /–-]+(53|63)(?:rd)? St(?:reet)?$/i
  const crossing=calls.find(name=>via.test(name))?.match(via)
  const sixth=crossing?'6 AV LOCAL/'+crossing[1]+' ST':'6 AV LOCAL'
  if(route==='M'&&['METROPOLITAN AV','FOREST HLS-71 AV'].includes(terminal))
    return [terminal,sixth,'QUEENS BLVD LCL']
  if(route[0]==='F'&&['JAMAICA-179 ST','CONEY ISLAND'].includes(terminal)){
    const pages=[terminal,sixth,'QUEENS BLVD EXP']
    if(route==='FX')pages.push('CULVER EXPRESS')
    return pages
  }
  // Retain long and off-network place names across pages. Never stretch the
  // lamp pitch to squeeze a long word onto one board.
  const pages:string[]=[]
  const chars=Array.from(terminal)
  while(chars.length>slots){
    const first=chars.slice(0,slots)
    const end=Math.max(first.lastIndexOf(' '),first.lastIndexOf('-'))
    pages.push(chars.splice(0,end>0?end+1:slots).join('').trim())
    if(chars[0]===' ')chars.shift()
  }
  if(chars.length)pages.push(chars.join('').trim())
  return [...pages,service]
}

type Ctx=CanvasRenderingContext2D

// Seven columns by eleven rows, MSB on the left. Two dark columns between
// characters. The tall route module has a separate heavier alphabet.
const glyphs=new Map(Object.entries({
  A:'1c366363637f7f63636363',B:'7e7f63637e7e6363637f7e',
  C:'3e7f636060606060637f3e',D:'7c7e676363636363677e7c',
  E:'7f7f60607e7e6060607f7f',F:'7f7f60607e7e6060606060',
  G:'3e7f6360606f6f63637f3e',H:'636363637f7f6363636363',
  I:'3e3e181818181818183e3e',J:'0f0f030303030363637f3e',
  K:'6363666c7870786c666363',L:'6060606060606060607f7f',
  M:'6373777f6b6b6363636363',N:'637373737b6b6f67676763',
  O:'3e7f636363636363637f3e',P:'7e7f6363637f7e60606060',
  Q:'3e7f63636363636b677e3b',R:'7e7f6363637f7e6c666363',
  S:'3e7f63607c3e0f03637f3e',T:'7f7f1c1c1c1c1c1c1c1c1c',
  U:'6363636363636363637f3e',V:'63636363636336361c1c08',
  W:'63636363636b6b7f777363',X:'636336361c081c36366363',
  Y:'636336361c1c1c1c1c1c1c',Z:'7f7f03060c183060607f7f',
  0:'3e7f6363676b7363637f3e',1:'0c1c3c0c0c0c0c0c0c3e3e',
  2:'3e7f6303070e1c38607f7f',3:'3e7f63031e1e0363637f3e',
  4:'060e1e3666667f7f060606',5:'7f7f60607e7f0303637f3e',
  6:'1e3e60607e7f6363637f3e',7:'7f7f0306060c0c18181818',
  8:'3e7f63633e3e6363637f3e',9:'3e7f6363637f3f03033e3c',
  '-':'000000007f7f0000000000','/':'030306060c0c1818303060',
  ' ':'0000000000000000000000'
}).map(([key,hex])=>[key,hex.match(/../g)!.map(byte=>parseInt(byte,16))]))

// Batch short runs of lamps. Very large compound arcs make canvas path
// tessellation expensive. A wider dim skirt keeps the strokes legible
// as the mipmaps collapse several lamps into one pixel.
function bank(c:Ctx,x:number,y:number,nx:number,ny:number,pitch:number,
  red:boolean,lit:(x:number,y:number)=>boolean){
  const on:number[]=[]
  function dot(i:number,r:number,index:number){
    if(index&&index%12===0){
      c.fill()
      c.beginPath()
    }
    const u=x+(i%nx+.5)*pitch,v=y+(Math.floor(i/nx)+.5)*pitch
    c.moveTo(u+r,v)
    c.arc(u,v,r,0,Math.PI*2)
  }
  c.beginPath()
  c.fillStyle=red?'#21191c':'#24211b'
  for(let i=0;i<nx*ny;i++){
    dot(i,pitch*.414,i)
    if(lit(i%nx,Math.floor(i/nx)))on.push(i)
  }
  c.fill()
  function layer(radius:number,color:string){
    c.beginPath()
    c.fillStyle=color
    for(let i=0;i<on.length;i++)dot(on[i],pitch*radius,i)
    c.fill()
  }
  layer(.86,red?'#ff111e64':'#ff730063')
  layer(.47,red?'#ff001a':'#ffa019')
  layer(.32,red?'#ff4555':'#ffda72')
}

// Ceiling and side modules share the seven-column character masks.
export function getR160Glyph(ch:string):readonly number[]|undefined{return glyphs.get(ch)}

// Signed coordinates relative to the centre of the character, in lamps.
function routeLamp(letter:string,x:number,y:number,height:number){
  const u=x/height,v=y/height
  if(Math.abs(v)>.5)return false
  if(letter==='M'){
    const a=Math.abs(u)
    return a<.39&&(a>.243||Math.abs(a+v*.54-.056)<.086&&v<.22)
  }
  if(letter==='E'||letter==='F')
    return Math.abs(u)<.304&&(u<-.137||v<-.355||Math.abs(v+.043)<.077&&u<.232||letter==='E'&&v>.355)
  const col=Math.floor(11*u+3.5),row=Math.floor(11*v+5.5)
  return col>=0&&col<7&&Boolean((glyphs.get(letter)?.[row]??0)&(64>>col))
}

export function r160Front(c:Ctx,route:string){
  const express=route==='FX'
  c.fillStyle='#0c0d11'
  c.fillRect(0,0,256,256)
  bank(c,2,2,36,36,7,true,(i,j)=>{
    const x=i-17.5,y=j-17.5
    const d=express?Math.abs(x)+Math.abs(y):Math.hypot(x,y)
    return (d>=14.5&&d<=17.5)||routeLamp(route[0],x,y,express?14:20)
  })
}

export function r160Side(c:Ctx,route:string,message:string){
  c.fillStyle='#151719'
  c.fillRect(0,0,R160_SIDE_WIDTH,128)
  c.fillStyle='#090a0c'
  c.fillRect(6,10,86,108)
  c.fillRect(97,34,562,60)
  bank(c,9,12,20,26,4,false,(i,j)=>routeLamp(route[0],i-9.5,j-12.5,22))
  const cells=Array.from(message,ch=>glyphs.get(ch))
  if(cells.every(Boolean)){
    const start=Math.round((slots-cells.length)*4.5)
    bank(c,108,39.625,144,13,3.75,false,(x,y)=>{
      const col=x-start
      return col>=0&&col%9<7&&Boolean((cells[Math.floor(col/9)]?.[y-1]??0)&(64>>(col%9)))
    })
  }else{
    // Names outside the LED font keep their spelling and use a finer dot pitch for complex strokes.
    c.fillStyle='#ffcf66'
    c.font='700 48px "Inter Variable",sans-serif'
    c.textAlign='center'
    c.textBaseline='middle'
    c.fillText(message,378,65,540)
    c.fillStyle='#090a0ca8'
    for(let y=36;y<94;y+=2)c.fillRect(97,y,562,.5)
    for(let x=98;x<659;x+=2)c.fillRect(x,34,.5,60)
  }
}
