// Two separate station houses under the tracks. Brighton's upper steel
// spans contain staff rooms. They do not connect the public platforms.
import type {BayContext} from './nyc-bay.ts'
import {woodBench,litterBin} from './nyc-furniture.ts'
import {postPair} from './nyc-sign-placement.ts'
import {brightonDrop as drop,brightonLanding,brightonEntries,brightonLevel,es346,
  beltRun,readerLane,streetFloors} from './outdoor-ocean-walk.ts'
import {drawBullet} from '../nyc-brand.ts'
import {type Axis,member} from './outdoor-frame.ts'
import {center,directions,across} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {concourse,concourseStair,routeHeader,hallWalk,enclosedHall,stationBooth,type Hall} from './outdoor-concourse.ts'
import {globePost,streetStair,entryBoard,gateLine} from './outdoor-vestibule.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {officeCap,brightonFoils,headHouse} from './outdoor-brighton-detail.ts'
import {brightonYard} from './outdoor-brighton-yard.ts'
import {plate,towardExit,controlEntry} from './union-signs.ts'

const green=0x365953,red=0x94483a,trim=0x57716b,stone=0xafa395,dark=0x1b201e
const east:Hall={start:52.091,end:94.537,left:-11.224,right:11.224,door:[[1,88.113,3.064],[-1,90.717,7.705]],
  color:green,pane:0xabbbbb,base:0x839388}
const west:Hall={...east,start:-60.987,end:-38.361,door:[[-1,-53.144,2.911],[1,-54.492,2.777]]}

export function brightonAccess(ctx:BayContext){
  const {b,deck}=ctx
  const x=center(deck.left,deck.right)
  brightonFoils(ctx)
  const title=routeHeader(ctx,'Manhattan','Coney Island',deck.uptown?'BQ':'Q')
  for(const [offset,s] of [[81.517,1],[58.773,-1],[-44.277,1]]){
    const street=offset>0?'Brighton 7 St':'Brighton 5 & 6 Sts'
    concourseStair(ctx,drop,offset,s,x,2.276,towardExit(b,street),title,green)
  }
}

function inherited(a:Axis){
  return plate(a.b,'outdoor-brighton-serif',1276,296,(p,w,h)=>{
    p.fillStyle='#46534c';p.fillRect(0,0,w,h)
    p.strokeStyle='#9e967e';p.lineWidth=13;p.strokeRect(7,7,w-14,h-14)
    p.font='bold 129px Georgia,"Times New Roman",serif'
    p.textBaseline='middle';p.fillStyle='#e0d3bd'
    p.fillText('BRIGHTON',53,92,617);p.fillText('BEACH',53,217,515)
    drawBullet(p,'B',836,148,105)
    drawBullet(p,'Q',1081,148,105)
  })
}

// Roof battens, frieze and the decorative scrolls below the sign.
function awning(a:Axis,run:number,ground:number,old=false){
  const {box,at,sign,b}=a
  const from=1.267,end=run+.216,width=old?1.261:1.378
  const y=(d:number)=>2.632+ground*(d-from)/(end-from)
  for(const k of directions){
    const x=k*width
    member(b,'column',at(from,x,y(from)),at(end,x,y(end)),.136,.197,green)
    for(let j=0;j<=4;j++){
      const d=from+(end-from)*j/4
      box('column',d,x,y(d)-1.327,.136,2.796,.139,green)
      box('paint',d,x,y(d)-2.488,.199,.516,.205,trim)
      b.rod('column',at(d,x,y(d)-.623),at(d,x-k*.438,y(d)+.115),.045,green)
    }
    for(let j=0;j<6;j++){
      const t=(j+.5)/6,p=.482*(1-t),x=k*(width+.071)*t
      member(b,'paint',at(from,x,y(from)+p),at(end,x,y(end)+p),.246,.126,old?green:red)
    }
    for(let n=0;n<=21;n++){
      const d=from+(end-from)*n/21
      member(b,'column',at(d,0,y(d)+.491),at(d,x+k*.064,y(d)+.041),.048,.064,old?green:red)
    }
    const crown=at(end,x,y(end)+.12)
    b.rod('column',crown,at(end,x,y(end)+.952),.029,green)
    for(let j=0;j<15;j++){
      const pt=(n:number)=>at(end+.208,x-k*.15+k*.093*Math.cos(n*.39),y(end)+.243+.111*Math.sin(n*.39))
      b.rod('paint',pt(j),pt(j+1),.022,trim)
    }
  }
  for(let i=0;i<5;i++){
    const d=from+(end-from)*(i+.5)/5
    box('lamp',d,0,y(d)+.112,.977,.04,.121,0xffeed2)
  }
  // Cap the gap between the pitched roof and the flat landing.
  b.ribbon('paint',green,2,(t,k)=>{
    const h=k?y(from)+.494*(1-Math.abs(t*2-1)):2.319
    return [at(from+.011,(2*t-1)*width,h),t,k]
  })
  const high=y(end)
  box('column',end,0,high+.089,width*2+.18,.284,.473,green)
  for(let j=-6;j<=6;j++)box('steel',end+.256,j*.197,high+.119,.052,.051,.026,trim)
  box('paint',end,0,high+.714,2.521,.604,.14,old?green:dark)
  sign(old?inherited(a):entryBoard(b,'Brighton Beach','BQ'),end+.083,0,high+.714,2.496,old?.56:.493,1)
  for(const k of directions)b.rod('column',at(end,k*1.113,high+.138),at(end,k*1.113,high+.596),.038,green)
}

function stairs(ctx:BayContext){
  const {b,north,labels}=ctx,{along,h,origin,x}=concourse(ctx,drop)
  const low=brightonLevel,ground=low-h
  // Seven curb stairways. Only the south pair share the same balcony at
  // Brighton 7 St. The eighth 2024 entrance record is the one-way motor.
  for(const {u,v,lo,hi} of brightonEntries){
    const a=along(u,v)
    a.box('cement',0,0,-.136,Math.abs(v)>13.5?4.96:3.594,.286,2.816,stone)
    for(const k of directions){
      a.box('column',0,k*1.145,ground*.5,.242,-ground,.286,green)
      a.box('cement',0,k*1.145,ground+.262,.446,.541,.543,stone)
    }
    const edge=-Math.sign(v)*1.156
    if(hi!==u){
      for(const y of [.091,1.106,2.332])a.box('column',0,edge,y,.079,.091,2.698,green)
      for(let j=-9;j<=9;j++)a.box('column',j*.134,edge,.592,.038,1.036,.033,trim)
      a.box('paint',0,0,2.517,3.181,.177,2.684,green)
      a.box('lamp',0,.076,2.392,1.481,.072,.178,0xffefd2)
    }
    for(const foot of hi===u?[lo]:[lo,hi]){
      const q=along(u,v,Math.sign(foot-u)),run=Math.abs(foot-u)
      streetStair(q,brightonLanding,run,0,2.177,0,ground,green)
      awning(q,run,ground)
    }
  }
  const bay=accessBay(b,origin,x(es346.v),low,h,north,labels,green,false,false,true,true)
  const run=beltRun(ctx.f),{foot}=es346
  bay.escalator(foot-run*.5,-1,'ES346',-ground,0,1.719)
  const q=along(foot-run-1.31,es346.v)
  // Keep the west end open to the neighbouring outside landing and
  // the north doors of the waiting room. The comb is one-way only.
  q.box('cement',-3.33,.232,-.181,4.952,.357,9.914,stone)
  q.box('paint',-3.623,1.879,1.21,.178,2.472,9.123,green)
  q.box('paint',-.511,-1.879,1.21,.178,2.472,3.003,green)
  headHouse(q)
  for(const k of directions){
    q.box('cement',run+.276,k*1.07,ground+1.301,.441,2.69,2.581,0x896d5a)
    member(b,'paint',q.at(1.3,k*1.076,.745),q.at(run+1.31,k*1.076,ground+.745),.259,2.511,trim)
  }
  awning(q,run+1.31,ground,true)
  q.box('paint',run+1.101,0,ground+2.275,1.72,.406,.149,dark)
  q.sign(wayfinding(b,'To mezzanine','','ES346'),run+1.185,0,ground+2.275,1.678,.372,1)
  globePost(q,run+1.469,-1.434,ground,green)
}

// One long room over the centre tracks, with windows on both elevations.
// The smaller building stands above the northeast end of the station.
function offices(ctx:BayContext){
  const {b,north}=ctx,{at,mid}=concourse(ctx,drop)
  for(const [u,v,w,length] of [[34.258,0,21.086,11.114],[98.159,-.531,15.123,9.516]]){
    const d=at(u),x=mid+north*v
    const y=6.327
    b.box('cement',d,x,y-.306,w,.616,length,0x857d70)
    b.box('paint',d,x,y+1.664,w-.364,3.346,length-.383,0x789188)
    b.box('paint',d,x,y+3.344,w+.628,.149,length+.679,0x6e7a70)
    officeCap(ctx,d,x,w,length,y,u>50)
    for(const s of directions){
      const edge=d+s*length*.5
      across(b,edge,x-w/2,x+w/2,y-.633,.354,.484,green)
      for(const k of directions){
        const post=mid+k*6.141
        if(u<50)b.box('column',edge,post,y-.957,.273,1.269,.377,green)
        else b.box('column',edge,post,y*.5,.362,y,.311,green)
      }
      b.box('column',edge,x,y+3.383,w+.647,.252,.174,trim)
      for(let j=0,n=Math.floor(w/2.261);j<n;j++){
        const p=x+w*((j+.5)/n-.5)
        b.box('paint',edge-s*.123,p,y+1.722,1.795,1.548,.167,dark)
        b.box('glass',edge,p,y+1.722,1.714,1.416,.142,0x9bb5bc)
        for(const k of directions)b.box('paint',edge+s*.076,p+k*.286,y+1.722,.062,1.458,.043,trim)
      }
      const pos=x+s*(w/2-.174)
      b.sweep(exteriorSkin(b,'siding'),d-length/2,d+length/2,[[pos,y],[pos,y+3.317]],0x88a092,1.36)
    }
  }
}

export function brightonHouse(ctx:BayContext){
  const {b}=ctx
  const {rect,along,at,x,h}=concourse(ctx,drop)
  for(const room of [east,west])enclosedHall(ctx,drop,room)
  const halls=[rect(52.563,82.688,-10.77,10.77),rect(-51.745,-39.164,-10.77,10.77)]
  const furniture=[rect(80.068,83.447,-9.961,-7.494),rect(-52.86,-50.039,7.466,10.041)]
  for(const k of directions){
    const s=-ctx.north*k
    for(const u of [61.152,68.176,73.607]){
      const v=k*10.588
      woodBench(b,at(u),x(v),h,s)
      furniture.push(rect(u-1.723,u+1.723,v-.398,v+.398))
    }
    const bin=x(k*10.527)
    litterBin(b,at(70.621),bin,h)
    furniture.push(rect(70.329,70.934,k*10.527-.276,k*10.527+.276))
    for(const t of [57.416,68.198,79.012]){
      const d=at(t),v=k*3.688
      b.box('paint',d,x(v),h+1.315,.207,2.633,.218,green)
      b.box('paint',d,x(v),h+.398,.296,.781,.324,trim)
      b.box('paint',d,x(v),h+2.413,.321,.379,.312,trim)
      postPair(b,ctx.deck.panels.pole,d,x(v),h+1.682,.218,.326,.34)
      furniture.push(rect(t-.173,t+.173,v-.161,v+.161))
    }
  }
  const site=concourse(ctx,drop),head=es346.foot-beltRun(ctx.f)
  streetFloors(b,site,ctx.north,ctx.f)
  halls.push(rect(84.401,94.122,-10.888,10.888),rect(-60.493,-53.431,-10.828,10.828),
    rect(-54.257,-52.912,-10.845,-6.262),
    rect(82.585,84.519,-3.707,-3.121),rect(-53.598,-51.603,-3.707,-3.121),
    rect(87.493,93.448,-14.963,-10.562),rect(92.941,head,-13.857,-12.961))
  for(const {u,v} of brightonEntries){
    halls.push(rect(u-.961,u+.961,Math.min(Math.sign(v)*10.57,v-.716),Math.max(Math.sign(v)*10.57,v+.716)))
  }
  hallWalk(ctx,drop,halls,furniture)
  for(const [u,s,name] of [[83.516,1,'Brighton 7 St'],[-52.534,-1,'Brighton 5 & 6 Sts']] as const){
    const a=along(u,0,s)
    const exit=towardExit(b,name)
    gateLine(a,0,-s*.568,6.829,s>0?6:4,controlEntry(b,'BQ'),exit)
    readerLane(a,s*3.414,'BQ',exit)
    stationBooth(a,-1.309,8.776,green)
    for(const k of directions){
      const start=s>0?4.07:5.723,end=11.177
      const n=Math.ceil((end-start)/.137)
      for(let j=0;j<=n;j++)a.box('column',0,k*(start+j*(end-start)/n),1.128,.036,2.271,.04,green)
      for(const y of [.117,1.05,2.272])a.box('column',0,k*(start+end)/2,y,end-start,.076,.093,green)
    }
    if(s<0)for(const k of directions){
      const x=k*4.892
      a.box('column',0,x,2.294,1.666,.211,1.583,green)
      b.rod('steel',a.at(0,x,.019),a.at(0,x,2.224),.067,stone)
      for(let j=0;j<=9;j++){
        const t=j*Math.PI/9,l=.71*Math.cos(t),v=x+k*.708*Math.sin(t)
        b.rod('column',a.at(l,v,.042),a.at(l,v,2.193),.024,trim)
      }
      for(let j=0;j<12;j++)for(let i=0;i<3;i++){
        const t=i*Math.PI*2/3
        b.rod('steel',a.at(0,x,.112+j*.177),a.at(.622*Math.cos(t),x+.622*Math.sin(t),.112+j*.177),.022,stone)
      }
    }
  }
  stairs(ctx)
  offices(ctx)
  brightonYard(ctx)
}
