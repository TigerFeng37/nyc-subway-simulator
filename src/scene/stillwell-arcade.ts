import {type Batch,PI} from './geometry.ts'
import {type Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {directions} from './outdoor-members.ts'
import {conventional} from './brighton-kings-gates.ts'
import {stationBooth} from './outdoor-concourse.ts'
import {ticketMachine} from './verdi-gates.ts'
import {facing} from './sheepshead-plan.ts'
import {glassArcade} from './stillwell-glass.ts'
import {controlEntry,towardExit,label,plate} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {turn} from './stillwell-hall.ts'
import {curb,mint,blue,pearl,silver} from './stillwell-platform.ts'

export const surf={entry:-188.611,gate:-152.926}
export const mermaid={entry:-48.857,gate:-57.833,center:-4.517}
const {west,wall,east,side}=turn
const throat=-143.134
const hoops=0x355965

function linings(state:Layout,b:Batch){
  const skin=exteriorSkin(b,'brick')
  const face=(v:number,z:number,x:number,s:number,h:number)=>{
    const len=z-v,t=(v+z)/2
    b.box(skin,t,x,h/2,.241,h,len,0xe6ddc5)
    b.box('column',t,x-s*.13,.344,.068,.714,len,blue)
    for(const y of [.692,2.03,2.134,h-.13])b.box('paint',t,x-s*.15,y,.071,.073,len,mint)
    for(let d=v+.314;d<z;d+=3.294)b.box('column',d,x-s*.129,h/2,.223,h,.211,silver)
    state.blocks.push(box(curb,v,z,x-.138,x+.138))
  }
  face(surf.entry,throat,-east,-1,5.647)
  face(throat,side-2.812,wall,-1,5.661)
  face(side-2.812,-95.875,wall,-1,5.659)
  glassArcade(b,surf.entry,-101.286,east)
  state.blocks.push(box(curb,surf.entry,-101.286,east-.138,east+.138))
  // Retail shutters flank the unpaid part of the portal building.
  const crest=plate(b,'stillwell-bmt-arcade',482,160,(p,w,h)=>{
    p.fillStyle='#31655e';p.fillRect(0,0,w,h)
    p.strokeStyle='#bcdbbe';p.lineWidth=7;p.strokeRect(6,6,w-12,h-12)
    label(p,'BMT LINES',w/2,82,79,w-33,'#f6e7bb','center',700)
  })
  for(let j=0;j<5;j++){
    const v=surf.entry+3.649+j*6.624,x=-east+.25
    b.box('column',v,x,1.738,.121,3.411,5.94,blue)
    b.box('glass',v,x+.073,1.575,.064,2.964,5.667,0x385955)
    for(let i=-2;i<=2;i++)b.box('column',v+1.106*i,x+.116,1.534,.083,3.027,.089,silver)
    for(const h of [.106,.967,2.367,3.017])b.box('steel',v,x+.125,h,.102,.126,5.969,silver)
    b.face(crest,v,x+.146,3.257,2.099,.633,PI/2)
    state.blocks.push(box(curb,v-3.056,v+3.056,x-.1,x+.118))
  }
  // Finish the transverse returns on both sides of the central arcade.
  const wing=(v:number,l:number,r:number,h:number)=>{
    b.box('paint',v,(l+r)/2,h/2,r-l,h,.22,pearl)
    b.box('column',v,(l+r)/2,.417,r-l,.857,.253,blue)
    for(const y of [.961,2.258])b.box('steel',v,(l+r)/2,y,r-l,.098,.276,silver)
    state.blocks.push(box(curb,v-.136,v+.136,l,r))
  }
  wing(throat,wall,-east,5.674)
  for(const s of directions)wing(surf.entry,s*4.611+(s<0?-2.453:0),s*4.611+(s<0?0:2.453),5.677)
  b.box('paint',surf.entry,0,4.655,9.537,2.134,.207,pearl)
  for(let j=0;j<29;j++){
    const a=j*PI/28
    const x=4.632*Math.cos(a),y=3.231+2.041*Math.sin(a)
    b.rod('column',b.coord(surf.entry+.247,0,3.206),b.coord(surf.entry+.247,x,y),.033,mint)
    if(j<28)b.rod('column',b.coord(surf.entry+.247,x,y),b.coord(surf.entry+.247,4.632*Math.cos(a+PI/28),3.231+2.041*Math.sin(a+PI/28)),.092,mint)
  }
  b.box('column',surf.entry,0,3.222,9.51,.37,.573,blue)
  for(const s of directions)b.face(crest,surf.entry+s*.362,0,3.223,1.122,.364,s>0?PI:0)
  for(let v=-136.277;v<-104;v+=6.286){
    for(const s of directions){
      const x=s<0?-10.843:5.601
      b.box('column',v,x,2.819,.347,5.732,.309,blue)
      b.box('steel',v,x,.318,.466,.668,.426,silver)
      for(const k of directions)b.box('column',v+.173*k,x,2.846,.434,5.683,.061,mint)
      state.blocks.push(box(curb,v-.212,v+.212,x-.252,x+.252))
    }
  }
  face(-95.875,mermaid.gate,wall,-1,2.972)
  face(side+2.812,mermaid.entry,west,-1,2.937)
  face(mermaid.gate-4.189,mermaid.entry,east,1,2.941)
  face(-101.286,mermaid.gate-4.189,east,1,2.834)
  b.box(skin,side-2.812,(west+wall)/2,1.484,wall-west,2.96,.219,pearl)
  for(const [a,z,l,r,h] of [
    [surf.entry,throat,-east,east,5.647],[throat,-95.852,wall,east,5.659],
    [side-2.812,mermaid.entry,west,wall,2.842],[-73.027,mermaid.gate-5.271,-4.829,4.829,5.313],
    [mermaid.gate-5.271,mermaid.entry,wall,east,3.127]
  ]){
    const length=z-a,w=r-l,d=(a+z)/2,x=(l+r)/2
    b.box('paint',d,x,h+.119,w+.1,.233,length,pearl)
    for(let v=a+.257;v<z;v+=3.411){
      b.box('column',v,x,h-.088,w,.141,.172,hoops)
      for(let u=l+1.27;u<r-.94;u+=2.137)b.box('lamp',v,u,h-.197,1.848,.093,.114,0xfff1ca)
    }
    for(let u=l+.601;u<r;u+=2.147)b.box('column',d,u,h-.03,.101,.121,length,blue)
  }
}

// The wide lane through each bank is the playable path. The north
// bank also serves the passage along Stillwell and the Mermaid bus loop.
function gates(state:Layout,b:Batch){
  conventional(state,b,curb,surf.gate,-1,0,-east,east,'DFNQ','Surf Av',6,5.459)
  conventional(state,b,curb,mermaid.gate,1,mermaid.center,wall,east,'DFNQ','Mermaid Av & Stillwell Av',9)
  const a=mermaid.gate+2.831
  stationBooth(facing(b,a,-12.539,1),0,0,mint)
  state.blocks.push(box(curb,a-1.163,a+1.163,-13.722,-11.362))
  const booth=facing(b,a+1.069,-12.539,1)
  booth.sign(wayfinding(b,'Customer Service Center'),.061,0,2.204,2.248,.353,1)
  for(const [v,x,s] of [[-155.348,-5.844,1],[mermaid.gate+.429,2.417,-1]]){
    for(let i=0;i<3;i++)ticketMachine(b,v,x+i*.928,s)
    state.blocks.push(box(curb,v-.271,v+.271,x-.415,x+2.249))
  }
  for(const [d,s,x,title] of [
    [-146.13,-1,0,'Surf Av'],[-52.53,1,mermaid.center,'Mermaid Av'],
    [side+2.739,-1,(wall+west)/2,'Stillwell Av']
  ] as const){
    const sign=facing(b,d,x,s)
    sign.box('paint',0,0,2.472,4.189,.548,.123,0x182021)
    sign.sign(controlEntry(b,'DFNQ','Coney Island–Stillwell Av'),.076,0,2.475,4.112,.51,1)
    sign.sign(towardExit(b,title),-.076,0,2.475,4.112,.51,-1)
    for(const k of directions)sign.box('column',0,1.715*k,2.913,.064,.592,.065,silver)
  }
}

function pavement(state:Layout,b:Batch){
  const tiles=(a:number,z:number,l:number,r:number,lit:boolean)=>{
    const len=z-a,w=r-l,v=(a+z)/2,x=(l+r)/2
    state.rooms.push(box(curb,a-.521,z+.521,l-.521,r+.521))
    b.box('cement',v,x,-.132,w,.259,len,lit?0xb2ae9f:0xb29e86)
    for(let u=l+.734;u<r;u+=1.271)b.box('base',v,u,-.002,.017,.006,len,0x726f61)
    for(let t=a+.436;t<z;t+=1.271)b.box('base',t,x,-.001,w,.007,.021,0x726f61)
    if(!lit)for(const s of directions)b.box('column',v,x+s*(w/2-.847),.001,.211,.011,len,mint)
  }
  tiles(-199.27,surf.entry,-17.637,14.854,true)
  tiles(surf.entry,throat,-east,east,false)
  tiles(throat,mermaid.entry,wall,east,false)
  tiles(side-2.812,mermaid.entry,west,wall,false)
  tiles(mermaid.entry,-43.831,west,east,true)
  tiles(side-5.794,side+5.728,-25.536,west,true)
}

export function arcade(state:Layout,b:Batch){
  run(state,b,curb,()=>{
    pavement(state,b)
    linings(state,b)
    gates(state,b)
    // A separate door on the Stillwell sidewalk enters an unpaid passage.
    const u=west-.045
    b.box('column',side,u,2.684,.817,.558,6.071,blue)
    b.face(controlEntry(b,'DFNQ','Coney Island–Stillwell Av'),side,u-.413,2.688,4.871,.511,-PI/2)
  })
}
