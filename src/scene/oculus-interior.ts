// Common geometry for the transit hall and the six IRT entrances.
import {type Batch,PI} from './geometry.ts'
import {position,type Axis,type Layout,type Room} from './hub-plan.ts'
import {blade,block,box,corners,run,skin} from './hub-room.ts'
import {installLift} from './hub-lift.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {across} from './nyc-sign-placement.ts'
import {beltRun,guard,stairRun} from './atlas-stack-stairs.ts'
import {gateArrow,label,plate} from './union-signs.ts'
import {turnstiles,reader} from './verdi-gates.ts'
import {turn,lowerRoof} from './oculus-plan.ts'

export const steel=0xb2b5b3,white=0xe7e7e3
export const door=1.226,depth=2.54,width=2.21
type Lift={code:string;levels:number[];labels:string[];dir?:number;glass?:boolean}
export function shaft(axis:Axis,d:number,x:number,lift:Lift){
  const {dir=1,levels:[h]}=lift
  const car=turn(axis,d-dir*depth/2,x,dir>0?0:PI,h)
  return {...lift,car}
}
export function carHole(car:Axis,h:number){return box({...car,h},0,depth,-width/2,width/2)}
export function elevator(state:Layout,b:Batch,s:ReturnType<typeof shaft>){
  const {code,levels,labels,car,glass}=s
  const h=levels[0],rise=levels.at(-1)!-h
  const through=code==='EL712'||code==='EL713'
  installLift(state,b,{axis:car,code,width:width-.242,depth,door,rise,through,labels,glazedSides:glass,
    intermediate:levels.slice(1,-1).map(h0=>({height:h0-h}))})
  for(const [i,level] of levels.entries()){
    const axis={...car,h:level}
    const clear=(levels[i+1]??(level+3.358))-level
    const end=i>0&&through,lip=end?depth:0,k=end?1:-1
    block(state,carHole(axis,level))
    run(state,b,axis,()=>{
      const panel=plate(b,'hub-elevator-'+code+'-'+i,836,134,(p,w,h)=>{
        p.fillStyle='#19212b';p.fillRect(0,0,w,h)
        label(p,code,23,66,78,216)
        label(p,labels[i?0:levels.length-1],274,66,83,w-296)
      })
      const g=glass?'glass':'tile'
      for(const sign of [-1,1]){
        const x=sign*(width/2-.046)
        b.box(g,depth/2,x,clear/2,.064,clear,depth,glass?0x97b2b6:white)
        for(const d of [.061,depth-.061,depth/2])b.box('steel',d,x,clear/2,.115,clear,.112,steel)
        const side=(width-door)/2
        b.box('steel',lip,sign*(door+side)/2,1.121,side,2.242,.127,steel)
        b.box('column',lip-k*.051,sign*(door/2+.026),1.121,.044,2.242,.083,0x5e6161)
        b.box('steel',lip+k*.074,sign*(door/2+.235),1.183,.137,.619,.055,0x7d8182)
        for(const y of [1.04,1.172]){
          b.box('rubber',lip+k*.108,sign*(door/2+.235),y,.086,.083,.025,0x222229)
          b.box('lamp',lip+k*.124,sign*(door/2+.235),y,.049,.047,.016,0xfff5ac)
        }
      }
      b.box(g,end?0:depth,0,clear/2,width-.097,clear,.064,glass?0x97b2b6:white)
      b.box('steel',lip,0,2.21,width,.118,.135,steel)
      b.box('steel',lip,0,(2.264+clear)/2,width,clear-2.264,.111,0xbac1c1)
      b.face(panel,lip+k*.061,0,2.471,1.868,.301,end?PI:0)
      if(i===levels.length-1)b.box('steel',depth/2,0,clear-.038,width,.076,depth,steel)
    })
  }
}

type Step={axis:Axis;d:number;x:number;width:number;to:number;dir:number;motor?:string;down?:boolean}
export function shaftStep(state:Layout,b:Batch,q:Step){
  const {axis,d,x,width:w,to,dir,motor,down}=q
  const rise=to-axis.h,span=motor?beltRun(rise):stairRun(rise)
  const one=state.lines.get('138')!
  const ctx={...one.ctx[0],b,f:0,y:lowerRoof}
  const low=box(axis,d,d+dir*span,x-w/2,x+w/2)
  const high={...low,axis:{...axis,h:to}}
  run(state,b,axis,()=>{
    const bank=accessBay(b,0,0,0,lowerRoof,1,ctx.labels,0x9aa1a3,false,false,false,true)
    if(motor)bank.escalator(d+dir*span/2,dir,motor,rise,x,w,undefined,down,'',span)
    else bank.stair(d+dir*span/2,dir,w,'',rise,x,false,undefined,'openBelow')
    const o=bank.openings[0]
    one.flights.push({axis,o,ctx,from:axis.h,to})
    guard({...ctx,f:rise},o)
  })
  block(state,low,.28);block(state,high,.28)
  return {low,high}
}

export function lamps(b:Batch,q:Room,roof:number,stride=3.71){
  for(let i=0;i<Math.floor((q.z-q.a)/stride);i++){
    const d=q.a+(i+.51)*stride,n=Math.max(1,Math.round((q.r-q.l)/3.174))
    for(let j=0;j<n;j++){
      const x=q.l+(q.r-q.l)*(j+.5)/n
      b.pole('column',d,x,roof-.016,.143,.033,0x535458)
      b.pole('lamp',d,x,roof-.043,.109,.022,0xfff6e3)
    }
  }
}
// Parallel door leaves at the side of the opening keep a physical
// accessible lane and direct sightlines in both directions.
export function portal(state:Layout,b:Batch,axis:Axis,d:number,a:number,z:number,n:number,
  exit:string,entry:string,route:string,s=1,ada=false){
  const edge=a+.415+n*.783,gate=edge+.786
  run(state,b,axis,()=>{
    turnstiles(b,d,s,n,a+.415+n*.3915)
    for(const u of [edge+.148,edge+1.463]){
      b.box('steel',d,u,.548,.136,1.098,.252,steel)
      if(ada&&u<gate)reader(b,d+s*.164,u,s)
      b.box('glass',d-s*.373,u,.554,.021,.781,.575,0x8ea9aa)
    }
    for(const [l,r] of [[a,a+.307],[edge+1.527,z]])if(r>l){
      const m=Math.ceil((r-l)/.13)
      for(let j=0;j<=m;j++)b.box('steel',d,l+(r-l)*j/m,1.362,.027,2.725,.039,steel)
      for(const h of [.091,.264,2.31,2.634])b.box('steel',d,(l+r)/2,h,r-l,.069,.056,steel)
    }
    const p=gateArrow(b,exit,0,false),q=wayfinding(b,entry,route)
    blade(b,d,(a+z)/2,3.265,Math.min(3.624,z-a-.093),s>0?p:q,s>0?q:p)
    for(const x of [a+.066,z-.066])b.box('column',d,x,1.63,.134,3.26,.131,steel)
  })
  block(state,box(axis,d-.695,d+.695,a,edge+.051))
  block(state,box(axis,d-.235,d+.235,edge+1.427,z))
  return position(axis,d,gate)
}

export function display(state:Layout,b:Batch,d:number,x:number,up=true){
  const {deck:{panels}}=state.lines.get('138')!.ctx.find(q=>q.deck.uptown===up)!
  across(b,{d,x,width:1.914,height:.392,roof:3.275,floor:0,clearance:2.206},
    panels.clock,panels.clockReverse,true)
}
export function walls(state:Layout,b:Batch,q:Room,ceiling:number,floor:Room[]=[],cuts:Room[]=[]){
  state.rooms.push(q)
  skin(state,b,corners(q),q.axis.h,floor,false,1.175)
  skin(state,b,corners(q),q.axis.h+ceiling,cuts,true,1.21)
}
