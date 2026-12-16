// EL126 opens towards P4. The same shaft continues through the
// uptown island to the downtown island, with a separate set of
// landing doors and signs at each stop.
import {levelRise} from '../nyc-grades.ts'
import {PI} from './geometry.ts'
import {roomFrame} from './hub-plan.ts'
import {registerLevel,stackLift} from './atlas-levels.ts'
import {accessBay} from './union-stairs.ts'
import {plate} from './union-signs.ts'
import {label} from './nyc-sign-graphics.ts'
import type {BayContext,Opening} from './nyc-bay.ts'

const width=2.229,depth=2.412,center=10.86
const code='EL126'
const labels=['Downtown & Brooklyn','Uptown & The Bronx','Mezzanine']

function landing(ctx:BayContext,x:number,f:number,y:number,level:number){
  const {b,deck,north}=ctx
  const bay=accessBay(b,deck.d,x,f,y,north,ctx.labels,ctx.plan.site.post)
  const name=level===0?'uptown & mezzanine':level===1?'downtown & mezzanine':'both platforms'
  bay.elevator(center,-1,code,0,width,depth,name,true)
  const shaft:Opening={...bay.openings[0],opening:level===1?'both':level===0?'up':'down',entry:false}
  const at=deck.d+north*(center+depth/2)
  const key=plate(b,'lexington-'+code+'-'+level,428,91,(p,w,h)=>{
    p.fillStyle='#111417';p.fillRect(0,0,w,h)
    label(p,'EL 126',13,46,62,236)
    label(p,['LL','UL','M'][level],331,46,63,87,'#dff2bf','center')
  })
  b.face(key,at+north*.012,x,f+2.244,.396,.084,north>0?PI:0)
  b.box('lamp',at+north*.243,x,y-.142,1.627,.049,.142,0xfff6e3)
  return shaft
}

export function harlemLift(ctx:BayContext,x:number,hall:number,roof:number){
  const {b,deck,f,north,y}=ctx
  const lower=deck.level===1
  const gap=levelRise('621','upper')-levelRise('621','lower')
  const cut=landing(ctx,x,f,y,lower?0:1)
  ctx.openings.push(cut)
  // Keep the sleeve between adjacent rooms closed but leave its
  // entire interior free. There is no floor at the middle of the shaft.
  const rise=lower?gap:hall
  const h=(f+rise+y)/2,t=f+rise-y
  for(const d of [cut.a,cut.z])b.box('cement',d,x,h,width+.054,t,.054,0x67645e)
  for(const u of [cut.l,cut.r])b.box('cement',(cut.a+cut.z)/2,u,h,.092,t,depth,0x67645e)
  if(lower){
    const axis=roomFrame(x,deck.d+north*(center+depth/2),0,north>0?PI:0)
    stackLift(ctx,{axis,code,depth,width:width-.366,door:1.208,rise:gap+hall,
      intermediate:[{height:gap}],labels,startLevel:ctx.b===ctx.station.steps?1:0})
  }else{
    const top=landing(ctx,x,f+hall,f+hall+roof,2)
    registerLevel(ctx,hall,[],[],[top])
  }
  return cut
}
