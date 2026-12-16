// The two opposing ramps from the lower level share a landing with
// another opposing pair up to the Broadway concourse (RF3–4 and R1–2).
import type {Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {avenue,position,type Layout,type Line,type Room} from './hub-plan.ts'
import {aperture,incline} from './hub-paid.ts'
import {box,endPad,run} from './hub-room.ts'
import {header} from './atlas-stack-stairs.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {connector} from './union-gallery-signs.ts'

export const low=4.06,mid=7,high=9.94,upperRoof=3.397
const red=0x853e33,flange=0x73392e,steel=0xa8aaa6

// Paired machines in an open frame. Odd numbers descend from the
// Broadway concourse. Two landings are built across three open floors.
export function expressPair(ctx:BayContext,line:Line,v:number,dir:number,id:number,length?:number){
  const {deck,north,b,f,y,labels}=ctx
  const bank=accessBay(b,line.axis.d,(deck.left+deck.right)/2,f,y,north,labels,
    ctx.plan.site.post,false,deck.uptown,false,true)
  for(const j of [0,1]){
    const down=j===0
    bank.escalator(v,dir,'ES'+(id+j),high,j?.849:-.849,1.678,'to-R17',down,
      down?'No Entry':'Exit 34 & 35 Sts',length)
    const o=bank.openings.at(-1)!
    ctx.openings.push(o)
    line.flights.push({ctx,o,from:0,to:high,link:'to-R17'})
    const title=deck.uptown?'Uptown, Bronx & Queens':'Downtown & Brooklyn'
    header(ctx,o,down?wayfinding(b,'No Entry'):connector(b,'to-R17'))
    header({...ctx,f:f+high,y:f+high+upperRoof},o,
      down?wayfinding(b,title,'BDFM','',true):wayfinding(b,'No Entry'),true)
  }
}

function rail(b:Batch,a:number,z:number,x:number,to:number){
  const len=Math.hypot(z-a,to-x)
  const at=(t:number,h:number)=>b.coord(a+t*(z-a),x+t*(to-x),h)
  for(const h of [.115,.943,1.083])b.rod('chrome',at(0,h),at(1,h),h>1?.037:.025,steel)
  const count=Math.ceil(len/1.455)
  for(let i=0;i<=count;i++){
    const d=a+(z-a)*i/count,u=x+(to-x)*i/count
    b.pole('steel',d,u,.534,.033,1.074,steel)
    b.pole('chrome',d,u,.047,.053,.094,steel)
    if(i<count)for(let j=1;j<9;j++){
      const t=(i+j/9)/count
      b.box('column',a+(z-a)*t,x+(to-x)*t,.529,.019,.829,.019,0x755f51)
    }
  }
}

// The intermediate floors stay clear of both the glassless lift wells
// and the escalator voids. Enclose the exposed cut edges with riveted
// steel flanges and a common guard around each bank of two machines.
export function shafts(state:Layout,b:Batch,d:Line){
  const through:Room[]=[]
  for(const q of d.flights){
    if(q.to!==high)continue
    const r=aperture(d,q)
    through.push(r)
    for(const h of [low,mid])state.blocks.push({...r,axis:{...r.axis,h}})
    if(q.lift||q.o.motor!==1)continue
    const p=position(d.axis,r.a,(r.l+r.r)/2),t=position(d.axis,r.z,(r.l+r.r)/2)
    const a=Math.min(p.v,t.v),z=Math.max(p.v,t.v),x=p.u-.849
    const toNorth=q.o.ascent!*d.axis.c>0
    for(const h of [low,mid,high])run(state,b,avenue(h),()=>{
      for(const k of [-1,1]){
        const u=x+1.726*k
        rail(b,a,z,u,u)
        b.box('column',(a+z)/2,u,-.204,.084,.47,z-a,red)
        for(const v of [-.404,-.044])b.box('column',(a+z)/2,u,v,.213,.047,z-a,flange)
        if(h!==high){
          const n=Math.ceil((z-a)/5.783)
          for(let i=0;i<=n;i++){
            const at=a+i*(z-a)/n,e=u+k*.091
            b.box('column',at,e,1.474,.207,2.968,.034,red)
            for(const j of [-1,1])b.box('column',at,e+j*.111,1.474,.03,2.968,.206,flange)
            b.box('steel',at,e,.125,.271,.25,.253,flange)
          }
        }
      }
      for(const v of [a,z]){
        if(h===high&&(v===z)===toNorth)continue
        rail(b,v,v,x-1.706,x+1.706)
        b.box('column',v,x,-.175,3.361,.349,.098,flange)
        b.box('column',v,x,-.334,3.361,.051,.198,red)
      }
    })
  }
  return through
}

export function ramps(state:Layout,b:Batch,line:Line){
  const bottom:Room[]=[],top:Room[]=[]
  for(const k of [-1,1]){
    const start=k<0?33.558:89.63,finish=k<0?56.873:65.891
    const a=Math.min(start,finish),z=Math.max(start,finish)
    for(const j of [-1,1]){
      const x=j*1.915,other=j<0?high:low
      const from=k<0?other:mid,to=k<0?mid:other
      incline(state,b,line,avenue(from),a,z,x,3.644,to,2.74)
      const q=box(avenue(from),a,z,x-1.822,x+1.822)
      ;(j<0?top:bottom).push(q)
      state.blocks.push({...endPad(q,-1),axis:avenue(from)},{...endPad(q,1),axis:avenue(to)})
      const roof=Math.max(from,to)
      run(state,b,avenue(roof),()=>{
        const edge=from>to?z:a
        rail(b,edge,edge,q.l,q.r)
        for(const u of [q.l,q.r]){
          rail(b,a,z,u,u)
          b.box('column',(a+z)/2,u,-.119,.101,.235,z-a,red)
          b.box('column',(a+z)/2,u,-.226,.167,.036,z-a,flange)
        }
      })
      const n=Math.ceil((z-a)/4.572)
      b.onRail(d=>{
        const p=state.frame(avenue(from),d)
        p.y+=(to-from)*(d-a)/(z-a)
        return p
      },()=>{
        const tilt=Math.atan2(to-from,z-a)
        for(let i=0;i<n;i++){
          const d=a+(i+.5)*(z-a)/n
          b.box('base',d,x,.004,3.61,.007,.916,0x767570,0,tilt)
          for(const t of [-1,1])b.box('base',d+t*.159,x,.009,3.606,.004,.006,0x434342,0,tilt)
        }
        for(const t of [-1,1]){
          const u=x+1.71*t
          b.box('column',(a+z)/2,u,-.088,.123,.187,Math.hypot(z-a,to-from),flange,0,tilt)
          for(let d=a;d<z;d+=.174)b.box('column',d,u,.45,.017,.839,.017,0x755f51)
        }
      })
    }
    // Frame and support the long central gap at both floor lines.
    for(const h of [mid,high])run(state,b,avenue(h),()=>{
      for(let i=0;i<=4;i++){
        const v=a+i*(z-a)/4
        b.box('column',v,0,-1.484,.218,2.949,.053,red)
        for(const j of [-1,1])b.box('column',v,.113*j,-1.484,.036,2.949,.281,flange)
        b.box('column',v,0,-.114,.314,.228,.347,flange)
        for(const j of [-1,1])b.box('steel',v+.168*j,0,-.119,.206,.044,.051,steel)
      }
    })
  }
  return {bottom,top}
}
