// The transfer passes through a *second* landing above fare control.
// This is an outside steel footbridge. Keep the irregular outline so
// the view through the rail connects to the street and the open cut.
import type {Batch} from './geometry.ts'
import {PI} from './geometry.ts'
import {type Layout,local,mapped,position} from './hub-plan.ts'
import {at,box,line,room,run,skin,strip,type XY} from './hub-room.ts'
import {corridor} from './hub-corridor.ts'
import {cuts} from './paid-wells.ts'
import {wayfinding} from './union-stairs.ts'
import {entranceFace,gateArrow,plate,transferFace} from './union-signs.ts'
import {panel} from './mixed-station.ts'
import {across,girder,knee,spans} from './outdoor-members.ts'
import {member} from './outdoor-frame.ts'
import {gardenRail} from './utrecht-finish.ts'
import {fullHeight,sash,topOpening} from './utrecht-house.ts'
import {bridge,cream,cross,dEdge,dEnd,dStart,green,join0,join1,landing,
  stairX,street,topShaft,upperRoof} from './utrecht-plan.ts'

const y=upperRoof,iron=0x42574d,cap=0x496959,nickel=0xadb2ac
const landingEnd=99.6,opening0=-8.205,opening1=-2.79
const n=(d:number,x:number)=>at(landing,d,x),d=(s:number,x:number)=>at(cross,s,x)
const onD=(b:Batch)=>wayfinding(b,'62 St','D')
const onN=(b:Batch)=>gateArrow(b,'New Utrecht Av & 62 St',0,true,'N')

// Exposed side of a covered walkway. Riveted base plates, a deep
// stringer and pairs of knees at each column carry the roof frame.
function rail(state:Layout,b:Batch,a:XY,z:XY,seed:number){
  line(state,b,a,z,bridge,len=>{
    const count=Math.ceil(len/3.57)
    gardenRail(b,0,len,0,seed)
    girder(b,0,len,0,-.254,.254,.399,iron)
    girder(b,0,len,0,y-.063,.275,.25,green)
    b.box('column',len/2,0,y+.076,.433,.146,len+.143,cap)
    for(let i=0;i<=count;i++){
      const u=len*i/count
      b.box('column',u,0,y/2,.182,y,.134,green)
      b.box('column',u,0,.224,.251,.422,.224,green)
      b.box('steel',u,0,.041,.308,.084,.308,iron)
      b.box('column',u,0,y-.176,.251,.283,.213,green)
      for(const k of [-1,1]){
        if(i+k>=0&&i+k<=count){
          member(b,'column',b.coord(u,0,y-.732),b.coord(u+k*Math.min(.807,len*.47),0,y-.102),.116,.106,green)
        }
        for(const h of [.126,.302,y-.23])b.rivet(u+k*.061,.127,h,nickel,0,.015)
      }
    }
  })
}

// Hang a storefront-width terminal above the western half of the
// station house. The elevator stops here on its way to the cutting.
function terminal(state:Layout,b:Batch){
  const q=box(landing,81.73,landingEnd,-11.15,-1.487)
  const {a,z,l,r}=q
  const holes=[topOpening(state),topShaft]
  room(state,b,q,y,holes)
  state.blocks.push(topShaft)
  const pts=[n(z,opening0),n(z,l),n(a,l),n(a,r),n(z,r),n(z,opening1)]
  for(let i=1;i<pts.length;i++)rail(state,b,pts[i-1],pts[i],i)
  run(state,b,landing,()=>{
    spans(a,z,l,r,holes,(a,z,l,r)=>{
      b.box('cement',(a+z)/2,(l+r)/2,-.105,r-l,.204,z-a,0xa1a099)
    })
    b.box('column',(a+z)/2,(l+r)/2,y+.049,r-l,.094,z-a,cap)
    for(let h=a+.43;h<z;h+=3.333)across(b,h,l,r,y-.067,.167,.132,green)
    for(const x of [-7.621,-2.374])strip(b,a+.448,z-.572,x,y-.167)
    panel(b,93.546,stairX,y,3.026,onD(b),wayfinding(b,'New Utrecht Av','N','',true))
    panel(b,97.893,-6.319,y,3.681,onD(b),onN(b))
  })
}

function skew(state:Layout,b:Batch){
  const pts=[d(join0,dEdge),d(join1,dEdge),n(landingEnd,opening1),n(landingEnd,opening0)]
  corridor(state,b,pts,bridge,y)
  rail(state,b,pts[0],pts[3],3)
  rail(state,b,pts[1],pts[2],1)
  const lerp=(a:XY,z:XY,t:number):XY=>[a[0]+(z[0]-a[0])*t,a[1]+(z[1]-a[1])*t]
  for(let j=0;j<=4;j++){
    const a=lerp(pts[0],pts[3],j/4),z=lerp(pts[1],pts[2],j/4)
    line(state,b,a,z,bridge,len=>{
      girder(b,0,len,0,-.206,.198,.349,iron)
      girder(b,0,len,0,y-.078,.162,.146,green)
    })
  }
  line(state,b,lerp(pts[0],pts[1],.5),lerp(pts[3],pts[2],.5),bridge,len=>{
    for(const x of [-.943,.943])strip(b,.45,len-.49,x,y-.178,true)
    panel(b,len/2,0,y,3.312,onN(b),onD(b))
  })
}

function cutouts(state:Layout,north:boolean){
  return cuts(state,bridge,(l,f)=>l.id==='B16'&&
    (local(cross,position(l.axis,(f.o.a+f.o.z)/2,0)).d>0)===north).above
}

// The south mezzanine is a U around the middle track. Walking strips
// overlap at the ends of the arms, but the floor is a single polygon.
function transfer(state:Layout,b:Batch){
  const above=cutouts(state,false)
  const a=dStart,z=dEnd,w=dEdge,bend=-86.88,gap=2.01
  const outline=[d(a,-w),d(a,w),d(z,w),d(z,gap),d(bend,gap),d(bend,-gap),d(z,-gap),d(z,-w)]
  skin(state,b,outline,bridge)
  skin(state,b,outline,bridge+y,above,true)
  state.rooms.push(box(cross,a,bend+.519,-w,w))
  const steel=above.map(q=>mapped(q.axis,q,cross))
  rail(state,b,outline[0],outline[1],4)
  rail(state,b,outline[1],d(join0,w),0)
  rail(state,b,d(join1,w),outline[2],2)
  for(let i=2;i<outline.length;i++)rail(state,b,outline[i],outline[(i+1)%outline.length],i)
  run(state,b,cross,()=>{
    b.box('cement',(a+bend)/2,0,-.092,w*2,.179,bend-a,0x908e80)
    for(const k of [-1,1]){
      const x=(w+gap)/2*k
      state.rooms.push(box(cross,a,z,k*w,k*gap))
      b.box('cement',(bend+z)/2,x,-.092,w-gap,.179,z-bend,0x908e80)
      for(const u of [2.698,6.965,8.237])girder(b,a,z,u*k,-.221,.204,.298,iron)
      strip(b,a+.712,z-.401,7.408*k,y-.185)
      for(const u of [-90.673,-81.56,-68.055])across(b,u,k<0?-w:0,k<0?0:w,-.411,.228,.209,iron)
      const arrow=wayfinding(b,k>0?'Manhattan & The Bronx':'Coney Island','D')
      panel(b,-80.624,k*7.048,y,2.948,arrow,onN(b))
      // Point across the short arm to each bank of stairs and lifts.
      const turn=plate(b,'utrecht-turn-'+k,1344,218,
        transferFace(k>0?'Manhattan & The Bronx':'Coney Island','D',1,false,true))
      line(state,b,d(-89.9,k*5.946),d(-89.9,k*4.102),bridge,()=>{
        panel(b,.613,0,y,3.245,k===1?turn:onN(b),k===1?onN(b):turn)
      })
    }
    spans(a,z,-w,w,[...steel,{a:bend,z,l:-gap,r:gap}],(a,z,l,r)=>{
      b.box('column',(a+z)/2,(l+r)/2,y+.052,r-l,.095,z-a,cap)
    })
    for(let s=a+.413;s<z;s+=3.175){
      spans(s-.09,s+.09,-w,w,[...steel,{a:bend,z,l:-gap,r:gap}],(a,z,l,r)=>{
        if(z-a>.175)across(b,s,l,r,y-.065,.162,.13,green)
      })
    }
  })
  line(state,b,d(-91.421,-w),d(-91.421,w),bridge,len=>strip(b,.583,len-.579,0,y-.175,true))
}

// Three public stairs descend near 14 Av at the 60 St end.
// The wood treads and green stringers are visible from above.
// These end at the unpaid side of the full-height turnstiles.
function streetStair(state:Layout,b:Batch,top:XY,foot:XY){
  line(state,b,top,foot,bridge,len=>{
    const h=bridge-street,n=23,pitch=len/n
    for(let i=0;i<n;i++){
      const u=(i+.5)*pitch
      b.box('sleeper',u,0,-(i+.5)*h/n,1.933,h/n,pitch+.012,i%2?0x896040:0x765a44)
      b.box('steel',u+pitch*.447,0,-i*h/n+.012,1.926,.027,.039,nickel)
    }
    b.box('cement',len+.745,0,-h-.086,2.28,.173,1.5,0xb4ae9f)
    for(const k of [-1,1]){
      const x=k*.975
      member(b,'column',b.coord(0,x,-.046),b.coord(len,x,-h-.046),.148,.277,green)
      member(b,'column',b.coord(0,x,1.074),b.coord(len,x,1.074-h),.105,.092,green)
      member(b,'steel',b.coord(0,x-k*.078,.883),b.coord(len,x-k*.078,.883-h),.046,.046,nickel)
      for(let i=0;i<=n;i++){
        const u=i*pitch
        b.box('column',u,x,.5-i*h/n,i%5?.037:.097,1.078,.049,green)
      }
      b.box('column',len+.262,x,-h+1.316,.141,2.632,.129,green)
      b.pole('paint',len+.262,x,-h+2.706,.152,.245,0x3a9c53)
    }
    const sign=plate(b,'utrecht-60-entrance',942,218,entranceFace('62 St','D'))
    b.box('rubber',len+.262,0,2.405-h,2.033,.445,.153,0x181919)
    b.face(sign,len+.347,0,2.405-h,1.983,.427,PI)
  })
}

function northControl(state:Layout,b:Batch){
  const a=70.15,z=94.14,w=9.95,gate=86.408
  const lobbies=[
    {k:-1,exit:87.865,turn:d(80.127,-12.756),foot:d(73.05,-16.143)},
    {k:1,exit:88.176,turn:d(88.239,13.165),foot:d(98.11,17.367)}
  ]
  const q=box(cross,a,z,-w,w),above=cutouts(state,true)
  room(state,b,q,y,[],above)
  state.blocks.push(box(cross,gate-.697,z,-w,w))
  const wall=(len:number)=>{
    b.box('column',len/2,0,.539,.219,1.078,len,green)
    b.box('column',len/2,0,y-.237,.221,.481,len,green)
    for(const h of [.17,.887,y-.259])b.box('column',len/2,0,h,.279,.065,len,cream)
    sash(b,0,len,0,1.078,y-1.559)
    for(let u=.19;u<len;u+=3.32)b.box('column',u,0,y/2,.286,y,.199,green)
  }
  line(state,b,d(a,-w),d(a,w),bridge,wall)
  line(state,b,d(z,-7.511),d(z,w),bridge,wall)
  run(state,b,cross,()=>{
    b.box('cement',(a+z)/2,0,-.134,w*2,.254,z-a,0x949184)
    for(const {k,exit} of lobbies){
      line(state,b,d(a,w*k),d(exit-1.116,w*k),bridge,wall)
      line(state,b,d(exit+1.116,w*k),d(z,w*k),bridge,wall)
      strip(b,a+.268,z-.356,6.698*k,y-.12)
      girder(b,a,z,k*6.212,-.327,.284,.398,iron)
      const way=wayfinding(b,k>0?'Manhattan & The Bronx':'Coney Island','D')
      panel(b,84.533,k*4.014,y,2.95,gateArrow(b,'60 St & New Utrecht Av',0,false),way)
    }
    fullHeight(b,gate,0,3,2*w)
    strip(b,a+.25,z-.168,0,y-.122)
    spans(a,z,-w,w,above.map(q=>mapped(q.axis,q,cross)),(a,z,l,r)=>{
      b.box('column',(a+z)/2,(l+r)/2,y+.052,r-l,.096,z-a,cap)
    })
  })
  for(const {k,exit,turn,foot} of lobbies){
    const corner=d(exit,k*11.565)
    for(const [a,z] of [[d(exit,w*k),corner],[corner,turn]]){
      line(state,b,a,z,bridge,len=>{
        b.box('cement',len/2,0,-.116,2.274,.232,len,0x958980)
        for(const side of [-1,1]){
          const edge=side*1.089
          const start=a===corner&&k<0?1.125:0,end=z===corner&&k<0?len-.885:len
          b.box('column',(start+end)/2,edge,.53,.1,1.065,end-start,green)
          b.pipe('steel',start,end,edge,1.104,.039,nickel)
        }
      })
    }
    run(state,b,cross,()=>{
      b.box('cement',exit,k*11.565,-.125,2.313,.231,2.313,0x958980)
      b.box('cement',k<0?80.127:88.239,k<0?-12.756:13.165,-.125,2.335,.228,2.335,0x958980)
    })
    streetStair(state,b,turn,foot)
  }
  streetStair(state,b,d(z,-8.783),d(z+5.992,-8.911))
}

// Bridge the gap above the N approach. The cross beams are suspended
// above both mezzanines. No pier may descend between the N running rails.
function frame(state:Layout,b:Batch){
  run(state,b,cross,()=>{
    const ground=street-bridge-.299
    // On the diagonal road bridge the feet bear on the roadway slab.
    for(const [u,l,r] of [[-93.15,-8.743,8.612],[-80.23,-8.435,9.811],
      [-66.403,-8.548,9.774],[-55.73,-8.523,9.33],[-41.82,-8.507,8.643],
      [68.07,-10.485,10.485],[84.776,-10.485,10.485],[92.146,-10.485,10.485]]){
      const h=u>0||u< -61?-.338:2.662
      across(b,u,l-.67,r+.67,h,.473,.447,iron)
      for(const k of [-1,1]){
        const x=k<0?l:r
        b.box('cement',u,x,ground+.194,.939,.401,.92,0xa49b8d)
        b.box('column',u,x,(h+ground)/2,.394,h-ground,.41,iron)
        b.box('steel',u,x,ground+.405,.713,.094,.712,iron)
        b.box('column',u,x,h-.396,.568,.561,.612,green)
        knee(b,u,x,x-k*1.82,h-.157,1.207,iron)
        // At the edge of each enclosed concourse a bracket carries
        // the elevated steel above the line of parapet posts.
        if(h<0){
          const s=k*(u<0?9.67:10.217)
          b.box('column',u,s,1.423,.298,3.667,.287,iron)
        }
      }
      if(h<0)across(b,u,-10.624,10.624,y+.103,.322,.186,iron)
    }
  })
}

export function bridges(state:Layout,b:Batch){
  terminal(state,b)
  skew(state,b)
  transfer(state,b)
  northControl(state,b)
  frame(state,b)
  return [
    {axis:cross,a:dStart+.41,z:dEnd-.436,lanes:[-6.727,6.866],spacing:12.312},
    {axis:cross,a:71.443,z:86.388,lanes:[-.761,.774],spacing:11.475},
    {axis:landing,a:82.492,z:98.858,lanes:[-7.16],spacing:11.812}
  ]
}
