import type {BayContext} from './nyc-bay.ts'
import type {Wall} from './atlas-wall.ts'
import {porcelain,serif} from './bmt-ceramic.ts'
import {collegeTablet,cornice,crest} from './broadway-local-north-art.ts'
import {HALF} from './geometry.ts'
import {plate} from './union-signs.ts'
import {flushPanel} from './nyc-sign-placement.ts'

// The central number is set on three oversize white tiles. Ordinary
// rectangular, staggered tiles return above and below the inscription.
export function numberPier(ctx:BayContext,d:number,x:number,width:number){
  const {b,id,f,y}=ctx
  const n=id==='113'?'157':id==='114'?'145':id==='117'?'116':id==='118'?'110':'103'
  const key=plate(b,'broadway-pier-'+n,252,1360,(p,w,h)=>{
    p.fillStyle='#86837c';p.fillRect(0,0,w,h)
    const tile=(x:number,y:number,u:number,v:number)=>{
      p.fillStyle='#ddd8d1';p.fillRect(x+.7,y+.7,u-1.2,v-1.2)
      p.fillStyle='#f7f4ec';p.fillRect(x+1.4,y+1.9,u-2,v-2.6)
    }
    for(let row=0;row<40;row++){
      if(row>=22&&row<=25)continue
      for(let i=0;i<5;i++)tile(-31.5*(row%2)+i*63,row*34,63,34)
    }
    p.font='900 116px Futura,"Arial Black",sans-serif'
    if(id==='113'||id==='114'){
      p.fillStyle=id==='114'?'#909aa8':'#ab926a';p.fillRect(0,0,w,108)
      p.fillStyle='#24232030'
      for(let x=0;x<w;x+=9)p.fillRect(x,0,1.58,108)
      for(let y=0;y<108;y+=9)p.fillRect(0,y,w,1.58)
    }
    p.textAlign='center';p.textBaseline='middle'
    for(let i=0;i<3;i++){
      tile(i*84,748,84,136)
      p.fillStyle='#1a1918';p.fillText(n[i],42+84*i,821,71)
    }
  })
  const height=y-.336-f-.248,mid=f+.248+height/2
  b.box('cement',d,x,f+.124,width+.016,.248,width+.016,0x656359)
  b.box('base',d,x,mid,width,height,width,0xdad8d1)
  b.box('stone',d,x,y-.361,width+.084,.13,width+.088,0xe0d5c4)
  for(const k of [-1,1]){
    const u=k*(width/2+.005)
    b.face(key,d,x+u,mid,width,height,k*HALF)
    flushPanel(b,key,d,x,mid,width,height,u)
  }
}

// Railrider's Throne, downtown platform, 116 St. A steel seat with an
// open, diamond-pattern back and a bent rod crown.
export function throne(ctx:BayContext){
  const {deck,b,north,f,blocks}=ctx
  const d=deck.d-41.148*north,s=-deck.inward,x=s<0?deck.right:deck.left
  const dark=0x353330,edge=0x756856
  const bar=(v:number,u:number,h:number,length:number,width:number,height:number,c=dark)=>
    b.box('steel',d+s*v,x+s*u,f+h,width,height,length,c)
  const point=(v:number,u:number,h:number)=>b.coord(d+s*v,x+s*u,f+h)
  for(const k of [-1,1]){
    for(const u of [.197,.282])bar(.327*k,u,.986,.052,.049,1.972)
    bar(.326*k,.851,.371,.05,.055,.742)
    bar(.326*k,.545,.749,.057,.649,.037,edge)
    bar(.326*k,.294,.224,.059,.218,.062)
    bar(.326*k,.783,.059,.059,.191,.062)
  }
  for(let i=-3;i<=3;i++)bar(i*.092,.57,.454,.081,.618,.045)
  for(const h of [.431,1.925])bar(0,.25,h,.692,.094,.054,edge)
  for(let i=0;i<3;i++)for(const k of [-1,1])for(const j of [-1,1]){
    const h=.716+i*.477
    b.rod('steel',point(0,.249,h+.239*k),point(.158*j,.249,h),.036,dark,.045)
  }
  for(let i=0;i<4;i++){
    const l=-.333+i*.195,r=l+.276
    const v=.224+i*.015,a=1.965+(i%2)*.084
    for(const k of [-1,1]){
      const v1=k>0?r:l,v2=(l+r)/2
      b.rod('steel',point(v1,v,a+.154),point(v2,v-.089,a),.022,dark)
      b.rod('steel',point(v1,v,a+.154),point(v2,v+.089,a+.325),.022,dark)
    }
  }
  for(const k of [-1,1])
    b.rod('steel',point(.328*k,.238,1.946),point(.389*k,.225,2.141),.024,dark)
  const plaque=plate(b,'broadway-throne',430,298,(p,w,h)=>{
    p.fillStyle='#25272b';p.fillRect(0,0,w,h)
    p.fillStyle='#f6e1b5';p.font='bold 34px Arial';p.fillText('Michelle Greene',19,63)
    p.font='italic 30px Georgia';p.fillText('Railrider’s Throne',19,130)
    p.font='24px Arial';p.fillText('1991',19,169);p.fillText('MTA Arts & Design',19,268)
  })
  b.face(plaque,d-.723*s,x+s*.077,f+1.819,.374,.257,s*HALF)
  b.face('shadow',d,x+s*.51,f+.011,1.281,1.119,0,0xffffff,-HALF)
  blocks.push({a:d-.42,z:d+.42,l:Math.min(x,x+s*.932),r:Math.max(x,x+s*.932)})
}

function southWall(w:Wall,college:boolean){
  const {ctx:{b},face,bays,line}=w
  for(const h of [.798,2.774])
    line(h,h+.086,college?0x4a75a6:0xa1715b,.043,porcelain(b,true))
  const number=plate(b,'broadway-south-'+(college?116:110),348,173,(p,u,h)=>{
    p.fillStyle='#161914';p.fillRect(0,0,u,h)
    serif(p,college?'116':'110',174,91,151,311,'#fcf8eb')
  })
  bays(4.572,(d,i,free)=>{
    if(!free)return
    if(i%2===0)face(number,d,1.966,.462,.226,.059)
    else if(i%5===-1)w.name(d,1.849,2.118)
  })
}

export function northWall(w:Wall){
  const {ctx:{id,b,y,f,deck,north},x,s,a,z,bays,box,face,line}=w
  if(id!=='117'&&id!=='118')return false
  const college=id==='117',tile=porcelain(b,true),pitch=4.572
  const mold=college?0x7e989f:0x486654,band=college?0x4f76a2:0x9b6555
  line(-f-.45,y-f+.18,0x514e46,0,'liner')
  line(-.421,.647,0xb28545,.033,tile,1.8288)
  line(.647,y-f+.013,0xfff9eb,.022,tile,1.8288)
  for(const h of [.158,.527,.608])line(h,h+.036,0x8c683a,.045,'stone')
  if(((a+z)/2-deck.d)*north < -7*pitch){
    southWall(w,college)
    return true
  }
  for(const h of [.788,2.796])line(h,h+.084,band,.038,tile)
  line(college?2.955:2.867,3.207,college?0x829194:0xc6a661,.06,tile)
  for(const [h,t,v] of [[3.149,.055,.097],[3.204,.214,.117],[3.418,.041,.141],[3.459,.103,.165]])
    line(h,h+t,mold,v,'stone')
  const name=collegeTablet(b,college),cap=cornice(b,college)
  const arrow=plate(b,'broadway-north-arrow-'+s*north,640,98,(p,u,h)=>{
    p.fillStyle='#151619';p.fillRect(0,0,u,h)
    serif(p,s*north>0?'←  116ᵀᴴ ST':'116ᵀᴴ ST  →',u/2,53,83,594,'#fcf7df')
  })
  bays(pitch,(d,i,free,width)=>{
    if(width>.44)face(cap,d,3.306,width-.008,.224,.127)
    if(!free)return
    for(const k of [-1,1]){
      const v=d+k*(college?.394:.692)
      box(tile,v,1.815,.086,1.817,.031,band,.042)
      for(const h of [.893,2.764]){
        box(tile,v,h,.263,.086,.031,band,.046)
        box(tile,v+.092*k,h>2?h-.081:h+.081,.084,.087,.031,band,.043)
      }
      if(!college){
        box(tile,d+k*.319,1.512,.085,2.042,.062,0xccb076,.031)
        box(tile,d+k*.254,.864,.213,.116,.041,0xccb076,.034)
      }
    }
    const tint=college?0x657e81:0x334835
    box(tile,d,1.54,college?.134:.123,2.111,.078,college?0x4d78a9:0xccb076)
    box('stone',d,2.963,1.265,1.083,.115,tint,.084)
    face(crest(b,college,college&&i%2===0),d,2.963,1.251,1.068,.15)
    if(college){
      box('stone',d,2.334,.998,.201,.093,mold,.056)
      for(const j of [-1,1]){
        b.box('steel',d+.361*j,x+s*.123,f+2.339,.038,.113,.104,0xcd9d4f)
      }
    }
    const c=d+2.286*north
    if(c-1.57<a||c+1.57>z)return
    if(i%3===0||i===-1){
      const length=college?2.689:2.955
      box(tile,c,2.832,length+.361,.282,.086,college?0x4274a0:0xc5aa72)
      face(name,c,2.392,length,length*392/936,.101)
      if(college&&i%6===0)face(arrow,c,1.639,1.375,.209,.071)
    }else if(i%4===1)w.name(c,1.873,2.418)
  })
  return true
}
