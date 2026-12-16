// Stairs, exposed steel decks and closed crossing rooms use one set of
// physical boundaries. Only the mouths of actual stairs interrupt the rail.
import {HALF,PI,type Batch} from './geometry.ts'
import {registerSharedGallery} from './union-gallery-layout.ts'
import type {BayContext,Rect} from './nyc-bay.ts'
import {slab,center} from './atlas-sas-layout.ts'
import {ceramic} from './irt-surfaces.ts'
import {porcelain} from './bmt-ceramic.ts'
import {fortGeorge,rect,type DeepPlan,type Stair} from './atlas-deep-layout.ts'
import {plate,label} from './union-signs.ts'

const iron=0x343535
const bright=0xbcbdb4
const foot=.284

function stair(ctx:BayContext,q:Stair){
  const {b,f,id}=ctx
  const {l,r,steps,rise,ascent,foot:base}=q
  const old=fortGeorge(id),enclosed=id==='110'||id==='231'
  const x=center(l,r),w=r-l,risers=steps*.5,h=rise/steps
  const at=(u:number)=>base+ascent*u
  const length=risers*foot
  const profile=[[0,f],[length,f+rise/2],[length+1.16,f+rise/2],[length*2+1.16,f+rise]]
  for(let i=0;i<steps;i++){
    const u=i*foot+(i>=risers?1.16:0),y=f+h*(i+1)
    const clark=id==='231'
    b.box('bed',at(u+foot/2),x,y-h/2-.003,w-.069,h+.012,foot+.009,
      clark?(i===0?0xfdd13e:0x565351):0xa9a69d)
    b.box(clark?'steel':'rubber',at(u+.031),x,y-.007,w-.108,.024,.064,clark?bright:0x272726)
    if(i===0||i===risers||i===steps-1){
      b.box('paint',at(u+.084),x,y+.006,w-.109,.011,.089,0xebbc2f)
    }
  }
  b.box('bed',at(length+.58),x,f+rise/2-.114,w-.06,.223,1.174,0xaaa79e)
  for(let j=0;j<3;j++){
    const [u,low]=profile[j],[v,high]=profile[j+1]
    const stations=Math.ceil((v-u)/1.15)
    for(const s of [-1,1]){
      const side=x+s*(w*.5-.082),rail=side-s*.068
      b.rod('column',b.coord(at(u),side,low-.073),b.coord(at(v),side,high-.073),.173,iron,.112)
      for(const level of [.123,.755,.987]){
        b.rod(level>.8?'steel':'column',b.coord(at(u),rail,low+level),b.coord(at(v),rail,high+level),
          level>.8?.031:.018,level>.8?bright:iron)
      }
      for(let i=0;i<=stations;i++){
        const t=i/stations,d=at(u+t*(v-u)),y=low+t*(high-low)
        if(j>0&&i===0)continue
        b.pole('column',d,rail,y+.478,.028,1.014,iron)
        b.pole('steel',d,rail,y+.061,.055,.093,grey)
      }
      if(old){
        const count=Math.ceil((v-u)/.132)
        for(let i=0;i<count;i++){
          const t=(i+.5)/count
          b.box('column',at(u+t*(v-u)),rail,low+t*(high-low)+.439,.017,.652,.018,iron)
        }
        for(const k of [-1,1]){
          const d=at(k<0?u:v)
          b.box('column',d,rail,(k<0?low:high)+.519,.062,1.053,.067,iron)
        }
      }
    }
    // Keep the soffit perpendicular to the local track. A quaternion
    // aligned only to the rake can roll a wide panel into the stair.
    const length=Math.hypot(v-u,high-low)
    const angle=Math.atan2(ascent*(high-low),v-u)
    b.box('cement',at(center(u,v)),x,center(low,high)-.166,w-.113,.143,length,0x857e74,0,angle)
  }
  for(const side of [l+.139,r-.139]){
    b.pole('steel',base,side,f+.486,.036,.99,bright)
    b.box('column',base,side,f+.092,.123,.219,.122,iron)
  }
  if(enclosed){
    const mat=porcelain(b)
    const high=f+rise+2.572
    for(const side of [l,r]){
      b.sweep(mat,q.a,q.z,[[side,f],[side,high]],0xefe9dc,1.829)
      b.sweep('base',q.a,q.z,[[side-.021,f+.146],[side+.021,f+.146],[side+.021,f],[side-.021,f]],0x3b3632)
    }
    b.sweep('cement',q.a,q.z,[[l,high],[r,high]],0x938e81)
    b.box('column',base,x,center(high,ctx.y),w,high-ctx.y,.094,0x6c645b)
    b.box('strip',at(length+.532),x,high-.082,w-.17,.08,.17,0xfff1d9)
  }
}

function shapes(b:Batch){
  return plate(b,'atlas-deep-ring-floor',640,512,(p,w,h)=>{
    p.fillStyle='#202322';p.fillRect(0,0,w,h)
    for(let j=0;j<4;j++)for(let i=0;i<5;i++){
      const shape=(i+2*j)%3
      const c=['#c5a959','#bcbcb2','#b86855'][shape]
      const x=i*128+64,y=j*128+64
      p.fillStyle='#41413d';p.fillRect(x-63,y-64,126,126)
      p.fillStyle='#464743';p.fillRect(x-62,y-62,124,124)
      if((i+j)%4===1)continue
      p.save();p.translate(x,y);p.rotate((i*.5+j)*PI*.5)
      p.fillStyle=c
      if(shape===2){p.beginPath();p.arc(0,0,23,0,2*PI);p.fill()}
      else if(shape===1)p.fillRect(-19,-19,38,38)
      else{p.beginPath();p.moveTo(0,-37);p.lineTo(-32,19);p.lineTo(32,19);p.fill()}
      p.restore()
    }
  })
}

const grey=0x82827a
function crossing(ctx:BayContext,q:DeepPlan,room:Rect){
  const {b,id}=ctx
  const {h}=q
  const fg=fortGeorge(id),clark=id==='231',closed=clark||id==='110'
  const drop=fg?.323:closed?.295:.432
  slab(room,q.risers,(a,z,l,r)=>{
    const x=center(l,r),d=center(a,z)
    const top=clark?'rubber':id==='110'?ceramic(b,'granite'):'bed'
    b.sweep(top,a,z,[[l,h],[r,h]],clark?0x282625:fg?0x979087:0x90867a,2.145)
    b.sweep('column',a,z,[[l,h-drop],[r,h-drop]],fg?0x383631:0x5a544d,2.4384)
    for(const edge of [l,r])b.sweep('column',a,z,[[edge,h-drop],[edge,h-.001]],iron)
    for(const p of [a,z])b.box('column',p,x,h-drop/2-.001,r-l,drop-.009,.03,iron)
    if(clark&&room!==q.landings.at(-1)){
      const n=Math.max(1,Math.round((r-l)/3.83))
      for(let j=0;j<n;j++){
        b.face(shapes(b),d,l+(j+.5)*(r-l)/n,h+.004,(r-l)/n-.017,z-a-.019,0,0xffffff,-HALF)
      }
    }
    if(closed){
      b.sweep('column',a,z,[[l,h+2.572],[r,h+2.572]],0xbcb9ab,1.218)
      if(clark&&room!==q.landings[0])return
      const long=r-l>z-a
      const n=Math.max(1,Math.ceil(Math.max(r-l,z-a)/2.439))
      for(let i=0;i<n;i++){
        const at=(i+.5)/n
        const u=long?d:a+(z-a)*at,v=long?l+(r-l)*at:x
        const length=(long?r-l:z-a)/n
        const yaw=long?0:HALF
        b.box('column',u,v,h+2.469,length,.139,.321,grey,yaw)
        b.box('lamp',u,v,h+2.386,length-.062,.051,.236,0xfffae7,yaw)
      }
    }else{
      const pitch=fg?.347:.984
      for(let u=a+.168;u<z;u+=pitch)b.box('column',u,x,h-drop+.013,r-l,.104,.075,fg?iron:grey)
    }
  })
}

function uncovered(a:number,z:number,adjacent:[number,number][],draw:(a:number,z:number)=>void){
  let p=a
  for(const [l,r] of adjacent.sort(([x],[y])=>x-y)){
    if(r<p||l>z)continue
    if(l>p+.001)draw(p,l)
    p=Math.max(p,r)
  }
  if(z>p+.001)draw(p,z)
}

function edge(ctx:BayContext,q:DeepPlan,d:number,x:number,len:number,cross:boolean,sign:number){
  const {b,id}=ctx
  const {h}=q
  const old=fortGeorge(id),closed=id==='110'||id==='231'
  const yaw=cross?0:HALF
  const xx=(r:number)=>cross?x+r:x,dd=(r:number)=>cross?d:d+r
  const bar=(key:string,at:number,y:number,width:number,height:number,depth:number,ink:number)=>
    b.box(key,dd(at),xx(at),h+y,width,height,depth,ink,yaw)
  q.posts.push(rect(dd(-len/2),dd(len/2),xx(-len/2),xx(len/2)))
  if(closed){
    const mat=porcelain(b)
    if(cross){
      const n=Math.max(1,Math.round(len/2.59))
      for(let i=0;i<n;i++)bar(mat,len*((i+.5)/n-.5),1.28,len/n+.001,2.603,.092,0xf5eee4)
    }else b.sweep(mat,d-len/2,d+len/2,[[x,h],[x,h+2.596]],0xf8f3e8,1.829)
    bar('base',0,.063,len,.126,.106,iron)
    bar('paint',0,2.233,len,.164,.111,id==='110'?0x6a7359:0x729184)
    bar('steel',0,2.38,len,.082,.131,grey)
    if(id==='110'&&cross&&len>2){
      const key=plate(b,'atlas-deep-191-upper',624,112,(p,w,h)=>{
        p.fillStyle='#38496a';p.fillRect(0,0,w,h)
        label(p,'191 STREET',w/2,h*.51,94,w-28,'#f7f6ef','center')
      })
      b.face(key,d-sign*.069,x,h+1.528,2.02,.373,sign>0?0:PI)
    }
    return
  }
  bar('column',0,-.097,len,.348,.102,iron)
  bar('column',0,.082,len,.154,.091,iron)
  for(const t of [.162,.876,1.088])bar('column',0,t,len,.037,.058,iron)
  bar('steel',0,1.129,len,.031,.067,old?0x6a685d:0x898983)
  const posts=Math.max(1,Math.ceil(len/1.312))
  for(let j=0;j<=posts;j++){
    const u=len*(j/posts-.5)
    bar('column',u,.572,.046,1.183,.067,iron)
    if(old){
      bar('column',u,1.119,.098,.069,.109,0x656050)
      bar('column',u,.047,.119,.154,.11,iron)
    }
  }
  const count=Math.ceil(len/(old?.16:.127))
  for(let i=0;i<count;i++)bar('column',len*((i+.5)/count-.5),.522,.018,.754,.019,iron)
  if(old)for(let j=0;j<posts;j++){
    const a=len*(j/posts-.5),z=a+len/posts
    b.rod('column',b.coord(dd(a),xx(a),h+.141),b.coord(dd(z),xx(z),h+.864),.018,iron)
    b.rod('column',b.coord(dd(a),xx(a),h+.864),b.coord(dd(z),xx(z),h+.141),.018,iron)
  }
}

function borders(ctx:BayContext,q:DeepPlan,room:Rect){
  const {a,z,l,r}=room
  const adjacent=q.landings.filter(v=>v!==room)
  const meets=(v:number,w:number)=>Math.abs(v-w)<.002
  for(const sign of [-1,1]){
    const d=sign>0?z:a,x=sign>0?r:l
    const along=adjacent.filter(o=>meets(sign>0?o.l:o.r,x))
    // At 191 the full west end opens into the unpaid lift hall. Clark
    // opens on the east, with its tile returns built into the lift wall.
    const hall=ctx.id==='110'?-ctx.north:ctx.id==='231'||ctx.id==='111'||q.ridge?ctx.north:0
    if(room!==q.landings.at(-1)||sign!==hall)
      uncovered(a,z,along.map(o=>[o.a,o.z]),(u,v)=>edge(ctx,q,center(u,v),x,v-u,false,sign))
    const cross=adjacent.filter(o=>meets(sign>0?o.a:o.z,d))
    const mouths=q.flights.filter(o=>meets(o.head,d))
    const upper=q.upper.filter(o=>meets(o.ascent!>0?o.a:o.z,d))
    uncovered(l,r,[...cross,...mouths,...upper].map(o=>[o.l,o.r]),
      (u,v)=>edge(ctx,q,d,center(u,v),v-u,true,sign))
  }
}

export function bridges(ctx:BayContext,q:DeepPlan){
  const {b}=ctx
  for(const o of q.flights)stair(ctx,o)
  for(const room of q.landings){
    crossing(ctx,q,room)
    borders(ctx,q,room)
  }
  q.posts.push(...q.risers)
  registerSharedGallery(b,q.rise,q.landings,q.posts,q.flights,q.portals)
}
