// The Culver Viaduct rises well above street level. The top crossunder
// sits between the two platform stairs. Two right-angle banks of three
// escalators and an adjacent stair continue to the Ninth Street entrance.
import {BoxGeometry,Matrix4,Vector3} from 'three'
import type {BayContext,Opening} from './nyc-bay.ts'
import {axis,member,type Axis} from './outdoor-frame.ts'
import {center,directions,across} from './outdoor-members.ts'
import {exteriorSkin,windowLight} from './outdoor-surfaces.ts'
import {registerSharedGallery} from './union-gallery-layout.ts'
import {exitSign,towardTransfer} from './union-signs.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {HALF} from './geometry.ts'

const tin=0xbabcb6,frame=0x496467,ivory=0xe4dfc9,dark=0x373d3b

function stairwell(ctx:BayContext,q:Opening,d:number,h:number){
  const {b,north,f}=ctx,{l,r,a,z}=q
  const x=center(l,r),w=r-l
  for(const k of directions){
    const u=k>0?r:l,v=u+k*.049
    b.sweep('tile',a,z,[[v+.05*k,h-.289],[v-.05*k,h-.289],[v-.05*k,f],[v+.05*k,f],
      [v+.05*k,h-.289]],0xebeadf,1.21)
    b.sweep('column',a,z,[[u,f-.08],[u,f-.42]],frame)
    b.sweep('column',a,z,[[u,h-.21],[u,h-.375],[u+k*.102,h-.375],[u+k*.102,h-.21]],frame)
    b.box('column',d,u,h+1.33,.135,2.669,.192,frame)
  }
  b.box('column',center(a,z),x,h-.21,w,.294,z-a,frame)
  const v=north>0?a:z
  b.box('column',v,x,center(h,f)-.09,w,f-h,.127,frame)
  b.box('tile',d,x,center(h+2.626,f),w,f-h-2.626,.153,ivory)
  const uptown=x>ctx.deck.left&&x<ctx.deck.right?ctx.deck.uptown:!ctx.deck.uptown
  const sign=towardTransfer(b,uptown?'Manhattan &|Queens':'Coney Island &|Church Av','FG')
  b.box('rubber',d,x,h+2.318,w+.031,.424,.125,dark)
  flushPanel(b,sign,d,x,h+2.318,w-.028,(w-.028)/4.55,north*.067)
}

function crossunder(ctx:BayContext,stairs:Opening[],head:number,end:number,h:number,exitX:number){
  const {b,plan,north}=ctx
  const a=Math.min(head,end),z=Math.max(head,end),d=center(a,z)
  const l=plan.left-.35,r=plan.right+.35,w=r-l
  const low=h+.78,top=h+2.444
  registerSharedGallery(b,-(stairs[0].rise??5.46),[{a,z,l:l+.397,r:r-.397}],[
    {a:end-.18,z:end+.18,l,r},
    ...stairs.flatMap(o=>[o.l,o.r].map(x=>({a:head-.1,z:head+.1,l:x-.091,r:x+.091})))
  ],stairs)
  b.sweep('cement',a,z,[[l,h-.346],[l,h],[r,h],[r,h-.346],[l,h-.346]],0x958e81,1.554)
  b.sweep(exteriorSkin(b,'board'),a,z,[[l,h+2.68],[r,h+2.68]],ivory,1.383)
  for(const k of directions){
    const edge=k>0?r:l
    b.sweep('tile',a,z,[[edge,h],[edge,low],[edge+k*.086,low],[edge+k*.086,h]],ivory,1.524)
    b.sweep('column',a,z,[[edge,h+.013],[edge,h+.201]],frame)
    b.sweep('column',a,z,[[edge,top],[edge,h+2.713]],frame)
    b.box('glass',d,edge,center(low,top),.076,top-low,z-a,0xb7c8d0)
    for(let j=0;j<=6;j++){
      const u=a+(z-a)*j/6
      b.box('column',u,edge,center(h,top),.151,top-h,.143,ivory)
      if(j===6)break
      b.face(windowLight(b,'F22',j%3),u+(z-a)/12,edge-k*.042,center(low,top),
        (z-a)/6-.132,top-low-.137,-k*HALF)
    }
    for(const y of [low,top])b.box('steel',d,edge,y,.179,.08,z-a,tin)
  }
  for(const q of stairs)stairwell(ctx,q,head,h)
  const windows=(u:number,left:number,right:number,side:number)=>{
    const width=right-left
    if(width<.09)return
    const mid=center(left,right),count=Math.max(1,Math.round(width/1.366)),pitch=width/count
    b.box('tile',u,mid,center(h,low),width,low-h,.158,ivory)
    b.box('column',u-side*.09,mid,h+.103,width,.206,.048,frame)
    b.box('column',u,mid,h+2.604,width,.321,.161,ivory)
    b.box('glass',u,mid,center(low,top),width,top-low,.053,0xc8d8d4)
    for(const y of [low,top,h+2.021])b.box('column',u,mid,y,width,.059,.163,frame)
    for(let i=0;i<=count;i++){
      const x=left+pitch*i
      b.box('column',u,x,h+1.302,.082,2.626,.161,ivory)
      if(i<count&&width>1.52&&(side===-north||i%3===1)){
        flushPanel(b,windowLight(b,'F22',i%3),u,x+pitch/2,center(low,h+2.02),pitch-.112,1.163,-side*.048)
      }
    }
    across(b,u,left,right,h-.34,.217,.297,frame)
  }
  let edge=l
  for(const q of [...stairs].sort((o,p)=>o.l-p.l)){
    windows(head,edge,q.l,-north)
    edge=q.r
  }
  windows(head,edge,r,-north)
  windows(end,l,exitX-3.84,north);windows(end,exitX+3.84,r,north)
  const sign=exitSign(b,'Smith St & 9 St')
  const header=end-north*1.127
  b.box('rubber',header,exitX,h+2.345,2.302,.527,.133,0x171918)
  flushPanel(b,sign,header,exitX,h+2.345,2.261,.494,-north*.073)
  for(const k of directions)b.box('steel',header,exitX+k*.88,h+2.592,.033,.187,.027,tin)
  for(const k of [-1,0,1]){
    const u=d+k*2.912
    across(b,u,l,r,h+2.619,.159,.116,ivory)
    for(let i=0;i<8;i++){
      const x=l+w*(i+.5)/8
      b.box('column',u,x,h+2.53,2.125,.063,.217,0x89918a)
      b.box('strip',u,x,h+2.483,2.039,.044,.192,0xfff7e3)
    }
  }
}

// Keep the horizontal slats level even on an inclined stairwell. Each
// row terminates where it meets the sloping soffit or the steel hood.
function shroud(line:Axis,drop:number){
  const {b,run,at,box}=line
  const w=7.52,cap=2.778,base=-.377
  const edge=(d:number,x:number,y:number)=>at(d,x,y-drop*d/run)
  for(const [y,t,c] of [[base,.388,frame],[cap,.245,tin]])
    member(b,'column',edge(0,0,y),edge(run,0,y),w,t,c)
  for(let i=0;i<=19;i++){
    const x=w*(i/19-.5)
    member(b,'steel',edge(0,x,cap+.144),edge(run,x,cap+.144),.094,.069,0xd5d6cf)
  }
  for(const k of directions){
    const x=w*k*.5
    for(const v of [base,cap])member(b,'column',edge(0,x,v),edge(run,x,v),.205,.34,frame)
    for(let i=0;i<=10;i++){
      const d=i*run/10
      box('steel',d,x,-drop*i/10+1.175,.15,3.321,.123,tin)
    }
    for(let h=base-drop;h<cap+.087;h+=.22){
      const a=Math.max(0,(base-h)*run/drop),z=Math.min(run,(cap-h)*run/drop)
      if(z-a<.04)continue
      const y=h+.091
      box('steel',center(a,z),x+k*.091,y,.15,.148,z-a,0xa7a9a8)
      box('steel',center(a,z),x+k*.156,y+.046,.064,.038,z-a,0xe1e2d9)
    }
  }
  for(const x of [-2.43,0,2.43])for(let i=0;i<7;i++){
    const d=(i+.5)*run/7
    member(b,'strip',edge(d-.96,x,cap-.193),edge(d+.96,x,cap-.193),.17,.047,0xfffce7)
  }
}

function bank(ctx:BayContext,start:Vector3,end:Vector3){
  const {b}=ctx
  const line=axis(b,start,end),{run,at,box,sign}=line
  const drop=start.y-end.y
  shroud(line,drop)
  const edge=(d:number,x:number,y:number)=>at(d,x,y-drop*d/run)
  const splits=[-3.552,-1.461,.185,1.831,3.477]
  for(const [i,x] of splits.entries()){
    if(i>0){
      const v=splits[i-1],m=center(v,x),width=x-v-.204
      const n=Math.round(drop/(i===1?.166:.202)),rise=drop/n
      for(let j=0;j<n;j++){
        const d=(j+.5)*run/n,y=-(j+1)*rise
        box(i===1?'cement':'rubber',d,m,y-rise/2,width,rise+.083,run/n+.019,i===1?0x7d7869:0x343432)
        if(i>1||j%12===0)box('paint',d+run/(2*n)-.017,m,y+.005,width-.075,.019,.042,0xefbe32)
      }
    }
    member(b,'steel',edge(0,x,.429),edge(run,x,.429),.175,.812,0xc5c7c4)
    member(b,'rubber',edge(0,x,.918),edge(run,x,.918),.113,.094,0x2c2926)
    for(const d of [0,run]){
      const y=-drop*d/run,k=d===0?-1:1
      box('steel',d+k*.345,x,y+.42,.198,.89,.855,0xbbbfbb)
      box('rubber',d+k*.343,x,y+.92,.121,.096,.812,0x2b2623)
      for(let j=0;j<6;j++){
        const pos=(i:number)=>at(d+k*(.746+.417*Math.sin(i*Math.PI/6)),x,y+.5+.417*Math.cos(i*Math.PI/6))
        b.rod('rubber',pos(j),pos(j+1),.057,0x35312e)
      }
    }
  }
  const fg=towardTransfer(b,'Trains','FG')
  for(const k of directions){
    box('rubber',run+.2,k*2.093,2.481-drop,1.899,.441,.083,0x202422)
    sign(fg,run+.247,k*2.093,2.481-drop,1.846,.406,1)
  }
}

function elbow(line:Axis,d:number,offset:number,h:number){
  const {b,box,at}=line
  box('column',d,offset,h-.287,8.44,.492,8.289,frame)
  box('steel',d,offset,h+2.799,8.376,.224,8.224,tin)
  for(const k of directions){
    const sign=k>0?1:-1
    for(let i=0;i<14;i++)box('steel',d+k*1.496,offset+3.935,h-.224+i*.223,.146,.149,2.972,0xc7c8c3)
    for(let i=0;i<9;i++){
      const p=(j:number,y:number)=>at(d+sign*(2.943+1.096*Math.sin(j*Math.PI/18)),offset+2.873+1.096*Math.cos(j*Math.PI/18),y)
      for(let j=0;j<14;j++){
        const y=h-.224+j*.223
        member(b,'steel',p(i,y),p(i+1,y),.143,.149,0xc7c8c3)
      }
    }
  }
}

function lowerEntrance(ctx:BayContext,line:Axis,key:string,h:number,ground:number){
  const {b}=ctx
  const {box,sign,at}=line
  const a=0,z=line.run,d=z/2,x=0
  box('cement',d,x,center(ground,h)-.289,9.62,h-ground+.234,z-a,0x8c8372)
  box('tile',d,x,h-.099,9.65,.177,z-a,0xaba89c)
  box('column',d+3.744,x,h+3.17,10.14,.365,z-a-6.841,tin)
  for(const k of directions){
    const u=x+k*4.731
    const edge=k>0?7.47:0
    box('column',d+edge/2,u,h+.408,.188,.844,z-a-edge,frame)
    box('glass',d+edge/2,u,h+1.974,.064,2.268,z-a-edge,0xb1c5c2)
    for(let i=0;i<=15;i++)box('steel',a+edge+(z-a-edge)*i/15,u,h+1.519,.145,3.093,.151,tin)
    for(const v of [.22,.866,2.61,3.046])box('steel',d+edge/2,u,h+v,.174,.13,z-a-edge,tin)
    for(let i=0;i<10;i++)box('strip',a+(z-a)*(i+.5)/10,x+k*2.739,h+2.911,.147,.079,2.132,0xfff7e7)
  }
  const top=h+2.64
  box('rubber',z+.058,x,top,4.212,.766,.158,dark)
  sign(key,z+.144,x,top,4.156,.746,1)
  box('column',z+.753,x,top+.542,10.16,.334,2.393,frame)
  for(let j=-3;j<=3;j++){
    const u=x+j*1.224
    box('column',z,u,h+1.117,1.226,2.22,.084,frame)
    box('glass',z+.055,u,h+1.29,1.092,1.618,.069,0x9ab2b4)
    box('steel',z+.143,u+.447,h+1.23,.062,.744,.082,tin)
  }
  const count=Math.round((h-ground)/.165),length=.294*count
  for(let i=0;i<count;i++){
    const y=h-(h-ground)*(i+1)/count
    box('cement',z+.147+i*.294,x,center(y,ground-.234),9.162,y-ground+.234,.302,0x9f9786)
  }
  for(const v of [-4.44,-1.481,1.481,4.44]){
    b.rod('steel',at(z,x+v,h+1.078),at(z+length,x+v,ground+1.078),.043,tin)
    for(let i=0;i<=5;i++)box('steel',z+length*i/5,x+v,h-(h-ground)*i/5+.448,.068,1.243,.071,tin)
  }
}

// The upper landing changes from a transverse edge under the tracks
// to the diagonal comb plate. Share its four corner points with the bank.
const width=3.84,highEnd=111.38,entry=106.294,transverse=-7.136
function landingPoint(k:number,far:boolean){
  const w=far?3.76/Math.SQRT2:width
  return {d:far?highEnd-k*w:entry,x:transverse+k*w}
}
const trapezoid=new BoxGeometry()
const xyz=trapezoid.attributes.position
for(let i=0;i<xyz.count;i++){
  const p=landingPoint(Math.sign(xyz.getX(i)),xyz.getZ(i)>0)
  xyz.setXYZ(i,p.x,xyz.getY(i),p.d)
}
trapezoid.computeVertexNormals()

function topLanding(line:Axis,h:number){
  const {b,at,u,v}=line,up=new Vector3(0,1,0)
  for(const [y,t] of [[h-.131,.262],[h+2.78,.219]]){
    const matrix=new Matrix4().makeBasis(v,up,u).scale(new Vector3(1,t,1))
    b.add(trapezoid,'column',matrix.setPosition(at(0,0,y)),y<h?0x97958a:ivory)
  }
  for(const k of directions){
    const p=landingPoint(k,false),q=landingPoint(k,true)
    const side=(y:number,t:number,c:number)=>member(b,'column',at(p.d,p.x,h+y),
      at(q.d,q.x,h+y),.133,t,c)
    side(1.344,2.689,ivory)
    side(.083,.164,frame)
  }
  for(const k of directions)line.box('strip',entry+1.22,transverse+1.564*k,h+2.616,.196,.055,1.913,0xfff6df)
}

export function smithEntry(ctx:BayContext,key:string,ground:number){
  const {b,f,plan,north,deck}=ctx
  const stairs=ctx.openings.filter(q=>q.opening==='down'&&q.ascent)
  if(!stairs.length)return
  const h=f-(stairs[0].rise??5.46),head=north>0?stairs[0].z:stairs[0].a
  const end=head+north*7.886,x=center(plan.left,plan.right)
  const line=axis(b,b.coord(deck.d,x,0),b.coord(end,x,0)),{at}=line
  const top=at(highEnd,transverse,h),mid=at(highEnd+12.15,transverse+12.15,h-9.493)
  const low=at(highEnd+23.44,transverse+.86,h-9.493-8.712)
  crossunder(ctx,stairs,head,end,h,x-north*transverse)
  topLanding(line,h)
  bank(ctx,top,mid)
  bank(ctx,mid,low)
  elbow(line,highEnd+12.15,transverse+12.15,h-9.493)
  lowerEntrance(ctx,axis(b,at(131.16,-11.148,0),at(160.51,-7.01,0)),key,h-9.493-8.712,ground)
}
