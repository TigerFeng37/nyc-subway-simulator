import {BVHShaderGLSL} from 'three-mesh-bvh'

// The snapshot vertices are already in the camera's coordinate system.
// Keep the exact smooth normals and the glass in front of opaque geometry.
export const surfaceVertex=/* glsl */`
  uniform sampler2D surfaces;
  uniform mat4 lens;
  varying vec3 n;
  flat out vec2 finish;
  void main(){
    int tri=gl_VertexID/3,w=textureSize(surfaces,0).x;
    vec4 m=texelFetch(surfaces,ivec2(tri%w,tri/w),0);
    finish=vec2(dot(m.rgb,vec3(.25,.5,.25)),m.a);
    n=normal;
    gl_Position=lens*vec4(position,1.);
  }
`
export const surfaceFragment=/* glsl */`
  varying vec3 n;
  flat in vec2 finish;
  void main(){
    vec3 N=normalize(n);
    if(!gl_FrontFacing)N=-N;
    // Octahedral encoding retains the sign of z, including near the
    // periphery of a wide-angle photograph.
    N/=dot(abs(N),vec3(1.));
    if(N.z<0.)N.xy=(1.-abs(N.yx))*mix(vec2(-1.),vec2(1.),step(vec2(0.),N.xy));
    gl_FragColor=vec4(N.xy,finish.x,finish.y+1.);
  }
`

export const fullscreen='varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}'
const inputs=/* glsl */`
  uniform highp sampler2D frame,eyeZ,nearZ,normalCode;
  uniform vec2 planes,focal;
  varying vec2 vUv;
  float distanceZ(float z){
    return planes.x/((1.-z)+z*planes.x/planes.y);
  }
  float depth(highp sampler2D tex,vec2 p){return distanceZ(textureLod(tex,p,0.).r);}
  vec3 readNormal(vec4 g){
    vec3 n=vec3(g.xy,1.-abs(g.x)-abs(g.y));
    n.xy-=sign(n.xy)*max(-n.z,0.);
    return normalize(n);
  }
`

// The first hit is rasterized to preserve all the procedural materials.
// Trace up to three additional surface interactions through the frozen
// geometry. A ray can see light emitters and passengers behind the camera.
export const trace=/* glsl */`
  #define BVH_STACK_DEPTH 44
  precision highp usampler2D;
  ${BVHShaderGLSL.common_functions}
  ${BVHShaderGLSL.bvh_struct_definitions}
  ${BVHShaderGLSL.bvh_ray_functions}
  ${inputs}
  uniform BVH tree;
  uniform sampler2D surfaces;
  uniform highp samplerCube environment,cache,cacheZ;
  uniform mat3 toEnvironment;
  uniform float skyPower;
  uniform vec3 sun,sunPower,ambient,ground,up;
  uniform uint pass;
  uint seed;
  float rand(){
    seed=seed*747796405u+2891336453u;
    uint state=((seed>>((seed>>28u)+4u))^seed)*277803737u;
    return float((state>>22u)^state)*2.3283064e-10;
  }
  mat3 basis(vec3 n){
    vec3 x=cross(abs(dot(up,n))>.999?vec3(1.,0.,0.):up,n);
    x=normalize(x);
    return mat3(x,cross(n,x),n);
  }
  vec3 sampleLobe(vec3 ray,vec3 n,float rough,bool spec,bool brushed,vec2 u){
    float angle=6.2831853*u.x,v=u.y;
    vec2 axis=vec2(cos(angle),sin(angle));
    if(!spec)return basis(n)*vec3(axis*sqrt(v),sqrt(1.-v));
    // Sample the anisotropic GGX slopes in the sheet's brush frame.
    vec2 slope=axis*rough*rough*sqrt(v/max(.0001,1.-v));
    if(brushed)slope*=vec2(.54,1.62);
    vec3 h=normalize(basis(n)*vec3(slope,1.));
    vec3 r=reflect(ray,h);
    return dot(r,n)>.001?r:reflect(ray,n);
  }
  vec3 sky(vec3 d){
    return textureLod(environment,toEnvironment*d,0.).rgb*skyPower;
  }
  vec3 integrate(vec3 origin,vec3 ray){
    vec3 radiance=vec3(0.),weight=vec3(1.);
    for(int bounce=0;bounce<3;bounce++){
      uvec4 face=uvec4(0);
      vec3 n=vec3(0.),uv=vec3(0.);
      float side=1.,dist=0.;
      if(!bvhIntersectFirstHit(tree,origin,ray,face,n,uv,side,dist)){
        radiance+=weight*sky(ray);
        break;
      }
      vec3 hit=origin+dist*ray;
      vec4 m=texelFetch1D(surfaces,face.x/3u);
      if(m.a>=2.&&m.a<3.){
        weight*=vec3(.82,.86,.87);
        origin=hit+ray*.002;
        continue;
      }
      // Reuse visible direct shading at matching points for decals,
      // foliage and animated clothing. Off-axis bounces use the material.
      vec3 reach=abs(hit);
      float z=max(reach.x,max(reach.y,reach.z));
      bool projected=abs(distanceZ(textureLod(cacheZ,hit,0.).r)-z)<.015+.006*z;
      if(m.a<0.){
        radiance+=weight*(projected?textureLod(cache,hit,0.).rgb:m.rgb);
        break;
      }
      vec3 tint=clamp(m.rgb,.008,.94);
      origin=hit+.001*n;
      if(projected){
        // The probe already includes indirect light. Assign the rest of
        // the path throughput to the moving subject's new viewing angle.
        radiance+=weight*.76*textureLod(cache,hit,0.).rgb;
        weight*=.24;
      }
      float cosine=max(0.,dot(n,sun));
      if(!projected&&cosine>.001){
        // Hidden points have no light or shadow information in the probe.
        // Test the direct path to the sun, allowing light through glass.
        vec3 blocker=vec3(0.);
        if(bvhIntersectFirstHit(tree,origin,sun,face,blocker,uv,side,dist)){
          float code=texelFetch1D(surfaces,face.x/3u).a;
          cosine*=(code>=2.&&code<3.)?.77:0.;
        }
      }
      radiance+=weight*tint*(mix(ground,ambient,.5+.5*dot(n,up))+sunPower*cosine);
      bool metal=m.a>=1.&&m.a<2.;
      float f0=metal?.76:.04;
      float fresnel=mix(f0,1.,pow(1.-clamp(-dot(ray,n),0.,1.),5.));
      bool spec=rand()<fresnel;
      weight*=spec?(metal?sqrt(tint):vec3(.96)):tint;
      if(max(weight.r,max(weight.g,weight.b))<.008)break;
      ray=sampleLobe(ray,n,fract(m.a),spec,metal,vec2(rand(),rand()));
    }
    return radiance;
  }
  void main(){
    vec4 material=texture2D(normalCode,vUv);
    float code=material.a-1.;
    float z=depth(nearZ,vUv);
    if(code<=0.||z>23.||z>depth(eyeZ,vUv)+.005+.001*z)discard;
    seed=uint(gl_FragCoord.x)+uint(gl_FragCoord.y)*4099u;
    // A randomly shifted low-discrepancy sequence keeps a 24-pass still
    // from neglecting one reflection lobe on narrow polished fittings.
    vec3 u=fract(vec3(rand(),rand(),rand())+float(pass)*vec3(.8191725,.6710436,.5497005));
    seed+=pass*29894161u;
    vec3 point=vec3((2.*vUv-1.)/focal,-1.)*z;
    vec3 ray=normalize(point),n=readNormal(material);
    if(dot(n,ray)>0.)n=-n;
    bool glass=code>=2.&&code<3.,metal=code>=1.&&code<2.;
    float rough=fract(code),grazing=pow(1.-clamp(-dot(ray,n),0.,1.),5.);
    float f0=metal?mix(.048,.54,smoothstep(.01,.22,material.b)):glass?.076:.045;
    float reflectance=mix(f0,.76,grazing)*(1.-.78*rough*rough);
    float chance=glass?1.:metal?.86:clamp(.16+.61*reflectance,.16,.78);
    bool spec=u.x<chance;
    vec3 wi=sampleLobe(ray,n,rough,spec,metal,u.yz);
    vec3 light=min(integrate(point+n*.0013,wi),vec3(4.));
    vec3 primary=texture2D(frame,vUv).rgb;
    // Replace a portion of the approximate indirect light. Keep the
    // original high-frequency albedo, direct light and lettering.
    vec3 delta;
    if(spec){
      delta=(light-primary)*(reflectance/chance)*(glass?.69:.8);
    }else{
      vec3 indirect=clamp(light*2.68-.72,-.7,2.);
      delta=primary*indirect*(metal?.044:.27)/(1.-chance);
    }
    gl_FragColor=vec4(delta*(1.-smoothstep(15.,23.,z)),1.);
  }
`

// Only the stochastic contribution is filtered. Geometric discontinuities
// stop light bleeding across the thin black edges of a window or handrail.
export const develop=/* glsl */`
  ${inputs}
  uniform sampler2D sum;
  uniform vec2 pixel;
  uniform float exposure,samples;
  vec3 glare(){
    vec3 glow=vec3(0.);
    for(int k=0;k<8;k++){
      float a=.785398*float(k);
      vec2 uv=vUv+vec2(cos(a),sin(a))*pixel*(2.+float(k%2)*2.);
      vec3 c=min(vec3(9.),textureLod(frame,uv,1.65).rgb);
      glow+=c*smoothstep(1.04,2.17,dot(c,vec3(.26,.56,.18)));
    }
    return glow*(.134/8.);
  }
  vec3 lighting(){
    vec4 center=texture2D(normalCode,vUv);
    if(center.a<=1.)return vec3(0.);
    float z=depth(nearZ,vUv);
    if(z>depth(eyeZ,vUv)+.005+.001*z)return vec3(0.);
    vec2 tc=floor(vUv/pixel)+.5;
    vec2 delta=tc-vUv/pixel;
    vec3 n=readNormal(center);
    vec3 result=vec3(0.);
    float total=0.;
    for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){
      vec2 offset=vec2(i,j);
      vec2 uv=(tc+offset)*pixel;
      vec4 g=texture2D(normalCode,uv);
      float dz=abs(depth(nearZ,uv)-z);
      float w=exp2(-(.22+.004*samples)*dot(offset+delta,offset+delta)-42.*dz/(z+.25));
      w*=pow(clamp(dot(n,readNormal(g)),0.,1.),24.)*step(abs(center.a-g.a),.04);
      w*=1.-smoothstep(.025,.24,abs(center.b-g.b));
      vec4 value=texture2D(sum,uv);
      result+=w*value.rgb;
      total+=w*value.a;
    }
    return result/max(total,.47*samples);
  }
  void main(){
    vec3 c=texture2D(frame,vUv).rgb+glare();
    if(samples>0.)c+=lighting();
    vec2 v=vUv-.5;
    c=max(c,vec3(0.))*exposure*(1.015-.35*dot(v,v));
    c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
    float l=dot(c,vec3(.2126,.7152,.0722));
    c=mix(vec3(l),c,1.012)+vec3(.0015,.002,.003)*(1.-l);
    gl_FragColor=sRGBTransferOETF(vec4(max(c,vec3(.0012)),1.));
  }
`
