// NYCT FEIS figures S.4-3 14–21 show the two independent southern fare
// areas, the Broadway oval at the north end, the Seventh Avenue subway
// over the Flushing lobby and the long mezzanine under Eighth Avenue.
import type {Batch} from './geometry.ts'
import {avenue,broadway,lower,position,street,upper,west,east,
  threshold,type Layout,type Axis} from './times-plan.ts'
import {lobby,lobbyHeight,type Lobby} from './times-lobby.ts'
import {broadwayInlays,lowerInlays,upperInlays} from './times-inlays.ts'
import {broadwayBooths,indOffices,seventhBooths} from './times-rooms.ts'
import {across} from './nyc-sign-placement.ts'
import {towardTransfer,gateArrow} from './union-signs.ts'
import {porcelain} from './bmt-ceramic.ts'
import {eastboundTransfers} from './times-signs.ts'
import {concoursePair} from './union-gallery-signs.ts'
import type {Connection} from '../nyc-selection.ts'

const westFace=-14.72
const by=broadway(upper),irt=avenue(upper),lo=avenue(lower),along=street(upper)
const northEnd=106.714
const cut=position(by,northEnd,westFace).v
const eastEdge=(v:number)=>by.u+(westFace+by.s*(v-by.v))/by.c
const northAt=(v:number)=>(v-by.v+by.s*westFace)/by.c
const portal=threshold

function blade(state:Layout,b:Batch,axis:Axis,d:number,x:number,
  front:Connection,back:Connection){
  const pair=concoursePair(b,front,back)
  b.onRail(d=>state.frame(axis,d),()=>{
    const roof=lobbyHeight(front==='to-725'&&back==='to-A27'?'A27':'127',axis.h)
    across(b,{d,x,floor:0,roof,width:pair.width,height:pair.height,clearance:2.286},pair.front,pair.back)
  })
}

export function eighthAvenue(state:Layout,b:Batch){
  const id='A27'
  lobby(state,b,{id,axis:irt,a:-79.3,z:251.36,l:-284.197,r:-258.781,rows:[-280.51,-275.21,-267.64,-262.91],
    doors:[[-1,-74.3,-61.3,'W 40 St & 8 Av'],[1,-74.3,-61.3,'W 40 St & 8 Av'],
      [-1,-9.1,4.61,'Port Authority Bus Terminal','EL288X'],[1,-3.015,3.015],
      [-1,38.546,54.96,'Port Authority Bus Terminal','EL289X'],
      [1,61.22,79.91,'W 42 St & 8 Av'],[-1,72.78,89.4,'W 42 St & 8 Av'],
      [-1,158.15,166.8,'W 43 St & 8 Av'],
      [-1,232.17,245.54,'W 44 St & 8 Av','EL290X'],[1,231,242.1,'W 44 St & 8 Av']]})
  lobby(state,b,{id,axis:along,a:-258.781,z:west,l:-3.015,r:3.015,endWalls:false})
  const h=lobbyHeight(id,upper)
  b.onRail(d=>state.frame(irt,d),()=>{
    for(const [i,v] of [-55.37,-23.41,6.23,34.187,66.541,94.174,125.943,161.853,208.18,229.17].entries()){
      const x=-271.52
      const north=v<0?towardTransfer(b,'Times Square',eastboundTransfers):v<42?
        gateArrow(b,'Port Authority Bus Terminal',-1,true):v<97?
        towardTransfer(b,'Uptown & Queens','ACE',true):gateArrow(b,'W 44 St & 8 Av',0,true)
      const south=v>0?towardTransfer(b,'Times Square',eastboundTransfers):
        gateArrow(b,'W 40 St & 8 Av',0,false)
      across(b,{d:v,x,floor:0,roof:h,width:i%3===2?2.725:2.464,height:.375,clearance:2.173},north,south)
    }
  })
  indOffices(state,b)
  blade(state,b,along,-251.43,0,'to-725','to-A27')
  b.onRail(d=>state.frame(along,d),()=>{
    b.box('tile',west,0,(h+2.96)/2,6.03,h-2.96,.162,0xdfd9cc)
  })
}

// Close the small triangular joint at each intersection with Broadway.
// The long passage is square to Seventh Ave, the oval and its colonnade
// follow Broadway, angled about sixteen degrees west of grid north.
function intersection(state:Layout,b:Batch,room:Lobby,lo:number,hi:number){
  const x=room.r
  const y=lobbyHeight(room.id,upper)
  b.onRail(d=>state.frame(irt,d),()=>{
    const width=(v:number)=>eastEdge(v)-x+.102
    const at=()=>x-.028
    b.sweep(porcelain(b),lo,hi,[[0,-.004],[1,-.004]],0xc9beaa,3.6576,.5,at,undefined,
      (v,u)=>[u/3.6576,v/3.6576],width)
    b.sweep('cement',lo,hi,[[0,y+.006],[1,y+.006]],0xbcb6a6,2.4384,.5,at,undefined,undefined,width)
    for(let v=lo;v<hi;v+=.81){
      const edge=eastEdge(v)+.274
      state.rooms.push({axis:irt,a:v-.23,z:Math.min(hi,v+.81)+.23,l:x-.33,r:edge})
    }
    for(const v of [lo,hi]){
      const w=width(v)
      if(w>.061)b.box('tile',v,x+w/2,y/2,w,y,.088,0xdedbd1)
    }
  })
}

export function upperSquare(state:Layout,b:Batch){
  const id='127'
  const main:Lobby={id,axis:irt,a:-22.2,z:87.82,l:-16.46,r:16.46,rows:[-12.02,-3.048,3.048,12.02],
    doors:[[-1,-7.15,7.15],[1,-7.15,7.15],[1,53,87.82],
      [-1,54.608,72.736,'W 42 St & 7 Av'],[1,31.214,45.29,'W 42 St & 7 Av','EL231X']]}
  lobby(state,b,main)
  lobby(state,b,{id,axis:irt,a:-93.21,z:-67.78,l:-13.98,r:13.98,rows:[-3.1,3.1],
    doors:[[-1,-85.2,-74.41,'W 40 St & 7 Av'],[1,-85.2,-74.41,'W 40 St & 7 Av']]})
  lobby(state,b,{id,axis:along,a:-60.54,z:-16.46,l:-7.15,r:7.15,
    rows:[-4.03,4.03],doors:[[2,-7.15,7.15],[-1,-56.35,-46.1,'W 41 St & 7 Av']]})
  const cross:Lobby={id,axis:irt,a:-7.15,z:7.15,l:16.46,r:eastEdge(7.15),
    rows:[22.06,30.91,39.74,48.61],doors:[[-1,-7.15,7.15],[1,-7.15,7.15]]}
  lobby(state,b,cross)
  intersection(state,b,cross,-7.15,7.15)
  const north:Lobby={id,axis:irt,a:53,z:87.82,l:16.46,r:portal,rows:[23.16,31.817],
    doors:[[-1,53,87.82],[1,53,cut],[1,73.96,82.46]]}
  lobby(state,b,north)
  intersection(state,b,north,53,cut)
  for(const v of [-4.035,24.153,46.71,64.5])blade(state,b,irt,v,0,'to-902','to-725')
  for(const u of [19.85,53.341])blade(state,b,along,u,4.89,'to-R16','to-127')
  blade(state,b,along,31.37,-80.325,'to-902','to-127')
  blade(state,b,along,24.531,-59.43,'to-R16','to-127')
  blade(state,b,along,-25.17,0,'to-R16','to-725')
  b.onRail(d=>state.frame(along,d),()=>{
    const y=lobbyHeight(id,upper)
    b.box('tile',portal,-78.21,(y+3.61)/2,8.512,y-3.61,.183,0xe9dfcf)
    b.box('column',portal,-78.21,3.597,8.536,.104,.287,0x8c8276)
  })
  upperInlays(state,b)
  seventhBooths(state,b)
}

export function broadwaySquare(state:Layout,b:Batch){
  const id='R16'
  lobby(state,b,{id,axis:by,a:14.26,z:northEnd,l:westFace,r:-westFace,rows:[-11.85,-2.03,2.03,11.85],
    doors:[[-1,northAt(-7.15),northAt(7.15)],[-1,northAt(53),northEnd],
      [1,75.81,90.538,'W 42 St & Broadway']]})
  lobby(state,b,{id,axis:by,a:-55.703,z:-14.98,l:-12.818,r:12.818,rows:[-2.4,2.4],
    doors:[[1,-43.655,-27.71,'40 St & Broadway'],[-1,-43.655,-27.71,'40 St & Broadway']]})
  for(const v of [38.5,55.23,92.558])blade(state,b,by,v,0,'to-902','to-725')
  broadwayInlays(state,b)
  broadwayBooths(state,b)
  b.onRail(d=>state.frame(by,d),()=>{
    const h=lobbyHeight(id,upper)
    // Paired coloured stanchions frame the north door to the shuttle.
    for(const k of [-1,1])for(const j of [-2,0,2]){
      const x=k*(10.33+.679*j),d=74.51
      b.pole('column',d,x,h*.5,.149,h,0x867c65)
      b.pole('steel',d,x,.115,.21,.232,0x6f6d64)
      b.pole('steel',d,x,h-.24,.205,.214,0xbbb49f)
      state.blocks.push({axis:by,a:d-.161,z:d+.161,l:x-.161,r:x+.161})
    }
  })
}

export function lowerSquare(state:Layout,b:Batch){
  const id='725',axis=street(lower),l=-6.81,r=6.81
  lobby(state,b,{id,axis,a:east,z:44.79,l,r,rows:[-4.459,4.459],
    doors:[[-1,-11.827,11.827],[1,-11.827,11.827],[-2,-3.015,3.015]]})
  for(const k of [-1,1]){
    lobby(state,b,{id,axis:lo,a:k>0?r:-43.61,z:k>0?43.61:l,l:-11.827,r:11.827,
      rows:[-2.971,2.971],doors:[[-2*k,-11.827,11.827]]})
    for(const u of [-70.41,-49.75,-21.5,-2.229])
      blade(state,b,axis,u,k*3.258,'to-127','to-A27')
    blade(state,b,lo,19.871*k,0,k>0?'to-127':'to-725',k>0?'to-725':'to-127')
  }
  lowerInlays(state,b)
}
