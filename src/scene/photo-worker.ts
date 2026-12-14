import {BufferGeometry,BufferAttribute} from 'three'
import {MeshBVH,SAH} from 'three-mesh-bvh'

// Build the acceleration structure away from the controls. Geometry is a
// frozen copy, so its buffers can be transferred back without cloning.
self.onmessage=({data}:{data:Float32Array})=>{
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new BufferAttribute(data,3))
  const tree=new MeshBVH(geometry,{strategy:SAH,maxDepth:40,targetLeafSize:5})
  const packed=MeshBVH.serialize(tree,{cloneBuffers:false})
  self.postMessage({packed,positions:data},{transfer:[...packed.roots,packed.index!.buffer,data.buffer]})
}
