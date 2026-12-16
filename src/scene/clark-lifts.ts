// Project E-34028 upper mezzanine plan, viewed from the paid lobby.
// EL310 occupies its own shaft beyond the emergency stair enclosure.
import {HALF,PI,type Batch} from './geometry.ts'
import type {Layout,Axis} from './hub-plan.ts'
import {box} from './hub-room.ts'
import {porcelain,mosaic,diamond} from './bmt-ceramic.ts'
import {label,plate} from './union-signs.ts'
import {liftPlate} from './atlas-deep-lobby.ts'

export const face=24.345,pitch=3.123,span=2*pitch
export const cars=[[310,1.5*pitch],[311,-pitch/2],[312,-1.5*pitch]] as const
const steel=0xa3a49c,ink=0x252427

function header(b:Batch){
  return mosaic(b,'clark-mezzanine',1120,158,(p,w,h)=>{
    p.fillStyle='#735739';p.fillRect(0,0,w,h)
    p.fillStyle='#9ebab2';p.fillRect(0,125,w,24)
    p.fillStyle='#d8ceac';p.fillRect(0,9,w,103)
    for(let i=0;i<10;i++){
      const x=56+112*i
      diamond(p,x,61,48,39,'#708c78')
      diamond(p,x,61,33,25,'#caa567')
      diamond(p,x,61,16,14,'#efe3cd')
    }
  },8,'atlas-')
}

function emergency(b:Batch,v:number){
  b.box('steel',v,face-.064,1.157,.138,2.314,1.154,0x62615b)
  b.box('steel',v,face-.146,1.112,.025,2.224,1.042,0x95968d)
  for(let i=0;i<13;i++)b.box('rubber',v,face-.168,.17+.027*i,.019,.017,.849,0x3d3c3b)
  b.box('steel',v,face-.21,.988,.102,.103,1.03,steel)
  const notice=plate(b,'clark-emergency',286,173,(p,w,h)=>{
    p.fillStyle='#9c2821';p.fillRect(0,0,w,h)
    label(p,'Emergency',w/2,43,53,w-21,'#fff','center')
    label(p,'Exit',w/2,109,59,w-26,'#fff','center')
  })
  const stair=plate(b,'clark-es334',413,207,(p,w,h)=>{
    p.fillStyle='#c33d27';p.fillRect(0,0,w,h)
    label(p,'EMERGENCY',w/2,54,51,w-45,'#fff','center')
    label(p,'EXIT ES-334',w/2,132,63,w-46,'#fff','center')
  })
  b.face(stair,v,face-.177,1.723,.497,.264,-HALF)
  b.face(notice,v,face-.177,.721,.701,.373,-HALF)
}

export function landing(state:Layout,b:Batch,axis:Axis,up:boolean){
  const tile=porcelain(b),y=up?3.228:2.572
  const gap=.893
  const trim=header(b)
  const wall=(a:number,z:number,h=0)=>{
    b.sweep(tile,a,z,[[face,h],[face,y]],0xfffef5,1.524,.736)
    if(!up)b.face(trim,(a+z)/2,face-.013,2.421,z-a,.201,-HALF)
  }
  for(const [car,v] of cars){
    wall(v-pitch/2,v-gap)
    wall(v+gap,v+pitch/2)
    wall(v-gap,v+gap,2.175)
    if(up)b.face(liftPlate(b,'231',car),v,face-.123,2.236,.379,.116,-HALF)
    for(const k of [-1,1]){
      const d=v+k*(gap+.043)
      b.box('steel',d,face-.053,1.088,.137,2.176,.087,steel)
      b.box('chrome',d+k*.039,face-.11,1.088,.035,2.176,.028,0xc3bfac)
    }
    b.box('steel',v,face-.055,2.237,.118,.133,2*gap+.18,steel)
    b.box('steel',v,face-.074,.012,.21,.024,2*gap+.066,0x8f8f87)
    for(const k of [-1,1])b.box('base',v,face-.073+k*.04,.026,.018,.007,2*gap,0x5a5954)
    const panel=v+1.302
    b.box('steel',panel,face-.041,1.441,.075,1.214,.233,0xaaa9a2)
    b.box('rubber',panel,face-.091,1.858,.027,.204,.192,ink)
    for(const k of [-1,1])b.box('lamp',panel+.027*k,face-.111,1.884,.013,.022,.086,0x38da9e,-HALF,(up?-1:1)*k*.716)
    for(const h of [1.056,1.168]){
      b.box('rubber',panel,face-.081,h,.044,.073,.088,ink)
      b.box('chrome',panel,face-.113,h,.036,.048,.055,steel)
    }
  }
  wall(0,pitch)
  emergency(b,pitch*.5)
  for(const d of [-pitch,pitch]){
    const w=.762
    state.blocks.push(box(axis,d-w/2,d+w/2,face-.371,face+.146))
    b.box(tile,d,face-.17,y/2,.366,y,w,0xede9db)
    if(up)continue
    b.face(trim,d,face-.367,2.411,w+.012,.215,-HALF)
    const sign=plate(b,'clark-elevator-exit',500,506,(p,w,h)=>{
      p.fillStyle='#16181a';p.fillRect(0,0,w,h)
      p.fillStyle='#b4322c';p.fillRect(0,18,w,205)
      label(p,'Exit',19,122,185,w-28)
      label(p,'Elevators',w/2,303,105,w-16,'#fff','center')
      label(p,'to street',w/2,421,109,w-13,'#fff','center')
    })
    b.face(sign,d,face-.37,1.364,.678,.684,-HALF)
    b.pole('column',d,face-.416,2.249,.026,.302,ink)
    b.box('steel',d,face-.421,2.024,.067,.185,.169,0x47474c)
    const m=d+.52
    b.box('column',d+.258,face-.443,2.212,.041,.055,.549,0x484746)
    b.pole('column',m,face-.482,2.138,.023,.17,ink)
    b.rod('rubber',b.coord(m,face-.491,2.059),b.coord(m,face-.514,2.059),.161,ink)
    b.rivet(m,face-.517,2.059,0xb6b7b2,PI,.145,.061)
  }
}
