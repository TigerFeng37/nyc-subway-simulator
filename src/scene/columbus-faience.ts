// Original studies of the IRT's molded ceramic reliefs. Reuse the same set
// on both sides of the station so even the close detail only paints once.
import {random,type Batch} from './geometry.ts'
import {mosaic} from './bmt-ceramic.ts'

type Ctx=CanvasRenderingContext2D
const pine='#1f4237',glaze='#35624c',light='#7ea16b',cream='#f4e8c5',rust='#953f27'
const gold='#dba558',outline='#233827',tau=Math.PI*2

function relief(p:Ctx){
  p.lineJoin='round'
  p.shadowColor='#081917b9'
  p.shadowOffsetX=2;p.shadowOffsetY=4;p.shadowBlur=3
}
function flecks(p:Ctx,w:number,h:number){
  const r=random(5904)
  p.shadowColor='transparent'
  for(let i=0;i<w*h/104;i++){
    p.fillStyle=r()>.54?'#f8f9ce38':'#17281c53'
    p.fillRect(w*r(),h*r(),.38+r()*3,.39+r()*2)
  }
}
function ring(p:Ctx,x:number,y:number,r:number,tone:string){
  p.fillStyle=tone
  p.beginPath();p.arc(x,y,r,0,tau);p.fill()
}
function rosette(p:Ctx,x:number,y:number,r:number){
  p.save();p.translate(x,y);p.scale(r/30,r/30)
  ring(p,0,0,30,outline)
  ring(p,0,0,28,glaze)
  for(let k=0;k<8;k++){
    p.rotate(tau/8)
    p.beginPath();p.moveTo(0,0);p.bezierCurveTo(-22,-33,18,-35,0,0)
    p.fillStyle=k%2?'#93ac69':'#afbd87';p.fill()
  }
  ring(p,0,0,8,gold);ring(p,-2,-3,3,cream)
  p.restore()
}
function braid(p:Ctx,x:number,y:number,w:number,angle:number){
  p.save();p.translate(x,y);p.rotate(angle)
  p.fillStyle=outline;p.fillRect(0,-13,w,26)
  const n=Math.ceil(w/16)
  for(let j=0;j<n;j++){
    p.beginPath();p.ellipse((j+.5)*w/n,0,14,7,-1,0,tau)
    p.fillStyle='#6e8962';p.fill()
    p.beginPath();p.ellipse((j+.5)*w/n-2,-4,8,2,-1,0,tau)
    p.fillStyle='#d0ce93';p.fill()
  }
  p.restore()
}

export function santaMaria(b:Batch){
  return mosaic(b,'circle-caravel',576,454,(p,w,h)=>{
    const storm=p.createLinearGradient(0,27,0,315)
    storm.addColorStop(0,'#243d69');storm.addColorStop(.48,'#226189');storm.addColorStop(1,'#588b95')
    p.fillStyle=glaze;p.fillRect(0,0,w,h)
    p.fillStyle=storm;p.fillRect(39,36,w-78,281)
    relief(p)
    // Rigging, the pennant and two courses at each mast.
    for(const [x,y,k] of [[360,91,.76],[175,116,.62],[267,59,1]]){
      p.strokeStyle='#563224';p.lineWidth=7
      p.beginPath();p.moveTo(x,y);p.lineTo(x+12,272);p.stroke()
      p.lineWidth=2.5
      for(const a of [106,444]){
        p.beginPath();p.moveTo(a,254);p.lineTo(x,y+14);p.stroke()
      }
      p.fillStyle='#bb672f';p.beginPath();p.moveTo(x,y)
      p.quadraticCurveTo(x-29,y-11,x-87*k,y+5)
      p.quadraticCurveTo(x-45,y+1,x,y+18);p.fill()
      for(const [base,r] of [[y+32,k*44],[y+32+k*45,k*78]]){
        const sail=p.createLinearGradient(x-r,base,x+r,base+r)
        sail.addColorStop(0,'#998258');sail.addColorStop(.37,'#f4e5b7')
        sail.addColorStop(.74,'#fff4db');sail.addColorStop(1,'#d5bd8b')
        p.fillStyle=sail;p.strokeStyle='#433c2b';p.lineWidth=3
        p.beginPath();p.moveTo(x-r,base)
        p.quadraticCurveTo(x+10,base-9,x+.91*r,base-6)
        p.quadraticCurveTo(x+1.59*r,base+.66*r,x+.8*r,base+1.19*r)
        p.quadraticCurveTo(x,base+.82*r,x-r,base+1.15*r)
        p.quadraticCurveTo(x-r*.46,base+.56*r,x-r,base)
        p.closePath();p.fill();p.stroke()
        if(r>67){
          p.fillStyle=rust;p.fillRect(x+1,base+13,11,49);p.fillRect(x-15,base+28,46,10)
        }
      }
    }
    p.strokeStyle='#6a3520';p.lineWidth=9
    p.beginPath();p.moveTo(362,258);p.lineTo(482,176);p.stroke()
    p.fillStyle='#96522e';p.beginPath();p.moveTo(102,197);p.lineTo(177,194)
    p.lineTo(196,236);p.quadraticCurveTo(338,258,441,211)
    p.lineTo(404,275);p.quadraticCurveTo(281,324,134,268)
    p.closePath();p.fill();p.stroke()
    for(let i=0;i<3;i++){
      p.beginPath();p.moveTo(121+9*i,217+i*20);p.quadraticCurveTo(279,284+i*14,428-i*12,229+18*i)
      p.strokeStyle='#d39149';p.lineWidth=5;p.stroke()
    }
    for(let x=157;x<405;x+=29)ring(p,x,264-(x-288)**2*.001,6,outline)
    for(let i=0;i<3;i++){
      p.fillStyle=['#3d836d','#20564b','#32634f'][i]
      p.beginPath();p.moveTo(34,340)
      for(let x=38;x<540;x+=50){
        const y=268+17*i+7*Math.cos(x*.04+i)
        p.quadraticCurveTo(x+18,y+27,x+46,y)
      }
      p.lineTo(540,340);p.closePath();p.fill()
      p.strokeStyle='#88b084';p.lineWidth=5;p.stroke()
    }
    p.fillStyle=pine;p.fillRect(0,311,w,143)
    for(const y of [21,321,431])braid(p,23,y,w-46,0)
    for(const x of [22,554]){
      braid(p,x,24,397,tau/4)
      for(const y of [25,316,428])rosette(p,x,y,26)
    }
    for(const x of [100,225,350,475]){
      p.strokeStyle=light;p.lineWidth=9;p.beginPath()
      p.moveTo(x-62,402);p.bezierCurveTo(x-20,302,x+23,423,x+62,351);p.stroke()
      for(const k of [-1,1]){
        p.beginPath();p.ellipse(x+36*k,374,25,12,k*.56,0,tau)
        p.fillStyle=k>0?light:'#b4bc73';p.fill()
      }
      for(let j=0;j<3;j++)for(let i=0;i<=2-j;i++){
        const a=x+(i+j/2-1)*16,y=368+j*15
        ring(p,a,y,10,'#657e4b');ring(p,a-3,y-3,4,'#c6c385')
      }
    }
    flecks(p,w,h)
  },580,'atlas-')
}

export function pilaster(b:Batch){
  return mosaic(b,'circle-bramble',176,648,(p,w,h)=>{
    p.fillStyle=pine;p.fillRect(0,0,w,h)
    for(const x of [6,150]){
      p.fillStyle='#ac492e';p.fillRect(x,0,20,h)
      p.fillStyle=gold;p.fillRect(x+7,0,6,h)
    }
    p.fillStyle='#607b50';p.fillRect(34,0,108,h)
    relief(p)
    for(let i=0;i<6;i++){
      const y=54+i*108
      p.beginPath();p.moveTo(88,y-54);p.lineTo(141,y);p.lineTo(88,y+54)
      p.lineTo(35,y);p.closePath();p.fillStyle=pine;p.fill()
      ring(p,88,y,32,rust);rosette(p,88,y,26)
    }
    flecks(p,w,h)
  },54,'atlas-')
}

export function faienceName(b:Batch){
  return mosaic(b,'circle-glazed-type',1392,355,(p,w,h)=>{
    for(const [inset,color] of [[0,pine],[8,light],[16,glaze],[24,'#699363'],[30,pine],[63,light],[68,pine]] as const){
      p.fillStyle=color;p.fillRect(inset,inset,w-inset*2,h-inset*2)
    }
    relief(p)
    for(const x of [44,w-44])for(const y of [43,h-43])rosette(p,x,y,33)
    for(const y of [61,h-61])for(let i=0;i<22;i++){
      const x=93+i*57.45
      for(const [r,c] of [[24,light],[17,glaze],[11,'#829f70'],[5,pine]] as const){
        p.fillStyle=c;p.beginPath();p.arc(x,y,r,y===61?Math.PI:0,y===61?tau:Math.PI);p.fill()
      }
    }
    for(const x of [41,w-41])braid(p,x,78,200,tau/4)
    p.textAlign='center';p.textBaseline='middle'
    p.font='bold 183px Georgia,serif'
    for(const [dy,tone] of [[18,'#132418'],[12,'#c5c390'],[9,cream]] as const){
      p.fillStyle=tone;p.fillText('COLUMBUS CIRCLE',w/2,h/2+dy,w-182)
    }
    flecks(p,w,h)
  },191,'atlas-')
}

// The preserved IRT test wall is on the uptown side. Several different
// bands were tried on this section before the final station was built.
export function sampleWall(b:Batch){
  return mosaic(b,'circle-test-wall',1320,705,(p,w,h)=>{
    p.fillStyle='#cec2a0';p.fillRect(0,0,w,h)
    p.fillStyle='#917658';p.fillRect(0,0,w,29)
    for(const [a,x,ink] of [[0,819,'#a7432d'],[819,1320,'#4f6b52']] as const){
      p.save();p.beginPath();p.rect(a,0,x-a,h);p.clip()
      p.fillStyle=ink;p.fillRect(a,44,x-a,7);p.fillRect(a,243,x-a,6)
      p.fillRect(a,276,68,h-276)
      for(let u=a;u<x+82;u+=164){
        for(let k=0;k<2;k++){
          const t=u+82*k
          p.lineWidth=19;p.strokeStyle=k?'#c58a36':ink
          p.beginPath();p.arc(t,144,59,k?0:Math.PI,k?Math.PI:tau)
          p.quadraticCurveTo(t+82,179-k*70,t+105,144);p.stroke()
          ring(p,t,144,29,ink);ring(p,t,144,18,gold);ring(p,t,144,9,'#e0cfb7')
        }
      }
      p.fillStyle='#e4dec5';p.fillRect(a+82,298,x-a-106,391)
      for(let y=298;y<685;y+=55)for(let u=a+81;u<x-25;u+=110){
        p.strokeStyle='#8c897a';p.lineWidth=2;p.strokeRect(u,y,110,55)
      }
      p.restore()
    }
    p.fillStyle='#474b48';p.fillRect(133,401,575,155)
    p.fillStyle='#ede6cf';p.font='bold 53px Georgia,serif';p.fillText('IRT    •    1901',160,462)
    p.font='36px Helvetica,Arial,sans-serif';p.fillText('Experimental tile work',160,521)
  },10,'atlas-')
}
