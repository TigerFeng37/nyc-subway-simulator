import type {BayContext} from './nyc-bay.ts'
import {HALF} from './geometry.ts'
import {fence} from './outdoor-walls.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {feast,oldName,parkPanel} from './corona-art.ts'
import {type Canopy,bay,green,cream,coal} from './corona-plan.ts'

export function screens(ctx:BayContext,site:Canopy){
  const {b,f,deck,north}=ctx
  const {inward:k,left,right,d}=deck
  const x=(k>0?right:left)-k*.066
  const {id}=site
  const rebuilt=id==='705'||id==='709'||id==='711'||id==='713'||id==='706'&&deck.slot===1
  const c=rebuilt?green:site.color
  const half=bay*site.span,a=d-half,z=d+half
  deck.rearScreen={a,z,face:x-k*(rebuilt?.0165:0),end:x-k*.052}
  const glass=exteriorSkin(b,'glass-block')
  const side=k>0?-HALF:HALF
  const panel=(u:number,y:number,w:number,key:string)=>{
    b.box('paint',u,x-k*.072,y,.084,.482,w,coal)
    b.face(key,u,x-k*.123,y,w-.031,.456,side)
  }
  for(const j of [-1,1]){
    const p=j<0?deck.a:z,q=j<0?a:deck.z
    const color=id==='708'?cream:c
    fence(b,p,q,x,f,rebuilt?1.937:1.196,color,rebuilt)
    if(rebuilt)b.box('column',(p+q)/2,x,f+.653,.078,.076,q-p,color)
    const u=(p+q)/2
    b.box('paint',u,x,f+1.597,.151,.571,3.783,color)
    panel(u,f+1.597,3.608,deck.panels.name)
    if(!rebuilt)for(const t of [-1,1])b.box('column',u+t*1.745,x,f+.969,.082,1.941,.092,color)
    if(id==='708')b.face(oldName(b),u,x+k*.079,f+1.597,3.666,.488,-side)
  }
  const h=3.406
  const count=Math.round((z-a)/1.277)
  const pitch=(z-a)/count
  const finish=exteriorSkin(b,'tin')
  const cut=id==='705',group=cut?2:4
  const starts=cut?[12,43,76]:id==='709'?[10,42,74]:[]
  for(let i=0;i<count;i++){
    const u=d+north*((i+.5)*pitch-half)
    const lo=u-pitch/2,hi=u+pitch/2
    const p=(u-d)*north
    const window=id==='708'&&Math.abs(Math.abs(p-site.mid)-14.63)<3.712
    const j=starts.findIndex(a=>i>=a&&i<a+group)
    const mullion=u-north*pitch/2
    if(!cut||j<0||starts[j]===i)b.box('column',mullion,x,f+h/2,.108,h,.064,c)
    if(j>=0){
      const lower=cut?.138:.832,upper=cut?3.21:3.046
      for(const [low,high] of [[0,lower],[upper,h]])
        b.box('base',u,x,f+(low+high)/2,.033,high-low,pitch,0xe0decf)
      if(starts[j]===i){
        const index=j+deck.slot!*3,w=pitch*group,v=mullion+north*w/2
        const face=cut?parkPanel(b,index):feast(b,index)
        b.face(face,v,x,f+(lower+upper)/2,w,upper-lower,side)
        for(const y of [lower,upper])b.box('column',v,x,f+y,.094,.071,w,c)
      }
      continue
    }
    if((id==='711'||id==='713')&&(i%14===1||i%14===8))
      b.sweep(exteriorSkin(b,'wire'),lo,hi,[[x,f+.081],[x,f+3.297]],0x56675d,1.096)
    else if(!rebuilt)b.sweep(window?glass:finish,lo,hi,[[x,f],[x,f+h]],window?0xcbcab5:cream,1.524)
    else b.box('base',u,x,f+h/2,.033,h,pitch,0xe0decf)
    if(cut)b.box('column',u,x,f+.771,.109,.098,pitch,c)
    if(i%16===5&&i+2<count)panel(u,f+2.473,3.664,deck.panels.name)
  }
  b.box('column',d+north*half,x,f+h/2,.108,h,.064,c)
  for(const y of cut?[.082,3.29]:[.082,.771,3.29])b.box('column',d,x,f+y,.109,.098,z-a,c)
}
