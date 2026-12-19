// BMT City Hall is a different station from the Lexington loop.
// The west lower island has the only stair that breaks through the
// upper platform. Its gate is a barrier, never a passenger transition.
import {weatheredRail} from './rail-oxide.ts'
import type {BayContext} from './nyc-bay.ts'
import {HALF,PI,type Batch,random,tint} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {enamel,dot,label,red} from './nyc-sign-graphics.ts'
import {spans} from './outdoor-members.ts'

const gate=0x262b2a,brass=0xc99e57,ochre=0xa16f32,rust=0x603923
const drop=5.4,run=10.471,width=1.735,sides=[-1,1]
function notice(b:Batch){
  const key='bmt-city-hall-gate'
  b.ownSign(key)
  if(!b.kit.has(key))b.kit.sign(key,canvasMap(576,198,(p,w,h)=>{
    enamel(p,w,h)
    dot(p,96,100,74,red);p.fillStyle='#fafafa';p.fillRect(42,85,108,31)
    label(p,'No entry',185,91,93,369)
  }),.192)
  return key
}

function stair(ctx:BayContext){
  const {deck,north:k}=ctx
  const x=(deck.right+deck.left)/2-k*1.839
  const head=deck.d-k*4.619,foot=head+k*run
  return {x,head,foot,a:Math.min(head,foot),z:Math.max(head,foot),l:x-width/2,r:x+width/2}
}

export function cityHallGate(ctx:BayContext){
  const {b,north:k,f,y}=ctx
  const {x,head,foot,a,z,l,r}=stair(ctx)
  ctx.openings.push({a,z,l,r,opening:'down',entry:false})
  const sign=notice(b),at=(t:number)=>head+k*t
  // Tall black standards with round finials, a pair of diagonally
  // braced leaves and a polished rail across the top of the gate.
  for(const side of sides){
    const v=x+side*width/2
    b.sweep('cement',a,z,[[v-side*.102,f-.07],[v-side*.102,f+.176],
      [v+side*.101,f+.176],[v+side*.101,-.418]],0x6b6051,1.828)
    for(let j=0;j<=8;j++){
      const d=at(run*j/8)
      b.pole('column',d,v,f+.65,.05,1.299,gate)
      for(const [dy,rad] of [[.186,.08],[1.181,.069],[1.276,.06]])
        b.pole('paint',d,v,f+dy,rad,.063,gate)
    }
    for(let j=0;j<91;j++)b.box('column',at((j+.5)*run/91),v,f+.677,.023,.981,.028,gate)
    for(const h of [.223,1.084,1.191])b.pipe('column',a,z,v,f+h,.033,gate)
    b.box('column',head,x+side*.043,f+.592,.048,1.185,.053,gate)
    for(let j=1;j<7;j++)b.box('column',head,x+side*.119*j,f+.613,.026,1.024,.025,gate)
    b.rod('column',b.coord(head,x+side*.041,f+.139),b.coord(head,x+side*.828,f+1.061),.044,gate,.051)
    b.pole('paint',head,v,f+.602,.072,1.231,gate)
    b.box('column',at(.348),x+side*.583,(y+f+2.77)/2,.036,y-f-2.77,.054,gate)
    b.box('steel',at(.134),v,f+.871,.106,.091,.219,0x70604d)
  }
  for(const h of [.102,1.112])b.box('column',head,x,f+h,width,.078,.066,gate)
  b.rod('paint',b.coord(head,l,f+1.178),b.coord(head,r,f+1.178),.042,brass)
  b.box('rubber',at(.348),x,f+2.618,1.585,.553,.103,0x131415)
  for(const s of sides)b.face(sign,at(.348)+s*.055,x,f+2.618,1.576,.542,s>0?PI:0)
  // A break in the staircase at the landing, with yellow handrails
  // continuing at the same height all the way down to the island.
  const n=32,landing=1.049,pitch=(run-landing)/n
  const d=(i:number)=>at(i*pitch+(i>=16?landing:0))
  const flight=(i:number)=>f-drop*(i+1)/n
  b.box('cement',at(run/2),x,flight(15)-.102,width,.204,landing+.029,0x756757)
  const rng=random(1406)
  for(let i=0;i<n;i++){
    const h=flight(i),u=d(i)+k*pitch/2
    b.box('cement',u,x,h-.101,width,.202,pitch+.006,tint(0x948471,(.88+rng()*.23)*(1-i*.02)))
    b.box('steel',u-k*(pitch-.044)/2,x,h-.016,width,.034,.049,0x615a48)
    for(const s of sides){
      const v=x+s*(width/2-.095)
      const t=d(i)
      b.box('column',u,v,h+.462,.022,.977,.028,gate)
      b.rod('paint',b.coord(t,v,h+1.081),b.coord(t+k*pitch,v,h+.912),.031,brass)
      b.rod('column',b.coord(t,v,h-.019),b.coord(t+k*pitch,v,h-.187),.116,gate,.074)
      if(i===15)b.pipe('paint',t+k*pitch,d(i+1),v,h+.912,.031,brass)
    }
  }
  for(let i=0;i<=14;i++)b.box('column',foot,l+i*width/14,f+.684,.028,.941,.031,gate)
  for(const h of [.221,1.148])b.box('column',foot,x,f+h,width,.054,.062,gate)
  b.box('cement',foot,x,.464,width,1.772,.224,0x54514d)
}

// Keep both lower islands and three rail beds visible through the well.
// The eastern deck has an unfinished surface with exposed trenches.
export function cityHallStorage(ctx:BayContext){
  const {b,plan:{a,z,left,right,rails},f,north:k}=ctx
  const {foot}=stair(ctx),mid=(rails[0]+rails[1])*.5
  const low=f-drop,bed=-drop-.39
  spans(a,z,left,right,[stair(ctx)],(a,z,l,r)=>{
    b.sweep('liner',a,z,[[l,-.49],[r,-.49]],0x504332,1.88)
  })
  b.sweep('bed',a,z,[[left,bed],[right,bed]],0x44362e,1.829)
  for(const x of [left,right])b.sweep('cement',a,z,[[x,bed],[x,-.444]],0x694c37,2.14)
  for(const u of [a,z])b.box('gloom',u,mid,(bed-.44)/2,right-left,-bed,.12)
  for(const x of [rails[0],mid,rails[1]]){
    for(const j of sides){
      const v=x+j*(b.course.line.train.gauge+.068)/2
      b.sweep(weatheredRail(b.kit),a,z,[[v-.065,-drop-.16],[v-.036,-drop],[v+.036,-drop],[v+.064,-drop-.16]],0xffffff)
    }
    for(let d=a+.31;d<z;d+=.625)b.box('sleeper',d,x,-drop-.239,2.7,.167,.224,0x403229)
  }
  for(const s of sides){
    const west=s===-k,x=mid+2.906*s
    const y=low-(west?0:.297)
    b.sweep('cement',a,z,[[x-1.319,bed],[x-1.319,y],[x+1.319,y],[x+1.319,bed]],west?0x8a7a68:0x544139,2.167)
    if(!west)for(const j of sides){
      const v=x+j*1.251
      b.sweep('column',a,z,[[v-.114,y],[v-.114,y+.271],[v+.114,y+.271],[v+.114,y]],rust)
    }
    for(let j=-19;j<21;j++){
      const d=foot+k*(1.417+4.572*j)
      if(d<a+.29||d>z-.29)continue
      const v=x+s*.628
      b.box('column',d,v,(y-.496)/2,.261,-y-.496,.278,west?ochre:rust)
      b.box('column',d,v,-.666,.515,.372,.531,rust)
      b.box('column',d,x,-.597,2.756,.236,.276,rust)
      if(west&&j%5===0){
        b.box('column',d,x,-.816,1.756,.106,.221,gate)
        b.box('lamp',d,x,-.889,1.574,.047,.159,0xffd699)
        b.face('reflection',d,x,low+.026,3.104,6.29,0,0xe8b776,-HALF)
      }
    }
  }
  for(const h of [.112,.357,.789])b.box('grime',foot+2.405*k,mid-k*2.535,low+h,.536,.235,.681,0x776149)
}
