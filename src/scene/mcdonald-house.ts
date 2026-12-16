// Outside the single room under the track stringers, two small porches
// receive the platform flights. The islands at 18 Av and Kings Highway
// have the stairs inside. The three wide open doors at Ditmas are kept
// clear even when only one of the two flights is under the canopy.
import type {BayContext} from './nyc-bay.ts'
import {concourse,enclosedHall,stationBooth} from './outdoor-concourse.ts'
import {bents} from './jerome-steel.ts'
import {balcony,streetArms,streetV} from './mcdonald-street.ts'
import {drop,green,iron,ivory,houses,type House,extent,islands} from './mcdonald-plan.ts'
import {towardTransfer} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {washington} from './mcdonald-cemetery.ts'

export const queens='Manhattan & Queens',brooklyn='Coney Island'
export const shutter=1.878

function leaves(ctx:BayContext,q:House,s:number,x:number,v:number,paid:boolean){
  const {b}=ctx,{out,along}=concourse(ctx,drop)
  const frame=out(v,s*x,s)
  const w=paid?shutter:1.571
  const {route,north,south}=q.signs??{route:'F',north:queens,south:brooklyn}
  const title=paid?towardTransfer(b,s>0?north:south,route):wayfinding(b,'Exit '+q.street)
  frame.box('column',0,0,2.459,w*2+.231,.513,.169,green)
  frame.box('rubber',-.117,0,2.402,w*1.431,.316,.079,iron)
  frame.sign(title,-.163,0,2.402,w*1.384,.283,-1)
  const back=wayfinding(b,paid?'Exit '+q.street:s>0?north:south,paid?'':route)
  frame.sign(back,.092,0,2.417,w*1.324,.295,1)
  for(const k of [-1,1]){
    frame.box('paint',0,k*w,1.27,.159,2.543,.165,green)
    const door=along(v+k*(w-.11),s*(x-.535))
    door.box('column',0,0,.419,1.028,.825,.074,green)
    door.box('steel',.041,0,.125,1.028,.197,.042,0xa19b8e)
    door.box('column',0,0,2.019,1.028,.29,.074,green)
    door.box('glass',0,0,1.36,1,1.079,.037,0x94bfc4)
    for(const u of [-.468,0,.468])door.box('paint',0,u,1.361,u?.098:.035,1.163,.076,green)
    door.box('paint',0,0,1.413,.967,.038,.082,green)
    door.box('steel',-k*.061,-s*.337,1.059,.036,.279,.065,0xb8b29e)
  }
}

export function hangingHouse(ctx:BayContext,q:House){
  const {id}=ctx,{along,out}=concourse(ctx,drop)
  const {a,z,width}=extent(id,q),door:[number,number,number][]=[]
  const open=!q.closed,side=!islands(id),length=z-a
  for(const s of [-1,1]){
    if(side)balcony(ctx,q,s)
    streetArms(ctx,q,s)
    if(!open)continue
    door.push([s,streetV(q),3.142])
    leaves(ctx,q,s,width,streetV(q),false)
    if(side){
      door.push([s,q.v,shutter*2])
      leaves(ctx,q,s,width,q.v,true)
    }
  }
  enclosedHall(ctx,drop,{start:a,end:z,left:-width,right:width,door,
    base:ivory,pane:q.closed?0x647571:0x94b4b7,color:green})
  const n=Math.ceil(length/9.144)
  bents(ctx,Array.from({length:n+1},(_,i)=>a+.623+i*(length-1.246)/n),
    width-.435,side?9.382:width+.197,drop)
  const anchor=q.v-q.front*(side?3.953:14.238)
  const rear=along(anchor,0)
  if(side){
    rear.box('column',0,0,1.329,2*width,2.684,.24,ivory)
    for(let i=-36;i<=36;i++)
      rear.box('paint',q.front*.123,i*.161,1.334,.014,2.648,.013,0xb6b3a9)
    for(const v of [.121,2.477])rear.box('column',q.front*.123,0,v,width*2,.17,.076,green)
    for(const k of [-1,1]){
      rear.box('column',q.front*.146,k*3.75,1.14,1.189,2.257,.076,green)
      rear.box('glass',q.front*.188,k*3.75,1.524,.489,.818,.023,0x788481)
      rear.box('steel',q.front*.207,k*4.124,1.087,.047,.281,.057,0xa9a597)
    }
  }
  if(!open){
    // Siding over the old windows and a small locked staff door to
    // each wooden landing. A public passage would join the two exits.
    for(const s of [-1,1]){
      const face=out((a+z)/2,s*width,s)
      face.box('column',.081,0,1.311,length,2.691,.068,ivory)
      const n=Math.ceil(length/.31)
      for(let j=1;j<n;j++)face.box('paint',.119,(j/n-.5)*length,1.342,.043,2.602,.035,0xc9c3b7)
      face.box('paint',.151,0,1.13,1.24,2.216,.076,green)
      face.box('steel',.204,.425,.962,.142,.067,.079,iron)
      face.box('rubber',.194,0,1.667,.818,.226,.035,iron)
      face.sign(wayfinding(ctx.b,'No entry'),.218,0,1.667,.774,.189,1)
    }
  }else if(!q.unattended){
    stationBooth(along(q.v+q.front*6.417,.412,q.front),0,0,0x27496d)
  }
}

export function mcdonaldHouse(ctx:BayContext){
  if(ctx.id==='F32')washington(ctx)
  for(const q of houses[ctx.id])hangingHouse(ctx,q)
}
