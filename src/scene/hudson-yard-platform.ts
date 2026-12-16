import {enamel,inox} from './hudson-yard-finish.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import type {Line} from './hub-plan.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {slab} from './atlas-sas-layout.ts'
import {wells} from './paid-wells.ts'
import {blade,destination} from './hudson-yard-signs.ts'
import {lower,repeat,steel,dark,shine,light,platformStairs,entry,second} from './hudson-yard-plan.ts'

const ceiling=3.268
const trim=0x73777a
const yellow=0xf8cf36

// The paired lower rails return into the taller tubes at the two stair heads.
// Each of the three lanes is individually walkable inside one slab opening.
function stairs(ctx:BayContext,line:Line,offset:number,dir:number){
  const {deck,north,f,b}=ctx,x=(deck.left+deck.right)/2
  const rise=lower.h,run=stairRun(rise),s=dir*north,d=deck.d+north*offset
  const half=2.476,part=(run-1.16)/2,top=f+rise
  const o:Opening={a:d-run/2,z:d+run/2,l:x-half,r:x+half,
    rise,ascent:s,opening:'up',lanes:3}
  ctx.openings.push(o)
  for(let i=0;i<3;i++){
    const lane={...o,l:o.l+2*half*i/3,r:o.l+2*half*(i+1)/3}
    line.flights.push({o:lane,ctx,from:0,to:rise})
  }
  const at=(t:number)=>d+s*(t-run/2)
  const foot=at(0),head=at(run)
  const tiers=[[0,part,f,f+rise/2],[part,part+1.16,f+rise/2,f+rise/2],[run-part,run,f+rise/2,top]]
  const num=Math.round(part/.284)
  for(const [a,z,y,h] of tiers){
    const n=h===y?1:num,len=(z-a)/n
    for(let i=1;i<=n;i++){
      const u=at(a+len*(i-.5)),g=y+(h-y)*i/n
      b.box('cement',u,x,(g+f)/2,2*half-.138,g-f,len+.003,0xb8b5ae)
      b.box(inox(b),u,x,g-.026,2*half-.109,.051,len-.001,0xb4b0a8)
      b.box('rubber',u-s*(len/2-.026),x,g+.001,2*half-.131,.004,.048,0x464644)
    }
    for(const side of [-1,1]){
      for(const j of [1,3]){
        const u=x+side*(half-.163)*j/3
        const p=(t:number,k:number)=>b.coord(at(t),u,y+k+(h-y)*(t-a)/(z-a))
        for(const k of [.737,.989])b.rod('chrome',p(a,k),p(z,k),.029,shine)
        const count=Math.max(1,Math.round((z-a)/1.171))
        for(let i=0;i<count;i++){
          const t=a+i*(z-a)/count
          b.rod('steel',p(t,0),p(t,.985),.034,steel)
          b.pole('rubber',at(t),u,y+(h-y)*i/count+.038,.077,.078,trim)
        }
      }
      const u=x+side*(half-.021)
      b.ribbon('steel',0xb9bbba,1,(t,j)=>{
        const g=y+(h-y)*t
        return [b.coord(at(a+t*(z-a)),u,j?g+.144:f),t*(z-a)/2.13,j*(g-f+.144)/2.13]
      })
      b.rod('steel',b.coord(at(a),u,y+.146),b.coord(at(z),u,h+.146),.062,steel,.116)
    }
  }
  for(const k of [-1,1]){
    const u=x+k*(half-.041)
    b.box(inox(b),d,u,f+(rise+ceiling)/2,.136,rise-ceiling,run,steel)
    b.box('column',d,u,f+ceiling,.169,.126,run,0x85888b)
    // Large flat steel panels on the enclosed flight, with aligned butt joints.
    for(let i=0;i<6;i++){
      const t=run*(i+.5)/6
      b.box(inox(b),at(t),u,f+ceiling*.5,.108,ceiling,run/6-.017,i%2?0xb8bbbd:0xc3c5c4)
      b.box('column',at(t),u,f+ceiling*.5,.091,ceiling,run/6+.003,trim)
    }
    b.box('base',d,u,f+.125,.143,.25,run,trim)
    b.box('chrome',d,u,top+.067,.14,.133,run,shine)
    const m=12
    for(let i=0;i<=m;i++)b.pole('steel',at(run*i/m),u,top+.551,.041,1.102,steel)
    b.box('glass',d,u,top+.565,.021,.844,run,0xb1c0c3)
    for(const h of [.257,.41,.562,.714,.866,1.089])b.pipe('steel',o.a,o.z,u,top+h,h>1?.037:.017,shine)
    for(const j of [1,3])for(const end of [-1,1]){
      const v=x+k*(half-.163)*j/3,y=end>0?top:f
      const p=(t:number,height:number)=>b.coord(at((end>0?run:0)+t*end),v,y+height)
      b.rod('steel',p(0,0),p(0,.981),.032,shine)
      for(const h of [.737,.989])b.rod('chrome',p(0,h),p(.346,h),.029,shine)
      const curve=(a:number)=>p(.346+.126*Math.sin(a),.863+.126*Math.cos(a))
      for(let i=0;i<7;i++)b.rod('chrome',curve(i*Math.PI/7),curve((i+1)*Math.PI/7),.029,shine)
    }
  }
  for(const u of [foot,head]){
    b.box(inox(b),u,x,f+(ceiling+rise)/2,half*2,rise-ceiling,.137,steel)
    b.box('column',u,x,f+ceiling,half*2,.086,.154,trim)
  }
  b.box('steel',head,x,f+ceiling/2,half*2,ceiling,.106,steel)
  b.box('base',head,x,f+.123,half*2,.246,.143,dark)
  for(let i=-2;i<=2;i++)b.box(inox(b),head+s*.061,x+i*.978,f+1.67,.959,2.791,.034,0xadb3b4)
  for(let i=-2;i<=2;i++)b.pole('steel',foot,x+i*(half-.042)/2,top+.549,.039,1.098,steel)
  b.box('glass',foot,x,top+.53,2*half,.888,.025,0xb7c4c2)
  for(const h of [.147,.298,.447,.596,.747,.896,1.089])
    b.rod('steel',b.coord(foot,o.l,top+h),b.coord(foot,o.r,top+h),h>1?.037:.017,shine)
  for(const [u,y] of [[foot-.171*s,f],[head+.143*s,top]]){
    b.box('paint',u,x,y+.007,2*half-.073,.013,.181,yellow)
    for(const i of [-1,1])b.box('rubber',u+i*.094,x,y+.008,2*half-.073,.013,.019,dark)
  }
  blade(b,foot-s*.643,x,f+2.59,f+ceiling,3.14,s,destination(b,offset<0?entry:second,true),deck.panels.name)
  blade(b,head+s*.774,x,top+2.747,top+4.109,3.729,-s,destination(b),deck.panels.name)
}

export function hudsonPlatform(ctx:BayContext,line:Line){
  for(const [i,k] of platformStairs)stairs(ctx,line,i*repeat,k)
  wells(ctx,line,lower.h,4.095,'Times Sq, Grand Central & Queens','7')
    .ride(0,1,'EL600',0,2.814,2.752)
}

export function hudsonCeiling(ctx:BayContext){
  const {deck,b,openings,plan,f,y}=ctx
  const {a,z,left:l,right:r}=deck
  const h=f+ceiling
  slab({a,z,l,r},openings,(u,v,x,w)=>{
    b.sweep(enamel(b),u,v,[[x,h],[w,h]],0xecf0f3,1.524)
    for(let i=-3;i<=3;i++){
      const t=(l+r)/2+i*1.524
      if(t<x||t>w)continue
      b.box('steel',(u+v)/2,t,h-.009,.019,.019,v-u,steel)
    }
    for(let d=deck.d+Math.ceil((u-deck.d)/1.524)*1.524;d<v;d+=1.524){
      b.box('column',d,(x+w)/2,h-.008,w-x,.017,.014,steel)
      if(d+.762>v)continue
      for(const t of [l+1.737,(l+r)/2,r-1.737]){
        if(t<x+.109||t>w-.109)continue
        b.pole('chrome',d+.762,t,h-.022,.13,.041,trim)
        b.pole('lamp',d+.762,t,h-.047,.087,.017,light)
      }
    }
  })
  for(const k of [-1,1]){
    const edge=k<0?l:r,x=k<0?plan.left:plan.right,u=edge-k*.478
    b.sweep('rubber',a,z,[[edge,h-.091],[edge,y],[x,y]],0x34363a)
    b.box('rubber',deck.d,u,h-.175,.899,.348,z-a,0x282931)
    for(let d=a;d<z-.022;d+=1.524){
      const len=Math.min(1.524,z-d)
      for(const j of [-1,0,1])b.pipe('lamp',d+.02,d+len-.02,u+j*.15,h-.368,.061,light)
      b.box('column',d+.01,u,h-.337,.582,.169,.038,dark)
    }
  }
}
