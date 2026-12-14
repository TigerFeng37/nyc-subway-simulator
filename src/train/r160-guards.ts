import {BufferAttribute,BufferGeometry,Color,DynamicDrawUsage,Group,Matrix4,Mesh,MeshStandardMaterial,Quaternion,Sphere,Vector3} from 'three'
import {drawgearProfile,r160Profile,r211Profile,type TrainSpec} from './fleet.ts'

// The outer hooks are on different castings at a coupled pair of cabs
// (car 8822) and the stainless intermediate ends (car 9185).
function hooks(f:TrainSpec,cab:boolean,end:number){
  const points:Vector3[]=[]
  const z=end*(f.length/2-r160Profile.guardSetback)
  for(const side of [-1,1]){
    if(cab){
      for(const y of [.12,.72,1.32]){
        const inset=Math.max(y-f.waist,0)*f.sideSlope
        points.push(new Vector3(side*(1.477-inset),f.floor+y,z))
      }
    }else{
      // Centres after the waist fold and the corner return in section.py.
      for(const [x,y] of [[1.41855,.15587],[1.41870,.69099],[1.38160,1.22818]]){
        points.push(new Vector3(side*x,f.floor+y,z))
      }
    }
  }
  return points
}

// Convert a rotation in the car root's frame to the model frame. The rear
// cab of each unit is rotated inside its root, including its two pivots.
function drawgear(car:Group,reversed:boolean,towardNext:boolean){
  const model=car.children[0]
  const node=model?.getObjectByName(reversed===towardNext?'drawgear_front':'drawgear_rear')
  if(!node)return
  const inverse=model.quaternion.clone().invert()
  return (rotation:Quaternion,scale:number)=>{
    node.quaternion.copy(inverse).multiply(rotation).multiply(model.quaternion)
    node.scale.z=scale
  }
}

// Keep adjacent rings on either side of the transition from the
// crimped metal at each pin to the narrower tan jacket.
const jacketSamples=[0,.08,.09,.2,.35,.5,.65,.8,.91,.92,1]
// The IRT springs have a succession of bright coils with dark valleys.
const springSamples=[0,.08,...Array.from({length:37},(_,i)=>.09+.82*i/36),.92,1]
const sides=6
const rings=Array.from({length:sides},(_,i)=>{
  const a=i*2*Math.PI/sides
  return {cos:Math.cos(a),sin:Math.sin(a)}
})

export type EndLayout=readonly {cab:boolean,reversed:boolean}[]
type Dimensions=Pick<TrainSpec,'length'|'floor'>
type Mounts=(cab:boolean,end:number)=>Vector3[]

export function createR160Guards(cars:Group[],layout:EndLayout,f:TrainSpec){
  return createGuards(cars,layout,f,(cab,end)=>hooks(f,cab,end),drawgearProfile(f.series)!,'r160')
}

/** The silver springs on the IRT cars meet two different end mouldings.
 * Pin locations are stored in the GLB in the finished car section. */
export function createIrtGuards(cars:Group[],layout:EndLayout,f:TrainSpec){
  const ends=cars.find((_,i)=>layout[i].cab)??cars[0]
  const front=ends?.getObjectByName('guard_eyes_1')?.userData.cableEyes
  const rear=ends?.getObjectByName('guard_eyes_2')?.userData.cableEyes
  if(!front||!rear)return  // A previous cached model has no pins.
  function mounts(cab:boolean,end:number){
    const p:number[]=cab?front:rear
    return [-1,1].flatMap(s=>[0,3,6].map(i=>
      new Vector3(s*p[i],f.floor+p[i+1],end*(f.length/2-p[i+2]))))
  }
  return createGuards(cars,layout,f,mounts,drawgearProfile(f.series)!,'irt')
}

// Socket centres after forming the lower and upper slopes, in metres.
// A closed cab car's passenger end has exactly the coach's fittings.
export function createR211Guards(cars:Group[],layout:EndLayout,f:Dimensions){
  function mounts(cab:boolean,end:number){
    const pins=cab?[
      [1.419378,.143715,.512007],[1.437623,.673976,.512007],[1.404385,1.193685,.512007]
    ]:[
      [1.487372,.158742,.385],[1.509294,.704855,.385],[1.463983,1.249576,.385]
    ]
    return [-1,1].flatMap(s=>pins.map(([x,y,d])=>new Vector3(s*x,f.floor+y,end*(f.length/2-d))))
  }
  return createGuards(cars,layout,f,mounts,r211Profile,'r211')
}

type Profile={drawbarHeight:number,drawbarLength:number}
type Guard={move:(across:Matrix4)=>void,hide:()=>void,dispose:()=>void}

// Solve the drawbars and the moving parts of each joint in the first
// car's frame. This keeps millimetre precision even on long routes.
export function articulate(cars:Group[],layout:EndLayout,f:Dimensions,profile:Profile,guard?:(i:number)=>Guard){
  const {drawbarHeight,drawbarLength}=profile
  const across=new Matrix4(),target=new Vector3(),tangent=new Vector3()
  const lateral=new Vector3(),up=new Vector3()
  const pivot=new Vector3(0,drawbarHeight,f.length/2-drawbarLength)
  const basis=new Matrix4(),rotation=new Quaternion(),inverse=new Quaternion(),neutral=new Quaternion()
  const joints=cars.slice(0,-1).map((a,i)=>{
    const b=cars[i+1],last=new Matrix4()
    const gearA=drawgear(a,layout[i].reversed,true)
    const gearB=drawgear(b,layout[i+1].reversed,false)
    const fittings=guard?.(i)
    let active=false
    function reset(){
      if(!active)return
      active=false
      gearA?.(neutral,1)
      gearB?.(neutral,1)
      fittings?.hide()
    }
    function update(){
      if(!a.visible||!b.visible||!a.parent||a.parent!==b.parent)return reset()
      across.copy(a.matrix).invert().multiply(b.matrix)
      target.set(0,0,-f.length/2).applyMatrix4(across)
      if(Math.hypot(target.x,target.y,target.z-f.length/2)>1)return reset()
      if(active&&last.equals(across))return
      active=true
      last.copy(across)
      if(gearA&&gearB){
        // Aim both halves along the same chord. Share the roll between
        // cars, then take up residual suspension travel at the midpoint.
        tangent.set(0,pivot.y,-pivot.z).applyMatrix4(across).sub(pivot)
        const scale=tangent.length()/(2*drawbarLength)
        tangent.normalize()
        up.set(0,1,0).transformDirection(across)
        up.y+=1
        lateral.crossVectors(up,tangent).normalize()
        up.crossVectors(tangent,lateral)
        rotation.setFromRotationMatrix(basis.makeBasis(lateral,up,tangent))
        gearA(rotation,scale)
        gearB(inverse.setFromRotationMatrix(across).invert().multiply(rotation),scale)
      }
      fittings?.move(across)
    }
    return {update,reset,dispose:fittings?.dispose}
  })
  return {
    update(){
      for(const car of cars)if(car.visible)car.updateMatrix()
      for(const joint of joints)joint.update()
    },
    dispose(){
      for(const joint of joints){
        joint.reset()
        joint.dispose?.()
      }
      joints.length=0
    }
  }
}

/** One draw per coupling for all six cables and, where fitted, two keepers. */
export function createGuards(cars:Group[],layout:EndLayout,f:Dimensions,mounts:Mounts,profile:Profile,
                             family:'r160'|'r211'|'smee'|'irt'){
  const r211=family==='r211',smee=family==='smee',irt=family==='irt',metal=r211||irt
  const samples=irt?springSamples:jacketSamples
  const material=new MeshStandardMaterial({vertexColors:true,roughness:metal?.34:.49,metalness:metal?.69:.21})
  if(metal)material.name='steel'
  const target=new Vector3(),center=new Vector3(),tangent=new Vector3()
  const lateral=new Vector3(),up=new Vector3(),normal=new Vector3()
  const assembly=articulate(cars,layout,f,profile,i=>{
    const a=cars[i],b=cars[i+1]
    // Root +Z always faces the next car, even at two driving ends.
    const cabA=layout[i].cab&&layout[i].reversed
    const cabB=layout[i+1].cab&&!layout[i+1].reversed
    const stowedA=smee&&cabA&&a.getObjectByName('guard_stowed')
    const stowedB=smee&&cabB&&b.getObjectByName('guard_stowed')
    const from=mounts(cabA,1),to=mounts(cabB,-1)
    const cableCount=from.length
    // The two high jumper sockets are fitted only to intermediate IRT ends.
    if(irt&&!cabA&&!cabB){
      for(const side of [-1,1]){
        const depth=f.length/2-.232
        from.push(new Vector3(side*.487,f.floor+1.54,depth))
        to.push(new Vector3(side*.487,f.floor+1.54,-depth))
      }
    }
    // Car 4123 at Broad Channel and 9185 both show a short black strap
    // between the two lower runs. Its ends move with the cable midpoints.
    const midpoints=from.map(()=>new Vector3())
    const stride=samples.length*sides
    const keepers=smee||irt?0:2
    const count=(from.length+keepers)*stride
    const dynamic=()=>new BufferAttribute(new Float32Array(3*count),3).setUsage(DynamicDrawUsage)
    const pos=dynamic(),norm=dynamic()
    const colors=new BufferAttribute(new Float32Array(3*count),3)
    const indices:number[]=[]
    const ferrule=new Color(metal?0xc2c7c9:smee?0x989184:0x5f5d56)
    const jacket=new Color(metal?0xb0ada5:smee?0x625446:0xd6b286)
    const webbing=new Color(0x232326),valley=new Color(0x686660)
    for(let j=0;j<count;j++){
      const ring=Math.floor(j/sides)%samples.length,t=samples[ring]
      const c=t<.09||t>.91?ferrule:j>=cableCount*stride?webbing:irt&&ring%2?valley:jacket
      colors.setXYZ(j,c.r,c.g,c.b)
      if(t===1)continue
      const k=j%sides===sides-1?j+1-sides:j+1
      indices.push(j,k,k+sides,j,k+sides,j+sides)
    }
    const g=new BufferGeometry()
    g.setAttribute('position',pos).setAttribute('normal',norm).setAttribute('color',colors)
    g.setIndex(indices)
    g.boundingSphere=new Sphere(new Vector3(0,f.floor+.7,f.length/2),2.5)
    const mesh=new Mesh(g,material)
    mesh.name=family+'_side_guards'
    mesh.visible=false
    a.add(mesh)
    function visible(connected:boolean){
      mesh.visible=connected
      if(stowedA)stowedA.visible=!connected
      if(stowedB)stowedB.visible=!connected
    }
    function collapse(index:number,start:Vector3){
      for(let j=index*stride;j<(index+1)*stride;j++){
        pos.setXYZ(j,start.x,start.y,start.z)
        norm.setXYZ(j,0,1,0)
      }
    }
    function tube(index:number,start:Vector3,end:Vector3,sag:number){
      const strap=index>=from.length
      const sleeveRadius=irt?.018:smee?.017:strap||!r211?.013:.018
      const jumper=irt&&index>=cableCount
      const bodyRadius=strap?.007:jumper?.016:irt?.022:r211?.015:smee?.012:.010
      let vertex=index*stride
      for(const t of samples){
        center.lerpVectors(start,end,t)
        center.y-=4*sag*t*(1-t)
        tangent.subVectors(end,start)
        tangent.y-=4*sag*(1-2*t)
        if(strap)lateral.set(tangent.y,-tangent.x,0).normalize()
        else lateral.set(tangent.z,0,-tangent.x).normalize()
        up.crossVectors(tangent,lateral).normalize()
        const radius=t<.09||t>.91?sleeveRadius:bodyRadius
        const width=strap?.019:radius
        for(const {cos,sin} of rings){
          normal.copy(lateral).multiplyScalar(cos*radius).addScaledVector(up,sin*width)
          pos.setXYZ(vertex,center.x+normal.x,center.y+normal.y,center.z+normal.z)
          // Elliptical webbing needs the inverse scale for its normal.
          if(strap)normal.copy(lateral).multiplyScalar(cos*width).addScaledVector(up,sin*radius).normalize()
          else normal.multiplyScalar(1/radius)
          norm.setXYZ(vertex++,normal.x,normal.y,normal.z)
        }
      }
    }
    function move(across:Matrix4){
      visible(true)
      for(let n=0;n<from.length;n++){
        const start=from[n]
        target.copy(to[n]).applyMatrix4(across)
        // When the inside hooks pass one another, collapse just that
        // span behind its pin and leave the outside cables in place.
        if(target.z<=start.z){
          midpoints[n].copy(start)
          collapse(n,start)
          continue
        }
        const span=start.distanceTo(target)
        const rest=f.length-start.z+to[n].z
        // Keep the lowest cable above the step and pull the outside
        // runs taut as the distance between their pins increases.
        const drop=r211?.24:irt?(n>=cableCount?.115:.18):smee?.29:.10+.026*(n%3)
        const sag=Math.min(start.y-f.floor-.025,.31*span,drop*rest*Math.sqrt(rest/span))
        midpoints[n].lerpVectors(start,target,.5)
        midpoints[n].y-=sag
        tube(n,start,target,sag)
      }
      for(let side=0;side<keepers;side++){
        const lower=side*3,upper=lower+1,index=from.length+side
        const a=midpoints[lower],b=midpoints[upper]
        if(a.z<=from[lower].z||b.z<=from[upper].z)collapse(index,a)
        else tube(index,a,b,0)
      }
      pos.needsUpdate=norm.needsUpdate=true
    }
    return {move,hide(){visible(false)},dispose(){mesh.removeFromParent();g.dispose()}}
  })
  let disposed=false
  return {update:assembly.update,dispose(){
    if(disposed)return
    disposed=true
    assembly.dispose()
    material.dispose()
  }}
}
