// Fifth Avenue–53 Street. The two decks have distinct ceilings and
// fittings. The raised gallery has a nearly continuous illuminated frieze.
import {postPair} from './nyc-sign-placement.ts'
import {HALF,PI,type Batch,type ProfilePoint} from './geometry.ts'
import {center,slab} from './atlas-sas-layout.ts'
import {plate,label} from './union-signs.ts'
import {porcelain} from './bmt-ceramic.ts'
import type {BayContext} from './nyc-bay.ts'

export const fifthPort={start:61.602,foot:80.593}
export const fifthCrown=2.207
const red=0xbb1727,iron=0x403e3a,steel=0x84847d
const cases=71
type Bounds={left:number;right:number;index?:number}
export function fifthLift(q:Bounds,x:number){
  if(q.index===1)return 0
  const t=(x-q.left)*2/(q.right-q.left)-1
  return fifthCrown*Math.sqrt(Math.max(0,1-t*t))
}

function title(b:Batch){
  return plate(b,'atlas-fifth-title',1260,126,(p,w,h)=>{
    p.fillStyle='#ba202a';p.fillRect(0,0,w,h)
    label(p,'Fifth Avenue/53 Street',w/2,h*.557,106,w-34,'#ffffff','center')
    for(let j=0;j<15;j++){
      p.fillStyle='#5d111432';p.fillRect(j*w/14-1,0,2,h)
      p.fillStyle='#fff8e547';p.fillRect(j*w/14+1,0,1,h)
    }
  })
}

function direction(b:Batch,right:boolean){
  return plate(b,'atlas-fifth-arrow-'+right,708,261,(p,w,h)=>{
    p.fillStyle='#111315';p.fillRect(0,0,w,h)
    const words=right?['Fifth Avenue  →','←  Madison Avenue']:['←  Fifth Avenue','Madison Avenue  →']
    for(const [i,line] of words.entries())label(p,line,w/2,h*(.266+i*.486),82,w-31,'#faf9f5','center')
  })
}

// Original display studies use transit symbols, geometrics and abstract
// printing tools. Museum pictures are never loaded into the scene.
function exhibit(b:Batch,i:number){
  const n=i%19
  return plate(b,'atlas-fifth-lightbox-'+n,576,528,(p,w,h)=>{
    const colors=['#d84635','#efb833','#40678b','#2f3030','#eee7d4','#907870','#388878']
    const color=(k:number)=>colors[(n+k)%colors.length]
    const ink='#202022',pearl='#f8f2e4'
    p.fillStyle=n%3===0?ink:pearl;p.fillRect(0,0,w,h)
    const circle=(x:number,y:number,r:number,c:string)=>{
      p.fillStyle=c;p.beginPath();p.arc(x,y,r,0,PI*2);p.fill()
    }
    const name=['The subway','The city in type','Wayfinding','The printed line','New York','Colour and contrast']
    switch(n%6){
      case 0:
        for(let i=0;i<4;i++){
          circle(108+(i%2)*183,185+Math.floor(i/2)*185,83,color(i+2))
          label(p,['A','E','F','1'][(n+i)%4],108+(i%2)*183,190+Math.floor(i/2)*185,143,136,pearl,'center')
        }
        for(let j=0;j<25;j++){
          p.fillStyle='#aaa6a0';p.fillRect(404,99+j*15,j%6===5?99:140,5)
        }
        break
      case 1:
        label(p,['R','5','B'][Math.floor(n/6)],w*.463,h*.614,477,407,ink,'center')
        for(let i=0;i<7;i++){
          p.fillStyle='#d5372f7a';p.fillRect(32,96+59*i,506,2)
          p.fillRect(67+i*67,87,2,386)
        }
        break
      case 2:
        p.fillStyle=ink;p.fillRect(0,79,w,388)
        for(let i=0;i<3;i++){
          p.fillStyle=i===1?'#c72823':'#fdfaf4';p.fillRect(23,94+114*i,w-46,5)
          label(p,['→  Fifth Avenue','Exit  ↑','Trains  ↓'][i],34,149+114*i,61,w-68,i===1?'#e83e30':pearl)
        }
        break
      case 3:
        for(let j=0;j<6;j++){
          p.strokeStyle=color(j);p.lineWidth=16
          p.beginPath();p.moveTo(75+j*25,483);p.lineTo(75+j*25,361)
          p.lineTo(302+j*24,131);p.lineTo(302+j*24,86);p.stroke()
        }
        for(let i=0;i<4;i++)circle(96+i*92,419-i*81,14,pearl)
        break
      case 4:
        for(let i=0;i<12;i++){
          const height=87+229*Math.sin(1.78*i+n)**2
          p.fillStyle=color(i);p.fillRect(i*48,h-height,48,height)
          for(let j=0;j<height/26-1;j++)for(const x of [7,24]){
            p.fillStyle=pearl;p.fillRect(i*48+x,h-21-25*j,9,14)
          }
        }
        break
      default:
        for(let j=0;j<6;j++)for(let i=0;i<8;i++){
          circle(42+i*70,119+j*67,31,color(i+2*j))
          circle(54+i*70,129+j*67,14,color(i+j+3))
        }
    }
    label(p,name[n%6],21,42,42,w-96,n%3===0?pearl:ink)
    label(p,String(n+1).padStart(2,'0'),w-16,39,29,62,n%3===0?pearl:ink,'right')
  })
}

export function fifthWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,deck,f,y}=ctx
  const lower=deck.level===1
  const tile=porcelain(b)
  const port=fifthPort
  const row=(lo:number,hi:number)=>{
    const start=Math.max(a,deck.d+lo),end=Math.min(z,deck.d+hi)
    if(end<start+.001)return
    const tone=0xf8f6eb
    b.sweep(tile,start,end,[[x,f],[x,f+.93],[x,y]],tone,3.254)
    b.sweep('base',start,end,[[x+s*.013,f],[x+s*.013,f+.109]],iron)
    b.sweep(tile,start,end,[[x+s*.018,f+2.345],[x+s*.018,f+2.681]],red,3.658)
    const panel=title(b)
    for(let i=-5;i<=5;i++){
      const d=deck.d+i*13.276
      if(d<start+1.821||d>end-1.821)continue
      b.face(panel,d,x+s*.028,f+2.517,3.151,.318,s*HALF)
      if(lower){
        const code=d+6.286
        if(code>end-.82)continue
        b.sweep(tile,code-.839,code+.839,[[x+s*.014,f],[x+s*.014,f+2.374]],red,3.259)
        b.face(direction(b,true),code,x+s*.034,f+1.913,1.39,.508,s*HALF)
      }
    }
  }
  row(-130,-port.foot)
  row(-port.start,port.start)
  row(port.foot,130)
  if(lower)return
  // Eight tiled divisions interrupt the 400-foot exhibit wall.
  const gap=1.633,span=121.92
  const width=(span-gap*8)/cases
  const slots=[8,8,7,9,7,9,7,8,8]
  const light=x+s*.269
  const start=Math.max(a,deck.d-span*.5),end=Math.min(z,deck.d+span*.5)
  if(end>start){
    b.sweep('steel',start,end,[[x,f+2.696],[light,f+2.696],[light,f+2.835]],steel)
    b.sweep('lamp',start,end,[[x+s*.083,f+2.684],[light,f+2.684]],0xfff9ee)
  }
  let d=deck.d-span*.5,index=0
  for(const [i,n] of slots.entries()){
    if(i){
      if(d>=a&&d+gap<=z){
        b.sweep(tile,d,d+gap,[[x+s*.013,f],[x+s*.013,f+2.346]],red,3.297)
        b.face(direction(b,true),d+gap*.5,x+s*.029,f+1.898,1.321,.488,s*HALF)
      }
      d+=gap
    }
    for(let j=0;j<n;j++,d+=width,index++){
      if(d<a||d+width>z)continue
      const p=d+width*.5
      b.box('column',p,x+s*.031,f+1.536,.073,1.552,width-.006,0x36383a)
      const art=ctx.north>0?index:cases-1-index
      b.face(exhibit(b,art),p,x+s*.081,f+1.556,width-.051,1.453,s*HALF)
      b.box('steel',p,x+s*.087,f+.782,.064,.044,width,steel)
      b.box('glass',p,x+s*.095,f+1.55,.016,1.493,width-.049,0xe0e4dc)
    }
  }
}

function lowerPiers(ctx:BayContext){
  const {b,deck,f,y,blocks}=ctx
  const {left,right,inward:s}=deck
  const x=(s>0?left:right)+s*1.012
  const shade=0x82353e
  for(let i=-20;i<=20;i++){
    const d=deck.d+4.572*i
    if(d<deck.a+1.148||d>deck.z-1.148)continue
    if(ctx.openings.some(o=>o.l<x+.52&&o.r>x-.52&&o.a<d+.53&&o.z>d-.53))continue
    b.box('column',d,x,center(f,y),.273,y-f,.056,shade)
    for(const k of [-1,1]){
      b.box('column',d,x+k*.164,center(f,y),.053,y-f,.362,shade)
    }
    if(i%2===0)postPair(b,deck.panels.pole,d,x,f+1.692,.362,.345)
    b.box('column',d,x,y-.243,.512,.234,.544,shade)
    b.box('cement',d,x,f+.111,.424,.222,.426,0x9d9587)
    blocks.push({a:d-.227,z:d+.227,l:x-.216,r:x+.216})
  }
}

export function fifthRoof(ctx:BayContext){
  const {b,y,deck,plan:{a,z,left:l,right:r}}=ctx
  const {inward:s,level}=deck
  const lower=level===1
  const roof=(x:number)=>y+fifthLift({left:l,right:r,index:level},x)
  const holes=ctx.openings.filter(o=>o.opening!=='down')
  const arch=Array.from({length:51},(_,i)=>center(l,r)-Math.cos(Math.PI*i/50)*(r-l)*.5)
  slab({a,z,l,r},holes,(lo,hi,left,right)=>{
    if(lower){
      b.sweep('cement',lo,hi,[[left,y],[right,y]],0xc1bcad)
      for(let d=lo+.22;d<hi;d+=1.524){
        b.box('column',d,center(left,right),y-.153,right-left,.296,.206,0xa89d8e)
        b.box('column',d,center(left,right),y-.303,right-left,.051,.337,0x928677)
      }
    }else{
      const xs=[left,...arch.filter(x=>x>left+.001&&x<right-.001),right]
      const shell:ProfilePoint[]=xs.map(x=>[x,roof(x)])
      b.sweep('steel',lo,hi,shell,0xc7c7be,1.566)
      for(let j=1;j<xs.length;j++){
        const u=xs[j-1],v=xs[j]
        const edge=u+(v-u)*.14
        b.sweep('column',lo,hi,[[u,roof(u)-.017],[edge,roof(u)*.86+roof(v)*.14-.017]],0x424443,1.829)
        if(lo===a||hi===z)for(const d of [lo,hi]){
          if(d!==a&&d!==z)continue
          const h=Math.max(roof(u),roof(v))-y
          b.box('cement',d,center(u,v),y+h*.5,v-u+.012,h+.04,.122,0x585651)
        }
      }
    }
    const edge=s>0?deck.left:deck.right
    for(const u of [edge+s*.193,edge+s*3.19]){
      if(u<left+.141||u>right-.141)continue
      const h=lower?y-.436:roof(u)-.151
      b.sweep('steel',lo,hi,[[u-.138,h],[u-.138,h+.142],[u+.138,h+.142],[u+.138,h]],iron)
      b.sweep('lamp',lo,hi,[[u-.091,h-.023],[u+.091,h-.023]],0xfff8e9)
      for(let d=lo+.833;d<hi;d+=1.524)b.box('steel',d,u,h+.064,.297,.196,.071,0x746f62)
    }
  })
  if(lower)lowerPiers(ctx)
}
