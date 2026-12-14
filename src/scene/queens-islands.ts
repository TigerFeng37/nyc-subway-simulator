import * as T from 'three'
import {paving} from './curbs.ts'
import {back,band,bike,foot,front,gutter,median,travelEdge,white,type Roadway} from './queens-markings.ts'

// Six-sided flexible delineators. The boot, shaft, reflective bands
// and closed top share one instanced silhouette on the whole boulevard.
function delineator(){
  const rings=[
    [.124,0,0x292925],[.116,.044,0x292925],[.044,.044,0x423e34],
    [.044,.074,0xeee9d9],[.041,.491,0xffffff],[.041,.498,0xb98220],
    [.041,.599,0xe7b535],[.041,.606,0xffffff],[.04,.842,0xf6f3ec],[0,.847,0xaba696]
  ]
  const g=new T.LatheGeometry(rings.map(([x,y])=>new T.Vector2(x,y)),7)
  const rgb=new T.BufferAttribute(new Float32Array(3*g.attributes.position.count),3)
  for(let i=0;i<rgb.count;i++){
    const c=new T.Color(rings[i%rings.length][2])
    rgb.setXYZ(i,c.r,c.g,c.b)
  }
  g.setAttribute('color',rgb)
  return g
}
const post=delineator(),marker='queens-delineator'
function bollard(r:Roadway,s:number,x:number,y:number){
  const {kit}=r.b
  if(!kit.has(marker)){
    const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.61})
    kit.set(marker,m);m.side=T.FrontSide
  }
  r.b.add(post,marker,new T.Matrix4().setPosition(r.point(s,x,y)),0xffffff)
}

type Section=[along:number,left:number,right:number]
// A horizontal cut through each end radius. The curb face follows the
// actual perimeter, so the relief survives a low camera angle on a hill.
function pad(r:Roadway,edge:number,sign:number,start:number,end:number,x:number,w:number,
             radius:number,ink:number,y:number,raised=false){
  const rows:Section[]=[]
  for(const k of [-1,1])for(let i=0;i<=3;i++){
    const a=(k<0?i:3-i)*Math.PI/6
    const u=(k<0?start:end)-k*radius*(1-Math.cos(a))
    const half=w*.5-radius*(1-Math.sin(a))
    rows.push([edge+sign*u,x-half,x+half])
  }
  const top=raised?paving(r.b.kit):r.paint
  r.b.ribbon(top,ink,rows.length-1,(t,k)=>{
    const [s,left,right]=rows[Math.round(t*(rows.length-1))]
    const u=(sign>0?k:1-k)?right:left
    return [r.point(s,u,y),u-left,s]
  })
  if(!raised)return
  const rim=[...rows.map(([s,l])=>[s,l]),...rows.map(([s,,h])=>[s,h]).reverse()]
  r.b.ribbon('cement',0x9e988a,rim.length,(t,k)=>{
    const [s,u]=rim[Math.round(t*rim.length)%rim.length]
    return [r.point(s,u,k?y:-.042),t*3.7,k*.12,k?1:.37]
  })
}

function warning(r:Roadway,s:number,x:number){
  r.b.ribbon('bumps',0xffdd9a,2,(t,k)=>{
    const u=x+(k-.5)*2*foot,v=s+(t-.5)*7*foot
    return [r.point(v,u,.023),2*k,7*t]
  })
}

// Break the parking strip at the crossing. Most locations use a
// painted refuge with flexible posts. At the station approaches and
// large intersections the rear section is raised behind the cut-through.
export function island(r:Roadway,edge:number,sign:number,concrete:boolean){
  const at=(t:number)=>edge+sign*t
  const x=(bike+travelEdge)*.5,w=bike-travelEdge-.19
  pad(r,edge,sign,.103,8.96,x,w,.981,white,.009)
  pad(r,edge,sign,.231,8.83,x,w-.261,.853,0xac8c6f,.013)
  if(concrete){
    pad(r,edge,sign,back+.196,8.748,x,w-.302,.754,0xc3bbae,.153,true)
    for(const k of [-1,1])warning(r,at((front+back)*.5),x+k*(w*.5-.512))
  }
  for(const k of [-1,1]){
    bollard(r,at(.415),x+k*.711,.012)
    if(!concrete){
      bollard(r,at(3.51),x+k*1.178,.012)
      bollard(r,at(6.09),x+k*1.178,.012)
    }
    bollard(r,at(8.247),x+k*.984,concrete?.152:.012)
  }
  // A separate curb return shields the first parked car under the
  // arches. The outermost pier footing stops before the seven metre line.
  pad(r,edge,sign,back+.13,5.69,8.876,3.238,.698,0xb7afa3,.153,true)
  warning(r,at((front+back)*.5),10.036)
  // Across the three travel lanes, then across the protected bike
  // lane. Leave the waiting area and the drainage channel clear.
  const lo=Math.min(at(front),at(back)),hi=Math.max(at(front),at(back))
  for(let i=0;i<6;i++){
    const center=median+(3+5*i)*foot
    band(r,lo,hi,center-foot,center+foot)
  }
  for(const k of [-1,1]){
    const center=(gutter+bike)*.5+k*.492
    band(r,lo,hi,center-.183,center+.183)
  }
}
