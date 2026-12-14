import * as T from 'three'
import {canvasMap} from './materials.ts'
import {RiverFaces,rect,type PlanPoint,limestone,pearl,flutes,slits,vents,silver} from './east-manhattan-facades.ts'

const trim=0xddd7c7,stone=0xc9bfae,shadow=0x686664

// The eastern, northern and western curtain walls of 8 Spruce undulate.
// Vary both width and height, with all folds dying out at the corners.
// One independent grid of windows remains continuous over the folds.
function pleat(e:RiverFaces,a:PlanPoint,b:PlanPoint,y0:number,y1:number,floors:number,i:number){
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)
  const bays=Math.max(1,Math.round(len/2.72))
  if(i===4){
    e.wall(y0,y1,a,b,0xd1d0c9,silver,bays,floors)
    return
  }
  const wide=bays*2,tall=Math.ceil(floors/2.5),step=floors/tall
  const at=(s:number,t:number):PlanPoint=>{
    const u=s/wide,y=y0+(y1-y0)*t/tall,x=u*len+i*2.717
    const drape=.81*Math.sin(.53*x+.824*Math.sin(y*.054+i)+y*.011)
    const bow=.43*Math.cos(1.34*x+.63*Math.sin(y*.097-i))
    const shift=(drape+bow)*Math.min(1,s,wide-s)
    return [a[0]+dx*u+dz*shift/len,a[1]+dz*u-dx*shift/len]
  }
  for(let t=0;t<tall;t++){
    const low=y0+(y1-y0)*t/tall,high=y0+(y1-y0)*(t+1)/tall
    for(let s=0;s<wide;s++)e.wall(low,high,at(s,t),at(s+1,t),0xb0b4b3,silver,.5,step,
      at(s,t+1),at(s+1,t+1),i*29+s*.5,t*step)
  }
}

export function spruceStreet(e:RiverFaces){
  e.at(-1313.75,2683,-.897)
  e.prism(-3,34.3,[[-28,-27],[16,-27],[31,28],[-28,28]],0x97674e,limestone,2.28,6)
  e.box(34.3,40.3,46,42.18,0x6e7574,vents,3,25,-3,0)
  // T-shaped residential wings traced from the city roof zones.
  for(const [low,high,l,r,back,front,west,east,neck,floors] of [
    [40.3,147,-12.3,5.92,-20.62,21.5,-25.2,18.77,3.29,32],
    [147,192.24,-11.4,5.41,-18.99,21.28,-23.21,16.1,4.24,13],
    [192.24,273.4,-10.4,4.61,-13.98,20.8,-21.2,12.1,5.18,24]
  ]){
    const loop:PlanPoint[]=[[l,back],[r,back],[r,neck],[east,neck],[east,front],[west,front],[west,neck],[l,neck]]
    loop.forEach((p,i)=>pleat(e,p,loop[(i+1)%8],low,high,floors,i))
    e.cap(high,rect(r-l,neck-back,(l+r)*.5,(back+neck)*.5),0x849096)
    e.cap(high,rect(east-west,front-neck,(east+west)*.5,(neck+front)*.5),0x8b8e89)
    e.box(low-.23,low+.38,east-west+.56,front-neck+.55,0xd0d3d1,0,1,1,(east+west)*.5,(neck+front)*.5)
    e.box(low-.25,low+.37,r-l+.56,neck-back+.55,0xbac1bf,0,1,1,(l+r)*.5,(back+neck)*.5)
  }
  e.box(273.4,275.15,9.6,8.54,shadow,vents,4,7,-1.3,8.1)
  e.drum(274.84,279.8,.23,.1,0xc6c7c5,0,1,-3.6,7.8,6)
}

// 375 Pearl Street. The upper fourteen floors were reglazed, leaving
// the buff service cores and the vertical slots of the old exchange.
export function pearlStreet(e:RiverFaces){
  e.at(-945.75,2683.25,1.062)
  const buff=0xdacdb5,end=0xb8ab96
  e.box(-4,13.52,66.12,38.22,shadow,vents,1,24)
  e.box(13.52,79.2,66.92,39.4,buff,flutes,2.69,1)
  for(const s of [-1,1]){
    e.box(11.41,165.54,6.42,36.12,end,0,1,1,s*31.77)
    e.box(13.52,165.65,1.21,39.79,trim,0,1,1,s*33.51)
  }
  e.box(79.2,154.52,65.91,40.24,0x365a63,pearl,1.87,14)
  e.box(154.52,165.71,66.6,39.48,buff,flutes,2.75,1)
  e.box(165.71,166.07,67.8,40.77,trim)
  e.box(-3,176.92,25.14,6.62,buff,0,1,1,5.38,22.63)
  e.box(176.92,177.4,25.51,6.69,trim,0,1,1,5.38,22.63)
  e.box(-3,176.71,35.93,14.7,0xc5b9a5,0,1,1,4.44,-17.54)
  e.box(166.08,170.3,46.2,18.03,0x766f67,vents,2,17)
}

export function pearlLettering(){
  const map=canvasMap(512,128,c=>{
    c.font='bold 115px Arial, sans-serif';c.fillStyle='#1f1a18'
    c.fillText('verizon',19,106,409)
    c.strokeStyle='#9a2c27';c.lineWidth=9
    c.beginPath();c.moveTo(425,59);c.lineTo(443,91);c.lineTo(487,8);c.stroke()
  })
  const material=new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.73,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4})
  const mesh=new T.Mesh(new T.PlaneGeometry(21.52,5.38),material)
  const a=1.062,co=Math.cos(a),si=Math.sin(a)
  mesh.name='375 Pearl • east elevation lettering'
  mesh.position.set(-945.75+5.38*co+26.25*si,157.11,2683.25+26.25*co-5.38*si)
  mesh.rotation.y=a
  return mesh
}

export function civicCenter(e:RiverFaces){
  // Chambers Street. A shallow curved rear court and a long colonnaded
  // east elevation support the central drums and four satellite turrets.
  e.at(-1150.5,2452.5,-2.187)
  const ring:PlanPoint[]=[[-58.6,26.43],[-58.5,-.82],[-28.3,-26.64],[25.03,-26.43],[60.17,-.34],[60.04,26.47]]
  e.prism(-2,29.3,ring,0xb0a28d,slits,4.8,2)
  e.prism(29.3,100.2,ring,stone,limestone,3.19,18)
  e.prism(100.2,102.18,ring,trim)
  e.prism(102.18,112.7,ring,0xb2a893,limestone,3.42,2)
  const ledge=ring.map(([x,z]):PlanPoint=>[x*1.024,z*1.038])
  e.prism(112.7,114.13,ledge,trim)
  for(let i=0;i<38;i++)e.box(29.11,100.36,.46,.62,trim,0,1,1,-57.04+i*3.13,26.53)
  e.box(114.1,118.25,77.26,16.41,0x807765,vents,1,14,.14,12.46)
  e.box(114.12,137.18,25.46,23.94,stone,slits,4.7,2,0,-2.47)
  e.box(137.18,139.45,26.38,24.72,trim,0,1,1,0,-2.47)
  for(const x of [-9.8,9.8])for(const z of [-11.86,6.88]){
    e.drum(139.4,148.4,2.76,2.41,0xb5ac9a,slits,1,x,z,8)
    e.drum(148.4,151.71,2.51,.67,trim,0,1,x,z,8)
  }
  for(const [y,t,r,s,k] of [[139.3,141.6,10.8,10.8,0],[141.6,153.41,9.91,9.31,slits],
    [153.41,155.69,10.13,10.66,0],[155.69,160.43,9.46,6.76,0],[160.43,169.6,5.61,5.27,slits],
    [169.6,170.93,6.41,6.41,0],[170.93,175.04,6.19,2.3,0],[175.04,178.41,2.13,1.71,0]]){
    e.drum(y,t,r,s,k?stone:trim,k,1,.36,-2.53,16)
  }
  // Civic Fame and the five borough crown, at skyline resolution.
  e.drum(178.41,182.88,1.19,.679,0xbe9048,0,1,.38,-2.52,7)
  e.drum(182.88,184.49,.72,.29,0xe4b769,0,1,.39,-2.56,6)
  e.drum(181.43,184.19,.215,.405,0xca9c59,0,1,1.37,-2.59,6)
  // Thurgood Marshall Courthouse and its gilded pyramid and lantern.
  e.at(-1038.5,2369.75,-.181)
  e.box(-2,36.6,109.88,69.2,stone,limestone,3.69,7)
  e.at(-1055.12,2371.23,.62)
  e.box(36.6,122.47,33.2,32.99,0xcabbad,limestone,3.28,20)
  e.box(122.47,124.18,34.71,34.41,trim)
  e.box(124.18,155.31,27.86,27.61,stone,limestone,3.32,7)
  e.box(155.31,157.82,29.42,29.19,trim)
  e.prism(157.82,179.1,rect(28.61,28.61),0x9a795e,0,1,1,rect(3.91,3.91))
  e.drum(179.1,183.02,2.21,1.91,0xc89c56,slits,1,0,0,8)
  e.drum(183.02,185.32,2.08,.28,0xcaa066,0,1,0,0,8)
}
