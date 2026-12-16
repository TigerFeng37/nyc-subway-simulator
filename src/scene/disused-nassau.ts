// After the 2004 rerouting the two western tracks share an island. A
// dividing wall screens the empty express bed and former Queens platform.
// On Canal, the large crossover is closed but small service openings
// remain. On Bowery the arched bays are backed with wood.
import type {BayContext,Rect} from './nyc-bay.ts'
import {HALF,type Batch,random,tint} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {ceramic} from './irt-surfaces.ts'
import {porcelain} from './bmt-ceramic.ts'
import {spray} from './disused-finish.ts'

const iron=0x3d3530,sides=[1,-1]
function frieze(b:Batch,bowery:boolean){
  const key=bowery?'old-nassau-bowery':'old-nassau-canal'
  b.ownSign(key)
  if(b.kit.has(key))return key
  return b.kit.sign(key,canvasMap(1792,144,(p,w,h)=>{
    const rand=random(901),glaze=bowery?'#693622':'#465146',line='#c49a65'
    p.fillStyle='#2a231d';p.fillRect(0,0,w,h)
    p.fillStyle=line
    for(const v of [3,36,43,131,139])p.fillRect(0,v,w,3)
    // Continuous Greek key above a row of framed tablets.
    p.lineWidth=5;p.strokeStyle=line
    for(let x=0;x<w;x+=56){
      p.beginPath()
      for(const [u,y] of [[0,12],[22,12],[22,24],[11,24],[11,30],[33,30],
        [33,12],[46,12],[46,24],[56,24]])p.lineTo(x+u,y)
      p.stroke()
    }
    for(let j=0;j<4;j++){
      const x=j*448
      p.fillStyle=glaze;p.fillRect(x+3,47,441,83)
      const full=bowery&&j===1
      const left=x+(full?65:184),dx=full?318:80
      p.fillStyle='#292320';p.fillRect(left-7,47,dx+14,83)
      p.fillStyle=line;p.fillRect(left-3,48,dx+6,81)
      p.fillStyle=glaze;p.fillRect(left,51,dx,75)
      p.font='bold 57px Georgia, serif';p.textAlign='center';p.textBaseline='middle'
      p.fillStyle='#eee3c8';p.fillText(full?'B O W E R Y':bowery?'B':'C',x+224,90,dx-11)
      p.save()
      p.translate(x,88);p.scale(.74,1);p.rotate(Math.PI/4)
      p.fillStyle='#261f1a';p.fillRect(-31,-31,62,62)
      p.fillStyle=line;p.fillRect(-27,-27,54,54)
      p.fillStyle=glaze;p.fillRect(-24,-24,48,48)
      p.restore()
    }
    for(let x=0;x<w;x+=4)for(let y=0;y<h;y+=4){
      p.fillStyle=rand()<.5?'#44372836':'#f4d7b324';p.fillRect(x,y,3.53,3.53)
      if(rand()<.018){p.fillStyle='#23181188';p.fillRect(x,y,4,4)}
    }
  }),.258)
}

// Radius follows the opening over the planks. The rail-side faces are
// recessed, with deep returns and a segmented soldier course.
function boarding(b:Batch,d:number,x:number,s:number,arch:boolean,i:number,roof:number){
  const rng=random(i*478+161),r=.942,spring=2.577
  const h=(t:number)=>arch?spring+Math.sqrt(Math.max(0,r*r-t*t)):spring+.718
  const wood=i%3===0?0x85613c:0x624933
  b.box('liner',d,x+s*.043,1.537,.082,3.62,2*r+.146,0x211c1a)
  for(let j=0;j<7;j++){
    const v=r*((j+.5)*2/7-1),high=h(v)
    const u=d+v
    b.box('sleeper',u,x-s*.026,high*.5,.082,high-.04,r*2/7-.009,tint(wood,.82+.37*rng()))
    for(const y of [.342,1.948,high-.186])
      b.box('steel',u,x-s*.071,y,.012,.027,.027,0xb19c7b)
  }
  for(const y of [.369,1.941])b.box('column',d,x-s*.089,y,.065,.086,2*r+.11,iron)
  b.box('cement',d,x-s*.117,-.008,.372,.449,2*r+.32,0x887a66)
  for(const k of sides){
    const y=arch?spring:h(0)
    b.box('cement',d+k*(r+.076),x-s*.089,y/2,.338,y,.172,0xa69472)
    b.box('paint',d+k*(r+.077),x-s*.113,y-.08,.393,.149,.331,0x8c6953)
  }
  const m=arch?12:1
  for(let j=0;j<m;j++){
    const at=(n:number)=>arch?-r*Math.cos(n*Math.PI/m):r*(2*n-1)
    const a=at(j),z=at(j+1),u=d+(a+z)*.5,t=h((a+z)/2)
    b.box('cement',u,x-s*.042,(roof+t)/2,.214,roof-t,z-a+.008,0x786a58)
    b.rod('cement',b.coord(d+a,x-s*.141,h(a)),b.coord(d+z,x-s*.141,h(z)),
      .089,i%5?0xab997b:0x90775b,.247)
  }
}

function divider(ctx:BayContext,q:Rect,s:number,bowery:boolean,stained:string){
  const {b,plan,y,north:k}=ctx
  const centre=(q.a+q.z)/2,start=centre+k*((q.z-q.a)/2-1.09)
  const span=q.z-q.a-2.18
  const track=plan.rails[1]
  const x=track+s*2.567
  const tile=bowery?stained:porcelain(b,true)
  const at=(u:number)=>start-k*u
  const face=(u:number,v:number,lo:number,hi:number)=>{
    if(hi<=lo||v-u<.005)return
    const a=Math.min(at(u),at(v)),z=Math.max(at(u),at(v))
    b.sweep(tile,a,z,[[x,lo,.822],[x,(lo+hi)/2],[x,hi,.826]],bowery?0xe0d5bb:0xf2e8d7,
      bowery?4.8768:1.829,1.183)
    b.sweep('liner',a,z,[[x+s*.29,lo,.52],[x+s*.29,hi,.65]],0x685b49,1.991)
    if(lo>0)return
    b.sweep('grime',a,z,[[x-s*.031,lo],[x-s*.031,.517],[x-s*.055,.531]],0x4d453b,1.15,1.08)
    if(!bowery)b.sweep(ceramic(b,'warning'),a,z,[[x-s*.022,1.18],[x-s*.022,1.468]],0xfffcf5,.397,1)
  }
  const len=3.048,count=Math.floor(span/len)
  for(let i=0;i<count;i++){
    const u=i*len,v=u+len,d=at(u+len/2)
    if(bowery&&(i<9||i===16||i===17||i===37||i>=count-3)){
      const arch=i<9
      face(u,u+.524,-.42,y);face(v-.524,v,-.42,y)
      boarding(b,d,x,s,arch,i,y)
    }else if(!bowery&&[2,8,9,17,26,27,38,46].includes(i)){
      const gap=i%2?.429:.57,top=i%2?2.121:2.469
      const l=u+len/2-gap,r=l+2*gap
      face(u,l,-.42,y);face(l,r,top,y);face(r,v,-.42,y)
      b.box('column',d,x+s*.103,top,.387,.087,2*gap+.144,iron)
      for(const j of sides){
        const p=d+j*gap
        b.box('cement',p,x+s*.124,(top-.39)/2,.302,top+.39,.069,0x9b927f)
        b.box('column',p,x-s*.039,top*.43,.074,top*1.126,.058,iron)
      }
      const p=d-s*gap
      b.box('grime',p,x-s*.171,1.283,.231,.973,.284,0x57544e)
      b.box('paint',p,x-s*.296,1.272,.044,.867,.247,0xa29f89)
      for(const j of sides)b.pole('steel',p+j*.061,x-s*.139,.175,.029,1.265,iron)
    }else{
      face(u,v,-.42,y)
      if(bowery&&i%6===0){
        // Filled niches retain their joints and mismatched repair tile.
        b.sweep('cement',d-.638,d+.638,[[x-s*.042,.528],[x-s*.042,3.241]],0x98856d,1.77)
        b.sweep(tile,d-.566,d+.556,[[x-s*.053,.817],[x-s*.053,2.913]],0xc4b697,4.8768)
      }
    }
    const p=at(u)
    b.box('cement',p,x-s*.066,2.014,.186,4.834,.176,bowery?0x796959:0xcfc7ae)
    b.box('column',p,x-s*.214,3.368,.19,.119,.071,iron)
    if(i%6===4){
      b.box('rubber',p,x-s*.181,1.818,.11,.974,.239,0x302c29)
      for(let j=0;j<3;j++)b.box('steel',p,x-s*.257,1.5+.311*j,.066,.022,.248,0x968477)
    }
  }
  face(count*len,span,-.42,y)
  for(const u of [0,span]){
    const d=at(u)
    b.box('cement',d,x+s*.127,(y-.4)/2,.488,y+.4,.248,0x857865)
  }
  const strip=frieze(b,bowery)
  for(let u=0;u<span-.001;u+=4*len){
    const w=Math.min(4*len,span-u)
    b.ribbon(strip,0xf9edde,Math.ceil(w/1.22),(t,j)=>{
      const d=at(u+w*t)
      return [b.coord(d,x-s*.202,3.669+j*.716),t*w/(4*len),j]
    })
  }
  for(const h of [3.596,4.47,4.554])b.sweep('rubber',q.a+1.1,q.z-1.1,
    [[x-s*.194,h-.034],[x-s*.264,h],[x-s*.194,h+.034]],0x44372c,.812,1)
}

function remnants(b:Batch,bowery:boolean){
  const key=bowery?'bowery-unfinished':'canal-unfinished'
  b.ownSign(key)
  if(b.kit.has(key))return key
  return b.kit.sign(key,canvasMap(1024,512,p=>{
    const rng=random(bowery?419:620)
    p.fillStyle='#6d604f';p.fillRect(0,0,1024,512)
    for(let j=0;j<22;j++)for(let i=-1;i<23;i++){
      const v=149+Math.floor(80*rng())
      p.fillStyle=rng()>.963?'#5f574a':'rgb('+v+','+(v-8)+','+(v-31)+')'
      p.fillRect(i*48+24*(j%2),24*j,46,22.7)
    }
    p.fillStyle='#3a2e29';p.fillRect(0,27,1024,9);p.fillRect(0,471,1024,41)
    p.fillStyle='#845139';p.fillRect(0,47,1024,12)
    for(let i=0;i<18;i++){
      p.fillStyle='#42271e22';p.fillRect(1024*rng(),0,rng()*61,rng()*470)
    }
    spray(p,bowery?104:913,.93)
    p.translate(510,-54);spray(p,bowery?44:920,.78)
  }),.097)
}

export function nassauIsland(ctx:BayContext,q:Rect,stained:string){
  const {b,id,y,f,north:k}=ctx,{a,z,l,r}=q
  const bowery=id==='M19',s=k
  divider(ctx,q,s,bowery,stained)
  const c=(a+z)/2,m=(l+r)/2,x=s>0?l:r
  // A bare concrete shelf and drains in the removed inner trackway.
  const empty=x-s*2.817
  b.sweep('liner',a,z,[[empty-2.071,-.38],[empty-2.071,-.286],
    [empty+2.071,-.286],[empty+2.071,-.38]],0x55473b,2.319,1.119)
  for(const j of sides){
    const v=empty+j*1.516
    b.sweep('grime',a,z,[[v-.062,-.279],[v,-.213],[v+.062,-.279]],0x353028,.862,1.044)
  }
  const rng=random(bowery?191:200)
  for(let i=0;i<123;i++){
    const d=c+(rng()-.5)*(z-a-1.22),v=empty+3.71*(rng()-.5)
    const w=.031+rng()**2*.232
    b.box('bed',d,v,-.271,w,w*.34,w*.63,i%6?0x7e6954:0xac9f85,2*rng(),.13)
  }
  // At Canal a long bank of locked plant rooms replaced part of
  // the shortened stub. Keep the original steel columns alongside.
  if(!bowery){
    const u=c-k*16.88,v=c-k*68.06,t=(u+v)/2,h=(y-.29)/2
    const mat=remnants(b,false)
    b.box('cement',t,empty,h,3.591,y+.298,Math.abs(v-u),0x796957)
    for(let i=0;i<9;i++){
      const d=u-k*(i+.5)*5.685
      b.face(mat,d,empty-s*1.831,f+1.31,5.685,2.84,-s*HALF)
      if(i%3!==0)continue
      const p=empty-s*1.892
      b.box('column',d,p,1.035,.112,2.623,1.348,iron)
      b.box('paint',d,p-s*.063,1.05,.093,2.42,1.193,0x555043)
      for(let j=0;j<8;j++)b.box('column',d,p-s*.127,.27+j*.054,.047,.022,.842,iron)
    }
  }
  // Steel-tread stairs and striped ties behind the remains of the old
  // wall. They stop at the patch in the soffit and are never an exit.
  const marked=remnants(b,bowery)
  for(const [i,u] of (bowery?[59,18,-55]:[49,3,-48]).entries()){
    const d=c+k*u,h=y-f
    const sense=i===2?k:-k
    const w=1.944
    b.box('cement',d,m,y-.119,w+.43,.271,7.214,0x725d49)
    for(let j=0;j<19;j++){
      const v=d+sense*(j-9)*.294,step=(j+1)*(h-.27)/19
      b.box('cement',v,m,f+step/2,w,step,.301,0x665343)
      b.box('steel',v,m,f+step-.017,w,.048,.302,0x393734)
    }
    for(const j of sides){
      const wall=m+j*w*.5
      b.sweep(stained,d-3.051,d+3.051,[[wall,f,.46],[wall,f+1.191],[wall,y,.609]],0xcbbda7,4.876)
      b.box('column',d,wall,f+.106,.086,.211,6.103,0x504839)
      b.box('steel',d+3.073*j,m,(f+y)/2,w,h,.097,0x463937)
    }
    const gate=d-sense*3.152
    for(let j=-6;j<=6;j++)b.box('column',gate,m+j*.146,f+1.363,.046,2.731,.051,0x272421)
    for(const y0 of [.17,1.358,2.581])b.box('steel',gate,m,f+y0,w,.067,.074,0x74644d)
    b.face(marked,d,m-s*(w/2+.037),f+h*.5,6.09,h*.94,-s*HALF)
    b.face('shadow',d,m,f+.013,3.05,7.653,0,0xfcdabe,-HALF)
  }
  // Streaks of surviving fluorescent light along the far edge.
  for(let j=0;j<Math.floor((z-a)/4.572);j++){
    const d=c+k*((z-a)/2-2.31-j*4.572),v=x+s*3.562
    b.box('column',d,v,y-.446,.193,.126,3.972,iron)
    if(j%7===3||!bowery&&j%4===0)continue
    b.box('strip',d,v,y-.528,.144,.061,3.926,0xe0d5b9)
    b.face('reflection',d,m,f+.026,3.471,5.522,0,0xa2957d,-HALF)
  }
}
