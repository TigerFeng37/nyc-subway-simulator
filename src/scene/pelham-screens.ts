import type {BayContext} from './nyc-bay.ts'
import type {Axis} from './outdoor-frame.ts'
import {concourse} from './outdoor-concourse.ts'
import {pelhamPanel} from './pelham-panels.ts'
import {artwork,moss,timber,iron,metal} from './pelham-el-plan.ts'

// The steel ribs curve toward a small resting ledge and leave the
// center of each unit open to the park. All ribs cast actual shadows.
function river(q:Axis,w:number,index:number){
  const {box,at,b}=q
  const radius=.372+.027*(index%3)
  box('steel',-.07,0,.424,w-.193,.101,.489,metal)
  box('column',.941*.246,0,.213,w-.171,.382,.114,iron)
  for(let j=0;j<17;j++){
    const t=j/16,shift=Math.cos((t-.5)*Math.PI)*radius
    const x=w*(t-.5)*.851
    const bow=(u:number)=>at(-.03-shift*Math.sin(u*Math.PI),x,.452+2.29*u)
    for(let k=0;k<9;k++){
      // The vertical skin occupies only the narrow end piers.
      if(j>1&&j<15&&k>0&&k<8)continue
      b.rod('chrome',bow(k/9),bow((k+1)/9),.039,0xb4c1c3)
    }
  }
  for(let j=0;j<13;j++){
    const y=.619+j*.151
    const p=(n:number)=>at(.032-radius*Math.cos((n/12-.5)*Math.PI),w*(n/12-.5)*.816,
      y+.261*(1-Math.cos((n/12-.5)*Math.PI)))
    for(let n=0;n<12;n++)b.rod('steel',p(n),p(n+1),.025,0xb5c1bf)
  }
  for(const k of [-1,1]){
    const x=k*(w/2-.138)
    box('chrome',0,x,1.39,.222,2.716,.322,metal)
    box('steel',-.306,x,.247,.143,.493,.246,metal)
  }
}

export function pelhamScreens(ctx:BayContext,x:number){
  const {id,b,deck,north}=ctx
  const up=deck.uptown,s=up?1:-1,{out,mid,at}=concourse(ctx,0)
  const slots:number[][]=[]
  for(const [j,{d,w,n}] of artwork(id,up).entries()){
    const a=d-w*n/2,z=d+w*n/2
    slots.push([at(a),at(z)].sort((a,b)=>a-b))
    const q=out(d,north*(x-mid),s)
    const solid=['609','606','602'].includes(id),base=solid?.878:.126,top=2.763
    const index=j+(up||id==='604'?0:id==='611'?5:id==='612'?3:id==='610'||id==='607'||id==='603'?4:3)
    if(id==='612')river(q,w,index)
    else if(solid){
      q.box('column',0,0,top/2,w*n,top,.077,timber)
      const key=pelhamPanel(b,id,index,true)
      for(const k of [-1,1])q.sign(key,k*.054,0,(base+top)/2,w*n-.077,top-base-.074,k)
    }else{
      for(let i=0;i<n;i++){
        const key=pelhamPanel(b,id,index*n+i,false)
        for(const k of [-1,1])q.sign(key,k*.047,(i-(n-1)*.5)*w,(base+top)/2,w-.028,top-base-.039,k)
      }
    }
    for(let i=0;i<=n;i++)q.box('column',0,(i-n*.5)*w,top/2,.077,top,.136,moss)
    for(const y of [base,top])q.box('column',0,0,y,w*n+.082,.071,.138,moss)
    if(solid)q.box('column',0,0,.088,w*n,.053,.108,moss)
  }
  return slots
}
