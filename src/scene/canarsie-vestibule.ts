// The two Lorimer St platforms open into recesses behind the tiled wall.
// On the west, the stairs and non-accessible ramp to the G differ by side.
import {lorimerEntries} from './canarsie-layout.ts'
import {clamp} from '../lines.ts'
import {HALF} from './geometry.ts'
import type {Line} from './hub-plan.ts'
import {wells} from './paid-wells.ts'
import type {BayContext,Deck,Opening} from './nyc-bay.ts'
import {porcelain} from './bmt-ceramic.ts'
import {canarsieBand,canarsieName,mosaicWay} from './canarsie-ceramic.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {registerAlcove,registerLanding} from './union-gallery-layout.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {ceramic} from './irt-surfaces.ts'
import {gateArrow} from './union-signs.ts'

const depth=3.49,half=lorimerEntries.width/2,skirting=0x605d57,orange=0xbd7526
const chrome=0xd8dad8
export function vestibuleCuts({north,deck}:{north:number;deck:Deck}){
  return [lorimerEntries.east,lorimerEntries.west].map(offset=>{
    const d=deck.d+north*offset
    return {d,a:d-half,z:d+half,offset,west:offset>0}
  }).sort((a,b)=>a.a-b.a)
}

// One slope, with a level return beyond. The sloping handrails and the
// two-color skirting follow its actual endpoints.
function transferRamp(ctx:BayContext,foot:number,x:number,line?:Line){
  const {north,b,f}=ctx
  const tile=porcelain(b),w=2.88,len=13.5,fall=1.414
  const at=(u:number)=>foot+u*north
  const span=(u:number,v:number)=>b.coord(at(u),x,0).distanceTo(b.coord(at(v),x,0))
  const slope=Math.atan2(fall,span(0,len)),run=Math.hypot(fall,span(0,len))
  const lower=f-fall
  const d=at(len/2)
  registerAlcove(b,{a:at(-1.34),z:at(len+2.64),l:x-w/2+.11,r:x+w/2-.11},
    (_,d)=>-fall*clamp((d-foot)*north/len,0,1))
  // The ramp itself remains a continuous sloping room. The change of
  // trains becomes available only on the level return at the far end.
  const o:Opening={a:Math.min(foot,at(len)),z:Math.max(foot,at(len)),l:x-w/2,r:x+w/2,
    opening:'down',ascent:-north,ramp:true,rise:fall}
  registerLanding(b,o,-fall,'to-G29',0,2.64)
  if(line)line.flights.push({ctx,o,from:0,to:-fall,link:'to-G29'})
  b.box('cement',d,x,f-fall*.5-.097,w,.192,run+.016,0x9b9387,0,-north*slope)
  b.box('paint',foot,x,f+.011,w,.023,.078,0xf2bd35)
  const width=w-.31
  b.box('rubber',foot,x,f+2.385,width,.506,.071,0x16161a)
  flushPanel(b,wayfinding(b,'Metropolitan Av','G','',true),foot,x,f+2.385,width-.03,.49,-north*.04)
  const turn=-ctx.deck.inward
  for(const s of [-1,1]){
    const u=x+s*w/2
    const rail=u-s*.112
    const pt=(v:number,x:number,y:number)=>b.coord(at(v),x,f+y-fall*v/len)
    b.box('steel',foot,x+s*.91,f+2.714,.044,.46,.044,skirting)
    b.box('paint',d,u-s*.04,f-fall/2+.111,.086,.229,run,skirting,0,-north*slope)
    b.box('paint',d,u-s*.04,f-fall/2+.267,.084,.084,run,orange,0,-north*slope)
    const wallEnd=at(line?len:len+(s===turn?.09:2.76))
    b.sweep(tile,Math.min(foot,wallEnd),Math.max(foot,wallEnd),
      [[u,lower-.05,.58],[u,f+.57,1.11],[u,f+2.82,.72]],0xfffbf2,1.8288)
    b.rod('chrome',pt(0,rail,.932),pt(len,rail,.932),.029,chrome)
    for(let j=0;j<=10;j++){
      const v=len*j/10
      b.rod('steel',pt(v,rail,.923),pt(v,u,.84),.014,chrome)
    }
    if(!line&&s!==turn)b.pipe('chrome',at(len),at(len+2.75),rail,lower+.93,.029,chrome)
  }
  b.box('cement',d,x,f+2.775-fall*.5,w,.147,run,0xc5bead,0,-north*slope)
  for(let j=0;j<6;j++){
    const v=1.2+j*2.54
    b.box('column',at(v),x,f+2.629-fall*v/len,1.32,.122,.295,skirting)
    b.box('lamp',at(v),x,f+2.558-fall*v/len,1.24,.034,.235,0xfbfcea)
  }
  if(line)return
  b.box('cement',at(len+1.39),x,lower-.112,w,.212,span(len,len+2.78),0x928d85)
  // The bend at the bottom leads out of the scene toward the G. Keep the
  // lower landing high enough to clear the adjacent running tunnel invert.
  const corner=x+turn*(w/2+1.04),head=at(len+2.77)
  b.box('tile',head,x+turn*1.04,lower+1.56,w+2.12,3.23,.088,0xe5dfd5)
  b.box('rubber',head-north*.093,x,lower+1.73,2.336,.521,.069,0x111215)
  flushPanel(b,gateArrow(b,'Union Av',north*turn,false,'G'),head-north*.093,x,lower+1.73,2.31,.509,-north*.041)
  b.box('paint',head-north*.052,x+turn*1.04,lower+.284,w+2.11,.102,.033,orange)
  b.box('column',head-north*.052,x+turn*1.04,lower+.111,w+2.11,.223,.038,skirting)
  b.box('tile',at(len+.084),corner,lower+1.377,2.11,2.774,.122,0xd3ccbd)
  b.box('cement',at(len+1.39),corner,lower-.112,2.152,.212,2.86,0x9b958b)
  b.box('cement',at(len+1.39),corner,lower+2.775,2.152,.147,2.86,0xb7ac9d)
  b.box('tile',at(len+1.39),corner+turn*1.045,lower+1.373,.107,2.766,2.83,0xa39e91)
  b.box('lamp',at(len+1.61),corner,lower+2.638,.174,.081,1.38,0xfffae4)
  b.box('cement',at(len+1.39),x,lower+2.775,w,.147,span(len,len+2.78),0xc5bead)
}

export function lorimerVestibules(ctx:BayContext,line?:Line){
  const {b,f,y,north,deck,openings,labels,plan}=ctx
  const {left,right,inward,uptown}=deck
  const s=-inward,wall=s>0?left:right,back=wall-s*depth,x=(wall+back)*.5
  const tile=porcelain(b)
  const bay=accessBay(b,deck.d,x,f,y,north,labels,plan.site.post)
  const side=(x-(left+right)/2)*north
  const dest=uptown?'Manhattan':'Canarsie'
  for(const q of vestibuleCuts(ctx)){
    const {d,a,z,offset,west}=q
    const dir=west?north:-north,front=d+dir*half,rear=d-dir*half
    const pad=.46,hi=f+2.865
    registerAlcove(b,{a,z,l:wall+s*.9,r:back})
    b.sweep(ceramic(b,'paver'),a-pad,z+pad,[[wall+s*.012,f-.002],[x,f,1.13],[back,f,.79]],0xbcafa3,2.4384,.58)
    b.sweep('cement',a-pad,z+pad,[[wall+s*.017,hi],[back,hi]],0xe8e4d4,1,.62)
    b.sweep(tile,a-.1,z+.1,[[back,f,.58],[back,f+1.5,1.3],[back,hi,.78]],0xfff9e8,1.8288,.7)
    const shadow=0x595550
    for(const [h,w,tone] of [[.131,.262,skirting],[.312,.1,orange]]){
      b.sweep('paint',a-.04,z+.04,[[back+s*.026,f+h-w/2],[back+s*.026,f+h+w/2]],tone)
    }
    b.face(canarsieBand(b,'L10'),d,back+s*.046,f+2.494,4.13,.47,s*HALF)
    b.face(canarsieName(b,'L10'),d,back+s*.052,f+1.77,3.348,.713,s*HALF)
    if(west)b.face(mosaicWay(b,'L10',0),d,back+s*.042,f+1.182,2.918,.15,s*HALF)
    for(const k of [-1,1]){
      const u=d+k*1.16
      b.box('column',u,x,hi-.065,2.163,.119,.332,shadow)
      b.box('lamp',u,x,hi-.142,2.023,.043,.208,0xfff4dd)
      for(const side of [-1,1]){
        const post=x+side*(depth/2-.177)
        b.box('tile',d+k*(half+.191),post,(f+hi)/2,.35,hi-f,.548,0xfaf8f0)
        b.box('column',d+k*(half+.191),post,f+.14,.363,.281,.558,skirting)
        b.box('paint',d+k*(half+.191),post,f+.317,.368,.075,.558,orange)
      }
    }
    b.box('cement',d,wall,(hi+y)/2, .35,y-hi,z-a+.03,0xbfb7a6)
    b.box('column',d,wall,hi-.064,.388,.142,z-a+.18,shadow)
    // The wayfinding strip is readable on axis from across the tracks.
    const title=west?wayfinding(b,'Metropolitan Av','G','',true):wayfinding(b,'Exit Lorimer St')
    b.box('rubber',d,wall+s*.043,f+2.516,.183,.483,2.208,0x1d2124)
    b.face(title,d,wall+s*.139,f+2.516,2.18,.46,s*HALF)
    if(west){
      b.box('tile',rear-dir*.046,x,f+1.44,depth,2.88,.127,0xf2ede2)
      b.box('paint',rear+dir*.025,x,f+.29,depth,.119,.038,orange)
      b.box('base',rear+dir*.025,x,f+.12,depth,.24,.038,skirting)
      if(!uptown)transferRamp(ctx,front+dir*.456,x,line)
      else{
        const rise=3.37,run=Math.round(rise/.33)*.568+1.16
        // The .45 m tiled reveal runs beyond the clear lobby opening.
        // Overlap both ends so the padded walking regions meet.
        registerAlcove(b,{a:front-dir,z:front+dir*.78,l:x-1.425,r:x+1.425})
        if(line){
          const o=wells(ctx,line,-rise,2.735,dest,'L','to-G29').stairs(offset+half+run/2+.45,-1,2.85,side)
          registerLanding(b,o,-rise,'to-G29',0,4.179)
        }else bay.stair(offset+half+run/2+.45,-1,2.85,title,rise,0,true,'to-G29')
      }
    }else{
      const run=Math.round(bay.upper/.33)*.568+1.16
      if(line){
        const east=wells(ctx,line,bay.upper,3.157,dest,'L',undefined,'Exit Lorimer St')
        east.stairs(offset-half-run/2-.45,-1,2.79,side)
        east.ride(offset+half+1.56,1,uptown?'EL777':'EL778',side)
      }else{
        bay.stair(offset-half-run/2-.45,-1,2.79,title)
        bay.elevator(offset+half+1.56,1,uptown?'EL777':'EL778')
      }
      for(const k of [-1,1])b.box('tile',rear-dir*.398,x+k*1.404,f+1.44,.528,2.88,.29,0xfaf7ec)
      b.box('steel',rear-dir*.398,x,f+2.835,2.32,.062,.365,0x818587)
    }
    // Shallow tiled reveals seal the gap to the first flight without
    // extending the platform slab through its lower treads.
    for(const k of [-1,1]){
      const threshold=front+dir*.224
      b.box('tile',threshold,x+k*1.593,f+1.434,.394,2.868,.481,0xf7f3e9)
      if(!west||uptown){
        const length=west?7.32:8.49,at=front+dir*length
        const u=x+k*1.446
        const a=Math.min(at,threshold),z=Math.max(at,threshold)
        b.sweep(tile,a,z,[[u,f-.09,.5],[u,f+1.22,1.12],[u,y,.76]],0xfffaf0,1.8288,.61)
        b.sweep('paint',a,z,[[u-k*.014,f+.207],[u-k*.014,f+.315]],orange)
        if(west&&!line){
          b.sweep('cement',a,z,[[u,y],[x,y]],0xb7ac9a)
          b.box('tile',at,x,(f+y)/2,2.961,y-f,.16,0xe7e5d3)
        }
      }
    }
    b.box('cement',front+dir*.308,x,hi-.05,3.42,.112,.464,0xd5cfba)
    b.box('tile',front+dir*.492,x,hi+.391,3.42,.837,.129,0xd6d1c1)
  }
  openings.push(...bay.openings)
}
