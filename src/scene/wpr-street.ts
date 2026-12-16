import {atlasStops} from '../nyc-atlas.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Axis} from './outdoor-frame.ts'
import {member} from './outdoor-frame.ts'
import {concourse,stationBooth} from './outdoor-concourse.ts'
import {entryBoard,streetLift} from './outdoor-vestibule.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {gateArrow} from './union-signs.ts'
import {bars,stairs,vendor} from './jerome-steel.ts'
import {surround} from './jerome-mosholu.ts'
import {cars,halls,wprStreet,wprTrain,wprName,spruce,red,cream,type Mezz} from './wpr-plan.ts'

const steel=0x959e9c,glass=0x94b7bb
export function enclosure(a:Axis,base:number,k:number,lower:string,upper:string){
  const {box}=a
  for(const s of [-1,1]){
    surround(a,s,-base,0,s===k?lower:undefined)
    surround(a,s,0,2.919,s===-k?upper:undefined)
    box('glass',0,s*1.212,(2.957-base)/2,.094,base+2.957,2.47,glass)
    box('steel',0,s*1.21,(2.957-base)/2,.118,base+2.957,.116,steel)
    for(const t of [-1,1])box('column',t*1.21,s*1.212,(2.957-base)/2,.167,base+2.957,.143,spruce)
    for(let h=.043;h<2.931+base;h+=1.254)box('steel',0,s*1.232,h-base,.077,.098,2.458,steel)
    for(let i=0;i<5;i++)box('steel',0,s*1.219,2.891+i*.072,.156,.059,2.555,steel)
  }
  box('steel',0,0,3.073,2.623,.426,2.893,steel)
  box('column',0,0,3.287,2.882,.163,3.138,spruce)
}

export function towers(ctx:BayContext){
  const {id,b}=ctx,{drop}=halls[id]
  const street=wprStreet(id),routes=wprName(id),{along}=concourse(ctx,0)
  for(const {d,x,k,code,lower} of cars[id]??[]){
    const a=along(d,x)
    if(!lower){
      enclosure(a,drop,k,wayfinding(b,wprTrain(id,Math.sign(x)),routes,code),
        gateArrow(b,'Mezzanine',0,true))
      continue
    }
    streetLift(a,0,0,-street,-drop,code,entryBoard(b,atlasStops[id].name,routes,true),'Mezzanine',k,true)
    const {box}=along(d,x,k)
    box('cement',3.236,0,-street-.132,4.234,.279,4.348,0xb7afa4)
    box('glass',2.679,0,-street+2.917,3.135,.123,2.729,glass)
    for(const s of [-1,1]){
      box('column',2.731,s*1.619,-street+2.883,.134,.242,2.943,spruce)
      box('column',4.121,s*1.619,-street+1.449,.129,2.934,.138,spruce)
    }
    const high=concourse(ctx,drop)
    const [start,end,edge]=id==='205'?[29.263,35.031,18.772]:[-73.138,-69.737,17.597]
    const span=edge-9.801
    const floor=high.along((start+end)/2,-edge+span/2)
    floor.box('cement',0,0,-.167,span,.32,end-start,0x998479)
    floor.box('paint',0,0,2.814,span+.221,.205,end-start+.286,red)
    floor.box('lamp',0,0,2.674,span-.566,.057,.174,0xfff4df)
    bars(high.out((start+end)/2,-edge),end-start,2.761)
    bars(high.along(k===1?start:end,-edge+span/2),span,2.761)
    const ledge=high.along(k===1?end:start,-edge+1.519,k)
    const gap=Math.abs(d-(k===1?end:start))-1.246
    if(gap>.05){
      ledge.box('cement',gap/2,0,-.166,3.046,.321,gap,0x998479)
      ledge.box('paint',gap/2,0,2.819,3.108,.203,gap,red)
      for(const s of [-1,1])bars(high.out(d-k*(gap/2+1.246),x+s*1.497),gap,2.762)
    }
    const run=span-3.056
    bars(high.along(k===1?end:start,-9.801-run*.5),run,2.719)
  }
}

// Unlike the short platform motor, these street escalators are outside
// the paid boundary. Their step chain and mirrored handrails still run.
function motor(ctx:BayContext,code:string,d:number,x:number,k:number,drop:number,len:number){
  const {b,id,north,labels}=ctx,street=wprStreet(id),rise=street-drop
  const low=concourse(ctx,street),base=low.along(d,x,-k)
  const q=accessBay(b,low.origin,low.x(x),low.h,low.h+2.685,north,labels,spruce,false,false,true,true)
  q.escalator(d-len*k/2,-k,code,rise,0,1.908,undefined,false,'Trains',len)
  const n=Math.ceil((len-2.1)/2.42)
  const marks=[0,...Array.from({length:n+1},(_,i)=>1.05+(len-2.1)*i/n),len]
  let prev=0,level=0
  for(const u of marks){
    const y=Math.max(0,Math.min(1,(u-1.05)/(len-2.1)))*rise
    for(const s of [-1,1]){
      base.box('column',u,s*1.187,y+1.247,.146,2.872,.147,spruce)
      for(const [h,material,c,height] of [[.275,'paint',cream,.814],[1.633,'glass',glass,1.931]] as const)
        member(b,material,base.at(prev,s*1.179,level+h),base.at(u,s*1.179,y+h),.122,height,c)
    }
    member(b,'paint',base.at(prev,0,level+2.705),base.at(u,0,y+2.705),2.836,.204,code==='ES122'?0x9c956e:red)
    member(b,'lamp',base.at(prev,0,level+2.573),base.at(u,0,y+2.573),.116,.061,0xfff9df)
    prev=u;level=y
  }
  base.box('rubber',-.043,0,2.452,2.811,.463,.126,0x171d1d)
  base.sign(entryBoard(b,atlasStops[id].name,'25',!!cars[id]),-.111,0,2.452,2.726,.422,-1)
}

export function sidewalk(ctx:BayContext,q:Mezz,s:number){
  const {id}=ctx,{drop}=halls[id]
  const {wide,gate,cross}=q
  const doors=q.street.filter(([,side])=>side===s)
  if(!doors.length)return
  const {along,out}=concourse(ctx,drop)
  const rise=wprStreet(id)-drop
  const top=gate?gate[0]+gate[1]*(gate[2]?3.263:2.714):cross
  const depth=gate?2.029:3.218,edge=wide+depth
  const stairX=edge+1.235
  const list=doors.map(([d,,k,es])=>{
    const len=es?2.1+rise*1.735:1.354+rise*1.663
    // The stair from Intervale Avenue is perpendicular to ES108.
    const head=k?d-k*len:d
    return {d,es,k,len,head,turn:head-k*1.163}
  })
  const a=Math.min(top-(gate?1.541:5.723),...list.map(x=>x.turn-1.16))
  const z=Math.max(top+(gate?1.541:5.723),...list.map(x=>x.turn+1.16))
  const center=(a+z)/2,floor=along(center,s*(edge-depth/2))
  floor.box('cement',0,0,-.166,depth+.014,.321,z-a+.038,0x9c8b78)
  floor.box('paint',0,0,2.737,depth+.228,.163,z-a+.194,red)
  for(const k of [-1,1]){
    const spacing=Math.ceil((z-a)/2.722)
    for(let i=0;i<spacing;i++){
      floor.box('lamp',(z-a)*((i+.5)/spacing-.5),k*depth*.301,2.575,.116,.057,(z-a)/spacing-.16,0xfff7ea)
    }
    bars(along(k>0?z:a,s*(edge-depth/2)),depth,2.711)
  }
  const gaps=list.map(({turn})=>[turn-1.172,turn+1.172])
  if(id==='205'&&s<0)gaps.push([29.263,35.031])
  gaps.sort(([a],[b])=>a-b)
  let start=a
  for(const [end,next] of [...gaps,[z,z]]){
    if(end>start)bars(out((start+end)/2,s*edge),end-start,2.673)
    start=Math.max(start,next)
  }
  if(!gate){
    if(s<0){
      stationBooth(out(cross+3.935,s*(edge-depth/2),s),0,0,spruce)
      vendor(along(cross-5.173,s*(edge-depth/2),-1),0,0)
    }else if(id==='205')vendor(along(cross+5.153,s*(edge-depth/2)),0,0)
  }
  for(const {head,es,d,k,len,turn} of list){
    if(!k){
      stairs(ctx,out(head,edge*s,s),len,2.296,false,atlasStops[id].name,'25',drop)
      continue
    }
    const frame=along(turn,stairX*s,k)
    frame.box('cement',0,0,-.168,2.49,.328,2.328,0x97846b)
    frame.box('paint',0,0,2.735,2.662,.169,2.436,red)
    bars(out(turn,s*(edge+2.431),s),2.342,2.721)
    bars(along(head-k*2.302,stairX*s,k),2.447,2.734)
    if(es)motor(ctx,es,d,s*stairX,k,drop,len)
    else stairs(ctx,along(head,s*stairX,k),len,2.288,false,atlasStops[id].name,'25',drop)
  }
}
