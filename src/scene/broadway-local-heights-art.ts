// Original tesserae and glazed reliefs. 145 and 157 share the stepped
// outline but differ in both the coloring and the ornament at the corners.
import type {Batch} from './geometry.ts'
import {diamond,mosaic,serif} from './bmt-ceramic.ts'
import {plate} from './union-signs.ts'
type Ink=CanvasRenderingContext2D
function oval(p:Ink,x:number,y:number,w:number,h:number,c:string,angle=0){
  p.fillStyle=c;p.beginPath();p.ellipse(x,y,w,h,angle,0,Math.PI*2);p.fill()
}

export function hamiltonTablet(b:Batch,blue:boolean){
  const n=blue?'145':'157',clay=blue?'#7c8798':'#aa8b53',stone=blue?'#586271':'#b99e72'
  const rim=blue?'#464e5a':'#776543',dark=blue?'#101113':'#28392f'
  const leaf=blue?'#c7cfc1':'#354735',petal=blue?'#dec16f':'#eddab5'
  return mosaic(b,n+'-stepped',1008,394,p=>{
    p.fillStyle=clay;p.fillRect(0,0,1008,159);p.fillRect(72,128,864,266)
    p.fillStyle=rim;p.fillRect(106,42,796,310)
    p.fillStyle=stone;p.fillRect(112,49,784,297)
    p.fillStyle=dark;p.fillRect(155,92,698,159)
    for(const x of [58,950]){
      p.fillStyle=blue?'#372637':'#c7b089';p.fillRect(x-38,42,76,76)
      for(let i=0;i<8;i++){
        const t=i*Math.PI/4
        oval(p,x+Math.sin(t)*19,80+Math.cos(t)*19,6,14,i%2?petal:leaf,-t)
        diamond(p,x+Math.sin(t)*33,80+Math.cos(t)*33,4,4,petal)
      }
      diamond(p,x,80,12,12,clay)
    }
    for(let i=0;i<10;i++){
      const x=155+i*69.8
      p.strokeStyle=leaf;p.lineWidth=4
      p.beginPath();p.moveTo(x,71);p.bezierCurveTo(x+24,34,x+48,102,x+70,71);p.stroke()
      oval(p,x+32,61,13,4,leaf,-.34);oval(p,x+14,79,13,4,leaf,.27)
    }
    for(const x of [134,874])for(let i=0;i<5;i++){
      const y=85+i*35
      oval(p,x,y,6,13,leaf);diamond(p,x,y-16,6,5,petal)
    }
    for(let j=0;j<2;j++)for(let i=0;i<56;i++){
      p.fillStyle=(i+j)%2?dark:'#eee4c4';p.fillRect(112+i*14,262+j*13,14,13)
    }
    for(let i=0;i<8;i++){
      const x=146+i*102
      p.fillStyle=rim;p.fillRect(x-18,300,36,37)
      p.fillStyle=blue?'#a3a6aa':'#f2cea0';p.fillRect(x-8,310,16,16)
      if(i===7)break
      diamond(p,x+51,318,34,18,rim)
      diamond(p,x+51,318,29,14,blue?'#d3b064':'#d8bd88')
    }
    p.fillStyle='#fff9e6';p.textBaseline='middle';p.textAlign='center'
    p.font='500 176px "Helvetica Neue",Arial'
    p.fillText(n,338,182,312);p.fillText('ST',706,182,226)
    p.font='500 71px "Helvetica Neue",Arial';p.fillText('TH',546,136,101)
  },8,'broadway-')
}

export function heightsNumeral(b:Batch,blue:boolean,flat:boolean){
  const n=blue?'145':'157'
  if(flat)return mosaic(b,n+'-band',552,202,p=>{
    p.fillStyle=blue?'#7b8399':'#8e7a60';p.fillRect(0,0,552,202)
    for(const x of [26,449]){
      p.fillStyle='#e4d7b6';p.fillRect(x,17,77,168)
      p.fillStyle=blue?'#bf937b':'#7d8a75';p.fillRect(x+10,27,57,148)
    }
    p.fillStyle='#131214';p.fillRect(123,20,306,162)
    p.font='500 173px "Helvetica Neue",Arial';p.fillStyle='#fff9eb'
    p.textAlign='center';p.textBaseline='middle';p.fillText(n,277,112,276)
  },10,'broadway-')
  return plate(b,'broadway-relief-'+n,518,197,(p,w,h)=>{
    const gold=blue?'#ae8146':'#93805c'
    p.fillStyle=gold;p.fillRect(0,0,w,h)
    p.fillStyle=blue?'#dbbe85':'#d0be91';p.fillRect(6,6,w-13,h-13)
    p.fillStyle=blue?'#283e66':'#364633';p.fillRect(109,18,300,161)
    for(const x of [56,462]){
      for(const k of [-1,1]){
        const side=x===56?1:-1
        if(!blue){
          p.fillStyle='#a8926a';p.beginPath();p.moveTo(x-side*43,98)
          p.lineTo(x+side*38,98+k*62);p.lineTo(x+side*38,98);p.fill()
        }
        for(let i=0;i<9;i++){
          const a=i*Math.PI/9,t=x+Math.cos(a)*37,u=98+k*Math.sin(a)*62
          oval(p,t,u,22,9,'#694a25',k*(a+1.18))
          oval(p,t-2,u-3,19,6,blue?'#d9b979':'#baab7d',k*(a+1.14))
          oval(p,t-2,u-6,15,2,'#fff4cb',k*(a+1.17))
        }
        oval(p,x,98,11,11,gold)
      }
    }
    serif(p,n,263,108,161,275,'#211d16')
    serif(p,n,259,104,161,275,'#fff4d5')
  })
}

export function eggAndDart(b:Batch,olive:boolean){
  return plate(b,'broadway-egg-'+olive,1008,66,(p,w,h)=>{
    p.fillStyle=olive?'#3c3926':'#805f35';p.fillRect(0,0,w,h)
    for(let i=0;i<18;i++){
      const x=28+i*56
      oval(p,x,27,25,35,'#3a3020')
      oval(p,x,23,23,34,olive?'#928767':'#e3cb97')
      oval(p,x,20,20,32,'#483721')
      oval(p,x,20,17,28,olive?'#726b48':'#ccab73')
      oval(p,x-5,11,6,18,olive?'#b9ae84':'#f8e9be',.19)
      diamond(p,x-28,33,4,31,olive?'#988c60':'#e4cda2')
    }
    p.fillStyle=olive?'#c4ad75':'#ece0bd';p.fillRect(0,0,w,4);p.fillRect(0,61,w,3)
  })
}

function heads(p:Ink){
  // Three profiles in the central College seal.
  oval(p,96,94,95,93,'#29221a');oval(p,96,94,89,88,'#a37a46')
  oval(p,96,94,82,80,'#31242a')
  for(const [x,s] of [[72,-1],[120,1],[96,0]]){
    p.save();p.translate(x,94);if(s<0)p.scale(-1,1)
    oval(p,1,3,23,48,'#754135')
    oval(p,1,-1,22,44,'#c38062')
    for(let j=-3;j<4;j++)oval(p,j*7,-37+Math.abs(j*3),7,11,'#d89670',j*.21)
    for(const k of [-1,1]){
      oval(p,k*9,-9,7,4,'#714031',k*.27)
      oval(p,k*9,-11,6,2,'#efb296',k*.27)
    }
    diamond(p,s?17:0,2,8,16,'#f5c493')
    oval(p,s?11:0,19,10,3,'#603630');oval(p,s?9:0,25,9,2,'#f3b783');p.restore()
  }
}

export function pinkCollege(b:Batch){
  return mosaic(b,'137-college-name',1076,406,(p,w,h)=>{
    const ink='#291f24',clay='#c78476'
    p.fillStyle=ink;p.fillRect(0,76,w,h-76);p.fillRect(393,0,290,142)
    p.fillStyle=clay;p.fillRect(9,85,w-18,h-94);p.fillRect(401,8,274,109)
    p.strokeStyle='#382124';p.lineWidth=8;p.strokeRect(55,149,w-110,196);p.strokeRect(40,136,w-80,225)
    for(let j=0;j<18;j++){
      p.save();p.translate(16+j*58,96)
      p.beginPath();p.moveTo(0,33);p.lineTo(0,0);p.lineTo(42,0);p.lineTo(42,23)
      p.lineTo(19,23);p.lineTo(19,15);p.stroke();p.restore()
    }
    for(const x of [22,w-22])for(const y of [107,374])diamond(p,x,y,16,16,'#735551')
    p.save();p.translate(456,8);p.scale(.86,.86);heads(p);p.restore()
    serif(p,'137',287,210,88,170,ink);serif(p,'TH',417,195,41,57,ink)
    serif(p,'S T R E E T',696,210,82,408,ink)
    serif(p,'C I T Y   C O L L E G E',538,296,89,861,ink)
  },6,'broadway-')
}
