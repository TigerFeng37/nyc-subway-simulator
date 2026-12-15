import {SphereGeometry} from 'three'
import {HALF,PI,type Batch,tint} from './geometry.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {exitSign} from './union-signs.ts'
import {flushPanel,postPair} from './nyc-sign-placement.ts'
import {ceramic} from './irt-surfaces.ts'
import {eastAccess,eastColumn,eastUtilities} from './east-midtown.ts'
import {irtOriginal} from './irt-wall.ts'
import {stackedAccess} from './atlas-stacked.ts'
import type {BayContext} from './nyc-bay.ts'
import {mortarLines} from './mortar-lines.ts'
export {irtWall} from './irt-wall.ts'

const iron=0x313533,cream=0xe2decf,bronze=0xb3884f,bay=4.572
const globe=new SphereGeometry(.144,16,10)

// Each cluster has its own centre along the appropriate boarding edge.
// Offset zero is the stop mark at the *middle* of a ten-car train.
// Positive offsets point north. Side halls do not cut a hole in the roof.
export function irtAccess(ctx:BayContext){
  const {b,id,deck,north,labels,fare,y,f,openings}=ctx
  if(id==='629'&&stackedAccess(ctx))return
  const {d,left,right,uptown,inward}=deck
  const center=deck.island?(left+right)/2:inward>0?right-1.27:left+1.27
  const q=accessBay(b,d,center,f,y,north,labels,ctx.plan.site.post)
  const to=(title:string,routes:string)=>wayfinding(b,title,routes,'',true)
  switch(id){
    case '629':case '630':return eastAccess(ctx)
    case '631':{
      const north=exitSign(b,'42 St & Lexington Av')
      const south=wayfinding(b,'Grand Central','S')
      q.stair(63,1,2.32,north)
      q.stair(47,-1,2.36,north)
      q.stair(19,1,2.52,south,q.upper,0,false,'to-901')
      q.elevator(4,1,uptown?'EL206':'EL205')
      q.stair(-6,-1,2.46,south,q.upper,0,false,'to-901')
      q.stair(-30,-1,2.49,to('Flushing Line','7'),3.7,0,true,'to-723')
      q.stair(-46,1,2.45,south,q.upper,0,false,'to-901')
      q.stair(-66,-1,2.41,south,q.upper,0,false,'to-901')
      break
    }
    case '632':
      fare(45,'33 St & Park Av',15.52)
      fare(-51,'32 St & Park Av',9.28)
      break
    case '633':
      fare(18,'28 St & Park Av South',17.64,uptown?undefined:'EL279X')
      break
    case '634':
      fare(7,'23 St & Park Av South',18.26,uptown?'EL298':'EL299')
      fare(-60,'22 St & Park Av South',9.12)
      break
    case '636':
      fare(uptown?-25:34,'Astor Place',17.43)
      break
    case '637':{
      fare(48,'Bleecker St',13.73)
      const connection=to('Broadway–Lafayette St','BDFM')
      q.stair(-28,-1,2.2,connection,3.82,0,true,'to-D21')
      if(uptown)q.escalator(-45,1,'ES300',3.7)
      else q.stair(-45,1,2.2,connection,3.82,0,true,'to-D21')
      fare(-61,'Houston St',11.66)
      break
    }
    case '638':fare(uptown?-41:41,'Spring St',13.89);break
    case '639':{
      const change=to('Broadway & Centre St','NQRWJZ')
      fare(44,'Canal St',16.18,uptown?'EL324':'EL325')
      fare(-44,'Canal St & Lafayette St',12.32)
      q.stair(25,1,2.086,change,3.54,0,true,'R23')
      q.stair(-6,-1,2.086,change,3.54,0,true,'Q01')
      break
    }
    case '640':{
      const south=exitSign(b,'Brooklyn Bridge')
      const north=wayfinding(b,'Centre St','JZ')
      q.stair(66,1,2.42,north,q.upper,0,false,'to-M21')
      q.stair(47,-1,2.41,north,q.upper,0,false,'to-M21')
      q.stair(28,1,2.31,to('Chambers St','JZ'),3.79,0,true,'to-M21')
      q.stair(-13,-1,2.36,south)
      q.elevator(-36,1,uptown?'EL316':'EL315')
      q.stair(-57,-1,2.39,south)
      break
    }
  }
  openings.push(...q.openings)
}

function grab(b:Batch,d:number,x:number,f:number,s:number){
  // Brass return loop on the inboard row of olive columns at 33 St.
  const p=(a:number)=>b.coord(d+.348*Math.sin(a),x+s*.333*Math.cos(a),f+.648)
  const n=12
  for(let i=0;i<n;i++)b.rod('steel',p(-HALF+PI*i/n),p(-HALF+PI*(i+1)/n),.027,bronze)
  for(const k of [-1,1]){
    const a=b.coord(d+k*.299,x,f+.52)
    b.rod('steel',a,p(k*HALF),.027,bronze)
    b.rod('steel',a,b.coord(d+k*.162,x,f+.496),.026,bronze)
  }
}

function ironPier(ctx:BayContext,d:number,x:number,s:number,i:number,paint:number){
  const {b,id,f,y,deck:{panels}}=ctx
  const split=id==='640'||id==='639'
  const level=split?f+1.424:y-.34
  for(const [bottom,top,color] of [[f,level,paint],[level,y-.34,cream]]){
    if(top<=bottom)continue
    const mid=(bottom+top)/2,h=top-bottom
    b.box('column',d,x,mid,.298,h,.044,color)
    for(const k of [-1,1]){
      b.box('column',d,x+k*.151,mid,.039,h,.324,color)
      b.box('paint',d+k*.059,x,mid,.122,h,.039,tint(color,.864))
      for(let v=bottom+.124;v<top;v+=.259)b.rivet(d+k*.0785,x,v,tint(color,1.23),k*HALF)
    }
  }
  b.box('steel',d,x,f+.086,.4,.172,.425,iron)
  b.box('column',d,x,f+.192,.385,.057,.393,paint)
  b.box('column',d,x,y-.465,.393,.252,.421,split?0x9e8461:paint)
  if(id==='632')grab(b,d,x,f,s)
  if(i%2)return
  const name=i%4===2&&panels.alternatePole?panels.alternatePole:panels.pole
  postPair(b,name,d,x,f+1.66,.324,.331)
}

function castPier(ctx:BayContext,d:number,x:number,i:number,paint:number){
  const {b,f,y,id,deck:{panels}}=ctx
  const split=id==='638'?y-.61:f+1.259
  b.pole('column',d,x,(f+split)/2,.162,split-f,paint)
  b.pole('paint',d,x,(y+split-.38)/2,.162,y-.38-split,cream)
  for(const [v,r,h] of [[.044,.231,.088],[.11,.216,.052],[.195,.192,.126],[.274,.199,.034],[.299,.174,.026]])
    b.pole('column',d,x,f+v,r,h,paint)
  for(const [v,r,h] of [[.678,.18,.043],[.612,.209,.072],[.551,.235,.056],[.49,.247,.076]]){
    b.pole('paint',d,x,y-v,r,h,v===.612?0xaca08a:cream)
  }
  b.box('column',d,x,y-.394,.5,.119,.502,cream)
  if(i%2)return
  const key=i%4===2&&panels.alternatePole?panels.alternatePole:panels.pole
  postPair(b,key,d,x,f+1.654,.335,.342)
  for(const k of [-1,1])b.pole('steel',d,x,f+1.65+k*.126,.167,.027,0xa79c89)
}

function tiledPier(ctx:BayContext,d:number,x:number,i:number){
  const {b,id,deck:{panels},f,y}=ctx
  const grand=id==='631',numeric=grand||id==='633'||id==='634'
  const r=grand?.316:id==='636'?.235:.202
  const bottom=f+(grand?.266:.126),top=y-.473
  const shade=grand?0xe6e7e1:id==='634'?0xeae5d9:0xf1ede2
  const tile=ceramic(b,grand?'square':'subway'),mortar=mortarLines(b)
  const trim=grand?0x9b8c76:id==='634'?0x382f30:0x183453
  b.box('column',d,x,(bottom+top)/2,r*2-.019,top-bottom,r*2-.019,shade)
  b.box('steel',d,x,(bottom+f)/2,r*2+.049,bottom-f,r*2+.049,0x474945)
  b.box('paint',d,x,top+.041,2*r+.134,.184,2*r+.135,iron)
  b.box('paint',d,x,top-.092,r*2+.026,.164,r*2+.026,trim)
  b.box('paint',d,x,top-.232,r*2+.012,.028,r*2+.012,trim)
  const twin=i%4===2&&panels.alternatePole?panels.alternatePole:panels.pole
  const w=grand?.432:.325,h=numeric?w*.532:.325
  if(!numeric&&i%2===0)postPair(b,twin,d,x,f+1.658,r*2,w,h)
  for(const k of [-1,1]){
    b.sweep(tile,d-r,d+r,[[x+k*r,bottom,.66],[x+k*r,bottom+.365],[x+k*r,top,.83]],shade,1.2192,.46)
    b.box('paint',d+k*(r-.005),x,(bottom+top)/2,r*2,top-bottom,.013,shade)
    const count=Math.ceil((top-bottom)/.1524)
    // Separate mortar returns on the ends of the piers. Keep the light
    // number tiles flush with the adjacent ceramic.
    for(let j=1;j<count;j++)b.box(mortar,d+k*r,x,bottom+j*.1524,r*2,.0029,.004,0xaba89c)
    for(const side of [-1,1])b.box(mortar,d+k*r,x+side*r*.36,(bottom+top)/2,.0025,top-bottom,.004,0xb1ab9f)
    if(numeric)flushPanel(b,twin,d,x,f+1.658,w,h,k*(r+.009))
    if(grand){
      b.box('paint',d,x+k*(r+.02),top-.105,.045,.052,r*2+.143,0xd0b67b)
      b.box('steel',d+k*(r+.018),x,top-.105,r*2,.052,.044,0xdabe81)
    }
  }
}

export function irtColumn(ctx:BayContext,d:number,x:number,s:number,index:number,signedBay=index){
  const {id,b,f,plan:{site}}=ctx
  const core=irtOriginal(ctx,d)
  const tiled=id==='631'||id==='633'||id==='634'||id==='636'&&!core
  if(id==='629'||id==='630')eastColumn(ctx,d,x,signedBay%2===0)
  else if(tiled)tiledPier(ctx,d,x,signedBay)
  else if(core&&id!=='632'&&id!=='640'&&id!=='639')castPier(ctx,d,x,signedBay,site.post)
  else ironPier(ctx,d,x,s,signedBay,site.post)
  const r=id==='631'?.347:id==='632'?.36:.24
  ctx.blocks.push({a:d-r,z:d+r,l:x-r,r:x+r})
  b.face('shadow',d,x,f+.014,r*5.5,r*5.5,0,0xffffff,-HALF)
  return true
}

export function irtDetails(ctx:BayContext){
  const {b,id,y,deck,openings}=ctx
  const {left:l,right:r,a,z,inward:s}=deck
  const x=deck.island?(l+r)*.5:(s>0?r:l)-s*.75
  if(id==='629'||id==='630')eastUtilities(ctx)
  const warm=id==='632'
  const duct=id==='631'
  for(let d=a;d<z;d+=bay){
    const end=Math.min(d+bay,z)
    if(end-d<.31)continue
    const u=(end+d)/2
    if(openings.some(o=>d<o.z+.06&&end>o.a-.06&&x>o.l-.62&&x<o.r+.62))continue
    if(warm){
      b.pole('column',u,x,y-.373,.023,.539,iron)
      b.pole('paint',u,x,y-.647,.164,.068,0x473f2c)
      b.place(globe,'strip',u,x,y-.704,1,.94,1,0xffcd7d)
      b.face('reflection',u,x,y-.85,.833,.837,0,0xffd389,HALF)
    }else{
      if(duct){
        b.sweep('column',d,end,[[x-.592,y-.26],[x-.592,y-.53],[x+.59,y-.53],[x+.59,y-.26]],0x605d55)
        for(let j=0;j<8;j++)b.box('rubber',u,x+(j-3.5)*.104,y-.54,.063,.024,.726,iron)
      }
      for(const k of duct?[-.49,.49]:[0]){
        const w=duct?.113:.147,length=end-d-.097,v=duct?y-.581:y-.412
        b.box('column',u,x+k,v+.072,w+.097,.145,length,0x434341)
        for(const t of [-1,1])b.box('strip',u,x+k+t*w*.271,v,w*.414,.046,length-.031,0xfff9ea)
        b.face('reflection',u,x+k,v-.031,.464,length,0,0xffefe0,HALF)
      }
    }
  }
}
