// New drawings for the station-specific window groups. Only the first
// two use heavy lead cames. The etched orbit studies and laminated
// neighborhood views use larger uninterrupted areas of colour.
import {MeshStandardMaterial} from 'three'
import type {Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {mobile} from '../ios.ts'
import type {Ctx} from './nyc-sign-graphics.ts'
import {studio,facets,type Studio,gold,sun,red,pink,violet,sea,blue,night,snow,leaf,fir,lead} from './jerome-facets.ts'

const wheel=[night,violet,pink,red,gold,sun,leaf,fir,sea,blue]
function portrait(p:Ctx,{poly,oval,stem,fade,rect}:Studio,i:number,wide:boolean){
  const skin=['#f6b87d','#995536','#d79065','#624341','#f2d4b9','#c07854']
  const hair=[night,'#442520',lead,'#7f321f',gold,snow]
  const k=i%6
  fade(wheel[(i+1)%10],wheel[(i+6)%10])
  for(let j=0;j<18;j++){
    const a=j*Math.PI/9
    const at=(t:number)=>[150+241*Math.cos(t),152+237*Math.sin(t)]
    poly(wheel[(i*3+j)%10],150,152,...at(a),...at(a+.356))
  }
  p.save()
  if(wide){p.translate(68,0);p.scale(.548,1)}
  poly(wheel[(i+5)%10],-42,301,42,236,126,206,182,206,249,239,351,301)
  poly(skin[k],115,177,98,225,155,259,211,227,185,169)
  for(let j=0;j<3;j++)stem(j%2?red:gold,6,91,222+11*j,149,246+11*j,216,223+11*j)
  oval(skin[k],151,136,82,85)
  oval(skin[k],150,124,80,91)
  for(const s of [-1,1]){
    const x=149+s*34
    oval(snow,x,128,19,8,.11*s)
    oval(lead,x+(i%3-1)*6,128,6,8)
    stem(hair[k],5,x-22,110+4*s,x,102,x+22,112-4*s)
  }
  poly(skin[(k+1)%6],147,130,136,157,159,159)
  poly('#9f343b',121,179,148,175,180,179,155,193,137,191)
  const c=hair[k]
  if(k===0||k===5){
    for(let j=0;j<11;j++)for(const s of [-1,1]){
      const x=150+s*(56+j*5.17)
      stem(c,5,150+s*j*3,37-j*1.5,x,99-j*4,x+s*17,146,x+s*8,192+(j%3)*11)
    }
  }else{
    for(let j=0;j<14;j++){
      const t=j*Math.PI/13
      oval(c,150+81*Math.cos(t),95-56*Math.sin(t),24,23)
    }
  }
  if(i%3===0)for(const s of [-1,1]){
    rect('#2c426185',149+s*35-29,106,58,40)
    stem(gold,4,149,112,149+s*61,112)
  }
  if(i%3===1)stem(wheel[i%10],14,53,91,92,66,191,53,238,79)
  p.restore()
}

function hands(g:Studio,i:number){
  const {poly,rect,oval,stem,fade}=g
  fade(wheel[i%10],wheel[(i+5)%10])
  const c=[gold,sea,leaf,pink,violet,sun,red,fir][i%8]
  for(let j=0;j<12;j++){
    const t=j*Math.PI/6
    stem(wheel[(i+j)%10],22,150,145,150+205*Math.cos(t),145+201*Math.sin(t))
  }
  const s=i%2?1:-1
  for(const x of [10,290])rect(i%2?blue:gold,x-9,0,18,300)
  for(const y of [9,291])rect(i%2?pink:leaf,0,y-9,300,18)
  const heights=[76,42,30,54]
  for(let j=0;j<4;j++){
    const x=145+s*(j-1.5)*32,u=x+s*(j-1.5)*13
    stem(c,25,x,172,u,heights[j])
  }
  stem(c,29,145+46*s,197,145+94*s,131)
  poly(c,84,142,111,128,196,133,217,196,194,240,190,278,102,278,107,237,82,201)
  oval(wheel[(i+7)%10],150,193,32)
  if(i%3){
    poly(i%2?sun:snow,150,167,176,188,151,220,124,192)
  }else{
    const points:number[]=[]
    for(let t=0;t<12;t+=.31)points.push(150+2*t*Math.cos(t),193+2*t*Math.sin(t))
    stem(lead,3,...points)
  }
}

function orbits(p:Ctx,g:Studio,i:number){
  const {fade,rng,oval,stem,poly}=g
  fade(i%2?'#89bfe6':'#c9d8c9',i%2?'#f8efc7':'#e4f4ec')
  for(let n=0;n<79;n++){
    const x=rng()*300,y=rng()*300,r=rng()*7.8
    p.fillStyle=rng()>.5?'#286a9979':'#efdc3476'
    p.beginPath();p.arc(x,y,r,0,2*Math.PI);p.fill()
  }
  p.lineWidth=.8
  const disk=(x:number,y:number,r:number,phase:number)=>{
    const rings=r>90?7:4
    oval('#ead944',x,y,r)
    for(let f=0;f<rings;f++){
      const m=(f+2)*6
      for(let j=0;j<m;j++){
        const pt=(t:number,k:number)=>{
          const a=(j+t)*2*Math.PI/m+phase+.16*f,u=r*(f+k)/rings
          return [x+Math.cos(a)*u,y+Math.sin(a)*u]
        }
        poly([blue,night,'#4383a1','#468e7e'][(i+f)%4],...pt(.5,0),...pt(0,1),...pt(1,1))
      }
    }
  }
  const x=i%2?14:286,y=76+(i%4)*42,r=102+(i%3)*29
  const u=300-x,v=230-i%5*33
  for(const k of [-1,1])stem(night,1,x,y+k*r*.893,u,v+k*41)
  disk(x,y,r,i);disk(u,v,48,i*.88)
  p.lineWidth=2;oval(i%2?sun:sea,x,y,r*.19)
}

function trails(p:Ctx,g:Studio,i:number){
  const {building,fade,oval,stem,poly,rect,rng}=g
  p.lineWidth=1.56
  fade(['#a6dcf5','#efc44a','#24234d','#53679b','#ffdb6a','#bdcbdf'][i],'#f4daba')
  for(let n=0;n<12;n++){
    p.fillStyle=i===2?'#8978a558':'#fffcf4aa'
    p.beginPath();p.ellipse(rng()*300,rng()*93,24+75*rng(),9+28*rng(),-.27,0,2*Math.PI);p.fill()
  }
  if(i<2){
    for(let j=0;j<4;j++)building(j*83-8,51+(j*7+i*3)%4*19,87,['#d8b794','#8a574e',snow,'#c3ae9d'][j])
    rect('#6e5747',2,157,291,76)
    rect('#ab392d',0,119,300,41)
    p.fillStyle=snow;p.font='bold 26px Arial';p.textAlign='center'
    p.fillText(i?'JEROME AVENUE':'NEIGHBORHOOD MARKET',150,151,286)
    for(let j=0;j<12;j++){
      const x=25*j
      poly(j%2?red:snow,x,159,x+25,159,x+31,179,x-4,179)
      rect(j%3?night:'#84a19e',x+2,179,22,47)
    }
    rect('#554c46',0,239,300,64)
    if(!i){
      poly('#276f68',14,236,53,231,78,203,155,203,191,229,231,241,234,266,13,266)
      poly('#d6ece8',74,227,86,209,151,209,171,227)
      for(const x of [52,192]){oval(lead,x,264,17);oval('#9d9e91',x,264,8)}
    }else{
      for(let j=0;j<5;j++){
        const x=43+j*51
        stem(lead,9,x,272,x+8,231,x-5,280)
        oval(wheel[j+2],x,222,12,19);oval('#825a49',x,199,8)
      }
    }
  }else if(i<4){
    const ivory=i===2?'#ece3c5':'#b76952'
    rect(ivory,17,120,266,180)
    for(const x of [52,246]){
      rect(ivory,x-27,76,54,224)
      poly('#59596f',x-31,76,x,11,x+31,76)
      for(const u of [-11,11])rect(night,x+u-6,94,12,41)
      for(const y of [83,151,219])rect(snow,x-31,y,62,6)
    }
    poly(ivory,81,125,150,62,219,125)
    oval('#475585',150,144,34)
    for(let j=0;j<12;j++)oval(gold,150+22*Math.cos(j*.524),144+22*Math.sin(j*.524),6)
    oval('#76423a',150,237,47,57)
    rect('#76423a',103,237,94,65)
    rect('#312d37',128,231,44,71)
  }else{
    poly('#729e60',0,161,137,109,300,155,300,300,0,300)
    stem('#e2c486',42,i===4?78:232,317,142,232,i===4?246:73,162)
    for(const x of (i===4?[42,94,272]:[33,212,271])){
      const y=169+97*rng()
      stem('#624934',9,x,y,x+13,76)
      for(let j=0;j<164;j++){
        const a=rng()*6.28,r=rng()*67
        p.fillStyle=['#558752','#264d3f','#bdd056','#407d63'][j%4]
        p.beginPath();p.ellipse(x+r*Math.cos(a),88+r*Math.sin(a),rng()*16,9,0,0,2*Math.PI);p.fill()
      }
    }
  }
  for(let j=0;j<2500;j++){
    p.fillStyle=j%2?'#ffffff27':'#2514321c'
    p.fillRect(rng()*300,rng()*300,1+rng()*3,1+rng()*4)
  }
}

function fordham(p:Ctx,g:Studio,i:number){
  const {poly,rect,fade,rng}=g
  fade('#94afbd',snow)
  for(const t of [56,117,182,243])rect('#627072',0,t,300,2)
  const ring=(a:number,r:number)=>{
    const q=r+17*Math.cos(a*(i+1)+i)+6*Math.cos(a*7)
    return [150+q*Math.cos(a),150+.943*q*Math.sin(a)]
  }
  const edge=Array.from({length:128},(_,j)=>ring(j*Math.PI/64,119))
  poly(lead,...edge.flat())
  p.lineWidth=1.6
  for(let n=0;n<292;n++){
    const t=n*.02154,[x,y]=ring(t,116),[u,v]=ring(t+.073,74+rng()*27)
    p.strokeStyle=[red,leaf,'#fca462',fir][n%4]
    p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.stroke()
  }
  rect(['#c9eff0',gold,blue,sun,red,sea][i],68,78,164,144)
  p.save();p.beginPath();p.rect(69,79,162,142);p.clip()
  for(let j=0;j<11;j++){
    p.fillStyle=wheel[(j+i)%10];p.beginPath()
    const x=88+rng()*122,y=95+rng()*113
    p.moveTo(x,y)
    p.bezierCurveTo(x-86,y-58,x+92,y-32,x+29,y+11)
    p.bezierCurveTo(x-41,y+61,x+8,y+44,x,y)
    p.fill()
  }
  p.restore()
}

function street(p:Ctx,g:Studio,i:number){
  const {rect,oval,stem,fade}=g
  fade('#576065','#e1ecec')
  p.lineWidth=1.4
  for(let n=0;n<8;n++)rect(n%2?'#494f53':'#565154',n*41,0,39,87)
  for(let j=0;j<4;j++){
    const x=33+j*81-15*Math.sin(i*3+j),h=89+44*Math.cos(i*.45+j),y=274-j%2*47
    const c=j%2?'#1a242b':'#322d2e'
    oval('#3c4247',x-28,y+9,61,11,-.42)
    const person=(color:string,t:number)=>{
      oval(color,x+t,y-h*1.51,h*.135,h*.16)
      oval(color,x+t,y-h,h*.265,h*.427)
      for(const s of [-1,1]){
        stem(color,h*.122,x+s*h*.22+t,y-h*1.231,x+s*h*.347+t,y-h*.68)
        stem(color,h*.173,x+s*h*.1+t,y-h*.706,x+s*h*(.183+.129*Math.cos(j+i))+t,y)
      }
    }
    p.save();p.strokeStyle=snow;person(snow,3.33);p.restore();person(c,0)
  }
}

export function localGlass(b:Batch,id:string,i:number,wide=false){
  const key='jerome-window-'+id+'-'+i
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=b.kit.keep(canvasMap(wide?428:312,wide?263:399,(p,w,h)=>{
    const seed=8671+i*37+Number(id)*13
    p.save();p.scale(w/300,h/300)
    const g=studio(p,seed)
    if(id==='411')portrait(p,g,i,wide)
    if(id==='410')hands(g,i)
    if(id==='409')orbits(p,g,i)
    if(id==='408')trails(p,g,i)
    if(id==='407')fordham(p,g,i)
    if(id==='406')street(p,g,i)
    if(id==='411'||id==='410')facets(p,seed,false)
    p.restore()
  },mobile?.5:1))
  b.kit.set(key,new MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.611,roughness:.36}))
  return key
}
