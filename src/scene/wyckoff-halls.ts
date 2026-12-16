import {type Batch} from './geometry.ts'
import {type Layout,type Room,inside,position} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {lobby} from './paid-halls.ts'
import {cuts} from './paid-wells.ts'
import {panel} from './mixed-station.ts'
import {gateArrow} from './union-signs.ts'
import {connector} from './union-gallery-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {bank,beltA,beltW,beltX,bottom,high,ivory,low,lower,metal,mHigh,mLow,navy,side,
  sideOfEl,stairX,upper} from './wyckoff-plan.ts'
import {shaft} from './wyckoff-lift.ts'

export const y=2.871,limit=beltX-beltW/2
const wingEdge=49.45,offset=7.8,light=0xf1ece3

// Cream round columns flanking the cased services overhead. The three
// indigo courses run through the piers, below and beside the sash windows.
function details(state:Layout,b:Batch,hall:Room,rows:number[],start:number,spacing:number,
  kept:[number,number,number][]){
  const {axis,a,z,l,r}=hall
  const free=(d:number,x:number,pad:number)=>!state.blocks.some(o=>inside(o,position(axis,d,x),pad))
  run(state,b,axis,()=>{
    for(const [x,u,v] of kept)for(const h of [.254,1.173,2.254])
      b.box('tile',(u+v)/2,x,h,.045,.1524,v-u,navy)
    for(const k of [-1,1]){
      const x=k<0?l+.335:r-.335
      for(let j=0;j<4;j++)b.pipe('column',a,z,x-k*.063*j,y-.071,.022,0x8d928c)
    }
    for(let d=start;d<z-.52;d+=spacing){
      let begin=l
      for(let v=l;v<=r;v+=.156){
        if(v<r-.157&&free(d,v,.174))continue
        if(v-begin>.256){
          b.box('column',d,(v+begin)/2,y-.089,v-begin,.178,.224,0xbab9ab)
          b.box('column',d,(v+begin)/2,y-.181,v-begin,.031,.289,metal)
        }
        begin=v+.156
      }
      for(const x of rows){
        if(!free(d,x,.934))continue
        state.blocks.push(box(axis,d-.217,d+.217,x-.217,x+.217))
        b.pole('column',d,x,y/2,.229,y,ivory)
        b.pole('cement',d,x,.108,.238,.216,0xbab8a7)
        b.pole('steel',d,x,y-.213,.244,.112,0xcdc9bc)
        b.box('column',d,x,y-.091,.647,.182,.596,0xcfcdbd)
      }
    }
    // Small dark square insets amidst the larger white tiles.
    for(let d=a+.619;d<z-.161;d+=2.4384)for(let x=l+.812;x<r-.2;x+=2.4384){
      if(free(d,x,.233))b.box('tile',d,x,.002,.298,.004,.298,0x807e73)
    }
  })
}

export function canarsieHall(state:Layout,b:Batch,stair:Room){
  const line=state.lines.get('L17')!,{holes}=cuts(state,low)
  const main=box(lower,-62.63,side,-offset,7.2)
  const a=main.a
  lobby(state,b,line,main,y,{holes,band:0,lights:[-5.34,-1.994,2.164,5.034],tone:1.11,
    open:[{k:-1,d:(side+wingEdge)/2,w:side-wingEdge},
      {k:1,d:35.62,w:5.64,exit:'Myrtle Av & Wyckoff Av',lanes:3},
      {k:1,d:-22.6,w:6.06,exit:'Palmetto St & Wyckoff Av',lanes:0,highExit:'paired'}]})
  details(state,b,main,[-3.458,3.458],a+2.773,6.096,[
    [-offset,a,wingEdge],[7.2,a,-25.63],[7.2,-19.57,32.8],[7.2,38.44,side]])
  run(state,b,lower,()=>{
    const toward=connector(b,'to-M08'),back=connector(b,'to-L17',0,true)
    for(const d of [-52.422,-29.546,-5.254,22.416,44.14])
      panel(b,d,-5.199,y,2.979,toward,back)
    for(const [i,d] of [-22.6,35.62].entries()){
      const exit=i?'Myrtle Av & Wyckoff Av':'Palmetto St & Wyckoff Av'
      panel(b,d,5.292,y,2.896,gateArrow(b,exit,1,false),gateArrow(b,exit,-1,false))
    }
    panel(b,53.88,-2.029,y,2.847,connector(b,'to-M08',-1),back)
    panel(b,53.88,2.081,y,2.847,gateArrow(b,'Wyckoff Av',-1,true,'M'),back)
  })
  const wing=box(bank,offset,24.073,wingEdge,limit),foot=box(bank,offset,beltA,limit,side)
  const mouth=(k:number,u:number,v:number)=>({k,d:(u+v)/2,w:v-u})
  lobby(state,b,line,wing,y,{above:[shaft,stair],lights:[51.61,56.725,60.558],band:0,
    open:[mouth(-2,wingEdge,limit),mouth(1,offset,beltA)]})
  lobby(state,b,line,foot,y,{lights:[64.469],band:0,
    open:[mouth(-2,limit,side),mouth(-1,offset,beltA),mouth(2,limit,limit+beltW)]})
  run(state,b,bank,()=>{
    const toward=connector(b,'to-M08'),back=connector(b,'to-L17',0,true)
    panel(b,bottom-.673,stairX,y,3.145,wayfinding(b,'Exit Wyckoff Av','M'),back)
    panel(b,16.573,54.236,y,2.681,wayfinding(b,'Street & M mezzanine','','EL396'),back)
    panel(b,beltA-.516,beltX-.816,y,1.536,toward,back)
    panel(b,beltA-.516,beltX+.816,y,1.536,wayfinding(b,'No Entry'),back)
    for(const h of [.254,1.173,2.254]){
      b.box('tile',(wing.a+wing.z)/2,wingEdge,h,.045,.1524,wing.z-wing.a,navy)
      b.box('tile',(beltA+wing.z)/2,limit,h,.045,.1524,wing.z-beltA,navy)
    }
  })
  return [{axis:lower,a:a+2,z:side-1.858,lanes:[-5.373,-2.156,2.13,5.299],spacing:15.31}]
}

// Three upper lights tilt out under the continuous lintel. These are
// view windows in the suspended passage, not additional entrances.
function windows(state:Layout,b:Batch,q:Room,edge:number,u:number,v:number){
  const {axis}=q
  const n=Math.ceil((v-u)/1.188),pitch=(v-u)/n
  state.blocks.push(box(axis,u,v,edge-.063,edge+.063))
  run(state,b,axis,()=>{
    const middle=(u+v)/2
    b.box('cement',middle,edge,.264,.263,.528,v-u,light)
    b.box('tile',middle,edge,.257,.271,.142,v-u,navy)
    b.box('column',middle,edge,y-.194,.282,.388,v-u,ivory)
    for(const h of [.532,1.263,1.981,2.495])
      b.box('column',middle,edge,h,.136,.061,v-u,metal)
    for(let i=0;i<=n;i++)b.box('steel',u+pitch*i,edge,1.519,.103,2.034,.063,metal)
    for(let i=0;i<n;i++){
      const d=u+pitch*(i+.5)
      b.box('glass',d,edge,1.252,.036,1.427,pitch-.054,0xb2d2d3)
      const angle=i%3?.196:0
      b.box('glass',d,edge-angle,2.233,.035,.475,pitch-.048,0xaac9ca,0,0,-angle*2)
      b.box('steel',d,edge-angle*1.41,2.021,.042,.044,pitch-.029,metal)
    }
  })
}

export function myrtleHall(state:Layout,b:Batch){
  const line=state.lines.get('M08')!,{above}=cuts(state,high)
  const bridge=4.75,q=box(upper,-55.116,-23.318,-4.476,bridge)
  const mid=(mLow+mHigh)/2,span=mHigh-mLow
  const bays=[-54.1,-47.31,-40.52,-33.73]
  lobby(state,b,line,q,y,{above,lights:[-2.384,2.421],band:0,tone:1.15,
    open:[{k:1,d:mid,w:span},...bays.map(a=>({k:-1,d:a+3.08,w:6.16}))]})
  for(const d of bays)windows(state,b,q,q.l,d,d+6.16)
  details(state,b,q,[-1.914,1.914],q.a+3.268,6.096,[[bridge,q.a,mLow],[bridge,mHigh,q.z]])
  const arm=box(upper,mLow,mHigh,bridge,sideOfEl)
  lobby(state,b,line,arm,y,{band:0,tone:1.15,lights:[6.021,9.306],
    open:[{k:-1,d:mid,w:span},{k:1,d:mid,w:span}]})
  // Stand across the bridge to read the same directions from either end.
  const transverse={...upper,s:upper.c,c:-upper.s}
  run(state,b,transverse,()=>{
    for(const d of [bridge+.149,sideOfEl-.467])for(const k of [-1,1]){
      panel(b,d,-mid+k*1.986,y,3.256,
        k<0?connector(b,'to-L17',0,true):wayfinding(b,'Exit Wyckoff Av','L','',true),
        k<0?wayfinding(b,'M trains','','EL398'):connector(b,'to-M08'))
    }
    for(const d of [-mLow,-mHigh])for(const h of [.254,1.173,2.254])
      b.box('tile',(bridge+sideOfEl)/2,d,h,.047,.1524,sideOfEl-bridge,navy)
  })
  return [{axis:upper,a:q.a+1.352,z:q.z-1.614,lanes:[-3.146,3.15],spacing:14.25}]
}
