// Original glass mosaic tablets. The little CARROLL captions and the
// arrows beneath full tablets are individually lettered enamels.
import {HALF,random,type Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {porcelain} from './bmt-ceramic.ts'
import {label,plate} from './union-signs.ts'

const tile=.1524
const lettering='#fff9e5'

function way(p:CanvasRenderingContext2D,w:number,y:number,length:number,left:boolean,scale:number){
  p.save()
  p.translate(w/2,y)
  p.scale(left?-scale:scale,scale)
  p.fillStyle=lettering
  p.fillRect(-length/2,-3,length-18,6)
  p.fillRect(length/2-34,-7,18,14)
  p.beginPath();p.moveTo(length/2-21,-11);p.lineTo(length/2+1,0)
  p.lineTo(length/2-21,11);p.fill()
  p.restore()
}

export function carrollMosaic(b:Batch,legend?:string){
  return plate(b,'carroll-'+(legend??'tablet'),legend?684:1216,legend?270:228,(p,w,h)=>{
    const noise=random(17049)
    p.fillStyle='#12341e';p.fillRect(0,0,w,h)
    if(legend){
      const [upper,lower]=legend.split('|')
      label(p,upper,w/2,66,103,w-72,lettering,'center')
      label(p,lower,w/2,160,96,w-72,lettering,'center')
      way(p,w,226,334,upper==='CONEY',1.65)
    }else label(p,'CARROLL ST.',w/2,119,152,w-164,lettering,'center')
    for(let i=0;i<w;i+=9.5)for(let j=0;j<h;j+=9.5){
      const trim=!legend&&(i<28.5||j<28.5||i>=w-28.5||j>=h-28.5)
      if(trim){p.fillStyle='#29552f';p.fillRect(i,j,9.5,9.5)}
      p.fillStyle=(noise()>.47?'rgba(240,247,202,':'rgba(0,4,2,')+noise()*.187+')'
      p.fillRect(i,j,9.5,9.5)
      p.fillStyle='#19180596';p.fillRect(i,j,.76,9.5);p.fillRect(i,j,9.5,.78)
      p.fillStyle='#d9fbcca8';p.fillRect(i+.9,j+.914,6+noise(),.61)
    }
  })
}

function caption(b:Batch,name:string,left=false){
  const arrow=name!=='CARROLL',count=name.length+(arrow?4:0)
  return plate(b,'carroll-field-'+name+(left?'-left':''),count*68,68,(p,w,h)=>{
    p.fillStyle='#191a17';p.fillRect(0,0,w,h)
    for(const [i,letter] of [...name].entries())
      label(p,letter,(i+(arrow?2.5:.5))*68,38,65,62,lettering,'center')
    if(arrow){
      p.save();p.translate(left?64-w/2:w/2-64,0)
      way(p,w,34,85,left,1.27)
      p.restore()
      p.fillStyle=lettering;p.fillRect(left?w-119:0,29,119,9)
      p.fillRect(left?w-89:0,23,89,21)
    }
    for(let i=0;i<count;i++){
      p.fillStyle='#bab8a995';p.fillRect(i*68,0,1.66,h)
    }
  })
}

export function carrollTiles(b:Batch,a:number,z:number,x:number,s:number,f:number,h:number){
  const t=porcelain(b)
  b.sweep(t,a,z,[[x,f,.77],[x,f+1.689,1.139],[x,f+h,.86]],0xede9db,1.8288)
  b.sweep('cement',a,z,[[x+s*.016,f],[x+s*.016,f+.167]],0x938f81,1.061)
  for(const [u,v,col,offset] of [[16,19,0x15371c,.018],[16.5,18.5,0x316d35,.031]])
    b.sweep(t,a,z,[[x+s*offset,f+tile*u],[x+s*offset,f+tile*v]],col,1.8288)
}

export function carrollWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,deck,f,y,north}=ctx
  b.sweep('liner',a,z,[[x,-.411],[x,y]],0x6a6258)
  carrollTiles(b,a,z,x+s*.016,s,f,y-f)
  const at=(offset:number)=>deck.d+offset*north
  for(let i=-15;i<20;i++){
    const offset=i*4.572+1.143,d=at(offset)
    if(d-.624<a||d+.624>z)continue
    const room=d-2.041>a&&d+2.041<z
    if(i%4===0&&room){
      b.face(carrollMosaic(b),d,x+s*.068,f+1.783,3.861,.725,s*HALF)
      const name=offset>0?'PRESIDENT ST':'SECOND PL'
      // On the west wall, north is to the reader's right.
      const left=deck.uptown===(offset>0)
      b.face(caption(b,name,left),d,x+s*.064,f+1.168,(name.length+4)*tile,tile,s*HALF)
    }else{
      b.face(caption(b,'CARROLL'),d,x+s*.062,f+2.148,7*tile,tile,s*HALF)
      if(!room||i%4!==2&&i%4!==-2)continue
      for(let j=-1;j<2;j++){
        const u=d+j*1.096
        b.box('steel',u,x+s*.052,f+1.174,.041,1.522,1.081,0x353935)
        b.face('ad'+Math.abs((i+j)%4),u,x+s*.08,f+1.174,1.044,1.49,s*HALF)
      }
    }
  }
}

// A narrow yellow coping and grey concrete, including the edge returns.
export function carrollFloor(ctx:BayContext,light:(d:number)=>number){
  const {b,f,deck:{a,z,left,right,inward:s}}=ctx
  const x=s>0?left:right
  b.sweep('cement',a,z,[[left,f],[right,f]],0x898679,1.829,1.52,undefined,light)
  b.sweep('paint',a,z,[[x,f+.007],[x+s*.217,f+.007]],0xe8bc34,1.22)
  b.sweep('steel',a,z,[[x-s*.004,f-.157],[x-s*.004,f-.021]],0x56514b)
  for(let d=a+.521;d<z;d+=1.524)
    b.box('steel',d,x,f-.084,.018,.133,.038,0x3e3b39)
}

// The two compass directions are visible on the north wall of the
// mezzanine as one steps through the main fare array.
export function carrollArrows(b:Batch,d:number){
  for(const k of [-1,1]){
    const mosaic=carrollMosaic(b,k>0?'MANHATTAN|AND QUEENS':'CONEY|ISLAND')
    b.face(mosaic,d,k*4.813,1.641,2.251,.894,0)
    b.box('column',d-.079,k*4.813,2.267,1.98,.068,.097,0x444944)
    b.box('strip',d-.116,k*4.813,2.227,1.918,.032,.075,0xfff7db)
  }
}
