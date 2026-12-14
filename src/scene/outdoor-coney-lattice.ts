// Distant trusswork uses crossed strips. A single indexed mesh for a
// whole ride keeps even the fine braces visible from the approach.
import {BufferGeometry,Color,Float32BufferAttribute,MeshBasicMaterial,Vector3} from 'three'
import type {Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'

export const tau=Math.PI*2
export const bulb='coney-marquee-bulbs'
export const ground=3.02

export function tubes(b:Batch,key='base'){
  const pos:number[]=[],rgb:number[]=[],ind:number[]=[]
  const colors=new Map<number,Color>()
  const d=new Vector3(),v=new Vector3(),w=new Vector3()
  function add(a:Vector3,z:Vector3,width:number,color:number){
    d.subVectors(z,a)
    if(d.lengthSq()<.00001)return
    d.normalize()
    v.set(-d.z,0,d.x)
    if(v.lengthSq()<.000001)v.set(1,0,0)
    v.setLength(width/2);w.crossVectors(d,v)
    let c=colors.get(color)
    if(!c){c=new Color(color);colors.set(color,c)}
    for(const axis of [v,w]){
      const j=pos.length/3
      pos.push(a.x+axis.x,a.y+axis.y,a.z+axis.z,a.x-axis.x,a.y-axis.y,a.z-axis.z,
        z.x-axis.x,z.y-axis.y,z.z-axis.z,z.x+axis.x,z.y+axis.y,z.z+axis.z)
      for(let i=0;i<4;i++)rgb.push(c.r,c.g,c.b)
      ind.push(j,j+1,j+2,j,j+2,j+3)
    }
  }
  function finish(){
    if(!pos.length)return
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(pos,3))
    g.setAttribute('color',new Float32BufferAttribute(rgb,3))
    g.setIndex(ind)
    g.computeVertexNormals()
    g.computeBoundingSphere()
    b.ownMesh(g,b.kit.material(key,true))
  }
  return {add,finish}
}
export type Lace=ReturnType<typeof tubes>

// Original lettering. The signs read from the station, skyline and
// boardwalk, so the silhouettes need to hold up at small mip levels.
export function marquee(b:Batch,name:string,color:string,vertical=false){
  const key='coney-lights-'+name
  if(!b.kit.has(key)){
    const rows=vertical?Array.from(name):name.split(' ')
    const map=canvasMap(vertical?128:512,128*rows.length,(p,w)=>{
      p.textAlign='center'
      p.textBaseline='middle'
      p.font='900 110px Arial, sans-serif'
      p.lineJoin='round'
      for(const [i,line] of rows.entries()){
        const y=128*i+68
        p.lineWidth=13
        p.strokeStyle='#611d1a'
        p.strokeText(line,w/2,y,w*.94)
        p.fillStyle=color
        p.fillText(line,w/2,y,w*.94)
      }
    })
    b.kit.set(key,new MeshBasicMaterial({map:b.kit.keep(map),alphaTest:.29}))
  }
  b.ownSign(key)
  return key
}
