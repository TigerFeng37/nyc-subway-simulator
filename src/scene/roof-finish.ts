import * as T from 'three'
import {prefs} from '../preferences.ts'
import type {Surfaces} from './materials.ts'
import {reliefNormal} from './station-wear.ts'
import {wearMap} from './wear-map.ts'

// Work in metres along the short and long sides of each roof. Windblown
// dust settles in the laps and around the edge of shallow ponding.
const membrane=/* glsl */`
  vec2 span=roofSpan.x>roofSpan.y?roofSpan.yx:roofSpan;
  vec2 pixel=max(fwidth(axis),.001);
  float aa=max(pixel.x,pixel.y);
  float age=.32+.68*fract(dot(roofOffset,vec2(4.73,7.87)));
  float grit=texture2D(map,vMapUv*1.62).g-.19;
  vec4 felt=texture2D(roofWear,axis*.141+roofOffset.yx);
  vec4 weather=texture2D(roofWear,axis*.039-roofOffset);
  vec2 streaks=texture2D(roofWear,axis*vec2(.278,.026)+roofOffset).rg;
  float flow=streaks.r-.5;
  float coarse=weather.r-.5,fine=felt.r-.5;

  // Narrow bitumen rolls or broader coated sheets. Stagger end laps,
  // letting the bitumen bleed a little beyond the edges of the felt.
  vec2 pitch=mix(vec2(1.46,8.27),vec2(.96,6.8),tar)*(.91+.23*roofOffset);
  vec2 sheet=axis/pitch+roofOffset;
  float strip=fract(floor(sheet.x)*.61803+roofOffset.x*2.31);
  sheet.y+=fract(23.61*strip*strip);
  float roll=fract(strip*3.47+floor(sheet.y)*.38197);
  vec2 gap=abs(fract(sheet+.5)-.5)*pitch;
  float bleed=.029+.079*age*(.42+fine+.48*felt.g);
  vec2 laps=(1.-smoothstep(vec2(.0),vec2(bleed)+.64*pixel,gap))*min(2.*bleed/pixel,1.);
  float granular=smoothstep(.64,.94,roofOffset.y);
  float seam=max(laps.x,laps.y*.82)*(1.-.39*granular);
  float splits=age*max(weather.b*smoothstep(.04,.31,fine+.12),felt.b);
  float deposit=1.-smoothstep(.06,1.19+1.55*coarse+.58*flow,edge);
  float tone=clamp(.95+1.84*grit+(.66+.18*granular)*fine+age*(.67*coarse+.73*flow-.24*streaks.g)
    +(.23+.22*age)*(roll-.5),.43,1.61);
  diffuseColor.rgb*=tone*(1.-(.38+.38*felt.g)*seam)*(1.-.56*splits)
    *mix(vec3(1.),vec3(.41,.37,.29),deposit);
  diffuseColor.rgb*=.65+.35*smoothstep(.09,.51,edge);

  // Small, hand-cut cap sheet repairs over failed seams. Keep each
  // rectangle inside its cell, including the irregular mastic border.
  vec2 grid=vec2(sheet.x/3.+.5,axis.y/5.61+roofOffset.x);
  vec3 seed=fract(floor(grid)*mat3x2(.719,.323,.381,.846,.174,.617)+roofOffset.xyx);
  vec2 repair=(fract(grid)-.5)*vec2(pitch.x*3.,5.61)-(seed.xy-.5)*vec2(.37,2.84);
  repair.x+=.21*repair.y*(seed.y-.5);
  vec2 cuts=abs(repair)-mix(vec2(.19,.31),vec2(.54,.97),seed.yx);
  float cut=max(cuts.x,cuts.y)+.055*fine;
  float failed=step(.88-.24*age+.14*granular,seed.z)*smoothstep(.14,.78,edge);
  float cap=failed*(1.-smoothstep(-.53*aa,.53*aa,cut));
  float seal=failed*(1.-smoothstep(.0,.078+.53*aa,abs(cut-.025)))*min(.13/aa,1.);
  vec3 patchColor=mix(vec3(.071,.066,.060),vec3(.228,.215,.202),step(.73,fract(7.71*seed.x)));
  diffuseColor.rgb=mix(diffuseColor.rgb,patchColor*(1.+1.4*grit+.75*fine),.93*cap);
  diffuseColor.rgb*=1.-.58*seal;

  // A fall towards the drain leaves a broken mineral ring and darker
  // tide marks. Close up, show the strainer inside its flashing.
  vec2 drain=axis-(roofOffset-.5)*max(span-2.4,.0)*vec2(.61,.91);
  float radius=length(drain);
  float tide=length(drain*vec2(1.04,.58))+.81*coarse+.49*flow+.29*fine;
  float pool=(1.-smoothstep(.56,1.27,tide))*age;
  float salt=(1.-smoothstep(.02,.15+aa,abs(tide-.96)))*pool;
  diffuseColor.rgb*=1.-pool*vec3(.28,.34,.42)+.41*salt;
  float fade=1.-smoothstep(.11,.39,aa);
  float flashing=1.-smoothstep(.279,.338+.52*aa,max(abs(drain.x),abs(drain.y))+.042*fine);
  float rim=1.-smoothstep(.17,.205+.44*aa,radius);
  float grate=1.-smoothstep(.115,.142+.50*aa,radius);
  float rib=min(abs(drain.y),abs(fract(23.*drain.x+.5)-.5)/23.);
  float bars=mix(.42,1.-smoothstep(.004,.012+.34*aa,rib),1.-smoothstep(.011,.041,aa));
  diffuseColor.rgb*=1.-.48*flashing*fade;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.166,.13)*(1.+fine)*(1.-grate*(.91-.67*bars)),rim*fade);

  // Differentiate the actual ridge heights, before anti-aliasing.
  float bead=1.-smoothstep(.0,bleed,min(gap.x,gap.y));
  float lift=.004*bead+.005*failed*(1.-smoothstep(-.024,.018,cut))-.004*splits
    +.002*grit+.003*fine+.019*(1.-smoothstep(.112,.149,radius));
`

// Roll roofing seen just below the window of the elevated lines.
// Measure seams in local metres so a long warehouse and a row house
// keep the same roll width. The parapet traps dust around the perimeter.
export function roofDeck(kit:Surfaces){
  const key='roof-membrane'
  if(kit.has(key))return key
  const {map,normalMap}=kit.material('bed') as T.MeshStandardMaterial
  if(!map||!normalMap)return 'base'
  const deck=new T.MeshStandardMaterial({map,normalMap,roughness:.89,normalScale:new T.Vector2(.41,.41)})
  // This slab is closed. Cast from its underside so a low sun cannot
  // project the top face's own shadow texels back across the membrane.
  deck.shadowSide=T.BackSide
  const mask=prefs.quality!=='low'?wearMap(kit):undefined
  deck.customProgramCacheKey=()=>mask?key+'-worn':key
  deck.onBeforeCompile=shader=>{
    const vary='varying vec2 roofXY, roofSpan, roofOffset;\n'
    shader.vertexShader=vary+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      roofSpan=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz));
      roofXY=roofSpan*position.xz;
      roofOffset=fract(instanceMatrix[3].xz*mat2(.071,.093,.118,.061));
      vMapUv=roofXY/4.3+roofOffset;
      vNormalMapUv=vMapUv;
    `)
    const layout=`
      vec2 inset=roofSpan*.5-abs(roofXY);
      float edge=min(inset.x,inset.y);
      float tar=1.-smoothstep(.16,.46,diffuseColor.g);
      vec2 axis=roofSpan.x>roofSpan.y?roofXY.yx:roofXY;
    `
    if(mask){
      shader.uniforms.roofWear={value:mask}
      shader.fragmentShader=vary+'uniform sampler2D roofWear;\n'+reliefNormal+
        shader.fragmentShader.replace('#include <map_fragment>',layout+membrane)
          .replace('#include <roughnessmap_fragment>',`
            float roughnessFactor=clamp(.86-.09*tar-.09*seam-.17*pool-.19*seal+.23*fine,.43,.98);
          `).replace('#include <normal_fragment_maps>',`
            #include <normal_fragment_maps>
            normal=applyWear(normal,-vViewPosition,lift,1.-smoothstep(.03,.19,aa));
          `)
      return
    }
    shader.fragmentShader=vary+shader.fragmentShader.replace('#include <map_fragment>',layout+`
      vec2 sheet=axis/mix(vec2(1.69,6.54),vec2(.99,8.28),tar)+roofOffset;
      vec2 reach=max(fwidth(sheet),.001);
      sheet.y+=floor(sheet.x)*.377;
      float roll=fract(floor(sheet.x)*.457+floor(sheet.y)*.312+roofOffset.x);
      vec2 distanceToSeam=abs(fract(sheet+.5)-.5);
      vec2 lines=(1.-smoothstep(vec2(0.),vec2(.038,.005)+.62*reach,distanceToSeam))
        *min(vec2(.084,.012)/reach,1.);
      float seam=max(lines.x,lines.y);
      float dust=texture2D(map,vMapUv).g;
      float runoff=texture2D(map,roofXY*vec2(.081,.037)+roofOffset).r;
      float crack=texture2D(map,vMapUv*2.6+roofOffset).g;
      float deposit=1.-smoothstep(.03,1.36+runoff*2.,edge);
      float stain=smoothstep(.174,.28,crack*.63+runoff*.74-.028*roll);
      float value=clamp(.31+1.67*dust+.27*roll+.64*runoff,.46,1.36);
      diffuseColor.rgb*=value*(1.-.53*seam)*(.96-.22*stain)
        *mix(vec3(1.),vec3(.49,.453,.388),deposit);
      diffuseColor.rgb*=.62+.38*smoothstep(.13,.54,edge);
      diffuseColor.rgb+=vec3(.051,.048,.042)*tar*(.4+roll)*lines.y;
    `).replace('#include <roughnessmap_fragment>',`
      float roughnessFactor=.88-.21*stain-.08*tar-.084*seam;
    `)
  }
  return kit.set(key,deck)
}

// Louvered access panels on the vertical faces, recessed condensers
// behind fine concentric wire guards on top. Filter the guards away as
// they recede below one pixel. The outer cowl and kick plate are solid.
export function airHandler(kit:Surfaces){
  const key='roof-air-handler'
  if(kit.has(key))return key
  const housing=new T.MeshStandardMaterial({metalness:.46,roughness:.54})
  housing.customProgramCacheKey=()=>key
  housing.onBeforeCompile=shader=>{
    const vary='varying vec2 sheetUV, span; varying float lid;\n'
    shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 dim=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      lid=step(.88,normal.y);
      span=abs(normal.y)>.88?dim.xz:abs(normal.x)>.88?dim.zy:dim.xy;
      sheetUV=uv;
    `)
    shader.fragmentShader=vary+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      vec2 gap=(.5-abs(sheetUV-.5))*span;
      vec2 pos=sheetUV*span;
      float shade=.34+.66*smoothstep(0.,.16,gap.y);
      float bare=.0;
      if(lid>.5){
        float count=span.x>3.08?2.:1.;
        vec2 point=vec2((fract(sheetUV.x*count)-.5)*span.x/count,(sheetUV.y-.5)*span.y);
        float r=length(point);
        float radius=min(span.x/count,span.y)*.39;
        float aa=clamp(fwidth(r),.002,.17);
        float wall=1.-smoothstep(radius-aa,radius+aa,r);
        float cover=1.-smoothstep(.011,.028+aa,abs(r-radius));
        float grooves=.5+.5*cos(115.*r);
        float brace=min(abs(point.x),abs(point.y));
        float grid=max(grooves*.54,1.-smoothstep(.016,.024+aa,brace));
        float fan=.5+.5*sin(6.*atan(point.y,point.x)+3.14*r);
        float inside=.055+.078*fan+.44*smoothstep(.61,.98,fan);
        float core=1.-smoothstep(.114,.128+aa,r);
        float wires=mix(inside+.42*grid,.286,smoothstep(.036,.152,aa));
        shade=mix(1.,wires+.36*core,wall)+.16*cover;
        bare=cover;
      }else{
        float pitch=span.x/floor(span.x+.63);
        float rail=abs(fract(pos.x/pitch+.5)-.5)*pitch;
        float window=smoothstep(.051,.082,rail)*smoothstep(.06,.14,gap.y);
        float slat=.47+.44*sin(pos.y*87.);
        shade*=1.-window*mix(.78-.31*slat,.68,smoothstep(.028,.114,fwidth(pos.y)));
        shade*=.58+.42*smoothstep(.018,.041,rail);
      }
      diffuseColor.rgb*=shade;
      float roughnessFactor=.58-.23*bare;
    `)
  }
  return kit.set(key,housing)
}
