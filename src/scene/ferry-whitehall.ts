// The original BMT room has its own vocabulary. A single line of
// riveted box columns, dark ceiling and contrasting white ceramic field
// sit just across the paid walk from the light West Side Line vault.
import type {BayContext} from './nyc-bay.ts'
import {HALF,random,type Batch} from './geometry.ts'
import {ceramic,trackChevrons} from './irt-surfaces.ts'
import {label,plate} from './union-signs.ts'
import {postPair} from './nyc-sign-placement.ts'
import {run} from './hub-room.ts'
import type {Layout,Room} from './hub-plan.ts'
import {roof} from './downtown-access.ts'

const iron=0x37494a,cream=0xe1ddd1,ochre=0x89715c

function customHouse(b:Batch){
  // Sculpted tan panel framed in a dark amber sill. Use our own
  // small drawing of the colonnade facing Bowling Green.
  return plate(b,'whitehall-custom-house',640,362,(p,w,h)=>{
    p.fillStyle='#553b2b';p.fillRect(0,0,w,h)
    p.fillStyle='#ac8655';p.fillRect(14,15,w-28,h-24)
    p.fillStyle='#74472b';p.fillRect(23,20,w-46,h-40)
    p.fillStyle='#bf905d';p.fillRect(33,35,w-66,h-67)
    p.fillStyle='#a96d44';p.fillRect(48,46,w-96,h-87)
    p.fillStyle='#6e442e';p.fillRect(71,118,w-142,157)
    for(let i=0;i<12;i++){
      const x=81+42*i
      p.fillStyle='#c49257';p.fillRect(x,124,18,144);p.fillRect(x-5,123,28,11)
      p.fillStyle='#e0b478';p.fillRect(x+1,132,4,136)
      p.fillStyle='#8c5b33';p.fillRect(x+10,132,2,130)
      p.fillStyle='#c09260';p.fillRect(x-5,257,28,13)
      p.fillStyle='#6e472e';p.fillRect(x-2,92,26,13)
    }
    p.fillStyle='#d9b579'
    for(const [x,y,h] of [[57,83,8],[52,111,12],[52,271,8],[49,286,5],[45,297,3]])p.fillRect(x,y,w-2*x,h)
    p.fillStyle='#e5bd82';p.beginPath();p.moveTo(134,110)
    p.lineTo(320,51);p.lineTo(506,110);p.fill()
    p.fillStyle='#80452d';p.beginPath();p.moveTo(195,101)
    p.lineTo(320,64);p.lineTo(445,101);p.fill()
    label(p,'CUSTOM HOUSE',320,207,39,373,'#efcf96','center',500)
  })
}

export function whitehallWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,f,y}=ctx
  const field=ceramic(b,'square')
  b.sweep('cement',a,z,[[x,-.463],[x,y]],0x615448,1.45)
  const u=x+s*.029
  b.sweep(field,a,z,[[u,f+.134,.721],[u,f+1.311,1.15],[u,f+2.652,.793]],0xfffbec,2.4384,1.18)
  trackChevrons(ctx,a,z,x,s)
  const badge=plate(b,'whitehall-letter',256,256,(p,w,h)=>{
    p.fillStyle='#443328';p.fillRect(0,0,w,h)
    p.fillStyle='#d4caaf';p.fillRect(7,7,w-14,h-14)
    p.fillStyle='#161b24';p.fillRect(14,14,w-28,h-28)
    label(p,'W',w/2,h*.53,206,w-44,'#f1e9d4','center',600)
  })
  const mark=customHouse(b)
  const count=40,pitch=(z-a)/count
  for(let j=0;j<count;j++){
    const mid=a+(j+.5)*pitch
    b.box('column',a+j*pitch,x+s*.124,f+1.604,.216,3.064,.226,0x373633)
    for(const k of [-1,1])b.box('column',a+j*pitch+.152*k,x+s*.153,f+1.524,.214,2.849,.044,0x35312f)
    b.box('steel',mid,x+s*.131,f+2.615,.244,.082,pitch,0x34281c)
    if(j%3===1){
      b.face(badge,mid,x+s*.049,f+1.518,.323,.323,s*HALF)
      b.box('base',mid,x+s*.196,f+2.482,.335,.761,1.307,0x74563b)
      b.face(mark,mid,x+s*.371,f+2.48,1.247,.709,s*HALF)
      b.box('paint',mid,x+s*.309,f+2.074,.185,.091,1.383,0x8e6d43)
    }
  }
  for(const h of [2.801,2.901,3.004])b.pipe('column',a,z,x+s*.14,f+h,.051,0x312923)
}

export function whitehallPosts({b,deck,f,y,openings,blocks,north}:BayContext){
  const {a,z,left,right,d:origin,panels}=deck,x=(left+right)/2
  const pitch=4.572
  const rib=(from:number,to:number)=>{
    if(to<=from+.001)return
    b.box('column',(from+to)/2,x,y-.323,.538,.294,to-from,iron)
    b.box('column',(from+to)/2,x,y-.481,.608,.071,to-from,iron)
  }
  let start=a
  for(const o of openings.filter(q=>q.l<right&&q.r>left).sort((p,q)=>p.a-q.a)){
    rib(start,o.a-.054)
    start=o.z+.054
  }
  rib(start,z)
  for(const s of [-1,1]){
    const u=x+s*((right-left)/2-.592)
    b.box('column',origin,u,y-.398,.332,.174,z-a,0x34322b)
    for(let d=a;d<z-.036;d+=1.524){
      const length=Math.min(1.524,z-d),m=d+length/2
      b.box('steel',m,u,y-.473,.302,.094,length-.026,0x656565)
      for(const k of [-1,1])b.box('lamp',m,u+.053*k,y-.529,.086,.034,length-.092,0xfff2d9)
      b.face('reflection',m,u,y-.553,.532,length-.04,0,0xffecd3,HALF)
    }
    for(let i=0;i<3;i++)b.pipe('column',a,z,u-s*(.289+.099*i),y-.309,.047,0x302c29)
  }
  let sign=0
  for(let j=-20;j<=20;j++){
    const d=origin+north*j*pitch
    const near=openings.some(q=>q.l<right&&q.r>left&&d>q.a-2.114&&d<q.z+2.114)
    if(near)continue
    b.box('column',d,x,f+1.579,.476,3.206,.391,iron)
    b.box('cement',d,x,f+.086,.511,.178,.457,0x4e564f)
    for(const s of [-1,1]){
      b.box('column',d+s*.196,x,f+1.581,.526,3.192,.054,iron)
      b.box('column',d,x+s*.211,f+1.584,.042,3.197,.457,iron)
      b.box('column',d+.011,x+s*.148,y-.582,.268,.246,.513,iron)
      for(const k of [-1,1]){
        for(const h of [.31,.578,1.342,1.971,2.497,2.867])
          b.rivet(d+s*.226,x+k*.207,f+h,0x7d9088,s<0?0:Math.PI,.027,.021)
      }
    }
    if(j%2===0){
      const face=sign++%2&&panels.alternatePole?panels.alternatePole:panels.pole
      postPair(b,face,d,x,f+1.657,.457,.343,.347)
    }
    blocks.push({a:d-.24,z:d+.24,l:x-.272,r:x+.272})
    b.face('shadow',d,x,f+.021,1.056,1.192,0,0xffffff,-HALF)
  }
}

function tileDirection(b:Batch,text:string,k:number){
  return plate(b,'whitehall-tile-'+text+'-'+k,864,248,(p,w,h)=>{
    p.fillStyle='#baa475';p.fillRect(0,0,w,h)
    p.fillStyle='#182444';p.fillRect(10,10,w-20,h-20)
    const [top,base]=text.split('|')
    const end=k>0?38:w-38
    label(p,top,end,h*.293,101,w-72,'#f5f0d9',k>0?'left':'right',600)
    if(base)label(p,base,end,h*.697,101,w*.491,'#f5f0d9',k>0?'left':'right',600)
    p.save()
    p.translate(k>0?w-58:58,h*.719)
    p.scale(k,1)
    const span=base?304:501
    p.fillStyle='#f4efd8';p.fillRect(-span,-6,span,12)
    p.beginPath();p.moveTo(0,0);p.lineTo(-47,-19);p.lineTo(-43,19);p.fill()
    p.fillRect(-span-28,-19,47,38)
    p.restore()
    const rng=random(911)
    for(let j=0;j<w;j+=17)for(let i=0;i<h;i+=17){
      p.fillStyle=rng()>.65?'#d7cca029':'#22282319'
      p.fillRect(j,i,17,17)
      p.fillStyle='#c5b99460';p.fillRect(j,i,16,1.56);p.fillRect(j,i,1.56,16)
    }
  })
}

// Narrow tiled cheeks pick up the early lower mezzanine layout. The
// heavy girders end against each aperture instead of spanning the tread.
export function whitehallLobby(state:Layout,b:Batch,q:Room){
  const stone=q.a>0
  const direction=stone?1:-1
  const datum=stone?104.191:-40.302
  const tile=ceramic(b,'square')
  run(state,b,q.axis,()=>{
    for(const k of [-1,1]){
      const x=k*4.197,u=x-k*1.257
      const title=k>0?'UP TOWN|TRAINS':'TO BROOKLYN|TRAINS'
      const key=tileDirection(b,title,k*direction)
      // Around the down stair, protective cheeks stop at the head.
      const a=datum-4.998,z=datum+4.998
      b.box('base',datum,u,.438,.248,.88,z-a,cream)
      b.sweep(tile,a,z,[[u-k*.129,.11],[u-k*.129,.902]],cream,1.219)
      b.box('steel',datum,u,.911,.294,.044,z-a,0x817d6b)
      state.blocks.push({axis:q.axis,a,z,l:u-.153,r:u+.153})
      for(const d of [datum-4.472,datum,datum+4.472]){
        b.box('column',d,u,1.93,.306,2.162,.322,iron)
        b.box('column',d,u,2.821,.473,.426,.412,iron)
        state.blocks.push({axis:q.axis,a:d-.183,z:d+.183,l:u-.17,r:u+.17})
      }
      b.box('column',datum,u,3.117,.411,.597,10.833,ochre)
      b.box('steel',datum,u,2.799,.532,.051,10.833,ochre)
      const v=k<0?q.l:q.r,off=datum+direction*6.948
      b.face(key,off,v-k*.046,1.691,1.924,.55,-k*HALF)
      const origin=stone?'TO STONE ST':'TO WHITEHALL ST'
      b.face(tileDirection(b,origin,k*direction),datum+direction*17.3,v-k*.046,1.694,1.931,.554,-k*HALF)
      for(const h of [2.21,2.32,2.463])b.pipe('steel',q.a,q.z,v-k*.089,h,.034,0x968d76)
    }
    for(let d=q.a+1.92;d<q.z;d+=4.572){
      const limit=stone?(d<110.02?2.699:d<129.89?3.26:0):
        d< -66.383?0:d< -48?3.733:d< -34?2.59:d< -26?0:d< -12?2.59:0
      for(const k of [-1,1]){
        const u=k<0?q.l:q.r
        const left=k<0?u:limit,right=k<0?-limit:u
        const span=right-left
        if(span<.017)continue
        b.box('column',d,(left+right)/2,roof-.182,span,.356,.138,ochre)
        b.box('steel',d,(left+right)/2,roof-.366,span,.056,.307,0x8d795c)
      }
    }
  })
}
