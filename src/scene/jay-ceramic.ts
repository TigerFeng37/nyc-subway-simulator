// Original drawings for Jay Street. All of the illustration is made on
// the local sign sheet. No reference photography is loaded by the game.
import {random,type Batch} from './geometry.ts'
import {plate} from './union-signs.ts'
import {label} from './nyc-sign-graphics.ts'
import {box,run} from './hub-room.ts'
import type {Axis,Layout} from './hub-plan.ts'

type Pen=CanvasRenderingContext2D
const black='#242536',cream='#efe8da'

// A field of little square tesserae. Accents are sparse on the surviving
// BMT arrows and much finer on the animals in the glazed gallery.
function tesserae(p:Pen,w:number,h:number,step:number,seed:number){
  const rand=random(seed)
  p.lineWidth=step*.13
  p.strokeStyle='#3e2f296b'
  p.beginPath()
  for(let y=0;y<h;y+=step){
    const v=y+step*(rand()-.5)*.31
    p.moveTo(0,v);p.lineTo(w,v)
    for(let x=step*(rand()-.5);x<w;x+=step){
      const u=x+step*(rand()-.5)*.28
      p.moveTo(u,v);p.lineTo(u,v+step)
      if(rand()<.62)continue
      p.fillStyle=rand()<.5?'#fff8d92e':'#271f4a23'
      p.fillRect(u,v,step,step)
    }
  }
  p.stroke()
}

function letters(p:Pen,value:string,x:number,y:number,cap:number,span:number){
  p.fillStyle='#f6ebd2'
  p.textAlign='center';p.textBaseline='middle'
  p.font='bold '+cap+'px Georgia, serif'
  p.fillText(value,x,y,span)
}

// The fletched arrows switch handedness on the other side of the same
// passage. Lawrence Street is at its compass-west end.
export function directions(b:Batch,s:number){
  return plate(b,'jay-original-'+s,832,344,(p,w,h)=>{
    const rand=random(5879)
    p.fillStyle='#9a8858';p.fillRect(0,0,w,h)
    p.fillStyle='#25244c';p.fillRect(24,24,w-48,h-48)
    for(let i=0;i<570;i++){
      p.fillStyle=['#80513f','#a98444','#496151','#463466'][i%4]
      p.fillRect(25+Math.floor(rand()*77)*10,25+Math.floor(rand()*29)*10,10,10)
    }
    for(const k of [-1,1]){
      const y=k<0?85:236
      letters(p,k<0?'TO LAWRENCE ST.':'TO BRIDGE ST.',w/2,y,73,w-105)
      p.save();p.translate(w/2,y+48);p.scale(-k*s,1)
      p.fill(new Path2D('M-194 -9L-156 -4H139L139 -12L197 0L139 12V5H-156L-194 10L-183 0Z'))
      p.restore()
    }
    tesserae(p,w,h,10,978)
  })
}

export function restored(b:Batch){
  return plate(b,'jay-willoughby',784,208,(p,w,h)=>{
    p.fillStyle='#202643';p.fillRect(0,0,w,h)
    letters(p,'WILLOUGHBY AND',w/2,61,77,w-65)
    letters(p,'FULTON STS.',w/2,147,78,w-52)
    tesserae(p,w,h,10,37)
  })
}

function shape(p:Pen,fill:string,path:string,outline=0){
  const form=new Path2D(path)
  p.fillStyle=fill;p.fill(form)
  if(outline){p.strokeStyle=black;p.lineWidth=outline;p.stroke(form)}
}

function bird(p:Pen,green:boolean){
  const back=green?'#296c45':'#34445f',breast=green?'#c9d691':'#b68160'
  shape(p,green?'#358683':'#815737','M-43 9L-175 57L-136 71L-108 63L-158 94L-38 51Z',4)
  shape(p,breast,'M-123 43Q-76 10 -46 -7Q-9 -28 26 -23Q45 -95 99 -74Q131 -62 112 -8C91 66 54 78 7 75Q-58 72 -123 43Z',5)
  shape(p,back,'M17 -15C33 -40 49 -88 88 -77Q117 -76 119 -41L91 -33Q60 -39 46 9L-52 45L-115 35Z')
  shape(p,'#eaa048','M113 -55Q141 -51 157 -26L112 -29Z',4)
  shape(p,black,'M72 -49A13 13 0 1 1 98 -49A13 13 0 1 1 72 -49')
  shape(p,cream,'M78 -53A4 4 0 1 1 86 -53A4 4 0 1 1 78 -53')
  shape(p,back,'M46 12Q1 -48 -55 -48L-153 -18L-78 1L-123 11L-62 32Q-7 56 46 12Z',4)
  for(let i=0;i<5;i++){
    p.save();p.translate(-116+14*i,-21+12*i);p.rotate((1.9-i)*.14)
    shape(p,[cream,'#e8a35c','#345791','#83bbb6','#cf4e35'][i],'M0 0L96 -7L109 -2L83 3Z')
    p.restore()
  }
  for(let i=0;i<10;i++){
    const x=23+(i%5)*11,y=36+Math.floor(i/5)*13-(i%5)*4
    p.fillStyle=cream;p.fillRect(x,y,5,5)
  }
}

function fish(p:Pen,fins:boolean){
  const red='#c04e32'
  shape(p,'#294887','M-87 0L-172 -76L-151 -6L-172 60L-75 24Z',4)
  for(let i=0;i<11;i++){
    p.save();p.translate(-86+i*15,-20);p.rotate((i-4)*.116)
    p.scale(1,fins?1:.61)
    shape(p,i%2===0?red:'#3e6a95','M-9 5L-7 -29L-4 -93L8 -46L9 6Z',2)
    shape(p,cream,'M-8 -45L6 -59L5 -47L-8 -35Z')
    p.restore()
  }
  shape(p,cream,'M-106 0Q-55 -54 19 -55Q106 -54 146 4Q95 62 17 59Q-57 54 -106 0Z',5)
  shape(p,red,'M-70 -23Q-24 -57 1 -52Q17 -31 -17 -13L-4 28L-42 14ZM25 -51L83 -39L59 -12L37 -15L17 6L9 -19Z')
  shape(p,'#2d3967','M-94 3L-39 -7L-29 35ZM7 53L-3 5L41 17L24 31L58 51Z')
  shape(p,'#977341','M77 40Q49 11 74 -25Q61 11 90 33Z')
  shape(p,black,'M91 -15A11 11 0 1 1 113 -15A11 11 0 1 1 91 -15')
  shape(p,cream,'M96 -18A3 3 0 1 1 102 -18A3 3 0 1 1 96 -18')
  shape(p,red,'M143 4L118 2L132 12Z')
  for(let i=0;i<6;i++)p.fillRect(-46+i*17,23+i%2*7,7,6)
}

function beetle(p:Pen){
  shape(p,black,'M-19 -69L-43 -103L-15 -83L0 -70L15 -83L43 -103L19 -69Q36 -41 26 -26Q62 50 0 75Q-62 50 -26 -26Q-36 -41 -19 -69')
  for(const k of [-1,1]){
    p.save();p.scale(k,1)
    for(let j=0;j<3;j++){
      p.save();p.translate(23,-28+j*27);p.rotate((j-1)*.59)
      shape(p,black,'M-4 0L39 -18L63 17L81 24L61 22L36 -11L0 4Z')
      p.restore()
    }
    shape(p,'#1c675b','M3 -25Q37 -26 29 30L3 60Z')
    shape(p,cream,'M7 -14L25 -9L18 0L8 -3ZM13 18L31 14L25 27L8 26Z')
    p.restore()
  }
}

function wildlife(b:Batch){
  return plate(b,'jay-wildlife',2048,512,(p,w,h)=>{
    p.fillStyle='#d9d3bc';p.fillRect(0,0,w,h)
    for(let i=0;i<64;i++)for(let j=0;j<16;j++){
      p.fillStyle=(i+2*j)%9===0?'#eee9de':'#faf8ee'
      p.fillRect(i*32+1,j*32+1,30,30)
    }
    for(let i=0;i<4;i++)for(const s of [-1,1]){
      p.save();p.translate(252+512*i,h/2+s*117)
      p.scale(i<2?1:-1,-s);p.rotate(i%2?.097:-.08)
      if(i%2)fish(p,i===1)
      else bird(p,i===2)
      p.restore()
      p.save();p.translate(449+512*i,h/2+s*112)
      p.scale(.78,-.82*s);beetle(p);p.restore()
    }
    tesserae(p,w,h,6,2717)
  })
}

// The changing poster case between the two restroom doors. Use the
// gallery's own wildlife drawings for the small animal studies.
export function studies(b:Batch){
  return plate(b,'jay-animals',864,512,(p,w,h)=>{
    p.fillStyle='#f1f0ec';p.fillRect(0,0,w,h)
    for(let i=0;i<9;i++){
      p.save();p.translate(96+159*(i%3),96+159*Math.floor(i/3))
      p.fillStyle=['#eaca5a','#93ac9b','#f6ddd1','#91bfc0','#ec9d78','#dbcbbd'][i%6]
      p.fillRect(-76,-76,152,152)
      p.scale(i%2?.407:-.407,.444)
      p.rotate((i-4)*.129)
      if([2,4,6].includes(i))bird(p,i%3===0)
      else if([0,3,8].includes(i))fish(p,i===3)
      else{p.scale(1.26,1.26);beetle(p)}
      p.restore()
    }
    label(p,'City Critters',529,78,43,293,'#22222a')
    label(p,'Mixed Media',530,127,24,280,'#303236')
    for(let i=0;i<6;i++){
      p.fillStyle='#424345';p.fillRect(531,187+i*17,i===5?142:259+i%2*12,5)
    }
    label(p,'YAI',530,456,32,80,'#80643e')
    p.fillStyle='#273576';p.beginPath();p.arc(789,449,33,0,Math.PI*2);p.fill()
    label(p,'MTA',789,449,24,57,'#ffffff','center')
  })
}

// The south gallery wall sweeps in and out. Parameterize along its
// 103-foot arc so the hand-set tile courses retain their aspect ratio.
export function mosaicWall(state:Layout,b:Batch,axis:Axis,y:number,east:number){
  const key=wildlife(b),length=103*.3048
  const pieces=64,step=length/pieces
  const p=[{x:7.45,d:-82.85}]
  for(let i=0;i<pieces;i++){
    const a=Math.sin((i+.5)*Math.PI/16)*(i<32?.47:.189),q=p[i]
    p.push({x:q.x+step*Math.sin(a),d:q.d+step*Math.cos(a)})
  }
  run(state,b,axis,()=>{
    for(let j=0;j<4;j++){
      b.ribbon(key,0xffffff,16,(t,k)=>{
        const {d,x}=p[16*j+Math.round(16*t)]
        return [b.coord(d,x,k?2.41:.219),t,k]
      })
    }
    for(const [key,lo,hi,color] of [['base',0,.22,0x484443],['base',2.41,y,0xf8f0de]] as const){
      b.ribbon(key,color,pieces,(t,k)=>{
        const {d,x}=p[Math.round(t*pieces)]
        return [b.coord(d,x,k?hi:lo),t*length,k*(hi-lo)]
      })
    }
    for(let j=0;j<pieces;j++){
      const a=p[j],z=p[j+1]
      state.blocks.push(box(axis,a.d,z.d,Math.min(a.x,z.x)-.012,east))
    }
    for(const {d,x} of [p[0],p[pieces]])
      b.box('cement',d,(east+x)/2,y/2,east-x,y,.09,0xf5ede0)
  })
}
