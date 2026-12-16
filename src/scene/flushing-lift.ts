// The junctions along Roosevelt Avenue use several levels on the same
// shaft. Place the cab, masonry cuts and landing faces on a single grid.
import {type Batch,HALF} from './geometry.ts'
import {type Axis,type Layout,type Line,type Room,mapped,position} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import type {BayContext} from './nyc-bay.ts'
import {installLift} from './hub-lift.ts'
import {plate} from './union-signs.ts'
import {accessibility,bullets,label,span} from './nyc-sign-graphics.ts'

type Stop=[height:number,name:string,board:string,routes:string,through?:boolean]
const steel=0x9da6a4,bright=0xd5d7cd,ink=0x161b20,trim=0x445653,frame=0x35554c

export function tower(axis:Axis,d:number,x:number,half:number,width:number){
  return box(axis,d-half,d+half,x-width,x+width)
}
export function liftWell(ctx:BayContext,line:Line,q:Room,to:number,code:string){
  const from=line.axis.h
  const o={...mapped(q.axis,q,line.axis),entry:false,ascent:ctx.north,
    opening:from>to?'down' as const:'up' as const}
  ctx.openings.push(o)
  line.flights.push({ctx,o,from,to,lift:code})
}

function instruction(b:Batch,code:string,title:string,routes:string){
  return plate(b,'flushing-lift-'+code+'-'+title+'-'+routes,1140,196,(p,w,h)=>{
    p.fillStyle='#0b1015';p.fillRect(0,0,w,h)
    p.fillStyle='white';p.fillRect(0,8,w,4)
    accessibility(p,84,104,55)
    const max=Math.min(w-195-routes.length*111,span(p,title,69)+16)
    label(p,title,173,108,94,max)
    if(routes)bullets(p,routes,185+max+routes.length*54,107,49,111)
  })
}

export function glassLift(state:Layout,b:Batch,shaft:Room,code:string,stops:Stop[],cap:number,start=0){
  const floor=stops[0][0],top=stops.at(-1)!,rise=top[0]-floor
  const levels=stops.map(([h,,,,through])=>({height:h-floor,through}))
  const axis={...shaft.axis,...position(shaft.axis,shaft.a,(shaft.l+shaft.r)/2),h:floor}
  const depth=shaft.z-shaft.a,w=(shaft.r-shaft.l)/2,door=Math.min(1.264,w*2-.866)
  installLift(state,b,{axis,rise,through:top[4],intermediate:levels.slice(1,-1),code,
    width:w*2-.282,depth,door,startLevel:start,labels:stops.map(s=>s[1])})
  const total=rise+cap,mid=depth/2
  const tag=plate(b,'flushing-lift-id-'+code,518,126,(p,width,height)=>{
    p.fillStyle='#121619';p.fillRect(0,0,width,height)
    label(p,code,width/2,height*.53,96,width-38,'white','center')
  })
  run(state,b,axis,()=>{
    for(const k of [-1,1]){
      const x=k*(w-.062)
      b.box('glass',mid,x,total/2,.056,total,depth,0x73989a)
      for(const d of [.069,mid,depth-.069]){
        b.box('column',d,x,total/2,.132,total,.138,frame)
        b.box('steel',d,k*w,total/2,.021,total,.058,steel)
      }
      b.box('column',mid,x-k*.067,total/2,.071,total,.093,trim)
      for(const d of [mid-.143,mid+.143])b.pole('steel',d,x-k*.063,total/2,.019,total,steel)
    }
    b.box('steel',mid,0,total+.013,w*2+.099,.122,depth+.116,frame)
    for(const [i,[h,,title,routes,through]] of stops.entries()){
      state.blocks.push({...shaft,axis:{...shaft.axis,h}})
      const y=h-floor,path=(levels[i+1]?.height??total)-y
      const d=through?depth:0,k=through?1:-1,back=depth-d,margin=w-door/2
      b.box('glass',back+k*.019,0,y+path/2,w*2-.089,path,.048,0x719093)
      for(const s of [-1,1]){
        const x=s*(w-margin/2)
        b.box('steel',d,x,y+1.093,margin,2.186,.152,steel)
        b.box('chrome',d+k*.081,s*(door/2+.041),y+1.081,.068,2.162,.057,bright)
        b.box('rubber',d+k*.083,x,y+1.135,.131,.374,.043,ink)
        for(const v of [-.071,.071]){
          b.box('steel',d+k*.114,x,y+1.135+v,.093,.086,.029,bright)
          b.box('lamp',d+k*.132,x,y+1.135+v,.047,.047,.018,0xd9e9b2)
        }
        b.box('column',back,s*(w-.261),y+path/2,.061,path,.087,frame)
        b.box('steel',mid,s*(w-.05),y+.174,.161,.341,depth,steel)
        for(const v of [.931,2.239,path-.065])
          b.box('column',mid,s*(w-.051),y+v,.131,.094,depth,frame)
        b.box('rubber',mid,s*(w+.022),y+2.119,.052,.231,.781,ink)
        b.face(tag,mid,s*(w+.053),y+2.119,.745,.185,s*HALF)
      }
      for(const v of [.11,.953,2.136,path-.065])
        b.box('column',back,0,y+v,w*2,.115,.113,frame)
      b.box('steel',d,0,y+2.396,w*2,.436,.105,trim)
      if(path>2.618)b.box('glass',d,0,y+(2.611+path)/2,w*2-.118,path-2.611,.046,0x719093)
      b.box('lamp',d+k*.098,0,y+2.22,door,.033,.122,0xfff5d5)
      b.box('rubber',d+k*.087,0,y+2.429,w*2-.063,.342,.084,ink)
      b.face(instruction(b,code,title,routes),d+k*.136,0,y+2.429,w*2-.107,.327,k<0?0:Math.PI)
      b.face(tag,d+k*.086,k*(w-margin/2),y+1.819,.342,.091,k<0?0:Math.PI)
    }
  })
}
