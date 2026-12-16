// The IRT bridges are enclosed by open ironwork, with repeated
// plaster spandrels above the fence. Follow each length of the curve
// separately so the intrados, posts and train below stay in register.
import {type Batch,HALF,PI} from './geometry.ts'
import {plate} from './union-signs.ts'

const iron=0x273532,vermilion=0xb32420
type Place=(u:number)=>{d:number;x:number}

export function galleryArch(b:Batch,f:number,i:number,n:number,at:Place,along:boolean){
  const shape=(t:number,k:number,h:number)=>{
    const {d,x}=at((i+t)/n)
    return b.coord(d+(along?0:k),x+(along?k:0),f+h)
  }
  // Each cream reveal has two faces and a darker curved soffit.
  const curve=(t:number)=>2.151+.57*Math.sqrt(Math.max(0,1-((t-.5)/.452)**2))
  for(const s of [-1,1])b.ribbon('base',0xdad0b8,18,(t,k)=>{
    const h=k?2.91:curve(t)
    return [shape(t,s*.059,h),t,h-.15,k?.91:1.084]
  })
  b.ribbon('base',0x89948b,18,(t,k)=>[shape(t,k*.118-.059,curve(t)),t,k*.084])
  const {d,x}=at((i+.5)/n)
  b.pole('column',d,x,f+2.312,.022,.357,iron)
  for(const [h,r,depth] of [[2.248,.052,.066],[2.444,.046,.029],[2.474,.032,.045],[2.504,.02,.018]])
    b.pole('column',d,x,f+h,r,depth,iron)
}

// A narrow red reveal can surround a grille bar as well as a piece of
// tile. An inset strip separates the original iron from the new edge.
export function frameBar(b:Batch,d:number,x:number,h:number,along:boolean){
  const casing=(side:number,y:number,w:number,height:number,depth:number,color:number)=>
    b.box('paint',d+(along?side:0),x+(along?0:side),h+y,along?depth:w,height,along?w:depth,color)
  for(const k of [-1,1]){
    casing(k*.081,1.258,.052,1.728,.112,vermilion)
    casing(0,1.258+k*.84,.133,.052,.112,vermilion)
  }
  casing(0,2.134,.13,.059,.093,vermilion)
  casing(0,1.258,.083,1.649,.053,iron)
  const enamel=plate(b,'602-frame-enamel',58,768,(p,w,h)=>{
    p.fillStyle='#232323';p.fillRect(0,0,w,h)
    p.translate(w/2,h/2);p.rotate(-PI/2)
    p.textAlign='center';p.textBaseline='middle'
    p.fillStyle='#ede9df';p.font='500 29px Helvetica, sans-serif'
    p.fillText('R I V E T S      •      R A I L I N G      •      I R O N W O R K',0,0,717)
  })
  for(const s of [-1,1])
    b.face(enamel,d+(along?0:-s*.031),x+(along?s*.031:0),h+1.258,.069,1.539,
      along?s*HALF:s>0?0:PI)
}
