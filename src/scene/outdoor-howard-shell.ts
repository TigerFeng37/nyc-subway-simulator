// Faceted ends, U-shaped steel sunshade and contrasting glass walls of the
// Howard Beach transfer building. The service wings have their own axes.
import {DoubleSide,MeshStandardMaterial} from 'three'
import type {BayContext} from './nyc-bay.ts'
import {type Batch,HALF,random,tint} from './geometry.ts'
import {howardSite,gray,inside,chrome,sky,stud,bulk} from './outdoor-howard-layout.ts'
import {member,axis} from './outdoor-frame.ts'
import {center,directions} from './outdoor-members.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {plate,label,gateArrow} from './union-signs.ts'
import {accessBay} from './union-stairs.ts'

export function curtain(b:Batch){
  const key='outdoor-jfk-glazing'
  if(!b.kit.has(key))b.kit.set(key,new MeshStandardMaterial({
    roughness:.16,metalness:.23,transparent:true,opacity:.405,side:DoubleSide,
    emissive:0x224353,emissiveIntensity:.24,depthWrite:false
  }))
  return key
}

function airportIdentity(b:Batch){
  const key=plate(b,'outdoor-jfk',1592,828,(p,w,h)=>{
    const rng=random(8377)
    for(let y=0;y<h;y++){
      const v=Math.round(96+Math.sin(y*.011)*11+Math.sin(.002*y)*12+rng()*12)
      p.fillStyle='rgb('+v+','+(v+2)+','+(v+2)+')';p.fillRect(0,y,w,1)
      for(let i=0;i<4;i++){
        p.fillStyle=i%2?'#e4edff10':'#1d25290e';p.fillRect(rng()*w,rng()*h,rng()*511,1)
      }
    }
    for(let i=1;i<20;i++){
      const y=Math.round(h*i/20)
      p.fillStyle='#1a22275d';p.fillRect(0,y,w,2)
      p.fillStyle='#f2f2ef75';p.fillRect(0,y+2,w,1)
    }
    for(const i of [5,2,0]){
      const col=i===0?'#d3d5d2':i===2?'#f9f7ea':'#181f2178'
      label(p,'Howard Beach',w/2+i,211+i,179,1324,col,'center',500)
      label(p,'JFK',w/2+i,533+i,531,1231,col,'center',700)
    }
  })
  return key
}

// Two inclined return faces meet on a shallow projecting nose. The
// exposed arch remains visible above the aluminum brow in the cab view.
function endFace(ctx:BayContext,k:number){
  const {b,north}=ctx,{h,origin,point,at,cross}=howardSite(ctx)
  const base=k>0?8.45:-22.43,nose=k>0?10.87:-25.85
  const key=airportIdentity(b),glass=curtain(b)
  const d=at(nose+k*.317),signY=h+2.346
  b.box('paint',d,origin,signY,10.961,5.779,.587,gray)
  flushPanel(b,key,d,origin,signY,10.878,5.658,k*north*.302)
  for(const y of [signY-2.874,signY+2.876])
    b.box('steel',d,origin,y,11.011,.074,.661,chrome)
  for(const side of directions){
    const corner=side*13.735
    const p=point(nose,0,h),q=point(base,corner,h)
    const frame=axis(b,p,q),{run,box,at}=frame
    const cap=5.776
    const height=(i:number)=>cap+2.236*i
    const low=(i:number)=>-1.49+1.121*i
    const count=7
    for(let j=0;j<count;j++){
      const a=j/count,z=(j+1)/count,u=run*center(a,z),pitch=run/count
      const top=height(center(a,z)),bottom=low(center(a,z))
      box(glass,u,0,top*.5,.067,top,pitch+.016,tint(0x8ab7c8,j%3===0?.92:1))
      box('paint',u,0,center(bottom,0),.645,-bottom,pitch+.026,0xbfc1bf)
      box('steel',u,0,center(top,top+.978),.756,.997,pitch+.021,0xa6aaab)
      for(const y of [1.441,3.311,5.162])box('steel',u,0,y,.141,.058,pitch+.032,stud)
      for(const v of [bottom+.042,top+.907])box('steel',u,0,v,.787,.084,pitch+.026,chrome)
      box('steel',u-pitch/2,0,top/2,.136,top,.106,stud)
      if(j%2===1){
        b.rod('steel',at(u-.859,0,1.46),at(u+.892,0,5.142),.029,0xd0dadc)
        b.rod('steel',at(u+.892,0,1.46),at(u-.859,0,5.142),.029,0xd0dadc)
      }
    }
    member(b,'paint',at(0,0,cap+.432),at(run,0,height(1)+.432),.866,1.009,chrome)
    member(b,'paint',at(0,0,-.816),at(run,0,-.211),.694,.576,0xc6c7c4)
    member(b,'steel',at(0,0,cap-.129),at(run,0,height(1)-.129),.713,.087,0x909797)
    b.box('paint',howardSite(ctx).at(base),cross(corner),h+3.919,.267,7.879,.362,chrome)
  }
}

function crown(ctx:BayContext){
  const {b}=ctx,{point,h,at,origin}=howardSite(ctx)
  const a=-22.506,z=8.464,mid=center(a,z)
  const pitch=(z-a)/5,segments=18,half=13.832
  const arch=(x:number)=>h+10.242-2.067*(x/half)**2
  const material=exteriorSkin(b,'roof')
  for(let i=0;i<5;i++){
    const u=a+(i+.5)*pitch
    for(const k of directions){
      b.box(material,at(u+k*pitch*.322),origin,h+6.892,27.618,.242,pitch*.357,0xbdc1bf)
      b.box('steel',at(u+k*pitch*.153),origin,h+6.947,27.663,.351,.183,chrome)
    }
    b.box('glass',at(u),origin,h+7.061,27.66,.115,pitch*.312,0xb8c9cb)
    for(let j=-6;j<=6;j++)b.box('steel',at(u),origin+j*2.04,h+6.996,.087,.161,pitch*.331,gray)
  }
  for(let i=0;i<=5;i++){
    const u=a+i*pitch
    for(let j=0;j<segments;j++){
      const x=-half+2*half*j/segments,v=-half+2*half*(j+1)/segments
      const start=point(u,x,arch(x)),end=point(u,v,arch(v))
      b.rod('paint',start,end,.107,inside)
      b.rod('paint',j%2===0?start:point(u,x,h+7.21),j%2===0?point(u,v,h+7.21):end,.063,0xbfcad0)
      if(i===0)member(b,'paint',point(a,x,arch(x)),point(z,x,arch(x)),.076,.09,gray)
    }
    member(b,'paint',point(u,-half,h+7.18),point(u,half,h+7.18),.201,.213,gray)
    member(b,'paint',point(u,-half,h+6.728),point(u,half,h+6.728),.316,.261,gray)
    for(let j=-5;j<=5;j++){
      const x=origin+j*2.337
      b.box('paint',at(u),x,h+6.401,1.99,.311,.31,0xb0b4b3)
      b.box('strip',at(u),x,h+6.224,1.988,.072,.29,0xfffee6)
    }
  }
  for(const k of directions){
    const x=origin+k*13.61
    b.box('paint',at(mid),x,h+7.677,1.14,1.351,z-a+.68,chrome)
    b.box('paint',at(mid),x,h+8.379,1.215,.118,z-a+.69,inside)
  }
}

function wing(ctx:BayContext,s:number){
  const {b,north}=ctx,{at,cross,h,point}=howardSite(ctx)
  const west=s<0,l=west?-19.89:11.925,r=west?-11.52:21.027
  const a=west?-26.195:-42.326,z=west?10.632:17.959,d=at(center(a,z))
  const x=cross(center(l,r)),t=west?h+4.793:h+5.348,low=-.527
  const outer=west?l:r,glass=curtain(b)
  const n=Math.round((z-a)/2.273),pitch=(z-a)/n
  b.box('paint',d,x,t,r-l+.592,.273,z-a+.721,gray)
  for(const v of [l,r]){
    const side=cross(v)
    for(let i=0;i<=n;i++){
      const u=a+pitch*i,inner=v!==outer
      const base=low
      const off=inner&&u> -22.43&&u<8.45
      const include=inner?u< -33.281||u> -26.813:true
      if(!include||inner&&off)continue
      b.box('paint',at(u),side,center(base,t),.153,t-base,.162,stud)
      if(i===n)continue
      const m=at(u+pitch/2)
      b.box(glass,m,side,center(base,t),.073,t-base,pitch,sky)
      for(let y=base+.481;y<t;y+=1.727)
        b.box('steel',m,side,y,.164,.061,pitch,stud)
      if(i%4===1)member(b,'steel',point(u,v,low),point(u+pitch,v,h),.064,.074,gray)
    }
  }
  for(const u of [a,z]){
    const v=at(u)
    const cut=west&&u===a
    const depth=cut?-14.18:r
    const mid=cross(center(l,depth))
    b.box(glass,v,mid,center(low,t),depth-l,t-low,.079,sky)
    for(let i=0;i<=4;i++)b.box('steel',v,cross(l+i*(depth-l)/4),center(low,t),.175,t-low,.157,stud)
    for(let y=low+.418;y<t;y+=1.79)b.box('steel',v,mid,y,depth-l,.076,.143,stud)
    if(cut){
      const edge=cross(center(depth,r))
      b.box(glass,v,edge,center(ctx.y,t),r-depth,t-ctx.y,.079,sky)
      for(let y=ctx.y;y<t;y+=1.79)b.box('steel',v,edge,y,r-depth,.076,.142,stud)
    }
    b.box('paint',v,x,t-.204,r-l,.422,.255,chrome)
  }
  for(const u of [a+.34,z-.34])for(const e of [outer,outer-3.62*s]){
    b.pole('paint',at(u),cross(e),center(low,t),.211,t-low,chrome)
  }
  const ext=west?roomSide(-19.831,-14.412):roomSide(14.412,20.99)
  function roomSide(l:number,r:number){
    return {x:cross(center(l,r)),w:r-l}
  }
  b.box('paint',d,ext.x,h-.255,ext.w,.486,z-a,0xacada8)
  for(let u=a+1.33;u<z;u+=3.049)b.box('strip',at(u),ext.x,t-.264,ext.w-.71,.095,.154,0xfff9e4)
  // A glazed screen separates the paid mezzanine and the AirTrain hall.
  const side=cross(14.473*s)
  const opening=west?1.7:-5.013
  for(let i=-21;i<8;i+=1.32){
    if(Math.abs(i-opening)<2.318)continue
    b.box(glass,at(i+.639),side,h+1.719,.058,3.442,1.322,sky)
    b.box('steel',at(i),side,h+1.721,.088,3.443,.082,gray)
  }
  for(const i of [-1.629,-.543,.543,1.629]){
    const u=at(opening+i)
    b.box('steel',u,side,h+.517,.991,1.037,.239,chrome)
    b.box('rubber',u,side,h+1.074,.941,.094,.192,bulk)
    b.box('paint',u,side-s*north*.283,h+.679,.039,.672,.547,0x408494)
  }
  const sign=gateArrow(b,west?'Coleman Square':'AirTrain JFK',0,true,'',west?undefined:['All terminals','air'])
  b.box('rubber',at(opening),side,h+2.541,.211,.716,3.189,0x1b2022)
  b.face(sign,at(opening),side-s*north*.111,h+2.541,3.121,.685,-s*north*HALF)
}

function coleman(ctx:BayContext){
  const {b,north,labels}=ctx,{h,at,cross,center:origin,point}=howardSite(ctx)
  for(const [i,x] of [-16.681,-18.353].entries()){
    const q=accessBay(b,origin,cross(x),.008,h,north,labels,gray,false,false,true,true)
    q.elevator(7.634,1,'EL49'+i+'X',0,1.674)
  }
  const stairs=(u:number,e:number,k:number,f:number,rise:number,n:number)=>{
    const run=n*.288,w=1.419
    for(let i=0;i<n;i++){
      const d=at(u+k*(i+.5)*.288)
      const y=f+rise*(i+.427)/n
      b.box('cement',d,cross(e),y,w,rise/n+.042,.307,0x98988c)
      b.box('steel',d-k*.131,cross(e),y+rise*.494/n,w,.028,.043,chrome)
    }
    for(const t of directions){
      const side=e+t*.637
      b.rod('steel',point(u,side,f+1.03),point(u+k*run,side,f+1.03+rise),.042,chrome)
      for(let i=0;i<=n;i++)b.pole('steel',at(u+k*i*.288),cross(side),f+.491+rise*i/n,.022,1.081,gray)
    }
  }
  const y=h/3
  stairs(1.988,-18.234,-1,.008,y,16)
  stairs(-2.62,-16.601,1,y,y,16)
  stairs(1.988,-18.234,-1,2*y,y,16)
  for(let i=0;i<2;i++)b.box('cement',at(i?2.78:-3.41),cross(-17.427),y*(i+1)-.134,3.231,.278,1.648,gray)
  // Short sidewalk exit from the Rockaway-bound track, south of the hall.
  const d=at(-30.401),x=cross(-17.48),height=ctx.f+.42
  for(let j=0;j<8;j++){
    const v=cross(-15.713-j*.319)
    b.box('cement',d,v,(7.5-j)*height/16-.407,.331,(8-j)*height/8,3.114,0xa29e8d)
    for(const k of directions)b.pole('steel',d+k*1.472,v,(7.5-j)*height/8+.023,.043,1.092,chrome)
  }
  b.box('paint',d,x,ctx.f+2.701,5.252,.341,4.44,gray)
  const side=cross(-14.293)
  b.box('cement',d,cross(-14.962),ctx.f-.171,1.616,.323,4.312,0x8d887d)
  b.box('steel',d,side,ctx.f+2.39,.38,.541,4.451,chrome)
  for(let i=-1;i<=1;i++){
    const v=d+i*1.361
    b.pole('steel',v,side,ctx.f+1.153,.068,2.313,chrome)
    for(let j=0;j<3;j++)for(let m=0;m<16;m++){
      const a=j*Math.PI*2/3+.18,h=ctx.f+.17+m*.125
      b.rod('steel',b.coord(v,side,h),b.coord(v+Math.sin(a)*.599,side+Math.cos(a)*.599,h),.023,chrome)
    }
    if(i!==1)b.box('paint',v+.685,side,ctx.f+1.167,.356,2.334,.227,0x898b8c)
  }
  for(const i of directions)b.box('steel',d+2.17*i,side,ctx.f+1.24,.103,2.49,.457,chrome)
  for(const k of directions)b.box('paint',d+k*2.038,x,ctx.f+1.324,3.267,2.652,.18,gray)
  b.box('rubber',d,cross(-19.719),ctx.f+2.352,.168,.519,2.334,bulk)
  b.face(ctx.deck.panels.name,d,cross(-19.827),ctx.f+2.352,2.265,.472,-north*HALF)
}

export function howardShell(ctx:BayContext){
  for(const k of directions){
    endFace(ctx,k)
    wing(ctx,k)
  }
  crown(ctx)
  coleman(ctx)
}
