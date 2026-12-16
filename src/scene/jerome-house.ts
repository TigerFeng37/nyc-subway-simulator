// Undertrack entrances on the River / Jerome Avenue elevated railway.
// All three houses at 170 Street sit on the same level, with open air
// between the pair of Macombs Road exits and the staffed crossover.
import {atlasGround} from '../nyc-atlas.ts'
import type {BayContext} from './nyc-bay.ts'
import {concourse,enclosedHall,paidGate,stationBooth} from './outdoor-concourse.ts'
import {entryBoard,streetLift} from './outdoor-vestibule.ts'
import {gateArrow,plate,transferFace} from './union-signs.ts'
import {platformLifts} from './jerome-lifts.ts'
import {bars,bents,stairs,vendor} from './jerome-steel.ts'
import {cream,drop,green,iron,jeromeExit,macombs,riverExit} from './jerome-plan.ts'
import {gallery,pairedWindows} from './jerome-windows.ts'

const trim={base:cream,color:green,pane:0x8daeba}

function river(ctx:BayContext){
  const {out,rect}=concourse(ctx,drop),{b}=ctx
  const doors:[number,number,number][]=[[-1,16.94,2.522],[-1,31.97,2.522],[1,16.66,2.522],[1,32.25,2.522]]
  const east=8.744
  const wells=doors.filter(([s])=>s===1).map(([,d,w])=>rect(d-w/2,d+w/2,east,11.47))
  enclosedHall(ctx,drop,{...trim,start:3.92,end:44.62,left:-12.63,right:11.414,door:doors,color:iron},wells)
  for(const [i,[s,d]] of doors.entries()){
    const x=s>0?east:-12.63
    const width=[22.46,22.39,17.41,17.04][i]-Math.abs(x)
    stairs(ctx,out(d,x,s),width,2.266)
    if(s<0)continue
    paidGate(out(d,7.287),3.109,1,'167 Street','4',gateArrow(b,riverExit,0,false))
    for(const k of [-1,1]){
      const a=out(d+k*1.529,9.361)
      a.box('paint',0,0,1.316,.098,2.651,4.134,cream)
      for(const h of [.098,.914,2.405])a.box('column',0,0,h,.126,.103,4.144,iron)
    }
  }
  // West entrance has the full booth and the bank of tripod gates.
  const gate=out(25.266,-8.372,-1)
  paidGate(gate,8.618,2,'167 Street','4',gateArrow(b,riverExit,0,false))
  for(const x of [-1.834,-.847,.138])vendor(gate,3.971,x)
  stationBooth(out(19.829,-7.226),0,0,green)
  for(const [d,w] of [[16.06,5.196],[32.259,5.368]])bars(out(d,-8.372),w)
  gallery(ctx)
  bents(ctx,[6.471,18.846,30.178,42.475],6.083,12.658)
}

function macombsRoad(ctx:BayContext,s:number){
  const {along}=concourse(ctx,drop)
  const x=s*8.932,head=s>0?9.91:-11.913
  const edge=s>0?12.423:13.543
  enclosedHall(ctx,drop,{...trim,start:34.192,end:53.142,left:s>0?5.46:-edge,
    right:s>0?edge:-5.46,door:[],openEnd:1})
  paidGate(along(48.636,x),6.926,2,'170 Street','4',gateArrow(ctx.b,macombs,0,false))
  if(s<0)bars(along(48.636,-12.972),1.142)
  for(const side of [-1,1]){
    const end=s===side?s*edge:s*5.46,post=head+side*1.236
    const a=along(53.142,(end+post)/2)
    bars(a,Math.abs(end-post),2.627)
  }
  stairs(ctx,along(53.142,head),s>0?9.738:9.788,2.314)
}

function jerome(ctx:BayContext){
  const {out,rect,along,h}=concourse(ctx,drop),{b}=ctx
  const publicLift=13.249
  const low=atlasGround(ctx.id)-h
  const wells=[rect(-23.524,-13.386,9.374,11.803),rect(-21.879,-13.386,-11.803,-9.374)]
  const lift=rect(-12.549,-9.91,11.919,14.589)
  enclosedHall(ctx,drop,{...trim,start:-24.556,end:11.566,left:-12.014,right:14.713,door:[]},[...wells,lift])
  for(const s of [-1,1]){
    const board=gateArrow(b,jeromeExit,0,true)
    paidGate(out(-11.412,s*8.633,s),4.873,s>0?2:3,'170 Street','4',board)
    bars(along(-8.972,s*10.224),3.139)
    const x=s*10.588
    stairs(ctx,along(-13.386,x,-1),s>0?10.034:8.449,2.206,s>0)
    for(const k of [-1,1]){
      const a=along(-18.775,x+k*1.216)
      a.box('column',0,0,.539,.103,1.073,10.784,green)
      a.box('steel',0,0,1.079,.143,.092,10.819,iron)
    }
    macombsRoad(ctx,s)
  }
  stationBooth(out(-7.74,-7.32),0,0,green)
  vendor(out(-11.412,-8.633,-1),3.025,1.244)
  // EL506 serves the unpaid southeast corner. Its upper door faces the
  // new passage directly beyond the eastern gate and the street flight.
  streetLift(out(-11.23,publicLift),0,0,low,0,'EL506',entryBoard(b,'170 Street','4',true),jeromeExit)
  bars(along(-8.972,13.177),2.923)
  platformLifts(ctx)
  pairedWindows(ctx)
  bents(ctx,[-21.749,-10.161,-.142,9.187,36.416,46.734],6.209,11.998)
}

export function jeromeHouse(ctx:BayContext){
  const {along}=concourse(ctx,drop),{b}=ctx,riverAv=ctx.id==='413'
  if(riverAv)river(ctx)
  else jerome(ctx)
  // Across the 4 tracks the terminating directions are identical at
  // both stops. Labels face riders emerging from either exit.
  const way=(where:string,side:number)=>plate(b,'jerome-'+where+'-'+side,1129,196,
    transferFace(where,'4',side))
  for(const d of riverAv?[16.762,32.334]:[-12.367,-1.403]){
    const a=along(d,0)
    for(const s of [-1,1]){
      const u=along(d,s*2.474)
      u.box('rubber',0,0,2.378,3.262,.435,.113,iron)
      const title=s>0?'Woodlawn':'Manhattan & Brooklyn'
      for(const k of [-1,1])u.sign(way(title,-k*s),k*.061,0,2.378,3.193,.414,k)
      for(const k of [-1,1])a.box('steel',0,s*2.474+k*1.335,2.644,.035,.158,.034,iron)
    }
  }
}
