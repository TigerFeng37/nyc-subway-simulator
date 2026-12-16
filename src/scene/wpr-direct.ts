import type {BayContext} from './nyc-bay.ts'
import type {Axis} from './outdoor-frame.ts'
import {concourse,stationBooth} from './outdoor-concourse.ts'
import {gateLine} from './outdoor-vestibule.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {rotors,vendor} from './jerome-steel.ts'
import {exitStreets} from './nyc-sign-exits.ts'
import {gateArrow,controlEntry,plate,label} from './union-signs.ts'
import {spruce,cream,red,wprStreet} from './wpr-plan.ts'
import {edge,wprHouse,porch,door,doorWidth,depth,liftSide,type Porch} from './wpr-ports.ts'
import {parapets,simpson} from './wpr-porch.ts'
import {queenAnne} from './wpr-gable.ts'
import {light} from './wpr-windows.ts'

function wainscot(a:Axis,d:number,x:number,w:number,top:number,color:number){
  const {box,b}=a
  box(exteriorSkin(b,'siding'),d,x,top/2,w,top,.123,color)
  for(const h of [.122,.854,top-.079])box('column',d,x,h,w+.077,.11,.194,spruce)
  const n=Math.max(1,Math.round(w/1.114))
  for(let i=0;i<=n;i++)box('column',d,x+w*(i/n-.5),top/2,.091,top,.185,spruce)
}

// Two leaves from each pair remain open, perpendicular to their frame.
// A radiator fills the alcove once occupied by a small cast iron stove.
function platform(ctx:BayContext,a:Axis,q:Porch){
  const {b,id}=ctx,{box,sign}=a
  const title=gateArrow(b,exitStreets[id],0,!!q.lift)
  const low=door-doorWidth/2,high=door+doorWidth/2
  wainscot(a,0,0,low*2,3.457,spruce)
  for(let j=-6;j<=6;j++){
    box('steel',.373,j*.089,.476,.066,.73,.241,0x665f54)
  }
  for(const y of [.157,.831])box('steel',.245,0,y,1.254,.075,.099,0x675e50)
  for(const s of [-1,1]){
    const center=s*door
    wainscot(a,0,s*(porch+high)/2,porch-high,3.457,spruce)
    lightShifted(ctx,q,s)
    box('column',0,center,2.938,doorWidth,.971,.153,spruce)
    for(const k of [-1,1]){
      box('glass',0,center+k*.694,3.16,1.275,.396,.211,0x9eb2b1)
      box('column',0,center+k*doorWidth*.5,1.226,.161,2.452,.194,spruce)
    }
    box('rubber',-.121,center,2.661,doorWidth-.151,.413,.144,0x151815)
    sign(title,-.197,center,2.662,doorWidth-.205,.389,-1)
    const x=s*(high-.069)
    box('paint',.732,x,.449,.127,.868,1.322,spruce)
    box('glass',.733,x,1.591,.078,1.415,1.189,0xb7d3d7)
    for(const d of [.087,1.374])box('column',d,x,1.156,.156,2.311,.089,spruce)
    for(const y of [.885,2.302])box('column',.736,x,y,.153,.085,1.363,spruce)
    box('chrome',.771,x-s*.12,1.02,.074,.079,1.122,0xb3aea1)
  }
  box('rubber',-.132,0,1.44,1.292,.743,.143,0x1a1b1d)
  a.sign(ctx.deck.panels.name,-.216,0,1.453,1.239,.527,-1)
}

function lightShifted(ctx:BayContext,q:Porch,k:number){
  const {id,deck}=ctx,s=deck.uptown?1:-1
  const {out}=concourse(ctx,0),d=q.d+k*(porch+door+doorWidth/2)*.5
  const a=out(d,edge(id,s)-.089*s,s)
  light(a,id,(k>0?1:0)+(s>0?2:0),2,2.201,1.056,2.653)
}

function endWall(ctx:BayContext,q:Porch,s:number,k:number){
  const {id}=ctx
  const {along}=concourse(ctx,0),x=edge(id,s)
  const lift=q.lift&&k===liftSide(q)
  const a=along(q.d+k*porch,x+s*depth/2,k)
  const {box}=a
  // Positive longitudinal displacement here faces the sidewalk stairs.
  const panel=(u:number,v:number)=>{
    const w=v-u
    if(w>.02)wainscot(a,0,(depth/2-(u+v)/2)*s*k,w,3.469,cream)
  }
  const door=(u:number,v:number)=>{
    const p=(depth/2-(u+v)/2)*s*k
    box('paint',0,p,2.991,v-u,1.004,.154,spruce)
    for(const k of [-1,1])box('glass',0,p+k*(v-u)*.242,3.123,(v-u)*.432,.442,.195,0xadbfbb)
    for(const r of [-1,1])box('column',0,p+r*(v-u)/2,1.279,.136,2.558,.181,spruce)
  }
  if(lift){panel(0,.726);door(.726,3.637);panel(3.637,depth)}
  else if(q.steps.some(([d,,t])=>(t||Math.sign(d-q.d))===k)){
    panel(0,4.932);door(4.932,7.641);panel(7.641,depth)
  }else panel(0,depth)
}

function bay(ctx:BayContext,s:number,q:Porch){
  const {b,id}=ctx,{along,out}=concourse(ctx,0)
  const a=out(q.d,edge(id,s),s),{box,sign}=a
  const street=wprStreet(id),w=2*porch
  box('column',depth*.5,0,-.393,w,.463,depth+.023,spruce)
  box(id==='217'?'cement':exteriorSkin(b,'board'),depth*.5,0,-.092,w,.192,depth+.056,id==='217'?0xada79e:0xa8835f)
  for(const k of [-1,1]){
    endWall(ctx,q,s,k)
    const mid=k*(porch+1.792)*.5
    box('paint',depth,mid,.532,porch-1.79,1.063,.161,spruce)
    for(let n=0;n<5;n++){
      const x=mid+(n-2)*.83
      box('glass',depth,x,1.83,.739,1.764,.098,0x9eb7b2)
      box('column',depth,x+.41,1.768,.095,1.912,.143,spruce)
      box('column',depth,x,2.176,.824,.066,.147,spruce)
      box('column',depth,x,3.085,.844,.749,.152,spruce)
    }
    for(const y of [.143,1.022,2.723,3.357])box('paint',depth,mid,y,porch-1.686,.112,.222,cream)
    for(const u of [1.51,depth-1.027]){
      box('column',u,k*(porch-.383),-street/2,.463,street,.405,spruce)
      box('cement',u,k*(porch-.383),.224-street,.922,.459,.916,0x867e64)
      box('steel',u,k*(porch-.383),-.728,.672,.185,.673,0x626454)
    }
    b.rod('column',a.at(depth*.5,k*(porch-.37),-.547),
      a.at(depth*.5,-k*(porch-.37),.722-street),.062,spruce,.124)
  }
  platform(ctx,a,q)
  queenAnne(a)
  const text=exitStreets[id],unstaffed=id==='220'&&s>0
  const gate=out(q.d,edge(id,s)+4.583*s,s)
  if(unstaffed)rotors(gate,w,text,2)
  else gateLine(gate,0,0,w,3,controlEntry(b,'25'),gateArrow(b,text,0,!!q.lift),2.35)
  if(s<0||id==='216'){
    stationBooth(a,6.607,-3.38,spruce)
  }
  vendor(a,depth-.422,2.832)
  const old=plate(b,'wpr-fascia-'+id+'-'+s,971,128,(p,w,h)=>{
    p.fillStyle='#17493e';p.fillRect(0,0,w,h)
    p.strokeStyle='#ccbd90';p.lineWidth=4;p.strokeRect(8,8,w-16,h-16)
    label(p,s>0?'UPTOWN':'DOWNTOWN',w/2,69,91,w-68,'#eee3c7','center')
  })
  box('column',depth+1.04,0,2.921,3.438,.515,.138,red)
  sign(old,depth+1.117,0,2.921,3.321,.446,1)
  for(const k of [-1,1])along(q.d+k*porch,edge(id,s)+depth*s/2,k)
    .box('column',0,0,-.532,depth,.394,.384,spruce)
  parapets(ctx,s,q)
  simpson(ctx,q,s)
}

export function houseReturns(ctx:BayContext){
  const {id,deck}=ctx,s=deck.uptown?1:-1
  const q=wprHouse(id,s),cuts:number[][]=[]
  if(!q)return cuts
  const {at}=concourse(ctx,0)
  bay(ctx,s,q)
  const pair=(a:number,z:number)=>cuts.push([at(a),at(z)].sort((a,b)=>a-b))
  pair(q.d-porch,q.d+porch)
  for(const k of [-1,1]){
    if(q.lift&&liftSide(q)===k)continue
    if(q.steps.some(([d,,t])=>(t||Math.sign(d-q.d))===k))pair(q.d+k*porch,q.d+k*(porch+2.449))
  }
  if(id==='219'&&s>0)pair(-14.903,-12.609)
  return cuts
}
