import type {Batch} from './geometry.ts'
import type {Layout,Axis} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {litterBin,woodBench} from './nyc-furniture.ts'
import {plate} from './union-signs.ts'
import {label} from './nyc-sign-graphics.ts'
import {wayfinding} from './union-stairs.ts'
import {facing,green,ground,main,navy,neck,silver,south,annex,liftOffset} from './sheepshead-plan.ts'
import {band,canopyShadow,postcard,tablet} from './sheepshead-mosaic.ts'

export function seating(state:Layout,b:Batch,u:number,x:number,heater=false){
  const k=Math.sign(x)
  woodBench(b,u,x,0,-k)
  state.blocks.push(box(ground,u-1.349,u+1.349,x-.354,x+.354))
  if(!heater)return
  for(const d of [u-.817,u+.817]){
    for(const q of [-1,1])b.pole('steel',d+q*.509,x-k*.216,2.612,.021,.502,navy)
    b.box('steel',d,x-k*.216,2.367,.389,.192,1.282,0x4f4940)
    for(const s of [-1,0,1])b.box('paint',d,x-k*(.216+s*.099),2.266,.036,.026,1.21,0xaf6e46)
    for(let j=0;j<12;j++)b.box('steel',d-.55+j*.1,x-k*.216,2.245,.4,.021,.022,silver)
  }
}

export function machine(state:Layout,b:Batch,d:number,x:number,axis:Axis=ground){
  const a=facing(b,d,x,1)
  const k=Math.sign(x),v=-k
  a.box('steel',0,0,1.041,.653,2.074,1.176,0x979a95)
  a.box('paint',0,k*.33,1.077,.058,1.627,1.067,0x274b79)
  a.box('paint',0,k*.346,1.739,.065,.284,1.057,0xe9b428)
  a.box('rubber',.144,k*.377,1.284,.055,.422,.564,0x13171a)
  a.box('strip',.144,k*.409,1.286,.025,.349,.492,0x638fa2)
  a.box('rubber',-.369,k*.376,.998,.055,.434,.213,0x141a1c)
  for(const y of [.947,1.094,1.35])a.box('steel',-.352,k*.437,y,.098,.051,.167,silver)
  a.box('steel',.065,k*.387,.561,.138,.173,.763,silver)
  a.box('rubber',.065,k*.461,.589,.038,.086,.722,navy)
  const logo=plate(b,'brighton-omny',384,98,(p,w,h)=>{
    p.fillStyle='#121a24';p.fillRect(0,0,w,h)
    label(p,'OMNY',17,h/2,82,221)
    label(p,'Cards',246,h/2,47,124,'#6fb6d9')
  })
  a.sign(logo,0,k*.386,1.749,1.049,.272,k,true)
  state.blocks.push(box(axis,d-.592,d+.592,x-v*.327,x+v*.439))
}

// Retain the paired public restroom doors without adding walkable space
// beyond a closed service leaf.
export function restrooms(b:Batch,d:number,x:number){
  const k=Math.sign(x),a=facing(b,d,x,1)
  for(const s of [-1,1]){
    const v=s*.973
    a.box('column',v,k*.057,1.127,.114,2.267,1.327,green)
    a.box('paint',v,k*.126,1.109,.044,2.149,1.159,0x768380)
    a.box('steel',v,k*.154,.099,.027,.195,1.159,silver)
    a.box('steel',v+s*.391,k*.175,1.047,.037,.459,.102,silver)
    a.box('column',v+s*.298,k*.195,1.069,.041,.06,.244,navy)
    for(let i=0;i<8;i++)a.box('column',v,k*.17,.478+.043*i,.044,.024,.569,navy)
    a.box('rubber',v,k*.177,1.656,.039,.303,.948,navy)
    a.sign(wayfinding(b,'Restroom'),v,k*.203,1.656,.922,.291,k,true)
  }
}

export function column(state:Layout,b:Batch,u:number,x:number){
  state.blocks.push(box(ground,u-.201,u+.201,x-.201,x+.201))
  b.box('column',u,x,1.423,.343,2.864,.313,green)
  for(const [y,w,h] of [[.224,.416,.439],[.554,.411,.048],[2.515,.465,.124],[2.711,.71,.312]])
    b.box('column',u,x,y,w,h,w,0x3d685d)
}

export function interior(state:Layout,b:Batch){
  run(state,b,ground,()=>{
    if(state.main.id==='D38'){
      canopyShadow(b)
      machine(state,b,-16.193,neck.half-.383)
      for(const k of [-1,1])for(const [d,x] of [[-7.125,4.946],[-13.136,4.946]])
        column(state,b,d,x*k)
      return
    }
    for(const h of [main,annex,south])for(const s of [-1,1]){
      band(b,Math.min(h.front,h.back),Math.max(h.front,h.back),s*h.half,2.478)
      const d=h===main?29.261:h===south?-99.371:73.691
      column(state,b,d,s*3.241)
      if(h!==annex)tablet(b,d+h.out*.299,s*3.241,h.out)
      if(h===main){
        // Standpipes and shut-off valve wheels sit beside the glazed
        // jambs. Leave the clear entrance width between the doors.
        const x=s*7.612,d=liftOffset+1.051
        b.pole('paint',d,x,1.43,.078,2.856,0xad332c)
        b.pipe('paint',15.781,d,x,2.739,.071,0xad332c)
        for(const y of [.159,.972,2.277])b.pole('steel',d,x,y,.107,.068,silver)
        state.blocks.push(box(ground,d-.093,d+.09,x-.098,x+.098))
        const a=facing(b,d+.206,s*7.739,1)
        a.box('rubber',0,0,2.29,1.064,.432,.094,navy)
        a.sign(wayfinding(b,s>0?'Manhattan':'Brighton Beach','BQ'),.056,0,2.29,1.035,.285,1)
      }
    }
    seating(state,b,34.545,-10.378,true)
    seating(state,b,-104.918,8.652)
    litterBin(b,32.365,-10.374,0)
    state.blocks.push(box(ground,32.049,32.66,-10.694,-10.078))
    machine(state,b,34.358,main.half-.389)
    machine(state,b,62.461,annex.half-.389)
    machine(state,b,-119.571,south.half-.389)
    restrooms(b,26.795,-main.half)
    postcard(b,27.213,main.half,3.759,0)
    postcard(b,20.261,-main.half,2.831,1)
    postcard(b,14.47,main.half,2.781,2)
  })
}
