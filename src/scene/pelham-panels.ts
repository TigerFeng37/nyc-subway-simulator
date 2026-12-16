// Original platform artwork. Transparent pixels in the ironwork are
// open holes, so the city and passing trains are visible through them.
import {MeshStandardMaterial} from 'three'
import {random,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {mobile} from '../ios.ts'
import type {Ctx} from './nyc-sign-graphics.ts'

const ink='#1d2829',brass='#d19b42'
const color=['#e84831','#d9aa1c','#c72054','#ef8633','#734b9f','#14845f','#4e93af','#e56a98']
function oval(p:Ctx,x:number,y:number,a:number,b:number,r=0){
  p.beginPath();p.ellipse(x,y,a,b,r,0,Math.PI*2);p.fill()
}
function stroke(p:Ctx,width:number,...points:number[]){
  p.beginPath();p.moveTo(points[0],points[1]);p.lineWidth=width
  for(let j=2;j<points.length;j+=2)p.lineTo(points[j],points[j+1])
  p.stroke()
}
function leaf(p:Ctx,x:number,y:number,d:number,w:number,h:number,c:string){
  p.save();p.translate(x,y);p.rotate(d)
  p.fillStyle=c
  p.beginPath();p.moveTo(0,0)
  p.bezierCurveTo(-w,-h*.278,-w*.412,-h*.931,0,-h)
  p.bezierCurveTo(w*.513,-h*.674,w,-h*.36,0,0)
  p.fill()
  p.strokeStyle='#eadba864'
  stroke(p,1.7,0,0,.032*w,-h*.77)
  p.restore()
}

function tree(p:Ctx,i:number,marsh:boolean){
  const rng=random(712*i+69),s=i%2===0?1:-1
  p.fillStyle=p.strokeStyle=ink
  p.lineCap='round'
  for(let j=0;j<3;j++){
    p.beginPath();p.moveTo(0,417-j*14)
    p.bezierCurveTo(80,341+j*6,138,472-j*31,240,416-j*13)
    p.lineWidth=4.368;p.stroke()
  }
  const x=103+28*rng()
  p.beginPath();p.moveTo(x,479);p.bezierCurveTo(x-s*66,348,x+s*51,209,x,104)
  p.lineWidth=11;p.stroke()
  for(let j=0;j<7;j++){
    const y=347-44*j,k=j%2===0?1:-1
    const u=x+k*(50+47*rng()),top=y-31-53*rng()
    p.strokeStyle=ink
    p.beginPath();p.moveTo(x+10*Math.sin(y*.035),y)
    p.bezierCurveTo(x+k*75,y-41,u-k*23,top+50,u,top)
    p.lineWidth=6.2;p.stroke()
    for(let n=0;n<3;n++){
      const v=u+12*n*k
      leaf(p,v,top+7*n,k*(-.623+.55*n),15+8*rng(),41+rng()*19,ink)
    }
    if(!marsh||j%2)continue
    p.fillStyle=ink;oval(p,u,top+41,13,10)
    p.beginPath();p.moveTo(u+4,top+37);p.lineTo(u+22,top+33);p.lineTo(u+6,top+42);p.fill()
  }
  for(let j=0;j<17;j++){
    const u=j*14.8
    leaf(p,u,469,(rng()-.5)*.54,6+rng()*9,marsh?66+rng()*72:34+rng()*42,ink)
  }
}

function district(p:Ctx,i:number){
  p.fillStyle=p.strokeStyle='#171e22'
  for(let j=0;j<8;j++){
    const y=118+57*Math.sin(i*1.934+j*13)
    const x=j*39
    stroke(p,5,x,299,x,y,x+36,y,x+36,299)
    for(let s=0;s<3;s++)for(let t=0;t<4;t++)
      p.fillRect(x+4+s*11,y+13+t*28,5,13)
    stroke(p,3,x,y-5,x+36,y-5)
  }
  p.fillRect(0,287,300,8)
  for(let j=0;j<=8;j++)stroke(p,5,j*42,282,j*42+27,241,j*42+54,282)
  for(let j=0;j<4;j++){
    const y=356+29*j
    stroke(p,7,0,y,300,y-45)
  }
  for(let j=-1;j<=20;j++){
    const x=j*16
    stroke(p,3,x,0,x+77,99);stroke(p,3,x,435,x+58,365)
  }
  for(let j=0;j<4;j++){
    const x=42+j*68,y=331-28*Math.sin(i+j)
    const s=(i+j)%2===0?1:-1
    oval(p,x,y-46,13,16)
    stroke(p,29,x,y-28,x,y+17)
    stroke(p,9,x-13,y-21,x-24,y+4,x-28,y+14)
    stroke(p,10,x+7,y-22,x+29,y-6*s)
    stroke(p,13,x-17*s,y+65,x,y+12,x+18*s,y+64)
  }
}
function currents(p:Ctx,i:number,basket:boolean){
  const hue=basket?ink:'#bcc3c5'
  p.strokeStyle=p.fillStyle=hue
  if(basket){
    for(let j=0;j<14;j++){
      const x=22*j+8
      stroke(p,6,x,0,x,414)
      stroke(p,6,x,0,300,112+x*.317)
      stroke(p,6,x,414,0,302-x*.317)
    }
    p.strokeStyle=brass;p.lineWidth=15
    p.beginPath();p.ellipse(150,214,115,132,0,0,2*Math.PI);p.stroke()
    p.strokeStyle=ink
    // Four distinct forms recur on both platforms. Leave openings
    // through the metal for the shadows of the individual ribs.
    p.clearRect(78,127,144,177)
    if(i===0){
      for(const s of [-1,1]){
        stroke(p,13,150,294,150+s*43,244,150+s*53,183,150+s*76,133)
        stroke(p,9,150+s*52,199,150+s*22,172,150+s*17,124)
        stroke(p,9,150+s*44,234,150+s*85,211,150+s*93,172)
      }
      p.strokeStyle=brass;stroke(p,10,121,286,150,246,179,286)
    }else if(i===1){
      for(let n=0;n<6;n++){
        const r=n*Math.PI/3,a=r+Math.PI/3
        const x=150+64*Math.cos(r),y=218+79*Math.sin(r)
        stroke(p,9,x,y,150+64*Math.cos(a),218+79*Math.sin(a))
        stroke(p,8,x,y,150+96*Math.cos(r),218+121*Math.sin(r))
      }
      p.strokeStyle=brass;stroke(p,8,118,150,150,184,182,150)
      stroke(p,8,150,184,150,257,118,286)
      stroke(p,8,150,257,182,286)
    }else{
      for(let j=i===2?0:6;j<12;j++){
        const y=158+j*14
        p.beginPath();p.moveTo(62,y);p.bezierCurveTo(99,y+56,207,y-54,237,y);p.lineWidth=8;p.stroke()
      }
      if(i===3){
        for(let n=0;n<5;n++){
          const x=74+n*31,y=[177,156,121,142,187][n]
          stroke(p,9,x,249,x,y,x+28,y,x+28,242)
          p.fillStyle=brass
          for(let v=y+11;v<228;v+=22)p.fillRect(x+10,v,8,13)
        }
      }
    }
    p.fillStyle=brass
    for(let j=0;j<9;j++)oval(p,150+97*Math.cos(j*2.4),210+111*Math.sin(j*2.4),11,5,j*2.4)
    for(let j=0;j<4;j++)leaf(p,143,172,(j-2)*.426,26,83+7*Math.cos(i*3+j),ink)
    return
  }
  for(let j=-3;j<=28;j++){
    const y=17*j,x=Math.sin(j*.291+i)
    p.beginPath();p.moveTo(-5,y+17*x)
    p.bezierCurveTo(140,y+101*x,142,y-116*x,305,y-45)
    p.lineWidth=6+j%3;p.stroke()
    p.strokeStyle='#657776';p.lineWidth=1.77;p.stroke();p.strokeStyle=hue
  }
}

function wild(p:Ctx,i:number){
  const rng=random(4913+i)
  p.fillStyle=['#eae7d5','#e5dfcf','#dae2d2'][i%3];p.fillRect(0,0,864,254)
  for(let j=0;j<19;j++){
    const x=18+43*j
    p.fillStyle='#968e7663';p.strokeStyle=p.fillStyle
    oval(p,x,176,8,10);stroke(p,14,x,190,x,217);stroke(p,5,x-6,247,x,209,x+9,244)
  }
  for(let j=0;j<7;j++){
    const x=47+122*j,shift=53*Math.sin(j*1.791+i)
    p.strokeStyle='#876446';p.lineWidth=7;p.beginPath();p.moveTo(x,257)
    p.bezierCurveTo(x+shift*2.1,143,x-shift*2,96,x,0);p.stroke()
    for(let q=0;q<13;q++){
      const y=229-q*18,k=q%2===0?1:-1
      const u=x-shift*.613*Math.sin(y*.024)
      leaf(p,u,y,k*(.52+rng()),17+15*rng(),27+32*rng(),
        ['#426949','#2e7560','#7d9553','#afab52','#637d4d'][Math.floor(rng()*5)])
      if(q%4===1){
        for(let n=0;n<5;n++){
          const a=n*1.257
          p.fillStyle=i%2?'#b76456':'#c08c49';oval(p,u+32*k+8*Math.cos(a),y+8*Math.sin(a),7,5,a)
        }
        p.fillStyle='#f6d8a3';oval(p,u+32*k,y,4,4)
      }
    }
  }
}
function bouquet(p:Ctx,i:number){
  const rng=random(2531+i)
  for(let j=0;j<6;j++){
    p.save();p.translate(j*144,0);p.beginPath();p.rect(0,0,144,254);p.clip()
    p.fillStyle=['#232653','#358667','#85365a','#3f5d3f'][(j+i)%4]
    p.fillRect(0,0,144,254)
    p.strokeStyle='#9dbe47';stroke(p,11,38,264,61,172,81,121)
    for(let k=0;k<6;k++)leaf(p,54,232-k*18,k%2?-1.341:1.071,22,85,k%2?'#2c6946':'#5b9837')
    const x=58+44*rng(),y=78+59*rng(),n=5+Math.floor(rng()*5)
    for(let q=0;q<n;q++){
      const a=q*2*Math.PI/n+j*.43
      leaf(p,x+3,y+4,a,37,108,'#281339ac')
      leaf(p,x,y,a,35,105,color[(j+i)%color.length])
      leaf(p,x,y,a+.1,17,76,q%2?'#ffce7e8e':'#fff2ec71')
    }
    p.fillStyle=ink;oval(p,x,y,20,22)
    for(let q=0;q<32;q++){
      p.fillStyle=q%2?'#edcf4c':'#c6933d'
      oval(p,x+20*rng()*Math.cos(q),y+21*rng()*Math.sin(q),2,3)
    }
    p.restore()
  }
}
function pattern(p:Ctx,i:number){
  const arc=i<3
  p.fillStyle='#ece4ca';p.fillRect(0,0,864,254)
  for(let j=0;j<16;j++){
    const x=25+(j*231+i*89)%851,y=14+(j*71+i*54)%221
    p.fillStyle=color[(j+i)%8]
    if(arc)oval(p,x,y,18+j%4*9,18+j%4*9)
    else p.fillRect(x,y,47+j%4*13,25+j%4*19)
  }
  for(let j=0;j<5;j++){
    const y=116+j*22
    p.strokeStyle=color[(i*3+j)%8]
    if(arc){
      p.beginPath();p.moveTo(0,y)
      p.bezierCurveTo(140,y-124,248,y+128,404,y-4)
      p.bezierCurveTo(536,y-143,667,y+83,864,y-57)
      p.lineWidth=26;p.stroke()
    }else stroke(p,24,0,y,124,y,124,y-48,354,y-48,354,y+22,511,y+22,511,y-26,776,y-26,776,y,864,y)
  }
}

export function pelhamPanel(b:Batch,id:string,index:number,solid:boolean){
  const i=solid?index:index%7
  const key='pelham-screen-'+id+'-'+i
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=b.kit.keep(canvasMap(solid?864:341,solid?254:462,(p,w,h)=>{
    p.save()
    if(id==='611'||id==='610'){p.scale(w/240,h/480);tree(p,i,id==='610')}
    if(id==='607'){p.scale(w/300,h/435);district(p,i)}
    if(id==='604'||id==='603'){p.scale(w/300,h/414);currents(p,i,id==='604')}
    p.restore()
    if(id==='609')wild(p,i)
    if(id==='606')bouquet(p,i)
    if(id==='602')pattern(p,i)
    if(!solid)return
    const rng=random(352+i)
    for(let x=0;x<w;x+=4)for(let y=0;y<h;y+=4){
      p.fillStyle=rng()>.5?'#fcf5cb29':'#1420202d'
      p.fillRect(x+.32,y+.32,3.3,3.3)
    }
  },mobile?.5:1))
  b.kit.set(key,new MeshStandardMaterial({map,metalness:solid?.049:.529,roughness:solid?.421:.556,
    alphaTest:solid?0:.42,emissiveMap:map,emissive:0xffffff,emissiveIntensity:solid?.351:.082}))
  return key
}
