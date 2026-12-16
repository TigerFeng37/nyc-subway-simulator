// Present-day IND wall. The burgundy piers and two rows of square
// accents replace the original broad horizontal colour band.
import type {Wall} from './atlas-wall.ts'
import type {Batch} from './geometry.ts'
import {HALF,random} from './geometry.ts'
import {mosaic,serif} from './bmt-ceramic.ts'

export function heraldWall(w:Wall){
  const {ctx:{b,deck,f,y},a,z,box,line}=w
  const tile=.1524,repeat=3*tile
  const mark=mosaic(b,'herald-34',288,302,(p,w,h)=>{
    p.fillStyle='#fcf4e4';p.fillRect(0,0,w,h)
    serif(p,'34',w/2,h*.562,244,w-18,'#9d302e')
  },140)
  line(.195,2*tile,0x5c4034,.02)
  line(y-f-.201,y-f-.079,0x393734,.021)
  const top=17*tile
  for(let i=Math.ceil((a-deck.d)/repeat);deck.d+i*repeat<z;i++){
    const d=deck.d+i*repeat
    if(d<a+.092||d>z-.092)continue
    if(i%10){
      for(const h of [top,top-3*tile])box('paint',d,h,.145,.145,.013,0xb52822,.021)
    }else{
      const h=Math.min(y-f-.187,3.022)
      box('column',d,h/2,.658,h,.089,0x4f2824)
      box('paint',d,h-.811,.565,1.589,.068,0x7d2923,.109)
      for(const k of [-1,1])box('steel',d+.326*k,h/2,.035,h,.044,0x513e38,.133)
      box('steel',d,h-1.603,.601,.049,.045,0x573029,.132)
      w.face(mark,d,h-.406,.457,.474,.157)
    }
  }
}

// Gold, copper and dark glazed vertical tiles. Individual variation
// and the lighter central rows are drawn directly on the game surface.
export function heraldCopper(b:Batch,y:number){
  const key=mosaic(b,'herald-copper',896,704,(p,w,h)=>{
    const rng=random(1991)
    p.fillStyle='#392318';p.fillRect(0,0,w,h)
    for(let j=0;j<16;j++)for(let i=0;i<32;i++){
      const x=i*28,v=j*44
      const t=Math.pow(Math.sin(Math.PI*(j+.4)/16),1.18),scale=.84+.27*rng()
      const r=Math.floor((51+188*t)*scale),g=Math.floor((31+133*t)*scale)
      const gradient=p.createLinearGradient(x,v,x+27,v+43)
      gradient.addColorStop(0,'rgb('+r+','+g+','+Math.floor(23+t*55)+')')
      gradient.addColorStop(1,'rgb('+Math.floor(r*.76)+','+Math.floor(g*.7)+',41)')
      p.fillStyle=gradient;p.fillRect(x+1,v+1,26.7,42.9)
      p.fillStyle='#fff4b580';p.fillRect(x+2,v+2,24,1.5);p.fillRect(x+2,v+2,1.2,37)
    }
  },1300)
  const start=55.61,span=50.29/8
  for(let i=0;i<8;i++){
    const d=start+(i+.5)*span
    b.box('steel',d,14.785,y/2,.101,y,span,0x604535)
    b.face(key,d,14.725,y/2,span+.001,y,-HALF)
    b.box('column',d,14.497,y-.103,.596,.194,span,0x665a43)
    b.box('lamp',d,14.499,y-.213,.149,.041,span-.026,0xffebc2)
    b.box('base',d,14.719,.086,.144,.172,span,0x312e28)
  }
}
