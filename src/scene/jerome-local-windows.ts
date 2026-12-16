import type {BayContext} from './nyc-bay.ts'
import type {Axis} from './outdoor-frame.ts'
import {concourse} from './outdoor-concourse.ts'
import {localGlass} from './jerome-local-glass.ts'
import {localPlans,localRun} from './jerome-local-plan.ts'
import {plate,label} from './union-signs.ts'
import {iron,green,cream,drop} from './jerome-plan.ts'

const post=1.244
export function localArt(ctx:BayContext,x:number){
  const {id,b,deck,north}=ctx,{out,mid}=concourse(ctx,0)
  const side=deck.uptown?1:-1
  const cuts:number[][]=[]
  for(const [i,d] of (localPlans[id]?.signs??[]).entries()){
    const q=out(d,north*(x-mid),side)
    const portrait=id==='411',city=id==='406',n=portrait?2:3
    const w=portrait?1.868:post,span=w*n
    cuts.push([d-span/2,d+span/2])
    q.box('paint',0,0,1.405,span,2.812,.073,cream)
    const lo=city?.688:.815,top=city?2.285:2.005
    for(const h of [.109,lo,top,2.713])q.box('column',0,0,h,span,.073,.158,green)
    for(let j=0;j<=n;j++){
      const x=-span/2+w*j,h=j>0&&j<n?top:2.757
      q.box('column',0,x,h/2,.086,h,.169,green)
      if(j===n||id==='410'&&j===1)continue
      const index=i*n+j+(side>0?0:n*2)
      const key=localGlass(b,id,index,portrait)
      for(const k of [-1,1])q.sign(key,k*.058,x+w/2,(lo+top)/2,w-.083,top-lo-.063,k)
    }
    if(city){
      for(let j=0;j<41;j++)q.box('column',0,j*.091-1.82,2.513,.024,.408,.089,green)
      continue
    }
    const name=id==='411'?'Mt Eden Av':'176 Street'
    const key=plate(b,'jerome-extended-'+id,1062,144,(p,w,h)=>{
      p.fillStyle='#181a1c';p.fillRect(0,0,w,h)
      p.fillStyle='#dddcc7';p.fillRect(0,8,w,2.1)
      label(p,name,23,82,114,w-32,'#fff','left')
    })
    q.box('rubber',-.043,0,2.352,span-.063,.537,.078,0x141615)
    q.sign(key,-.086,0,2.352,span-.121,.487,-1)
  }
  return cuts
}

function pair(a:Axis,id:string,i:number){
  const {box,b,sign}=a
  box('paint',0,0,1.29,3.164,2.629,.094,cream)
  for(const h of [.088,2.539])box('column',0,0,h,3.168,.116,.105,green)
  for(const k of [-1,1]){
    const x=k*.658,h=id==='408'?1.212:1.424
    box('column',.057,x,1.456,1.165,1.684,.144,iron)
    sign(localGlass(b,id,2*i+(k>0?1:0)),.139,x,h,1.061,id==='408'?1.071:1.531,1)
    if(id==='408'){
      for(const s of [-1,1])box('glass',.113,x+s*.252,2.038,.478,.392,.062,0x9cb6ca)
      box('steel',.236,x,.594,1.192,.068,.391,0xa4a7a0)
    }
    box('column',.039,k*1.563,1.289,.067,2.634,.156,green)
  }
}

export function mezzanineArt(ctx:BayContext){
  const {id}=ctx
  if(id==='406')return
  const [a,z]=localRun(id),{along}=concourse(ctx,drop)
  if(id==='408'){
    for(let j=0;j<3;j++)pair(along(a+.197,-4.662+j*3.134),id,j)
    return
  }
  if(id==='407'||id==='410'){
    for(let j=0;j<3;j++)pair(along(z-.197,(j-1)*3.119,-1),id,j+(id==='410'?6:0))
    return
  }
  for(const k of [-1,1]){
    const d=k>0?z-.197:a+.197
    for(const s of [-1,1])pair(along(d,s*1.547,-k),id,(k>0?2:0)+(s>0?1:0)+(id==='411'?4:0))
  }
}
