// Former NYW&B high platforms, south stub and station viaduct.
// They carry no public walks. The entrance corridor crosses below.
import {SphereGeometry} from 'three'
import type {Batch} from './geometry.ts'
import {random} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {estate,ivory} from './bronx-180-plan.ts'
import {rail} from './bronx-180-tracks.ts'

const green=0x435a4d,patina=0x60796d,rust=0x704232
const pavement=rail+1.084,street=-2.26
const shrub=new SphereGeometry(.5,7,5)

function deck(b:Batch){
  const a=-139.18,z=69.86,m=(a+z)/2,w=z-a
  const wall=exteriorSkin(b,'concrete')
  b.box('cement',m,39.037,3.687,28.191,.459,w,0x908677)
  b.sweep('stone',a,z,[[25.015,3.937],[53.082,3.937]],0x817366,2.312)
  for(const x of [25.024,53.039]){
    const k=x<30?-1:1
    b.box('cement',m,x,3.804,.384,1.013,w,0xaaa08c)
    b.box('cement',m,x,4.29,.553,.19,w+.285,0xc6b79e)
    for(const h of [4.655,5.266])b.box('column',m,x,h,.058,.07,w,green)
    for(let d=a+.28;d<z;d+=2.659)b.box('column',d,x,4.823,.074,.991,.083,green)
    // Cast-concrete parapet and recessed panel returns above E 180 St.
    for(let d=a+1;d<z;d+=4.571){
      b.box('cement',d,x+k*.197,3.763,.179,1.048,.295,0xc2b49d)
      b.box('column',d,x,4.428,.177,.181,.154,green)
    }
    b.sweep(wall,a,z,[[x+k*.194,3.342],[x+k*.194,4.147]],0x9f957f,2.66)
  }
  for(const x of [25.515,34.602,42.282,52.922]){
    // Leave the skylight and both entrances clear. The street intersects
    // the viaduct on a skew, so each line of piers has its own span.
    const centre=-81.77+.319*x
    for(const d of [-135.83,-122.18,-108.53,-94.88,-81.23,-67.58,-53.93,-40.28,-26.63,-12.98,6.38,20.03,33.68,47.33,60.98]){
      if(Math.abs(d-centre)<10.51||x>50&&d<4&&d>-61)continue
      b.box('cement',d,x,.411,.983,5.73,1.078,0x9d9582)
      b.box('cement',d,x,street+.429,1.291,.926,1.42,0x898372)
      for(const sign of [-1,1])
        b.rod('cement',b.coord(d,x,2.36),b.coord(d+1.567*sign,x,3.362),.312,0x9c9381,.887)
      b.box('cement',d,x,3.212,1.362,.514,3.971,0xb1a18a)
    }
    for(const k of [-1,1]){
      const d=centre+11.162*k
      b.box('cement',d,x,.185,1.139,6.048,1.647,0x8d867a)
      b.box('cement',d,x,3.007,1.635,.897,2.455,0xa59a83)
    }
    const beam=centre
    for(const j of [-1,1])b.box('column',beam,x,3.329,.361,.059,23.491,green,0,0,j*.099)
    b.box('column',beam,x,3.018,.132,.763,23.491,green)
    b.box('column',beam,x,2.662,.368,.061,23.491,green)
  }
  // Remains of the raised four-road approach meet a closing parapet.
  b.box('cement',a,39.047,.87,28.551,6.47,1.546,0xa1957e)
  b.box('cement',a,39.047,4.607,28.635,.984,.527,0xab9e8b)
  b.box('cement',a,39.047,5.083,28.786,.148,.694,0xc5b899)
}

function roof(b:Batch,x:number,half:number,n:number){
  const tin=exteriorSkin(b,'tin'),start=-61.25,end=42.78,d=(start+end)/2,len=end-start
  const low=pavement+2.939,high=low+.735
  for(const k of [-1,1]){
    const outer=x+k*(half+.335)
    b.sweep(tin,start,end,[[outer,low],[x,high]],n?0x945341:0xa25e45,1.813)
    b.sweep('base',start,end,[[outer,low-.094],[x,high-.094]],0x8c7460)
    b.box('column',d,outer,low-.036,.162,.167,len+.145,rust)
    b.box('column',d,x+k*.752,high-.427,.139,.256,len,green)
    for(const a of [start,end]){
      b.rod('column',b.coord(a,outer,low),b.coord(a,x,high),.102,rust,.119)
      b.rod('column',b.coord(a,outer,low-.146),b.coord(a,x,low-.146),.075,green,.158)
      b.rod('column',b.coord(a,x+k*1.33,low-.118),b.coord(a,x,high-.084),.058,green,.074)
    }
  }
  b.box('column',d,x,high,.219,.119,len+.252,rust)
  for(let j=0;j<16;j++){
    const u=start+1.431+j*(len-2.862)/15
    b.box('column',u,x,pavement+1.618,.197,3.234,.275,j%4?green:patina)
    b.box('cement',u,x,pavement+.231,.587,.457,.623,0x968973)
    b.box('column',u,x,low-.129,half*2+.524,.173,.108,green)
    for(const k of [-1,1]){
      b.rod('column',b.coord(u,x,pavement+2.01),b.coord(u,x+k*1.858,low-.167),.076,green,.093)
      b.rod('column',b.coord(u,x,high-.1),b.coord(u,x+k*half,low-.08),.074,green,.082)
    }
  }
}

function islands(b:Batch){
  const a=-108.386,z=57.693,m=(a+z)/2,len=z-a
  const wire=exteriorSkin(b,'wire')
  for(const [n,[l,r]] of [[29.403,34.773],[42.061,48.013]].entries()){
    const x=(l+r)/2,w=r-l
    b.box('cement',m,x,pavement-.722,w-.857,1.293,len,0x7d7568)
    b.box('cement',m,x,pavement-.158,w,.311,len,0xad9f87)
    for(const side of [l+.166,r-.166]){
      b.box('paint',m,side,pavement+.001,.276,.012,len,0xbc984e)
      for(let j=0;j<25;j++)
        b.box('cement',a+2.766+j*6.589,side,pavement-.083,.498,.169,.382,0x988b77)
    }
    for(let d=a+4.531;d<z;d+=4.531)
      b.box('grime',d,x,pavement+.002,w,.009,.041,0x807263)
    roof(b,x,w/2,n)
    // Closed access wells and weathered ironwork at the old stairs.
    for(const d of [-16.04,10.84]){
      const top=pavement+1.376
      b.box('base',d,x,pavement+.01,2.517,.029,9.223,0x3d413e)
      for(const k of [-1,1]){
        const side=x+k*1.224
        b.sweep(wire,d-4.57,d+4.57,[[side,pavement],[side,top]],0x878479,1.166)
        for(let j=0;j<5;j++)b.box('column',d-4.57+j*2.285,side,top-.674,.076,1.417,.071,patina)
        b.box('column',d,side,top,.089,.086,9.146,green)
        b.box('column',d+k*4.57,x,top,2.487,.076,.087,green)
        for(let j=-6;j<=6;j++)b.box('column',d+k*4.57,x+j*.176,top-.669,.034,1.341,.034,green)
      }
    }
    // Stairs long since closed to public use have a barrier at each end.
    for(const d of [a+.183,z-.183]){
      for(const y of [.56,1.087])b.box('column',d,x,pavement+y,w-.19,.084,.075,green)
      for(let j=-2;j<=2;j++)b.box('column',d,x+j*(w-.279)/4,pavement+.549,.091,1.118,.084,green)
    }
  }
  const rand=random(1801908)
  // Two weathered rail beds lie between the islands. Only their short
  // south-end rails remain. Shrubs and disused sleepers follow the void.
  for(const x of [36.597,40.215]){
    b.sweep('stone',-91.324,59.77,[[x-1.723,3.943],[x-1.178,3.986],[x+1.267,3.986],[x+1.719,3.943]],0x706252,1.653)
    for(let j=0;j<21;j++){
      const d=-91+rand()*143
      if(j%4===0)b.box('sleeper',d,x,4.034,2.511,.139,.242,0x564137,rand()*.423)
      else b.place(shrub,'base',d,x+rand()-.5,4.148,.879,.383+rand(),.472+rand(),j%3?0x706834:0x556234)
    }
  }
}

function serviceBuilding(b:Batch){
  // Smaller shed beyond the disused canopies and a service block
  // behind the northern return of the administration building.
  for(const [a,z,l,r,base,top] of [[63.24,94.94,32.16,36.88,3.876,7.332],[14.15,38.98,55.94,76.24,street,4.361]]){
    const x=(l+r)/2,d=(a+z)/2,w=r-l,len=z-a
    b.box('base',d,x,(base+top)/2,w,top-base,len,ivory)
    b.box('cement',d,x,top+.167,w+.265,.354,len+.356,0xb8a991)
    b.box('base',d,x,top+.407,w+.126,.203,len+.197,0x817568)
    for(let y=top-1.69;y>base+1.23;y-=3.365){
      for(const k of [-1,1]){
        for(let j=a+1.685;j<z-1;j+=3.583){
          const side=x+k*w/2
          b.box('base',j,side,y,.064,1.768,1.553,0x485a5f)
          b.box('column',j,side+k*.045,y,.044,1.841,.084,0xd8c9a9)
          b.box('base',j,side+k*.064,y-.911,.171,.126,1.734,0xdfd2b8)
        }
        for(let u=l+2;u<r-1;u+=3.513){
          const side=d+k*len/2
          b.box('base',side,u,y,1.57,1.764,.074,0x45575e)
          b.box('column',side+k*.04,u,y,.077,1.854,.061,0xdacdb4)
        }
      }
    }
  }
}

export function westchester(state:Layout,b:Batch){
  run(state,b,estate,()=>{
    deck(b)
    islands(b)
    serviceBuilding(b)
  })
}
