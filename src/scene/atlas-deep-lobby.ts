import {HALF,PI,type Batch} from './geometry.ts'
import {axes,rect,type DeepPlan,type Lobby} from './atlas-deep-layout.ts'
import type {BayContext} from './nyc-bay.ts'
import {porcelain} from './bmt-ceramic.ts'
import {center} from './atlas-sas-layout.ts'
import {gateArrow,label,plate,towardTransfer} from './union-signs.ts'

const frame=0x7b7a6f,chrome=0xbab9b3,dark=0x282925
const banks:Record<string,[number[],string]>={
  '110':[[103,104,105,106],'St Nicholas Avenue'],
  '111':[[107,108,109,110],'181 Street & St Nicholas Avenue'],
  '112':[[111,112,113,114],'168 Street & Broadway'],
  '231':[[310,311,312],'Clark Street & Henry Street'],
  A05:[[115,116,120],'Fort Washington Avenue'],
  A06:[[117,118,119],'184 Street & Fort Washington Av']
}

export function liftPlate(b:Batch,id:string,n:number){
  return plate(b,'atlas-deep-car-'+id+'-'+n,384,144,(p,w,h)=>{
    p.fillStyle='#151718';p.fillRect(0,0,w,h)
    label(p,'EL'+n,w/2,h*.546,103,w-24,'#f5f6ed','center')
  })
}

export function liftWall(ctx:BayContext,d:number,edge:number,side:number,h:number,pitch:number,
  roomHeight=2.83,operating=false,upper=false){
  const {b,id,north}=ctx
  const [cars,street]=banks[id]
  const mid=edge-side*.088,w=pitch*cars.length
  const laminate=id==='112'||id==='111'
  const jamb=laminate?0xaaa18f:0xbbbbb2
  const sign=upper?towardTransfer(b,'Downtown & Uptown',id==='A05'||id==='A06'?'A':'1'):
    id==='112'?towardTransfer(b,'Exit & 8 Avenue','AC'):gateArrow(b,street,0,id!=='111'&&id!=='110')
  const tile=porcelain(b)
  if(!operating)b.sweep(tile,d-w/2,d+w/2,[[edge,h],[edge,h+roomHeight]],0xeee9de,1.8288)
  for(const [j,car] of cars.entries()){
    const at=d+pitch*(j-(cars.length-1)/2)*north
    const opening=Math.min(pitch-.43,1.858)
    const yaw=-side*HALF
    if(operating){
      b.sweep(tile,at-pitch/2,at+pitch/2,[[edge,h+2.165],[edge,h+roomHeight]],0xeee9de,1.8288)
    }else b.box('rubber',at,mid,h+1.116,.123,2.229,opening+.132,dark)
    for(const k of [-1,1]){
      b.box('steel',at+k*(opening*.5+.028),mid-side*.103,h+1.128,.17,2.257,.091,frame)
      if(operating){
        const from=at+k*opening/2,to=at+k*pitch/2
        b.sweep(tile,Math.min(from,to),Math.max(from,to),[[edge,h],[edge,h+2.165]],0xeee9de,1.8288)
        b.box('steel',from,edge-side*.059,h+1.106,.159,2.215,.043,chrome)
        continue
      }
      b.box('steel',at+k*opening*.248,mid-side*.071,h+1.074,.072,2.14,opening*.491,jamb)
      b.box('rubber',at+k*(opening*.5-.141),mid-side*.115,h+1.531,.021,.458,.082,dark)
      b.box('glass',at+k*(opening*.5-.141),mid-side*.127,h+1.521,.013,.426,.058,0x7c8882)
    }
    b.box('steel',at,mid-side*.093,h+2.191,.153,.121,opening+.23,chrome)
    b.box('steel',at,mid-side*.174,h+.022,.277,.044,opening+.14,frame)
    b.face(liftPlate(b,id,car),at,mid-side*.03,h+2.345,.382,.142,yaw)
    b.box('rubber',at+.231,mid,h+2.346,.103,.135,.09,dark)
    b.box('strip',at+.231,mid-side*.061,h+2.343,.049,.084,.053,0x69e5ac)
    const button=at+pitch*.49
    b.box('rubber',button,mid,h+1.203,.09,.435,.148,dark)
    for(const level of [1.158,1.263]){
      b.box('steel',button,mid-side*.051,h+level,.047,.06,.061,chrome)
    }
  }
  if(id==='112'){
    const trim=edge-side*.045
    b.sweep(tile,d-w/2,d+w/2,[[trim,h+2.447],[trim,h+2.681]],0x215242,1.829)
    for(const height of [2.424,2.705])b.box('paint',d,trim,h+height,.033,.034,w,0x90a07e)
  }
  const lamp=mid-side*.841
  b.sweep('steel',d-w/2,d+w/2,[[lamp-.1,h+roomHeight-.094],[lamp+.1,h+roomHeight-.094]],frame)
  b.sweep('lamp',d-w/2,d+w/2,[[lamp-.066,h+roomHeight-.103],[lamp+.063,h+roomHeight-.103]],0xffefdf)
  const top=roomHeight-.248
  const width=roomHeight<2.683?1.912:2.702
  b.box('rubber',d,mid-side*.967,h+top,.083,width/4.5+.037,width+.041,dark)
  b.face(sign,d,mid-side*1.016,h+top,width,width/4.5,-side*HALF)
}

function turnstile(ctx:BayContext,q:DeepPlan,d:number,x:number,h:number,count:number,cross=false){
  const {b}=ctx
  const w=.893,span=count*w,rotation=cross?0:HALF
  const at=(s:number)=>cross?d:d+s,v=(s:number)=>cross?x+s:x
  for(let i=0;i<=count;i++){
    const t=i*w-span/2
    b.box('steel',at(t),v(t),h+.524,.202,1.046,1.203,0x9f9d8f,rotation)
    b.box('base',at(t),v(t),h+1.087,.219,.093,1.243,0x383835,rotation)
    if(i===count)continue
    for(let j=0;j<3;j++){
      const a=j*2*PI/3,delta=.234*Math.cos(a)
      const tip=b.coord(at(t+.718)+(cross?delta:0),v(t+.718)+(cross?0:delta),h+.849+.234*Math.sin(a))
      b.rod('steel',b.coord(at(t+.096),v(t+.096),h+.816),tip,.025,chrome)
    }
  }
  const l=cross?span/2+.124:.635,r=cross?.635:span/2+.124
  q.posts.push(rect(d-r,d+r,x-l,x+l))
}

// Short steps lead from the IRT southbound platform into a row of four
// elevators. There is a separate exit ramp on the uptown IND at 190 St.
export function lowerLobby(ctx:BayContext,o:Lobby,through=false){
  const {b,f,id}=ctx
  const {side:s,x,a,z,height,depth,ramp}=o
  const {room}=axes(ctx)
  const u=(w:number)=>x+s*w,d=center(a,z),w=z-a
  const h=f+height,run=ramp?7.48:1.124
  const top=h+2.947
  const stem=run+.128
  const direct=id==='111'
  const hall=direct?room(-2.28,13.87):room(12.64,30.75)
  const l=ramp?a:hall.a,r=ramp?z:hall.z
  const tile=porcelain(b)
  const tone=ramp?0xa29b86:0xb2aea0
  const finish=ramp?0x8b3342:0x235343
  b.sweep('bed',l,r,[[u(stem),h],[u(depth),h]],tone,1.829)
  b.sweep('bed',a,z,[[x,f],[u(.128),f]],tone)
  if(ramp||direct)b.sweep('bed',a,z,[[u(.128),f],[u(stem),h]],tone)
  else for(let j=0;j<4;j++){
    const n=j*run/4+.128
    b.sweep('bed',a,z,[[u(n),f+height*j/4],[u(n),f+height*(j+1)/4],[u(n+run/4),f+height*(j+1)/4]],tone)
    b.sweep('rubber',a,z,[[u(n),f+height*(j+1)/4+.005],[u(n+.051),f+height*(j+1)/4+.005]],dark)
    for(const sign of [-1,1]){
      const at=d+w*.245*sign
      b.pole('steel',at,u(n),f+height*(j+1)/4+.439,.031,.877,chrome)
      b.rod('steel',b.coord(at,u(n),f+height*(j+1)/4+.903),b.coord(at,u(n+run/4),f+height*(j+2)/4+.903),.029,chrome)
    }
  }
  const sidewall=(at:number,offset:number,end:number)=>{
    const n=Math.max(1,Math.round((end-offset)/(top-f)))
    const w=(end-offset)/n
    for(let j=0;j<n;j++)b.box(tile,at,u(offset+(j+.5)*w),center(f,top),w+.001,top-f,.131,0xe8e6d9)
    b.box('paint',at,u((offset+end)/2),h+1.985,end-offset,.2,.162,finish)
  }
  for(const t of [a,z]){
    sidewall(t,0,stem)
    b.rod('steel',b.coord(t+(t===a?.19:-.19),u(0),f+.89),
      b.coord(t+(t===a?.19:-.19),u(stem),h+.89),.029,chrome)
  }
  for(const t of [l,r])sidewall(t,stem,depth)
  for(const [p,m] of [[l,a],[z,r]])if(m>p){
    b.sweep(tile,p,m,[[u(stem),h],[u(stem),top]],0xf2ebde,1.82)
  }
  b.sweep('cement',a,z,[[x,top],[u(stem),top]],0xbeb9a6)
  b.sweep('cement',l,r,[[u(stem),top],[u(depth),top]],0xbeb9a6)
  const title=ramp?gateArrow(b,'Bennett Avenue',0,false):
    direct?gateArrow(b,'181 Street & St Nicholas Av',0,false):towardTransfer(b,'Elevators to Exit','AC')
  b.box('column',d,x-s*.049,f+2.826,.169,.483,2.289,dark)
  b.face(title,d,x-s*.14,f+2.826,2.251,.453,-s*HALF)
  for(let v=.91;v<depth-.693;v+=2.437){
    b.box('strip',d,u(v),top-.138,.159,.078,Math.min(2.331,w-.31),0xfff4dd)
  }
  if(!ramp){
    const operating=(direct||id==='112')&&!!b.course.line.nyc
    if(operating){
      const uncovered=(r-l-4*(direct?3.611:3.913))/2
      for(const [a,z] of [[l,l+uncovered],[r-uncovered,r]])b.sweep(tile,a,z,[[u(depth),h],[u(depth),top]],0xe4e2d7,1.829)
    }else b.sweep(tile,l,r,[[u(depth+.052),h],[u(depth+.052),top]],0xe4e2d7,1.829)
    liftWall(ctx,center(l,r),u(depth),s,h,direct?3.611:3.913,top-h,operating)
    return
  }
  if(through)return
  b.sweep('rubber',a,z,[[u(depth),h],[u(depth),top]],0x31342f)
  for(let i=0;i<=16;i++){
    b.box('steel',a+w*i/16,u(depth-.196),h+1.183,.056,2.37,.035,frame)
  }
  for(const y of [.21,1.117,2.27])b.box('steel',d,u(depth-.196),h+y,.068,.056,w,chrome)
  const marker=gateArrow(b,'Bennett Avenue',0,false)
  b.face(marker,d,u(depth-.217),top-.364,2.263,.484,-s*HALF)
  if(id==='A05')for(let i=0;i<10;i++)b.box('steel',a+.19,u(.19+i*.79),f+.517+i*.064,.036,.965,.042,frame)
}

export function highLobby(ctx:BayContext,q:DeepPlan){
  const {b,id,north,plan:{left,right}}=ctx
  const {east}=axes(ctx)
  const {h}=q
  if(id==='110'||id==='112'||id==='231')return
  const side=north
  const row=q.landings.find(o=>o.l<left-.1||o.r>right+.1)
  if(!row)return
  const {l,r,a,z}=row
  const height=3.164
  const top=h+height
  const edge=(side>0?r:l)-side*.158
  const pitch=id==='111'?3.611:3.123
  const d=center(a,z)
  const working=id==='111'&&!!b.course.line.nyc
  liftWall(ctx,d,edge,side,h,pitch,height,working)
  q.posts.push(rect(d-pitch*banks[id][0].length/2,d+pitch*banks[id][0].length/2,
    edge+side*.134,edge-side*.237))
  {
    const tile=porcelain(b)
    b.sweep('cement',a,z,[[l,h+height],[r,h+height]],0x9d988e,1.82)
    if(working){
      for(const [lo,hi] of [[a,d-2*pitch],[d+2*pitch,z]])b.sweep(tile,lo,hi,[[edge,h],[edge,top]],0xeae7df,1.829)
    }else b.sweep(tile,a,z,[[edge+side*.067,h],[edge+side*.067,h+height]],0xeae7df,1.829)
    for(const t of [a,z]){
      b.box(tile,t,center(l,r),center(h,top),r-l,height,.117,0xeae7df)
      b.box('paint',t,center(l,r),h+2.074,r-l,.183,.167,0x36524c)
    }
    const door=side>0?l:r
    for(let t=a+.44;t<z;t+=1.524){
      b.box('column',t,center(l,r),top-.069,r-l,.143,.125,0x595345)
      b.box('lamp',t,door+side*1.36,top-.146,1.52,.077,.109,0xfff5dd)
    }
    if(id==='A05'||id==='A06'){
      turnstile(ctx,q,d,east+side*2.079,h,6)
      const run=r-l-2.851
      b.box('column',a+1.392,east+side*(2.62+run*.5),h+.721,run,1.456,2.459,0x616b63)
      b.box('glass',a+1.392,east+side*(2.62+run*.5),h+1.911,run,1.016,2.459,0x56777a)
      b.box('steel',a+1.392,east+side*(2.62+run*.5),h+2.552,run,.232,2.475,frame)
      q.posts.push(rect(a,a+2.638,east+side*2.619,edge))
    }
  }
}
