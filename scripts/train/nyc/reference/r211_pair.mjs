// A pair of closed R211 coaches at their in-service pitch for inspection
// outside the simulator. Retain the original GLB meshes and embedded maps.
// Run from the repository root with Node 22.18+.
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {Group,PerspectiveCamera} from 'three'
import {createR211Guards} from '../../../../src/train/r160-guards.ts'

function pair(bytes){
  const end=20+bytes.readUInt32LE(12)
  const doc=JSON.parse(bytes.subarray(20,end))
  const scene=doc.scenes[doc.scene]
  const {code,length,floor,doorWidth,doors,width}=scene.extras
  const cars=new Group()
  for(const side of [-1,1]){
    const car=new Group()
    car.position.z=side*length/2
    cars.add(car)
  }
  const layout=cars.children.map(()=>({cab:false,reversed:false}))
  const joint=createR211Guards(cars.children,layout,{length,floor})
  joint.update()
  const mesh=cars.children[0].getObjectByName('r211_side_guards')
  if(!mesh.visible)throw Error('Disconnected coach pair')
  const g=mesh.geometry
  g.computeBoundingBox()
  // Duplicate only the node hierarchy. Both coaches reference the same
  // mesh, material and texture indices, with independently sliding leaves.
  const n=doc.nodes.length
  const copy=structuredClone(doc.nodes)
  for(const node of copy)if(node.children)node.children=node.children.map(i=>i+n)
  doc.nodes.push(...copy)
  for(const leaf of ['a','b']){
    const door=doc.nodes.find(o=>o.name==='door_L'+doors.length+'_'+leaf)
    door.translation[2]+=(leaf==='a'?-1:1)*doorWidth/2
  }
  const bin=[bytes.subarray(end+8,end+8+doc.buffers[0].byteLength)]
  function append(attribute,type,limits={}){
    const {array,count}=attribute
    const raw=Buffer.from(array.buffer,array.byteOffset,array.byteLength)
    const offset=doc.buffers[0].byteLength
    const pad=Buffer.alloc((4-offset%4)%4)
    bin.push(pad,raw)
    doc.buffers[0].byteLength+=pad.length+raw.length
    const bufferView=doc.bufferViews.push({buffer:0,byteOffset:offset+pad.length,byteLength:raw.length})-1
    const componentType=array instanceof Float32Array?5126:array instanceof Uint32Array?5125:5123
    return doc.accessors.push({bufferView,componentType,count,type,...limits})-1
  }
  const attributes={
    POSITION:append(g.attributes.position,'VEC3',{min:g.boundingBox.min.toArray(),max:g.boundingBox.max.toArray()}),
    NORMAL:append(g.attributes.normal,'VEC3'),COLOR_0:append(g.attributes.color,'VEC3')
  }
  const indices=append(g.index,'SCALAR')
  const material=doc.materials.push({name:'Cable and ferrule',pbrMetallicRoughness:{
    roughnessFactor:mesh.material.roughness,metallicFactor:mesh.material.metalness}})-1
  const cables=doc.meshes.push({primitives:[{attributes,indices,material}]})-1
  const guard=doc.nodes.push({name:mesh.name,mesh:cables})-1
  const left=doc.nodes.push({name:'Coach 1',translation:[0,0,-length/2],children:[...scene.nodes,guard]})-1
  const right=doc.nodes.push({name:'Coach 2',translation:[0,0,length/2],children:scene.nodes.map(i=>i+n)})-1
  const camera=new PerspectiveCamera(35,16/9,.01,100)
  camera.position.set(-width/2-4.9,floor+1.05,.86)
  camera.lookAt(-width/2+.19,floor+.87,0)
  doc.cameras=[{type:'perspective',perspective:{yfov:camera.fov*Math.PI/180,znear:camera.near,zfar:camera.far}}]
  const view=doc.nodes.push({name:'Coupled ends',camera:0,translation:camera.position.toArray(),rotation:camera.quaternion.toArray()})-1
  scene.nodes=[left,right,view]
  scene.name=code+' coach connection'
  scene.extras={code,variant:'paired coaches',pitch:length,floor}
  joint.dispose()
  const header=Buffer.from(bytes.subarray(0,12))
  function chunk(tag,data,fill=0){
    const result=Buffer.alloc(8+Math.ceil(data.length/4)*4,fill)
    result.writeUInt32LE(result.length-8)
    result.write(tag,4,'ascii')
    data.copy(result,8)
    return result
  }
  const out=Buffer.concat([header,chunk('JSON',Buffer.from(JSON.stringify(doc)),32),chunk('BIN\0',Buffer.concat(bin))])
  out.writeUInt32LE(out.length,8)
  return out
}
await mkdir('artifacts',{recursive:true})
for(const code of ['R211A','R211S']){
  const file='artifacts/NYC-'+code+'-Coupled.glb'
  await writeFile(file,pair(await readFile('public/models/trains/'+code+'-coach.glb')))
  console.log(file)
}
