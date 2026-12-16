// Common detailing for an enclosed fare floor suspended between steel
// bents. All dimensions are relative to the site, including on islands
// where the selected track and the opposite platform have different ends.
import {type BayContext,type Rect,type Opening} from './nyc-bay.ts'
import {type SharedPortal,registerSharedGallery} from './union-gallery-layout.ts'
import {accessBay} from './union-stairs.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {plate,label,controlEntry,towardTransfer} from './union-signs.ts'
import {axis,type Axis} from './outdoor-frame.ts'
import {directions,center,spans,across} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {HALF} from './geometry.ts'
import {gateLine} from './outdoor-vestibule.ts'

export type Hall={
  start:number;end:number;left:number;right:number
  door:Array<[number,number,number]>
  openEnd?:number
  color:number;pane:number;base:number
}
export function concourse(ctx:BayContext,drop:number){
  const {b,north,plan,f}=ctx,{rails,decks}=plan
  const mid=center(rails[0],rails.at(-1)!),origin=center(decks[0].d,decks.at(-1)!.d)
  const h=f-drop
  const at=(u:number)=>origin+north*u,x=(v:number)=>mid+north*v
  const rect=(a:number,z:number,l:number,r:number):Rect=>({
    a:at(north>0?a:z),z:at(north>0?z:a),l:x(north>0?l:r),r:x(north>0?r:l)
  })
  const point=(u:number,v:number,y=h)=>b.coord(at(u),x(v),y)
  const along=(u:number,v:number,k=1)=>axis(b,point(u,v),point(u+k,v))
  const out=(u:number,v:number,k=1)=>axis(b,point(u,v),point(u,v+k))
  return {at,x,rect,point,along,out,mid,origin,h}
}

// The side position is explicit, so the stadium flare, the Brighton
// islands and the narrow IRT side platforms use different clearances.
export function concourseStair(ctx:BayContext,drop:number,offset:number,dir:number,x:number,w:number,
                               title:string,lower:string,paint:number,passage=0){
  const {b,north,f,y,deck,labels}=ctx
  const {origin,h}=concourse(ctx,drop)
  const bay=accessBay(b,origin,x,f,y,north,labels,paint,false,deck.uptown,true,true)
  bay.stair(offset,dir,w,title,drop,0,true)
  const o=bay.openings[0],s=o.ascent!,d=(s>0?o.z:o.a)+s*.22,foot=(s>0?o.a:o.z)-s*.185
  const width=Math.min(w+.042,2.539),high=f+2.507,low=h+2.314
  b.box('rubber',d,x,high,width+.054,width*.226+.034,.123,0x171a19)
  flushPanel(b,title,d,x,high,width,width*.219,s*.069)
  flushPanel(b,deck.panels.name,d,x,high,width,width*.198,-s*.069)
  b.box('rubber',foot,x,low,width+.051,width*.196+.051,.114,0x171a19)
  flushPanel(b,lower,foot,x,low,width,width*.202,-s*.062)
  for(const k of directions){
    const u=x+k*width*.449
    b.box('steel',d,u,center(high,y),.038,y-high,.039,paint)
    b.box('steel',foot,u,low+.215,.039,.47,.039,paint)
    const v=x+k*(w/2+.03)
    const a=o.a+(s<0?passage:0),z=o.z-(s>0?passage:0)
    b.sweep('paint',a,z,[[v,h],[v,h+1.015],[v,h+2.103],[v,f-.111]],0xcecbbd,1.31)
    for(const t of [.123,1.033,2.21])b.sweep('column',a,z,[[v+k*.02,h+t-.041],[v+k*.02,h+t+.041]],paint)
    if(passage){
      // At 125 St the passage to Broadway runs under the upper half
      // of the northern stair. Its enclosure continues over the opening.
      const u=s>0?z:a
      b.sweep('paint',s>0?z:o.a,s>0?o.z:a,[[v,h+2.287],[v,f-.111]],0xcecbbd,1.31)
      b.box('column',u,v,h+1.179,.115,2.358,.111,paint)
      b.box('column',u+s*passage/2,v,h+2.287,.117,.146,passage,paint)
    }
  }
  const sill=passage?h+2.287:h
  b.box('column',s>0?o.z:o.a,x,center(sill,f),w,f-sill,.119,paint)
  ctx.openings.push(o)
}

function cladding(ctx:BayContext,room:Hall,h:number,q:Rect){
  const {b,north}=ctx,{color,pane,base}=room
  const {a,z,l,r}=q
  for(const k of directions){
    const x=k<0?l:r
    const ends=room.door.filter(([s])=>s===k*north).map(([,u,w])=>{
      const d=center(a,z)+north*(u-center(room.start,room.end))
      return {a:d-w/2,z:d+w/2,l:r===x?r-.26:l-.26,r:r===x?r+.26:l+.26}
    })
    spans(a,z,x-.155,x+.155,ends,(a,z)=>{
      b.sweep(exteriorSkin(b,'siding'),a,z,[[x,h-.309],[x,h+.885]],base,1.817)
      b.sweep('glass',a,z,[[x,h+.879],[x,h+2.349]],pane)
      b.sweep('paint',a,z,[[x,h+2.316],[x,h+2.852]],color)
      for(const y of [.099,.886,2.33]){
        b.sweep('column',a,z,[[x-.055,h+y-.055],[x-.055,h+y+.063],
          [x+.055,h+y+.063],[x+.055,h+y-.055]],color)
      }
      const count=Math.max(1,Math.round((z-a)/1.448))
      for(let i=0;i<=count;i++){
        const d=a+i*(z-a)/count
        b.box('column',d,x,h+1.274,.123,2.95,.108,color)
        if(i<count)b.box('paint',d+(z-a)/(count*2),x,h+1.596,.055,1.456,.041,color)
      }
    })
    if(room.openEnd===k*north)continue
    const d=k<0?a:z
    b.box('paint',d,center(l,r),h+.398,r-l,.99,.134,base)
    b.box('paint',d,center(l,r),h+2.548,r-l,.538,.128,color)
    const n=Math.ceil((r-l)/1.573),w=(r-l)/n
    for(let i=0;i<n;i++){
      const v=l+(i+.5)*w
      b.box('glass',d,v,h+1.608,w,1.434,.091,pane)
      for(const u of [v-w/2,v])b.box('paint',d,u,h+1.608,.053,1.467,.104,color)
      b.box('paint',d,v,h+1.766,w,.045,.102,color)
    }
    for(const y of [.075,.912,2.323])b.box('column',d,center(l,r),h+y,r-l,.097,.182,color)
  }
}

export function enclosedHall(ctx:BayContext,drop:number,room:Hall,below:Rect[]=[]){
  const {b,openings}=ctx
  const {rect,h}=concourse(ctx,drop),top=h+2.713
  const q=rect(room.start,room.end,room.left,room.right)
  const {a,z,l,r}=q
  spans(a,z,l,r,below,(a,z,l,r)=>{
    b.sweep('cement',a,z,[[l,h-.327],[l,h-.008],[r,h-.008],[r,h-.327],[l,h-.327]],0x928674,1.37)
    b.sweep('granite',a,z,[[l,h],[r,h]],0xbeb8ab,1.524)
  })
  spans(a,z,l,r,openings,(a,z,l,r)=>{
    b.sweep(exteriorSkin(b,'board'),a,z,[[l,top],[r,top]],0xc9c7b6,1.846)
  })
  // Leave a clear reveal in front of the lower landing sign of a
  // through elevator. The fixture would otherwise obscure its legend.
  const clear=ctx.id==='F35'?openings.map(o=>!o.rise?{...o,a:o.a-1.159,z:o.z+1.159}:o):
    below.length?openings.map(o=>o.opening==='both'?{...o,a:o.a-.83,z:o.z+.83}:o):openings
  const count=Math.ceil((r-l)/3.27),step=(r-l)/count
  for(let j=0;j<count;j++){
    const x=l+step*(j+.5)
    spans(a,z,x-.171,x+.171,clear,(start,end,left,right)=>{
      if(right-left<.257)return
      const n=Math.ceil((end-start)/2.421)
      for(let i=0;i<n;i++){
        const length=(end-start)/n,d=start+(i+.5)*length
        if(length<.148)continue
        b.box('steel',d,x,top-.146,.264,.113,length,0x707468)
        b.box('lamp',d,x,top-.21,.157,.059,length-.095,0xfdf9e9)
        b.face('reflection',d,x,top-.253,1.19,length,0,0xffffff,-HALF)
      }
    })
  }
  for(let d=a+.186;d<z;d+=3.048){
    spans(d-.15,d+.15,l,r,below,(a,z,l,r)=>{
      if(z-a>.193)across(b,d,l,r,h-.436,.295,.323,room.color)
    })
    spans(d-.14,d+.14,l,r,openings,(a,z,l,r)=>{
      if(z-a>.193)across(b,d,l,r,top-.065,.164,.15,room.color)
    })
  }
  cladding(ctx,room,h,q)
}

export function hallWalk(ctx:BayContext,drop:number,rooms:Rect[],extra:Rect[]=[],
  portals:SharedPortal[]=[],flights?:Opening[]){
  registerSharedGallery(ctx.b,-drop,rooms,extra,flights??ctx.openings.filter(q=>q.rise===drop),portals)
}

export function stationBooth(a:Axis,d:number,x:number,trim:number){
  const {box,sign,b}=a
  box('steel',d,x,.514,2.152,1.035,2.121,0x9c978b)
  box('steel',d,x,1.089,2.427,.121,2.396,0xb9b4a8)
  box('paint',d,x,2.489,2.213,.416,2.201,trim)
  const labelKey=plate(b,'outdoor-concourse-agent',764,136,(p,w,h)=>{
    p.fillStyle='#14477b';p.fillRect(0,0,w,h)
    label(p,'Station Agent',w/2,77,89,w-53,'#fff','center')
  })
  for(const k of directions){
    box('glass',d+k*1.028,x,1.715,2.112,1.152,.069,0xadd0d5)
    box('glass',d,x+k*1.028,1.715,.062,1.152,2.101,0xadd0d5)
    for(const s of [-1,0,1])box('paint',d+k*1.028,x+s*1.026,1.715,.071,1.231,.081,trim)
    box('steel',d+k*1.073,x,1.296,.441,.287,.108,0x565451)
    box('steel',d+k*1.076,x,1.206,.616,.064,.403,0xa49f91)
    box('lamp',d+k*.933,x,2.251,1.337,.047,.105,0xfff4dc)
    sign(labelKey,d+k*1.106,x,2.499,1.878,.335,k)
  }
}

// Use the label of the correct island when passengers look up the stairs.
export function routeHeader(ctx:BayContext,north:string,south:string,routes:string){
  return towardTransfer(ctx.b,ctx.deck.uptown?north:south,routes)
}
export function paidGate(a:Axis,w:number,n:number,_station:string,routes:string,exit:string){
  gateLine(a,0,0,w,n,controlEntry(a.b,routes),exit)
}
