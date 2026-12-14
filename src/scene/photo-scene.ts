import * as T from 'three'
import {snapshotPose} from './commuter-models.ts'
import {panel} from './vehicle-parts.ts'

// The live railway contains miles of track. Keep a camera-local triangle
// snapshot for secondary rays. The primary image still contains the whole
// skyline, shader-driven signs, glass and moving characters.
type Surface=T.MeshStandardMaterial|T.MeshBasicMaterial
type Part={geometry:T.BufferGeometry;matrix:T.Matrix4;material:Surface;color:T.Color;distance:number;pose?:Float32Array}
const size=1024

export function photoDimensions(aspect:number,longEdge:number){
  return [Math.max(1,Math.round(longEdge*Math.min(1,aspect))),
    Math.max(1,Math.round(longEdge*Math.min(1,1/aspect)))] as const
}

function gather(scene:T.Scene,camera:T.PerspectiveCamera,radius:number){
  const parts:Part[]=[]
  const view=new T.Matrix4(),model=new T.Matrix4(),instance=new T.Matrix4(),sphere=new T.Sphere()
  scene.traverseVisible(o=>{
    if(!(o instanceof T.Mesh))return
    const m=o.material,g=o.geometry
    if(!(m instanceof T.MeshStandardMaterial||m instanceof T.MeshBasicMaterial))return
    if(!m.visible||m.transparent&&m.name!=='glass'||!g.attributes.position||!o.layers.test(camera.layers))return
    if(!g.boundingSphere)g.computeBoundingSphere()
    view.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld)
    const instanced=o instanceof T.InstancedMesh?o:undefined
    for(let i=0;i<(instanced?.count??1);i++){
      if(instanced){
        instanced.getMatrixAt(i,instance)
        model.multiplyMatrices(view,instance)
      }else model.copy(view)
      sphere.copy(g.boundingSphere!).applyMatrix4(model)
      const distance=Math.max(0,sphere.center.length()-sphere.radius)
      if(distance>radius)continue
      const color=new T.Color()
      if(instanced?.instanceColor)instanced.getColorAt(i,color)
      // Parked vehicles encode ignition state in the paint's red sign.
      if(m.name==='astoriaVehicles')color.r=Math.abs(color.r)
      const pose=g.hasAttribute('joints')?snapshotPose(m,color.r):undefined
      if(pose){
        if(color.g<.5)continue
        color.setRGB(.32,.31,.3)
      }
      parts.push({geometry:g,matrix:model.clone(),material:m,color:color.multiply(m.color),distance,pose})
    }
  })
  return parts.sort((a,b)=>a.distance-b.distance)
}

function skin(g:T.BufferGeometry,pose:Float32Array,id:number,v:T.Vector3,w:number){
  const {joints,weights}=g.attributes,{x,y,z}=v
  v.setScalar(0)
  for(let j=0;j<4;j++){
    const weight=weights.getComponent(id,j)
    if(!weight)continue
    const i=joints.getComponent(id,j)*12
    v.x+=weight*(x*pose[i]+y*pose[i+1]+z*pose[i+2]+w*pose[i+3])
    v.y+=weight*(x*pose[i+4]+y*pose[i+5]+z*pose[i+6]+w*pose[i+7])
    v.z+=weight*(x*pose[i+8]+y*pose[i+9]+z*pose[i+10]+w*pose[i+11])
  }
}

// Surface code packs a small integer category and perceptual roughness.
// Negative values are light sources. Positive values are diffuse, polished
// metal, glass and varnished paint respectively.
function finish(m:Surface){
  if(m instanceof T.MeshBasicMaterial||m.name==='light'||m.emissiveIntensity*m.emissive.r>1)return -1
  if(m.name==='glass')return 2.068
  if(m.name==='steel'&&m.roughnessMap)return 1.24
  if(m.name==='chrome'||m.name==='rail-crown')return 1.14
  const roughness=T.MathUtils.clamp(m.roughness,.06,.94)
  return m.metalness>.46?1+roughness:m.name==='paint'?3.22:roughness
}

export async function photoScene(scene:T.Scene,camera:T.PerspectiveCamera,signal:AbortSignal,budget=380000,radius=23){
  signal.throwIfAborted()
  const positions=new Float32Array(budget*9),normals=new Int8Array(budget*9)
  const materials=new Float32Array(Math.ceil(budget/size)*size*4)
  const vertices=[new T.Vector3(),new T.Vector3(),new T.Vector3()]
  const a=new T.Vector3(),b=new T.Vector3(),normal=new T.Vector3(),tint=new T.Color(),rgb=new T.Color()
  const normalMatrix=new T.Matrix3(),id=[0,0,0]
  let count=0,deadline=performance.now()+12
  for(const {geometry:g,matrix,material:m,color,pose} of gather(scene,camera,radius)){
    const {position:p,normal:n,color:c}=g.attributes
    const code=finish(m),index=g.index
    const start=g.drawRange.start,end=Math.min(start+g.drawRange.count,index?.count??p.count)
    normalMatrix.getNormalMatrix(matrix)
    for(let i=start;i+2<end&&count<budget;i+=3){
      if((i&4095)===0&&performance.now()>deadline){
        await new Promise<void>(resolve=>setTimeout(resolve,0))
        signal.throwIfAborted()
        deadline=performance.now()+12
      }
      for(let j=0;j<3;j++){
        id[j]=index?index.getX(i+j):i+j
        vertices[j].fromBufferAttribute(p,id[j])
        if(pose)skin(g,pose,id[j],vertices[j],1)
        vertices[j].applyMatrix4(matrix)
      }
      const [v0,v1,v2]=vertices
      const d2=Math.min(v0.lengthSq(),v1.lengthSq(),v2.lengthSq())
      a.subVectors(v1,v0);b.subVectors(v2,v0)
      // Include long station slabs whose endpoints are outside the sphere.
      if(d2>radius*radius&&d2>(radius+a.length()+b.length())**2)continue
      a.cross(b)
      const area=a.lengthSq()
      if(area<1e-15||area<1.8e-10*d2*d2&&code>=0)continue
      if(!n)a.normalize()
      rgb.setRGB(0,0,0)
      for(let j=0;j<3;j++){
        const offset=count*9+j*3
        vertices[j].toArray(positions,offset)
        if(n){
          normal.fromBufferAttribute(n,id[j])
          if(pose)skin(g,pose,id[j],normal,0)
          normal.applyNormalMatrix(normalMatrix)
          if(normal.lengthSq()<.001)normal.copy(a).normalize()
        }
        else normal.copy(a)
        normal.multiplyScalar(127).toArray(normals,offset)
        if(c&&m.vertexColors)rgb.add(tint.fromBufferAttribute(c,id[j]))
      }
      if(c&&m.vertexColors){
        const finish=m.name==='astoriaVehicles'?g.attributes.panel.getX(id[0]):undefined
        rgb.multiplyScalar(1/3)
        if(finish===undefined||finish===panel.paint||finish===panel.door)rgb.multiply(color)
        else if(finish===panel.wheel||finish===panel.steelWheel)rgb.setHex(0x383a3b)
        else if(finish===panel.farWindow||finish===panel.vanWindow)rgb.setHex(0x2d3a44)
      }
      else rgb.copy(color)
      if(m instanceof T.MeshStandardMaterial&&code<0)rgb.add(tint.copy(m.emissive).multiplyScalar(m.emissiveIntensity))
      rgb.toArray(materials,count*4)
      materials[count*4+3]=code
      count++
    }
    if(count===budget)break
  }
  if(!count)throw Error('No geometry for photo')
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(positions.subarray(0,count*9),3))
  geometry.setAttribute('normal',new T.BufferAttribute(normals.subarray(0,count*9),3,true))
  const rows=Math.ceil(count/size)
  const surfaces=new T.DataTexture(materials.subarray(0,rows*size*4),size,rows,T.RGBAFormat,T.FloatType)
  surfaces.needsUpdate=true
  return {geometry,surfaces,dispose(){geometry.dispose();surfaces.dispose()}}
}
