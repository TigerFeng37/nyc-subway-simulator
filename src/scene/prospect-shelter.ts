import {SphereGeometry} from 'three'
import {PI,type Batch} from './geometry.ts'
import {plate,label,accessibility} from './union-signs.ts'
import {bullets} from './nyc-sign-graphics.ts'
import {flushPanel} from './nyc-sign-placement.ts'

const red=0x963f3b,frame=0x455e52,steel=0x92978a,black=0x232925
const lens=new SphereGeometry(.5,12,8,0,2*PI,PI/2,PI/2)
const crown=new SphereGeometry(.5,12,8,0,2*PI,0,PI/2)

// The metal roof, longitudinal lamp and rolled fascia follow each
// run, flattening out above the turning landings.
export function shelter(b:Batch,a:number,z:number,x:number,lo:number,hi:number,width:number){
  const len=Math.hypot(z-a,hi-lo),slope=Math.atan2(hi-lo,z-a),h=(lo+hi)/2+3.021
  const d=(a+z)/2,half=width/2
  b.box('column',d,x,h,width+.267,.092,len+.06,red,0,slope)
  for(const k of [-1,1]){
    b.box('column',d,x+k*(half+.115),h-.024,.07,.168,len+.074,red,0,slope)
    b.box('column',d,x+k*(half-.042),h-.091,.113,.15,len+.052,frame,0,slope)
  }
  const n=Math.ceil(len/2.782)
  for(let j=0;j<n;j++){
    const t=(j+.5)/n,v=a+(z-a)*t,y=lo+(hi-lo)*t
    for(const k of [-1,1]){
      const u=x+k*(half-.05)
      b.box('column',v,u,y+1.491,.093,2.91,.101,frame)
      b.box('column',v,u,y+2.756,.154,.236,.159,frame)
    }
    b.box('column',v,x,y+2.914,width,.13,.122,frame)
    b.box('steel',v,x,y+2.807,.197,.091,len/n-.077,steel,0,slope)
    for(const k of [-1,1])b.box('lamp',v,x+k*.041,y+2.749,.066,.039,len/n-.105,0xfff7e5,0,slope)
  }
}

export function streetSign(b:Batch,d:number,x:number,f:number,r:number,accessible:boolean){
  const k=accessible?1:-1
  const key=plate(b,'park-place-street-'+k,950,162,(p,w,h)=>{
    p.fillStyle='#141719';p.fillRect(0,0,w,h)
    p.fillStyle='#e1e1d8';p.fillRect(0,9,w,4)
    label(p,'Park Place',12,54,77,487)
    label(p,'Subway Station',12,123,77,487)
    bullets(p,'S',585,88,66)
    label(p,'Shuttle',672,45,52,161)
    if(accessible)accessibility(p,894,55,41,'white')
    else{
      accessibility(p,696,113,31,'white')
      label(p,'Ramp at',740,89,43,194)
      label(p,'Prospect Pl',740,135,43,194)
    }
  })
  const w=accessible?2.284:2.784
  b.box('column',d,x,f+2.459,w,.474,.135,black)
  flushPanel(b,key,d,x,f+2.459,w-.018,.451,k*.073)
  b.box('column',d,x,f+2.947,2*r+.283,.244,.143,accessible?red:steel)
  for(const t of [-1,1]){
    const edge=x+t*r,u=edge+t*.118
    b.box('column',d,edge,f+1.499,.154,3.012,.151,frame)
    b.box('column',d+k*.158,u,f+1.203,.109,2.438,.12,frame)
    for(const y of [.174,2.288,2.426])b.pole('column',d+k*.158,u,f+y,.107,.092,frame)
    b.place(lens,'lamp',d+k*.158,u,f+2.582,.397,.344,.397,0xffedc9)
    b.place(crown,'column',d+k*.158,u,f+2.582,.397,.344,.397,0x327051)
    for(let j=0;j<=9;j++){
      const start=u+t*(.113+j*.193)
      b.pole('column',d,start,f+1.159,j===9?.041:.015,2.336,black)
      if(j<8){
        const y=j%2?.471:1.102
        for(const s of [-1,1])b.rod('column',b.coord(d,start,f+1.144),b.coord(d,start+t*.386,f+1.144+s*y),.013,black)
      }
    }
    for(const y of [.063,2.308])b.box('column',d,u+t*.936,f+y,1.881,.057,.051,black)
  }
}
