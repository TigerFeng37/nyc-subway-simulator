// Portions of the former Williamsburg Bridge streetcar terminal remain
// visible beyond the southernmost subway track. Model a receding section
// of its concrete loops, broken low platforms and steelwork in the shade.
import {weatheredRail} from './rail-oxide.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Line} from './hub-plan.ts'
import {atlasWall} from './atlas-wall.ts'
import {HALF,random,type Batch} from './geometry.ts'

function loops(b:Batch,a:number,z:number,x:number,f:number,s:number){
  const count=4,origin=(a+z)/2
  for(let j=0;j<count;j++){
    const d=origin+s*(j-1.5)*(z-a)*.23
    const pos=(k:number,t:number,h:number)=>{
      const u=t*Math.PI,r=10.8+k*.719
      return b.coord(d+s*r*Math.cos(u),x-s*(1.164+r*Math.sin(u)),f+h)
    }
    for(let n=0;n<23;n++){
      for(const k of [-1,1])b.rod(weatheredRail(b.kit),pos(k,n/23,.097),pos(k,(n+1)/23,.097),.049,0xdab9a0,.061)
      b.rod('column',pos(-1,n/23,.053),pos(1,n/23,.053),.043,0x393129,.163)
      b.rod('column',pos(0,n/23,3.548),pos(0,(n+1)/23,3.548),.017,0x282523)
    }
  }
}

export function trolleyWall(_line:Line,ctx:BayContext,x:number,s:number,a:number,z:number){
  if(ctx.id!=='M18')return false
  const {b,north,y,f,deck}=ctx
  const east=b.course.line.code==='NYCM'?-north:north
  if(s*east>0)return false
  const d=(v:number)=>deck.d+east*v
  const v1=d(-28.864),v2=d(71.724)
  const lo=Math.min(v1,v2),hi=Math.max(v1,v2)
  atlasWall(ctx,x,s,a,lo)
  atlasWall(ctx,x,s,hi,z)
  const center=(lo+hi)/2,span=hi-lo,depth=17.483
  const level=f-.886
  const at=(u:number)=>x-s*u
  b.box('cement',center,at(depth/2),level-.095,depth,.19,span,0x363126)
  b.box('base',center,at(depth/2),y-.104,depth,.208,span,0x332e26)
  b.box('rubber',center,at(depth),level+2.17,.239,4.74,span,0x151716)
  b.box('base',center,x,level+.306,.54,.629,span,0x645f53)
  b.box('base',center,x,y-.368,.476,.736,span,0x554d41)
  for(const end of [lo,hi])b.box('cement',end,at(depth/2),level+2.17,depth,4.74,.19,0x483e33)
  const rng=random(18135)
  const n=Math.round(span/4.572),pitch=span/n
  for(let i=0;i<=n;i++){
    const d=lo+pitch*i
    b.box('column',d,at(depth/2),y-.407,depth,.448,.212,0x403827)
    b.box('column',d,at(depth/2),y-.629,depth,.062,.387,0x33291f)
    for(let j=0;j<4;j++){
      const u=at(.064+4.527*j)
      const shade=j>1?0x302c24:0x413b32
      b.box('column',d,u,level+2.04,.388,4.08,.136,shade)
      for(const k of [-1,1])b.box('column',d,u+k*.169,level+2.04,.061,4.08,.416,shade)
      b.box('column',d,u,y-.828,.498,.439,.731,shade)
      b.box('cement',d,u,level+.201,.463,.422,.497,0x463f31)
      if(!j)for(const h of [.57,1.62,2.58])for(const k of [-1,1])
        b.box('steel',d+k*.144,u+s*.216,level+h,.018,.042,.042,0x76634b)
    }
    if(i===n)continue
    for(const k of [-1,1]){
      const l=b.coord(d,at(1.344+k*.086),y-.891)
      const m=b.coord(d+pitch*.5,at(1.524+k*.086),y-1.181-rng()*.591)
      const r=b.coord(d+pitch,at(1.344+k*.086),y-.891)
      for(const [p,q] of [[l,m],[m,r]])b.rod('rubber',p,q,.017,0x161716)
    }
    if(i%4===2){
      b.box('column',d+1,at(3.702),y-.841,2.15,.122,.354,0x53452f)
      b.box('base',d+1,at(3.702),y-.928,1.984,.044,.262,0xc89f62)
      b.face('reflection',d+1,at(3.702),y-.947,2.361,.447,0,0xa47442,HALF)
    }
    if(i%6===2||i%6===3)b.box('cement',d+pitch/2,at(3.335),level+.178,4.689,.362,pitch,0x514a3d)
  }
  for(const h of [.893,1.617,3.433])b.pipe('column',lo,hi,x+s*.2,level+h,.036,0x423126)
  for(const u of [2.107,4.49,7.31])b.pipe('column',lo,hi,at(u),y-.714,.072,0x352d26)
  for(let i=0;i<97;i++){
    const w=rng()*.14+.082
    b.box('cement',lo+rng()*span,at(.831+rng()*12.244),level+w*.25,w,.5*w,.746*w,0x635c4e)
  }
  loops(b,lo,hi,x,level,s)
  return true
}
