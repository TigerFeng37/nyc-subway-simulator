// A sparse height map for mutual shading and glass reflections. At a
// five-metre step the empty ocean, the rivers and the gaps between lines
// would dominate a conventional city-wide map. Keep only occupied pages.
// RG8 stores a compressed roof elevation and a stable parcel tag so that
// glazing on a setback does not see a reflection of its own footprint.
import * as T from 'three'
import type {Districts} from './nyc-districts.ts'

const page=64,step=5,table=256
type Sheet={pixels:Uint8Array;size:number;count:number}
const cache=new WeakMap<Districts,Sheet>()

function build(t:Districts){
  const pages=new Map<number,Uint8Array>()
  const a=t.blocks
  const put=(u:number,v:number,h:number,tag:number)=>{
    const i=Math.floor(u/page),j=Math.floor(v/page)
    if(Math.abs(i)>=table/2||Math.abs(j)>=table/2)return
    const id=i+128+(j+128)*table
    let data=pages.get(id)
    if(data===undefined){
      data=new Uint8Array(page*page*2)
      pages.set(id,data)
    }
    const p=2*((u&63)+(v&63)*page)
    if(data[p]<h){
      data[p]=h;data[p+1]=tag
    }
  }
  // Intersect each scan line with the actual roof contour. A concave
  // tower can have several occupied intervals on the same line.
  const cuts:number[]=[]
  const polygon=(ring:ArrayLike<number>,cx:number,cz:number,y:number,tag:number)=>{
    let first=Infinity,last=-Infinity
    for(let i=4;i<ring.length;i+=2){
      first=Math.min(first,ring[i]);last=Math.max(last,ring[i])
    }
    const u0=Math.ceil((first*.1+cz)/step-.5),u1=(last*.1+cz)/step-.5
    for(let u=u0;u<u1;u++){
      cuts.length=0
      const s=((u+.5)*step-cz)*10
      for(let r=4;r<ring.length;r+=2){
        const next=r+2<ring.length?r+2:4
        if((ring[r]>s)===(ring[next]>s))continue
        const x=ring[r-1]+(s-ring[r])*(ring[next-1]-ring[r-1])/(ring[next]-ring[r])
        cuts.push((x*.1+cx)/step-.5)
      }
      cuts.sort((a,b)=>a-b)
      for(let n=1;n<cuts.length;n+=2)for(let x=Math.ceil(cuts[n-1]);x<cuts[n];x++)put(x,u,y,tag)
    }
  }
  for(let k=0;k<a.length;k+=8){
    const east=a[k]*.25,south=a[k+1]*.25
    const tag=1+Math.round((((Math.imul(a[k],3317)^Math.imul(a[k+1],9199))>>>0)%65521)/65521*254)
    const height=east===1182.5&&south===-2337.75?423:east===1601&&south===-2832.5?262.2:a[k+5]*.1
    const encode=(h:number)=>Math.min(255,Math.max(1,Math.round(Math.sqrt(h+Math.max(0,a[k+6]*.1))*11)))
    const zones=t.roofs.get(k)
    if(zones&&height===a[k+5]*.1){
      const scale=height/zones[zones.length-1][1]
      for(const zone of zones)polygon(zone,east,south,encode(zone[1]*scale),tag)
      continue
    }
    const w=a[k+2]*.05,l=a[k+3]*.05,roof=encode(height)
    const yaw=a[k+4]*.001,si=Math.sin(yaw),co=Math.cos(yaw)
    const dx=Math.abs(co)*w+Math.abs(si)*l,dz=Math.abs(si)*w+Math.abs(co)*l
    const left=Math.ceil((east-dx)/step-.5),right=(east+dx)/step-.5
    const top=Math.ceil((south-dz)/step-.5),bottom=(south+dz)/step-.5
    for(let z=top;z<bottom;z++)for(let x=left;x<right;x++){
      const u=(x+.5)*step-east,v=(z+.5)*step-south
      if(Math.abs(u*co+v*si)<=w&&Math.abs(v*co-u*si)<=l)put(x,z,roof,tag)
    }
  }
  // Reserve the top 256 rows for the page table. Each entry points to
  // a page in the same texture so the shader needs just one sampler.
  const cols=Math.ceil(Math.sqrt(pages.size))+1
  const size=cols*page+table
  const pixels=new Uint8Array(size*size*2)
  let n=0
  for(const [id,data] of pages){
    const i=n%cols,j=4+Math.floor(n/cols)
    pixels[id%table*2+Math.floor(id/table)*size*2]=i
    pixels[id%table*2+Math.floor(id/table)*size*2+1]=j
    for(let v=0;v<page;v++){
      const p=((j*page+v)*size+i*page)*2
      pixels.set(data.subarray(v*page*2,(v+1)*page*2),p)
    }
    n++
  }
  return {pixels,size,count:n}
}

export function relief(t:Districts){
  let sheet=cache.get(t)
  if(!sheet){sheet=build(t);cache.set(t,sheet)}
  const tex=new T.DataTexture(sheet.pixels,sheet.size,sheet.size,T.RGFormat)
  tex.name='NYC • roof elevations'
  tex.needsUpdate=true
  return tex
}

export const reliefShader=`
uniform sampler2D rooftops;
varying vec3 parcel;
float roofAt(vec2 p,float id){
  vec2 pixel=floor(p*.2);
  ivec2 index=ivec2(floor(pixel/64.)+128.);
  vec2 at=round(texelFetch(rooftops,index,0).rg*255.);
  if(at.y<1.)return -30.;
  ivec2 target=ivec2(at*64.+mod(pixel,64.));
  vec2 data=round(texelFetch(rooftops,target,0).rg*255.);
  return (abs(data.y-id)<.5||data.x<.5)?-30.:data.x*data.x/121.;
}
// Sample in exponentially longer steps along the horizontal projection
// of each ray. Distant blockers have softer edges and reduced weight,
// keeping shadow cuts still at the scale of a moving subway window.
float cityCover(vec3 dir,vec2 start,float id,float softness){
  float horizontal=length(dir.xz);
  vec3 ray=dir/max(.12,horizontal);
  float t=8.,cover=0.;
  for(int i=0;i<9;i++){
    float roof=roofAt(start+ray.xz*t,id);
    float diff=roof-parcel.y-ray.y*t;
    float width=softness+t*.057;
    float hit=smoothstep(-width,width,diff)*max(.36,1.-t*.00105);
    cover=max(cover,hit);
    t=t*1.53+3.;
  }
  return cover;
}
`
