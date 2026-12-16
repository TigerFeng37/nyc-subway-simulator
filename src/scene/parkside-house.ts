// Raised parapet, recessed red doors and perforated green hoods at
// the foot of Prospect Park. The same original pressed-leaf artwork
// appears here and one stop north at the park's Franklin transfer.
import {SphereGeometry} from 'three'
import {type Batch,PI} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {directions} from './outdoor-members.ts'
import {member} from './outdoor-frame.ts'
import {entryBoard} from './outdoor-vestibule.ts'
import {wayfinding} from './union-stairs.ts'
import {facing,green,navy,silver} from './sheepshead-plan.ts'
import {relief} from './prospect-entrances.ts'
import {top,front,left,right,rear,hall,door,doors} from './parkside-plan.ts'

const buff=0xddc9a5,lintel=0xeee1bc,band=0xba995c,base=0x726e60,red=0x8b322b
const sash=0x803c38,glazing=0x668180,oak=0x63493b,outline=0x695537
const bulb=new SphereGeometry(.198,14,10),hood=new SphereGeometry(.205,14,5,0,PI*2,0,PI/2)

function windows(b:Batch,d:number,x:number,k:number,w:number,y=1.753){
  const p=facing(b,d,x,k)
  p.box('column',.147,0,y,w,1.994,.183,sash)
  p.box('paint',.256,0,y,w-.157,1.781,.057,glazing)
  p.box('glass',.311,0,y,w-.194,1.732,.044,0x9ec5c3)
  for(let j=-1;j<=1;j++)p.box('column',.294,w*j*.272,y,.059,1.815,.098,sash)
  for(const h of [-.917,.343,.917])p.box('column',.284,0,y+h,w-.042,.079,.168,sash)
  for(let i=-5;i<=5;i++)p.box('steel',.408,w*i*.091,y,.018,1.896,.044,oak)
  for(const h of [-.977,.339,.962])p.box('steel',.396,0,y+h,w+.048,.048,.054,oak)
  p.box('cement',.212,0,y-1.051,w+.247,.156,.436,lintel)
  p.box('cement',.218,0,y+1.019,w+.217,.126,.389,lintel)
}

function entrance(state:Layout,b:Batch,x:number){
  const p=facing(b,front,x,-1),Y=3.087,W=2.007
  for(const k of directions){
    const v=k*(door-.172)
    p.box('paint',.048,k*door,1.473,.266,2.952,.283,red)
    p.box('paint',.373,v,.36,.126,.714,1.018,red)
    for(const u of [-.113,.896])
      p.box('column',u,v,1.474,.118,1.738,.108,red)
    p.box('paint',.373,v,2.204,.123,.215,1.021,red)
    p.box('glass',.374,v,1.423,.071,1.582,.964,glazing)
    for(const h of [.989,1.142])p.box('steel',.409,v-k*.094,h,.084,.049,.986,silver)
    p.box('steel',.769,v-k*.129,1.184,.072,.424,.056,silver)
    state.blocks.push(box(top,front-.985,front+.163,x+v-k*.196,x+v+k*.19))
    const u=k*1.812
    p.box('cement',.104,u,1.724,.368,3.272,.331,lintel)
    p.box('cement',.201,u,.317,.492,.626,.444,base)
    p.box('paint',.187,u,2.694,.517,.511,.396,green)
    p.box('column',.366,u,2.397,.124,.346,.24,green)
    b.place(bulb,'lamp',front-.379,x+u,2.123,1,1,1,0xfff1c7)
    b.place(hood,'paint',front-.379,x+u,2.123,1,1,1,0x2d895b)
    member(b,'column',p.at(.163,k*1.688,3.767),p.at(1.473,k*1.688,Y+.221),.064,.067,green)
  }
  p.box('paint',.063,0,2.377,2.772,.173,.284,red)
  p.box('glass',.053,0,2.674,2.769,.482,.113,glazing)
  for(const j of [-2,-1,0,1,2])p.box('column',.112,j*.486,2.672,.062,.471,.099,red)
  p.box('column',.852,0,Y,2*W,.132,1.788,green)
  p.box('paint',.867,0,Y+.248,2*W+.072,.084,1.811,green)
  p.box('lamp',1.036,0,Y-.078,1.613,.026,.199,0xffedd3)
  // Each cheek and the front fascia have actual circular voids.
  const span=(u:number,v:number,sign:number,n:number)=>{
    const pt=(x:number,h:number)=>sign?p.at(x,sign*W,h):p.at(1.718,x,h)
    const dx=(v-u)/n
    for(let i=0;i<n;i++){
      const center=u+dx*(i+.5)
      for(const s of directions)b.ribbon('column',green,10,(t,j)=>{
        const x=center+Math.cos(t*PI)*dx/2
        const y=.159+s*(j?.156:Math.sin(t*PI)*.079)
        return [pt(x,Y+y),t,j]
      })
      b.rod('column',pt(center+dx/2,Y),pt(center+dx/2,Y+.309),.044,green)
    }
    for(const h of [.021,.289])member(b,'column',pt(u,Y+h),pt(v,Y+h),.104,.051,green)
  }
  span(-W,W,0,17)
  for(const k of directions)span(.042,1.728,k,7)
  const sign=entryBoard(b,'Parkside Avenue','Q')
  p.box('rubber',1.436,0,2.751,3.449,.582,.167,navy)
  p.sign(sign,1.531,0,2.753,3.394,.546,1)
  p.sign(wayfinding(b,'Exit Parkside Av'),1.349,0,2.752,3.375,.534,-1)
}

function facade(state:Layout,b:Batch){
  const {l,r}=hall
  const h=4.719
  const [a,z]=doors
  for(const [u,v] of [[l,a-door],[a+door,z-door],[z+door,r]]){
    const mid=(u+v)/2
    b.box('cement',front-.086,mid,h/2,v-u,h,.165,buff)
    b.box('cement',front-.167,mid,.272,v-u,.534,.299,base)
    b.box('paint',front-.192,mid,.568,v-u,.087,.296,lintel)
  }
  b.box('cement',front-.066,(l+r)/2,3.908,r-l,1.868,.197,buff)
  for(const x of [l+.29,left,right,r-.29]){
    b.box('cement',front-.202,x,2.316,.349,4.611,.29,lintel)
    b.box('paint',front-.198,x,4.398,.579,.431,.397,lintel)
    b.box('cement',front-.199,x,.297,.556,.591,.433,base)
  }
  for(const [u,v,y] of [[l,left,4.085],[left,right,4.761],[right,r,4.085]]){
    for(const [h,t,w,c] of [[y-.371,.163,.366,lintel],[y-.183,.137,.491,buff],
      [y,.174,.681,lintel],[y+.119,.069,.732,base]]){
      b.box('cement',front-.195,(u+v)/2,h,v-u+.137,t,w,c)
    }
    for(let x=u+.314;x<v-.193;x+=.461){
      b.box('paint',front-.362,x,y-.29,.144,.133,.223,lintel)
    }
  }
  for(const x of [(a+z)/2,-9.358,6.697,9.426])windows(b,front,x,-1,x< -6?1.613:2.048)
  for(const x of doors)entrance(state,b,x)
  // A band of contrasting glazed ceramic blocks below the cornice.
  for(let j=-15;j<=15;j++){
    const x=(left+right)/2+j*.344
    b.box('paint',front-.221,x,3.887,.288,.261,.221,j%2?band:green)
    b.box('paint',front-.341,x,3.887,.158,.155,.028,j%2?0x557965:0xc79844,PI/4)
  }
  for(const k of directions){
    const x=k<0?l:r
    b.box('cement',(front+rear)/2,x+k*.139,1.994,.237,4.019,rear-front,buff)
    b.box('cement',(front+rear)/2,x+k*.091,3.938,.488,.208,rear-front+.332,lintel)
    b.box('paint',(front+rear)/2,x+k*.139,4.069,.501,.085,rear-front+.471,base)
  }
  b.box('cement',rear+.093,0,1.946,r-l,3.938,.176,buff)
  for(let i=-4;i<=4;i++)windows(b,rear,i*2.343,1,1.752,2.049)
  b.box('cement',rear+.201,0,3.785,r-l+.184,.349,.412,lintel)
  b.box('paint',rear+.179,0,4.024,r-l+.286,.167,.612,base)
  b.box('rubber',(rear+front)/2,0,3.731,r-l+.216,.334,rear-front+.267,dark)
  for(let i=0;i<8;i++){
    b.box('column',rear-2.546,i*.289-1.082,4.364,.134,.822,2.841,0x645f57)
  }
}

const dark=0x494340
function clay(b:Batch){
  const key=relief(b)
  const p=facing(b,rear,0,-1)
  for(let j=-2;j<=2;j++){
    const x=2.774*j,w=2.642
    p.box('paint',.051,x,1.616,w+.061,1.056,.129,outline)
    p.sign(key,.131,x,1.616,w,.963,1)
    for(const h of [1.077,2.144])p.box('paint',.131,x,h,w+.095,.039,.111,band)
  }
  for(let i=-31;i<=31;i++){
    const x=.237*i
    p.box('paint',.064,x,.759,.227,.187,.154,i%3===0?green:0xb68543)
    p.box('paint',.064,x,2.77,.232,.168,.146,i%3===0?0x743427:band)
  }
  for(const k of directions){
    const v=k*6.218
    for(let j=0;j<3;j++){
      const u=v+(j-1)*1.594
      b.box('column',7.613,u,2.795,.059,1.409,.081,green)
    }
    const s=facing(b,7.613,v,-1)
    s.box('rubber',0,0,2.392,3.42,.417,.129,navy)
    s.sign(wayfinding(b,k<0?'Coney Island':'Manhattan','Q'),.074,0,2.392,3.369,.388,1)
  }
}

export function parkHouse(state:Layout,b:Batch){
  run(state,b,top,()=>{
    facade(state,b)
    clay(b)
  })
}
