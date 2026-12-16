import type {BayContext} from './nyc-bay.ts'
import {axis,member,type Axis} from './outdoor-frame.ts'
import {porcelain} from './bmt-ceramic.ts'
import {concourse} from './outdoor-concourse.ts'
import {accessBay} from './union-stairs.ts'
import {entryBoard,streetStair} from './outdoor-vestibule.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {plate,label,gateArrow} from './union-signs.ts'
import {bars,stairs} from './jerome-steel.ts'
import {big} from './pelham-access.ts'
import {moss,iron,metal,timber} from './pelham-el-plan.ts'

const {drop,street}=big['601']
const cap=0x85382e,low=drop-street,glass=0x799497

function trackBoard(a:Axis){
  const {box,sign,b}=a
  const w=2.459
  const key=plate(b,'pelham-terminal-board',1462,184,(p,w,h)=>{
    p.fillStyle='#121617';p.fillRect(0,0,w,h)
    p.fillStyle='#ededed';p.fillRect(0,14,w,5)
    label(p,'West track',87,104,94,537,'#fff','left')
    label(p,'East track',w-87,104,94,515,'#fff','right')
    for(const k of [-1,1]){
      const x=w/2+k*(w/2-56)
      p.fillStyle='#fff';p.beginPath();p.moveTo(x+25*k,102)
      p.lineTo(x-14*k,75);p.lineTo(x-14*k,129);p.fill()
    }
  })
  box('rubber',0,0,2.457,w,.478,.127,iron)
  sign(key,-.069,0,2.457,w-.026,.445,-1)
  const reverse=plate(b,'pelham-terminal-turn',1462,184,(p,w,h)=>{
    p.fillStyle='#131615';p.fillRect(0,0,w,h)
    p.fillStyle='#ededed';p.fillRect(0,14,w,5)
    label(p,'East track',99,104,94,549,'#fff','left')
    label(p,'West track',w-99,104,94,531,'#fff','right')
  })
  sign(reverse,.069,0,2.457,w-.026,.445,1)
  for(const k of [-1,1])box('steel',0,k*1.044,3.079,.051,.976,.071,metal)
}

function office(a:Axis,w:number,l:number,h:number){
  const {box}=a
  const shell=exteriorSkin(a.b,'tin')
  box('cement',0,0,-.251,w+.497,.53,l+.516,0x84796e)
  box(shell,0,0,h/2,w,h,l,0xd5cdb9)
  box('column',0,0,h,w+.471,.241,l+.368,moss)
  for(const k of [-1,1]){
    const y=h-1.064
    for(const t of [-1,1]){
      box('column',k*l/2,t*w/2,h/2,.154,h,.162,iron)
      box('light',k*(l/2+.029),t*w*.218,y,w*.39,1.127,.071,glass)
      box('column',k*(l/2+.072),t*w*.218,y,.051,1.131,.058,iron)
    }
    box('light',0,k*(w/2+.03),y,.079,1.147,l-.459,glass)
    for(let j=0;j<=4;j++)box('column',(j/4-.5)*(l-.453),k*(w/2+.073),y,.092,1.195,.075,moss)
    for(const t of [y-.563,y+.584]){
      box('column',0,k*(w/2+.068),t,.128,.098,l,moss)
      box('column',k*(l/2+.081),0,t,w,.093,.126,moss)
    }
  }
}

function dispatch(ctx:BayContext){
  const {b}=ctx,{along,out}=concourse(ctx,0)
  for(const d of [-34.749,-4.569,19.576,53.203])trackBoard(along(d,0))
  const path=out(-78.475,-3.638,-1)
  const mesh=exteriorSkin(b,'wire')
  const high=4.675
  // Only the western span survives. A locked fence faces the passenger
  // island and the matching stair lands on the old unloading platform.
  path.box('column',0,0,high-.131,1.875,.249,9.019,moss)
  path.box('cement',0,0,high-.029,1.832,.077,9.015,0x9f9284)
  for(const k of [-1,1]){
    path.box(mesh,0,k*.899,high+1.176,.055,2.373,9.033,0x9a9d8b)
    for(const h of [-.277,.137,1.204,2.333])path.box('column',0,k*.917,h+high,.125,.153,9.074,moss)
    for(let j=0;j<=6;j++)path.box('column',(j/6-.5)*8.984,k*.923,high+1.133,.093,2.496,.093,moss)
  }
  path.box('column',0,0,high+2.434,2.077,.113,9.282,cap)
  for(const v of [0,-7.276]){
    const a=along(-77.561,v)
    streetStair(a,0,8.318,0,1.513,high,0,moss)
    for(const k of [-1,1]){
      a.box('column',-1.658,k*.691,high/2,.166,high,.177,moss)
      a.box('column',-.096,k*.693,high/2,.163,high,.189,moss)
      member(b,'column',a.at(-.112,k*.696,high-.25),a.at(2.438,k*.696,.02),.094,.166,moss)
    }
    a.box(mesh,8.611,0,1.154,1.558,2.316,.066,metal)
    a.box('paint',8.651,0,1.243,.729,.336,.068,0xa33d32)
    const key=plate(b,'pelham-staff',422,156,(p,w,h)=>{
      p.fillStyle='#a8382a';p.fillRect(0,0,w,h)
      label(p,'No Entry',w/2,52,73,w-23,'#fff','center')
      label(p,'Employees Only',w/2,122,47,w-21,'#fff','center')
    })
    a.sign(key,8.689,0,1.244,.727,.298,1)
    for(const k of [-1,1])a.box('column',8.642,k*.746,1.152,.074,2.321,.116,moss)
  }
  for(const s of [-1,1]){
    const post=along(-79.875,1.107*s)
    post.box('column',0,0,.648,.117,1.297,.121,moss)
    post.box('steel',0,0,1.361,.247,.499,.237,metal)
    post.box('rubber',.129,0,1.38,.208,.392,.025,iron)
    for(const u of [-1,1])post.box('light',.147,0,1.377+u*.079,.067,.066,.027,u<0?0xa73019:0x5cc26b)
  }
  office(along(-64.131,-10.258),3.987,8.473,3.943)
  office(along(90.75,0),4.317,4.8,3.493)
  for(const k of [-1,1])office(along(90.75,k*7.363),3.342,4.812,3.548)
}

function parkBridge(ctx:BayContext){
  const {b}=ctx,{point,out}=concourse(ctx,drop)
  const mesh=exteriorSkin(b,'wire')
  const bridge=axis(b,point(85.565,11.913),point(150.72,98.92))
  const {run,box,at}=bridge
  const steel=0x455f57,paint=0x427058,span=run-9.452
  const entry=out(85.565,10.161,1)
  entry.box('cement',1.276,1.593,-.157,7.913,.318,3.825,0xaf9c88)
  entry.box('cement',2.906,1.266,-.174,4.424,.328,2.446,0xaf9c88)
  entry.box('rubber',0,0,2.418,4.673,.397,.137,iron)
  entry.sign(gateArrow(b,'Pedestrian bridge to Pelham Bay Park',0,false),-.076,0,2.413,4.584,.363,-1)
  box('cement',span/2,0,-.153,3.719,.31,span+.453,0xaa9986)
  for(let j=1;j<=4;j++){
    const d=j*span/4
    box('column',d,0,low*.5,.489,-low,1.216,steel)
    box('column',d,0,-.616,4.124,.35,1.277,paint)
    box('cement',d,0,low+.17,1.686,.334,2.541,0x958877)
    for(const k of [-1,1])member(b,'column',at(d,0,-2.489),at(d,k*1.61,-.641),.333,.214,paint)
  }
  const n=40
  for(const k of [-1,1]){
    const x=k*1.77
    box('column',span/2,x,-.289,.184,.469,span+.137,paint)
    box(mesh,span/2,x,1.414,.052,2.818,span,0x78877b)
    for(const h of [.115,1.098,2.788])box('column',span/2,x,h,.073,.104,span,steel)
    for(let j=0;j<=n;j++){
      const d=span*j/n
      box('column',d,x,1.33,.087,2.944,.081,paint)
      member(b,'steel',at(d,x,2.748),at(d,k*1.039,3.291),.076,.069,steel)
      if(j%5)continue
      box('steel',d,x,3.391,.079,1.336,.09,steel)
      box('lamp',d,k*1.428,4.082,.75,.086,.203,0xfff7de)
    }
  }
  streetStair(bridge,span,run,0,3.373,0,low,paint)
}

export function pelhamBay(ctx:BayContext){
  const {b,north,labels}=ctx,{origin,along,out,x,h}=concourse(ctx,drop)
  dispatch(ctx)
  parkBridge(ctx)
  const tile=porcelain(b)
  for(const k of [-1,1]){
    const left=k<0?22.954:59.383
    const right=k<0?48.551:78.313
    const length=right-left
    const wall=out((left+right)/2,k<0?-8.655:9.728,k)
    wall.box(tile,0,0,1.257,length,2.539,.096,0xe6dfce)
    wall.box('steel',-.078,0,.109,length,.227,.14,0x656561)
    for(const y of [2.167,2.342])wall.box('paint',-.054,0,y,length,.039,.066,0x276859)
    wall.box('paint',-.069,0,2.253,length,.102,.061,0xc8ae5a)
    const x=k<0?-11.15:12.7,foot=k<0?100.05:99.2,head=foot-(k<0?8.639:7.678)
    const top=along(head,x)
    stairs(ctx,top,foot-head,2.491,false,'Pelham Bay Park','6',drop)
    top.box('granite',-1.237,0,-.151,3.032,.316,2.586,0xa5a18c)
    top.box('column',-1.245,0,2.718,3.154,.168,2.763,moss)
    if(k<0){
      // Return from the open north exit around the west wall.
      const corner=along(96.754,-8.273)
      corner.box('granite',0,0,-.153,4.393,.318,3.716,0xa39d83)
      corner.box('column',0,0,2.671,4.619,.171,3.806,moss)
      const lane=along(92.573,-9.344)
      lane.box('cement',0,0,-.167,1.031,.333,7.263,0xb3a991)
      bars(out(94.807,-9.825,-1),6.739)
    }
  }
  // ES120 rises from Amendola Plaza outside fare control.
  const foot=114.79,head=104.036,v=-6.05
  const q=accessBay(b,origin,x(v),h+low,h,north,labels,moss,false,false,true,true)
  q.escalator((head+foot)/2,-1,'ES120',-low,0,1.834,undefined,false,'Trains',foot-head)
  const a=along(head,v)
  a.box('cement',-4.502,0,-.166,4.209,.34,9.023,0xb0a492)
  a.box('column',-4.462,0,2.721,4.328,.143,9.137,moss)
  for(const k of [-1,1]){
    bars(out(head-4.411,v+2.048*k,k),8.857,2.625)
    for(let j=0;j<=6;j++){
      const t=j/6
      a.box('column',(foot-head)*t,k*.941,1.358+t*low,.094,2.845,.126,moss)
    }
    member(b,'steel',a.at(0,k*.943,2.66),a.at(foot-head,k*.943,low+2.669),.179,.249,moss)
  }
  member(b,'column',a.at(0,0,2.795),a.at(foot-head,0,low+2.804),2.326,.184,cap)
  member(b,'lamp',a.at(0,0,2.688),a.at(foot-head,0,low+2.692),.187,.083,0xfff8ea)
  a.box('rubber',foot-head,0,low+2.499,2.265,.495,.124,iron)
  a.sign(entryBoard(b,'Pelham Bay Park','6'),foot-head+.072,0,low+2.497,2.21,.453,1)
  a.box('paint',-4.576,0,2.589,4.164,.061,8.826,timber)
}
