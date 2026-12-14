// Finish the four lines separately. The original Broadway station has
// stone wainscot and a steamboat relief. William Street has small name
// tablets, the IND its violet band and plain black letter tiles.
import type {BayContext} from './nyc-bay.ts'
import {HALF,PI,type Batch} from './geometry.ts'
import {ceramic,trackChevrons} from './irt-surfaces.ts'
import {mosaic,porcelain,serif} from './bmt-ceramic.ts'
import {atlasWall} from './atlas-wall.ts'
import {wayfinding} from './union-stairs.ts'
import {connector} from './union-gallery-signs.ts'
import {gateArrow,label} from './union-signs.ts'
import {fareControl} from './fare-control.ts'
import {doorways,fultonLines,hallHeight} from './fulton-plan.ts'

const ink=0x353634,blue=0x303f50
function name(b:Batch,old:boolean){
  return mosaic(b,old?'418-tablet':'229-tablet',1400,356,(p,w,h)=>{
    const layers=old?['#7c644e','#e0c398','#d2a266','#dfc687','#495453','#fbdeb3','#4b6372','#182b3d']:
      ['#705c48','#e9ce8c','#9c7148','#ecc486','#395964','#182933']
    for(let i=0;i<layers.length;i++){
      const inset=i*9
      p.fillStyle=layers[i];p.fillRect(inset,inset,w-2*inset,h-2*inset)
    }
    serif(p,'FULTON ST',w/2,h*.537,205,w-157,'#f2ead0')
    if(!old)for(let j=0;j<11;j++){
      p.fillStyle='#45667a66';p.fillRect(j*130,75,5,h-149)
    }
  },9,'fulton-')
}

function steamer(b:Batch){
  return mosaic(b,'418-steamer',823,378,(p,w,h)=>{
    p.fillStyle='#6c6b53';p.fillRect(0,0,w,h)
    p.fillStyle='#9a9e73';p.fillRect(12,11,w-24,h-22)
    p.fillStyle='#4d6154';p.fillRect(28,22,w-56,h-44)
    p.fillStyle='#7195a4';p.fillRect(104,48,w-208,246)
    for(let j=0;j<24;j++){
      p.fillStyle=j%3===0?'#526b53':'#758367'
      p.beginPath();p.ellipse(122+j*24,218,39,49+16*Math.sin(j*.817),0,0,PI*2);p.fill()
    }
    p.fillStyle='#697e79';p.fillRect(104,222,w-208,78)
    for(let j=0;j<39;j++){
      p.fillStyle=j%3===0?'#b5b278':'#41585c'
      p.fillRect(117+((j*183)%525),240+(j*7)%54,18+j%7*6,3)
    }
    p.fillStyle='#393e38'
    p.beginPath();p.moveTo(228,221);p.lineTo(613,221);p.lineTo(552,250);p.lineTo(272,250);p.fill()
    p.fillRect(324,202,166,22);p.fillRect(372,124,31,94)
    p.fillStyle='#cfbb82';p.fillRect(288,219,251,8);p.fillRect(370,134,36,11)
    for(const x of [306,501]){
      p.fillStyle='#534e40';p.fillRect(x,101,7,124)
      p.fillStyle='#d4c295';p.beginPath();p.moveTo(x+6,121)
      p.lineTo(x+6,195);p.lineTo(x+73,194);p.fill()
    }
    for(const side of [-1,1]){
      const x=w/2+side*345
      for(let j=0;j<7;j++){
        p.fillStyle=j%2?'#afb080':'#796d50';p.beginPath()
        p.ellipse(x+6*Math.sin(j),59+41*j,18,25,j*.66,0,PI*2);p.fill()
      }
    }
    for(let j=1;j<4;j++){
      p.fillStyle='#373626ac';p.fillRect(w*j/4-2,32,4,h-64)
    }
  },9,'fulton-')
}

function traditional(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,id,f,y}=ctx,old=id==='418',length=z-a
  if(length<.03)return
  const mid=(a+z)/2
  const line=(h:number,v:number,color:number,off=.032)=>b.box('base',mid,x+s*off,f+h,.044,v,length,color)
  b.sweep(porcelain(b,old),a,z,[[x,-.42,.33],[x,f+.19,.677],[x,f+1.92],[x,y,.585]],0xeeeae0,1.83)
  const key=name(b,old)
  if(old){
    b.sweep(ceramic(b,'marble'),a,z,[[x+s*.043,f],[x+s*.043,f+.948]],0xa89789,1.54)
    for(const [v,h,c] of [[.098,.196,0x605248],[.952,.06,0x927e65],[.997,.043,0x4d513e],
      [2.328,.041,0x94663e],[2.392,.078,0xd5ba7e],[2.484,.084,0x59746d],[2.69,.315,0x46645a],
      [2.874,.042,0x9e8554],[2.996,.192,0x364540]])line(v,h,c,.059)
    const stem=mosaic(b,'418-cornice',912,144,(p,w,h)=>{
      p.fillStyle='#364c48';p.fillRect(0,0,w,h)
      for(let i=0;i<12;i++){
        const x=(i+.5)*w/12
        p.fillStyle='#8e9166';p.beginPath();p.ellipse(x,73,27,54,i%2?.47:-.47,0,PI*2);p.fill()
        p.fillStyle='#4d684d';p.beginPath();p.ellipse(x,70,18,48,i%2?.41:-.41,0,PI*2);p.fill()
        p.fillStyle='#ba9e65';p.fillRect(x-4,53,8,42)
      }
    },7,'fulton-')
    const monogram=mosaic(b,'418-monogram',290,290,(p,w,h)=>{
      for(const [j,color] of ['#8b7356','#d8bb78','#355054','#b6b69a','#536755'].entries()){
        p.fillStyle=color;p.fillRect(j*12,j*12,w-24*j,h-24*j)
      }
      serif(p,'F',145,161,173,161)
    },7,'fulton-')
    for(let d=a+1.184;d<z;d+=2.37){
      const span=Math.min(2.371,2*(z-d))
      b.face(stem,d,x+s*.086,f+2.69,span,.297,s*HALF)
    }
    for(let d=a+2.264,i=0;d<z-1.66;d+=4.572,i++){
      if(i%3===0){
        b.box('base',d,x+s*.064,f+1.726,.104,.755,2.828,0x775f40)
        b.face(key,d,x+s*.122,f+1.726,2.756,.689,s*HALF)
      }else{
        b.box('base',d,x+s*.078,f+2.56,.167,.74,1.38,0x455041)
        b.face(steamer(b),d,x+s*.168,f+2.58,1.317,.621,s*HALF)
        b.face(monogram,d,x+s*.094,f+2.063,.424,.421,s*HALF)
      }
    }
  }else{
    trackChevrons(ctx,a,z,x,s)
    for(const [v,h,c] of [[2.323,.043,0x524c43],[2.401,.113,0xc2ad83],[2.534,.146,0x485356],
      [2.668,.133,0xc8b682],[2.772,.049,ink]])line(v,h,c)
    const badge=mosaic(b,'229-F',220,220,(p,w,h)=>{
      p.fillStyle='#a38658';p.fillRect(0,0,w,h)
      p.fillStyle='#21323b';p.fillRect(18,18,w-36,h-36)
      serif(p,'F',110,126,152,155)
    },6,'fulton-')
    for(let d=a+.676,i=0;d<z-.31;d+=1.524,i++){
      b.box('column',d,x+s*.049,f+1.087,.12,4.416,.102,0x483e36)
      if(i%4===0)b.face(badge,d+.719,x+s*.061,f+2.541,.368,.362,s*HALF)
      if(i%7===2&&d<z-1.524)b.face(key,d+.762,x+s*.071,f+1.835,1.351,.38,s*HALF)
    }
  }
}

function ind(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,f,y}=ctx
  // Shallow concave returns along the track wall keep the long
  // continuous plum stripe and the small cut-letter tablets together.
  const arc=(d:number)=>s*.136*(1-Math.cos((d-ctx.deck.d)*.039))
  const name=mosaic(b,'A38-cut-letter',776,144,(p,w,h)=>{
    p.fillStyle='#141616';p.fillRect(0,0,w,h)
    for(const [i,c] of [...'FULTON'].entries())label(p,c,(i+.5)*w/6,h*.529,119,115,'#f7f2e7','center',600)
  },144,'fulton-')
  b.sweep(porcelain(b),a,z,[[x,-.454,.414],[x,f,.683],[x,f+1.626],[x,y,.609]],0xf1ede3,1.8288,1.49,arc)
  for(const [h,t,color] of [[1.917,.049,0x232126],[2.111,.322,0x776081],[2.294,.046,0x28252b]]){
    b.sweep(porcelain(b),a,z,[[x+s*.025,f+h-t/2],[x+s*.025,f+h+t/2]],color,1.8288,1.524,arc)
  }
  for(let d=a+2.44;d<z-.61;d+=4.8768)b.face(name,d,x+arc(d)+s*.052,f+1.778,.952,.182,s*HALF)
  for(let d=a+2.05;d<z-.42;d+=13.716)b.box('base',d,x+arc(d)+s*.03,f+.222,.102,3.481,.086,blue)
}

function header(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,id,f,y,deck}=ctx
  const d=(a+z)/2
  const high=id==='M22'&&!deck.uptown
  const routes=id==='M22'?high?'AC23':'AC45':'ACJZ23'
  const key=wayfinding(b,id==='M22'?high?'William Street':'Fulton Center':'Transfers',routes)
  const sign=(at:number,k:string,width:number)=>{
    b.box('rubber',at,x+s*.036,f+2.614,.11,.432,width+.042,ink)
    b.face(k,at,x+s*.098,f+2.614,width,.404,s*HALF)
    for(const j of [-1,1])b.box('column',at+width*.369*j,x+s*.036,f+3.101,.047,.86,.053,ink)
  }
  b.box('column',d,x,y-.187,.292,.378,z-a,0x536361)
  for(const at of [a,z])b.box('steel',at,x,f+hallHeight/2,.198,hallHeight,.128,0xa59781)
  if(id==='M22'){
    sign(d,connector(b,'to-A38',0,true),2.464)
    sign(d-2.797,connector(b,high?'to-229':'to-418'),2.53)
    sign(d+2.797,high?wayfinding(b,'A/C','','EL719'):gateArrow(b,'Fulton St & Nassau St',0,false),2.572)
    return
  }
  for(let d=a+2.801,i=0;d<z-1.76;d+=11.24,i++)sign(d,i%2===0?key:wayfinding(b,'Exit Fulton St & Broadway'),3.482)
}

export function fultonWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  if(!fultonLines.has(ctx.b))return false
  if(ctx.id==='A38'){ind(ctx,x,s,a,z);return true}
  const {deck,north,id}=ctx
  if(id==='M22'&&s===deck.inward)return false
  const draw=(a:number,z:number)=>{
    if(z-a<.03)return
    if(id==='M22')atlasWall(ctx,x,s,a,z)
    else traditional(ctx,x,s,a,z)
  }
  const cuts=doorways(id,deck.uptown).map(([lo,hi])=>{
    const u=deck.d+north*lo,v=deck.d+north*hi
    return {a:Math.min(u,v),z:Math.max(u,v),name:''}
  })
  if(id==='418'){
    const at=deck.d-68.242*north
    cuts.push({a:at-6.25,z:at+6.25,name:deck.uptown?'Maiden Lane & Broadway':'Cortlandt St & Broadway'})
  }
  let start=a
  for(const q of cuts.sort((a,b)=>a.a-b.a)){
    draw(start,q.a)
    if(q.name)fareControl(ctx,{...q,x,s,street:q.name,upper:true,lanes:4})
    else header(ctx,x,s,q.a,q.z)
    start=q.z
  }
  draw(start,z)
  return true
}

export function nearFultonDoor(ctx:BayContext,d:number){
  if(!fultonLines.has(ctx.b))return false
  const u=(d-ctx.deck.d)*ctx.north
  if(ctx.id==='M22'&&!ctx.deck.uptown&&u< -72)return true
  return doorways(ctx.id,ctx.deck.uptown).some(([a,z])=>u>a-1.72&&u<z+1.72)||
    ctx.id==='418'&&Math.abs(u+68.242)<7.42
}
