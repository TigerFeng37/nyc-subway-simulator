import * as T from 'three'

// A small world-space grid gives all the materials at a corner the same
// lights, including moving vehicles. Only rebuild when scenery streams or
// we enter a new 24 m block. The grid does not rotate with the camera.
const cells=64,pitch=6,lists=3,limit=lists*4
const width=cells*lists,stride=6,rows=16,capacity=width*rows/stride
const extent=cells*pitch,step=4*pitch,reach=152

type Source={
  point:T.Vector3
  color:number
  power:number
  height:number
  radius:number
  // Zero for a downlight. Positive widths represent a luminous shop window.
  span:number
  yaw:number
}
type Column={x:number;z:number;r:number}
type Patch={lamps:Source[];posts:Column[]}

export class StreetLighting{
  readonly uniforms={
    streetTable:new T.Uniform<T.DataTexture|null>(null),
    streetOrigin:new T.Uniform(new T.Vector2()),
    streetPower:new T.Uniform(new T.Vector3())
  }
  private patches=new Map<T.Group,Patch>()
  private dirty=true
  private patch(group:T.Group){
    this.dirty=true
    let patch=this.patches.get(group)
    if(!patch){patch={lamps:[],posts:[]};this.patches.set(group,patch)}
    return patch
  }
  add(group:T.Group,source:Source){this.patch(group).lamps.push(source)}
  column(group:T.Group,point:T.Vector3,r:number){
    this.patch(group).posts.push({x:point.x,z:point.z,r})
  }
  remove(group:T.Group){
    if(this.patches.delete(group))this.dirty=true
  }
  update(eye:T.Vector3,night:number,low:boolean){
    const {streetTable,streetOrigin,streetPower}=this.uniforms
    const lamps=T.MathUtils.smoothstep(night,.24,.76)
    const shops=T.MathUtils.smoothstep(night,.11,.9)
    streetPower.value.set(0,0,0)
    if(!shops||!this.patches.size)return
    const x=step*Math.round(eye.x/step)-extent/2,z=step*Math.round(eye.z/step)-extent/2
    if(!streetTable.value){
      const map=new T.DataTexture(new Float32Array(width*(cells+rows)*4),width,cells+rows,T.RGBAFormat,T.FloatType)
      map.name='NYC street lighting'
      streetTable.value=map
    }
    const table=streetTable.value
    if(this.dirty||streetOrigin.value.x!==x||streetOrigin.value.y!==z){
      streetOrigin.value.set(x,z)
      this.pack(table.image.data as Float32Array,x,z)
      table.needsUpdate=true
      this.dirty=false
    }
    streetPower.value.set(lamps,shops,low?0:1)
  }
  private pack(data:Float32Array,x:number,z:number){
    data.fill(0)
    const lamps:Source[]=[],posts:Column[]=[]
    for(const patch of this.patches.values()){
      for(const lamp of patch.lamps){
        const {point:p,radius:r}=lamp
        if(p.x>=x-r&&p.x<=x+extent+r&&p.z>=z-r&&p.z<=z+extent+r)lamps.push(lamp)
      }
      posts.push(...patch.posts)
    }
    // A dense shopping district can have more sources than visible cells.
    // Keep entries nearest the middle, independently of chunk loading order.
    if(lamps.length>capacity){
      const distance=({point:p}:Source)=>(p.x-x-extent/2)**2+(p.z-z-extent/2)**2
      lamps.sort((a,b)=>distance(a)-distance(b))
      lamps.length=capacity
    }
    const color=new T.Color()
    for(let i=0;i<lamps.length;i++){
      const {point:p,color:ink,power,radius:r,height:h,yaw,span}=lamps[i]
      const record=(cells*width+i*stride)*4
      // One texture holds the cell lists and light records. The last three
      // texels of each record describe nearby elevated structure columns.
      color.setHex(ink).multiplyScalar(power)
      data.set([p.x,p.y,p.z,1/(r*r),color.r,color.g,color.b,span*.5,Math.sin(yaw),Math.cos(yaw),h,0],record)
      if(!span){
        const near=posts.filter(q=>(q.x-p.x)**2+(q.z-p.z)**2<r*r)
        const distance=(q:Column)=>(q.x-p.x)**2+(q.z-p.z)**2
        near.sort((a,b)=>distance(a)-distance(b))
        const count=data[record+11]=Math.min(near.length,3)
        for(let j=0;j<count;j++){
          const post=near[j]
          data.set([post.x,post.z,post.r,0],record+12+j*4)
        }
      }
      const a=Math.max(0,Math.floor((p.x-r-x)/pitch)),b=Math.min(cells-1,Math.floor((p.x+r-x)/pitch))
      const c=Math.max(0,Math.floor((p.z-r-z)/pitch)),d=Math.min(cells-1,Math.floor((p.z+r-z)/pitch))
      for(let u=a;u<=b;u++)for(let v=c;v<=d;v++){
        const cx=x+(u+.5)*pitch,cz=z+(v+.5)*pitch
        const dx=Math.max(0,Math.abs(p.x-cx)-pitch/2),dz=Math.max(0,Math.abs(p.z-cz)-pitch/2)
        if(dx*dx+dz*dz>r*r)continue
        const start=(v*cells+u)*limit
        let at=start
        while(at<start+limit&&data[at])at++
        if(at===start+limit){
          // Prefer the strongest contribution at this cell in an unusually
          // crowded block. Faint lights at the edge of their range go first.
          const weight=(offset:number)=>{
            const sq=(data[offset]-cx)**2+(data[offset+2]-cz)**2+data[offset+10]**2
            return Math.max(data[offset+4],data[offset+5],data[offset+6])/sq
          }
          let least=weight(record)
          for(let j=start;j<start+limit;j++){
            const value=weight((cells*width+(data[j]-1)*stride)*4)
            if(value<least){least=value;at=j}
          }
          if(at===start+limit)continue
        }
        data[at]=i+1
      }
    }
  }
  dispose(){
    this.uniforms.streetTable.value?.dispose()
    this.uniforms.streetTable.value=null
    this.patches.clear()
  }
}

// Avoid adding a sampler to train, tunnel and interior detail shaders.
const receivers=new Set(['asphalt','avenueAsphalt','cityGround','road-marking','paving-slabs','street-iron',
  'base','rubber','steel','cement','column','paint','bed','grass','cityTree','cityBranch','cityShop','nyc-bay',
  'astoriaVehicles','nyc-house','nyc-retail','nyc-shop-blade','outdoor-concrete'])
export function fixtureReceiver(key:string){
  return receivers.has(key)||key.startsWith('street-')||key.startsWith('cross-street-')
}

export const fixtureShader=/* glsl */`
  #define STREET_FIXTURES
  uniform highp sampler2D streetTable;
  uniform vec2 streetOrigin;
  uniform vec3 streetPower;
  float fixtureRange(float distanceToEye){
    return 1.-smoothstep(97.,${reach}.,distanceToEye);
  }

  // Project the bent onto the actual receiving surface, softening its
  // shadow with distance from the column. The lamp still lights the
  // near side of the column itself.
  float bentShadow(vec2 ray,vec2 offset,float radius){
    float t=dot(offset,ray)/max(.001,dot(ray,ray));
    if(t<=.01||t>=1.)return 1.;
    float penumbra=.045+.23*(1.-t);
    float block=1.-smoothstep(radius-penumbra,radius+penumbra,length(offset-t*ray));
    return 1.-.82*block*(1.-smoothstep(.89,1.,t));
  }

  void streetIrradiance(vec3 p,vec3 n,vec3 eye,float roughness,vec3 f0,out vec3 diffuse,out vec3 shine){
    diffuse=vec3(0.);
    shine=vec3(0.);
    ivec2 cell=ivec2(floor((p.xz-streetOrigin)/${pitch}.));
    if(any(lessThan(cell,ivec2(0)))||any(greaterThanEqual(cell,ivec2(${cells}))))return;
    float nv=max(.08,dot(n,eye));
    for(int bank=0;bank<${lists};bank++){
      ivec4 entries=ivec4(texelFetch(streetTable,ivec2(cell.x*${lists}+bank,cell.y),0));
      for(int j=0;j<4;j++){
        int id=entries[j]-1;
        if(id<0)return;
        ivec2 at=ivec2((id*${stride})%${width},${cells}+(id*${stride})/${width});
        vec4 pos=texelFetch(streetTable,at,0);
        vec3 delta=pos.xyz-p;
        float range=dot(delta,delta)*pos.w;
        if(range>=1.)continue;
        vec4 light=texelFetch(streetTable,at+ivec2(1,0),0);
        vec4 axis=texelFetch(streetTable,at+ivec2(2,0),0);
        // Do not let a street-level light reach down into a station.
        float grade=1.-smoothstep(.5,1.65,delta.y-axis.z);
        if(grade<=0.)continue;
        float beam,softness;
        if(light.w>0.){
          // The nearest part of a long window illuminates the pavement.
          // Cut off light behind the shop and taper it near the jambs.
          float front=-dot(delta.xz,axis.xy);
          if(front<0.||delta.y< -axis.z)continue;
          vec2 tangent=vec2(axis.y,-axis.x);
          float u=dot(delta.xz,tangent);
          delta.xz-=tangent*clamp(u,-light.w,light.w);
          float edge=smoothstep(.72*light.w,light.w+1.8,abs(u));
          beam=streetPower.y*smoothstep(.0,.76,front)*(1.-.57*edge);
          beam*=smoothstep(-axis.z,0.,delta.y);
          softness=1.6;
        }else{
          if(delta.y<-.53)continue;
          beam=streetPower.x;
          // Bound the near-field response on lamp hardware and leaves.
          softness=.095*axis.z*axis.z;
        }
        float sq=max(.001,dot(delta,delta));
        vec3 l=delta*inversesqrt(sq);
        float falloff=grade*(1.-smoothstep(.24,1.,range));
        float bounce=0.;
        if(light.w<=0.){
          // Asymmetric road optics. Allow some reflected light back onto
          // the steel above the luminaire, stopping short of the track.
          float side=dot(l.xz,axis.xy);
          float throwLight=smoothstep(.035,.68,l.y)*(1.-.42*side*side);
          bounce=(.086-.048*n.y)*smoothstep(-.53,.0,delta.y)/(sq*1.49+axis.z*axis.z);
          beam*=throwLight;
          if(streetPower.z>0.&&beam>0.){
            for(int k=0;k<3;k++){
              if(float(k)>=axis.w)break;
              vec3 post=texelFetch(streetTable,at+ivec2(3+k,0),0).xyz;
              beam*=bentShadow(-delta.xz,post.xy-pos.xz,post.z);
            }
          }
        }
        float nl=max(0.,dot(n,l));
        vec3 irradiance=light.rgb*falloff*(beam*nl/(sq+softness));
        diffuse+=irradiance+light.rgb*(streetPower.x*bounce*falloff);
        if(streetPower.z>0.&&nl>0.&&beam>0.){
          // Finite emitting area softens the specular highlight on car
          // paint, drain covers, traffic markings and rough pavement.
          vec3 h=normalize(l+eye);
          float nh=max(0.,dot(n,h));
          float a=clamp(roughness*roughness+(light.w>0.?1.6:.55)/(sq+2.),.11,1.);
          float a2=a*a;
          float den=1.+nh*nh*(a2-1.);
          float ggx=a2/(3.141593*den*den);
          float visibility=.5/(nl*(nv*(1.-a)+a)+nv*(nl*(1.-a)+a));
          float grazing=1.-max(0.,dot(l,h));
          vec3 fresnel=mix(f0,vec3(1.),grazing*grazing*grazing*grazing*grazing);
          shine+=irradiance*fresnel*min(4.,ggx*visibility);
        }
      }
    }
  }
`

export const fixtureResponse=/* glsl */`
  if(streetPower.y>0.&&dot(vViewPosition,vViewPosition)<${reach*reach}.){
    vec3 localDiffuse,localSpecular;
    streetIrradiance(worldPoint,geometryNormal*mat3(viewMatrix),geometryViewDir*mat3(viewMatrix),
      material.roughness,material.specularColor,localDiffuse,localSpecular);
    float fade=fixtureRange(length(vViewPosition));
    reflectedLight.directDiffuse+=localDiffuse*BRDF_Lambert(material.diffuseContribution)*fade;
    reflectedLight.directSpecular+=localSpecular*fade;
  }
`
