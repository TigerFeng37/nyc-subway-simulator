// Ocean Parkway. The two station houses are independent paid crossings,
// both underneath the running tracks. Coordinates increase east toward
// Brighton Beach, even for a Coney Island-bound Q.
import type {BayContext,Rect} from './nyc-bay.ts'
import {center,directions,spans,across} from './outdoor-members.ts'
import {type Axis} from './outdoor-frame.ts'
import {concourse,concourseStair,hallWalk,routeHeader,stationBooth} from './outdoor-concourse.ts'
import {oceanViaduct} from './outdoor-ocean-viaduct.ts'
import {oceanEntrances} from './outdoor-ocean-entrances.ts'
import {gateLine} from './outdoor-vestibule.ts'
import {drop,entries,streetFloors,readerLane} from './outdoor-ocean-walk.ts'
import {plate,towardExit,controlEntry} from './union-signs.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {flushPanel} from './nyc-sign-placement.ts'

const ink=0x272f30,green=0x2c5550,wash=0xc6c5af,trim=0x48645d
const ivory=0xd5ccb7,stone=0xa5a193,concrete=0xb0aca0
const rooms=[
  {sign:1,flight:47.346,start:40.105,gate:58.894,end:75.642,title:'Brighton Beach Av & Ocean Pkwy'},
  {sign:-1,flight:-62.252,start:-55.037,gate:-75.377,end:-91.338,title:'W Brighton Av & W 1 St'}
]
type Room=typeof rooms[number]

function openEnd(ctx:BayContext,x:number){
  const {b,f,deck,north}=ctx
  for(const u of [-88.52,62.198,77.83,89.802]){
    const d=deck.d+north*u
    b.box('cement',d,x,f+.174,.511,.344,.583,concrete)
    b.pole('steel',d,x,f+2.177,.067,3.989,ink)
    b.pole('column',d,x,f+.617,.104,.593,green)
    for(const h of [.357,.897,3.574,4.146])b.pole('paint',d,x,f+h,.132,.089,ink)
    for(const s of directions){
      const v=x+s*.612
      b.box('column',d,v,f+4.021,1.243,.113,.137,ink)
      b.rod('steel',b.coord(d,x,f+3.57),b.coord(d,v,f+4.022),.041,ink)
      b.box('steel',d,v,f+3.929,.873,.106,.478,0x566466)
      for(const q of [-1,0,1])b.box('lamp',d+q*.132,v,f+3.867,.774,.036,.089,0xf1f2da)
    }
    ctx.blocks.push({a:d-.29,z:d+.29,l:x-.251,r:x+.251})
  }
  const d=deck.d+north*83.813
  for(const k of directions){
    b.pole('steel',d,x+k*1.19,f+1.117,.047,2.265,ink)
    b.pole('steel',d,x+k*1.19,f+.072,.109,.158,trim)
  }
  b.box('rubber',d,x,f+1.876,2.466,.527,.081,ink)
  for(const k of directions)flushPanel(b,deck.panels.name,d,x,f+1.876,2.404,.478,k*.048)
  ctx.blocks.push({a:d-.102,z:d+.102,l:x-1.237,r:x+1.237})
}

export function oceanAccess(ctx:BayContext){
  const {b,f,deck}=ctx,x=center(deck.left,deck.right)
  for(const {flight,sign,title} of rooms){
    concourseStair(ctx,drop,flight,-sign,x,2.156,towardExit(b,title),
      routeHeader(ctx,'Manhattan','Coney Island','Q'),green)
    const o=ctx.openings.at(-1)!,n=4,len=(o.z-o.a)/n
    // Closed, paneled concrete balustrades over the steel stringers.
    // The original top rail remains exposed on the stair side.
    for(const k of directions){
      const v=x+k*1.027
      b.box('cement',center(o.a,o.z),v,f+.478,.122,.962,n*len,stone)
      for(const y of [.113,.917])b.box('cement',center(o.a,o.z),v,f+y,.182,.117,n*len,ivory)
      for(let j=0;j<=n;j++){
        const d=o.a+len*j
        b.box('cement',d,v,f+.506,.223,1.001,.207,concrete)
        b.box('cement',d,v,f+1.013,.251,.078,.252,ivory)
        if(j<n)b.box('cement',d+len/2,v+k*.064,f+.522,.012,.541,len-.407,wash)
      }
    }
    const foot=o.ascent!>0?o.a:o.z
    b.box('cement',foot,x,f+.478,2.109,.962,.122,concrete)
    b.box('cement',foot,x,f+.922,2.183,.097,.194,ivory)
    b.box('rubber',foot-.077*o.ascent!,x,f+.571,1.678,.343,.039,ink)
    flushPanel(b,deck.panels.name,foot,x,f+.571,1.64,.318,-.101*o.ascent!)
  }
  openEnd(ctx,x)
}

// Each bay has a recessed lower panel, a projecting sill, one six-light
// casement and a transom. Use the same sash on the inboard service rooms.
function windows(a:Axis,length:number,doors:number[]=[]){
  const {box}=a
  const cuts=[0,...doors.flatMap(p=>[p-1.427,p+1.427]),length]
  for(let q=0;q<cuts.length;q+=2){
    const lo=cuts[q],w=cuts[q+1]-lo,mid=lo+w/2,n=Math.max(1,Math.round(w/1.671)),pitch=w/n
    if(w<.05)continue
    box('paint',mid,0,.374,.115,1.029,w,0x819184)
    box('glass',mid,0,1.623,.064,1.427,w,0x92aeb3)
    box('column',mid,0,2.594,.154,.552,w,trim)
    for(const h of [.111,.881,2.335])box('paint',mid,0,h,.203,.109,w,green)
    box('paint',mid,0,1.672,.088,.047,w,trim)
    for(let j=0;j<n;j++){
      const u=lo+(j+.5)*pitch
      box('column',u-pitch/2,0,1.281,.145,2.961,.132,green)
      for(const k of directions){
        box('paint',u+k*pitch/6,0,1.638,.087,1.423,.044,trim)
        box('paint',u,k*.061,.501,.012,.487,pitch-.32,0xa0a692)
      }
    }
    box('column',lo+w,0,1.281,.145,2.961,.127,green)
  }
  for(const d of doors){
    box('column',d,0,2.579,.18,.53,2.874,green)
    box('lamp',d,0,2.293,.14,.058,2.131,0xfff4cf)
    for(const k of directions){
      box('column',d+k*1.278,0,1.151,.128,2.288,.124,green)
      box('steel',d+k*1.086,0,1.172,.097,2.236,.273,0xbdb9af)
      box('column',d+k*.942,0,1.093,.172,.057,.124,trim)
    }
  }
}

function serviceRooms(a:Axis,width:number,depth:number){
  const {box,sign,b}=a
  const key=plate(b,'outdoor-ocean-service',524,112,(p,w,h)=>{
    p.fillStyle='#171d1b';p.fillRect(0,0,w,h)
    p.fillStyle='#f7f2ea';p.textAlign='center';p.textBaseline='middle';p.font='bold 66px Arial'
    p.fillText('Employees only',w/2,h/2,w-28)
  })
  box('paint',depth/2,0,1.293,width,2.569,depth,wash)
  for(const h of [.073,.937,2.397])box('column',depth+.013,0,h,width,.099,.128,trim)
  for(const k of directions){
    const x=k*width*.324
    box('paint',depth+.072,x,1.099,1.244,2.195,.127,green)
    box('steel',depth+.152,x,1.082,1.076,2.148,.043,0xb5b1a6)
    box('glass',depth+.181,x,1.559,.852,.903,.038,0x617375)
    box('steel',depth+.222,x+k*.369,.961,.144,.049,.106,ink)
    sign(key,depth+.219,x,1.451,.781,.173,1)
    for(let i=0;i<6;i++)box('steel',depth+.192,x,.196+.054*i,.743,.024,.032,trim)
  }
  for(const x of [-1,0,1]){
    box('glass',depth+.056,x,1.624,.887,1.222,.089,0x96acac)
    if(x<1)box('column',depth+.059,x+.5,1.621,.084,1.357,.149,trim)
    box('paint',depth+.102,x,1.604,.917,.043,.046,trim)
    for(const k of directions)box('paint',depth+.108,x+k*.145,1.612,.037,1.271,.043,trim)
  }
}

function house(ctx:BayContext,room:Room,blocks:Rect[]){
  const {b,openings}=ctx,{rect,at,x,along,out,h}=concourse(ctx,drop)
  const {start,end,gate,sign:s,title}=room,half=11.388
  const doors=entries.filter(e=>s*e.u>0)
  const [from,to]=[Math.min(start,end),Math.max(start,end)]
  const {a,z,l,r}=rect(from,to,-half,half)
  b.sweep('cement',a,z,[[l,h-.321],[l,h],[r,h],[r,h-.321],[l,h-.321]],concrete,2.077)
  for(const k of directions){
    windows(along(from,k*half),to-from,doors.filter(e=>e.s===k).map(e=>e.u-from))
    windows(out(k>0?to:from,-half),2*half)
  }
  // Lower concrete soffit under the express pair. The two higher
  // outboard compartments leave the structural steel on view.
  for(const [left,right,y] of [[l,x(0)-3.992,2.785],[x(0)-3.992,x(0)+3.992,2.593],[x(0)+3.992,r,2.785]]){
    spans(a,z,left,right,openings,(p,q,v,w)=>{
      b.sweep(y>2.7?exteriorSkin(b,'board'):'cement',p,q,[[v,h+y],[w,h+y]],ivory,2.121)
    })
    for(const v of [left+.748,right-.748])spans(a,z,v-.123,v+.123,openings,(p,q,j,k)=>{
      if(k-j<.218)return
      const n=Math.max(1,Math.round((q-p)/2.652)),step=(q-p)/n
      for(let i=0;i<n;i++){
        const d=p+(i+.5)*step
        if(step<.327)continue
        b.box('steel',d,v,h+y-.134,.262,.087,step-.094,0x73766b)
        for(const t of directions)b.box('lamp',d,v+t*.051,h+y-.187,.068,.05,step-.217,0xfff6df)
      }
    })
  }
  for(let d=a+.242;d<z;d+=3.048){
    across(b,d,l,r,h-.448,.324,.318,green)
    for(const k of directions)spans(d-.144,d+.144,k>0?x(0)+3.994:l,k>0?r:x(0)-3.994,openings,
      (a,z,l,r)=>{if(z-a>.238)across(b,d,l,r,h+2.711,.185,.154,green)})
  }
  const block=(u:number,v:number,d:number,w:number)=>blocks.push(rect(u-d/2,u+d/2,v-w/2,v+w/2))
  serviceRooms(along(start,0,s),7.478,3.949)
  block(start+s*2.081,0,4.293,7.526)
  for(const k of directions){
    const u=start+s*9.388,v=k*3.452
    const d=at(u)
    b.box('cement',d,x(v),h+1.272,.305,2.543,.305,ivory)
    b.box('cement',d,x(v),h+1.272,.271,2.543,.271,ivory,Math.PI/4)
    for(const [y,w,t] of [[.204,.397,.406],[2.271,.406,.16],[2.392,.537,.095],[2.506,.671,.141]])
      b.box('cement',d,x(v),h+y,w,t,w,concrete)
    block(u,v,.413,.413)
  }
  const aisle=along(gate,0,s)
  if(s>0){
    stationBooth(aisle,3.107,5.221,green)
    block(gate+3.107,-5.221,2.49,2.493)
  }else{
    for(const d of [-68.16,-61.214]){
      serviceRooms(out(d,11.372,-1),6.393,2.841)
      block(d,9.863,6.452,3.126)
    }
  }
  control(aisle,s,title)
  // Admit riders only at the reader lane. The remaining width of the
  // bank, rotors, staff doors and the station agent's booth stay solid.
  const lane=s>0?-2.947:-2.369
  const area=(a:number,z:number,x:number,y:number)=>rect(Math.min(a,z),Math.max(a,z),x,y)
  return [
    area(start+s*.414,gate-s*.942,-10.997,10.997),
    area(gate+s*.942,end-s*.386,-10.997,10.997),
    area(gate-1.041,gate+1.041,lane-.302,lane+.302),
    ...doors.map(({s,u})=>area(u-.949,u+.949,Math.min(10.678*s,15.124*s),Math.max(10.678*s,15.124*s)))
  ]
}

function control(a:Axis,s:number,title:string){
  const {b,at,box,sign}=a
  const west=s<0,width=west?3.431:6.894
  const exit=towardExit(b,title)
  if(!west)gateLine(a,0,-.579,5.695,5,controlEntry(b,'Q'),exit)
  // The open fare lane sits beside the east tripod bank and next to
  // the two full-height gates on the west. Readers face both directions.
  const pass=west?-2.369:2.947
  readerLane(a,pass,'Q',exit)
  for(const k of directions){
    const stop=west&&k<0?2.94:width/2
    const x=k*(11.362+stop)/2,w=11.362-stop
    for(const y of [.128,1.081,2.324])box('column',0,x,y,w,.071,.074,green)
    const n=Math.ceil(w/.14)
    for(let j=0;j<=n;j++)box('column',0,x-w/2+w*j/n,1.196,.035,2.363,.035,green)
    if(!west)continue
    // The unstaffed west house has two full-height rotors and a shared
    // overhead exit board, with the southern stair bay closed for plant.
    const v=k*.865
    box('steel',0,v,2.225,1.702,.225,1.583,trim)
    b.rod('steel',at(0,v,.011),at(0,v,2.147),.073,0xafaea3)
    for(let i=0;i<11;i++)for(let j=0;j<3;j++){
      const t=j*2*Math.PI/3
      b.rod('steel',at(0,v,.182+i*.161),at(.717*Math.cos(t),v+.717*Math.sin(t),.182+i*.161),.026,stone)
    }
    for(let j=0;j<12;j++){
      const t=(j/11-.5)*Math.PI
      const x=v+k*.768*Math.cos(t),u=.768*Math.sin(t)
      b.rod('column',at(u,x,.039),at(u,x,2.136),.021,0x74867e)
    }
  }
  if(west)sign(exit,-.817,0,2.307,2.182,.399,-1)
}

// The two centre tracks through Ocean Parkway are outside regular
// passenger service. A low striped guard follows the gap between them,
// continuing under the metal-clad plant above the west side of the bridge.
function substation({b,plan:{a,z}}:BayContext,{at,mid}:ReturnType<typeof concourse>){
  const guard=plate(b,'outdoor-ocean-stripes',512,144,(p,w,h)=>{
    p.fillStyle='#e7dfcc';p.fillRect(0,0,w,h);p.fillStyle='#c33d2c'
    for(let i=-1;i<3;i++){
      const x=i*256
      p.beginPath();p.moveTo(x-103,0);p.lineTo(x+25,0);p.lineTo(x+126,h);p.lineTo(x-2,h);p.fill()
    }
  })
  const n=103
  b.sweep('column',a+.501,z-.501,[[mid-.096,-.297],[mid-.096,.389],[mid+.096,.389],[mid+.096,-.297]],green)
  for(let j=0;j<n;j++){
    const d=a+.501+(z-a-1.002)*(j+.5)/n,w=(z-a-1.002)/n
    b.box('column',d,mid,.539,.246,.443,w,trim)
    for(const s of directions)b.face(guard,d,mid+s*.126,.545,w-.013,.384,s*Math.PI/2)
  }
  const center=at(-47.035),level=5.917,length=11.684
  // Stay above both the train envelope and the pitched canopy ridges.
  for(const k of [-1,0,1]){
    const d=center+k*5.211
    b.box('column',d,mid,2.823,.263,5.321,.301,ink)
    across(b,d,mid-6.346,mid+6.346,level-.398,.364,.491,green)
    for(const s of directions){
      b.rod('column',b.coord(d,mid,4.514),b.coord(d,mid+s*3.528,level-.365),.121,green,.139)
      b.box('column',d,mid+s*4.388,level-.762,.252,.776,.225,green)
    }
  }
  b.box('cement',center,mid,level-.106,12.915,.228,length+.367,0x847d6e)
  b.box('column',center,mid,level+1.496,12.342,3.015,length,0x8b928a)
  b.box('paint',center,mid,level+3.149,12.967,.347,length+.512,trim)
  for(const s of directions){
    const d=center+s*(length/2+.072)
    const v=mid+s*6.217
    b.sweep(exteriorSkin(b,'siding'),center-length*.5,center+length*.5,
      [[v,level],[v,level+3.11]],0xb2b3a9,1.583)
    b.box('column',d,mid,level+2.863,12.624,.117,.174,green)
    for(let j=-7;j<=7;j++){
      const x=mid+j*.812
      b.box('column',d,x,level+1.519,.055,3.051,.148,0x788377)
      if(j%4!==0)continue
      b.box('column',d+s*.091,x,level+1.778,1.783,1.413,.179,ink)
      for(let n=0;n<10;n++)b.box('paint',d+s*.187,x,level+1.219+.124*n,1.671,.067,.071,trim)
    }
    b.box('steel',center,mid+s*3.313,level+3.693,2.514,.767,3.051,0x979d92)
    b.box('rubber',center,mid+s*3.313,level+4.088,2.131,.074,2.591,ink)
    for(let j=-6;j<=6;j++)b.box('steel',center+j*.195,mid+s*3.313,level+4.128,2.13,.063,.045,trim)
  }
}

export function oceanHouse(ctx:BayContext){
  const blocks:Rect[]=[]
  hallWalk(ctx,drop,rooms.flatMap(r=>house(ctx,r,blocks)),blocks)
  const site=concourse(ctx,drop)
  streetFloors(ctx.b,site,ctx.north,ctx.f)
  substation(ctx,site)
  oceanViaduct(ctx,site)
  oceanEntrances(site)
}
