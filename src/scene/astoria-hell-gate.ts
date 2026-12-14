import * as T from 'three'
import {smoothstep} from '../lines.ts'
import {streetDatum,type Parkway} from './astoria-alignment.ts'

// The East River arch is distinct from the short concrete overcrossing
// at Ditmars. Stationing increases from Wards Island toward Queens.
// The two 23-panel ribs share their transverse bracing and track deck.
const center=[5735.68,-5294.09]
const east=.71148721,south=.70269905,yaw=Math.atan2(-south,east)
const halfWidth=9.17,bay=12.987
const point=(d:number,x:number,y:number)=>new T.Vector3(
  center[0]+d*east-x*south,y-streetDatum,center[1]+d*south+x*east
)

// Top of steel in metres NAVD88, from either end to midspan. The top
// chord flattens near the towers. Only the lower chord is parabolic.
const cap=[56.69,59.19,63.36,68.61,73.94,78.68,82.65,86.04,88.6,90.58,91.97,92.59]
const dark=0x603839,steel=0x925453,pink=0xb77c70,stone=0x968978
const sides=[-1,1]
const deck=(d:number)=>44.82-.0000153*d*d
const height=(d:number)=>79.69-.00289*d*d

export function hellGateBridge(b:Parkway){
  // Rectangular members reuse the parkway's opaque box batch.
  const member=(a:T.Vector3,z:T.Vector3,w:number,c:number)=>b.rod('base',a,z,w/2,c,w)
  const block=(d:number,x:number,h:number,l:number,w:number,y:number,c:number)=>{
    const pos=point(d,x,h)
    b.block('base',pos.x,pos.y,pos.z,l,y,w,c,yaw)
  }
  const portal=(side:number)=>{
    const d=165.9*side
    block(d,0,17.5,25,35.8,47.6,stone)
    block(d,0,41.64,25.6,36.1,1.24,0xb4a289)
    for(const s of sides)for(const t of sides){
      block(d+8.54*s,13.54*t,53.1,6.85,6.61,22.5,stone)
      block(d+8.54*s,13.54*t,70.31,6.33,6.39,5.79,0xb7a58d)
      member(point(d+8.54*s,10.4*t,53),point(d+8.54*s,6*t,58.5),2.6,stone)
    }
    for(const s of sides){
      block(d,13.65*s,61.13,22.57,5.92,6.72,stone)
      block(d+8.66*s,0,61.15,5.95,28.2,6.76,stone)
      block(d+8.66*s,0,70.03,5.36,23.4,1.18,0xa99b86)
    }
    block(d,0,65.12,23.85,33.8,4.57,stone)
    block(d,0,66.64,24.11,34.49,.85,0x746754)
    block(d,0,67.69,25.2,34.76,1.35,0xc2b198)
  }
  block(0,0,43.12,313.04,28.39,3.16,dark)
  for(const side of sides){
    portal(side)
    block(0,14.25*side,45.15,312.82,.54,1.54,steel)
    const x=side*halfWidth
    const joints=Array.from({length:24},(_,i)=>{
      const d=bay*(i-11.5)
      const arch=point(d,x,height(d))
      const top=point(d,x,cap[Math.min(i,23-i)]-1.15)
      member(arch,top,1.17,steel)
      if(arch.y>deck(d)-streetDatum)
        member(point(d,x,deck(d)),arch,.52,dark)
      return {arch,top}
    })
    for(let i=0;i<23;i++){
      const a=joints[i],z=joints[i+1]
      member(a.arch,z.arch,2.45,steel)
      member(a.top,z.top,1.63,pink)
      if(i<=11)member(a.top,z.arch,1.15,steel)
      if(i>=11)member(a.arch,z.top,1.15,steel)
      const d=bay*(i-11.5)
      member(a.top,point(d+bay,-x,z.top.y+streetDatum),.574,dark)
      if(side>0)member(a.top,point(d,-x,a.top.y+streetDatum),.74,steel)
    }
  }

  // The viaduct curves north on Wards Island. In Queens the plate
  // girders run straight through Astoria Park and turn after 24 St.
  // The last three street crossings sit in a concrete embankment.
  // The station mesh is centred on the two-track terminal, the scenery
  // group on the three-track R03. Account for the 4.5 m track-centre
  // difference in the final approach only, where the two models join.
  const crossing=1185.44-4.53*b.course.dir
  function land(d:number,x=0,y=0){
    const join=1-smoothstep(39,121,Math.abs(d-crossing))
    const bend=d<0?-.00112*Math.max(0,-d-215)**2:.000228*Math.max(0,d-730)**2
    const grade=44.4-(Math.abs(d)-174)*(d<0?.0108:.00713)
    const offset=bend+(47.9-.035*(d-crossing)-bend)*join
    return point(d,offset+x,grade+(39.88-grade)*join+y)
  }
  function span(a:number,z:number,top:number,depth:number,width:number,c:number){
    const p=land(a),q=land(z),r=p.clone().lerp(q,.5)
    b.block('base',r.x,r.y+top-depth/2,r.z,p.distanceTo(q)+.24,depth,width,c,
      Math.atan2(p.z-q.z,q.x-p.x))
  }
  function wires(d:number){
    for(const s of sides){
      const x=9.02*s
      member(land(d,x),land(d,x,10.86),.23,0x4d4440)
      if(d>=1044){
        member(land(d,x,10.86),land(d,x,12.24),.124,0x64574c)
        member(land(d,x,12.24),land(d,0,10.86),.076,0x4a433e)
      }
    }
    member(land(d,-9.31,10.86),land(d,9.31,10.86),.29,0x4d4440)
  }
  // Two uprights on a shared concrete head support the plate girders.
  for(const side of sides){
    const count=side>0?29:6
    for(let i=0;i<count;i++){
      const a=side*(174+i*30),z=a+30*side
      span(a,z,0,3.06,19,0x7a4d48)
      span(z-1.9,z+1.9,-2.63,2.59,19.76,0xaca18c)
      for(const s of sides){
        const x=9.52*s,p=land(z,s*6.54,-4.16)
        member(land(a,x,-.22),land(z,x,-.22),.55,0xa97b67)
        member(p,new T.Vector3(p.x,-streetDatum,p.z),3.49,stone)
      }
      if(i%2===0)wires(z)
    }
  }

  // Continuous retaining walls, coping and two curved soffits share one
  // strip mesh. The 31 St opening remains the station's concrete arch.
  const positions:number[]=[],uv:number[]=[],colors:number[]=[],indices:number[]=[]
  const fascia=0xc1b9a4
  function face(a:T.Vector3,z:T.Vector3,u:T.Vector3,v:T.Vector3,color:number,left=1,right=1){
    const c=new T.Color(color),n=positions.length/3
    for(const p of [a,z,u,v]){
      positions.push(p.x,p.y,p.z)
      uv.push((east*p.x+south*p.z)/1.82,(p.y-south*p.x+east*p.z)/1.82)
      const k=p===u?left:p===v?right:1
      colors.push(c.r*k,c.g*k,c.b*k)
    }
    indices.push(n,n+1,n+2,n+2,n+1,n+3)
  }
  function wall(a:number,z:number,kind:'bank'|'arch'|'under'='bank'){
    const opening=kind==='arch',under=kind==='under'
    const n=opening?16:Math.ceil((z-a)/9)
    const bottom=(i:number)=>opening?-8.7+6.81*Math.sin(Math.PI*i/n):-44
    const at=(i:number)=>a+(z-a)*(opening?.5-.5*Math.cos(i*Math.PI/n):i/n)
    for(let i=0;i<n;i++){
      const u=at(i),v=at(i+1)
      const p=(x:number,y:number)=>land(u,x,y),q=(x:number,y:number)=>land(v,x,y)
      for(const sign of sides){
        const x=9.18*sign
        // Rain darkens the wall immediately below the overhanging coping.
        const stain=(d:number)=>.87-.41*Math.sin(d*7.84)**12
        if(opening)face(p(x,bottom(i)),q(x,bottom(i+1)),p(x,-.91),q(x,-.91),fascia)
        else for(let j=0;j<4;j++){
          const l=u+(v-u)*j/4,r=u+(v-u)*(j+1)/4
          face(land(l,x,-44),land(r,x,-44),land(l,x,-.91),land(r,x,-.91),fascia,stain(l),stain(r))
        }
        if(under)continue
        const ledge=9.46*sign,rim=9.61*sign
        face(p(x,-.91),q(x,-.91),p(ledge,-.91),q(ledge,-.91),0x6f6557)
        face(p(ledge,-.91),q(ledge,-.91),p(ledge,.92),q(ledge,.92),fascia)
        face(p(ledge,.92),q(ledge,.92),p(rim,.92),q(rim,.92),0x847763)
        face(p(rim,.92),q(rim,.92),p(rim,1.17),q(rim,1.17),0xe1d5b9)
        face(p(x,2.06),q(x,2.06),p(x,2.14),q(x,2.14),0x423e36)
        if(!opening)for(const d of [u,(u+v)/2])
          face(land(d,x,1.17),land(d+.071,x,1.17),land(d,x,2.08),land(d+.071,x,2.08),0x49453e)
      }
      if(opening)face(p(-9.18,bottom(i)),q(-9.18,bottom(i+1)),
        p(9.18,bottom(i)),q(9.18,bottom(i+1)),0x837869)
      if(!under)face(p(-9.61,1.17),q(-9.61,1.17),p(9.61,1.17),q(9.61,1.17),0x75675c)
    }
    if(opening)for(const d of [a,z])
      face(land(d,-9.18,-44),land(d,9.18,-44),land(d,-9.18,-8.7),land(d,9.18,-8.7),0x9c8e7b)
  }
  wall(1044,1061)
  wall(1061,1081,'arch')
  wall(1081,crossing-37.7)
  wall(crossing-37.7,crossing-18.34,'under')
  wall(crossing+18.34,crossing+37.7,'under')
  wall(crossing+37.7,1300)
  wall(1300,1324,'arch')
  wall(1324,1384)
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geom.setIndex(indices)
  geom.computeVertexNormals()
  b.ownMesh(geom,b.kit.material('cement',true)).name='Hell Gate • Queens abutments'

  // Carry the two overhead lines across the station and suspend them
  // from the nearest portals. The more distant spans omit the thin wire.
  let last=1044
  for(const d of [1096,crossing-41,crossing+41,1285,1346]){
    wires(d)
    for(const side of sides){
      const x=side*5.9,c=0x423b35
      member(land(d,x,8.35),land(d,x,10.86),.107,c)
      member(land(last,x,8.35),land(d,x,8.35),.068,c)
      const center=land((d+last)/2,x,8.88)
      member(land(last,x,10.48),center,.053,c)
      member(center,land(d,x,10.48),.053,c)
    }
    last=d
  }
}
