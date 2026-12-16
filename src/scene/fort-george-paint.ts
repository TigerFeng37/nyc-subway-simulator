// Original stencil fields based on the colors and subjects of the 2023
// NYC DOT commissions. Each pattern can wrap around the passage vault.
import {DoubleSide,MeshStandardMaterial} from 'three'
import {type Batch,random} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {mosaic} from './bmt-ceramic.ts'
import {plate} from './union-signs.ts'

type C=CanvasRenderingContext2D
const gold='#ffbd3e',rose='#ea5750',leaf='#318664',blue='#11689a',navy='#173b60'
function flecks(p:C,w:number,h:number,seed:number,count:number){
  const r=random(seed)
  for(let i=0;i<count;i++){
    p.fillStyle=i%3?'#221d2d21':'#fff7ed2b'
    p.fillRect(r()*w,r()*h,.51+r()*2.46,.61+r()*1.56)
  }
}
function petals(p:C,x:number,y:number,r:number,c:string){
  p.save();p.translate(x,y)
  for(let j=0;j<5;j++){
    p.rotate(Math.PI*2/5)
    p.fillStyle=c;p.beginPath();p.ellipse(0,-.525*r,r*.358,r*.59,-.281,0,Math.PI*2);p.fill()
    p.fillStyle='#742837';p.beginPath();p.ellipse(.035*r,-.225*r,r*.092,r*.227,.16,0,Math.PI*2);p.fill()
  }
  p.fillStyle='#f5c970';p.beginPath();p.arc(0,0,.146*r,0,Math.PI*2);p.fill()
  p.restore()
}
function foliage(p:C,x:number,y:number,len:number,c:string,a:number){
  p.save();p.translate(x,y);p.rotate(a);p.scale(len/80,len/80)
  p.fillStyle=c;p.beginPath();p.moveTo(0,0)
  p.bezierCurveTo(-54,-49,5,-61,0,-108)
  p.bezierCurveTo(11,-84,36,-41,0,0);p.fill()
  p.strokeStyle='#f4be56';p.lineWidth=1.5;p.beginPath()
  p.moveTo(0,0);p.quadraticCurveTo(-2,-45,0,-87);p.stroke();p.restore()
}

export function stencils(b:Batch,i:number){
  const key='tunnel-street-stencil-'+i
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=b.kit.keep(canvasMap(1152,384,(p,w,h)=>{
    const r=random(19141+i*9287)
    p.fillStyle=[navy,'#ffc148','#00796d',blue,'#226a7d'][i];p.fillRect(0,0,w,h)
    for(let j=-1;j<9;j++){
      const x=j*144,k=j%2
      if(i===0){
        for(const s of [-1,1]){
          p.fillStyle=s===1?'#d96755':'#52a89b'
          p.beginPath();p.moveTo(x,192+36*s)
          p.lineTo(x+72,192+149*s);p.lineTo(x+144,192+36*s)
          p.lineTo(x+144,192+168*s);p.lineTo(x,192+168*s);p.fill()
        }
        p.save();p.translate(x+72,205);p.rotate(k?.41:-.216)
        p.fillStyle=k?gold:'#f5ede0'
        p.beginPath();p.moveTo(0,52);p.bezierCurveTo(-99,-11,-42,-85,0,-43)
        p.bezierCurveTo(42,-85,99,-11,0,52);p.fill();p.restore()
      }else if(i===1){
        for(let t=0;t<5;t++)foliage(p,x+72,h,136+56*r(),t%2?leaf:'#8faa5c',r()*1.34-.67)
        petals(p,x+44,k?128:199,k?69:95,k?'#fa8978':'#d94364')
        petals(p,x+101,299,39,'#f29286')
      }else if(i===2){
        p.fillStyle='#efd247';p.beginPath();p.arc(x+72,131,64,0,Math.PI*2);p.fill()
        for(let t=0;t<7;t++)foliage(p,x+72,391,181+r()*95,
          ['#5da559','#114d50','#96b958','#327554'][t%4],(t-3)*.36)
        for(let m=0;m<4;m++){
          p.strokeStyle='#fac44e';p.lineWidth=11;p.beginPath()
          p.arc(x+52+m*7,235+m*13,55-m*4,.156,2.245);p.stroke()
        }
      }else if(i===3){
        p.fillStyle=k?'#42a18b':'#249ba9';p.fillRect(x,k?44:97,144,285)
        for(let t=0;t<4;t++){
          p.save();p.translate(x+72+(t%2?22:-22),77+t*74)
          p.rotate((k?1:-1)*.716+(t%2?.12:-.12))
          const s=.44+.633*r();p.scale(s,s);p.fillStyle=t%2?'#ffc348':'#f2e4bf'
          p.beginPath();p.ellipse(0,-9,16,24,0,0,Math.PI*2);p.fill()
          p.fillRect(-12,17,24,17);p.restore()
        }
      }else{
        p.fillStyle=['#f19656','#c1566a','#8dc0bf','#98a45a'][Math.abs(j)%4]
        p.beginPath();p.arc(x+72,k?222:160,102,0,Math.PI*2);p.fill()
        for(let t=0;t<6;t++){
          const y=t*55+54
          p.strokeStyle=[navy,'#efecc5',rose][t%3];p.lineWidth=15
          p.beginPath();p.moveTo(x,y);p.bezierCurveTo(x+47,y-94,x+96,y+94,x+144,y);p.stroke()
        }
      }
    }
    // Scuffs, drips and a few overlapping paint strokes remain distinct
    // from the five far larger fields when seen obliquely from the walk.
    for(let j=0;j<67;j++){
      p.fillStyle='#34242826';p.fillRect(r()*w,r()*h,1+r()*2,11+r()*66)
    }
    for(let t=0;t<5;t++){
      const x=r()*981,y=161+176*r(),s=26+r()*34
      p.save();p.translate(x,y);p.rotate(r()-.56)
      p.strokeStyle=t%2?'#f9f1d7bf':'#25222ec4';p.lineWidth=4.61
      p.beginPath();p.moveTo(-14,s*.872)
      for(let j=0;j<5;j++)p.bezierCurveTo(j*29+47,-s*.84,j*29-38,-s*.25,j*29+24,s*.33)
      p.lineTo(0,s*.475);p.stroke();p.restore()
    }
    const soot=p.createLinearGradient(0,0,0,h)
    for(const [v,c] of [[0,'#20233c78'],[.28,'#23192200'],[.77,'#23192221'],[1,'#211722a8']] as const)soot.addColorStop(v,c)
    p.fillStyle=soot;p.fillRect(0,0,w,h)
    flecks(p,w,h,431+i,12311)
  }))
  b.kit.set(key,new MeshStandardMaterial({map,side:DoubleSide,roughness:.851,
    emissiveMap:map,emissive:0xffffff,emissiveIntensity:.53}))
  return key
}

export function irtBroadway(b:Batch){
  return mosaic(b,'tunnel-arch',1096,283,(p,w,h)=>{
    p.fillStyle='#575444';p.fillRect(0,0,w,h)
    const edge=(n:number,c:string)=>{
      p.fillStyle=c;p.beginPath();p.moveTo(n,h-n);p.lineTo(n,h-38+n)
      p.lineTo(127+n,h-38+n);p.lineTo(127+n,103+n)
      p.quadraticCurveTo(w/2,2*n-95,w-127-n,103+n)
      p.lineTo(w-127-n,h-38+n);p.lineTo(w-n,h-38+n);p.lineTo(w-n,h-n);p.fill()
    }
    edge(0,'#261d26');edge(8,'#ebebd0')
    p.textAlign='center';p.font='bold 86px sans-serif';p.fillStyle='#322830'
    p.fillText('I.R.T.  SUBWAY',w/2,144,738)
    p.font='70px sans-serif';p.fillText('191ˢᵀ. ST. ENTRANCE',w/2,228,783)
  },7,'george-')
}

export function roses(b:Batch,main=false){
  return plate(b,'tunnel-roses-'+main,main?983:304,311,(p,w,h)=>{
    p.fillStyle='#ffbf3b';p.fillRect(0,0,w,h)
    if(main){
      const x=w/2
      p.fillStyle='#262026';p.beginPath();p.moveTo(x-266,h)
      p.bezierCurveTo(x-102,221,x-164,21,x,21)
      p.bezierCurveTo(x+153,21,x+116,205,x+267,h);p.fill()
      p.fillStyle='#c77c50';p.beginPath();p.ellipse(x,179,97,124,0,0,Math.PI*2);p.fill()
      for(const k of [-1,1]){
        p.fillStyle='#291c23';p.beginPath();p.ellipse(x+k*42,154,28,6,k*.124,0,Math.PI*2);p.fill()
        petals(p,x+k*133,145,44,'#d33c4a');petals(p,x+k*191,244,54,rose)
      }
      p.fillStyle='#b52d3d';p.beginPath();p.ellipse(x,234,34,12,.011,0,Math.PI*2);p.fill()
    }else{
      foliage(p,179,251,141,leaf,1.123);foliage(p,112,259,121,leaf,-.912)
      petals(p,152,153,109,'#cd4351')
    }
    flecks(p,w,h,337,4084)
  })
}

// A new neighborhood dance vignette in a blue-to-gold tessellated field.
export function spring(b:Batch){
  return mosaic(b,'spring',1036,584,(p,w,h)=>{
    const sky=p.createLinearGradient(0,0,0,h)
    for(const [i,c] of ['#1c2e56','#336696','#929a98','#2c988e','#d8bb65','#977148'].entries())sky.addColorStop(i/5,c)
    p.fillStyle=sky;p.fillRect(0,0,w,h)
    const r=random(11027)
    for(let i=0;i<27;i++){
      const y=323-r()*73
      p.fillStyle=i%2?'#2b4458':'#2e4b6b';p.fillRect(i*39,y,42,342-y)
    }
    p.fillStyle='#eebf60';p.beginPath();p.arc(761,121,66,0,2*Math.PI);p.fill()
    for(const k of [-1,1])for(let j=0;j<6;j++){
      foliage(p,w/2+k*451,543,127+r()*158,['#144f53','#264e54','#3e8065'][j%3],(j-2.5)*.22)
      petals(p,w/2+k*(326+108*r()),408+122*r(),18+r()*17,j%2?'#da5b42':'#e1a85d')
    }
    const limb=(x:number,y:number,u:number,v:number,q:number,r:number,c:string,s:number)=>{
      p.beginPath();p.strokeStyle=c;p.lineCap='round';p.lineWidth=s;p.moveTo(x,y);p.lineTo(u,v);p.lineTo(q,r);p.stroke()
    }
    for(const k of [-1,1]){
      p.save();p.translate(532+k*86,257);p.rotate(k*.121);p.scale(k,1)
      const skin=k<0?'#7a4336':'#af6844',suit=k<0?'#f8eacc':'#ef8546'
      for(const j of [-1,1])limb(0,70,j*19,158,j*68,218+j*25,k<0?'#282636':skin,32)
      limb(0,89,1,15,-9,-18,suit,72)
      limb(-3,-21,-48,-57,-93,-103,skin,19)
      limb(21,-18,82,27,154,-12,skin,21)
      p.fillStyle='#302334';p.beginPath();p.arc(1,-67,41,0,2*Math.PI);p.fill()
      p.fillStyle=skin;p.beginPath();p.ellipse(-16,-57,25,30,.219,0,2*Math.PI);p.fill()
      if(k>0){
        p.fillStyle=suit;p.beginPath();p.moveTo(-30,54)
        p.quadraticCurveTo(-56,139,-103,142);p.bezierCurveTo(-67,175,106,175,168,47)
        p.quadraticCurveTo(94,91,26,32);p.fill()
      }
      p.restore()
    }
  },5,'george-')
}
