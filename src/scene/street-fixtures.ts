import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {HALF,PI,type Batch} from './geometry.ts'
import type {Surfaces} from './materials.ts'

// Local +X points into the street. Keep each casting a single indexed
// mesh so the feet, collars and hardware can share one draw per batch.
function casting(){
  const parts:T.BufferGeometry[]=[]
  function add(g:T.BufferGeometry,paint:number,x=0,y=0,z=0){
    const color=new T.Color(paint),n=g.attributes.position.count
    const rgb=new Float32Array(3*n)
    for(let i=0;i<n;i++)color.toArray(rgb,3*i)
    g.setAttribute('color',new T.BufferAttribute(rgb,3))
    parts.push(g.translate(x,y,z))
  }
  return {add,build:()=>mergeGeometries(parts)}
}
function turned(profile:number[][],sides=12){
  return new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),sides)
}

const rise=7.6
function mast(){
  const {add,build}=casting()
  const zinc=0x9da5a4,band=0x626d70
  // Cast pedestal, service hatch and a tapered shaft.
  add(new T.BoxGeometry(.465,.096,.465),band,0,.048)
  add(turned([[.22,.091],[.22,.15],[.179,.192],[.157,.68],[.175,.692],[.175,.727],
    [.104,.805],[.066,7.43],[.079,7.47],[.076,7.518],[0,7.55]],10),zinc)
  add(new T.BoxGeometry(.035,.309,.176),band,-.147,.409)
  add(new T.BoxGeometry(.012,.281,.144),0x858f8f,-.169,.409)
  for(const h of [6.32,7.32])add(new T.CylinderGeometry(.094,.094,.158,8),band,0,h)
  // The curved strut joins a straight upper arm just before the luminaire.
  const tube=(r:number,n:number,points:number[][])=>{
    const path=new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(x,y,0)))
    add(new T.TubeGeometry(path,n,r,7),zinc)
  }
  tube(.047,1,[[0,7.32],[2.19,7.435]])
  tube(.038,7,[[0,6.32],[.34,6.697],[.826,7.015],[1.388,7.234],[1.984,7.425]])
  add(new T.CylinderGeometry(.026,.026,.366,6),band,.858,7.2)
  add(new T.CylinderGeometry(.064,.064,.212,8).rotateZ(HALF),band,1.973,7.421)
  // Ribbed lip, gasket, crown and photocell of the cobra head.
  add(turned([[0,7.325],[.915,7.325],[1,7.364],[1,7.392],[.956,7.401],
    [.914,7.455],[.6,7.506],[0,7.53]],16).scale(.426,1,.199),0xb3b9b6,2.409)
  add(new T.CylinderGeometry(.174,.159,.027,16).scale(2.02,1,1),0x394346,2.457,7.313)
  add(new T.CylinderGeometry(.049,.05,.084,8),0x455561,2.343,rise-.042)
  return build()
}

function hydrant(){
  const {add,build}=casting()
  const iron=0x272b2d,edge=0x464c4e,silver=0xbfc2bd
  add(turned([[.187,0],[.187,.053],[.16,.069],[.154,.101],[.136,.144],
    [.136,.559],[.149,.571],[.149,.623],[.171,.63],[.171,.66]]),iron)
  add(turned([[.169,.658],[.169,.681],[.141,.693],[.135,.736],[.108,.791],
    [.062,.822],[.057,.846],[0,.846]]),silver)
  add(new T.CylinderGeometry(.036,.036,.061,5),edge,0,.874)
  for(let i=0;i<6;i++){
    const a=i*PI/3
    add(new T.CylinderGeometry(.014,.014,.024,6),edge,.153*Math.cos(a),.696,.153*Math.sin(a))
  }
  // Large curb-facing pumper connection and smaller side hose outlets.
  for(const k of [-1,0,1]){
    const r=k?.074:.104
    const outlet=turned([[1.06,.09],[1.06,.175],[.9,.18],[.9,.197],[1.09,.198],
      [1.09,.228],[.93,.249],[.84,.256],[0,.256]],10)
    add(outlet.scale(r,1,r).rotateZ(-HALF).rotateY(k*HALF),iron,0,.405)
    const nut=new T.CylinderGeometry(.032,.033,.047,5).rotateZ(-HALF).rotateY(k*HALF)
    add(nut,edge,k?0:.275,.405,-k*.275)
  }
  return build()
}

const pole=mast(),barrel=hydrant()
const lens=new T.SphereGeometry(1,14,6,0,2*PI,HALF,HALF)
function finish(kit:Surfaces){
  const key='street-fixtures'
  if(!kit.has(key))kit.set(key,new T.MeshStandardMaterial({vertexColors:true,metalness:.35,roughness:.57}))
  return key
}

const pool='street-light-pool'
function lightPool(kit:Surfaces){
  if(!kit.has(pool))kit.set(pool,new T.MeshBasicMaterial({
    map:kit.material('shadow').map,transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,visible:false,opacity:0
  }))
  return kit.material(pool)
}
export function updateStreetFixtures(kit:Surfaces,night:number){
  if(kit.structureLight)return
  const m=lightPool(kit)
  m.opacity=.056*T.MathUtils.smoothstep(night,.24,.76)
  m.visible=m.opacity>0
}

export function streetLight(b:Batch,d:number,x:number,y:number,side:number,height:number,pedestrian=true){
  const scale=height/rise,key=b.kit.has('cityLamp')?'cityLamp':'light'
  b.place(pole,finish(b.kit),d,x,y,1,scale,1,0xffffff,side>0?PI:0)
  const road=x-side*2.457,h=7.307*scale
  b.place(lens,key,d,road,y+h,.301,.069*scale,.147,0xffe7c3)
  const fixtures=b.kit.structureLight?.fixtures
  if(fixtures){
    const yaw=b.frame(d).yaw+HALF
    fixtures.add(b.group,{point:b.coord(d,road,y+h-.035),height:h,yaw,span:0,
      radius:Math.min(23,h*2.78),power:h*h*2.58,color:0xffe7c3})
    if(!pedestrian)return
    // DOT SL-MIS-007. A short arm faces the sidewalk, below the tree
    // canopy. Its mounting height is independent of the road arm's rise.
    const arm=Math.min(3.66,h-.85),walk=x+side*.797
    b.pole('base',d,x,y+arm,.116,.198,0x697678)
    b.box('base',d,x+side*.36,y+arm,.62,.066,.068,0x929a9a)
    b.box('base',d,walk,y+arm,.473,.109,.283,0x919b9c)
    b.box('rubber',d,walk,y+arm-.059,.426,.025,.238,0x3f4547)
    b.place(lens,key,d,walk,y+arm-.071,.197,.047,.108,0xffd6a0)
    fixtures.add(b.group,{point:b.coord(d,walk,y+arm-.096),height:arm,yaw,span:0,
      radius:arm*2.5,power:arm*arm*1.69,color:0xffd6a0})
    return
  }
  // Small stand-alone previews have no world lighting pass.
  const pitch=Math.atan((b.frame(d+3).y-b.frame(d-3).y)/6)
  b.face(lightPool(b.kit).name,d,x-side*3.09,y-.128,5.49,10.6,0,0xffdfac,pitch-HALF)
}

export function fireHydrant(b:Batch,d:number,x:number,y:number,side:number){
  b.place(barrel,finish(b.kit),d,x,y,1,1,1,0xffffff,side>0?PI:0)
  b.face('shadow',d,x,y+.016,.86,.86,0,0xffffff,-HALF)
}
