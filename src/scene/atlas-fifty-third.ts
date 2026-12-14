// Three shallow shells on East 53 Street, over the island and the two
// dark track channels. The paired built-up bents carry glazed 6 riders'
// directions near the elevator. The track wall has no colored tile band.
import type {BayContext} from './nyc-bay.ts'
import {HALF,type Batch,type ProfilePoint} from './geometry.ts'
import {plate,arrow,label} from './union-signs.ts'
import {dot} from './nyc-sign-graphics.ts'
import {postPair} from './nyc-sign-placement.ts'
import {slab} from './atlas-sas-layout.ts'

export const fiftyThirdRise=.19
const spring=-.405,post=2.283,red=0x992e29,rivet=0xb14b3c
type Extent={left:number;right:number}
export function indLift(bounds:Extent,x:number){
  const h=(bounds.right-bounds.left)/2,mid=bounds.left+h
  const t=Math.abs(x-mid)
  if(t<=post)return spring+(fiftyThirdRise-spring)*(1-(t/post)**2)
  return -.217+.273*(1-((t-post)/(h-post)*2-1)**2)
}

export function indRoof(ctx:BayContext){
  const {b,y,plan,deck,openings}=ctx
  const mid=(deck.left+deck.right)*.5
  const holes=openings.filter(q=>q.opening!=='down')
  const {a,z,left,right}=plan
  const at=(x:number)=>y+indLift(plan,x)
  for(const [l,r,core] of [[left,mid-post,0],[mid-post,mid+post,1],[mid+post,right,0]]){
    const count=core?24:12
    slab({a,z,l,r},holes,(a,z,u,v)=>{
      const head=(x:number)=>x===l||x===r?y+(core?spring:-.217):at(x)
      const points:ProfilePoint[]=[[u,head(u)]]
      for(let i=1;i<count;i++){
        const x=l+(r-l)*i/count
        if(x>u+.002&&x<v-.002)points.push([x,head(x)])
      }
      points.push([v,head(v)])
      b.sweep(core?'cement':'liner',a,z,points,core?0xeee8d8:0x504b45,2.4384)
    })
  }
  for(const s of [-1,1]){
    const x=mid+s*post
    slab({a,z,l:x-.118,r:x+.118},holes,(a,z,u,v)=>{
      b.box('column',(a+z)/2,(u+v)/2,y-.293,v-u,.348,z-a,0x544039)
      b.box('steel',(a+z)/2,(u+v)/2,y-.504,v-u,.106,z-a,0xe5dfcd)
    })
    const light=mid+s*.951
    slab({a,z,l:light-.133,r:light+.133},holes,(a,z,l,r)=>{
      if(r-l<.237||z-a<.6)return
      const yp=at(light)
      b.box('column',(a+z)/2,light,yp-.15,.252,.301,z-a,0x433a34)
      const n=Math.ceil((z-a)/2.286),span=(z-a)/n
      for(let i=0;i<n;i++){
        const d=a+(i+.5)*span
        for(const k of [-1,1])b.box('lamp',d,light+k*.053,yp-.332,.087,.058,span-.052,0xfffcee)
        b.face('reflection',d,light,yp-.37,.694,span,0,0xffefc6,HALF)
      }
    })
    for(const offset of [1.533,1.624]){
      const x=mid+s*offset
      slab({a,z,l:x-.045,r:x+.045},holes,(a,z,l,r)=>{
        if(r-l>.08)b.pipe('column',a,z,x,at(x)-.071,.04,0xb8b3a7)
      })
    }
  }
}

function six(b:Batch){
  return plate(b,'atlas-53-uplink',420,588,(p,w,h)=>{
    p.fillStyle='#111316';p.fillRect(0,0,w,h)
    arrow(p,w/2,151,92)
    dot(p,w/2,418,132,'#00933c')
    label(p,'6',w/2,423,216,190,'white','center')
  })
}

export function indPosts(ctx:BayContext){
  const {b,deck,north,f,y,blocks,openings}=ctx
  const mid=(deck.left+deck.right)/2
  const lift=openings.find(q=>!q.rise)
  const axis=lift?(lift.a+lift.z)/2:deck.d
  const h=y-f-.467
  for(let i=-23;i<=23;i++){
    const d=axis+i*4.572*north
    if(d<deck.a+.476||d>deck.z-.476)continue
    for(const s of [-1,1]){
      const x=mid+s*post
      if(openings.some(q=>d>q.a-1.21&&d<q.z+1.21&&x>q.l-.479&&x<q.r+.479))continue
      blocks.push({a:d-.215,z:d+.215,l:x-.21,r:x+.21})
      b.box('column',d,x,f+h/2,.096,h,.327,red)
      for(const k of [-1,1]){
        b.box('column',d+k*.152,x,f+h/2,.334,h,.045,red)
        b.box('column',d,x+k*.126,f+h/2,.045,h,.286,0x7a2725)
        for(let v=.289;v<h-.07;v+=.17)for(const a of [-.104,.104])
          b.rivet(d+k*.178,x+a,f+v,rivet,k>0?Math.PI:0,.021,.014)
      }
      b.box('column',d,x,f+.07,.422,.14,.399,0x742822)
      if(i%2===0)postPair(b,deck.panels.pole,d,x,f+1.721,.352)
      else if(lift&&Math.abs(i)<=5){
        const marker=six(b)
        postPair(b,k=>k===Math.sign(i)*north?marker:deck.panels.pole,d,x,f+1.815,.352,.321,.406)
      }
    }
  }
  if(lift){
    const d=lift.a-.412
    b.box('base',d,mid,f+.009,2.126,.015,.187,0x343632)
    for(let i=-23;i<=23;i++)b.box('steel',d,mid+i*.044,f+.019,.016,.008,.174,0x777572)
  }
}
