// Original work for the decorative fields. Match the support, format and
// scale of public art without photographing or tracing the artists' work.
import {HALF,random,type Batch} from './geometry.ts'
import {plate} from './union-signs.ts'
import {tilecourse} from './times-platform.ts'
import {mosaic,diamond} from './bmt-ceramic.ts'
import {avenue,street,upper,lower,broadway,type Layout} from './times-plan.ts'

const ink='#1d304a',gold='#ffd02a',blue='#2e6494',red='#bd4838',white='#fff6de'
type Pen=CanvasRenderingContext2D
function circle(p:Pen,x:number,y:number,r:number,c:string){
  p.fillStyle=c;p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill()
}

// Long enamel panels on the deep lintel in the tall transfer hall.
// A clock, skyline and moving ribbons of light over a dark street grid.
function enamel(b:Batch){
  return plate(b,'times-enamel-42',3072,348,(p,w,h)=>{
    const rng=random(881)
    p.fillStyle=white;p.fillRect(0,0,w,h)
    for(const s of [-1,1]){
      p.save();p.translate(w/2,0);p.scale(s,1)
      for(let x=16;x<w/2;){
        const col=[blue,ink,'#6e8ea8','#71838c'][Math.floor(4*rng())]
        const width=Math.round((43+87*rng())/11)*11
        const high=Math.round((95+rng()*152)/15)*15
        const top=h-high-26
        p.fillStyle=ink;p.fillRect(x-4,top-4,width+8,high+8)
        p.fillStyle=col;p.fillRect(x,top,width,high)
        for(let a=x+6;a<x+width-9;a+=12)for(let t=top+6;t<h-35;t+=15){
          p.fillStyle=rng()>.82?gold:rng()>.63?white:blue
          p.fillRect(a,t,8,7)
        }
        x+=width+12
      }
      for(let i=0;i<4;i++){
        p.strokeStyle=ink;p.lineWidth=43;p.lineCap='round'
        p.beginPath();p.moveTo(189,166+i*37)
        p.bezierCurveTo(453,164+i*37,680,-55+i*37,870,62+i*37)
        p.bezierCurveTo(1168,271+i*37,1276,38+i*37,1592,35+i*37)
        p.stroke()
        p.strokeStyle=[gold,red,white,gold][i];p.lineWidth=29;p.stroke()
      }
      for(const t of [422,821,1254]){
        circle(p,t,h-47,36,ink);circle(p,t,h-47,26,white);circle(p,t,h-47,14,red)
      }
      p.restore()
    }
    const x=w/2,y=h/2
    circle(p,x,y,165,ink);circle(p,x,y,154,gold);circle(p,x,y,139,ink)
    for(let i=0;i<60;i++){
      const a=i*Math.PI/30
      circle(p,x+125*Math.cos(a),y+125*Math.sin(a),i%5?1.8:5.3,white)
    }
    p.textAlign='center';p.textBaseline='middle';p.font='bold 152px "Helvetica Neue",Arial'
    p.fillStyle=gold;p.fillText('42',x,y+4)
    p.fillStyle=ink
    for(const t of [0,h-10])p.fillRect(0,t,w,10)
  })
}

export function glassBlocks(b:Batch){
  return plate(b,'times-glass-blocks',960,480,(p,w,h)=>{
    const rng=random(142)
    p.fillStyle='#777573';p.fillRect(0,0,w,h)
    for(let x=0;x<w;x+=96)for(let y=0;y<h;y+=96){
      const g=p.createRadialGradient(x+54,y+40,4,x+52,y+53,67)
      const warmth=rng()
      g.addColorStop(0,warmth<.5?'#eef2df':'#e6ead8')
      g.addColorStop(.56,warmth<.35?'#aac5c1':'#b7cebd')
      g.addColorStop(.72,'#dde4d9');g.addColorStop(.88,'#68878a');g.addColorStop(1,'#415357')
      p.fillStyle=g;p.fillRect(x+2,y+2,92,92)
      p.strokeStyle='#ecfaff91';p.lineWidth=4;p.strokeRect(x+6,y+6,82,82)
      p.strokeStyle='#fff8e080';p.lineWidth=2
      for(let j=1;j<=5;j++){
        p.beginPath();p.ellipse(x+46,y+45,6+j*5,8+j*5,rng()*2,1.4,2.5);p.stroke()
      }
    }
  })
}

function relief(b:Batch){
  return plate(b,'times-relief-panels',1024,240,(p,w,h)=>{
    const rng=random(99122)
    p.fillStyle='#a3bcb4';p.fillRect(0,0,w,h)
    p.strokeStyle='#6d7e77';p.lineWidth=4
    for(let x=0;x<w;x+=48)for(let y=0;y<h;y+=48)p.strokeRect(x,y,48,48)
    for(let i=0;i<3;i++){
      const x=120+384*i,c=[red,ink,'#2f8268'][i]
      circle(p,x,120,90,ink);circle(p,x,120,84,gold);circle(p,x,120,77,c)
      if(i===0){
        p.fillStyle=white;p.fillRect(x-39,107,78,39)
        p.fillRect(x-13,70,10,51);p.fillRect(x+19,89,11,44)
        for(const k of [-1,1])circle(p,x+26*k,146,11,ink)
        for(let j=-3;j<3;j++)circle(p,x+j*19,100-rng()*31,4,white)
      }else if(i===1){
        for(const k of [-1,1]){
          p.fillStyle=gold;p.fillRect(x+33*k-5,79,10,72)
          circle(p,x+33*k-14,153,19,white)
        }
        p.fillStyle=white;p.fillRect(x-37,75,75,16)
      }else{
        for(let j=0;j<5;j++){
          p.save();p.translate(x,120);p.rotate(j*2*Math.PI/5)
          diamond(p,0,-28,19,36,white);p.restore()
        }
        circle(p,x,120,16,gold)
      }
    }
  })
}

// A separate large-scale tessera treatment on the 41st Street side.
// Commuters, upright bass and brass under an abstract skyline.
function streetScene(b:Batch,sequence=0){
  return mosaic(b,'orchestra-'+sequence,1620,360,(p,w,h)=>{
    const rng=random(8531+sequence*59)
    p.fillStyle='#c2cbba';p.fillRect(0,0,w,h)
    for(let x=0;x<w;x+=90){
      const y=15+rng()*117
      p.fillStyle=[blue,'#547495','#879463','#628274'][Math.floor(rng()*4)]
      p.fillRect(x,y,86,263-y)
      for(let i=0;i<4;i++)for(let j=0;j<6;j++){
        p.fillStyle=rng()>.6?gold:white;p.fillRect(x+6+i*19,y+7+j*22,9,13)
      }
    }
    p.fillStyle=ink;p.fillRect(0,265,w,h-265)
    for(let i=0;i<11;i++){
      const x=37+i*147
      const head=78+Math.sin((i+sequence)*2.1)*28
      const coat=[gold,red,'#387865',blue,white][(i+sequence)%5]
      const skin=['#bd7b50','#faaf6e','#704f40'][i%3]
      p.strokeStyle=i%2?creamTone:blue;p.lineWidth=29;p.lineCap='round'
      for(const side of [-1,1]){
        p.beginPath();p.moveTo(x+side*21,234);p.lineTo(x+side*(16+19*rng()),319);p.stroke()
      }
      p.fillStyle=coat;p.beginPath();p.moveTo(x-41,head+52);p.lineTo(x+25,head+26)
      p.lineTo(x+49,250);p.lineTo(x-58,248);p.closePath();p.fill()
      circle(p,x,head,32,ink);circle(p,x+12,head+17,24,skin)
      p.strokeStyle=coat;p.lineWidth=23
      p.beginPath();p.moveTo(x+4,head+49);p.lineTo(x+47,head+85);p.lineTo(x+79,head+57);p.stroke()
      circle(p,x+82,head+56,12,skin)
      if((i+sequence)%3===0){
        p.fillStyle='#a75e38'
        for(const [y,r] of [[240,43],[180,32]])circle(p,x+81,y,r,'#c6793f')
        p.fillRect(x+75,57,11,197);circle(p,x+79,55,12,ink)
      }
      if((i+sequence)%3===1){
        p.fillStyle=gold;p.fillRect(x+24,head+28,96,10)
        p.beginPath();p.moveTo(x+95,head+32);p.lineTo(x+133,head+2);p.lineTo(x+133,head+66);p.fill()
      }
    }
  },7,'times-')
}
const creamTone='#ddab6b'

export function upperInlays(state:Layout,b:Batch){
  const axis=avenue(upper)
  b.onRail(d=>state.frame(axis,d),()=>{
    const d=69.079,x=18.473,y=3.367,w=16.174
    b.box('column',d,x,y,.321,1.891,w+.083,0x545452)
    b.box('tile',d,x,4.549,.297,.541,w+.086,0xede6d6)
    b.box('steel',d,x,4.304,.433,.053,w+.086,0xaca384)
    for(const s of [-1,1]){
      b.face(enamel(b),d,x+s*.168,y,w,1.832,s*HALF)
      for(let j=-4;j<=4;j++)
        b.box('steel',d+1.796*j,x+s*.174,y,.019,1.842,.009,0x888576)
      for(const k of [-1,1])
        b.box('steel',d,x+s*.128,y+k*.927,.146,.038,w+.141,0xa9a798)
    }
    for(const k of [-1,1]){
      const v=d+k*(w/2+.077)
      b.box('column',v,x,2.4075,.348,4.815,.336,0xe4dcc7)
      b.box('granite',v,x,.152,.49,.304,.547,0x948e88)
      state.blocks.push({axis,a:v-.224,z:v+.224,l:x-.217,r:x+.217})
    }
    for(const [start,x,k] of [[12.88,-16.46,1],[17.94,16.46,-1],[36.1,-16.46,1]]){
      for(let i=0;i<6;i++){
        const pos=start+2.047*i
        b.face(glassBlocks(b),pos,x+k*.047,1.915,2.051,1.017,k*HALF)
        b.face(glassBlocks(b),pos,x+k*.047,.895,2.051,1.027,k*HALF)
        if(i%2){
          b.face(relief(b),pos,x+k*.058,1.352,2.057,.501,k*HALF)
          b.box('steel',pos,x+k*.067,.316,.063,.092,2.069,0x777971)
        }
      }
    }
  })
  const streetAxis=street(upper)
  b.onRail(u=>state.frame(streetAxis,u),()=>{
    for(const [u,k] of [[-38.1,-1],[32.65,1]])
      b.face(streetScene(b),u,7.15*k-k*.095,1.366,8.437,1.868,-k*HALF)
  })
}

export function lowerInlays(state:Layout,b:Batch){
  const axis=street(lower)
  b.onRail(u=>state.frame(axis,u),()=>{
    const key=tilecourse(b,true)
    for(const k of [-1,1]){
      for(let i=0;i<46;i++){
        const u=-82.65+(i+.5)*1.524
        b.face(key,u,k*6.776,2.367,1.527,.337,-k*HALF)
      }
    }
    for(const [u,k] of [[-24.18,1],[-38.93,-1],[-58.59,1],[-70.314,-1]]){
      b.face(k>0?streetScene(b,1):relief(b),u,k*6.704,1.256,8.196,1.812,-k*HALF)
      for(const s of [-1,1])b.box('steel',u,k*6.711,1.266+s*.929,.071,.041,8.293,0x94a091)
    }
  })
}

export function broadwayInlays(state:Layout,b:Batch){
  const axis=broadway(upper)
  b.onRail(d=>state.frame(axis,d),()=>{
    const x=14.605,d=65.135
    b.face(streetScene(b),d,x,1.452,10.151,2.253,-HALF)
    b.box('column',d,x+.024,1.452,.031,2.364,10.251,0x5a544d)
    for(const k of [-1,1])b.box('steel',d,x,1.452+k*1.153,.084,.044,10.276,0xa39b8e)
  })
}
