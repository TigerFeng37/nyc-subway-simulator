// Gravesend Neck Road. The two active stairs are divided down the
// middle. The derelict third stair outside the railway wall is a remnant
// of the LIRR Manhattan Beach Branch and must never offer a subway route.
import {type Batch,random} from './geometry.ts'
import {type Layout,mapped,street} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {directions} from './outdoor-members.ts'
import {member} from './outdoor-frame.ts'
import {orchardGrass} from './understory.ts'
import {tree} from './streetscape.ts'
import {ground,neckRise,neck,green,navy,silver} from './sheepshead-plan.ts'

const chalk=0xb3ab97,rust=0x624635,weathered=0x736c58

export function centerRails(state:Layout,b:Batch){
  for(const flight of state.main.flights){
    if(!flight.divided||flight.axis)continue
    const {o}=flight
    const {a,z,l,r}=mapped(state.main.axis,o,ground),x=(l+r)/2
    const mid=(a+z)/2,y=flight.from/2,k=o.ascent!*state.main.axis.c
    // These two narrower rebuilt landings also have a central grip.
    // Its return does not protrude into the fare crossover.
    const levels=[[k>0?a:z,0],[mid-.58*k,y],[mid+.58*k,y],[k>0?z:a,flight.from]]
    for(let i=0;i<3;i++){
      const [u,h]=levels[i],[v,t]=levels[i+1]
      for(const lift of [.569,.936]){
        b.rod('steel',b.coord(u,x,h+lift),b.coord(v,x,t+lift),.026,silver)
      }
      const n=Math.ceil(Math.abs(v-u)/1.09)
      for(let j=i?1:0;j<=n;j++){
        const d=u+(v-u)*j/n,f=h+(t-h)*j/n
        b.pole('steel',d,x,f+.458,.026,.946,silver)
        b.pole('steel',d,x,f+.122,.046,.052,silver)
      }
    }
  }
}

// A storage room is suspended above the lower half of the west stair.
// Keep the room short of the landing and out of the track-side aisle.
export function locker(b:Batch,a=-14.389,h=neckRise){
  const z=a+4.182,d=(a+z)/2,x=-9.616,w=2.505
  b.box('base',d,x,h-.106,w,.212,z-a,0xb8b2a4)
  b.box('column',d,x,h+2.498,w+.09,.167,z-a+.232,green)
  for(const k of directions){
    const edge=x+k*(w/2-.048)
    b.sweep(exteriorSkin(b,'board'),a,z,[[edge,h],[edge,h+1.721]],0xcdc0a0,1.483)
    b.box('glass',d,edge,h+2.068,.058,.688,z-a,0x85a7ad)
    for(const y of [.21,1.713,2.429])b.box('column',d,edge,h+y,.106,.086,z-a+.04,green)
    for(let i=0;i<=4;i++)b.box('paint',a+(z-a)*i/4,edge,h+1.229,.104,2.455,.083,green)
    for(let i=1;i<=6;i++)b.box('paint',d,edge,h+1.743+i*.086,.078,.026,z-a,0x42584d)
    b.box('column',k<0?a:z,x,h+1.216,w,2.432,.109,0x9eaf95)
    for(const q of directions)b.box('column',k<0?a:z,x+q*(w/2-.06),h+1.231,.147,2.46,.171,green)
  }
  b.box('column',a-.063,x,h+1.118,1.368,2.237,.098,green)
  b.box('paint',a-.119,x,h+1.104,1.185,2.208,.053,0x457262)
  b.box('steel',a-.168,x-.371,h+1.041,.186,.049,.053,silver)
  for(let i=0;i<8;i++)b.box('column',a-.153,x,h+.227+i*.046,.851,.032,.023,navy)
}

function remnant(state:Layout,b:Batch){
  const d=neck.front+.416,x=15.752,w=2.26,top=4.208
  const rng=random(19224)
  // Weathered cheeks at the pavement, including a chipped coping course.
  const gate=neck.front-.041
  const face=exteriorSkin(b,'concrete'),wire=exteriorSkin(b,'wire')
  for(const k of directions){
    const side=x+k*(w/2+.25)
    b.box('cement',d+4.216,side,1.973,.576,4.32,9.066,weathered)
    b.box('cement',d+4.21,side,4.148,.698,.259,9.145,chalk)
    b.sweep(face,gate+.071,d+8.645,[[side+k*.301,-.281],[side+k*.301,4.054]],0x938976,1.164)
    for(const t of [0,2.419,6.27]){
      b.box('cement',d+t,side,1.954,.771,4.206,.661,chalk)
      b.box('cement',d+t,side,4.079,.899,.251,.811,weathered)
    }
    const y=x+k*(w/2-.09)
    b.pole('steel',gate,y,1.419,.059,2.841,rust)
    b.pipe('steel',gate+.167,d+8.217,y,4.518,.038,rust)
    for(const u of [d,d+2.511,d+5.055,d+7.566])b.pole('steel',u,y,4.537,.038,.938,rust)
  }
  for(let j=0;j<24;j++){
    const h=top*(j+1)/24,d0=d+j*.306+(j>=12?.953:0)
    const loss=j%5?.018:rng()*.17
    b.box('cement',d0,x-loss*.45,h/2-.011,w-loss,h,.319,j%4===0?0x766f61:0x918872)
    b.box('cement',d0-.145,x-loss*.45,h-.023,w-loss,.048,.053,j%3===0?weathered:chalk)
    if(j===11)b.box('cement',d0+.605,x,h/2,w,h,.96,weathered)
    if(b.kit.has('cityWild')&&rng()>.34)
      b.place(orchardGrass,'cityWild',d0,x+(j%2?.936:-.889),h,.336,.219+.271*rng(),.346,0x859154,rng()*6.28)
  }
  // Neither the 2010 excavation nor the racecourse spur is an active
  // railway. Only short masonry returns, trees and fragments of coping
  // remain beyond the street-facing structure.
  for(const [a,z,edge] of [[d+8.66,-7.017,18.845],[12.658,41.161,13.762],[45.186,59.776,14.152]]){
    b.sweep('bed',a,z,[[13,-.196],[edge,1.141],[edge+1.315,.819],[edge+3.196,-.171]],0x72724c,2.775)
    b.sweep(face,a,z,[[edge+.259,-.326],[edge+.259,1.313],[edge,1.313],[edge,.117]],0x807764,1.928)
    for(let u=a+.49,j=0;u<z;u+=1.267,j++){
      if(j%4)b.box('cement',u,edge+.094,1.347,.384,.146,1.236,chalk)
      if(b.kit.has('cityWild'))for(let i=0;i<3;i++)
        b.place(orchardGrass,'cityWild',u+rng(),edge-rng(),1.014,.829,.717+rng()*.61,.627,0x7c8659,rng()*6)
    }
  }
  run(state,b,street(0),()=>{
    b.sweep(wire,x-w/2,x+w/2,[[-gate,.103],[-gate,2.838]],0x625f55,1.184)
    for(const [a,z] of [[12.603,x-w/2],[x+w/2,20.349]]){
      b.sweep(face,a,z,[[-gate-.112,-.27],[-gate-.112,4.063]],0x918670,1.481)
      b.sweep('cement',a,z,[[-gate+.038,3.976],[-gate+.038,4.177],[-gate-.484,4.177]],chalk)
      b.sweep(wire,a,z,[[-gate-.198,4.078],[-gate-.198,5.223]],rust,1.258)
    }
  })
  for(const y of [.127,1.418,2.771])b.box('column',gate,x,y,w,.055,.064,rust)
  for(const k of directions)b.rod('column',b.coord(gate,x,.119),b.coord(gate,x+k*w/2,2.723),.021,rust)
  b.box('column',gate,x,1.394,.076,2.802,.063,rust)
  for(const v of [d+9.486,-5.791,2.112,9.967,18.396,26.511,42.694,68.987,77.451]){
    const p=b.coord(v,15.992+2.306*rng(),-.238)
    tree(b,p.x,p.y,p.z,5.987+rng()*4.117,rng,'mid',5.244)
  }
  // Cast return against the old abutment behind the right cheek.
  b.sweep(face,d-.297,d+9.072,[[20.28,-.247],[20.28,4.124],[19.774,4.124]],weathered,1.83)
  for(const [a,z] of [[12.984,x-w/2],[x+w/2,20.311]]){
    member(b,'steel',b.coord(gate+.199,a,5.282),b.coord(gate+.199,z,5.282),.067,.059,rust)
    b.box('cement',d+4.235,(a+z)/2,3.981,z-a,.173,8.913,weathered)
  }
}

export function neckRelics(state:Layout,b:Batch){
  run(state,b,ground,()=>{
    centerRails(state,b)
    locker(b)
    remnant(state,b)
  })
}
