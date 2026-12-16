// Street landings are surveyed individually. The two flights at Mt Eden
// point in opposite directions. Burnside adds a second flight to each
// wing, while the Fordham mezzanine has long transversely projecting arms.
import {atlasGround,atlasStops} from '../nyc-atlas.ts'
import type {BayContext} from './nyc-bay.ts'
import {concourse,enclosedHall,stationBooth,paidGate} from './outdoor-concourse.ts'
import {entryBoard,streetLift} from './outdoor-vestibule.ts'
import {gateArrow,plate,transferFace} from './union-signs.ts'
import {drop,green,cream,iron,red} from './jerome-plan.ts'
import {fordham,localPlans,localRun,controls} from './jerome-local-plan.ts'
import {bents,bars,rotors,stairs,vendor} from './jerome-steel.ts'
import {platformLifts} from './jerome-lifts.ts'
import {burnsideWorks} from './jerome-works.ts'
import {mezzanineArt} from './jerome-local-windows.ts'

function arm(ctx:BayContext,side:number,wall:number){
  const {id}=ctx,{center,stairs:ends}=localPlans[id]
  const {out,along,h}=concourse(ctx,drop)
  const low=atlasGround(id)-h
  const {d,w}=controls(id,side)
  const title=atlasStops[id].name.replace(' St',' Street')
  const landings=ends.filter(([,x])=>Math.sign(x)===side).map(([u,x,k])=>{
    const run=1.349+Math.abs(low)*1.661
    const mark=u-k*run
    const cross=k?side*Math.max(wall+1.274,Math.abs(x)):x-side*run
    return {u:mark,x:cross,k,run}
  })
  const left=Math.min(d-w/2,...landings.map(({u,k})=>u-(k===-1?0:1.356)))
  const right=Math.max(d+w/2,...landings.map(({u,k})=>u+(k===1?0:1.356)))
  const edge=Math.max(wall+2.701,...landings.map(({x,k})=>k?Math.abs(x)+1.264:Math.min(14.14,Math.abs(x))))
  const width=edge-wall,length=right-left
  const hall=along((left+right)/2,side*(wall+width/2))
  hall.box('cement',0,0,-.176,width,.348,length,0x8d8578)
  hall.box('column',0,0,2.684,width+.383,.139,length+.218,red)
  hall.box('column',0,-side*width/2,-.311,.162,.568,length+.031,green)
  for(const s of [-1,1]){
    const x=s*width*.378
    hall.box('steel',0,x,2.555,.156,.137,length,iron)
    const count=Math.ceil(length/2.926)
    for(let j=0;j<count;j++)hall.box('lamp',length*((j+.5)/count-.5),x,2.477,.145,.047,length/count-.186,0xfffbe7)
    if(!landings.some(q=>q.k===s))bars(along(s>0?right:left,side*(wall+width/2)),width,2.573)
  }
  const links=landings.filter(q=>!q.k)
  let start=left
  for(const u of [...links.map(q=>q.u).sort((a,b)=>a-b),right+1.293]){
    if(u-1.293>start)bars(out((start+u-1.293)/2,side*edge),u-1.293-start,2.579)
    start=u+1.293
  }
  for(const {u,x,k,run} of landings){
    if(!k&&Math.abs(x)>edge){
      const depth=Math.abs(x)-edge
      const a=out(u,side*(edge+depth/2),side)
      a.box('cement',0,0,-.169,2.614,.322,depth+.111,0x938979)
      a.box('column',0,0,2.678,2.815,.163,depth+.252,red)
      for(const j of [-1,1])a.box('paint',0,j*1.277,.634,.091,1.297,depth+.02,green)
    }
    stairs(ctx,k?along(u,x,k):out(u,x,side),run,2.271,id==='407'&&side>0,title)
  }
  if(id==='407'&&side>0){
    const entry=along(-25.05,13.417)
    streetLift(entry,0,0,low,0,'EL186',entryBoard(ctx.b,'Fordham Road','4',true),'Fordham Road',-1)
    const passage=along(-19.246,13.417)
    passage.box('cement',0,0,-.183,2.854,.359,9.256,0x918b75)
    passage.box('paint',0,0,2.686,3.111,.136,9.287,red)
    for(const s of [-1,1])passage.box('column',0,s*1.397,.618,.114,1.253,9.155,green)
  }
  // A rectangular pitch near the gate, then the steeper stair awning.
  for(const u of [left+.058,center,right-.058]){
    const q=along(u,side*edge)
    q.box('column',0,0,1.219,.132,2.818,.136,green)
  }
}

export function localHouse(ctx:BayContext){
  const {id,b}=ctx,{center,street}=localPlans[id]
  const {out,along}=concourse(ctx,drop)
  const [a,z]=localRun(id),width=id==='407'?12.014:9.457
  const door:[number,number,number][]=[]
  for(const s of [-1,1]){
    const {d,w,x,booth}=controls(id,s)
    door.push([s,d,w])
    const gate=out(d,x,s)
    const single=id==='409'&&s>0
    const lanes=(id==='409'||id==='406')&&s<0?3:2
    if(single)rotors(gate,w,street)
    else paidGate(gate,w,lanes,street,'4',gateArrow(b,street,0,id==='407'&&s>0))
    if(s<0||['409','407','406'].includes(id))vendor(gate,id==='407'?5.137:3.081,0)
    if(id==='409'&&s<0)vendor(gate,3.081,.978)
    if(booth!==undefined)stationBooth(out(booth,-8.217),0,0,green)
    arm(ctx,s,width)
  }
  enclosedHall(ctx,drop,{start:a,end:z,left:-width,right:width,door,
    base:id==='411'?0xdecdb8:cream,color:id==='409'?iron:green,pane:0x91abb1})
  bents(ctx,[a+1.527,center-8.932,center+4.291,z-2.821],id==='409'?7.012:5.917,width+.106)
  if(id==='407')platformLifts(ctx,fordham,street)
  if(id==='409')burnsideWorks(ctx)
  mezzanineArt(ctx)
  for(const k of [-1,1])for(const s of [-1,1]){
    const q=out(center+k*8.466,3.127*s,s)
    const front=s>0?'Woodlawn':'Manhattan & Brooklyn'
    const back=s>0?'Manhattan & Brooklyn':'Woodlawn'
    const sign=(name:string)=>plate(b,'jerome-ride-'+name,1187,192,transferFace(name,'4'))
    q.box('rubber',0,0,2.331,2.96,.438,.103,iron)
    for(const t of [-1,1]){
      q.sign(sign(t<0?front:back),t*.056,0,2.331,2.913,.417,t)
      q.box('steel',0,t*1.423,2.592,.032,.252,.034,0x868574)
    }
    const beam=along(center+k*7.828,2.371*s)
    beam.box('column',0,0,2.613,.181,.169,6.572,green)
  }
}
