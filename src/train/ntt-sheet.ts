// Small drawing vocabulary shared by the web signs and the static proofs.
import type { StopLabel } from './index.ts'
import type { Display } from './nyc-displays.ts'

type Op =
  | ['box',number,number,number,number,string]
  | ['dot',number,number,number,string]
  | ['line',number[],string,number]
  | ['label',string,number,number,number,number,string,number,boolean,number]
  | ['bullet',string,number,number,number]
  | ['lamp',number,number,number,string]
  | ['diodes',number[],number,string]
  | ['logo',number,number,number]
  | ['grid',number,number,number,number,number,number]

const white='#f8faf9'
const rad=Math.PI/180

export class Sheet {
  ops:Op[]=[]
  box(x:number,y:number,w:number,h:number,fill:string){this.ops.push(['box',x,y,w,h,fill])}
  dot(x:number,y:number,r:number,fill:string){this.ops.push(['dot',x,y,r,fill])}
  line(coords:number[],fill:string,width:number){this.ops.push(['line',coords,fill,width])}
  text(word:string,x:number,y:number,size:number,w:number,fill=white,weight=600,left=false,angle=0){
    this.ops.push(['label',word,x,y,size,w,fill,weight,left,angle])
  }
  bullet(line:string,x:number,y:number,r:number){this.ops.push(['bullet',line,x,y,r])}
  lamp(x:number,y:number,r:number,on:string){this.ops.push(['lamp',x,y,r,on])}
  // The first argument is the start of the label. Positive angles climb
  // from lower left to upper right as on the printed strip and FIND masks.
  tilt(x:number,y:number,angle:number){
    const cos=Math.cos(angle*rad),sin=Math.sin(angle*rad)
    const at=(u:number,v:number):[number,number]=>[x+cos*u+sin*v,y-sin*u+cos*v]
    const label=(s:string,u:number,v:number,size:number,w:number,fill=white,weight=600)=>
      this.text(s,...at(u,v),size,w,fill,weight,true,angle)
    const line=(u:number,v:number,length:number,stroke:number,fill:string)=>
      this.line([...at(u,v),...at(u+length,v)],fill,stroke)
    const grid=(u:number,v:number,w:number,h:number,pitch:number)=>
      this.ops.push(['grid',...at(u,v),w,h,angle,pitch])
    return {at,label,line,grid}
  }
}

export type Links=(stop:StopLabel,route:string)=>string

// Selected station marks from the local Station Atlas, restricted to
// stops accessible in both directions. Key them by service to distinguish
// 125 St on the A from the many other 125 St stations.
const access:Record<string,readonly string[]>={
  '2':['Church Av','Flatbush Av–Brooklyn College'],
  '4':['Fordham Rd','Mosholu Pkwy'],
  '7':['74 St–Broadway','Junction Blvd','Flushing–Main St','Grand Central–42 St','Times Sq–42 St','34 St–Hudson Yards'],
  L:['Lorimer St','Bedford Av','1 Av','14 St–Union Sq','6 Av','8 Av'],
  A:['Franklin Av','Rockaway Blvd','Beach 67 St','Utica Av','Euclid Av','Howard Beach–JFK Airport','Far Rockaway–Mott Av','125 St','168 St','175 St','181 St','Inwood–207 St','34 St–Penn Station','14 St','W 4 St','Fulton St','Jay St–MetroTech'],
  B:['Church Av','Kings Hwy','Atlantic Av–Barclays Ctr','Prospect Park'],
  Q:['Church Av','Kings Hwy','Atlantic Av–Barclays Ctr','Prospect Park','96 St'],
  C:['Franklin Av','Utica Av','Jay St–MetroTech','Euclid Av','125 St','168 St'],
  G:['7 Av','Church Av','Court Sq'],
  SIR:['Dongan Hills','New Dorp','Great Kills','Arthur Kill','Tottenville','St George']
}
export function accessible(stop:StopLabel,d:Display){
  return access[d.route==='7X'?'7':d.route]?.includes(stop.en||stop.name)
}

// Small blue chair symbol on the plate beyond the station name.
export function chair(p:Sheet,x:number,y:number,r:number){
  p.box(x-r,y-r,2*r,2*r,'#167cc9')
  p.dot(x-r*.19,y-r*.61,r*.19,white)
  p.dot(x-r*.17,y+r*.22,r*.54,white)
  p.dot(x-r*.17,y+r*.22,r*.39,'#167cc9')
  p.line([x-r*.22,y-r*.29,x-r*.14,y+r*.09,x+r*.36,y+r*.09,x+r*.60,y+r*.53],white,r*.19)
}

// Approximate the printed Helvetica advance to keep the accessibility
// marker with short stop names on both the canvas and the Pillow proof.
export function markerOffset(label:string,size:number,limit:number){
  let em=0
  for(const ch of label)em+=/[ilIjt .]/.test(ch)?.31:/[wmWM]/.test(ch)?.91:
    /[a-z0-9]/.test(ch)?.58:/[A-Z]/.test(ch)?.72:1
  return Math.min(limit,em*size)+12
}

// Compact columns leave enough space for the eleven transfers at Times
// Square and keep the fourth row inside the black fascia on a dense map.
export function bullets(p:Sheet,links:string,x:number,top:number,width:number){
  const cols=Math.min(5,Math.max(1,Math.floor(width/14)),links.length)
  if(!cols)return
  const rows=Math.ceil(links.length/cols)
  const pitch=Math.min(20,width/cols,(190-top)/rows)
  for(let j=0;j<links.length;j++){
    const i=Math.floor(j/cols)
    const n=Math.min(cols,links.length-i*cols)
    p.bullet(links[j],x+(j%cols-(n-1)*.5)*pitch,top+(i+.5)*pitch,pitch*.47)
  }
}
