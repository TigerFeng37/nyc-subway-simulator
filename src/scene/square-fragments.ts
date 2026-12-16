// Framing Union Square. Original ceramic patterns and open housings
// drawn from the architectural subjects in Mary Miss's installation.
import {type Batch,HALF} from './geometry.ts'
import {mosaic,diamond,frame,serif} from './bmt-ceramic.ts'
import {line,type XY} from './hub-room.ts'
import {high,type Plan} from './square-plan.ts'

const red=0xc12924,iron=0x2d3130,silver=0xa6a699
const blue='#536c8a',sand='#c69971',cream='#f3e9d2',green='#264f46'

function plaque(b:Batch){
  return mosaic(b,'602-black-14',240,288,(p,w,h)=>{
    frame(p,w,h,[[0,cream],[8,green]])
    serif(p,'14',120,146,184,184,'#fff7df')
  },15)
}
function band(b:Batch){
  return mosaic(b,'602-salvaged',1088,128,(p,w,h)=>{
    frame(p,w,h,[[0,'#293e51'],[6,blue],[24,cream],[31,sand]])
    for(const x of [64,1024]){
      p.fillStyle=blue;p.fillRect(x-66,6,132,h-12)
      for(const [r,c] of [[46,'#98a4b7'],[41,'#d7d2c7'],[32,'#60748e'],[23,'#9b8c72']] as const){
        p.fillStyle=c;p.beginPath();p.arc(x,h/2,r,0,6.29);p.fill()
      }
    }
  },7)
}
function cornice(b:Batch){
  return mosaic(b,'602-cruciform',1088,144,(p,w,h)=>{
    p.fillStyle='#f5f3ea';p.fillRect(0,0,w,h)
    for(let i=0;i<8;i++)for(const [n,c] of [[3,'#a4a49e'],[-3,'#fff'],[0,'#f5f4ee']] as const){
      const x=136*(i+.5)
      p.fillStyle=c;p.fillRect(x-48+n,55+n,96,33);p.fillRect(x-16+n,23+n,32,97)
    }
  },51)
}
function reveal(b:Batch,d:number,x:number,k:number,y:number,w:number,h:number){
  for(const s of [-1,1]){
    b.box('paint',d+s*w/2,x+k*.089,y,.128,h+.055,.067,red)
    b.box('paint',d,x+k*.089,y+s*h/2,.128,.065,w,red)
    b.box('steel',d,x+k*.034,y+s*(h/2-.051),.057,.049,w-.054,silver)
  }
}

export function formerExit(b:Batch,d:number,x:number,k:number,f:number){
  const key=mosaic(b,'602-early-exit',784,192,(p,w,h)=>{
    frame(p,w,h,[[0,'#88928d'],[9,'#26354c'],[17,'#5f785d'],[25,'#22375a']])
    serif(p,'E X I T  T O  S T R E E T',368,77,48,621,cream)
    p.fillStyle=cream;p.fillRect(184,129,362,7);p.fillRect(180,123,65,19)
    diamond(p,540,132,36,11,cream);diamond(p,722,76,26,28,'#cea951')
  },7)
  b.box('tile',d,x+k*.049,f+2.067,.064,.533,2.394,0xcac3b2)
  b.face(key,d,x+k*.101,f+2.067,2.28,.543,k*HALF)
  reveal(b,d,x,k,f+1.793,2.516,1.273)
}

export function passageFrames(state:Plan,b:Batch,from:XY,to:XY,k:number){
  line(state,b,from,to,high,len=>{
    const tile=plaque(b),frieze=cornice(b),n=Math.ceil(len/1.838),w=len/n
    for(let i=0;i<n;i++){
      const d=(i+.5)*w
      b.face(frieze,d,k*.036,2.461,w+.012,.265,k*HALF)
      if(i%4===1){
        b.box('tile',d,k*.054,2.41,.044,.366,.328,iron)
        b.face(tile,d,k*.083,2.41,.313,.359,k*HALF)
      }
    }
    if(k>0){
      const ceramic=band(b),start=2.13,end=len-2.18,m=Math.ceil((end-start)/2.42)
      reveal(b,(start+end)/2,0,k,1.468,end-start,.421)
      for(let i=0;i<m;i++){
        const d=start+(i+.5)*(end-start)/m
        b.face(ceramic,d,.069,1.468,(end-start)/m+.007,.346,HALF)
      }
      return
    }
    // Red slots pick out old timber, clips, conduit and insulators
    // recessed into the white-tile run opposite the horizontal frieze.
    const slots=Math.round(len/2.289)
    for(let i=0;i<slots;i++){
      const d=(i+.5)*len/slots
      if(i%9===3){
        b.box('column',d,-.033,1.131,.102,2.261,1.034,iron)
        b.box('paint',d,-.095,1.084,.043,2.174,.935,0x41617a)
        b.box('steel',d+.331,-.134,1.14,.053,.183,.047,silver)
        continue
      }
      reveal(b,d,0,-1,1.313,.285,1.845)
      b.box('column',d,-.013,1.313,.038,1.801,.277,iron)
      for(const s of [-1,1])b.pole('steel',d+s*.055,-.064,1.293,.016,1.702,i%3?0x988065:0x635f5b)
      for(let j=0;j<=3;j++){
        const h=.582+.47*j
        b.box('steel',d,-.087,h,.056,.046,.204,silver)
        b.rivet(d,-.124,h,0xae8962,0,.028,.022)
      }
      b.face('glass',d,-.14,1.314,.216,1.768,-HALF,0xc3d4c6)
    }
  })
}
