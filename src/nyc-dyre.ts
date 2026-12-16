// Between East 180 St and the north side of Unionport the two services
// share the same set of points. Distances are projected onto W2. Along
// Dyre itself survey distances are relative to each station on Y2.
import type {Course} from './course.ts'
import {mix,smoothstep} from './lines.ts'

export const southFly=243.17,northFork=286.49,flyEnd=977
export const unionCuts=[[449,477,1,0],[487,510,1,2],[622,649,0,1]] as const
export const testFork=[-580.36,-505.9,-453.63] as const
export const northTests=[-435.49,-393.21,-361.21] as const
export const lastPair=[156.9,219.15],relayLength=303.94
export const testBuffer=549.49
export const southTunnel=22.405,northTunnel=550.93
export type Site={mark:number;k:number;five:boolean;morris:number;pelham:number;dyre:number;cuts:number[]}
const cache=new WeakMap<Course,Site>()
export function dyre(c:Course){
  if(c.line.code!=='NYC2'&&c.line.code!=='NYC5')return
  const prior=cache.get(c)
  if(prior)return prior
  const five=c.line.code==='NYC5',k=c.dir
  const mark=c.scenery.find(s=>s.nyc?.id==='213')?.d
  if(mark===undefined)return
  const get=(id:string)=>(mark-(c.scenery.find(s=>s.nyc?.id===id)?.d??NaN))*k
  const morris=get('505'),pelham=get('504'),dyre=get('501')
  const u=[80.3,southFly,267.72,northFork,303.61,307,346,356,409,529.81,539.3,567,633,649,667,705,
    727,764,819,866,912,951,flyEnd,...unionCuts.flatMap(([a,z])=>[a,z])]
  if(five)u.push(...testFork.map(t=>morris+t),...northTests.map(t=>dyre+t),pelham+testBuffer)
  const site={mark,k,five,morris,pelham,dyre,cuts:u.map(t=>mark-t*k)}
  cache.set(c,site)
  return site
}

export const chain=(q:Site,d:number)=>(q.mark-d)*q.k
export function flyover(c:Course,d:number){
  const q=dyre(c)
  if(!q)return
  const u=chain(q,d)
  return u>=southFly&&u<flyEnd?q:undefined
}

const pitch=3.86
function flare(u:number){return 8.336*(1-smoothstep(80.3,306,u))}
export const w3=(u:number)=>7.72+flare(u)
export const wm=(u:number)=>pitch+flare(u)*.5
// Y1 initially follows the outer shop lead, then bridges the White
// Plains Road triple track and the west edge of Unionport Yard.
export function y1(u:number){
  if(u<503)return -4.38*smoothstep(southFly,303.61,u)
  if(u<555){
    const t=(u-503)/52
    return -4.38+t*t*(.036+2.584*t)
  }
  if(u<644)return -1.76+.18*(u-555)
  if(u<711){
    const t=(u-644)/67
    return 14.26+t*(12.06-2.5125*t)
  }
  const x=u-711
  return 23.8075+x*.105+Math.max(0,x-20)**2*.00104-Math.max(0,x-126)**2*.00104
}
export function yWidth(u:number){
  if(u<346)return w3(u)-y1(u)+7.09*smoothstep(northFork,356,u)
  const split=7.09*smoothstep(northFork,356,u)
  return 12.1+split-.99*smoothstep(366,460,u)-13.74*smoothstep(535,725,u)+7.12*smoothstep(725,961,u)
}
export const y2=(u:number)=>y1(u)+yWidth(u)
export function referenceX(q:Site,u:number,x:number){
  return q.k>0?(q.five?y1(u):0)-x:x-(q.five?y2(u):w3(u))
}
export function flyRise(u:number){
  return 6.73*smoothstep(280,532,u)*(1-smoothstep(712,965,u))
}
export function level(q:Site,u:number,upper:boolean){
  return (Number(upper)-Number(q.five&&q.k>0))*flyRise(u)
}

export function flyGround(u:number,y:number,k:number){
  return mix(y,-6.619,smoothstep(82,360,u)*(1-smoothstep(980,1351,u)))-(k>0?flyRise(u):0)
}

export function dyreGrade(c:Course,d:number,i:number,branch:number){
  if(i===0)return 0
  const q=dyre(c)
  if(!q?.five)return 0
  const u=chain(q,d),b=chain(q,branch)
  return b>southFly&&b<flyEnd?level(q,u,q.k<0):0
}

// The GTFS Dyre shape follows the western (Manhattan) curve as far as
// the flyover. Displace the opposite car path on the broad upper bend.
export function dyreBearing(u:number,k:number){
  if(u<southFly||u>962)return 0
  const base=(d:number)=>-4.38*smoothstep(southFly,303.61,d)
  const x=(d:number)=>k>0?base(d):base(d)+yWidth(d)-7.72-flare(d)
  return Math.atan((x(u+1)-x(u-1))*.5)
}

// Spacing in the older four-road right of way. Y3 continues past
// the north-facing block on Y4. The two mainlines stay in their old
// outside positions until the heel of the last north-end diagonal.
export function dyreRows(c:Course,d:number,branch:number){
  const q=dyre(c)
  if(!q)return
  const u=chain(q,d),t=chain(q,branch),k=q.k
  if(t<80.3)return
  if(t<southFly||!q.five){
    if(t>385)return
    return [0,-wm(u),-w3(u)]
  }
  if(t<q.morris+testFork[1])return [0,-yWidth(u)]
  const s=t-q.dyre
  if(s>=northTests[1])return [0,-mix(11.58,8.028,smoothstep(-319,-230,u-q.dyre))+
    .288*smoothstep(79.5,233,u-q.dyre)]
  const spread=4.168*(1-smoothstep(79.5,271,Math.abs(u-q.pelham)))
  const near=3.86+spread,width=11.58+spread*2
  if(t>=q.pelham+testBuffer||t<q.morris+testFork[2])return [0,k>0?-near:near-width,-width]
  return [0,-near,near-width,-width]
}
