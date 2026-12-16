import {bridgeSite} from '../nyc-ind-west.ts'
import {type Batch,HALF} from './geometry.ts'
import {type Layout,roomFrame} from './hub-plan.ts'
import {at,box,run} from './hub-room.ts'
import {linkHall,paidHall} from './hub-paid.ts'
import {accessBay} from './union-stairs.ts'
import {houseStair} from './fort-george-tunnel.ts'
import {porcelain} from './bmt-ceramic.ts'
import {plate,label} from './union-signs.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {drawBullet} from '../nyc-brand.ts'

const {u,v,h,angle}=bridgeSite.tracks.A07
export const platform=roomFrame(u,v,h,angle),mezz={...platform,h:h+3.876}
export const mall={...mezz,h:bridgeSite.street},tunnel={...mezz,h:mezz.h+1.046}
const y=3.061,blue=0x174271,black=0x242930
const center=2.53,width=4.552,terminal=184.708,foot=188.457,head=198.923
export const busStair=89.57
export function bridgeSign(b:Batch,up:boolean){
  return plate(b,'ind-gwb-'+up,1296,188,(p,w,h)=>{
    p.fillStyle='#123464';p.fillRect(0,0,w,h)
    p.fillStyle='#d7a146';p.fillRect(0,h-13,w,13)
    p.fillStyle='#fff';p.fillRect(73,45,14,92)
    p.beginPath();p.moveTo(26,77);p.lineTo(80,21);p.lineTo(134,77);p.lineTo(106,77);p.lineTo(80,51)
    p.lineTo(54,77);p.closePath();p.fill()
    if(up)label(p,'George Washington Bridge Bus Station',164,89,74,w-194)
    else{
      drawBullet(p,'A',244,87,67)
      label(p,'Subway to Downtown & Brooklyn',353,89,73,w-396)
    }
  })
}

function directory(b:Batch){
  return plate(b,'ind-gwb-arcade',621,958,(p,w,h)=>{
    p.fillStyle='#123362';p.fillRect(0,0,w,h)
    p.fillStyle='#f1b631';p.fillRect(0,0,w,21)
    label(p,'George Washington',34,91,64,w-68)
    label(p,'Bridge Bus Station',34,167,64,w-68)
    p.fillStyle='#f1b631';p.fillRect(0,231,w,9)
    for(const [j,text] of ['Bus Pavilion','Street Level','Subway'].entries()){
      const y=288+j*205
      p.fillStyle='#365c89'
      p.beginPath();p.moveTo(42,y+57);p.lineTo(163,y+6);p.lineTo(267,y+60)
      p.lineTo(147,y+113);p.closePath();p.fill()
      p.fillStyle='#c0d1e4';p.fillRect(53,y+56,166,5)
      label(p,text,292,y+44,46,w-322)
      if(j===2)drawBullet(p,'A',328,y+117,35)
      else label(p,j?'Fort Washington Av':'Buses',293,y+108,32,w-315,'#c1d3e6')
    }
  })
}

function landing(state:Layout,b:Batch){
  const delta=mall.h-tunnel.h
  const ctx=state.main.ctx[0]
  const half=1.687
  run(state,b,tunnel,()=>{
    for(const k of [-1,1]){
      const side=31.741+k*.847
      const bay=accessBay(b,(foot+head)/2,side,0,3.217,1,ctx.labels,blue,false,false,false,true)
      const down=k<0
      bay.escalator(0,1,'GWB'+(down?'1':'2'),delta,0,1.664,undefined,down,down?'No Entry':'Bus Station',head-foot)
      const comb=3/(Math.ceil(delta/.196)+6)
      const profile=(t:number)=>Math.max(0,Math.min(1,(t-comb)/(1-2*comb)))
      state.main.flights.push({ctx,o:bay.openings[0],axis:tunnel,from:tunnel.h,to:mall.h,profile})
      const sideX=31.741+k*half
      b.box('steel',(foot+head)*.5,sideX,delta/2,.095,delta,head-foot,0x626567)
      for(const j of [-1,1]){
        const d=j>0?head:foot,h=j>0?delta:0
        b.box('rubber',d,side+.627,h+.375,.142,.219,.081,black)
        b.box('light',d+j*.045,side+.627,h+.398,.077,.082,.021,k===-j?0x67df74:0xf74e42)
      }
    }
  })
  const slot=box(tunnel,foot,head,31.741-half,31.741+half)
  state.blocks.push({...slot,a:foot+.269},{...slot,z:head-.271,axis:mall})
  const walkway=box(tunnel,terminal,202.196,26.552,37.094)
  paidHall(state,b,walkway,3.779,[],[slot],[[-2,29.465,34.017]],[27.516,29.603,33.912,36.287],blue)
  paidHall(state,b,box(mall,178.93,211.334,20.161,44.813),5.472,[{...slot,axis:mall}],[],[],
    [21.612,24.122,26.714,29.128,31.845,34.527,36.917,39.652,42.241],blue)
  run(state,b,tunnel,()=>{
    for(const k of [-1,1])b.box('steel',(foot+head)/2,31.741+k*1.73,4.69,.108,2.641,head-foot,0x98a1a5)
    b.box('base',foot,31.741,4.696,3.467,2.638,.117,0xa8a8a6)
    b.box('base',head,31.741,4.696,3.467,2.638,.117,0x959896)
    b.box('base',186.479,31.741,2.86,4.636,.722,.113,blue)
    flushPanel(b,bridgeSign(b,true),186.479,31.741,2.86,4.551,.671,-.062)
    flushPanel(b,bridgeSign(b,false),186.479,31.741,2.86,4.551,.671,.062)
  })
  run(state,b,mall,()=>{
    for(const k of [-1,1]){
      const x=31.741+k*(half+.067)
      b.box('glass',(head+foot)/2,x,.568,.071,1.156,head-foot+.14,0x97b8bb)
      b.pipe('chrome',foot-.093,head+.143,x,1.178,.047,0x9da8ac)
      for(let d=foot;d<head+.05;d+=1.304)b.box('steel',d,x,.58,.098,1.16,.089,0x97958d)
      state.blocks.push(box(mall,foot,head,x-.047,x+.047))
    }
    b.box('glass',foot,31.741,.563,3.656,1.162,.072,0x96a7a8)
    b.box('chrome',foot,31.741,1.182,3.653,.079,.086,0xadb0ae)
    for(const x of [24.759,38.873])for(const d of [182.619,194.032,205.445]){
      b.box('cement',d,x,2.736,.736,5.479,.72,0xcacac1)
      for(const k of [-1,1]){
        const p=b.coord(d,x,3.159),q=b.coord(d+5.194*k,x,5.349)
        b.rod('cement',p,q,.242,0xd0cbc2,.633)
      }
      b.box('steel',d,x,.417,.798,.843,.773,0x757779)
      state.blocks.push(box(mall,d-.415,d+.415,x-.419,x+.419))
    }
    // The lower gallery meets the passenger arcade. Bus operations
    // upstairs are beyond this walkable interchange.
    const pan=plate(b,'ind-gwb-pavilion',1184,162,(p,w,h)=>{
      p.fillStyle='#143868';p.fillRect(0,0,w,h)
      p.fillStyle='#efac37';p.fillRect(0,0,w,11)
      label(p,'Bus Pavilion',26,89,102,679)
      label(p,'Broadway   →',799,96,71,w-819)
    })
    for(const d of [185.654,201.887]){
      b.box('base',d,31.741,3.39,5.056,.775,.199,blue)
      flushPanel(b,pan,d,31.741,3.39,4.907,.681,-.119)
      flushPanel(b,bridgeSign(b,false),d,31.741,3.39,4.907,.688,.119)
    }
    for(const x of [20.393,44.581]){
      b.box('base',195.132,x,2.04,.204,4.08,32.246,0x294853)
      const k=x<32?1:-1
      for(const d of [183.837,194.031,204.224]){
        b.box('base',d,x+k*.254,1.712,.164,2.447,1.641,black)
        b.face(directory(b),d,x+k*.344,1.712,1.516,2.332,k*HALF)
      }
      b.box('lamp',195.132,x+k*.303,3.882,.157,.138,31.946,0xffeed9)
      b.box('column',195.132,x+k*.233,4.119,.51,.331,32.224,blue)
      for(let j=0;j<=20;j++)b.box('column',179.097+j*1.606,x,2.104,.299,4.211,.087,0x8b8e8f)
      for(const h of [.22,1.608,3.833])b.box('steel',195.117,x,h,.297,.08,32.186,0x838887)
    }
    for(const d of [179.093,211.142]){
      b.box('base',d,32.479,2.564,24.657,5.187,.122,0xa9aca8)
      for(const x of [27.392,37.567]){
        b.box('column',d,x,1.691,7.233,3.406,.204,0x3a3d40)
        for(let i=0;i<30;i++)b.box('steel',d,x,.067+i*.111,7.072,.094,.261,0x838486)
      }
      const s=d>190?-1:1
      b.box('column',d+s*.181,32.431,4.002,24.287,1.092,.26,blue)
      b.box('base',d+s*.226,32.431,3.435,24.324,.067,.373,0xe9b74f)
      const name=plate(b,'gwb-name',1916,118,(p,w,h)=>{
        p.fillStyle='#133869';p.fillRect(0,0,w,h)
        label(p,'George Washington Bridge Bus Station',w/2,h/2,97,w-72,'#fff','center')
      })
      flushPanel(b,name,d,32.431,4.039,15.811,.965,.328*s)
      for(const x of [27.392,37.567])b.box('lamp',d+s*.357,x,3.247,7.142,.106,.325,0xffebd1)
    }
  })
}

export function busPassage(state:Layout,b:Batch){
  const step=houseStair(state,b,mezz,busStair,center,width,tunnel.h-mezz.h,0xbcb698)
  state.rooms.push(box(mezz,busStair-.526,busStair+.244,center-width/2,center+width/2),
    box(tunnel,step.z-.238,step.z+.553,center-width/2,center+width/2))
  const a=step.z,w=width/2
  const {axis,z}=linkHall(state,b,[at(tunnel,a,center-w),at(tunnel,a,center+w),
    at(tunnel,terminal,31.741+w),at(tunnel,terminal,31.741-w)],tunnel.h,y,undefined,undefined,0x806e45)
  const offset=w*axisProjection(axis.s,axis.c)
  run(state,b,axis,()=>{
    for(const k of [-1,1]){
      const x=k*(offset-.054)
      b.sweep(porcelain(b),1.219,z-1.219,[[x,.146],[x,1.485],[x,2.794]],0xd6ad63,1.829)
      b.sweep('cement',1.219,z-1.219,[[x,2.346],[x-k*.166,2.714],[x-k*.713,y-.004]],0xb8b3aa)
      for(const h of [.226,.987,2.178])b.pipe('steel',1.218,z-1.218,x-k*.058,h,.032,0x626155)
      for(let d=2.371;d<z-1.9;d+=3.048)b.box('steel',d,x-k*.057,.979,.119,.141,.077,0x786956)
    }
    const destination=bridgeSign(b,true),subway=bridgeSign(b,false)
    for(const d of [4.816,z/2,z-4.816]){
      b.box('column',d,0,2.409,3.144,.504,.106,blue)
      flushPanel(b,destination,d,0,2.409,3.096,.459,-.058)
      flushPanel(b,subway,d,0,2.409,3.096,.459,.058)
      for(const k of [-1,1])b.pole('steel',d,k*1.219,2.852,.025,.401,0x747271)
    }
  })
  landing(state,b)
  return [{axis,a:2.041,z:z-2.041,lanes:[-.645,.645],spacing:16.474}]
}
function axisProjection(s:number,c:number){
  return s*mezz.s+c*mezz.c
}
