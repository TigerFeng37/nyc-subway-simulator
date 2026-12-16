import {LatheGeometry,SphereGeometry,TubeGeometry,CatmullRomCurve3,Vector2,Vector3} from 'three'
import {type Batch,HALF,PI,tint} from './geometry.ts'
import type {BayContext,Rect} from './nyc-bay.ts'
import {atlasStops} from '../nyc-atlas.ts'
import {flushPanel,postNotices} from './nyc-sign-placement.ts'
import {ink,galv,green,type Finish} from './outdoor-profile.ts'
import {prefs} from '../preferences.ts'

export const bay=4.572
export const center=(a:number,z:number)=>(a+z)/2
export const directions=[-1,1]
export function clear(ctx:BayContext,d:number,x:number,dw=.38,xw=.36){
  return !ctx.openings.some(h=>d>h.a-dw&&d<h.z+dw&&x>h.l-xw&&x<h.r+xw)
}
// Clip both slabs and intermediate members. Each side is cut independently
// when staggered doors or stairs share part of a longitudinal interval.
export function spans(a:number,z:number,l:number,r:number,holes:Rect[],
  run:(a:number,z:number,l:number,r:number)=>void){
  const active=holes.filter(q=>q.a<z&&q.z>a&&q.l<r&&q.r>l).sort((q,p)=>q.l-p.l)
  const cuts=[a,z,...active.flatMap(h=>[h.a,h.z]).filter(d=>d>a&&d<z)].sort((a,b)=>a-b)
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],z=cuts[i]
    if(z-a<.002)continue
    let x=l
    for(const h of active)if(h.a<z&&h.z>a){
      if(h.l>x+.002)run(a,z,x,h.l)
      x=Math.max(x,h.r)
    }
    if(x<r-.002)run(a,z,x,r)
  }
}

export function girder(b:Batch,a:number,z:number,x:number,y:number,w:number,h:number,c:number){
  const t=Math.min(.053,w*.16),u=y+h/2,v=y-h/2
  b.sweep('column',a,z,[[x-w/2,u],[x+w/2,u],[x+w/2,u-t,.97],[x+t*.41,u-t,.61],
    [x+t*.41,v+t,.74],[x+w/2,v+t],[x+w/2,v],[x-w/2,v],[x-w/2,v+t],[x-t*.41,v+t],
    [x-t*.41,u-t],[x-w/2,u-t],[x-w/2,u]],c,1,2.4)
}
export function across(b:Batch,d:number,l:number,r:number,h:number,w:number,t:number,c:number){
  const web=Math.max(.035,w*.24),rim=Math.min(.061,t*.182)
  b.box('column',d,center(l,r),h,r-l,t,web,tint(c,.82))
  for(const k of directions)b.box('column',d,center(l,r),h+k*(t-rim)/2,r-l,rim,w,c)
}

// A riveted pair of angles and end plate, rather than a diagonal tube.
// A curved knee is split where its spring and tangent actually change.
export function knee(b:Batch,d:number,x:number,u:number,h:number,drop:number,c:number,curve=false){
  const at=(t:number,v:number)=>b.coord(d,x+t*(u-x),h-drop*v)
  const joint=(a:number,v:number,t:number,w:number)=>b.rod('column',at(a,v),at(t,w),.052,c,.099)
  if(curve){joint(0,1,.135,.52);joint(.135,.52,.44,.19);joint(.44,.19,1,0)}
  else joint(0,1,1,0)
  b.box('column',d,x+(u-x)*.08,h-drop*.945,.164,.135,.175,c)
  b.box('column',d,u,h-.017,.176,.108,.176,c)
}

export function support(ctx:BayContext,d:number,x:number,i:number,top:number,style:Finish,wide=false){
  const {f,b,id,deck,blocks}=ctx
  const {metal,concrete}=style,h=top-f,m=center(top,f)
  const plaza=id==='718'||id==='R09'
  const w=wide?.394:concrete?.298:plaza?.176:.236
  const cast=concrete||id==='S31'
  if(cast){
    b.box('cement',d,x,m,w,h,w+.043,metal)
    for(const [y,width,height] of [[.22,w+.068,.44],[h-.17,w+.124,.29],[h-.04,w+.211,.112]])
      b.box('cement',d,x,f+y,width,height,width+.036,tint(metal,.916))
  }else{
    b.box('column',d,x,m,w,h,.048,tint(metal,.76))
    for(const k of directions){
      b.box('column',d,x+k*(w/2-.019),m,.041,h,.283,metal)
      b.box('column',d+k*.044,x,m,.114,h-.055,.043,metal)
    }
    b.box('steel',d,x,f+.036,w+.124,.062,.383,tint(metal,.61))
    for(const [y,height] of plaza?[[.074,.093],[h-.094,.109]]:[[.233,.333],[h-.124,.245]])
      b.box('column',d,x,f+y,w+.04,height,.299,tint(metal,.96))
    b.box('steel',d,x,top-.043,w+.116,.081,.402,metal)
    const cap=tint(metal,1.32)
    for(const q of directions){
      if(i%2===0)for(const y of [.138,.294,h-.168]){
        for(const k of directions)b.rivet(d+q*.089,x+k*(w/2+.02),f+y,cap,k<0?PI:0,.016)
      }
      if(prefs.quality==='low')continue
      // Tie the pair of built-up plates to the web between the collars.
      for(let y=plaza?.21:.51;y<h-.33;y+=.313)b.rivet(d+q*.0655,x,f+y,cap,q*HALF,.018)
      for(const k of directions)b.pole('steel',d+q*.134,x+k*(w/2+.041),f+.076,.015,.019,0x625846)
    }
  }
  if(plaza&&i%2===0){
    // These narrow I-beams have a rectangular plate bridging the flanges
    // in the walking direction. There is no wrap around the riveted web.
    const mid=f+1.666,at=b.coord(d,x,mid),p=b.frame(d)
    for(const k of directions){
      const end=k*.151
      b.block('rubber',at.x+p.dx*end,at.y,at.z+p.dz*end,.214,.321,.019,ink,p.yaw)
      flushPanel(b,deck.panels.pole,d,x,mid,.207,.313,k*.164)
    }
  }else if(i%2===0){
    postNotices(b,deck,d,x,f,i/2,Math.max(cast?w+.043:.28,.35))
  }
  if(!cast&&i%5===1){
    // Rigid conduit, a galvanized junction box and the short drain shoe.
    b.pole('steel',d+.089,x+.063,m,.021,h,galv)
    b.box('column',d+.115,x+.055,f+.549,.126,.221,.134,0x647475)
    b.box('steel',d+.181,x+.055,f+.549,.143,.246,.016,galv)
  }
  b.face('shadow',d,x,f+.016,1.05,1.22,0,0xffffff,-HALF)
  blocks.push({a:d-.183,z:d+.183,l:x-w/2-.024,r:x+w/2+.024})
}

// One shared mesh per fixture part serves all of the IRT open platforms.
// The curved stems and spun metal reflectors retain their silhouette
// against the sky from the street as well as from a passing cab.
const arm=new TubeGeometry(new CatmullRomCurve3([
  [0,0],[0,.25],[.068,.425],[.211,.544],[.395,.583],[.596,.551],[.743,.442],[.812,.29],[.819,.121]
].map(([x,y])=>new Vector3(x,y,0))),16,.031,7,false)
const hood=new LatheGeometry([[.001,.327],[.083,.326],[.087,.291],[.121,.26],[.147,.124],
  [.213,.033],[.266,.01],[.266,-.019],[.242,-.019],[.116,.087],[.001,.087]].map(([x,y])=>new Vector2(x,y)),20)
const globe=new SphereGeometry(.5,14,8)

function pendant(ctx:BayContext,d:number,x:number,h:number,c:number,k:number,along:boolean){
  const {b}=ctx
  const yaw=along?k*HALF:k===1?0:PI
  const v=d+(along?k*.819:0),u=x+(along?0:k*.819)
  b.place(arm,'column',d,x,h,1,1,1,c,yaw)
  b.place(hood,'column',v,u,h-.171,1,1,1,c)
  b.place(globe,'strip',v,u,h-.185,.306,.225,.306,0xfff8dd)
  b.pole('steel',v,u,h+.126,.074,.051,c)
}
export function streetLamp(ctx:BayContext,d:number,x:number,style:Finish){
  const {b,id,f,deck}=ctx
  const line=atlasStops[id].line
  const traditional=id==='D40'||atlasStops[id].division==='IRT'&&line!=='Flushing'&&line!=='Dyre Av'||
    ['Rockaway','6th Av - Culver','Livonia','Jamaica'].includes(line)&&!['J19','J20','J21','J22','J23','J24'].includes(id)
  const nickel=['101','103','104','106','107','108','109','116','205','206','207','208','209','210','212','213','214','215','216'].includes(id)
  const c=id==='H04'?style.metal:nickel?0xb7bdb7:traditional?green:style.roof==='glass'||line==='Flushing'?ink:galv
  const rise=traditional?3.94:3.97,h=f+rise,arms=deck.island?directions:[-deck.inward]
  b.pole('column',d,x,f+rise/2,.066,rise,c)
  b.pole('column',d,x,f+.344,.103,.668,c)
  for(const [v,r,t] of [[.057,.157,.114],[.651,.125,.062],[rise-.045,.083,.113]])
    b.pole('steel',d,x,f+v,r,t,c)
  if(id==='H04'){
    const v=x-.72*deck.inward
    b.box('column',d,(x+v)/2,h-.06,.786,.098,.095,c)
    b.pole('column',d,v,h-.175,.046,.262,c)
    b.place(hood,'column',d,v,h-.568,.904,.904,.904,c)
    b.place(globe,'strip',d,v,h-.598,.276,.193,.276,0xffedcc)
  }else if(traditional){
    if(deck.island||nickel&&line!=='Broadway - 7Av')for(const k of directions)pendant(ctx,d,x,h,c,k,!deck.island)
    else pendant(ctx,d,x,h,c,-deck.inward,false)
  }else for(const k of arms){
    b.box('column',d,x+k*.31,h-.048,.687,.092,.114,c)
    b.box('column',d,x+k*.62,h,.742,.128,.397,c)
    b.box('steel',d,x+k*.62,h-.069,.737,.032,.407,0x464c4b)
    b.box('strip',d,x+k*.62,h-.087,.665,.021,.332,0xf4faff)
  }
  ctx.blocks.push({a:d-.114,z:d+.114,l:x-.114,r:x+.114})
}
