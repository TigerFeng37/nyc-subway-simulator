// The Link Apartments easement. The north flight runs along the back
// wall. The lower flight returns beside the full height street glazing.
// All u / v dimensions use the common east / south station frame.
import {Matrix4,SphereGeometry} from 'three'
import type {BayContext,Opening} from './nyc-bay.ts'
import {HALF} from './geometry.ts'
import {axis} from './outdoor-frame.ts'
import {entryBoard,streetStair} from './outdoor-vestibule.ts'
import {gateArrow,plate,label,exitBoard} from './union-signs.ts'
import {linkSubway} from './nyc-sign-plaza.ts'
import {ceramic} from './irt-surfaces.ts'
import {roomFrame} from './hub-plan.ts'
import {stackLift,registerLevel,registerFlight} from './atlas-levels.ts'
import {plazaGround,plazaLayout,lowerDrop} from './outdoor-plaza-access.ts'
import {linkApartments} from './outdoor-plaza-link.ts'

const dark=0x333439,metal=0x9da2a4,steel=0xbbb6aa,slate=0x646360
const concrete=0x9d998c,lamp=0xfff5dc,glass=0xb2c7cd
const front=-42.28,back=-48.968
const head=38.69,half=34.218,width=3.238
const topRun=-47.258,bottomRun=-43.963
const car=44.877,door=-45.698,depth=2.485
const globe=new SphereGeometry(.174,12,10)
const cap=new SphereGeometry(.183,12,6,0,2*Math.PI,0,HALF)

function northCar(ctx:BayContext){
  const {at,x,h,rect}=plazaLayout(ctx),{b,f,north}=ctx
  const ground=plazaGround
  const axis=roomFrame(x(door),at(car),ground-f,-north*HALF)
  stackLift(ctx,{axis,code:'EL791X',depth,width:2.209,door:1.231,rise:h-ground,glazed:true,startUp:true})
  const shaft=rect(car-1.351,car+1.351,door-depth-.018,door+.048)
  for(const y of [h,ground]){
    registerLevel(ctx,y-f,[],[shaft])
    const high=y===h?3.227:h-ground
    const title=y===h?plate(b,'outdoor-qbp-link-exit',1746,218,exitBoard('Queens Plaza North','',0,true,false,undefined,'door')):
      entryBoard(b,'To Bridge & Queensboro Plaza|Subway Station','NW7',true)
    const id=plate(b,'outdoor-qbp-EL791X',384,94,(p,w,t)=>{
      p.fillStyle='#161919';p.fillRect(0,0,w,t)
      label(p,'EL791X',w/2,47,64,349,'white','center')
    })
    const box=(key:string,d:number,v:number,t:number,w:number,z:number,l:number,c:number)=>
      b.box(key,at(car+d),x(door+v),y+t,w,z,l,c)
    for(const k of [-1,1]){
      box('glass',k*1.288,-depth/2,high/2,depth-.142,high,.053,glass)
      box('steel',k*1.17,-depth/2,high/2,.094,high,.073,dark)
      for(const v of [0,-depth/2,-depth])box('steel',k*1.277,v,high/2,.122,high,.116,steel)
      box('steel',k*.772,.011,1.081,.142,2.162,.263,metal)
      box('steel',k*.632,.018,1.114,.128,2.196,.059,steel)
      box('glass',k*1.064,.012,1.13,.054,2.255,.352,glass)
      box('steel',k*1.064,.047,.093,.103,.186,.358,dark)
      for(const v of [-.891,-.452,0,.452,.891])
        box('rubber',v,-.004,(2.606+high)/2,.052,high-2.606,.043,dark)
    }
    box('steel',0,-depth,high/2,.08,high,2.532,metal)
    box('steel',0,.007,2.253,.103,.134,2.477,metal)
    box('lamp',0,.096,2.206,.06,.022,1.282,lamp)
    box('glass',0,-.033,(2.618+high)/2,.059,high-2.618,2.464,glass)
    box('rubber',0,.037,2.459,.097,.327,2.558,dark)
    box('steel',0,.016,2.642,.124,.047,2.535,steel)
    box('steel',0,.033,.006,.213,.012,1.293,metal)
    box('rubber',-.772,.099,1.586,.05,.263,.154,dark)
    box('strip',-.772,.124,1.596,.024,.053,.062,0xfafcf7)
    box('steel',-.772,.116,1.101,.044,.084,.093,0xe6e4d5)
    b.face(title,at(car),x(door+.096),y+2.462,2.51,.298,north*HALF)
    b.face(id,at(car),x(door+.096),y+2.263,.244,.059,north*HALF)
  }
}

function rises(ctx:BayContext){
  const {point,h,rect}=plazaLayout(ctx),{b,north,f}=ctx
  const ground=plazaGround,landing=(h+ground)*.5
  const stair=(high:boolean)=>{
    const v=high?topRun:bottomRun
    const a=axis(b,point(half,v,0),point(head,v,0))
    const y=high?h:ground
    streetStair(a,high?a.run:0,high?0:a.run,0,width,high?h:landing,high?landing:ground,dark,1)
    const cut:Opening={...rect(half,head,v-width/2,v+width/2),opening:'down',ascent:high?north:-north}
    registerFlight(ctx,cut,(high?h:landing)-f,(high?landing:ground)-f,u=>u/(head-half))
    for(const lift of [.754,1.051]){
      b.rod('steel',a.at(0,0,landing+lift),a.at(a.run,0,y+lift),.031,steel)
      for(const [d,t] of [[0,landing],[a.run,y]])b.rod('steel',a.at(d,0,t+lift),
        a.at(d===0?-.296:a.run+.296,0,t+lift),.031,steel)
    }
    for(let j=0;j<=4;j++){
      const d=j===0?-.296:j===4?a.run+.296:j/4*a.run,t=landing+(y-landing)*j/4
      b.rod('steel',a.at(d,0,t-.089),a.at(d,0,t+1.051),.033,steel)
    }
  }
  stair(true)
  stair(false)
  registerLevel(ctx,landing-f,[rect(32.461,half+.025,back+.337,front-.337)])
  // Stay off the open stairwell beside the top landing and the dark
  // maintenance recess beneath the upper flight at street level.
  registerLevel(ctx,-lowerDrop,[rect(head-.01,46.921,back+.361,front-.334),
    rect(head+.349,41.809,front-.723,front+.298)])
  registerLevel(ctx,ground-f,[rect(head-.01,46.912,-45.346,front-.333),
    rect(39.064,42.394,front-.463,front+.613),rect(31.149,48.882,front+.306,front+4.152)])
}

export function tower(ctx:BayContext){
  const {b}=ctx,{at,x,h,point}=plazaLayout(ctx),g=plazaGround
  const box=(key:string,u:number,v:number,y:number,w:number,t:number,l:number,c:number)=>
    b.box(key,at(u),x(v),y,w,t,l,c)
  const floor=(u:number,z:number,v:number,w:number,y:number,c=slate)=>{
    const d=(u+z)/2,s=(v+w)/2
    box('cement',d,s,y-.164,w-v,.317,z-u,concrete)
    box('granite',d,s,y-.019,w-v,.044,z-u,c)
    for(let i=u+.763;i<z;i+=.763)box('base',i,s,y+.003,w-v,.004,.009,dark)
    for(let j=v+.515;j<w;j+=.515)box('base',d,j,y+.003,.009,.004,z-u,dark)
  }
  const ceiling=(a:number,z:number,l:number,r:number,y:number)=>{
    box('paint',(a+z)/2,(l+r)/2,y+.088,r-l,.182,z-a,metal)
    for(let i=a+.476;i<z;i+=1.082){
      for(let j=l+.628;j<r-.442;j+=1.273){
        box('steel',i,j,y-.038,1.106,.066,.139,steel)
        for(const k of [-1,1])box('lamp',i+k*.036,j,y-.079,1.024,.033,.027,lamp)
      }
    }
  }
  const wall=(u:number,z:number,v:number,lo:number,hi:number)=>{
    const tile=ceramic(b,'subway'),{a,z:end}=plazaLayout(ctx).rect(u,z,0,.1)
    b.sweep(tile,a,end,[[x(v),lo],[x(v),hi]],0x656364,1.246)
    box('base',(u+z)/2,v,lo+.071,.065,.142,z-u,dark)
    for(let i=u+2.44;i<z;i+=2.44)box('paint',i,v,(lo+hi)/2,.037,hi-lo,.018,dark)
  }
  floor(31.61,48.62,front,front+4.503,g,0xb3b0a4)
  floor(31.968,47.347,back,front,g)
  floor(31.968,half,back,front,(h+g)/2)
  for(const y of [g,h]){
    wall(31.976,47.368,back,y,y===g?h:h+3.265)
    const roof=y===g?h:h+3.225
    for(const u of [32.011,47.277]){
      box('tile',u,(back+front)/2,(y+roof)/2,front-back,roof-y,.159,slate)
      box('base',u,(back+front)/2,y+.081,front-back,.162,.209,dark)
    }
  }
  floor(head,43.477,back,front,h)
  floor(43.477,46.274,door,front,h)
  floor(46.274,47.374,back,front,h)
  box('paint',head,-43.97,h-.299,3.395,.598,.152,dark)
  box('steel',(head+half)/2,-45.582,(g+h)/2,.142,h-g,head-half,dark)
  const rail=axis(b,point(head+.05,front-.068,h),point(head+.05,-45.572,h))
  for(let i=0;i<=26;i++)rail.box('steel',rail.run*i/26,0,.556,i%13?.013:.084,1.112,.026,metal)
  for(const y of [.134,.954,1.111])rail.box('steel',rail.run/2,0,y,.077,.055,rail.run,steel)
  wall(head,43.412,-45.725,g,h-.286)
  for(const u of [40.465,41.881]){
    box('steel',u,-45.606,g+1.146,.146,2.292,1.127,metal)
    box('paint',u,-45.509,g+1.118,.069,2.236,1.011,0x646463)
    box('steel',u,-45.466,g+.118,.039,.236,.977,steel)
    box('steel',u+.353,-45.442,g+1.077,.048,.049,.179,steel)
    box('base',u,-45.613,g+3.829,.114,.469,1.064,metal)
    for(let i=0;i<21;i++)box('steel',u-.452+i*.045,-45.546,g+3.829,.068,.423,.015,steel)
  }
  ceiling(31.965,47.337,back,front,h+3.219)
  ceiling(head,47.337,-45.535,front,h-.445)
  northCar(ctx)
  rises(ctx)
  frontage(ctx)
  linkApartments(ctx,front)
}

function frontage(ctx:BayContext){
  const {b,north}=ctx,{at,x,h,point}=plazaLayout(ctx),g=plazaGround
  const box=(k:string,u:number,v:number,y:number,w:number,t:number,l:number,c:number)=>
    b.box(k,at(u),x(v),y,w,t,l,c)
  const y=h+3.398
  const title=plate(b,'outdoor-qbp-link-door',2016,218,linkSubway)
  box('rubber',40.762,front+.176,g+3.711,.32,.437,3.401,dark)
  b.face(title,at(40.762),x(front+.357),g+3.714,3.268,.356,north*HALF)
  for(const [d,end] of [[29.765,38.662],[42.821,52.115]]){
    box('glass',(d+end)/2,front,(g+y)/2,.099,y-g,end-d,glass)
    box('cement',(d+end)/2,front,g+.251,.334,.502,end-d,slate)
    for(let u=d;u<end;u+=1.342)box('steel',u,front+.057,(g+y)/2,.159,y-g,.107,dark)
    for(let i=1;i<6;i++)box('steel',(d+end)/2,front+.026,g+1.476*i,.112,.069,end-d,dark)
    for(let i=0;i<3;i++){
      const u=d===29.765?d+1.558*i:end-1.558*i
      box('paint',u,front+.146,(g+y)/2,.301,y-g,.957,metal)
    }
  }
  for(const u of [38.709,42.818]){
    box('steel',u,front+.039,(g+y)/2,.546,y-g,.732,0x9da7ac)
    box('base',u,front+.081,g+.233,.61,.466,.747,dark)
    for(let k=1;k<6;k++)box('paint',u,front+.32,g+1.462*k,.029,.017,.727,dark)
    b.rod('steel',point(u,front+.343,g+2.078),point(u,front+.807,g+2.078),.059,steel)
    b.rod('steel',point(u,front+.807,g+1.938),point(u,front+.807,g+2.382),.073,metal)
    const p=point(u,front+.807,g+2.416)
    b.add(globe,'lamp',new Matrix4().setPosition(p),0xfff8e1)
    b.add(cap,'paint',new Matrix4().setPosition(p),0x195e49)
  }
  const nr=plate(b,'outdoor-qbp-25-17',419,166,(p,w,t)=>{
    p.fillStyle='#9da7ac';p.fillRect(0,0,w,t)
    label(p,'25-17',w/2,t/2,114,391,'#eff4f5','center')
  })
  b.face(nr,at(38.709),x(front+.344),g+1.68,.61,.241,north*HALF)
  box('steel',40.731,front-.388,g+3.402,1.348,.178,3.676,metal)
  for(let j=0;j<4;j++)for(let i=0;i<2;i++){
    const u=39.432+.866*j,v=front+.144-i*.557
    box('paint',u,v,g+3.273,.166,.114,.166,dark)
    box('lamp',u,v,g+3.201,.126,.031,.126,lamp)
  }
  const height=(h+g+3.884)/2
  box('paint',40.729,front,height,.191,h-g-3.884,3.816,metal)
  const exit=gateArrow(b,'Queens Plaza North',-1,true)
  b.face(exit,at(40.807),x(back+.064),h+2.133,2.487,.406,north*HALF)
  b.face(title,at(39.651),x(-45.411),g+2.568,1.739,.193,north*HALF)
}
