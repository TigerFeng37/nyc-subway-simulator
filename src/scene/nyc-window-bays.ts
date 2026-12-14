// A module spans exactly one bay and one floor. Its recess and all
// projecting stonework stay in metres when the bay is resized in X/Y.
// Shared between properties. No hidden back faces on the trim.
import * as T from 'three'

type Point=[number,number,number]
export const bay={
  painted:-1,plain:0,return:1,stone:2,sash:3,pair:4,panel:5,loft:6,door:7,shop:8
} as const
const shapes=new Map<number,T.BufferGeometry>()
export function windowBay(type:number,cover=0){
  const key=type*10+cover
  const cached=shapes.get(key)
  if(cached)return cached
  const xyz:number[]=[],uv:number[]=[],part:number[]=[],indices:number[]=[]
  function quad(mode:number,a:Point,b:Point,c:Point,d:Point,low=0,high=1){
    const j=xyz.length/3
    xyz.push(...a,...b,...c,...d)
    uv.push(0,low,1,low,1,high,0,high)
    for(let n=0;n<4;n++)part.push(mode,cover)
    indices.push(j,j+1,j+2,j,j+2,j+3)
  }
  function front(mode:number,l:number,r:number,b:number,t:number,z=0){
    quad(mode,[l,b,z],[r,b,z],[r,t,z],[l,t,z])
  }
  // Viewed from the street. Positive depth for a projection, negative
  // depth for a reveal. The winding of the returns follows the depth.
  function returns(mode:number,w:number,b:number,t:number,z:number){
    quad(mode,[-w,b,0],[-w,b,z],[-w,t,z],[-w,t,0])
    quad(mode,[w,b,z],[w,b,0],[w,t,0],[w,t,z])
    quad(mode,[-w,t,z],[w,t,z],[w,t,0],[-w,t,0])
    quad(mode,[-w,b,0],[w,b,0],[w,b,z],[-w,b,z])
  }
  function trim(w:number,b:number,t:number,z:number){
    front(bay.stone,-w,w,b,t,z)
    returns(bay.stone,w,b,t,z)
  }
  if(type===bay.plain||type===bay.painted)front(type,-.5,.5,0,1)
  else if(type===bay.shop){
    // A glazed display, deep fascia board and the underside of its hood.
    const depth=cover===1?.805:.231,seam=cover===2?.703:.752
    const top=cover===1?.144:depth
    quad(type,[-.5,0,.035],[.5,0,.035],[.5,seam,.035],[-.5,seam,.035],0,seam)
    quad(type,[-.5,seam,depth],[.5,seam,depth],[.5,1,top],[-.5,1,top],seam,1)
    quad(2,[-.5,seam,.035],[.5,seam,.035],[.5,seam,depth],[-.5,seam,depth])
    for(const s of [-.5,.5])
      quad(2,[s,seam,.035],[s,seam,depth],[s,1,top],[s,1,.035])
  }else{
    const narrow=type===bay.sash,entry=type===bay.door
    const wide=type===bay.loft||type===bay.panel
    const w=narrow?.221:entry?.247:wide?.383:.322
    const b=entry?.105:wide?.154:.246,t=wide?.906:.858
    const depth=entry?-.303:wide?-.108:-.155
    front(0,-.5,-w,0,1)
    front(0,w,.5,0,1)
    front(0,-w,w,0,b)
    front(0,-w,w,t,1)
    returns(1,w,b,t,depth)
    front(type,-w,w,b,t,depth)
    trim(w+.028,b-(entry?.044:.032),b,entry?.264:.111)
    if(narrow||entry)trim(w+.034,t,t+.056,entry?.196:.081)
  }
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  shape.setAttribute('detailPart',new T.Float32BufferAttribute(part,2))
  shape.setIndex(indices);shape.computeVertexNormals();shape.computeBoundingSphere()
  shapes.set(key,shape)
  return shape
}
