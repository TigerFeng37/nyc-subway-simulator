// Chainages projected onto the station axes from the MTA DOS network.
// The letter K here denotes the Liberty Avenue tracks on the survey.
import type {Course} from './course.ts'
import type {PointPlan} from './nyc-station-points.ts'
import {mix,smoothstep} from './lines.ts'

export const libertyPoints:PointPlan[]=[
  // K23/25 and K13/15. Two distinct sets of scissors, east of Hudson.
  {id:'A59',end:-1,pair:0,midpoint:true,near:118.47,far:152.12},
  {id:'A59',end:-1,pair:1,midpoint:true,near:184.08,far:218.37},
  // K71 and K73. K75 shares the fork at the end of K3/4, drawn in
  // the approach scene where the two through roads continue alone.
  {id:'A65',end:1,pair:1,roads:3,midpoint:true,near:195.29,far:218.96,single:'east'},
  {id:'A65',end:1,pair:0,roads:3,midpoint:true,near:173.01,far:196.66,single:'west'}
]

export const grantToe=168.38,grantHeel=132.74
export const endToe=112.9,endHeel=152.45,endK75=128.77
type Liberty={grant:number;grantEnd:number;grantWidth:number;grantHalf:number
  terminal?:number;terminalHalf:number;terminalWidth:number;last:number;dir:number}
const cache=new WeakMap<Course,Liberty>()

function corridor(c:Course){
  if(c.line.code!=='NYCA'&&c.line.code!=='NYCA2')return
  const known=cache.get(c)
  if(known)return known
  const find=(id:string)=>c.scenery.find(s=>s.nyc?.id===id)
  const g=find('A57'),h=find('A59'),t=find('A65'),a=find('A64')
  if(!g||!h)return
  const q:Liberty={dir:c.dir,grant:g.d,grantHalf:g.half,grantEnd:Math.abs(g.d-h.d)-h.half,
    grantWidth:Math.abs(g.nyc!.decks!.rails[1]),terminal:t?.d,terminalHalf:t?.half??0,
    terminalWidth:Math.abs(t?.nyc?.decks?.rails[1]??0),last:t&&a?Math.abs(t.d-a.d)-a.half:0}
  cache.set(c,q)
  return q
}

export function libertyCuts(c:Course,cuts:number[]){
  const q=corridor(c)
  if(!q)return
  for(const v of [grantToe,grantHeel])cuts.push(q.grant+c.dir*v)
  if(q.terminal!==undefined)for(const v of [endToe,endHeel,endK75])cuts.push(q.terminal-c.dir*v)
}

export function libertyRows(c:Course,d:number,branch:number){
  const q=corridor(c)
  if(!q)return
  const n=(branch-q.grant)*q.dir
  if(n>q.grantHalf&&n<q.grantEnd){
    // The centre track out of the east portal is K6 from the yard.
    const gap=mix(q.grantWidth,7.72,smoothstep(q.grantHalf,274,(d-q.grant)*q.dir))
    return [0,-gap/2,-gap]
  }
  if(q.terminal===undefined)return
  const v=(q.terminal-branch)*q.dir
  if(v<=q.terminalHalf||v>=q.last)return
  const gap=mix(q.terminalWidth,7.72,smoothstep(q.terminalHalf,319,(q.terminal-d)*q.dir))
  return v>=endHeel?[0,-gap/2,-gap]:[0,-gap]
}

export function grantLead(c:Course,d:number){
  const q=corridor(c)
  if(q){
    const v=(d-q.grant)*q.dir
    if(v>q.grantHalf&&v<grantToe)return q
  }
}

export function endLead(c:Course,d:number){
  const q=corridor(c)
  if(q?.terminal===undefined)return
  const v=(q.terminal-d)*q.dir
  if(v>endToe&&v<endHeel)return q.terminal
}

export function libertyInterstation(c:Course,d:number){
  const q=corridor(c)
  return !!q&&((d-q.grant)*q.dir>q.grantHalf&&(d-q.grant)*q.dir<q.grantEnd||
    q.terminal!==undefined&&(q.terminal-d)*q.dir>q.terminalHalf&&(q.terminal-d)*q.dir<q.last)
}
