import {Vector4,type MeshStandardMaterial,type Texture} from 'three'

// Canvas sheets count courses across U (height on a wall), bays along V.
// Positive bond staggers alternate courses, negative bond rotates the bond.
// The repeat in metres applies to instances. Sweeps retain the station's
// existing pitches, including its sized stone and special frame inserts.
type Field=[u:number,v:number,metres:number,bond?:number]
const fields=new Map<string,Field>([
  ['nyct-subway',[16,8,1.2192,1]],['nyct-upright',[8,16,1.2192,-1]],
  ['nyct-square',[8,8,1.2192]],['nyct-brick',[24,4,1.524,1]],
  ['nyct-granite',[4,4,1.2192]],['nyct-paver',[4,4,2.4384]],
  ['nyct-marble',[0,0,1.389]],
  ['bmt-running-bond',[24,12,1.8288,1]],['bmt-square-tile',[12,12,1.8288]],
  ['bmt-terrazzo',[8,8,2.4384]],['bmt-R15-glaze',[20,8,1.8288,1]],
  ['atlas-sas-porcelain',[8,4,2.4384]],['atlas-sas-roosevelt',[4,16,1.2192,-1]],
  ['outdoor-brick',[16,5,1.12,1]],
  // Cast decks and photo scans already carry their joints.
  ...['bmt-R15-terrazzo','atlas-sas-terrazzo','outdoor-plaza-paving',
    'cement','bed','liner','tile','porcelain','granite'].map((k):[string,Field]=>[k,[0,0,0]])
])

// Profile counts across the sheet, rise in metres, width of the joint
// as a fraction of a repeat. Cast tie recesses use a radius in sheet UVs.
type Profile=[u:number,v:number,rise:number,joint:number]
const profiles=new Map<string,Profile>([
  ['outdoor-tin',[0,12,.0048,0]],['outdoor-roof',[0,4,.012,.041]],
  ['outdoor-board',[15,0,.0026,.074]],['outdoor-siding',[8,0,.011,.071]],
  ['outdoor-concrete',[0,0,.007,.031]]
])

// Rebase the long axis by complete runs of the kiln pattern. The cladding
// shader also fits its wear repeats to this interval across batch seams.
export const tileSpan=32
export const tiledSurface=(key:string)=>fields.has(key)||profiles.has(key)

// Convert millimetres of surface relief into a view-space normal change.
// Use the local physical footprint so edge highlights don't grow as the
// camera backs away. Limit the slope on triangles viewed nearly edge on.
export const reliefNormal=/* glsl */`
  vec3 applyWear(vec3 surfaceNormal,vec3 point,float lift,float detail){
    vec3 du=dFdx(point),dv=dFdy(point);
    vec3 u=cross(dv,surfaceNormal),v=cross(surfaceNormal,du);
    float det=dot(du,u);
    vec3 slope=u*dFdx(lift)+v*dFdy(lift);
    float den=max(abs(det),2.1*length(slope));
    return normalize(surfaceNormal-slope*(detail*sign(det)/max(den,1.e-9)));
  }
`
const varying='varying vec4 vWearPoint;\nuniform vec4 ceramicField;\n'
const stationVertex=/* glsl */`
  #include <uv_vertex>
  vec3 wearPosition=position;
  float skirtHeight=uv.x*max(1.,ceramicField.z);
  #ifdef USE_INSTANCING
    wearPosition=(instanceMatrix*vec4(position,1.)).xyz;
    vec3 ext=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    skirtHeight=(position.y+.5)*ext.y;
    if(ceramicField.z>0.){
      vec2 size=abs(normal.y)>.9?ext.xz:abs(normal.x)>.9?ext.zy:ext.xy;
      vMapUv=uv.yx*size.yx/ceramicField.z;
      #ifdef USE_EMISSIVEMAP
        vEmissiveMapUv=vMapUv;
      #endif
    }
  #endif
  vWearPoint=vec4(wearPosition,skirtHeight);
`

const formedSkin=/* glsl */`
  if(profile.x+profile.y<.5){
    vec2 tie=fract(vMapUv*4.)-.5;
    lift-=profile.z*(1.-smoothstep(profile.w*.28,profile.w,length(tie)));
  }else{
    float phase=fract(dot(vMapUv,profile.xy));
    // Corrugated windscreens, lapped boards and standing seam roofs.
    if(profile.w==0.)lift-=profile.z*cos(phase*6.2831853);
    else if(profile.x>0.)lift+=profile.z*(1.-phase)*smoothstep(0.,profile.w,phase);
    else lift+=profile.z*(1.-smoothstep(0.,profile.w,abs(phase-.04)));
  }
`
const stationFragment=(formed:boolean)=>/* glsl */`
  #include <normal_fragment_maps>
  {
    // Project after interpolation. On a curve, adjacent vertices may
    // have different dominant axes, especially where a vault turns.
    vec3 axis=nonPerturbedNormal*mat3(viewMatrix);
    float floorFace=smoothstep(.72,.96,axis.y);
    vec2 p=abs(axis.y)>.72?vWearPoint.xz:abs(axis.z)>abs(axis.x)?vWearPoint.xy:vWearPoint.zy;
    float resolve=1.-smoothstep(.012,.061,length(fwidth(p)));
    // A second angle and a non-integral ratio break up the repeats.
    float damp=texture2D(wearField,mat2(.077,.045,-.045,.077)*p).r;
    vec4 useMarks=texture2D(wearField,p*.267);
    vec2 fine=texture2D(wearField,mat2(1.139,.623,-.623,1.139)*p).rg;
    float gritty=fine.x-.5;
    float bloom=clamp((damp-.5)*1.82+(useMarks.r-.5)*.78,-.65,.65);
    float skirting=(1.-abs(axis.y))*(1.-smoothstep(.0,.164+.26*damp,vWearPoint.w));
    float floorScuff=useMarks.a*(.07+.89*floorFace)*(.47+.89*damp)*surfaceAge;
    float hairline=useMarks.b*smoothstep(.41,.72,damp+.32*gritty)*surfaceAge;
    float joint=0.,arris=0.,flaking=.0;
    float lift=0.;
    if(ceramicField.x>.5){
      vec2 tile=vMapUv*ceramicField.xy;
      vec2 footprint=max(fwidth(tile),.0001);
      vec2 offset=mod(floor(tile.yx),2.)*.5;
      tile+=offset*vec2(max(0.,-ceramicField.w),max(0.,ceramicField.w));
      vec2 local=fract(tile)-.5;
      vec2 scale=ceramicField.z/ceramicField.xy;
      vec2 gap=(.5-abs(local))*scale;
      vec2 pixel=footprint*scale;
      vec2 cuts=(1.-smoothstep(vec2(.0003),.00195+pixel*.62,gap))*min(vec2(1.),.004/pixel);
      joint=max(cuts.x,cuts.y);
      float distance=min(gap.x,gap.y);
      float nearEdge=1.-smoothstep(.001,.011+useMarks.r*.009,distance);
      arris=1.-smoothstep(0.,.0032+.0015*gritty,distance);
      flaking=nearEdge*smoothstep(.45,.86,fine.y+useMarks.g*.34)*surfaceAge;
      // Slight differences in bedding, curvature and glaze scatter the
      // reflected light across each face without raising the aggregate.
      vec2 cell=floor(tile);
      vec2 kiln=fract((cell.x*vec2(7.,21.)+cell.y*vec2(25.,15.))/32.+.37)-.5;
      float bowl=.34-dot(local,local);
      lift=(bowl+.6*dot(local,kiln))*mix(.0013,.00048,floorFace)
        -.00115*arris-.00152*flaking;
      flaking*=resolve;
      diffuseColor.rgb*=1.+kiln.x*.085-.315*joint-.091*nearEdge*(1.+bloom);
      roughnessFactor+=.076*kiln.y+.25*joint+.097*nearEdge;
      hairline*=mix(.21,.68,floorFace);
    }else{
      // Larger worn spots live in damp patches on the poured decks.
      flaking=useMarks.g*(.15+.65*damp)*surfaceAge;
      lift=-.00143*flaking-.0009*hairline;
      ${formed?formedSkin:''}
    }
    float chip=max(flaking,.54*hairline);
    float smudge=clamp((.19*skirting+.91*floorScuff)*(1.+.64*bloom),0.,.94);
    diffuseColor.rgb*=clamp(vec3(1.+(.113+.114*floorFace)*bloom+.19*gritty)
      -smudge*vec3(.79,.826,.857)-.39*chip-.32*hairline,.13,1.27);
    roughnessFactor=clamp(roughnessFactor+.112*bloom+.13*gritty+.25*chip+.19*smudge,.16,.98);
    normal=applyWear(normal,-vViewPosition,lift+.00059*gritty-.00015*floorScuff,resolve);
  }
`

// A seat develops a satin patch just inside its worn edges. Painted bins
// collect chips near the kick plate and rolled rim. Leave decals intact.
function fixtureWear(m:MeshStandardMaterial,mask:Texture,wood:boolean){
  m.bumpMap=null
  m.customProgramCacheKey=()=> 'station-furniture'
  m.onBeforeCompile=shader=>{
    shader.uniforms.wearField={value:mask}
    shader.uniforms.wooden={value:wood}
    const seed='varying vec2 vRub;\n'
    shader.vertexShader=seed+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vRub=vec2(0.);
      #ifdef USE_INSTANCING
        vRub=fract(instanceMatrix[3].xz*mat2(.261,.391,.113,.143));
      #endif
    `)
    shader.fragmentShader=seed+'uniform sampler2D wearField; uniform bool wooden;\n'+reliefNormal+
      shader.fragmentShader.replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec2 p=vMapUv*(wooden?vec2(1.47,.315):vec2(1.,.625));
        vec4 marks=texture2D(wearField,p+vRub);
        vec3 grain=texture2D(wearField,p*(wooden?vec2(.69,4.47):vec2(2.,1.41))+vRub).rgb;
        vec2 border=min(vMapUv,1.-vMapUv);
        float edge=1.-smoothstep(.009,.079,min(border.x*4.6,border.y));
        float exposed=1.;
        if(!wooden){
          edge=1.-smoothstep(.026,.101,border.y);
          float plaque=abs(fract(vMapUv.x*2.)-.5);
          exposed=1.-step(plaque,.232)*step(.12,vMapUv.y)*step(vMapUv.y,.919);
        }
        float grainTone=grain.r-.5;
        float chip=smoothstep(.47,.91,.62*marks.g+.44*grain.g+.39*edge)*exposed;
        float scratch=exposed*max(grain.b,marks.a);
        vec3 bare=wooden?vec3(.611,.359,.164):vec3(.16,.098,.064);
        diffuseColor.rgb*=1.+exposed*(.26*grainTone+.33*(marks.r-.5))-.39*scratch;
        diffuseColor.rgb=mix(diffuseColor.rgb,bare,.61*chip);
        float satin=wooden?.145*(1.-edge)*smoothstep(.23,.62,marks.r):0.;
        roughnessFactor=clamp(roughnessFactor+.19*chip+.19*scratch-satin+.15*grainTone*exposed,.21,.94);
        float detail=1.-smoothstep(.003,.021,length(fwidth(p)));
        normal=applyWear(normal,-vViewPosition,.00034*grainTone*exposed-.00069*chip-.00033*scratch,detail);
      `)
  }
}

export function stationWear(m:MeshStandardMaterial,mask:Texture){
  if(!m.map)return
  const wood=m.name==='nyc-varnished-oak'||m.name==='nyc-laminated-oak'
  if(wood||m.name==='nyc-litter')return fixtureWear(m,mask,wood)
  const field=fields.get(m.name),profile=profiles.get(m.name)
  if(!field&&!profile)return
  // The ceramic profiles replace the old bump lookup on the diffuse
  // texture. Chips in polished stone are flush with the binder.
  if(profile||field?.[2]||m.name==='outdoor-plaza-paving')m.bumpMap=null
  const [u,v,size,stagger=0]=field??[0,0,0]
  const program=m.customProgramCacheKey(),compile=m.onBeforeCompile
  m.customProgramCacheKey=()=>program+(profile?'-formed-skin':'-station-wear')
  m.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer)
    shader.uniforms.wearField={value:mask}
    if(profile){
      shader.uniforms.profile={value:new Vector4(...profile)}
      shader.fragmentShader='uniform vec4 profile;\n'+shader.fragmentShader
    }
    shader.uniforms.surfaceAge={value:profile?.17:m.name.startsWith('atlas-sas-')?.38:m.name==='nyct-marble'?.53:1}
    shader.uniforms.ceramicField={value:new Vector4(u,v,size,stagger)}
    shader.vertexShader=varying+shader.vertexShader.replace('#include <uv_vertex>',stationVertex)
    shader.fragmentShader=varying+'uniform sampler2D wearField; uniform float surfaceAge;\n'+reliefNormal+
      shader.fragmentShader.replace('#include <normal_fragment_maps>',stationFragment(!!profile))
  }
}
