// Grand Central on the Flushing Line. A rock-cut, column-free chamber
// with a pale curved soffit. The original steel track wall carries small
// internally illuminated names rather than the tilework of the 4/5/6.
import {CylinderGeometry,TorusGeometry,MeshStandardMaterial,RepeatWrapping} from 'three'
import {HALF,PI,random,type Batch,type ProfilePoint} from './geometry.ts'
import type {BayContext,Rect} from './nyc-bay.ts'
import {arrow,bullets,center,label,lines,panel} from './nyc-sign-graphics.ts'
import {plate} from './union-signs.ts'
import {across} from './nyc-sign-placement.ts'
import {canvasMap} from './materials.ts'
import {trackChevrons} from './irt-surfaces.ts'
import {wayfinding} from './union-stairs.ts'
import {archHeight} from './grand-access.ts'
import {lift,mid,seven,sevenCenter,split,thirdStair} from './grand-plan.ts'
import {neck} from './grand-passage.ts'

const steel=0xc1c1ba,aluminium=0xb6b7b4,iron=0x383635
const shell=0xefefeb
const spring=2.561
const hubs=[-2.09,22.261,85.137,149.16]
const clocks=[10.921,79.881,136.816]
const fanTop=new CylinderGeometry(.534,.343,.298,34)
const fanBody=new CylinderGeometry(.458,.458,.32,34)
const fanMouth=new CylinderGeometry(.284,.396,.221,34)
const rim=new TorusGeometry(.383,.027,6,32)

function profile(ctx:BayContext){
  const {deck,plan,f,north}=ctx
  const m=(deck.left+deck.right)/2,w=(plan.right-plan.left)/2
  const d=(u:number)=>deck.d+(u-sevenCenter)*north
  const x=(v:number)=>m+v*north
  const height=(u:number)=>f+spring+(archHeight-spring)*Math.sqrt(Math.max(0,1-((u-m)/w)**2))
  const span=(lo:number,hi:number):[number,number]=>north>0?[d(lo),d(hi)]:[d(hi),d(lo)]
  const hole=(lo:number,hi:number,l:number,r:number):Rect=>{
    const [a,z]=span(lo,hi)
    return {a,z,l:Math.min(x(l),x(r)),r:Math.max(x(l),x(r))}
  }
  return {m,w,d,x,height,span,hole}
}

function illuminated(b:Batch){
  return plate(b,'grand-wall-illuminated',1440,190,(p,w,h)=>{
    p.fillStyle='#ffe5b6';p.fillRect(0,0,w,h)
    // Vertical ribs and replacement lamps are faintly visible through
    // the diffusing cover. Keep the type clear of the darkened end seals.
    for(let x=0;x<w;x+=3){
      const seam=.048*Math.sin(.013*x)+.069*Math.cos(.039*x)
      const age=.065+.167*Math.max(0,1-Math.min(x,w-x)/143)
      p.fillStyle='rgba(119,58,18,'+Math.max(0,age+seam)+')'
      p.fillRect(x,0,3,h)
    }
    label(p,'42 St - Grand Central',w/2,h*.515,123,w*.936,'#171714','center')
  })
}

export function grandWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,f}=ctx
  const h=f+spring
  const key=illuminated(b)
  b.sweep('liner',a,z,[[x,-.456,.38],[x,.271,.534],[x,.687,.69],[x,h-.643,.891],[x,h,.681]],0x363232,1.83)
  for(const [y,depth] of [[.068,.116],[.337,.059],[h-.771,.046],[h-.628,.042],[h-.054,.103]]){
    b.sweep('column',a,z,[[x,y-depth],[x+s*.094,y-depth],[x+s*.094,y],[x,y]],iron)
  }
  for(const gap of [.11,.178,.311,.39]){
    b.pipe('rubber',a,z,x+s*.098,h-gap,.032,0x24211f)
  }
  for(let d=a+.384;d<z;d+=1.524){
    b.box('column',d,x+s*.031,(h-.684)/2,.064,h-.437,.072,0x302d2c)
    b.box('steel',d,x+s*.154,h-.261,.049,.493,.061,0x665d4d)
  }
  const start=ctx.deck.d-9*9.144
  for(let d=start;d<z-1.675;d+=9.144){
    const y=h-.411
    b.box('column',d,x+s*.169,y,.221,.504,3.294,0x302f2c)
    for(const k of [-1,1]){
      b.box('steel',d+k*1.592,x+s*.286,y,.036,.493,.052,0x766f66)
      b.box('steel',d,x+s*.286,y+k*.222,.036,.043,3.124,0x68645c)
    }
    b.face(key,d,x+s*.295,y,3.124,.404,s*HALF)
  }
  trackChevrons(ctx,a,z,x,s)
}

function cuts(ctx:BayContext){
  const {hole,w}=profile(ctx)
  const gaps:Rect[]=ctx.openings.filter(o=>o.motor||!o.rise)
  for(const [i,u] of split.entries())gaps.push(hole(u-neck,u+neck,i===2?-1.16:-.993,w+.1))
  const top=thirdStair+Math.round((mid-seven)/.33)*.284+.58
  gaps.push(hole(thirdStair-3.32,top+3.282,2.291,w+.1))
  gaps.push(hole(top,top+3.282,-2.296,2.291))
  return gaps
}

function plaster(b:Batch){
  const key='grand-723-whitewash'
  if(!b.kit.has(key)){
    const paint=canvasMap(768,768,(p,w,h)=>{
      const noise=random(723)
      p.fillStyle='#edece8';p.fillRect(0,0,w,h)
      for(let i=0;i<5200;i++){
        const a=noise()*w,z=noise()*h,r=noise()**3*17+.81
        p.fillStyle=noise()<.38?'#fffefa19':'#4d45410a'
        p.beginPath();p.ellipse(a,z,r,r*.47,noise()*.8,0,PI*2);p.fill()
      }
      for(let i=0;i<9100;i++){
        p.fillStyle=noise()<.42?'#55544742':'#ffffff80'
        p.fillRect(noise()*w,noise()*h,noise()*1.76,noise()*2.46)
      }
      for(let v=0;v<h;v+=384){
        p.fillStyle='#645e5159';p.fillRect(0,v,w,1.9)
        p.fillStyle='#f4f1eb';p.fillRect(0,v+2,w,.86)
      }
    })
    paint.wrapS=paint.wrapT=RepeatWrapping
    b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(paint),bumpMap:paint,bumpScale:.0034,
      roughness:.377,metalness:.036}))
  }
  return key
}

function archReveals(ctx:BayContext){
  const {b,f}=ctx,{height,d,x,span}=profile(ctx)
  function cap(u:number,end:number,left:number,right:number,y:number){
    const w=right-left,top=f+mid-seven+y
    const [a,z]=span(u,end)
    b.sweep('cement',a,z,[[x(left),height(x(left))-.041],[x(left),top+.051]],0xe3e1dc,1.43)
    b.pipe('column',a,z,x(left),height(x(left))-.072,.061,0x565556)
    for(const edge of [u,end]){
      const at=d(edge)
      for(let i=0;i<21;i++){
        const v=left+w*(i+.5)/21,lo=height(x(v))-.035
        b.box('cement',at,x(v),(lo+top)/2,w/21+.001,top-lo+.053,.094,0xd8d6cc)
      }
      b.box('column',at,x((left+right)*.5),height(x(right))-.059,w,.095,.172,0x494644)
    }
  }
  for(const [i,u] of split.entries())cap(u-neck,u+neck,i===2?-1.16:-.993,i===2?1.15:1.01,2.794)
  const lip=thirdStair+Math.round((mid-seven)/.33)*.284+.58
  cap(lip,lip+3.282,-2.296,2.291,3.181)
}

export function grandVault(ctx:BayContext){
  const {b,plan:{a,z,left,right},f}=ctx
  const {m,w,height}=profile(ctx),holes=cuts(ctx)
  const n=46
  const limits=[a,z,...holes.flatMap(q=>[q.a,q.z]).filter(v=>v>a&&v<z)].sort((a,b)=>a-b)
  function arc(a:number,z:number,l:number,r:number){
    if(r-l<.001)return
    const points:ProfilePoint[]=[]
    function add(x:number){
      points.push([x,height(x),.74+.346*(height(x)-f-spring)/(archHeight-spring)])
    }
    add(l)
    for(let i=1;i<n;i++){
      const x=m-w*Math.cos(i*PI/n)
      if(x>l+.0001&&x<r-.0001)add(x)
    }
    add(r)
    b.sweep(plaster(b),a,z,points,shell,4.628,1.22,undefined,(d,x)=>
      .934+.076*Math.sin(1.379*d+.921*x)+.048*Math.cos(.621*d-.716*x))
  }
  for(let j=1;j<limits.length;j++){
    const lo=limits[j-1],hi=limits[j]
    if(hi-lo<.001)continue
    let edge=left
    for(const q of holes.filter(q=>q.a<hi&&q.z>lo).sort((p,q)=>p.l-q.l)){
      arc(lo,hi,edge,q.l)
      edge=Math.max(edge,q.r)
    }
    arc(lo,hi,edge,right)
    for(const k of [-1,1]){
      for(const edge of [.892,.536]){
        const x=m+k*w*edge
        if(holes.some(q=>q.a<hi&&q.z>lo&&q.l<x&&x<q.r))continue
        const y=height(x)-.064
        b.pipe(edge>.8?'steel':'rubber',lo,hi,x,y,.035,edge>.8?0xb8b7b4:0x383533)
        for(let d=lo+.424;d<hi;d+=2.438)b.box('column',d,x,y+.015,.106,.175,.052,0x434142)
      }
    }
  }
  archReveals(ctx)
  // Join the high vault to the rectangular portals without filling in
  // the western up escalator pair over the ends of the platform.
  for(const d of [a,z]){
    for(let i=0;i<64;i++){
      const x=left+(i+.5)*w/32
      if(holes.some(q=>q.a<d+.11&&q.z>d-.11&&q.l<x&&x<q.r))continue
      const bottom=f+3.833,top=height(x)+.214
      if(top>bottom)b.box('cement',d,x,(top+bottom)/2,w/32+.003,top-bottom,.218,0x696760)
    }
  }
}

// Original geometry for the mirrored troughs and cylindrical air
// diffusers. Bracket spacing is estimated from the 7-platform views.
function trough(ctx:BayContext,a:number,z:number,x:number){
  if(z-a<.65)return
  const {f,b}=ctx
  const {height}=profile(ctx)
  const lo=f+3.124,hi=lo+.342,iron=0x494745
  b.sweep('steel',a,z,[[x-.471,hi],[x-.443,hi-.084],[x-.091,lo],[x+.091,lo],
    [x+.443,hi-.084],[x+.471,hi]],aluminium)
  for(const k of [-1,1]){
    b.sweep('steel',a,z,[[x+k*.397,hi-.121],[x+k*.454,hi-.093],[x+k*.471,hi],[x+k*.416,hi]],iron)
    for(let d=a+.403;d<z-.286;d+=.9144){
      const t=d+k*.035
      b.rod('steel',b.coord(t,x+k*.416,lo+.325),b.coord(t,x+k*1.416,hi+.588),.071,steel,.143)
      for(const j of [-1,1])b.rod('lamp',b.coord(t+j*.046,x+k*.437,lo+.242),
        b.coord(t+j*.046,x+k*1.378,hi+.512),.032,j<0?0xfffef9:0xeff5ff)
      b.box('steel',t,x+k*1.378,hi+.512,.051,.126,.207,iron,0,0,.632*k)
    }
  }
  const hinges=Math.ceil((z-a)/3.048)
  for(let i=0;i<=hinges;i++){
    const d=a+.153+(z-a-.306)*i/hinges
    for(const k of [-1,1]){
      const edge=x+k*.326,top=height(edge)
      b.pole('column',d,edge,(top+hi)/2,.021,top-hi+.381,iron)
      b.pole('steel',d,edge,top-.027,.079,.088,iron)
    }
    b.box('steel',d,x,hi+.047,.857,.046,.088,iron)
  }
}

function sideLabel(b:Batch,queens:boolean,side:number){
  return plate(b,'grand-7-edge-'+queens+'-'+side,1272,218,panel((p,w)=>{
    const right=side>0
    arrow(p,right?w-5.5:5.5,center,4.7,side)
    bullets(p,'7',right?w-17:17,center,5)
    lines(p,queens?['Main Street–','Flushing, Queens']:['Times Square &','34 St–Hudson Yards'],
      right?.65:23.1,w-23.86,3.823,undefined,right?'right':'left')
  }))
}

function diffuser(ctx:BayContext,u:number){
  const {b,north,f}=ctx,{d,m,height}=profile(ctx)
  const at=d(u),h=f+3.186
  b.place(fanTop,'steel',at,m,h+.293,1,1,1,aluminium)
  b.place(fanBody,'chrome',at,m,h-.029,1,1,1,steel)
  b.place(fanMouth,'steel',at,m,h-.283,1,1,1,0x8e8e8a)
  b.place(rim,'column',at,m,h-.396,1,1,1,iron,0,HALF)
  b.pole('rubber',at,m,h-.392,.365,.062,0x181716)
  for(let j=-4;j<=4;j++){
    const o=j*.07
    b.box('column',at+o,m,h-.431,2*Math.sqrt(.349**2-o*o),.032,.017,0x494743)
  }
  for(const k of [-1,1]){
    const side=m+k*1.41
    const front=sideLabel(b,k*north>0,k),back=sideLabel(b,k*north>0,-k)
    across(b,{d:at,x:side,floor:f,roof:height(side),width:1.913,height:.328,
      clearance:2.772,lift:(_,x)=>height(x)-height(side)},front,back)
    b.box('column',at,m+k*1.43,h-.011,2.073,.081,.099,0x272626)
    b.pole('column',at+k*.317,m,height(m)*.5+(h+.255)*.5,.023,height(m)-h-.154,iron)
  }
}

export function grandLighting(ctx:BayContext){
  const {b,deck,f,north}=ctx,{m,d,span}=profile(ctx)
  const gaps:[number,number][]=[]
  for(const q of ctx.openings)gaps.push([q.a-.591,q.z+.591])
  for(const u of hubs)gaps.push(span(u-1.02,u+1.02))
  for(const u of split)gaps.push(span(u-neck,u+neck))
  gaps.push(span(thirdStair,thirdStair+7.017))
  let a=deck.a+.105
  for(const [lo,hi] of gaps.sort((p,q)=>p[0]-q[0])){
    trough(ctx,a,lo,m)
    a=Math.max(a,hi)
  }
  trough(ctx,a,deck.z-.105,m)
  for(const u of hubs)diffuser(ctx,u)
  for(const u of clocks){
    across(b,{d:d(u),x:m,floor:f,roof:f+3.362,width:1.74,height:.417},
      deck.panels.clock,deck.panels.clockReverse,true)
  }
  const terminal=wayfinding(b,'Exit Grand Central','S456')
  for(const [u,front,back] of [
    [4.022,terminal,terminal],
    [121.074,wayfinding(b,'Exit 3 Avenue'),terminal]
  ] as const)across(b,{d:d(u),x:m,floor:f,roof:f+3.366,width:2.861,height:.391},
    north>0?front:back,north>0?back:front)
  // A pair of continuous work lights picks up the tactile edges on
  // either side of the transfer stair run. Leave all doglegs clear.
  for(const [i,u] of split.entries())for(const k of [-1,1]){
    const x=m+k*2.309*north
    for(const j of [-1,1]){
      const [a,z]=span(u+j*5.167-3.611,u+j*5.167+3.611)
      const level=f+3.092,top=profile(ctx).height(x)
      b.box('column',(a+z)/2,x,level,.179,.194,z-a,0x414140)
      for(let n=0;n<5;n++)b.box('lamp',a+.721+n*1.444,x,level-.119,.147,.055,1.377,i===2?0xf4faff:0xfffbf0)
      for(let n=0;n<=3;n++){
        const at=a+.16+n*(z-a-.32)/3
        b.pole('column',at,x,(top+level)/2,.023,top-level+.016,iron)
      }
    }
  }
  // The lift projects below the high springing. The casing sits
  // between the two lines of passengers using the same approach.
  for(const k of [-1,1])b.box('steel',d(lift),m+k*1.123,f+4.209,.069,3.018,2.426,0xb9b7b2)
}
