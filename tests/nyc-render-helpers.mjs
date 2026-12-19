import * as T from 'three'
import {Course} from '../src/course.ts'
import {unionJourney,unionTracks} from '../src/union.ts'
import {Surfaces} from '../src/scene/materials.ts'

// Track continuity and clearance probes follow both polished and idle rails.
export function isRailSurface(mesh){
  return mesh.material.name==='chrome'||mesh.material.name==='rail-oxide'
}
export function mockKit(t){
  const ctx=new Proxy({},{get:()=>()=>ctx})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  globalThis.Path2D=class{}
  const kit=new Surfaces()
  for(const name of ['ad0','ad1','ad2','ad3','tile','grime','column','sleeper','bed','cement','liner','porcelain','granite','stone'])
    kit.set(name,new T.MeshStandardMaterial())
  t.after(()=>{kit.dispose();delete globalThis.document;delete globalThis.Path2D})
  return kit
}
export function course(route,dir){
  const {line}=unionJourney(route,dir,false,true)
  return new Course(line,dir,unionTracks(line))
}
