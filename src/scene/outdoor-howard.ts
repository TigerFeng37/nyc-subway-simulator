// Howard Beach. One common overhead building, fixed to the site instead of
// moving with the selected platform. Both halves of each belt are visible.
import {clamp} from '../lines.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {beltProfile,registerAlcove,registerSharedGallery} from './union-gallery-layout.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {gateArrow,towardTransfer} from './union-signs.ts'
import {HALF} from './geometry.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {center,directions,spans} from './outdoor-members.ts'
import {howardFares} from './outdoor-howard-fares.ts'
import {howardSite,rise,bulk,gray,chrome,stud,inside,sky} from './outdoor-howard-layout.ts'

const midRise=rise*.5,part=.35*(Math.ceil(midRise/.196)+6),turn=1.783
const motorStart=-26.813,motorEnd=motorStart+part*2+turn
const belt=(s:number)=>midRise*(clamp((s-1.05)/(part-2.1),0,1)+clamp((s-part-turn-1.05)/(part-2.1),0,1))

function header(ctx:BayContext,q:Opening,key:string,back:string){
  const {b,f,y}=ctx,dir=q.ascent!,x=center(q.l,q.r),w=q.r-q.l
  const d=(dir>0?q.a:q.z)-dir*.368
  const h=f+2.515
  b.box('rubber',d,x,h,w+.054,w/4.65+.04,.132,0x1b1d1c)
  flushPanel(b,key,d,x,h,w,w/4.65,-dir*.073)
  flushPanel(b,back,d,x,h,w,w/4.8,dir*.073)
  for(const k of directions)b.box('steel',d,x+k*w*.392,center(h,y),.031,y-h,.033,bulk)
}

export function howardAccess(ctx:BayContext){
  const {b,f,north,deck,labels,openings}=ctx
  const {at,cross,h,room,center:origin}=howardSite(ctx),s=deck.uptown?1:-1
  const lobby=gateArrow(b,'Coleman Square',0,true,'',['AirTrain JFK','air'])
  const x=cross(s*10.103)
  const bay=accessBay(b,origin,x,f,h,north,labels,gray,false,deck.uptown,true,true)
  bay.stair(3.806,-1,1.961,lobby,rise)
  header(ctx,bay.openings[0],lobby,deck.panels.name)
  // The second pair of glazed lifts opens toward the other end of the
  // platform. Each has its own cab, hardware and equipment number.
  const numbers=deck.uptown?['EL494X','EL495X']:['EL492X','EL493X']
  for(const [j,u] of [-12.104,-17.289].entries())
    bay.elevator(u,j===0?-1:1,numbers[j],0,2.076,2.59)
  openings.push(...bay.openings)

  const motors=deck.uptown?['ES498X','ES499X']:['ES496X','ES497X']
  const edge=cross(s*12.924)
  for(const [i,code] of motors.entries()){
    const low=f+midRise*i
    const q=accessBay(b,origin,edge,low,h,north,labels,gray,false,deck.uptown,true,true)
    q.escalator(motorStart+part*.5+i*(part+turn),1,code,midRise,0,1.746,undefined,deck.uptown)
  }
  const joint=at(motorStart+part+turn/2)
  b.box('steel',joint,edge,f+midRise-.096,1.749,.192,turn+.111,chrome)
  for(const k of directions){
    b.box('glass',joint,edge+k*.769,f+midRise+.518,.067,1.033,turn+.238,sky)
    b.box('steel',joint,edge+k*.769,f+midRise+1.035,.118,.064,turn+.198,gray)
  }
  const combined:Opening={...room(motorStart,motorEnd,s*12.051,s*13.797),
    ascent:north,opening:'up',rise,motor:deck.uptown?-1:1,entry:!deck.uptown}
  beltProfile(combined,belt)
  openings.push(combined)
  const sign=wayfinding(b,deck.uptown?'No Entry':'AirTrain JFK','',motors[0],deck.uptown)
  header(ctx,combined,sign,deck.panels.name)
  const extension=room(-33.273,motorStart+.528,s*9.141,s*14.118)
  registerAlcove(b,extension)
  const floor=room(-33.378,motorStart,s*11.102,s*14.216)
  b.box('cement',center(floor.a,floor.z),center(floor.l,floor.r),f-.266,
    floor.r-floor.l,.524,floor.z-floor.a,0x89877f)
}

function railing(ctx:BayContext,o:Opening,top:number){
  const {b}=ctx
  const x=center(o.l,o.r),k=o.ascent!
  const head=k>0?o.z:o.a
  const {at,origin}=howardSite(ctx)
  const foot=at(o.motor?-22.35:8.31)
  const a=Math.min(foot,head),z=Math.max(foot,head)
  for(const u of [o.l-.049,o.r+.049]){
    b.sweep('glass',a,z,[[u,top+.107],[u,top+1.083]],sky)
    for(const h of [.117,1.11])b.pipe('steel',a,z,u,top+h,.039,chrome)
    const n=Math.ceil((z-a)/1.348)
    for(let j=0;j<=n;j++)b.box('steel',a+(z-a)*j/n,u,top+.556,.063,1.139,.072,gray)
  }
  if(!o.motor){
    b.box('glass',foot,x,top+.553,o.r-o.l,1.109,.072,sky)
    b.box('steel',foot,x,top+1.116,o.r-o.l+.069,.071,.071,chrome)
  }
  const key=towardTransfer(b,(x-origin)*ctx.north>0?
    'Brooklyn &|Manhattan':'Far Rockaway &|Rockaway Park','A')
  const d=head+k*.34
  b.box('rubber',d,x,top+2.48,2.248,.522,.136,0x262c2f)
  flushPanel(b,key,d,x,top+2.48,2.197,.482,k*.071)
  for(const t of directions)b.box('steel',d,x+t*.863,top+3.557,.052,2.161,.055,stud)
}

export function howardGallery(ctx:BayContext){
  const {b,openings}=ctx
  const {room,h,at,cross,origin}=howardSite(ctx)
  const upper=room(-22.43,8.45,-14.56,14.56)
  const flights=openings.filter(q=>!!q.rise)
  const lifts=openings.filter(o=>!o.rise)
  const holes=lifts.map(({a,z,l,r})=>({a:a-.104,z:z+.104,l:l-.122,r:r+.122}))
  holes.push(...howardFares(ctx))
  registerSharedGallery(b,rise,[room(-21.985,7.989,-14.24,14.24)],holes,flights)
  spans(upper.a,upper.z,upper.l,upper.r,flights,(a,z,l,r)=>{
    b.sweep('steel',a,z,[[l,h-.534],[l,h-.062],[r,h-.062],[r,h-.534],[l,h-.534]],chrome,1.386)
    b.sweep('granite',a,z,[[l,h-.061],[l,h],[r,h],[r,h-.061]],0xb9b7ab,1.898)
  })
  for(const o of flights)railing(ctx,o,h)
  for(const q of lifts){
    const x=center(q.l,q.r),d=center(q.a,q.z),w=q.r-q.l
    b.box('steel',d,x,h+1.457,w+.083,2.914,q.z-q.a+.102,chrome)
    b.box('glass',d,x,h+3.921,w+.082,2.018,q.z-q.a,sky)
    for(const u of [q.l,q.r]){
      for(const v of [q.a,q.z])b.box('steel',v,u,h+2.478,.094,4.956,.112,stud)
      for(const v of [.166,1.49,2.886,4.979])b.box('steel',d,u,h+v,.155,.089,q.z-q.a,gray)
    }
    const side=x<origin?1:-1
    const edge=side>0?q.r:q.l
    b.box('paint',d,edge+side*.062,h+1.152,.081,2.297,1.659,bulk)
    for(const k of directions){
      b.box('steel',d+k*.371,edge+side*.112,h+1.091,.071,2.179,.732,0x959c9f)
      b.box('glass',d+k*.371,edge+side*.153,h+1.461,.047,.937,.624,sky)
    }
    b.box('rubber',d,edge+side*.094,h+2.528,.133,.412,1.897,bulk)
    const first=(x-origin)*ctx.north>0?494:492,code=first+Number((d-at(-15))*ctx.north<0)
    b.face(wayfinding(b,'To platform','','EL'+code+'X'),d,edge+side*.167,h+2.528,1.826,.399,side*HALF)
  }
  // Framed returns for the paired banks, retaining the intermediate landing.
  for(const s of directions){
    const d=at(motorStart-.976),x=cross(s*12.924)
    b.box('paint',d,x,ctx.y-.06,2.493,.147,2.141,gray)
    for(const t of directions)b.box('paint',d,x+t*1.187,center(ctx.y,ctx.f),.131,ctx.y-ctx.f,.142,stud)
    b.box(exteriorSkin(b,'board'),at(-30.006),x,ctx.y+.014,3.031,.266,6.724,inside)
  }
}
