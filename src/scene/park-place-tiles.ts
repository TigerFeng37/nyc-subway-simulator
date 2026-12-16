import {type Batch,HALF} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {diamond,frame,mosaic,porcelain,serif} from './bmt-ceramic.ts'
import {trackChevrons} from './irt-surfaces.ts'

// The original tile panels fit between bents on five-foot centers.
// Park Place retains the P badge alone. Under William Street the F
// sits directly above a second, rectangular station name tablet.
export function border(b:Batch,fulton:boolean){
  return mosaic(b,fulton?'229-scroll':'park-border',1080,252,(p,w,h)=>{
    const sky=fulton?'#738884':'#62695e'
    const brown=fulton?'#c19856':'#966e35'
    const ochre=fulton?'#dcb979':'#b99a5c'
    const navy=fulton?'#465a76':'#263e55'
    frame(p,w,h,[[0,'#433d34'],[7,sky],[14,ochre],[22,sky]])
    p.fillStyle=navy;p.fillRect(0,33,w,39)
    for(let i=0;i<4;i++){
      const x=270*i
      p.save();p.translate(x+8,89)
      frame(p,254,126,[[0,brown],[6,sky],[13,ochre],[19,'#827044'],[25,ochre]])
      p.restore()
      for(const j of [0,.5]){
        const u=x+270*j
        diamond(p,u,52,32,34,sky)
        diamond(p,u,52,26,27,brown)
        diamond(p,u,52,21,23,ochre)
        for(const m of [-1,0,1]){
          p.lineWidth=3.8;p.strokeStyle='#70522b'
          p.beginPath();p.moveTo(u-9+6*m,62+6*m);p.lineTo(u+9+6*m,42+6*m);p.stroke()
        }
      }
      if(fulton){
        for(const k of [-1,1]){
          const u=x+135+k*95
          diamond(p,u,154,47,65,sky)
          diamond(p,u,154,36,53,'#cbc69d')
          diamond(p,u,154,22,34,navy)
          diamond(p,u,154,13,16,'#b8cda4')
        }
      }
    }
  },10,fulton?'fulton-':'irt-')
}

function badge(b:Batch,fulton:boolean){
  const initial=fulton?'F':'P'
  return mosaic(b,fulton?'229-F':'park-P',320,320,(p,w,h)=>{
    frame(p,w,h,[[0,'#575d52'],[11,'#b8a675'],[18,fulton?'#373d59':'#222e3b']])
    serif(p,initial,w/2,h*.563,266,227,'#fff7db')
  },10,fulton?'fulton-':'irt-')
}

export function parkWall(ctx:BayContext,x:number,s:number,a:number,z:number,tablet?:string){
  const {b,f,y}=ctx,full=!!tablet
  const edge=x+.008*s
  b.sweep('liner',a,z,[[x,-.482],[x,y+.02]],0x45403c,2)
  b.sweep(porcelain(b),a,z,[[edge,f-.048,.64],[edge,f+.16,.92],
    [edge,f+1.688,1.1],[edge,f+1.809,.87]],0xf6f3e8,1.8288)
  trackChevrons(ctx,a,z,x,s)
  for(const h of [.192,1.746,2.199])b.box('paint',(a+z)/2,x+s*.017,f+h,.031,.074,z-a,0xc4ae7b)
  for(const h of [2.392,2.478,3.107])b.pipe('column',a,z,x+s*.089,f+h,.035,0x211f20)
  const trim=border(b,full),letter=badge(b,full)
  const pitch=1.524,count=Math.ceil((z-a)/pitch)
  const offset=(a+z-count*pitch)/2
  for(let i=0;i<count;i++){
    const u=offset+i*pitch,d=u+.762
    const start=Math.max(u,a),end=Math.min(u+pitch,z)
    if(end-start<.019)continue
    b.face(trim,(start+end)/2,x+s*.035,f+1.971,end-start+.002,.382,s*HALF)
    const marked=full?i%3===0:i%2===0
    if(marked&&d>a+.611&&d<z-.611){
      b.face(letter,d,x+s*.041,f+1.969,.359,.358,s*HALF)
      if(tablet)b.face(tablet,d,x+s*.045,f+1.204,1.174,.415,s*HALF)
    }
    if(u<a)continue
    b.box('column',u,x+s*.054,(y-.419)/2,.104,y+.419,.148,0x282729)
    if(!full){
      b.box('steel',u,x+s*.112,f+.858,.025,1.858,.177,0xa7a49f)
      for(const h of [.013,1.731])b.rivet(u,x+s*.124,f+h,0x58554f,s>0?0:Math.PI,.008,.008)
    }
    if(i%3===0){
      b.rod('column',b.coord(u,x+s*.093,f+2.181),b.coord(u,x+s*.722,y-.337),.064,0x262526,.133)
      b.box('column',u,x+s*.106,f+2.217,.109,.132,.176,0x343030)
    }
  }
}
