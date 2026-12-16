import {enamel,inox} from './hudson-yard-finish.ts'
import {PI,type Batch} from './geometry.ts'
import {porcelain} from './bmt-ceramic.ts'
import {member} from './outdoor-frame.ts'
import {cap,repeat,steel,shine,light,dark} from './hudson-yard-plan.ts'

const rib=0x93969a
const cove=1.096

// The lower hall and the diagonal tunnels have the same tripartite
// porcelain panels. The soffit clips the top of each ellipse. A louvered
// light follows the joint between porcelain and stainless steel.
function profile(radius:number,t:number){
  const a=t*PI/2
  return {x:radius-2.563*(1-Math.cos(a)),y:.743+(cap-.743)*Math.sin(a)}
}
export function vault(b:Batch,a:number,z:number,x:number,r:number,h=0,rise=0,
  sideOpening=false,polished=false){
  const panel=porcelain(b,true),len=z-a
  const shell=polished?inox(b):panel,per=1.524
  const height=(d:number)=>h+(d-a)*rise/len
  const bands=Math.ceil(len/1.78)
  const beam=(k:string,u:number,y:number,w:number,t:number,color:number)=>
    member(b,k,b.coord(a,x+u,y+h),b.coord(z,x+u,y+h+rise),w,t,color)
  const inner=r-2.563
  for(const k of [-1,1]){
    const cut=sideOpening&&k>0
    const from=cut?7:-1
    for(let i=from;i<12;i++){
      const p=profile(r,i<0?0:i/12),q=profile(r,(i+1)/12)
      if(i<0)p.y=.178
      const seam=polished||i>=7
      b.ribbon(seam?enamel(b):shell,seam?polished?0xa4a4a4:0xf1f2f2:0xfff7e9,bands,(t,j)=>{
        const {x:u,y}=j?q:p,d=a+t*len
        const uv=seam?y:y/3.658
        return [b.coord(d,x+k*u,height(d)+y),uv,t*len/(seam?1.524:5.486),
          y<.7?.84:y<2?1.09:y<3.97?1.29:.98]
      })
      if(i===8||i===10)beam('steel',k*p.x,p.y-.009,.019,.023,rib)
    }
    if(cut)continue
    beam('base',k*(r-.012),.106,.094,.248,dark)
    if(!polished){
      const lamp=profile(r,7/12)
      beam('steel',k*lamp.x,lamp.y,.186,.382,rib)
      beam('lamp',k*(lamp.x-.111),lamp.y,.091,.29,light)
      const count=Math.ceil(len/.381)
      for(let j=0;j<count;j++){
        const d=a+j*len/count
        b.box('steel',d,x+k*(lamp.x-.128),height(d)+lamp.y,.132,.325,.026,shine)
      }
    }
    const count=Math.max(1,Math.round(len/(polished?.52:repeat)))
    for(let j=0;j<=count;j++){
      const d=a+j*len/count,w=polished?.089:.143
      b.ribbon('chrome',rib,14,(t,i)=>{
        const {x:u,y}=profile(r,t)
        return [b.coord(d+w*(i-.5),x+k*(u-.043),height(d)+y-.037),i,t*4,1.019+Math.cos(t*18)*.143]
      })
      b.box('chrome',d,x+k*(r-.035),height(d)+.429,.117,.672,w,rib)
      if(!polished)for(const factor of [1/3,2/3]){
        if(j===count)break
        const u=d+factor*len/count
        b.ribbon('steel',0xb7b7b3,9,(t,i)=>{
          const p=profile(r,t)
          return [b.coord(u+.013*(i-.5),x+k*(p.x-.014),height(u)+p.y-.014),i,t]
        })
      }
    }
  }
  const l=-inner,v=sideOpening?cove+inner:inner
  b.ribbon(enamel(b),polished?0xa1a0a0:0xe9ebed,bands,(t,j)=>
    [b.coord(a+t*len,x+(j?v:l),h+t*rise+cap),j*(v-l)/1.524,t*len/1.524])
  for(let u=0;u<inner-.11;u+=per){
    beam('steel',u,cap-.009,.016,.026,rib)
    if(u)beam('steel',-u,cap-.009,.016,.026,rib)
  }
  const n=Math.max(1,Math.round(len/per))
  for(let i=0;i<n;i++){
    const d=a+i*len/n
    b.box('column',d,x,height(d)+cap-.01,2*inner,.021,.016,rib)
    if(rise||polished||i%2)continue
    for(const s of [-1,1]){
      const v=x+s*Math.min(1.12,inner-.221)
      b.pole('steel',d+.762,v,cap+h-.024,.135,.047,rib)
      b.pole('lamp',d+.762,v,cap+h-.049,.096,.015,light)
    }
  }
}

// Opening into a transverse corridor, through the sloping lining of the
// larger arch. The stainless return is a series of nested bullnose rings.
export function portal(b:Batch,d:number,x:number,r:number,y=0,sign=1){
  const outer=cap+.087
  for(const k of [-1,1]){
    b.ribbon('steel',steel,22,(t,j)=>{
      const p=profile(r,t)
      return [b.coord(d,x+k*p.x,y+(j?outer:p.y)),t,j]
    })
    for(let i=0;i<4;i++){
      const u=d+sign*(.058+i*.439)
      b.ribbon(inox(b),i===0?0xd3d1ce:steel,19,(t,j)=>{
        const p=profile(r,t)
        return [b.coord(u+j*.423*sign,x+k*(p.x-.081),y+p.y-.093),t,j,
          .97+.29*Math.sin(t*11+i*.33)**2]
      })
      b.box('steel',u+sign*.209,x+k*(r-.063),y+.357,.153,.719,.433,steel)
      const v=profile(r,.63)
      b.pole('lamp',u+sign*.209,x+k*(v.x-.081),y+v.y-.142,.097,.051,light)
      b.box(inox(b),u+sign*.211,x,y+cap-.092,2*(r-2.499),.073,.428,steel)
      if(i%2)b.pole('lamp',u+sign*.212,x+k*1.453,y+cap-.161,.117,.069,light)
    }
  }
}
