import type {BayContext} from './nyc-bay.ts'
import {accessBay} from './union-stairs.ts'
import {guard} from './atlas-stack-stairs.ts'
import {reveal} from './atlas-service-stairs.ts'
import {label,plate} from './union-signs.ts'
import {DoubleSide,MeshStandardMaterial} from 'three'
import {canvasMap} from './materials.ts'
import {HALF,type Batch} from './geometry.ts'

// Original IND chain-link screen between the public and paid walks.
export function partition(b:Batch,a:number,z:number,x:number,f:number,h:number){
  const key='queens-division-wire'
  b.ownSign(key)
  if(!b.kit.has(key)){
    const map=b.kit.keep(canvasMap(640,640,(p,w,h)=>{
      p.lineWidth=3.25;p.strokeStyle='#909590';p.beginPath()
      for(let i=-w;i<=w;i+=32){
        p.moveTo(i,0);p.lineTo(i+w,h)
        p.moveTo(i,h);p.lineTo(i+w,0)
      }
      p.stroke()
    }))
    b.kit.set(key,new MeshStandardMaterial({map,side:DoubleSide,alphaTest:.33,metalness:.49,roughness:.566}))
  }
  const n=Math.max(1,Math.round((z-a)/2.79)),w=(z-a)/n
  for(let j=0;j<=n;j++){
    const d=a+w*j
    b.box('steel',d,x,f+h/2,.065,h,.079,0x656d68)
    b.box('column',d,x,f+.081,.133,.162,.154,0x4d5751)
    if(j<n)b.face(key,d+w/2,x,f+h/2,w,h-.123,HALF)
  }
  // Keep the top and bottom rails in the plane of the wire on curves.
  for(const y of [.086,h-.089,h-.231])for(let j=0;j<n;j++)
    b.box('steel',a+w*(j+.5),x,f+y,.069,.059,w+.021,0x737c75)
}

export function closedStair(ctx:BayContext,closed:number,rise:number,roof:number,span:number,side:number){
  const {b,deck,north,labels,plan:{site},blocks,f,y}=ctx
  const mid=(deck.left+deck.right)/2
  const bank=accessBay(b,deck.d,mid,f,y,north,labels,site.post,false,false,false,true)
  bank.stair(closed,1,span,'',rise,side)
  const o=bank.openings[0]
  ctx.openings.push(o)
  reveal(ctx,o,y,f+rise)
  guard({...ctx,f:f+rise,y:f+rise+roof},o)
  blocks.push({a:o.a-.169,z:o.z+.169,l:o.l-.018,r:o.r+.018})
  const edge=north>0?o.a:o.z,center=mid+north*side
  const sign=plate(b,ctx.id==='F07'?'puritan-closed':ctx.id==='G12'?'newtown-closed':'sutphin-closed',486,157,(p,w,h)=>{
    p.fillStyle='#10171a';p.fillRect(0,0,w,h)
    p.fillStyle='#bd3d2d';p.fillRect(0,0,w,14)
    label(p,'No entry',w/2,h*.528,88,w-52,'#ffffff','center')
  })
  for(let j=0;j<=15;j++)b.box('column',edge,o.l+j*span/15,f+1.347,.042,2.694,.064,0x37584b)
  for(const h of [.196,1.129,2.614])b.box('column',edge,center,f+h,span,.068,.124,0x365549)
  b.box('base',edge-north*.079,center,f+1.672,1.127,.364,.052,0x191b1a)
  b.face(sign,edge-north*.108,center,f+1.672,1.118,.36,north>0?0:Math.PI)
}
