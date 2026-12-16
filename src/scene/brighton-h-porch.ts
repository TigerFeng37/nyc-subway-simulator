// A shingled former real-estate office sits at the foot of the Avenue H
// embankment. Its two street fronts share a porch and one hipped roof.
import {MeshStandardMaterial,RepeatWrapping} from 'three'
import {type Batch,random} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {street,type Layout} from './hub-plan.ts'
import {run,box} from './hub-room.ts'
import {axis,member} from './outdoor-frame.ts'
import {directions} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {entryBoard,globePost} from './outdoor-vestibule.ts'
import {leaves} from './sheepshead-facade.ts'
import {facing,main,green,ground,navy,silver} from './sheepshead-plan.ts'
import {cottage} from './brighton-avenue-h-plan.ts'

const cedar=0xb88b58,fir=0x7c5130,beech=0xd1aa70,ochre=0x916439
const slate=0x54493f,glass=0x536265
const patina=[0xab7138,0x54634d,0x795637,0x985833,0x69755e,0x735031]

// Irregular tapered shakes, with pale grain interrupted by dark
// butt joints and the heavier shadow of the course above.
function shakes(b:Batch){
  const key='avenue-h-shakes'
  if(b.kit.has(key))return key
  const rng=random(1906)
  const map=canvasMap(512,512,(c,n)=>{
    c.fillStyle='#66615a'
    c.fillRect(0,0,n,n)
    for(let i=0;i<12;i++){
      const h=n/12,x=h*i
      const N=12+Math.floor(rng()*4),w=n/N
      for(let j=-1;j<N;j++){
        const y=(j+.48*(i%2))*w,q=186+51*rng()
        c.fillStyle='rgb('+q+','+(q-2)+','+(q-7)+')'
        c.fillRect(x+1,y+1.993,h-1,w-1.513)
        for(let f=0;f<11;f++){
          c.fillStyle=f%2?'rgba(255,245,211,.24)':'rgba(85,52,19,.16)'
          c.fillRect(x+rng()*h*.34,y+rng()*w,h*.61,.51+rng()*.71)
        }
      }
      c.fillStyle='rgba(32,29,23,.24)'
      c.fillRect(x+1.11,0,2.271,n)
      c.fillStyle='rgba(255,246,218,.36)'
      c.fillRect(x+h-1.987,0,1.269,n)
    }
  })
  map.wrapS=map.wrapT=RepeatWrapping
  map.anisotropy=4
  b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),roughness:.85,bumpMap:map,bumpScale:.005}))
  return key
}

function cap(b:Batch){
  const {a,z,l,r}=cottage
  const s=a-1.231,n=z+2.732,w=l-.584,e=r+2.633
  const u=(e+w)/2,v=(n+s)/2,h=3.225
  const corners=[[s,w],[n,w],[n,e],[s,e]]
  b.box('column',v,u,h-.127,e-w,.217,n-s,ochre)
  b.box('paint',v,u,h-.253,e-w-.24,.061,n-s-.24,0xd3b586)
  for(let j=0;j<4;j++){
    const [d,x]=corners[j],[p,q]=corners[(j+1)%4]
    const L=Math.hypot(d-p,x-q),length=Math.hypot(d-v,x-u)
    const bend=.211,upper=6.861
    for(const [start,end] of [[0,bend],[bend,1]]){
      const base=start?3.676:h,top=start?upper:3.676
      b.ribbon(shakes(b),slate,1,(k,t)=>{
        const along=start+(end-start)*k
        const D=d+t*(p-d),X=x+t*(q-x)
        return [b.coord(D+(v-D)*along,X+(u-X)*along,base+k*(top-base)),
          along*length/2.126,(t-.5)*L*(1-along)/2.126]
      })
      member(b,'column',b.coord(d+(v-d)*start,x+(u-x)*start,base),
        b.coord(d+(v-d)*end,x+(u-x)*end,top),.182,.124,0x735945)
    }
    for(const y of [h-.201,h-.061])
      member(b,'column',b.coord(d,x,y),b.coord(p,q,y),.151,.128,fir)
    const count=Math.round(L/.539)
    for(let i=1;i<count;i++){
      const D=d+(p-d)*i/count,X=x+(q-x)*i/count
      member(b,'column',b.coord(D,X,h-.232),
        b.coord(D-Math.sign(q-x)*.523,X+Math.sign(p-d)*.523,h-.232),.119,.153,cedar)
    }
  }
  const d=v-1.463,x=u-3.898
  const brick=exteriorSkin(b,'brick')
  b.box('column',d,x,5.392,1.098,4.227,.761,0x9e4f32)
  for(const k of directions){
    const o=x+k*.576
    b.sweep(brick,d-.41,d+.41,[[o,4.611],[o,7.398]],0xa75f44,1.267)
    for(const y of [6.692,6.864,7.211,7.403])
      b.box('column',d,x,y,1.201+.077*(y-6.692),.116,.963,0x864a32)
  }
  for(const k of directions){
    b.pole('cement',d,x+k*.264,7.551,.165,.394,0xa96444)
    b.pole('base',d,x+k*.264,7.755,.129,.012,navy)
  }
}

// Patinated bronze rockers. The bows touch the porch at their midpoints.
// The smaller basket, ladder and spoke backs use the same turned frames.
function chair(state:Layout,b:Batch,d:number,x:number,angle:number,i:number,scale:number){
  const s=scale,c=patina[i],p=axis(b,b.coord(d,x,0),b.coord(d+Math.cos(angle),x+Math.sin(angle),0))
  const at=(d:number,x:number,h:number)=>p.at(s*d,s*x,h*s)
  const W=.294
  for(const k of directions){
    const u=k*W
    for(let j=0;j<8;j++){
      const t=-.521+j*.118
      b.rod('steel',at(t,u,.022+.371*t*t),at(t+.118,u,.022+.371*(t+.118)**2),.021*s,c)
    }
    b.rod('steel',at(-.24,u,.052),at(-.359,u,1.054),.026*s,c)
    b.rod('steel',at(.215,u,.043),at(.213,u,.612),.024*s,c)
    b.rod('steel',at(-.211,u,.214),at(.216,u,.214),.019*s,c)
    b.rod('steel',at(-.316,u,.636),at(.27,u,.616),.029*s,c)
    b.rod('steel',at(-.334,u,.635),at(.29,u,.614),.025*s,c,.062*s)
    for(const y of [.446,.577,.918])b.rod('steel',at(-.249-y*.098,u,y-.017),at(-.249-y*.098,u,y+.019),.034*s,c)
  }
  for(const [t,h] of [[-.231,.171],[.213,.17],[-.263,.42],[.223,.42],[-.342,.98],[-.358,1.049]]){
    b.rod('steel',at(t,-W,h),at(t,W,h),.027*s,c)
  }
  for(let j=-4;j<=4;j++)p.box('steel',j*.054*s,0,.422*s,.55*s,.027*s,.047*s,c)
  for(let j=-3;j<=3;j++){
    const X=.068*j
    if(i%3===1){
      const h=.773+j*.071
      b.rod('steel',at(-.246-.096*h,-W,h),at(-.246-.096*h,W,h),.021*s,c)
    }else{
      b.rod('steel',at(-.258,X*(i%3===0?.41:1),.427),at(-.345,X,.996),.012*s,c)
      if(i%3===2){
        const h=.773+j*.071
        b.rod('steel',at(-.245-.104*h,-W,h),at(-.245-.104*h,W,h),.011*s,c)
      }
    }
  }
  state.blocks.push(box(ground,d-.424,d+.414,x-.401,x+.401))
}

function porchPosts(state:Layout,b:Batch){
  const rng=random(1716)
  for(const side of directions){
    const east=side>0
    for(const v of east?[47.764,51.481,54.576,58.765,63.341]:[16.125,19.856,23.763,27.754,31.781]){
      const d=east?v:63.341,x=east?32.783:v
      state.blocks.push(box(ground,d-.146,d+.146,x-.146,x+.146))
      b.pole('column',d,x,1.503,.122,3.057,fir)
      for(let i=0;i<9;i++){
        const angle=i*Math.PI*2/9
        b.pole('column',d+.099*Math.cos(angle),x+.099*Math.sin(angle),1.491,.023+rng()*.011,2.804,
          i%3===0?ochre:fir)
      }
      for(const y of [.102,2.805]){
        b.pole('steel',d,x,y,.151,.139,0x533c25)
        b.pole('column',d,x,y+.088,.176,.057,beech)
      }
      b.box('cement',d,x,.097,.329,.198,.325,0x867053)
      for(const k of directions)
        member(b,'column',b.coord(d,x,2.483),b.coord(d+(east?k*.672:0),x+(east?0:k*.672),2.978),.149,.127,fir)
    }
  }
  for(const [i,[d,x,angle,s]] of [
    [61.617,17.918,.154,.998],[61.661,19.172,-.151,.779],[61.677,22.189,.064,1.047],
    [61.677,29.318,-.226,.978],[50.033,31.301,1.312,.886],[51.226,31.307,1.784,1.043]
  ].entries())chair(state,b,d,x,angle,i,s)
}

function front(state:Layout,b:Batch,east:boolean){
  const {a,z,l,r}=cottage,d=east?r:z,x=east?-cottage.east:cottage.north
  const lo=east?-z:l,hi=east?-a:r,w=east?1.563:1.518
  run(state,b,east?street(0):ground,()=>{
    const p=facing(b,d,0,1),timber=shakes(b)
    cladding(lo,x-w)
    cladding(x+w,hi)
    function cladding(start:number,end:number){
      const u=(start+end)/2
      b.box('column',d+.066,u,1.517,end-start,3.05,.117,cedar)
      for(let j=0;j<17;j++){
        const h=.171+j*.167
        p.box('column',.142,-u,h,end-start,.022,.068,j%3===0?fir:ochre)
      }
      for(const y of [.083,.347,2.473,2.838])p.box('column',.201,-u,y,end-start,.083,.071,ochre)
    }
    for(const u of (east?[-59.34,-53.708,-49.741]:[17.546,21.399,28.982])){
      const width=east&&u===-49.741?2.934:1.617
      p.box('column',.186,-u,1.621,width+.198,1.801,.086,fir)
      if(width>2){
        p.box('steel',.242,-u,1.61,width,1.669,.054,0x837863)
        for(let i=0;i<19;i++)p.box('column',.276,-u,.818+i*.089,width,.012,.023,0x514735)
      }else{
        p.box('paint',.23,-u,1.62,width,1.594,.023,0x34464a)
        p.box('glass',.248,-u,1.62,width,1.594,.051,glass)
        for(let j=-2;j<=2;j++)p.box('column',.284,-u+j*.349,1.634,.041,1.712,.073,green)
        for(const y of [.794,1.492,2.157,2.444])p.box('column',.298,-u,y,width+.147,.061,.087,green)
      }
      p.box('paint',.262,-u,.733,width+.315,.101,.327,beech)
    }
    for(const u of [lo+.147,x-w-.131,x+w+.131,hi-.147]){
      p.box('column',.164,-u,1.458,.143,2.934,.164,fir)
      b.sweep(timber,d+.225,d+.261,[[u,0],[u,2.87]],cedar,1.967)
    }
    leaves(b,{...main,front:d},x,w)
    p.box('rubber',.347,-x,2.648,2.962,.521,.152,navy)
    p.sign(entryBoard(b,'Avenue H','Q',true),.426,-x,2.648,2.937,.511,1)
    for(const u of [lo+1.007,x-(w+.116),x+(w+.116),hi-.938]){
      p.box('column',1.343,-u,2.946,.479,.079,.463,fir)
      p.box('lamp',1.343,-u,2.879,.353,.058,.356,0xffe8bc)
    }
  })
}

export function cottageH(state:Layout,b:Batch){
  const {a,z,l,r}=cottage
  front(state,b,true)
  front(state,b,false)
  run(state,b,ground,()=>{
    for(const [s,n] of [[a,47.527],[59.82,z]])b.sweep(shakes(b),s,n,[[l-.048,.038],[l-.048,3.09]],cedar,2.112)
    for(const v of [a+.167,z-.565])b.box('column',v,l-.073,1.492,.125,3.024,.136,fir)
    b.box('column',a-.052,(r+l)/2,1.571,r-l+.211,3.186,.099,cedar)
    for(let j=0;j<18;j++)b.box('column',a-.139,(r+l)/2,.093+.169*j,r-l+.264,.023,.097,ochre)
    cap(b)
    porchPosts(state,b)
    globePost(facing(b,64.037,21.544,1),0,0,0,green)
    state.blocks.push(box(ground,63.935,64.139,21.442,21.646))
    for(const [d,x] of [[60.997,23.527],[60.993,28.134]]){
      const p=facing(b,d,x,1)
      p.box('steel',0,0,1.424,.498,.637,.074,silver)
      p.box('paint',.051,0,1.423,.447,.578,.044,navy)
    }
  })
}
