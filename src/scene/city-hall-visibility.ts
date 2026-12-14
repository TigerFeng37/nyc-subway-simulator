import {Box3,Frustum,InstancedMesh,Matrix4,Sphere,Vector3,type Camera,type Object3D} from 'three'
import {hall,type CityHallLoop} from '../nyc-city-hall.ts'
import {spring,stairHall,wall} from './city-hall-shapes.ts'
import {coord} from './geometry.ts'
import type {Station} from './station.ts'

type Rooms=NonNullable<Station['cityHall']>

// Keep a full copy of the stationary instance transforms. A whole row of
// ceiling bays otherwise gets drawn whenever *one* tile enters the view.
function instances(mesh:InstancedMesh){
  const count=mesh.count,matrix=mesh.instanceMatrix,color=mesh.instanceColor
  const transforms=matrix.array.slice(),shades=color?.array.slice()
  const shape=mesh.geometry
  if(!shape.boundingBox)shape.computeBoundingBox()
  const transform=new Matrix4()
  const bounds=Array.from({length:count},(_,i)=>{
    mesh.getMatrixAt(i,transform)
    return shape.boundingBox!.clone().applyMatrix4(transform).expandByScalar(.075)
  })
  function dirty(){
    matrix.needsUpdate=true
    if(color)color.needsUpdate=true
  }
  return {
    trim(view:Frustum){
      let n=0
      for(let i=0;i<count;i++)if(view.intersectsBox(bounds[i])){
        if(n!==i){
          matrix.array.set(transforms.subarray(16*i,16*(i+1)),16*n)
          if(color&&shades)color.array.set(shades.subarray(3*i,3*(i+1)),3*n)
        }
        n++
      }
      if(n<count){mesh.count=n;dirty()}
    },
    restore(){
      if(mesh.count===count)return
      mesh.count=count
      matrix.array.set(transforms)
      if(color&&shades)color.array.set(shades)
      dirty()
    }
  }
}

// The only sightlines between the four rooms go through these openings.
// Build conservative bounds in the same world coordinates as the static
// batches. Never trim the light probes, mirrors or photo-mode geometry.
export class CityHallVisibility {
  private view=new Frustum()
  private matrix=new Matrix4()
  private door=new Box3()
  private portals:Sphere[]
  private bays:ReturnType<typeof instances>[]=[]
  private hidden:Object3D[]=[]
  private rooms:Rooms
  private loop:CityHallLoop
  constructor(loop:CityHallLoop,rooms:Rooms){
    this.rooms=rooms;this.loop=loop
    this.portals=[loop.start,loop.finish].map(d=>new Sphere(coord(loop.frame(d),0,2),3.67))
    const f=loop.frame(loop.bay(hall.stairs))
    // Include the two brick piers and both ends of the marble cap,
    // which project past the clear opening into the neighbouring bays.
    const width=(hall.radius+wall)*Math.sin(loop.pitch/(2*hall.radius))+.14
    for(const y of [.78,spring+2.67])for(const x of [stairHall.front-.2,stairHall.front+.83]){
      const v=coord(f,x,y)
      for(const d of [-width,width])this.door.expandByPoint(new Vector3(v.x+f.dx*d,v.y,v.z+f.dz*d))
    }
    for(const mesh of rooms.chamber.group.children){
      if(!(mesh instanceof InstancedMesh)||mesh.count<2||mesh.count>96)continue
      const size=mesh.geometry.index?.count??mesh.geometry.getAttribute('position').count
      if(size*mesh.count>6000)this.bays.push(instances(mesh))
    }
  }
  private hide(o:Object3D){
    if(o.visible){this.hidden.push(o);o.visible=false}
  }
  render(camera:Camera,d:number,insideStair:boolean,draw:()=>void){
    const {rooms,loop,view}=this
    camera.updateMatrixWorld()
    view.setFromProjectionMatrix(this.matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    if(!view.intersectsBox(this.door))this.hide(insideStair?rooms.chamber.group:rooms.stair.group)
    if(!rooms.chamber.group.visible||d>loop.start&&!view.intersectsSphere(this.portals[0]))this.hide(rooms.approach.group)
    if(!rooms.chamber.group.visible||d<loop.finish&&!view.intersectsSphere(this.portals[1]))this.hide(rooms.returning.group)
    try{
      if(rooms.chamber.group.visible)for(const bay of this.bays)bay.trim(view)
      draw()
    }finally{
      for(const bay of this.bays)bay.restore()
      for(const object of this.hidden)object.visible=true
      this.hidden.length=0
    }
  }
}

const cache=new WeakMap<Rooms,CityHallVisibility>()
export function cityHallVisibility(loop:CityHallLoop,rooms:Rooms){
  let visibility=cache.get(rooms)
  if(!visibility){
    visibility=new CityHallVisibility(loop,rooms)
    cache.set(rooms,visibility)
  }
  return visibility
}
