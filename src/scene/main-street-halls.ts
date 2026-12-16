import type {Batch} from './geometry.ts'
import type {Axis,Layout} from './hub-plan.ts'
import {at,box,line,run} from './hub-room.ts'
import {girders,lobby} from './paid-halls.ts'
import {cuts} from './paid-wells.ts'
import {mosaic,frame,porcelain,serif} from './bmt-ceramic.ts'
import {panel} from './mixed-station.ts'
import {wayfinding} from './union-stairs.ts'
import {plate,label} from './union-signs.ts'
import {main,mezz,roof,iron,ivory} from './main-street-plan.ts'
import {bond,mainFrieze,navy,repeat,white} from './main-street-tile.ts'

// Both renovations retained the glazed blue dado and repeated the
// polygonal frieze. End walls use the same bond as the passage returns.
export function linedWall(state:Layout,b:Batch,q:Axis,d:number,x:number,to:number,u:number,y:number){
  line(state,b,at(q,d,x),at(q,to,u),q.h,length=>{
    const tile=porcelain(b),pattern=mainFrieze(b)
    b.sweep(tile,0,length,[[0,0,.65],[0,.22,.87]],navy,bond)
    b.sweep(tile,0,length,[[0,.22,.9],[0,1.78,1.18],[0,y,.95]],white,bond)
    b.box('base',length/2,0,.1,.044,.197,length,navy)
    const n=Math.max(1,Math.round(length/repeat))
    for(let i=0;i<n;i++){
      const a=i*length/n,z=(i+1)*length/n
      for(const side of [-1,1])
        b.ribbon(pattern,0xffffff,1,(t,k)=>[b.coord(a+t*(z-a),side*.012,2.115+.411*k),t,k])
    }
  })
}

export function booth(state:Layout,b:Batch,axis:Axis,d:number,x:number,west=false){
  const n=1.194,m=1.504
  state.blocks.push(box(axis,d-n,d+n,x-m,x+m))
  const key=plate(b,'flushing-booth-'+west,928,145,(p,w,h)=>{
    p.fillStyle='#171e23';p.fillRect(0,0,w,h)
    label(p,west?'Customer Service Center':'Station Agent',w/2,h/2,81,w-57,'#f6f3ee','center')
  })
  b.box('steel',d,x,.56,2*m,1.118,2*n,0x97948a)
  b.box('steel',d,x,2.383,2*m+.13,.237,2*n+.115,0xa2a09a)
  b.box('base',d,x,2.249,2*m,.082,2*n,0x767365)
  b.box('base',d,x,1.135,2*m+.195,.057,2*n+.225,0x65635b)
  b.box('glass',d,x,1.661,2*m-.012,1.153,2*n-.013,0xb2bcc1)
  for(const k of [-1,1]){
    const edge=d+k*n,face=x+k*m
    for(const dx of [-1,0,1])b.box('steel',d+dx*n,face,1.669,.071,1.227,.062,0x938f7e)
    for(let i=-2;i<=2;i++)b.box('chrome',edge,x+i*m/2,1.676,.052,1.244,.076,0x999889)
    b.box('column',edge,x,.174,2*m,.337,.016,0xbcbab0)
    b.box('lamp',edge-k*.372,x,2.207,2*m-.45,.032,.173,0xfff1c8)
    b.face(key,edge+k*.074,x,2.378,1.463,.217,k>0?Math.PI:0)
    b.box('steel',d+k*.348,x,1.357,.358,.388,.184,0x454747)
    b.box('light',d+k*.444,x,1.377,.286,.283,.019,0x688887)
    b.box('steel',edge+k*.136,x+.361,1.093,.43,.047,.28,0xcccac1)
    for(const u of [-.9,.35]){
      b.box('column',edge+k*.044,x+u,1.438,.167,.177,.065,0x747773)
      for(const t of [-1,0,1])b.box('rubber',edge+k*.079,x+u,1.438+t*.033,.125,.015,.01,iron)
    }
  }
}

function alcove(b:Batch,d:number,x:number){
  const men=mosaic(b,'flushing-restroom',440,187,(p,w,h)=>{
    frame(p,w,h,[[0,'#272736'],[11,'#cd8b46'],[19,'#313246']])
    serif(p,'MEN',w/2,h/2+7,129,w-67)
  })
  for(const k of [-1,1]){
    const u=x+k*1.08
    b.box('column',d,u,1.063,1.258,2.126,.106,0x8c8b81)
    b.box('paint',d-.051,u,1.054,1.112,2.096,.061,0x4c5955)
    b.box('steel',d-.091,u,.21,1.069,.389,.034,0xadada5)
    b.box('chrome',d-.142,u-k*.389,1.017,.237,.047,.079,0xe4ded2)
    b.box('rubber',d-.084,u,1.582,.152,.181,.024,iron)
    b.box('tile',d-.064,u,2.328,1.173,.441,.096,white)
    if(k<0)b.face(men,d-.12,u,2.331,1.031,.427,0)
  }
}

export function westernHall(state:Layout,b:Batch){
  const {main:line}=state,{holes}=cuts(state,mezz.h)
  const a=-39.624,z=36.576,s=10.051,q=box(mezz,a,z,-s,s)
  // The principal control faces Main Street and two smaller controls
  // meet the added stair pairs. The eastern control is at track level.
  const exits=[{k:-2,d:0,w:7.157,exit:'Roosevelt Av west of Main St',lanes:5,highExit:false},
    {k:-1,d:-8.245,w:10.629,exit:main,lanes:9,highExit:false},
    {k:1,d:10.923,w:7.157,exit:'Main St & Roosevelt Av',lanes:5,highExit:false}]
  lobby(state,b,line,q,roof,{holes,lights:[-7.158,-1.26,1.26,7.158],band:0,
    open:exits,tone:.951})
  girders(state,b,line,q,roof,ivory,[-5.926,-2.123,2.123,5.926],a+1.524,repeat,0)
  // These overlays use the side cuts of the three fare halls.
  for(const k of [-2,-1,1,2]){
    const m=exits.find(q=>q.k===k),end=Math.abs(k)===2
    const wall=(u:number,v:number)=>{
      const d=k>0?z:a
      if(end)linedWall(state,b,mezz,d-.058*Math.sign(k),u,d-.058*Math.sign(k),v,roof)
      else linedWall(state,b,mezz,u,k*(s-.058),v,k*(s-.058),roof)
    }
    const l=end?-s:a,r=end?s:z
    if(!m)wall(l,r)
    else{wall(l,m.d-m.w/2);wall(m.d+m.w/2,r)}
  }
  run(state,b,mezz,()=>{
    booth(state,b,mezz,-8.642,-7.538,true)
    alcove(b,z-.097,0)
    for(let d=a;d<z-.015;d+=1.524){
      const span=Math.min(z-d,1.524)
      b.ribbon('cement',0xe5e3d8,5,(t,j)=>{
        const rise=.109*(2*t-1)**2
        return [b.coord(d+t*span,j?s:-s,roof-.039-rise),t,8*j,1.04-rise]
      })
    }
    for(const d of [-32.557,-15.827,16.439,32.557]){
      const exit=wayfinding(b,'Exit '+main),trains=wayfinding(b,'Manhattan','7','',true)
      panel(b,d,0,roof,2.919,d<0?trains:exit,d<0?exit:trains)
    }
  })
  return [{axis:mezz,a:a+2.429,z:z-2.412,lanes:[-.635,.635,-7.89,7.89]}]
}
