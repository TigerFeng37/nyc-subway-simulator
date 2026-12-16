import {type Batch,PI} from './geometry.ts'
import type {Axis,Layout} from './hub-plan.ts'
import {blade,box} from './hub-room.ts'
import {label,plate,controlEntry,exitSign} from './union-signs.ts'
import {ticketMachine} from './verdi-gates.ts'
import {steel,bright,black,green,paint,citi,hall,entry} from './willets-point-plan.ts'

const dark=0x50595a

// Banks on the individual platforms use stainless-steel overhead yokes.
// The five central lanes for everyday service have low cabinets instead.
export function gates(state:Layout,b:Batch,q:Axis,d:number,x:number,n:number,w:number,
  enter:number,destination:string,place=citi,arched=true,signTop=3.187){
  const pitch=w/n,left=x-w/2
  const reader=plate(b,'willets-omny',168,211,(p,w,h)=>{
    p.fillStyle='#14232f';p.fillRect(0,0,w,h)
    label(p,'OMNY',w*.5,34,32,136,'white','center')
    for(let i=0;i<4;i++){
      p.beginPath();p.arc(53,98,18+i*11,-.82,.82);p.lineWidth=5;p.strokeStyle='#72ebd6';p.stroke()
    }
    label(p,'Tap here',w*.5,167,28,133,'white','center')
  })
  for(let i=0;i<=n;i++){
    const u=left+i*pitch
    state.blocks.push(box(q,d-.701,d+.701,u-.104,u+.104))
    b.box('steel',d,u,.442,.214,.868,1.413,steel)
    b.box('paint',d,u,.051,.231,.103,1.437,dark)
    b.box('chrome',d,u,.911,.248,.094,1.428,bright)
    if(arched){
      b.box('steel',d,u,1.312,.193,.834,.668,steel)
      b.box('paint',d,u,1.732,.203,.093,.682,bright)
      for(const end of [-1,1]){
        b.box('paint',d+end*.341,u,1.34,.132,.634,.025,black)
        for(let j=0;j<3;j++){
          const h=1.141+.164*j
          b.box('paint',d+end*.357,u,h,.092,.089,.023,j===2?0x7b3732:0x373b37)
        }
      }
    }
    if(i===n)break
    const h=arched?1.285:1.102
    b.box('paint',d-enter*.612,u,h,.196,.269,.136,black)
    b.face(reader,d-enter*.689,u,h,.168,.216,enter===1?0:PI)
    // Folded tripod arms clear the pedestrian lane.
    for(const k of [-1,1])b.rod('steel',b.coord(d,u+.107,.772),b.coord(d+k*.376,u+.15,.45),.022,bright)
    if(!arched)continue
    const high=2.233,r=.201
    for(const k of [-1,1]){
      const edge=k===1?u+.049:u+pitch-.049
      const at=(a:number)=>b.coord(d,edge+k*r*(1-Math.cos(a)),high-r+r*Math.sin(a))
      b.pole('chrome',d,edge,(high-r+1.76)/2,.042,high-r-1.76,bright)
      for(let j=0;j<4;j++)b.rod('chrome',at(PI*j/8),at(PI*(j+1)/8),.042,bright)
    }
    b.rod('chrome',b.coord(d,u+.049+r,high),b.coord(d,u+pitch-.049-r,high),.042,bright)
  }
  const front=controlEntry(b,'7',destination,10),back=exitSign(b,place,10)
  blade(b,d-enter*.937,x,signTop,Math.min(3.392,w-.274),enter>0?front:back,enter>0?back:front)
}

function barrier(state:Layout,b:Batch,d:number,l:number,r:number,gate=false){
  state.blocks.push(box(hall,d-.073,d+.073,l,r))
  const n=Math.ceil((r-l)/.133)
  for(let i=0;i<=n;i++)b.box('column',d,l+i*(r-l)/n,1.284,.029,2.568,.041,black)
  for(const y of [.196,.964,2.51])b.box('paint',d,(l+r)*.5,y,r-l,.062,.078,dark)
  if(gate){
    b.box('steel',d+.107,(l+r)*.5,1.01,r-l-.085,.119,.089,bright)
    const red=plate(b,'willets-push',428,221,(p,w,h)=>{
      p.fillStyle='#9e2018';p.fillRect(0,0,w,h)
      label(p,'Emergency Exit',w/2,62,48,w-19,'white','center')
      label(p,'Push bar to open',w/2,153,39,w-19,'white','center')
    })
    b.face(red,d+.06,(l+r)*.5,1.413,.674,.389,PI)
  }
}

export function centralControl(state:Layout,b:Batch){
  const d=-20.429
  gates(state,b,hall,d,entry,5,4.71,1,'All trains',citi,false)
  barrier(state,b,d,-9.832,entry-2.355)
  for(const x of [-4.123,-3.064]){
    ticketMachine(b,d-.493,x,1)
    state.blocks.push(box(hall,d-.769,d-.206,x-.403,x+.403))
  }
  barrier(state,b,d,entry+2.355,entry+3.769,true)
  // Station agent booth with stainless sill, angled ventilation grille
  // and low counter. Leave a clear turn toward both Manhattan ramps.
  const x=6.851
  barrier(state,b,d,entry+3.769,x-1.381)
  barrier(state,b,d,x+1.381,9.873)
  state.blocks.push(box(hall,d-.927,d+1.029,x-1.418,x+1.418))
  b.box('paint',d,x,.51,2.803,1.01,1.837,green)
  b.box('steel',d,x,1.039,2.936,.082,2.022,steel)
  b.box('glass',d,x,1.682,2.755,1.292,1.807,0x96b6b2)
  b.box('column',d,x,2.405,2.903,.312,1.934,paint)
  for(const k of [-1,1]){
    for(const u of [-1.373,0,1.373])b.box('steel',d+k*.91,x+u,1.682,.065,1.22,.071,bright)
    for(let i=0;i<4;i++)b.box('steel',d+k*.927,x,.393+i*.091,2.075,.032,.051,steel)
  }
  b.box('paint',d+.166,x,1.286,.63,.359,.109,black)
  const sign=plate(b,'willets-booth',563,110,(p,w,h)=>{
    p.fillStyle='#1e2020';p.fillRect(0,0,w,h)
    label(p,'Station Agent',w/2,60,72,w-28,'#fff','center')
  })
  b.face(sign,d-.979,x,2.394,1.687,.285,0)
}
