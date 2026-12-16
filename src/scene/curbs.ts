import * as T from 'three'
import type {Tile} from '../city.ts'
import type {Course} from '../course.ts'
import {clamp,pointAt} from '../lines.ts'
import type {Batch} from './geometry.ts'
import type {Surfaces} from './materials.ts'
import {streetDrainage} from './street-drainage.ts'
import {trafficPaint} from './nyc-asphalt.ts'
import {crosswalkBars,buffer,walk,white,ft} from './road-markings.ts'
import {wearMap} from './wear-map.ts'
import {prefs} from '../preferences.ts'

type Crossing={d:number;width:number;angle:number}
export type Mouth={d:number;half:number;side:number;skew:number}
const network=new WeakMap<Course,{tiles:Tile[];cache:Map<number,Mouth[]>}>()
export function curbSurvey(c:Course,tiles:Tile[]){
  network.set(c,{tiles,cache:new Map()})
}

// A named cross street may end at the avenue, or meet the other side
// several metres further up the block. Intersect the actual map linework
// with each sidewalk separately, in the same frame as the ground atlas.
export function mouths(c:Course,row:Crossing,width:number){
  const district=network.get(c)
  const known=district?.cache.get(row.d)
  if(known)return known
  const {d,angle}=row,p=c.frame(d),q=pointAt(c.line.path,c.dir>0?d:c.length-d)
  const reaches=width+2,street=new Map<number,Mouth>()
  const projected=-Math.tan(angle)
  if(district)for(const tile of district.tiles){
    const east=tile.x-q.x,south=tile.y-q.y,unit=tile.size/4096
    if(!tile.lines||east>64||south>64||east+tile.size< -64||south+tile.size< -64)continue
    for(const [kind,data] of tile.lines){
      if(kind<8||kind>10)continue
      for(let i=0;i<data.length;){
        const count=data[i++],end=i+2*count
        let u=0,v=0
        for(let n=0;i<end;n++,i+=2){
          const x=east+data[i]*unit,z=south+data[i+1]*unit
          const nextU=x*p.dx+z*p.dz,nextV=z*p.dx-x*p.dz
          if(n&&Math.abs(nextV-v)>Math.abs(nextU-u)*.56){
            const skew=(nextU-u)/(nextV-v),intercept=u-skew*v
            if(Math.abs(intercept)<19&&Math.abs(skew-projected)<.46)for(const side of [-1,1]){
              const verge=side*reaches
              if((nextV-verge)*(v-verge)>0)continue
              const old=street.get(side)
              const center=d+intercept+skew*verge
              if(old&&Math.abs(old.d-d-projected*verge)<Math.abs(center-d-projected*verge))continue
              street.set(side,{d:center,side,skew,half:row.width*.5*Math.hypot(1,skew)+Math.abs(skew)*1.75+.39})
            }
          }
          u=nextU;v=nextV
        }
      }
    }
  }
  const result=street.size?[...street.values()]:[-1,1].map(side=>({
    d:d+projected*side*reaches,side,skew:projected,half:row.width*.5*Math.hypot(1,projected)+.49
  }))
  district?.cache.set(d,result)
  return result
}

export function paving(kit:Surfaces){
  const key='paving-slabs'
  if(kit.has(key))return key
  const m=(kit.material('bed') as T.MeshStandardMaterial).clone()
  const mask=m.map&&prefs.quality!=='low'?wearMap(kit):undefined
  m.customProgramCacheKey=()=>mask?key+'-worn':key
  if(m.map)m.onBeforeCompile=shader=>{
    const vary='varying vec2 paving;\n'
    shader.vertexShader=vary+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      paving=uv;
      vMapUv=uv*.37;
      #ifdef USE_NORMALMAP
        vNormalMapUv=vMapUv;
      #endif
    `)
    if(mask)shader.uniforms.paverWear={value:mask}
    shader.fragmentShader=vary+'uniform sampler2D paverWear;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 cell=vec2((paving.x-.41)/1.69,paving.y/1.524);
      vec2 size=max(fwidth(cell),.001);
      vec2 dist=abs(fract(cell+.5)-.5);
      vec2 line=(1.-smoothstep(.001*size,.012+size*.65,dist))*min(.032/size,1.);
      float joint=max(line.x,line.y);
      float tone=fract(12.68*fract(dot(mod(floor(cell),117.),vec2(.383,.543))));
      float repair=texture2D(map,paving*vec2(.65,.111)).r;
      float lip=1.-smoothstep(.36,.44,paving.x);
      vec3 grit=texture2D(map,vMapUv).rgb;
      grit=mix(grit,vec3(dot(grit,vec3(.29,.554,.156))),.67);
      diffuseColor.rgb*=grit*mix(.74+.356*tone,1.26,lip)*(.63+2.73*repair)*(1.-.72*joint);
      ${mask?`
        vec4 scuff=texture2D(paverWear,paving*.241);
        vec4 age=texture2D(paverWear,paving*vec2(.319,.074));
        float damage=scuff.b*mix(.136,.73,tone)+.58*scuff.a+.31*age.g;
        float grime=(1.-smoothstep(.31,.92,paving.x))*(.41+age.r);
        diffuseColor.rgb*=clamp(.94+.19*age.r+.27*(scuff.r-.5)-damage-.21*grime,.24,1.32);
      `:''}
    `)
  }
  return kit.set(key,m)
}

// The curb rolls down to road level at each pedestrian crossing. Build
// only the portions owned by this track batch, even at a split corner.
export function sidewalk(b:Batch,a:number,z:number,width:number,side:number,axis:(d:number)=>number,streets:Mouth[],
                         shaft?:{d:number;half:number;inset:number}){
  streetDrainage(b,a,z,width,side,axis,streets)
  const edge=(d:number)=>axis(d)+width*side
  const openings=streets.filter(r=>r.side===side&&r.d+r.half+2>a&&r.d-r.half-2<z).sort((i,j)=>i.d-j.d)
  const slab=(start:number,end:number)=>{
    if(end<=start)return
    const k=side
    b.sweep(paving(b.kit),start,end,[[0,-.161,.39],[0,.134,.75],[k*.028,.162],[k*.246,.162],
      [k*.27,.146,.61],[k*.289,.157],[k*3.72,.18],[k*3.72,-.161,.41]],0xbdbebc,1,1.95,edge)
    b.sweep('rubber',start,end,[[k*-.17,.003,.45],[0,.003]],0x4a433a,1,2.1,edge)
  }
  let last=a
  for(const r of openings){
    const from=clamp(r.d-r.half,last,z),to=clamp(r.d+r.half,last,z)
    slab(last,from)
    // Run the street material down onto the continuous atlas. The outer
    // sidewalk disappears at the intersection, leaving the actual kerb gap.
    const pave=(lo:number,hi:number,inset=0)=>b.sweep(b.kit.has('asphalt')?'asphalt':'bed',lo,hi,
      [[inset*side,.001],[side*3,.001],[side*5.18,-.16]],0xc1c1be,1,2.24,edge)
    if(shaft&&shaft.d+shaft.half>from&&shaft.d-shaft.half<to){
      const l=Math.max(shaft.d-shaft.half,from),u=Math.min(shaft.d+shaft.half,to)
      pave(from,l);pave(l,u,shaft.inset);pave(u,to)
    }else pave(from,to)
    for(const bank of [-1,1]){
      const at=r.d+r.half*bank
      if(at>=a&&at<z){
        b.box('cement',at,edge(at)+side*1.87,.006,3.73,.286,.062,0x98948b)
        b.box('paint',at+bank*.19,edge(at)+side*.14,.17,.29,.017,.39,0xc19557)
      }
    }
    if(r.d>=a&&r.d<z){
      // Follow the approach angle across the curb opening. The bars
      // terminate at the back of the crossing before the asphalt ramp.
      const skew=clamp(r.skew,-.76,.76)
      const room=r.half-Math.abs(skew)*1.4
      for(const cross of crosswalkBars(room))
        b.ribbon(trafficPaint(b.kit),white,2,(t,k)=>{
          const clipped=shaft&&Math.abs(r.d+cross-shaft.d)<shaft.half+ft+Math.abs(skew)*1.4
          const start=clipped?Math.max(buffer,shaft.inset):buffer
          const x=start+(buffer+walk-start)*t
          const d=r.d+cross+side*(skew*(x-2)+ft*(1-2*k))
          return [b.coord(d,edge(d)+side*x,.008),x,d]
        })
    }
    last=to
  }
  slab(last,z)
}
