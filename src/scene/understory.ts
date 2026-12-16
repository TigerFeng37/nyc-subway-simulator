import * as T from 'three'
import {streetHeight} from '../nyc-land.ts'
import {random,tint,type Batch} from './geometry.ts'
import type {Surfaces} from './materials.ts'

// Fold three uneven fans around a common root. Each plant, including
// its shadow, uses one indexed mesh shared across the whole alignment.
function clump(tile:number){
  const p:number[]=[],n:number[]=[],uv:number[]=[],index:number[]=[]
  for(let j=0;j<3;j++){
    const angle=j*2.094,c=Math.cos(angle),s=Math.sin(angle)
    for(let row=0;row<2;row++)for(let i=-1;i<=1;i++){
      const a=i*(.36+.14*row),b=.16*row-.09*i*i
      const x=c*a-s*b,z=s*a+c*b,y=row*(1-.079*j)
      const normal=new T.Vector3(x,.43+y*.39,z).normalize()
      p.push(x,y,z);n.push(normal.x,normal.y,normal.z)
      uv.push(.5*(tile%2)+.25+.246*i,(tile<2?.5:0)+(row?.496:tile<2?.017:.034))
      if(row&&i>=0){
        const t=p.length/3-1
        index.push(t-4,t-3,t,t-4,t,t-1)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index)
  return g
}
const shapes=[0,1,2,3].map(clump)
export const orchardGrass=shapes[0]
const tones=[0xb8b485,0xacbaa1,0x9ca88e,0x8d9e86]
export function wildPlants(kit:Surfaces,map:T.Texture,time:T.Uniform<number>){
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const mat=new T.MeshStandardMaterial({map:kit.keep(map),roughness:.97,alphaTest:.73,alphaToCoverage:true})
  mat.customProgramCacheKey=()=> 'nyc-wildplants'
  mat.onBeforeCompile=shader=>{
    shader.uniforms.breezeTime=time
    shader.vertexShader='varying float tip; uniform float breezeTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      tip=position.y;
      #ifdef USE_INSTANCING
        float beat=breezeTime*1.48+dot(instanceMatrix[3].xz,vec2(.39,.58));
        transformed.x+=tip*.027*sin(beat);
        transformed.y*=1.-smoothstep(62.,94.,length(instanceMatrix[3].xyz-cameraPosition));
      #endif
    `)
    shader.fragmentShader='varying float tip;\n'+shader.fragmentShader.replace('#include <normal_fragment_begin>',`
      #include <normal_fragment_begin>
      vec3 sunward=vNormal*sign(dot(vNormal,viewMatrix[1].xyz));
      normal=normalize(sunward+.17*normalize(vViewPosition));
      diffuseColor.rgb*=.38+.62*smoothstep(.0,.89,tip);
    `)
  }
  kit.set('cityWild',mat)
}

export function plant(b:Batch,d:number,x:number,y:number,h:number,kind:number,rng:()=>number){
  const width=h*(.78+.53*rng())
  b.place(shapes[kind],'cityWild',d,x,y,width,h,width,tint(tones[kind],.68+.47*rng()),6.28*rng())
}

// The roots are hidden in the crevices of the causeway riprap.
export function saltGrass(b:Batch,d:number,x:number,h:number,rng:()=>number){
  for(let i=0;i<6;i++){
    const height=h*(.7+.5*rng()),scale=.79+1.01*rng()
    b.place(shapes[0],'cityWild',d-1.56+i*.61+(rng()-.5)*.42,x+.49*(rng()-.5),-.83,
      scale,height,scale,tint(0xa1a07c,.71+.49*rng()),rng()*6.28)
  }
}

export function treePit(b:Batch,d:number,x:number,seed:number){
  if(!b.kit.has('cityWild'))return
  const rng=random(seed)
  if(rng()<.51)return
  for(const side of [-1,1])for(const sign of [-1,1])
    plant(b,d+b.course.dir*side*(.54+.19*rng()),x+b.course.dir*sign*.286,.22,.19+.19*rng(),rng()<.61?0:2,rng)
}

export function shoulderPlants(b:Batch,a:number,z:number,k:number,edge:(d:number)=>number,floor:number,
  roads:{d:number;width:number}[]){
  if(!b.kit.has('cityWild'))return
  const walled=floor>1
  const nearby=roads.filter(r=>r.d+r.width*.5+2>a&&r.d-r.width*.5-2<z)
  // Select clusters on a fixed grid so streaming a different length of
  // track never moves existing plants or leaves a seam between chunks.
  const step=.718
  for(let i=Math.ceil(a/step);i*step<z-1e-5;i++){
    const d=i*step,rng=random(Math.imul(i,1131887)+24691*k)
    const density=.51+.29*Math.sin(d*.137+k)+.19*Math.sin(d*.74)
    if(rng()>density+.27)continue
    const wall=edge(d),grade=streetHeight(b.course,d)
    if(walled&&rng()<density*.63)
      plant(b,d,wall-k*.212,-.416,.137+.31*rng(),rng()<.55?0:1,rng)
    if(nearby.some(r=>Math.abs(r.d-d)<r.width*.5+1.27))continue
    if(walled){
      if(rng()<density){
        const kind=rng()<.51?2:rng()<.47?1:3
        plant(b,d,wall+k*(1.68+.63*rng()),grade-.14,.43+1.19*rng(),kind,rng)
      }
      // Creeper spills over the concrete lip above the cable brackets.
      if(grade>3.43&&rng()<density*.35)
        b.place(shapes[2],'cityWild',d,wall-k*.318,grade+.29,.72+.91*rng(),.46+1.21*rng(),.31,
          tint(tones[2],.81+.32*rng()),Math.PI*.5,Math.PI)
    }else{
      const u=.49+2.34*rng()
      const surface=(x:number)=>Math.max(-.38+(Math.min(-.73,floor)+.38)*x/3.69,grade-.102)
      const kind=rng()<.42?0:rng()<.62?1:rng()<.42?2:3
      const h=(kind===3?.95:.38)+rng()*(kind>=2?1.16:.46)
      plant(b,d,wall+k*u,surface(u)-.046,h,kind,rng)
      if(rng()<density){
        const at=.38+rng()*.51
        plant(b,d,wall+k*at,surface(at)-.027,.24+.42*rng(),rng()<.52?0:1,rng)
      }
    }
  }
}
