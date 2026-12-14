import {BufferAttribute,DynamicDrawUsage,Group,Matrix4,Mesh,Vector3} from 'three'
import {drawgearProfile,type TrainSpec} from './fleet.ts'
import {articulate,createGuards,type EndLayout} from './r160-guards.ts'

// Coordinates of the eyes after forming the rolled corners and waist,
// measured from the centre line, floor and coupling plane respectively.
function sockets(f:TrainSpec,cab:boolean,end:number,eyes?:number[]){
  const pullman=f.series==='R46'
  // The attachment points on a swept cab travel with its crown design.
  // Keep the old numbers only for cars cached before the mounting data.
  const pins=cab&&eyes?.length===9?[eyes.slice(0,3),eyes.slice(3,6),eyes.slice(6)]:
    cab?(pullman?[
    [1.36006,.18054,.12856],[1.36020,.63290,.12856],[1.33796,1.21310,.13279]
  ]:[
    [1.36006,.18048,.09382],[1.36022,.63267,.09382],[1.33687,1.21279,.10369]
  ]):[
    [1.35006,.1805,.059],[1.35021,.6328,.059],[pullman?1.32967:1.32867,1.213,.059]
  ]
  return [-1,1].flatMap(s=>pins.map(([x,y,d])=>new Vector3(s*x,f.floor+y,end*(f.length/2-d))))
}

// R62 has sprung folding gates instead of cables. The arms pivot at
// x=.830 while the two crossed pairs of straps slide on a body-side guide.
// Their mating stiles share a plane midway between the two car ends.
function foldingGate(car:Group,reversed:boolean,end:number,side:number,half:number){
  const sign=reversed?-1:1
  const name='irt_gate_'+(side*sign<0?'L':'R')+'_'+(end*sign<0?'1':'2')
  const gate=car.getObjectByName(name)
  if(!(gate instanceof Mesh))return
  // A loaded coach is shared by every train. Only deform a private copy.
  const stock=gate.geometry,geometry=stock.clone()
  const source=stock.getAttribute('position')
  // The GLB interleaves normals and positions. Give only the latter a
  // streaming buffer and leave the original interleaved stock untouched.
  const pos=new BufferAttribute(new Float32Array(source.count*3),3).setUsage(DynamicDrawUsage)
  function restore(){
    for(let i=0;i<source.count;i++)pos.setXYZ(i,source.getX(i),source.getY(i),source.getZ(i))
  }
  restore()
  geometry.setAttribute('position',pos)
  geometry.computeBoundingSphere()
  geometry.boundingSphere.radius+=.55
  const weights=new Float32Array(pos.count)
  for(let i=0;i<pos.count;i++){
    const x=Math.abs(source.getX(i)),d=Math.abs(source.getZ(i))-half+.220
    const t=d<.16&&x>1.263?(d+.239)/.415:(x-.830)/.365
    weights[i]=.5*Math.max(0,Math.min(1,t))
  }
  gate.geometry=geometry
  const before=new Matrix4()
  let moved=false
  function hide(){
    if(!moved)return
    moved=false
    restore()
    pos.needsUpdate=true
  }
  return {
    move(across:Matrix4){
      const m=across.elements
      // Sub-millimetre jiggle in a straight or stationary consist shouldn't
      // repeatedly upload the entire lattice to the GPU.
      const last=before.elements
      if(moved&&m.every((v,i)=>Math.abs(v-last[i])<(i<12?.00001:.0001)))return
      before.copy(across)
      const z=end*half
      const dx=m[12]-m[8]*z,dy=m[13]-m[9]*z,dz=m[14]-(m[10]+1)*z
      if(Math.abs(dx)+Math.abs(dy)+Math.abs(dz)+Math.abs(m[2])+Math.abs(m[6])+Math.abs(m[1])<1e-6)return hide()
      for(let i=0;i<pos.count;i++){
        const x=source.getX(i),y=source.getY(i),w=weights[i]
        // Evaluate each contact point at its own height so the faces stay
        // parallel on a change of grade or a change of cant.
        pos.setXYZ(i,x+w*((m[0]-1)*x+sign*(m[4]*y+dx)),
                     y+w*(m[1]*sign*x+(m[5]-1)*y+dy),
                     source.getZ(i)+w*(m[2]*x+sign*(m[6]*y+dz)))
      }
      moved=true
      pos.needsUpdate=true
    },
    hide,
    dispose(){gate.geometry=stock;geometry.dispose()}
  }
}

export function createSmeeGuards(cars:Group[],layout:EndLayout,f:TrainSpec){
  const profile=drawgearProfile(f.series)!
  if(!f.series.startsWith('R62')){
    const cab=cars.find((_,i)=>layout[i].cab)
    const eyes=cab?.getObjectByName('guard_stowed')?.userData.cableEyes
    return createGuards(cars,layout,f,(cab,end)=>sockets(f,cab,end,eyes),profile,'smee')
  }
  const inverse=new Matrix4()
  return articulate(cars,layout,f,profile,i=>{
    const gates=(car:number,end:number)=>[-1,1].map(s=>foldingGate(cars[car],layout[car].reversed,end,s,f.length/2))
    const a=gates(i,1),b=gates(i+1,-1),all=[...a,...b]
    return {
      move(across:Matrix4){
        inverse.copy(across).invert()
        for(const gate of a)gate?.move(across)
        for(const gate of b)gate?.move(inverse)
      },
      hide(){for(const gate of all)gate?.hide()},
      dispose(){for(const gate of all)gate?.dispose()}
    }
  })
}
