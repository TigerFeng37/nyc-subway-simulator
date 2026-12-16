// An original four-part sequence for the inner transfer stairs.
// Windows run around the pupil in concentric rows. The carved figures
// and stars float away from the glass into the white field tiles.
import {mosaic} from './bmt-ceramic.ts'
import {PI,type Batch,random} from './geometry.ts'
import {dot,type Ctx} from './nyc-sign-graphics.ts'

const cream='#f6eed8',red='#b04434',ink='#553d33'
const tones=['#ac634a','#42606d','#ae8c53','#516e66']

function city(p:Ctx,n:number){
  const rng=random(831+n)
  p.strokeStyle=ink;p.lineWidth=3
  dot(p,0,0,202,cream)
  for(let i=0;i<72;i++){
    p.beginPath();p.arc(0,0,199,0,PI/36)
    p.lineWidth=7;p.strokeStyle=i%2?red:cream;p.stroke()
    p.rotate(PI/36)
  }
  for(const radius of [203,194,148,141,63]){
    p.beginPath();p.arc(0,0,radius,0,PI*2);p.lineWidth=2;p.strokeStyle=ink;p.stroke()
  }
  const count=33+n
  for(let i=0;i<count;i++){
    p.save()
    p.rotate(2*PI*i/count)
    const tall=i%6===0
    const r=tall?149:Math.round(110+rng()*33)
    const color=i%4===1?tones[n]:i%7===0?'#936449':'#b7a48a'
    p.fillStyle=color;p.strokeStyle=ink;p.lineWidth=1.7
    p.beginPath();p.moveTo(-5.5,-63);p.lineTo(-r*.083,-r)
    p.lineTo(0,-r-(tall?24:4));p.lineTo(r*.083,-r)
    p.lineTo(5.5,-63);p.closePath();p.fill();p.stroke()
    if(tall){
      p.fillStyle=red;p.fillRect(-1.9,-181,3.8,18)
      p.fillStyle=ink;p.fillRect(-2,-178,12,3)
    }
    for(let y=71;y<r-2;y+=9)for(const k of [-1,1]){
      p.fillStyle=rng()<.29?'#e9c679':'#624330'
      p.fillRect(k*y*.036-1.56,-y,3.12,5)
    }
    p.restore()
  }
  for(let j=0;j<20;j++){
    p.rotate(PI/10)
    p.fillStyle=j%2?red:tones[n]
    p.beginPath();p.moveTo(0,-61);p.lineTo(8,-26);p.lineTo(0,-13);p.lineTo(-6,-26);p.fill()
    dot(p,0,-52,3.156,'#fdf9ef')
  }
  dot(p,0,0,18,ink);dot(p,0,0,12,red)
}

function creature(p:Ctx,j:number){
  p.save()
  const tone=tones[j]
  p.fillStyle=tone;p.strokeStyle=ink;p.lineWidth=2.2
  p.lineJoin='round';p.lineCap='round'
  if(j===0||j===2){
    p.beginPath();p.moveTo(-37,2)
    p.bezierCurveTo(-77,-38,-74,55,-102,27)
    p.quadraticCurveTo(-75,68,-50,11);p.lineTo(-31,14)
    p.lineTo(-61,52);p.lineTo(-48,54);p.lineTo(-8,13)
    p.quadraticCurveTo(23,21,40,8)
    p.lineTo(78,24);p.lineTo(91,15);p.lineTo(57,11);p.lineTo(36,-7)
    p.lineTo(47,-34);p.lineTo(74,-21);p.lineTo(84,-34)
    p.lineTo(59,-53);p.lineTo(42,-65);p.lineTo(45,-54)
    p.quadraticCurveTo(21,-54,10,-13);p.quadraticCurveTo(-30,-24,-37,2)
    p.fill();p.stroke()
    dot(p,53,-43,3,ink)
    if(j===2){
      p.fillStyle=red;p.beginPath();p.moveTo(-31,0);p.lineTo(15,-13)
      p.lineTo(6,5);p.lineTo(-26,14);p.closePath();p.fill()
      dot(p,-11,-41,12,'#b77546')
      p.strokeStyle='#303b58';p.lineWidth=9;p.beginPath();p.moveTo(-9,-26);p.lineTo(-4,-6)
      p.lineTo(6,9);p.lineTo(3,26);p.stroke()
      p.lineWidth=6;p.beginPath();p.moveTo(-8,-20);p.lineTo(28,-32);p.stroke()
    }
  }else{
    p.beginPath();p.moveTo(-74,4);p.quadraticCurveTo(-24,-16,-3,-4)
    p.quadraticCurveTo(54,-39,79,-13);p.lineTo(97,-5);p.lineTo(64,0)
    p.quadraticCurveTo(22,33,-31,13);p.lineTo(-82,26);p.lineTo(-59,14)
    p.closePath();p.fill();p.stroke()
    dot(p,58,-13,2.8,ink)
    p.fillStyle=j===1?'#e3a856':cream;p.beginPath();p.moveTo(18,9)
    p.quadraticCurveTo(-29,-52,-79,-61)
    for(let k=0;k<5;k++)p.lineTo(-50+k*9.4,-35+k*8.5)
    p.lineTo(-46,-5);p.quadraticCurveTo(-29,5,18,9);p.fill();p.stroke()
  }
  p.restore()
}

export function yorkvilleInlay(b:Batch,n:number){
  return mosaic(b,'626-inset-'+n,1056,480,(p,w,h)=>{
    p.save()
    p.fillStyle='#faf4df';p.fillRect(0,0,w,h)
    p.translate(w/2,h/2)
    city(p,n)
    for(const k of [-1,1]){
      const y=(n%2?1:-1)*k
      for(let i=0;i<26;i++){
        p.fillStyle=i%2?red:ink
        p.fillRect(k*(204+i*12),-3,k*9,6)
      }
      for(const j of [-1,1]){
        p.save();p.translate(k*(j<0?308:419),j*(121+23*y))
        p.scale(-k,.862);p.rotate(.097*j-.17*k)
        creature(p,(n+Number(k>0)+Number(j>0)*2)%4)
        p.restore()
      }
    }
    p.restore()
  },6,'atlas-')
}
