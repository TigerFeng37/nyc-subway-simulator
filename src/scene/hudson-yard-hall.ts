import {HALF,type Batch} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {box,corners,run,skin,endPad} from './hub-room.ts'
import {stationLifts} from './paid-wells.ts'
import {plate,label} from './union-signs.ts'
import {bullets} from './nyc-sign-graphics.ts'
import {helpPoint} from './nyc-furniture.ts'
import {portal,vault} from './hudson-yard-vault.ts'
import {blade,destination} from './hudson-yard-signs.ts'
import {across,cap,dark,entrances,foot,half,landing,lower,repeat,shine,steel,width} from './hudson-yard-plan.ts'

function screen(b:Batch,d:number,x:number,k:number,route:boolean){
  const key=plate(b,'hudson-screen-'+route,375,668,(p,w,h)=>{
    p.fillStyle='#121722';p.fillRect(0,0,w,h)
    p.fillStyle='#f7f8f7';p.fillRect(18,17,w-36,4)
    label(p,route?'Subway service':'34 St–Hudson Yards',19,49,31,332)
    if(route){
      for(let i=0;i<3;i++){
        const y=99+i*94
        bullets(p,'7',46,y,24)
        label(p,'Flushing–Main St',86,y,31,269)
        label(p,'via 42 St',87,y+32,21,219,'#c8d5e7')
        p.fillStyle='#546b82';p.fillRect(18,y+57,335,2)
      }
    }else{
      p.fillStyle='#263748';p.fillRect(15,83,345,272)
      p.lineWidth=29;p.strokeStyle='#abc6c0';p.beginPath()
      p.moveTo(357,117);p.lineTo(218,121);p.lineTo(83,344);p.stroke()
      p.lineWidth=13;p.strokeStyle='#ca76ba';p.beginPath()
      p.moveTo(138,319);p.lineTo(254,145);p.lineTo(354,143);p.stroke()
      bullets(p,'7',140,281,28);label(p,'Hudson Yards',178,320,25,173)
    }
    p.fillStyle='#365a86';p.fillRect(18,391,w-36,254)
    for(let i=0;i<6;i++){
      p.fillStyle=i%2?'#fafafa':'#85b0d6'
      p.fillRect(34,428+i*32,i%3?279:193,i%2?4:8)
    }
  })
  b.box('steel',d,x,1.449,.277,1.757,1.039,steel)
  b.box('rubber',d,x-k*.13,1.446,.069,1.661,.957,dark)
  b.face(key,d,x-k*.171,1.446,.896,1.594,k*HALF)
}

function back(b:Batch,k:number){
  const d=k*half
  b.box('steel',d,0,cap/2,width*2,cap,.145,steel)
  b.box('rubber',d-k*.079,0,1.34,3.06,2.68,.053,dark)
  for(const i of [-1,1]){
    const x=i*.751
    b.box('steel',d-k*.109,x,1.332,1.472,2.602,.043,0x8d9290)
    b.box('rubber',d-k*.138,x,1.77,.295,.487,.039,dark)
    b.box('chrome',d-k*.189,x,.929,1.2,.113,.16,shine)
    for(let j=0;j<11;j++)b.box('column',d-k*.113,i*4.03,1.614+j*.112,3.982,.054,.069,dark)
  }
}

export function lowerHall(state:Layout,b:Batch){
  const {main}=state,ctx=main.ctx[0],room=box(lower,-half,half,-width,width)
  stationLifts(state,b)
  const holes=ctx.openings.map(o=>{
    const axis={...main.axis,h:lower.h}
    state.blocks.push({...o.rise?endPad(o,o.ascent!):o,axis})
    return {...o,axis}
  })
  state.rooms.push(room)
  skin(state,b,corners(room),lower.h,holes,false,1.32)
  run(state,b,lower,()=>{
    let start=-half
    for(const {x,r} of [...entrances].reverse()){
      vault(b,start,-x-r,0,width)
      vault(b,-x-r,-x+r,0,width,0,0,true)
      start=-x+r
    }
    vault(b,start,half,0,width)
    for(const k of [-1,1]){
      back(b,k)
      for(let i=-5;i<=5;i++){
        const d=i*3*repeat
        if(k>0&&entrances.some(q=>Math.abs(d+q.x)<q.r+2))continue
        screen(b,d,k*(width-.28),k,i%2===0)
        state.blocks.push(box(lower,d-.553,d+.553,k*(width-.522),k*width))
      }
    }
    for(const i of [-11,1,12])helpPoint(b,i*repeat,-width+.289,0,1)
  })
  for(const {x,r,exit} of entrances){
    const passage=box(across,width,foot,x-r,x+r)
    state.rooms.push(box(across,landing,foot+.36,x-r+.148,x+r-.148))
    skin(state,b,corners(passage),lower.h,[],false,1.32)
    run(state,b,across,()=>{
      vault(b,landing,foot,x,r)
      portal(b,landing,x,r)
      blade(b,landing-.579,x,2.96,cap,3.653,1,destination(b,exit,true),destination(b,'',true))
      blade(b,foot-2.735,x,2.818,cap,3.629,1,destination(b,exit,true),destination(b,'',true))
      for(const k of [-1,1]){
        const u=x+k*(r-.144)
        b.pipe('steel',width+.3,foot-.437,u,1.012,.036,shine)
        for(let j=0;j<9;j++)
          b.box('steel',width+.391+j*2.373,u+k*.037,.972,.173,.128,.081,steel)
      }
      for(const d of [width+.441,foot-.581])
        b.box('base',d,x,.004,r*2-.133,.008,.276,0x817f7a)
    })
  }
  return [{axis:lower,a:-half+2,z:half-2,lanes:[-5.101,-3.77,3.831,4.986],spacing:14.91},
    ...entrances.map(q=>({axis:across,a:width+.412,z:foot-1.963,lanes:[q.x-.94,q.x+1.646],spacing:12.9}))]
}
