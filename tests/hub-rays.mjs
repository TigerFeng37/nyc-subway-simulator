// Narrow-phase eye clearance tests across several platforms. THREE's
// InstancedMesh.raycast tests every instance. Bucket the instance bounds
// once so each short walking segment only tests its neighbours.
import assert from 'node:assert/strict'
import {Box3,Matrix4,Mesh,Raycaster,Vector3} from 'three'

export function headroom({nyc,batch,steps}){
  if(!process.env.ATLAS_RAYS)return
  const buckets=new Map()
  const v=new Vector3()
  function keys(bounds,fn){
    const {min,max}=bounds
    for(let x=Math.floor(min.x/8);x<=Math.floor(max.x/8);x++)
      for(let z=Math.floor(min.z/8);z<=Math.floor(max.z/8);z++)fn(x+','+z)
  }
  for(const group of [batch.group,steps.group]){
    group.updateMatrixWorld(true)
    group.traverse(object=>{
      if(!object.isMesh)return
      const geometry=object.geometry
      if(!geometry.boundingBox)geometry.computeBoundingBox()
      for(let i=0;i<(object.isInstancedMesh?object.count:1);i++){
        const matrix=new Matrix4()
        if(object.isInstancedMesh)object.getMatrixAt(i,matrix)
        matrix.premultiply(object.matrixWorld)
        function keep(bounds,source){
          const instance={object,matrix,bounds,source}
          keys(bounds,key=>{
            if(!buckets.has(key))buckets.set(key,[])
            buckets.get(key).push(instance)
          })
        }
        // One continuous wall mesh may be 200 m long. Preserve the
        // renderer's triangles and material side, but index shorter
        // runs in the same grid as the platform's individual posts.
        const {index,attributes:{position},drawRange}=geometry
        const end=Math.min(index?.count??position.count,drawRange.start+drawRange.count)
        if(end-drawRange.start<768||object.isInstancedMesh||object.isSkinnedMesh){
          keep(geometry.boundingBox.clone().applyMatrix4(matrix),geometry)
          continue
        }
        for(let start=drawRange.start;start<end;start+=96){
          const count=Math.min(end-start,96)
          const bounds=new Box3()
          for(let j=start;j<start+count;j++){
            v.fromBufferAttribute(position,index?index.getX(j):j)
            bounds.expandByPoint(v.applyMatrix4(matrix))
          }
          const part=Object.create(geometry)
          part.drawRange={start,count}
          keep(bounds,part)
        }
      }
    })
  }
  const marker=new Mesh()
  function eye(p){
    if(p instanceof Vector3)return p
    const a=nyc.times.point(p.d,p.x,p.height+1.673)
    return new Vector3(a.x,a.y,a.z)
  }
  return (a,z,label)=>{
    const from=eye(a),to=eye(z)
    const ray=new Raycaster(from,to.clone().sub(from).normalize(),0,from.distanceTo(to))
    const segment=new Box3().setFromPoints([from,to])
    keys(segment,key=>{
      for(const {object,bounds,matrix,source} of buckets.get(key)??[]){
        if(!bounds.intersectsBox(segment))continue
        marker.geometry=source
        marker.material=object.material
        marker.matrixWorld.copy(matrix)
        const hit=ray.intersectObject(marker)[0]
        assert.ok(!hit,label+' headroom at '+JSON.stringify(a)+' through '+object.parent.name+' '+object.material.name)
      }
    })
  }
}
