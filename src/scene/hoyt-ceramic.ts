// Surviving IND captions and the two very different walls of the public
// passage to Bond Street. Draw the graphics locally on the sign atlas.
import {plate} from './union-signs.ts'
import {arrow,bullets,enamel,label,red,type Ctx} from './nyc-sign-graphics.ts'
import {HALF,random,type Batch} from './geometry.ts'
import {porcelain} from './bmt-ceramic.ts'

const navy='#0b1549',gold='#f2d355',ivory='#f6f0e2'

export function caption(b:Batch,small=false){
  return plate(b,small?'hoyt-early-post':'hoyt-caption',384,small?241:96,(p,w,h)=>{
    p.fillStyle='#171820';p.fillRect(0,0,w,h)
    if(small)label(p,'Hoyt',w/2,h/2,125,w-35,ivory,'center')
    else for(let i=0;i<4;i++){
      p.fillStyle='#83796c';p.fillRect(i*96,0,2,h)
      label(p,'HOYT'[i],i*96+48,h/2+1,84,86,ivory,'center')
    }
  })
}

export function formerExit(b:Batch){
  return plate(b,'hoyt-crossover',960,216,(p,w,h)=>{
    enamel(p,w,h)
    arrow(p,94,118,77)
    label(p,'Crossover',190,76,91,435)
    label(p,'to all trains',190,162,91,435)
    p.fillStyle=red;p.fillRect(644,26,316,190)
    label(p,'Exit',661,122,164,281)
  })
}

export function downBoard(b:Batch,westbound:boolean,fultonLeft:boolean){
  const key='hoyt-stair-'+(westbound?'west':'east')+(fultonLeft?'-left':'-right')
  return plate(b,key,1224,174,(p,w,h)=>{
    enamel(p,w,h)
    for(const side of [-1,1]){
      const first=fultonLeft===(side===-1)
      const title=first?westbound?'Manhattan':'Euclid Av & Queens':westbound?'Church Av':'Court Sq'
      const x=side<0?167:w-167
      arrow(p,side<0?83:w-83,97,65,side*1.5)
      label(p,title,x,63,71,422,'#fff',side<0?'left':'right')
      bullets(p,first?'AC':'G',x-side*(first?67:31),132,30)
    }
  })
}

export function upBoard(b:Batch,westbound:boolean){
  return plate(b,'hoyt-platform-exit-'+(westbound?'west':'east'),1224,197,(p,w,h)=>{
    enamel(p,w,h)
    arrow(p,78,110,66)
    p.fillStyle=red;p.fillRect(156,24,277,173)
    label(p,'Exit',165,112,148,259)
    label(p,'Schermerhorn St, Hoyt St & Bond St',459,65,57,w-484)
    bullets(p,'ACG',548,150,27)
    label(p,westbound?'Euclid Av & Queens':'Manhattan & Church Av',659,149,50,w-685)
  })
}

// Painted dashes on the solid portions of the partition between the G
// tracks. The clear breaks between bays remain visible across both roads.
export function hatching(b:Batch){
  return plate(b,'hoyt-striped-panel',1200,70,(p,w,h)=>{
    p.fillStyle='#ad382e';p.fillRect(0,0,w,h)
    p.fillStyle='#efe2c3'
    p.beginPath()
    for(let x=-100;x<w;x+=100){
      p.moveTo(x,0);p.lineTo(x+50,0);p.lineTo(x+104,h);p.lineTo(x+54,h)
    }
    p.fill()
  })
}

function star(p:Ctx,x:number,y:number){
  p.beginPath()
  for(let j=0;j<10;j++){
    const a=j*Math.PI/5,r=j%2?7:15
    p.lineTo(x+r*Math.sin(a),y-r*Math.cos(a))
  }
  p.fill()
}

function loeser(b:Batch){
  return plate(b,'hoyt-loeser',576,848,(p,w,h)=>{
    const x=w/2,y=h/2
    const shade=p.createLinearGradient(0,0,0,h)
    shade.addColorStop(0,'#060a27');shade.addColorStop(.57,navy);shade.addColorStop(1,'#070c34')
    p.fillStyle=shade;p.fillRect(0,0,w,h)
    p.fillStyle=gold
    for(const u of [-.375,-.125,.125,.375])star(p,x+u*w,68)
    for(const v of [129,165,201,420,625,818])p.fillRect(0,v,w,10)
    p.beginPath();p.arc(x,y,92,0,Math.PI*2);p.fill()
    p.fillStyle=navy
    p.beginPath();p.arc(x,y,80,0,Math.PI*2);p.fill()
    p.fillStyle=gold
    p.fill(new Path2D('M247 361H279L268 367V480H329L342 469L338 489H247L255 483V367Z'))
    const gloss=p.createLinearGradient(398,0,422,396)
    gloss.addColorStop(0,'#f2fbff00');gloss.addColorStop(.66,'#eefaff14');gloss.addColorStop(1,'#f5ffff00')
    p.fillStyle=gloss;p.fillRect(0,0,w,h)
  })
}

function skyline(b:Batch){
  return plate(b,'hoyt-loeser-frieze',768,126,(p,w,h)=>{
    p.fillStyle=navy;p.fillRect(0,0,w,h)
    p.fillStyle=gold
    p.fillRect(0,12,w,102);p.fillRect(0,5,w,2);p.fillRect(0,119,w,2)
    p.fillStyle=navy
    for(let x=48;x<w;x+=96){
      for(let i=1;i<=3;i++)p.fillRect(x-i*11,i*34-21,i*22,34)
    }
  })
}

export function loeserWall(b:Batch,a:number,z:number,x:number,y:number){
  const key=loeser(b),frieze=skyline(b)
  const h=y-.653,w=h*.681
  const step=5.1816
  for(let i=0,d=a;d<z-.05;d+=step,i++){
    const len=Math.min(step,z-d),at=d+len/2
    b.face(frieze,at,x-.043,y-.175,len,.35,-HALF)
    if(i%6===4||len<2.7||z-at<3.952)continue
    b.box('steel',at,x-.027,.298+h/2,.036,h+.026,w+.028,0x8b7954)
    b.face(key,at,x-.055,.298+h/2,w,h,-HALF)
  }
  b.sweep(porcelain(b),a,z,[[x-.035,.148],[x-.035,.302]],0x111642,1.829)
}

// The opposite wall has rectangular tiles laid in a rising and falling
// blue band. A burnt-orange field fills the broadest step of the motif.
export function bondWall(b:Batch,a:number,z:number,x:number){
  const key=plate(b,'hoyt-bond',1536,512,p=>{
    const rng=random(25092)
    p.fillStyle='#847966';p.fillRect(0,0,1536,512)
    for(let i=0;i<32;i++){
      const dy=Math.min(10,Math.max(0,11-Math.abs(i-15)))
      for(let j=0;j<12;j++){
        const blue=j>=11-dy&&j<=15-dy
        const c=blue?'#527792':j>15-dy?'#d9945d':'#ede4d1'
        const y=j*512/12
        p.fillStyle=c;p.fillRect(i*48+.77,y+.84,46.49,41.04)
        p.fillStyle='rgba(57,47,35,'+.083*rng()+')'
        p.fillRect(i*48+1,y+1,46,40)
        p.fillStyle='#fff6dd26';p.fillRect(i*48+1,y+1,46,1.4)
      }
    }
  })
  const n=Math.max(1,Math.round((z-a)/9.7536)),span=(z-a)/n
  for(let i=0;i<n;i++)b.face(key,a+(i+.5)*span,x+.036,1.419,span,2.542,HALF)
  for(let j=0;j<3;j++)b.pipe('steel',a,z,x+.079,2.691+j*.081,.032,0x6d6960)
}
