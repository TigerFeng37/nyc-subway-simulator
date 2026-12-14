import * as T from 'three'
import {random,tint} from './geometry.ts'
import {coast} from './arverne-coast.ts'
import {accent} from './shore-finish.ts'
import {park} from './parked-car.ts'
import {ShoreBatch,finishMap,type Path,type Point} from './arverne-surfaces.ts'

// This is the foundation stage visible in the May 2026 platform photos.
// The green sidewalk shed follows the changing line of Edgemere Avenue.
// Temporary hoarding returns in plywood along the sides facing the dunes.
const screen='arverne-hoarding'
const grade=1.91
const steel=0x403e35,timber=0xd2aa84
function siteEdges(b:ShoreBatch){
  finishMap(b,screen,384,160,(g,w,h)=>{
    const rng=random(1694)
    for(let i=0;i<8;i++){
      g.fillStyle='#'+tint(0xcca77b,.78+.48*rng()).getHexString()
      g.fillRect(i*48,0,48,h)
      for(let j=0;j<35;j++){
        g.fillStyle='#3a240a19'
        g.fillRect(i*48+48*rng(),h*rng(),.9,5+rng()*52)
      }
    }
    for(const y of [26,91,151]){
      g.fillStyle='#55351c';g.fillRect(0,y,w,4)
      g.fillStyle='#ba8556';g.fillRect(0,y,w,1.6)
    }
    for(let i=0;i<8;i++){
      g.fillStyle='#795b41';g.fillRect(i*48,0,2,h)
      if(i%2)continue
      g.fillStyle='#594637';g.fillRect(i*48-2,0,5,h)
      g.fillStyle='#af8b6c';g.fillRect(i*48-1,0,3,h)
      for(const y of [27,92,152]){
        g.fillStyle='#392e26';g.fillRect(i*48-4,y-3,9,8)
      }
    }
  })
  const start=(x:number)=>coast(x,1)+7.5
  const wall:Path=[[18529,start(18529)],[18541,15788],[18747,15759],[18720,start(18720)]]
  for(let j=1;j<wall.length;j++){
    const [x,z]=wall[j-1],[a,c]=wall[j]
    const n=Math.hypot(a-x,c-z)
    b.quad([x,1.27,z],[a,1.27,c],[a,4.39,c],[x,4.39,z],0xffffff,screen,n/9.76)
    b.bar([x,4.44,z],[a,4.44,c],.15,timber)
  }
  const rear=(x:number)=>15788-(x-18541)*29/206
  const points=[18529,18570,18690,18720]
  for(let j=1;j<points.length;j++){
    const l=points[j-1],r=points[j],a=start(l),c=start(r)
    const n=Math.hypot(l-r,a-c),steps=Math.ceil(n/3.32)
    const left=j===1?18541:l,right=j===points.length-1?18747:r
    b.quad([l,grade,a],[left,grade,rear(left)],[right,grade,rear(right)],[r,grade,c],
      0xa58768,'coastal-sand',n/7.3,14)
    b.quad([l,1.15,a],[r,1.15,c],[r,4.21,c],[l,4.21,a],0x294035)
    b.path([[l,a-2.2],[r,c-2.2]],4.4,4.61,0x8b8376)
    b.bar([l,4.49,a-4.28],[r,4.49,c-4.28],.3,steel)
    b.bar([l,5.68,a-4.28],[r,5.68,c-4.28],.094,steel)
    for(let i=0;i<steps;i++){
      const x=l+(r-l)*i/steps,z=a+(c-a)*i/steps-4.28
      b.block('base',x,3.42,z,.089,4.69,.089,steel)
      b.bar([x,4.28,z],[x,4.28,z+4.49],.142,steel)
      if(i%5===3)b.block('base',x,3.33,z+4.01,1.34,.87,.42,0xcccdc3)
    }
  }
}

// The signal mast stands near the opening in the covered walk.
function crossing(b:ShoreBatch){
  const pole=0x8c9390
  b.block('base',18718,5.11,15574,.153,7.61,.153,pole)
  b.block('base',18718,2.76,15574,.28,2.43,.28,0x334646)
  b.bar([18718,7.92,15574],[18717,8.72,15571],.126,pole)
  b.bar([18717,8.72,15571],[18715.4,8.75,15566],.128,pole)
  for(const [x,y,z] of [[18717.83,6.41,15573.85],[18715.42,8.1,15566.13]]){
    b.block('base',x,y,z,.52,1.39,.53,0xe5a333,-.41)
    for(let i=-1;i<=1;i++){
      b.block('base',x-.27,y+.41*i,z-.09,.13,.31,.32,0x46372b,-.41)
      b.block('base',x-.347,y+.41*i,z-.15,.05,.216,.207,i===1?0xef392b:0x282527,-.41)
    }
  }
}

function foundations(b:ShoreBatch){
  const rng=random(7198)
  // Short runs of formwork interspersed with exposed steel cages. Keep
  // the interrupted grid low enough to see across it to the Atlantic.
  const yaw=.142,cs=Math.cos(yaw),sn=Math.sin(yaw)
  const box=(u:number,v:number,y:number,w:number,h:number,l:number,color:number)=>
    b.block('base',18641+u*cs+v*sn,y,15675-u*sn+v*cs,w,h,l,color,yaw)
  const around=(u:number,v:number,h:number,w:number,d:number)=>
    b.shade(18641+u*cs+v*sn,h,15675-u*sn+v*cs,w,d,yaw)
  for(let i=-4;i<=3;i++)for(let j=-3;j<=3;j++){
    const u=i*18.2,v=j*20.1,x=18641+u*cs+v*sn,z=15675-u*sn+v*cs
    if(z<coast(x,1)+29||rng()<.18)continue
    const h=.51+1.48*rng(),rebar=rng()>.4,cast=rng()<.45
    const color=cast?0x988d80:0x896249
    const w=i%3===0?5.47:7.43,l=j%2?4.33:6.14
    around(u,v,2,25,23)
    box(u,v,2,2*w+2.59,.22,2*l+2.57,0x7c6958)
    box(u,v,2.14,2*w+1.4,.16,2*l+1.7,cast?0x9a9085:0xb09880)
    for(const s of [-1,1]){
      around(u,v+s*l,2.258,w*2.78,5.71)
      around(u+s*w,v,2.271,4.63,l*3.16)
      if(i!==j||s===1)box(u,v+s*l,2+h*.5,2*w,h,.46,color)
      if(i%2||s<0)box(u+s*w,v,2+h*.5,.47,h,2*l+.68,color)
      for(const k of [-1,1]){
        if(!cast&&(i!==j||s===1))box(u,v+s*(l+k*.26),2+h*.8,2*w+.55,.14,.13,timber)
        if(!rebar||!i&&s>0)continue
        const a=s*(w-.25)+u,c=k*(l-.26)+v
        const high=4.58+h*.96
        for(const t of [-1,1]){
          box(a+t*.43,c,(high+2)/2,.093,high-2,.086,0x654b36)
          box(a,c,high-1.41+t*.51,1.06,.081,.085,0x70452e)
        }
        box(a,c,(high+2)/2,.063,high-2,.079,0x5b3d29)
      }
    }
    if(!cast&&i!==j)for(let n=-3;n<=3;n++){
      box(u+n*w*.313,v-l-.42,2+h*.52,.128,h+.62,.173,0xc19971)
    }
    if((i+2*j)%3===1){
      for(let n=0;n<5;n++){
        box(u+n*.2,v,2.29,.148,.111,5.24,n%2?timber:0x96714b)
      }
    }
  }
  // Staging at the west end. Low spill piles, stacks of timber and
  // crawler excavators distinguish the lot from the natural sand behind.
  const mound=new T.IcosahedronGeometry(1)
  const obj=new T.Object3D()
  for(let i=0;i<29;i++){
    const x=i<15?18562+9*rng():18698+21*rng(),z=i<15?15707+rng()*54:15621+117*rng()
    obj.position.set(x,1.57,z)
    obj.rotation.set(0,rng()*Math.PI,.09*rng())
    obj.scale.set(4.14+6.13*rng(),1.48+2.19*rng(),2.48+3.31*rng())
    obj.updateMatrix()
    b.add(mound,'base',obj.matrix,tint(0xb39675,.69+rng()*.44))
  }
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    box(-12+i*11,75,2.22+j*.26,7.2,.184,3.2,j%2?0xa58368:timber)
  }
  for(const [x,z,a] of [[18611,15687,-1.05],[18649,15630,1.51],[18586,15698,.83]]){
    const p=(u:number,y:number,v:number):Point=>[x+Math.cos(a)*u+Math.sin(a)*v,y,z-Math.sin(a)*u+Math.cos(a)*v]
    const part=(u:number,y:number,v:number,w:number,h:number,l:number,color:number)=>
      b.block('base',...p(u,y,v),w,h,l,color,a)
    const yellow=0xf4ab3c,coal=0x343536
    b.shade(x,2.24,z,6.7,8.7,a)
    for(const s of [-1,1])part(1.32*s,2.41,0,.91,.99,5.43,coal)
    part(0,3.1,0,3.07,.74,4.21,yellow)
    part(0,3.97,1.23,3.02,1.23,2.1,yellow)
    part(-.99,4.54,-.57,1.29,2.2,2.21,coal)
    part(-.99,4.81,-.57,1.35,1.28,2.29,0x536064)
    part(-.99,5.62,-.57,1.47,.15,2.43,yellow)
    for(const u of [-1.61,-.37])for(const v of [-1.64,-.37,.47])
      part(u,4.79,v,.128,1.71,.167,coal)
    for(const v of [.47,.68,.89,1.1])
      part(1.53,4.06,v,.092,.81,.098,coal)
    part(.8,4.87,1.9,.112,.88,.14,steel)
    b.bar(p(.26,3.61,-.83),p(.26,7.41,-3.21),.78,yellow)
    b.bar(p(.26,7.41,-3.21),p(.26,8.13,-6.98),.67,yellow)
    b.bar(p(.26,8.41,-6.81),p(.26,3.16,-8.18),.55,yellow)
    b.bar(p(.26,6.92,-3.12),p(.26,3.71,-2.23),.25,coal)
    b.bar(p(.26,7.82,-3.14),p(.26,8.67,-6.46),.15,coal)
    b.bar(p(.26,8.67,-6.46),p(.26,8.18,-6.76),.14,steel)
    b.bar(p(.26,8.21,-7.37),p(.26,4.4,-8.54),.152,0x635644)
    b.bar(p(.26,4.4,-8.54),p(.26,2.91,-8.25),.098,0xb5aca2)
    for(const s of [-1,1])for(const [y,v] of [[7.41,-3.21],[8.13,-6.93]])
      part(.26+s*.372,y,v,.15,.34,.36,coal)
    part(.26,2.76,-7.73,1.85,1.51,1.41,0x645349)
  }
  for(const [x,z,yaw,color] of [[18676,15628,.83,0xfff9e9],[18626,15654,2.6,0xc8cac9]]){
    park(b,new T.Matrix4().makeRotationY(yaw).setPosition(x,grade+.02,z),'pickup',color,true)
  }
}

export function edgemere(b:ShoreBatch){
  siteEdges(b)
  crossing(b)
  foundations(b)
  // The street grid turns here, with the seaward leg of Beach 35th
  // following the school fence. Preserve the open lots south of it.
  const roads:Path[]=[[[18868,15542],[18919,15833]],[[18759,15548],[18867,15534]],
    [[18622,15866],[18818,15848],[18929,15831],[19021,15821]],
    [[18519,15704],[18554,15882]]]
  for(const path of roads){
    b.path(path,12.1,2.06,0xb6ac97)
    b.path(path,9.64,2.107,0x6c6a64)
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[dx,dz]=[path[i][0]-x,path[i][1]-z]
      const n=Math.ceil(Math.hypot(dx,dz)/31)
      for(let k=0;k<n;k++){
        const u=x+dx*k/n-6,v=z+dz*k/n-6
        b.block('base',u,5.8,v,.139,7.85,.139,0x918f7e)
        b.block('base',u,9.76,v,.52,.19,.58,steel)
        accent(b,u,9.61,v,0xffeed1,.92)
      }
    }
  }
}
