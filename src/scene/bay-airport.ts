import * as T from 'three'
import {smoothstep} from '../lines.ts'
import {Batch} from './geometry.ts'
import {accent} from './shore-finish.ts'

type Point=[number,number,number]
type Ring=[along:number,height:number,radius:number,paint:number]
type Origin={x:number;y:number;z:number}
const white=0xf1f3ef,aluminium=0xb6bfc2,navy=0x203857,tail=0xbe3526,glass=0x162536,tyre=0x1d1f23

// A generic narrow-body silhouette. Local +Z is the nose. Loft the
// fuselage, engines and wheels together with the swept wing surfaces so
// the aircraft needs only one opaque draw, even directly over the train.
function airframe(){
  const xyz:number[]=[],rgb:number[]=[],indices:number[]=[]
  const color=new T.Color()
  function vertex(x:number,y:number,z:number,paint:number){
    xyz.push(x,y,z);color.setHex(paint);rgb.push(color.r,color.g,color.b)
  }
  function quad(a:Point,b:Point,c:Point,d:Point,paint:number){
    const i=xyz.length/3
    for(const v of [a,b,c,d])vertex(...v,paint)
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  function loft(x:number,y:number,z:number,n:number,rows:Ring[],axis:'x'|'y'|'z'='z'){
    const start=xyz.length/3
    for(const [j,[p,h,r,paint]] of rows.entries())for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n,u=r*Math.cos(a),v=r*Math.sin(a)
      if(axis==='z')vertex(x+u,y+h+v,z+p,n===24&&v<-.87?navy:paint)
      if(axis==='x')vertex(x+p,y+u,z+v,paint)
      if(axis==='y')vertex(x+v,y+p,z+u,paint)
      if(!j)continue
      const k=start+(j-1)*n,m=k+i,q=k+(i+1)%n
      indices.push(m,q,m+n,q,q+n,m+n)
    }
  }
  loft(0,0,0,24,[
    [-18.77,1.24,.045,navy],[-16.7,1.09,.61,white],[-13.5,.61,1.29,white],
    [-10.36,.09,1.84,white],[-8,0,1.92,white],[13.05,0,1.92,white],
    [14.51,-.05,1.8,white],[15.52,-.25,1.53,white],[16.6,-.45,1.23,white],
    [17.57,-.54,.86,white],[18.25,-.57,.42,white],[18.47,-.59,.001,white]
  ])
  const gear=(x:number,z:number,r:number)=>{
    loft(x,0,z,8,[[-3.98+r,0,.092,aluminium],[-1.31,0,.159,aluminium]],'y')
    for(const a of [-.29,.29])loft(x+a,-3.98+r,z,12,[
      [-.154,0,.01,tyre],[-.15,0,r,tyre],[.15,0,r,tyre],[.154,0,.01,tyre]
    ],'x')
  }
  gear(0,13,.34)
  for(const s of [-1,1]){
    gear(s*3.68,-2.12,.489)
    // Cabin windows and the wrap-around windscreen.
    for(let i=-14;i<=19;i++){
      if(i===2||i===3)continue
      const z=i*.646
      quad([s*1.925,.114,z],[s*1.925,.114,z+.31],[s*1.873,.47,z+.31],[s*1.873,.47,z],glass)
    }
    quad([s*1.75,.37,14.45],[s*1.37,.37,15.86],[s*1.12,.93,15.26],[s*1.565,.93,14.48],glass)
    quad([s*1.37,.37,15.86],[s*.065,.37,17.18],[s*.058,.93,16.01],[s*1.12,.93,15.26],glass)
    const wing=(x:number,y:number,z:number,w:number,a:number,h:number,b:number,l:number)=>{
      const tip:Point=[s*a,h,b],root:Point=[s*x,y,z]
      const edge:Point=[s*x,y-.23,z-w],end:Point=[s*a,h-.1,b-l]
      const leading:Point=[s*x,y-.25,z-.36],lip:Point=[s*a,h-.09,b-.133]
      quad(root,tip,end,edge,white)
      quad(edge,end,lip,leading,aluminium)
      quad(leading,lip,tip,root,0x88939a)
    }
    wing(1.29,-.79,4.21,8.41,7.24,-.45,1.04,4.57)
    wing(7.24,-.45,1.04,4.57,17.28,.82,-4.79,1.34)
    wing(.56,1.07,-12.13,3.61,6.35,1.88,-15.61,1.08)
    quad([s*17.28,.82,-4.79],[s*17.79,2.52,-5.84],[s*17.79,2.51,-6.25],[s*17.28,.72,-6.13],tail)
    quad([s*.16,1.37,-9.32],[s*.06,7.85,-15.16],[s*.06,7.85,-17.36],[s*.16,1.37,-16.54],navy)
    quad([s*.06,7.84,-15.16],[s*.04,8.21,-15.46],[s*.04,8.26,-17.48],[s*.06,7.84,-17.36],tail)
    quad([s*.18,1.44,-10.49],[s*.12,7.13,-15.87],[s*.12,6.16,-16.29],[s*.18,1.44,-12.94],tail)
    const x=s*5.65
    quad([x,-.56,2.01],[x,-1.29,3.14],[x,-1.72,-.6],[x,-.68,-1.29],0x6e7478)
    loft(x,-2.22,0,16,[
      [-1.47,0,.02,tyre],[-.78,0,.56,0x515861],[-.35,0,.67,0x303230],
      [.06,0,1.02,navy],[1.72,0,1.26,navy],[3.21,0,1.21,navy],
      [3.38,0,1.16,aluminium],[3.41,0,1.075,aluminium],[3.22,0,1.04,tyre],[3.18,0,.012,tyre]
    ])
  }
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  mesh.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  mesh.setIndex(indices);mesh.computeVertexNormals();mesh.computeBoundingSphere()
  return mesh
}

// Scenic traffic only. Interpolate the flare over the last few seconds,
// roll out, and leave the runway towards the distant apron. Reconstruct
// from simulation seconds so pausing, seeking and reversing views agree.
export function arrival(seconds:number){
  const t=T.MathUtils.euclideanModulo(seconds,256)-177
  const braking=T.MathUtils.clamp(t,0,50)
  const d=290+69*Math.min(50,t)-.565*braking*braking+12.5*Math.max(0,t-50)
  const lift=Math.max(0,-t-3)*3.6+Math.min(3,Math.max(0,-t))**2*.6
  const pitch=.047+.027*smoothstep(-4,-.1,t)-.074*smoothstep(0,3,t)
  const turn=Math.max(0,t-50)
  const angle=Math.min(turn,10)*Math.PI/20,r=125*2/Math.PI
  return {along:d-turn*12.5+r*Math.sin(angle),side:r*(1-Math.cos(angle))+12.5*Math.max(0,turn-10),
    height:3.98+lift+2.12*Math.sin(pitch),pitch,angle,fade:1-smoothstep(65,76,t)}
}

export function airport(b:Batch,origin:Origin){
  // Near runway simplified from the endpoints of OSM way 5784583.
  const yaw=Math.atan2(3789.6,2263.82),dx=Math.sin(yaw),dz=Math.cos(yaw)
  const baseX=origin.x+14617.06,baseZ=origin.z+9637.63,level=origin.y+1.42
  const jet=new Batch(b.course,b.kit,'Approach over Howard Beach')
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.39,metalness:.18,side:T.DoubleSide,alphaHash:true})
  const plane=jet.ownMesh(airframe(),m)
  plane.name='Jamaica Bay arrival'
  plane.castShadow=true
  const length=Math.hypot(3789.6,2263.82)
  b.block('base',baseX+dx*length/2,level-.81,baseZ+dz*length/2,62,1.62,length,0x58585a,yaw)
  for(const s of [-1,1]){
    accent(jet,s*17.36,1.3,-5.22,s<0?0xff4b3a:0x48ffb1,1.2)
    accent(jet,s*3.22,-1.12,3.31,0xffefcd,1.1)
    for(let i=0;i<45;i++){
      const d=i*60
      accent(b,baseX+dx*d+s*dz*31,level+.29,baseZ+dz*d-s*dx*31,i?0xfff0ce:0x39dc87,.84)
    }
  }
  jet.finish()
  return {
    group:jet.group,
    update(time:number){
      const {along,side,height,pitch,angle,fade}=arrival(time)
      jet.group.position.set(baseX+along*dx+side*dz,level+height,baseZ+along*dz-side*dx)
      jet.group.rotation.set(-pitch,yaw+angle,0,'YXZ')
      jet.group.visible=fade>0
      m.opacity=fade
    },
    dispose(){jet.dispose();m.dispose()}
  }
}
