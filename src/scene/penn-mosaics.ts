// Original glass-tile illustrations for Eighth Avenue. Scale and placement
// follow the long curved frieze, gold returns and two smaller passage panels.
import {HALF,PI,random,type Batch} from './geometry.ts'
import {frame,mosaic} from './bmt-ceramic.ts'
import {box,wall} from './hub-room.ts'
import type {Layout,Room} from './hub-plan.ts'

type Pen=CanvasRenderingContext2D
const ink='#222236',ivory='#f3e5c5',wine='#942335',teal='#235758',gold='#edb753'
function shape(p:Pen,path:string,color:string){
  p.fillStyle=color
  p.fill(new Path2D(path))
}
function oval(p:Pen,x:number,y:number,w:number,h:number,color:string){
  p.beginPath();p.ellipse(x,y,w,h,0,0,PI*2);p.fillStyle=color;p.fill()
}
function transform(p:Pen,x:number,y:number,scale:number,angle:number,draw:()=>void){
  p.save();p.translate(x,y);p.scale(scale,scale);p.rotate(angle)
  draw()
  p.restore()
}

// Trapeze and tumbling poses share a leotard, then diverge at the hip.
function flyer(p:Pen,color:string,sash:string,split:boolean){
  shape(p,'M-6 -62 Q-17 -51 -32 -52 L-71 -72 -97 -103 Q-104 -110 -101 -94 L-81 -60 -39 -34 -24 -30 -16 0 -22 27 Q0 38 23 27 L15 -6 30 -34 55 -38 87 -28 115 -39 Q122 -48 112 -46 L87 -39 56 -54 26 -54 9 -60Z',color)
  shape(p,split?
    'M-19 19 Q-59 15 -83 2 L-140 32 -139 53 -129 37 -78 21 Q-39 55 14 39 L76 21 121 -6 132 -23 111 -13 71 6 17 19Z':
    'M-20 20 Q-34 47 -14 77 L44 114 61 133 63 114 4 58 10 41 47 86 125 94 140 109 138 82 60 69 18 19Z',color)
  oval(p,-1,-76,14,20,color)
  oval(p,-9,-88,11,10,color)
  shape(p,'M-18 2 L19 8 22 24 -19 16Z',sash)
  shape(p,'M-17 5 Q-45 -22 -75 -11 Q-47 -7 -22 20Z',sash)
  shape(p,'M-19 -44 L-8 -11 19 -48 11 -53 -6 -29Z',sash)
}

export function act(b:Batch,second:boolean){
  return mosaic(b,second?'trapeze':'juggling',744,381,(p,w,h)=>{
    frame(p,w,h,[[0,'#69594d'],[5,'#d4c1a1'],[10,'#f5f0e4']])
    if(second){
      transform(p,234,185,1.07,.72,()=>flyer(p,'#435977',wine,true))
      transform(p,512,167,1.16,-.38,()=>flyer(p,'#973733',teal,false))
      for(const x of [163,590]){
        p.strokeStyle=ink;p.lineWidth=5
        p.beginPath();p.moveTo(x-41,10);p.lineTo(x-38,94);p.lineTo(x+38,94);p.lineTo(x+41,10);p.stroke()
      }
    }else{
      transform(p,378,213,1.08,.23,()=>{
        shape(p,'M-34 -58 L-58 -34 -102 -76 -149 -103 -118 -67 -71 -6 -27 -22 -15 33 -74 122 -110 134 -56 135 6 63 71 108 118 39 141 27 104 20 65 74 29 25 17 -38 83 -6 155 -49 182 -46 168 -66 88 -35 26 -68 -9 -77Z',teal)
        oval(p,-15,-91,21,26,teal)
        shape(p,'M-46 -110 L16 -120 29 -114 -47 -99Z M-37 -108 L-35 -136 -5 -139 6 -115Z',ink)
        shape(p,'M-18 13 L30 5 32 26 -16 32Z',wine)
      })
      for(let i=0;i<6;i++){
        const x=171+i*81,y=40+17*(i-2.5)**2
        oval(p,x,y,18,18,wine);oval(p,x-5,y-5,7,8,'#ed8460')
      }
    }
  },6,'penn-')
}

function theatre(b:Batch){
  return mosaic(b,'big-top',2048,247,(p,w,h)=>{
    const sky=p.createLinearGradient(0,0,0,h)
    sky.addColorStop(0,'#191f36');sky.addColorStop(.44,'#364354');sky.addColorStop(1,'#794538')
    p.fillStyle=sky;p.fillRect(0,0,w,h)
    const rand=random(938)
    oval(p,1024,285,1075,143,'#a64737')
    oval(p,1024,283,1015,134,'#db924f')
    oval(p,1024,274,943,120,'#716259')
    for(let j=0;j<580;j++){
      const x=rand()*w,y=84+rand()*99
      oval(p,x,y,3+rand()*4,4+rand()*5,[ink,wine,'#c0845b','#365959','#ad6649'][j%5])
    }
    for(let j=0;j<9;j++)transform(p,256*j,0,1,0,()=>{
      shape(p,'M-156 -6 Q-120 62 0 32 Q120 62 156 -6Z',wine)
      shape(p,'M-112 0 Q-84 35 0 22 Q84 35 112 0Z','#cf5b43')
      for(let i=-8;i<9;i++)oval(p,i*15,39+7*Math.cos(i*.5),4,4,gold)
      if(j%2){
        shape(p,'M-38 0 Q-16 49 -95 114 L-42 123 -98 247 -51 247 0 158 54 247 94 247 38 127 92 117 Q25 88 36 0Z','#7b2930')
        shape(p,'M-11 0 L-49 104 -29 121 -80 247 -46 247 4 142 39 247 78 247 20 119 47 114 14 0Z','#d14a38')
        oval(p,0,118,46,7,gold)
      }else{
        shape(p,'M-20 0 L-131 249 131 249 21 0Z','#efc5742e')
        oval(p,0,225,165,19,'#ebbb725b')
      }
    })
    for(let i=0;i<8;i++){
      const x=144+i*250
      const tone=[ivory,'#202433','#ca714a','#6db2aa'][i%4]
      transform(p,x,135,.716,[.49,2.48,-.51,-1.94][i%4],()=>flyer(p,tone,gold,i%3===0))
      if(i%2===0){
        p.strokeStyle=ivory;p.lineWidth=3
        p.beginPath();p.moveTo(x-76,0);p.lineTo(x-65,65);p.lineTo(x+59,72);p.lineTo(x+75,0);p.stroke()
      }
    }
  },4.85,'penn-')
}

function garden(b:Batch,animals:boolean){
  return mosaic(b,animals?'menagerie':'matinee',780,325,(p,w,h)=>{
    const sky=p.createLinearGradient(0,0,0,h)
    sky.addColorStop(0,'#bc7340');sky.addColorStop(.58,'#f2c45d');sky.addColorStop(1,'#889047')
    p.fillStyle=sky;p.fillRect(0,0,w,h)
    const rand=random(872)
    for(let i=0;i<95;i++){
      const x=rand()*w,y=174+rand()*160
      oval(p,x,y,13+rand()*47,7+rand()*12,rand()>.5?'#47604452':'#e7c87957')
    }
    for(const x of [77,704]){
      transform(p,x,118,1,0,()=>{
        shape(p,'M-71 129 L-8 -94 69 128Z',ivory)
        shape(p,'M-72 128 L-8 -94 -32 128Z M-12 128 L-8 -94 23 128Z M47 128 L-8 -94 69 128Z',wine)
        shape(p,'M-10 -93 L-9 -118 60 -111 12 -100Z',teal)
      })
    }
    if(animals){
      for(const [x,y,s] of [[494,138,1.23],[219,188,.85]])transform(p,x,y,s,0,()=>{
        oval(p,0,0,104,67,'#485965')
        shape(p,'M-85 -2 -76 108 -39 110 -30 22 37 37 45 114 81 114 85 -17Z','#3d4957')
        oval(p,92,-9,53,57,'#657886')
        shape(p,'M115 -43 Q164 -31 157 13 C146 119 196 76 189 32 L206 28 C224 115 120 143 125 26Z','#566875')
        oval(p,64,4,36,49,'#354456')
        shape(p,'M70 -26 Q28 -20 61 40 Q108 30 82 -19Z','#867977')
        oval(p,112,-12,5,5,ink)
        shape(p,'M77 -63 L88 -107 126 -68Z',wine)
        oval(p,88,-107,7,7,ivory)
        shape(p,'M110 16 Q125 42 172 37 Q131 58 101 24Z',ivory)
      })
    }else{
      transform(p,316,124,1.25,.05,()=>{
        shape(p,'M-34 -38 L-40 36 -109 140 -136 158 -84 155 3 69 73 169 129 176 111 155 37 43 45 -43Z',ink)
        shape(p,'M-31 -49 Q-46 -45 -111 31 L-95 47 -29 -8 -62 62 52 63 40 -9 114 -74 107 -86 25 -55Z','#365347')
        oval(p,-6,-67,24,24,'#9c4f30')
        shape(p,'M-61 -75 L45 -92 34 -99 -4 -96 -7 -123 -46 -115 -30 -85Z',ink)
        shape(p,'M-22 -46 L5 -10 17 -49Z',ivory)
        shape(p,'M-7 -37 L-2 -9 4 -2 9 -33Z',wine)
        shape(p,'M-129 35 L-84 38 -68 73 -154 79 -142 32Z','#7e4228')
      })
      transform(p,573,141,.94,-.48,()=>flyer(p,wine,ivory,false))
    }
  },5.45,'penn-')
}

// The return north of the fare passage is concave, the southern one
// convex. The same chords define the walk bounds and tessellated skin.
function arc(state:Layout,b:Batch,q:Room,roof:number,north:boolean,key:string){
  const x=north?3.116:10.813,d=north?-2.116:q.a
  const rx=north?q.r-x:5.624,rd=north?q.z-d:6.319
  const at=(t:number):[number,number]=>north?
    [x+rx*Math.sin(HALF*t),d+rd*Math.cos(HALF*t)]:
    [x+rx*(1-Math.cos(HALF*t)),d+rd*Math.sin(HALF*t)]
  const steps=north?32:16
  const boundary:[number,number,number][]=[]
  for(let i=0;i<steps;i++){
    const [a,c]=at(i/steps),[z,e]=at((i+1)/steps)
    const len=Math.hypot(e-c,z-a)
    const u=Math.abs(e-c)/len,v=(north?1:-1)*(z-a)/len
    const edge:[number,number,number]=[u,v,u*a+v*c]
    if(north)state.blocks.push({...box(q.axis,e,q.z,a,z),boundary:[edge]})
    else boundary.push(edge)
  }
  if(!north){
    state.blocks.push({...box(q.axis,d,d+rd,x,q.r),boundary})
    wall(state,b,[x+rx,d+rd],[q.r,d+rd],q.axis.h,roof,0x87262e)
  }
  for(const [material,lo,hi] of [['base',0,.153],[key,.153,roof-.085],['steel',roof-.085,roof]] as const){
    b.ribbon(material,material===key?0xffffff:0x5e544c,steps,(t,k)=>{
      const [u,v]=at(t)
      const f=north?1-k:k
      return [b.coord(v,u,f?hi:lo),north?t:1-t,f,material===key?1.073:.79]
    })
  }
}

export function pennGarden(state:Layout,b:Batch,q:Room,y:number){
  arc(state,b,q,y,true,theatre(b))
  arc(state,b,q,y,false,garden(b,false))
  // A separate rectangular panel faces the south end of the express stair.
  b.face(garden(b,true),q.a+.061,-5.65,1.428,7.456,2.56,PI)
}
