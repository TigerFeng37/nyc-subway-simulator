import {HALF,PI,type Batch} from './geometry.ts'
import {type Layout,position,roomFrame} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {plate,exitBoard,transferFace} from './union-signs.ts'
import {accessibility,arrow,bullets,label,red} from './nyc-sign-graphics.ts'
import {booth} from './atlas-stack-gates.ts'
import {helpPoint} from './nyc-furniture.ts'
import {pickets,reader,rotors,turnstiles} from './verdi-gates.ts'
import {ceramic} from './irt-surfaces.ts'
import {field} from './lincoln-glaze.ts'
import {porcelain} from './bmt-ceramic.ts'
import {depth,street} from './lincoln-street.ts'
import {type Hall,cross,hall,south,stage,title} from './lincoln-plan.ts'

const ink=0x15191a,steel=0xb2b9b3,paint=0x30423e
const h=3.61

export function door(b:Batch,d:number,x:number,auto:boolean){
  b.box('steel',d,x,.596,1.086,1.192,.093,steel)
  for(const k of [-1,1])b.box('steel',d,x+k*.571,1.084,.072,2.164,.147,steel)
  const key=plate(b,'lincoln-egress-'+auto,402,147,(p,w,h)=>{
    p.fillStyle=auto?'#123a84':red;p.fillRect(0,0,w,h)
    if(auto){
      accessibility(p,64,73,47)
      label(p,'AutoGate',142,72,53,234)
    }else{
      label(p,'Emergency Exit',201,39,48,370,'#fff','center')
      p.fillStyle='#fff';p.fillRect(12,73,378,3)
      label(p,'Push bar to open',201,111,37,361,'#fff','center',500)
    }
  })
  b.face(key,d-.064,x,1.44,.841,.308,0)
  b.box('paint',d-.084,x,.923,1.058,.087,.064,auto?0x5f6667:0xedb329)
  if(auto)reader(b,d+.153,x+.41,1)
}

function bank(state:Layout,b:Batch,q:Hall){
  const {axis,gate:d,w,up,loc}=q
  const ctx=state.main.ctx.find(c=>c.deck.uptown===up)!
  const agent=loc==='north'?!up:loc==='fifty'&&up
  const south=loc==='south',corner=loc==='fifty',n=corner?9:south?3:6
  const half=w/2,center=south?-1.537:0
  const left=center-n*.3915-.099,right=center+n*.3915+.099
  turnstiles(b,d,1,n,center)
  const boothAt=left-2.489
  if(agent){
    booth({...ctx,b},d,boothAt,1,0,'Station Agent')
    state.blocks.push(box(axis,d-.969,d+.969,boothAt-.825,boothAt+.825))
  }
  pickets(b,d,left,right,2.297,2.861)
  pickets(b,d,agent?boothAt+.764:-half,left,0,2.861)
  if(agent)pickets(b,d,-half,boothAt-.764,0,2.861)
  if(south){
    // Two full-height rotors and three low turnstiles at the separate
    // entrance to the arts campus, alongside the direction change.
    const a=right+2.064,z=a+2.518
    rotors(b,d,[a+.644,a+1.877])
    pickets(b,d,a,z,2.321,2.861)
    pickets(b,d,right,a,0,2.861)
    pickets(b,d,z,half,0,2.861)
    const key=plate(b,'lincoln-highgate',1024,154,exitBoard(title(q),'',0,false,false,undefined,'door'))
    b.box('rubber',d,(a+z)/2,2.563,z-a,.398,.411,ink)
    b.face(key,d-.211,(a+z)/2,2.563,z-a-.054,.363,0)
  }else pickets(b,d,right,half,0,2.861)
  door(b,d,left-.736,false)
  door(b,d,right+.769,!corner)
  // Close the fence up to the canopy behind the exit boards.
  b.box('column',d,0,3.249,w,.723,.236,paint)
  b.box('steel',d,0,2.869,w,.113,.351,0x747770)
  const sign=plate(b,'lincoln-bank-'+loc,1440,182,
    exitBoard(title(q),'',0,loc==='north',false,undefined,'door'))
  const back=plate(b,'lincoln-entry-'+up,1176,163,
    transferFace(up?'Uptown & The Bronx':'Downtown','1'))
  const wid=south?2.732:3.203
  for(const x of corner?[-1.766,1.766]:[center]){
    b.box('rubber',d,x,2.594,wid,.437,.162,ink)
    b.face(sign,d-.087,x,2.594,wid-.047,.396,0)
    b.face(back,d+.087,x,2.594,wid-.052,.393,PI)
  }
  const clock=ctx.deck.panels.clock
  const station=ctx.deck.panels.name
  const x=south?half-2.302:corner?half-4.527:up?half-2.489:half-4.376
  b.box('rubber',d,x,2.322,1.847,.522,.263,ink)
  b.face(clock,d-.143,x,2.322,1.776,.439,0)
  b.face(station,d+.143,x,2.322,1.782,.389,PI)
  for(const k of [-1,1])b.box('column',d,x+.671*k,2.733,.067,.371,.077,ink)
  // The carriages project into the paid aisle. Pickets themselves
  // are narrow enough to let someone step right up to the barrier.
  state.blocks.push(box(axis,d-.682,d,left,right))
  if(south)state.blocks.push(box(axis,d-.636,d,right+2.064,right+4.582))
  if(!corner||up){
    const x=.436-half
    helpPoint(b,d-.783,x,0,-1)
    state.blocks.push(box(axis,d-.931,d-.623,x-.17,x+.17))
  }
}

function kiosk(state:Layout,b:Batch,q:Hall){
  const {axis,gate:d,w}=q
  const x=w/2-1.684
  // Small concessions occupy the end of the widened fare area.
  state.blocks.push(box(axis,d-1.578,d,x-1.379,x+1.379))
  b.box('column',d-.642,x,1.226,2.782,2.453,1.278,0x53493d)
  b.box('steel',d-1.292,x,.684,2.815,.093,.437,steel)
  b.box('rubber',d-1.324,x,1.541,2.657,1.598,.096,ink)
  for(let i=0;i<4;i++){
    const y=.843+i*.353
    b.box('steel',d-1.389,x,y,2.618,.037,.185,steel)
    for(let j=0;j<8;j++){
      const c=[0xbf8e48,0x5886a6,0xbd6952,0xc4bc97,0x715d62,0xa76e4c]
      b.box('paint',d-1.41,x+(j-3.5)*.316,y+.167,.28,.287,.044,c[(i*9+j)%6])
      b.box('paint',d-1.44,x+(j-3.5)*.316,y+.242,.197,.028,.014,0xe4e1d0)
    }
  }
  b.box('glass',d-1.478,x,1.559,2.702,1.611,.019,0xabbcc3)
  const key=plate(b,'lincoln-news',701,111,(p,w,h)=>{
    p.fillStyle='#274949';p.fillRect(0,0,w,h)
    label(p,'NEWS   •   DRINKS   •   SNACKS',350,55,66,657,'#f6e4b8','center')
  })
  b.box('column',d-1.204,x,2.537,2.814,.362,.77,ink)
  b.face(key,d-1.596,x,2.537,2.736,.309,0)
  b.box('lamp',d-1.514,x,2.315,2.533,.036,.071,0xffeecd)
}

function lightboxes(b:Batch,q:Hall){
  const {u}=q.axis,edge=cross.inner+u
  const span=q.w/2
  for(let j=0;j<3;j++){
    const d=edge*(j+.5)/3
    b.box('column',d,span-.102,1.421,.153,1.737,.807,ink)
    b.box('lamp',d,span-.183,1.421,.017,1.652,.759,0xfff1cd)
    b.face('ad'+j,d,span-.197,1.421,.725,1.622,-HALF)
  }
}

function shell(state:Layout,b:Batch,q:Hall){
  const {axis,gate,w,loc}=q,half=w/2,d=depth(q)
  const atNorth=loc==='north',atSouth=loc==='south'
  state.rooms.push(box(axis,-.832,gate-.063,-half,half))
  b.sweep(ceramic(b,'paver'),0,d,[[-half,0,.78],[0,0],[half,0,.78]],0xb0a99f,1.2192)
  const roof=(a:number,z:number,l:number,r:number)=>
    b.sweep('cement',a,z,[[l,h],[r,h]],0xb8ac98)
  if(atNorth){
    roof(0,4.868,-half,half)
    roof(4.868,6.986,-4.47,4.47)
    roof(6.986,d,-half,half)
  }else roof(0,d,-half,half)
  for(const k of [-1,1]){
    const x=k*half
    const wall=(a:number,z:number)=>{
      b.sweep(field(b,'norman'),a,z,[[x,0,.63],[x,1.413,1.05],[x,h,.789]],0xfff0da,1.524)
      if(!atSouth||k<0){
        const face=x-k*.014
        b.sweep(porcelain(b,true),a,z,[[face,.734],[face,2.754]],0xf5eadd,1.829)
        b.box('base',(a+z)/2,face,2.718,.037,.136,z-a,loc==='fifty'?0x275a55:0x8e4d32)
      }
    }
    if(atSouth&&k>0){
      const a=cross.inner+axis.u,z=a+cross.width
      wall(0,a);wall(z,d)
      state.rooms.push(box(axis,a,z,half-.592,half+.306))
      state.blocks.push(box(axis,(a+z)/2-.037,(a+z)/2+.037,half-.089,half+.085))
      lightboxes(b,q)
    }else if(atNorth){wall(0,4.868);wall(6.986,d)}
    else wall(0,d)
  }
  // Fluorescent pairs recessed between transverse concrete beams.
  const count=Math.round(w/2.286)
  for(let i=0;i<count;i++){
    const x=(i+.5)*w/count-half
    const len=atNorth?4.853:d
    b.box('column',len/2,x-w/count/2,h-.216,.268,.421,len,0xa69c8b)
    for(let j=0;j<=(atSouth?2:1);j++){
      const v=j===0?gate*.41:j===1?(atNorth?3.983:atSouth?5.321:5.44):8.38
      b.box('column',v,x,h-.384,1.431,.144,.337,0x5c594d)
      for(const k of [-1,1])b.box('lamp',v+k*.064,x,h-.468,1.34,.041,.103,0xfff7dd)
    }
  }
  const beam=atSouth?2.869:3.024
  b.box('column',0,0,(h+beam)/2,w,h-beam,.309,0x968873)
  b.box('column',0,0,beam,w,.087,.411,paint)
}

function southWay(b:Batch,q:Hall){
  const key=plate(b,'lincoln-direction-change',1710,219,(p,w,h)=>{
    p.fillStyle='#101518';p.fillRect(0,0,w,h)
    p.fillStyle=red;p.fillRect(0,0,297,h)
    label(p,'Exit',21,109,162,264)
    label(p,'65 St & Columbus Av',321,59,88,654)
    label(p,'Lincoln Center',321,157,88,628)
    p.fillStyle='#fff';p.fillRect(996,9,4,201)
    label(p,'Underpass to',1033,57,84,492)
    label(p,'Uptown',1033,155,81,338)
    bullets(p,'1',1448,151,48)
    arrow(p,1602,106,75,1)
  })
  const x=3.818
  b.box('column',.163,x,2.59,4.065,.536,.15,ink)
  b.face(key,.084,x,2.59,3.996,.493,0)
  b.face(plate(b,'lincoln-return',1442,190,transferFace('Downtown','1')),.244,x,2.59,3.985,.49,PI)
  for(const k of [-1,1])b.box('column',.163,x+k*1.47,2.876,.061,.386,.049,ink)
  // Brick landing pier protects the end of the center aisle.
  b.box('column',q.gate-.238,-4.469,1.613,.374,3.226,.379,paint)
}

export function controls(state:Layout,b:Batch){
  const {main}=state
  const halls=main.ctx.map(ctx=>hall(main,ctx))
  if(main.id===stage)halls.push(south(main))
  for(const q of halls)run(state,b,q.axis,()=>{
    shell(state,b,q)
    bank(state,b,q)
    street(state,b,q)
    if(q.loc==='south'){
      southWay(b,q)
      state.blocks.push(box(q.axis,q.gate-.451,q.gate,-4.689,-4.248))
    }else if(q.loc==='fifty'||!q.up)kiosk(state,b,q)
  })
  return halls.map(q=>{
    const {u,v}=position(q.axis,1.009,0)
    const axis=roomFrame(u,v,0),length=q.w/2-.843
    return {axis,a:-length,z:length,lanes:[0]}
  })
}
