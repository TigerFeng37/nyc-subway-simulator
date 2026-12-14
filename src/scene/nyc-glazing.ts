// Registers the aerial_pars chunk this shader includes.
import './aerial.ts'
// Shared window, wall and air shading for near and distant surfaces.
// Screen derivatives integrate the mullions and lamps over a pixel once
// individual rooms are too small to resolve from a moving train.
import * as T from 'three'
import type {Surfaces} from './materials.ts'
import type {solarPosition} from './solar.ts'
import {reliefShader} from './nyc-relief.ts'
import {masonry} from './nyc-masonry.ts'
import {structureShader} from './structure-light.ts'
import {streetShader} from './street-lamps.ts'
import {fixtureShader} from './street-lighting.ts'

const vertex=`
attribute vec4 panel;
attribute vec4 district;
uniform vec2 localCell;
varying vec4 wall;
varying vec2 grid;
varying vec3 toEye,outward;
varying vec3 parcel;
void main(){
  vec2 offset=district.xy-localCell;
  if(dot(offset,offset)<15.5){
    gl_Position=vec4(2.,2.,2.,1.);
    return;
  }
  vec3 world=(modelMatrix*vec4(position,1.)).xyz;
  parcel=vec3(district.z,world.y,district.w);
  wall=panel;grid=uv;toEye=cameraPosition-world;outward=normal;
  vec4 mv=viewMatrix*vec4(world,1.);
  gl_Position=projectionMatrix*mv;
}
`
const fragment=`
uniform vec3 sun,fogColor;
#include <aerial_pars>
uniform float day,beam,night,fogDensity;
uniform sampler2D sheet,frontage,clearSky,duskSky,beforeWar,afterWar;
uniform bool tallBays,eraMaps;
${reliefShader}
#ifdef LOCAL_STRUCTURES
  ${structureShader}
  ${streetShader}
  ${fixtureShader}
#endif
varying vec4 wall;
varying vec2 grid;
varying vec3 toEye,outward;
float hash(vec2 p){
  vec3 h=fract(p.xyx*vec3(.1031,.103,.0973));
  h+=dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z);
}
float edge(float a,float width,float value){
  return smoothstep(a-width*.5,a+width*.5,value);
}
vec2 opening(vec2 p,vec2 d,vec2 halfSize){
  vec2 covered=1.-smoothstep(halfSize-d*.5,halfSize+d*.5,abs(p));
  return mix(covered,2.*halfSize,smoothstep(.32,1.,d));
}
// The pale paired windows have air conditioners fitted into one sash.
// Side is measured looking at the atlas, with the origin on the sill.
float airConditioner(vec2 p,vec2 d,vec2 size,float side){
  vec2 q=vec2(side*p.x-size.x*.55,p.y+size.y-.083);
  vec2 cover=1.-smoothstep(vec2(.144,.102)-d*.5,vec2(.144,.102)+d*.5,abs(q));
  return cover.x*cover.y;
}
// Follow the eye ray from the glass to the nearest room wall, floor,
// ceiling or back wall. Coordinates and depth are in bays and floors.
float roomLight(vec2 p,vec2 slope,vec2 pixel,float room){
  vec2 travel=(.5+sign(slope)*p)/max(abs(slope),vec2(.001));
  float depth=min(.88,min(travel.x,travel.y));
  vec2 hit=p-slope*depth;
  float wall=smoothstep(.46,.5,abs(hit.x));
  float ceiling=smoothstep(.46,.5,hit.y);
  float light=(.7+.39*hit.y)*(.43+.57*smoothstep(-.5,-.38,hit.y));
  light*=1.-.39*wall;
  // Soft pool on the ceiling, a narrow fixture back from the window.
  vec2 lamp=abs(vec2(hit.x,depth-.34-.2*room));
  float strip=1.-edge(.049,.02+pixel.y,lamp.y);
  strip*=1.-edge(.235,.02+pixel.x,lamp.x);
  return mix(light,.29+.34*(1.-abs(hit.x))+1.74*strip,ceiling);
}
// Broad joints on cast stone and concrete. Average out the courses
// before they cross a pixel and lose their position on a moving train.
float courses(vec2 grid,vec2 pixel){
  vec2 size=vec2(2.,4.);
  vec2 cell=grid*size,d=pixel*size;
  cell.x+=.5*mod(floor(cell.y),2.);
  vec2 seam=1.-smoothstep(vec2(0.),vec2(.023,.031)+d*.44,abs(fract(cell+.5)-.5));
  float panel=(hash(floor(cell))-.5)*.098-.18*max(seam.x,seam.y);
  return 1.+panel*(1.-smoothstep(.044,.28,max(d.x,d.y)));
}
void main(){
  vec3 n=normalize(outward),eye=normalize(toEye);
  float range=length(toEye),kind=floor(.5+wall.x),s=wall.y;
  float r=fract(s*39.05),k=fract(s*91.61);
  vec2 span=grid,delta=max(fwidth(span),vec2(.002));
  vec2 address=floor(span)+floor(vec2(s,r)*757.);
  float room=hash(address),floorGlass=hash(vec2(s*125.,address.y)),column=hash(vec2(address.x,r));
  float clarity=1.-smoothstep(.22,1.23,max(delta.x,delta.y));
  float horiz=1.-smoothstep(.28,1.5,delta.y);
  float variation=mix(.54,room,clarity);
  float storey=mix(.54,floorGlass,horiz);
  // A distant observer still resolves groups of curtain wall panels
  // after individual 1.5 m windows have disappeared. Filter the larger
  // divisions separately to keep a vertical rhythm on the skyline.
  float stripe=(1.-smoothstep(.48,1.8,delta.x*.25))*smoothstep(.12,.68,delta.x);
  float bay=hash(vec2(floor(address.x*.25),s*413.))-0.5;
  float section=hash(floor(address/vec2(4.,6.)))-.5;
  vec2 p=fract(span)-.5;
  vec2 cell=abs(p);
  bool prism=kind==18.;
  bool lattice=kind==23.,anodized=kind==19.,black=kind==20.,limestone=kind==22.;
  float style=floor((wall.x-kind)*32.+.5)-1.;
  bool historic=eraMaps&&style>=0.&&style<8.;
  bool street=historic||(style>=8.&&tallBays);
  bool glass=!street&&(kind==2.||kind==12.||kind==13.||prism||lattice);
  bool band=(!street&&kind==3.)||anodized||historic&&style==6.;
  bool atlas=historic||tallBays&&(style>=8.||kind==15.||kind==5.||kind==1.&&s>.4||kind==0.&&k<.26);
  bool photo=kind<2.||atlas;
  bool deco=kind==4.;
  bool metal=kind==9.||kind==10.||kind==14.||kind==21.;
  float visibility=1.;
  float incidence=max(dot(n,sun),0.);
  float parcelId=1.+floor(s*254.+.5);
  vec2 start=parcel.xz+n.xz*2.8;
  float enclosure=0.;
  #ifdef CITY_RELIEF
    if(incidence*beam>.001){
      float shadow=cityCover(sun,start,parcelId,1.1);
      visibility=1.-.93*shadow;
    }
    if(n.y<.65){
      vec2 tangent=vec2(-n.z,n.x);
      float front=roofAt(start+n.xz*22.,parcelId);
      float left =roofAt(start+n.xz*15.+tangent*14.,parcelId);
      float right=roofAt(start+n.xz*15.-tangent*14.,parcelId);
      enclosure=dot(vec3(.42,.29,.29),smoothstep(-5.,30.,vec3(front,left,right)-parcel.y));
    }
  #endif
  #ifdef LOCAL_STRUCTURES
    // At street level sample the fitted building and actual elevated
    // railway. Ease back to the surveyed skyline outside the local map.
    vec3 site=cameraPosition-toEye;
    if(incidence*beam>.001)visibility=structureSun(site,n,visibility);
    enclosure=max(enclosure,structureSky(site,n));
  #endif
  float sunlight=beam*visibility;
  float daylight=incidence*sunlight;
  vec3 warm=mix(vec3(1.,.365,.114),vec3(1.,.904,.808),smoothstep(.035,.53,sun.y));
  vec3 skylight=mix(vec3(.031,.042,.069),vec3(.362,.465,.639),day)*(.84+n.y*.28);
  skylight*=1.-.41*enclosure;
  #ifdef LOCAL_STRUCTURES
    float closeLight=fixtureRange(range)*(1.-smoothstep(11.,14.,wall.w));
    vec3 lampReflection=vec3(0.);
    skylight+=streetSpill(parcel.xz,wall.w,n,.25*structureRange(site)*(1.-.72*streetPower.x*closeLight));
    if(streetPower.y*closeLight>0.){
      // Share one light lookup. Masonry gets the diffuse term and only
      // exposed glass gets the view-dependent highlight from a fixture.
      vec3 diffuse;
      streetIrradiance(site,n,eye,.27,vec3(.04),diffuse,lampReflection);
      skylight+=diffuse*(.31831*closeLight);
    }
  #endif
  vec3 lit=skylight+warm*daylight*1.43;
  float floorShade=.67+.33*smoothstep(-1.,14.,wall.w);
  float vertical=mix(.74,1.,sqrt(max(.001,wall.z)));
  vec3 surf=vec3(.24,.217,.187);
  float pane=0.,light=0.;
  float detail=1.-smoothstep(.036,.2,max(delta.x,delta.y));
  float transmission=1.;
  vec2 openingAt=p,size=vec2(0.);
  bool paired=false;
  vec3 lamps=vec3(0.);
  if(historic){
    // Each quadrant is a full three-storey, three-bay elevation. Vary
    // the starting bay per lot. Use continuous gradients across wraps
    // so mip selection stays stable as we pass the wall at speed.
    float tileId=mod(style,4.);
    vec2 tile=vec2(mod(tileId,2.),1.-floor(tileId*.5))*.5;
    vec2 t=(span+floor(vec2(s,k)*3.))/3.;
    vec2 uv=tile+.002+.496*fract(t);
    vec2 dx=dFdx(t)*.496,dy=dFdy(t)*.496;
    vec3 texel=style<4.?textureGrad(beforeWar,uv,dx,dy).rgb:textureGrad(afterWar,uv,dx,dy).rgb;
    vec2 index=floor(fract(t)*3.)-1.;
    // Align night interiors with the actual sash positions in each sheet.
    if(style==0.){
      openingAt-=vec2(.007,.004)+index*vec2(-.039,-.019);
      size=vec2(.183,.312);
    }else if(style==1.){
      openingAt-=vec2(.003,.002)+index*vec2(-.024,-.016);
      size=vec2(.211,.294);
    }else if(style==2.||style==3.){
      openingAt-=vec2(.015,-.031)+index*vec2(-.058,-.04);
      size=vec2(.301,.295);paired=true;
    }else if(style==4.||style==5.){
      openingAt-=vec2(.008,-.02)+index*vec2(-.02,-.02);
      size=style==4.?vec2(.297,.283):vec2(.33,.241);paired=true;
    }else if(style==6.)size=vec2(.469,.296);
    else{
      openingAt-=vec2(.032,-.052)+index*vec2(-.058,-.056);
      size=vec2(.32,.377);
    }
    vec2 frame=opening(openingAt,delta,size);
    pane=frame.x*frame.y;
    transmission=texel.g;
    vec3 wash=mix(vec3(.82,.715,.64),vec3(1.06,1.14,1.21),k);
    // Old paint, soot and cleaned sections vary from property to
    // property. Keep window glass neutral under the facade tint.
    float ash=.48*smoothstep(.57,.96,r);
    vec3 brick=mix(texel,vec3(dot(texel,vec3(.31,.53,.16))),ash)*wash;
    surf=mix(brick,texel*(.68+.66*variation),pane)*(.75+.52*s);
    surf*=1.+.08*(column-.5)*clarity+.055*section;
  }else if(atlas){
    bool buff=style>=8.?style==9.:kind==1.,loft=style>=8.?style==10.:kind==5.;
    vec2 tile=buff?vec2(.5,0.):loft?vec2(0.):vec2(0.,.5);
    vec2 t=(span+floor(vec2(s,k)*4.))*.25;
    vec3 texel=textureGrad(frontage,tile+.002+.496*fract(t),dFdx(t)*.496,dFdy(t)*.496).rgb;
    // The photographed openings sit slightly below the grid centre.
    // Fit pitch as well as offset over the four rows of nyc-facades.
    vec2 bayIndex=floor(fract(t)*4.)-1.5;
    openingAt-=buff?vec2(0.,-.046):
      vec2(loft?.009:.021,loft?-.083:-.075)+bayIndex*vec2(-.017,.02);
    size=loft?vec2(.381,.353):vec2(.328,.32);
    paired=!loft;
    vec2 frame=opening(openingAt,delta,size);
    pane=frame.x*frame.y;
    if(buff){
      float unit=bayIndex.y==.5?1.5:bayIndex.y==-.5?-1.5:.5;
      if(bayIndex.x==unit)pane*=1.-airConditioner(openingAt,delta,size,bayIndex.y< -1.?-1.:1.)*detail;
    }
    transmission=texel.g;
    surf=texel*mix(vec3(.67,.591,.524),vec3(1.27,1.35,1.43),r);
    surf*=.84+.31*s;
  }else if(photo){
    vec2 tile=vec2(0.,.5);
    if(kind==0.)tile=vec2(.5,.5);
    else if(s>.51)tile=vec2(0.,0.);
    vec2 t=span/3.;
    vec2 dx=dFdx(t)*.492,dy=dFdy(t)*.492;
    vec3 sampleWall=textureGrad(sheet,tile+.004+.492*fract(t),dx,dy).rgb;
    // The three-floor sheet has paired windows and two sash styles.
    // Their centres do not coincide with the middle of a texture cell.
    vec2 bayIndex=floor(fract(t)*3.)-1.;
    paired=kind==0.;
    openingAt-=paired?vec2(.059,-.092)+bayIndex*vec2(-.053,.028):
      s>.51?vec2(.002,-.175)+bayIndex*vec2(-.064,.021):
             vec2(.018,-.119)+bayIndex*vec2(-.069,.044);
    size=vec2(paired?.28:.159,.28);
    vec2 shape=opening(openingAt,delta,size);
    pane=shape.x*shape.y;
    if(paired&&bayIndex.x==(bayIndex.y==0.?-1.:1.))
      pane*=1.-airConditioner(openingAt,delta,size,bayIndex.y>0.?1.:-1.)*detail;
    transmission=sampleWall.g;
    vec3 tint=mix(vec3(.8,.685,.61),vec3(1.13,1.1,1.04),k);
    if(kind==0.&&r<.41)sampleWall=mix(sampleWall,vec3(dot(sampleWall,vec3(.31,.51,.18))),.51);
    surf=sampleWall*tint*mix(.7,1.29,s);
    surf*=.89+.13*variation;
  }else if(kind==7.||kind==6.||kind==8.||kind==16.){
    float seams=edge(.47,delta.x,cell.x)*(1.-smoothstep(.14,.5,delta.x));
    if(kind==7.)surf=mix(vec3(.115,.103,.092),vec3(.356,.35,.34),k);
    if(kind==6.||kind==16.)surf=mix(vec3(.192,.172,.15),vec3(.55,.525,.47),s)*(1.-seams*.31)*courses(span,delta);
    if(kind==8.)surf=mix(vec3(.04,.043,.047),vec3(.101,.114,.123),
      .5+.5*cos(83.*p.y)*(1.-smoothstep(.018,.054,delta.y)));
    float fleck=hash(floor(grid*vec2(57.,71.)))-.5;
    surf*=1.+.106*fleck*(1.-smoothstep(.006,.017,max(delta.x,delta.y)));
  }else if(metal){
    surf=kind==14.?vec3(.047,.179,.156):kind==21.?vec3(.599,.414,.198):vec3(.57,.641,.684);
    surf*=.776+.247*max(.01,dot(n,eye));
    if(kind==10.)lamps=vec3(.94,.795,.597)*(.24+.52*smoothstep(.51,.98,wall.z));
  }else if(kind==11.){
    surf=vec3(.65,.05,.016);
    lamps=vec3(3.3,.16,.055);
  }else{
    if(glass)size=prism?vec2(.487,.459):vec2(.473,.407);
    else if(band)size=anodized?vec2(.49,.272):vec2(.478,.317);
    else if(black)size=vec2(.401,.34);
    else if(limestone)size=vec2(.402,.429);
    else if(deco)size=vec2(.271,.327);
    else if(kind==5.)size=vec2(.39,.325);
    else if(kind==17.)size=vec2(.344,.351);
    else size=vec2(.285+.067*r,.324);
    vec2 frame=opening(p,delta,size);
    pane=frame.x*frame.y;
    float reveal=frame.x*edge(size.y-.089,delta.y,p.y)*(1.-edge(size.y,delta.y,p.y))*clarity;
    surf=mix(vec3(.286,.238,.192),vec3(.64,.589,.505),s);
    if(kind==5.){
      surf=mix(vec3(.124,.055,.033),vec3(.48,.411,.316),k);
      vec2 fine=abs(fract(span*vec2(5.,4.))-.5);
      pane*=1.-.47*max(edge(.438,5.*delta.x,fine.x),edge(.43,4.*delta.y,fine.y))*detail;
    }else if(kind==17.)surf=vec3(.867,.841,.826);
    else if(black){
      // The recessed cast-aluminium units at One New York Plaza.
      surf=vec3(.042,.049,.064)*(.86+.65*frame.x+reveal*.83);
      surf*=1.-.32*step(.945,wall.z);
    }
    else if(anodized)surf=vec3(.803,.844,.879);
    else if(limestone){
      surf=vec3(.72,.632,.508);
      float head=.431-.164*(1.-sqrt(max(0.,1.-5.8*p.x*p.x)));
      pane*=1.-edge(head,delta.y,p.y);
    }
    else if(deco){
      surf=mix(vec3(.25,.212,.167),vec3(.657,.593,.475),s);
      surf*=1.-.19*frame.x;
    }else if(glass){
      surf=kind==12.?vec3(.134,.086,.064):vec3(.081,.106,.14);
      surf*=.86+.42*frame.x+.26*storey;
      if(lattice){
        vec2 diag=vec2(span.x*.075+span.y*.083,span.x*.061-span.y*.097);
        vec2 bar=abs(fract(diag)-.5),width=clamp(fwidth(diag),.001,.2);
        vec2 steel=1.-smoothstep(.032-width*.5,.032+width*.5,bar);
        float girder=max(steel.x,steel.y);
        pane*=1.-girder;
        surf=mix(surf,vec3(.45,.413,.371),girder);
      }
    }else if(kind==15.&&r>.39)surf*=.32;
    if(deco||limestone)surf*=courses(span,delta);
    surf*=1.-.32*reveal;
  }
  bool curtain=!street&&tallBays&&(glass||kind==3.);
  if(curtain){
    vec2 t=(span+floor(vec2(k,r)*4.))*vec2(glass?.125:.25,.25);
    vec3 windows=textureGrad(frontage,vec2(.502,.502)+.496*fract(t),dFdx(t)*.496,dFdy(t)*.496).rgb;
    float amount=(1.-smoothstep(150.,1030.,range))*(glass?.77:.87);
    surf=mix(surf,windows*(.81+.27*storey+.21*k),amount);
    transmission=mix(1.,windows.g,amount);
  }
  // Preserve the photographed fire escapes, frames and plants in front
  // of the light. Use the original linear texture, before wall tints.
  if(photo)pane*=mix(1.,smoothstep(.012,.052,transmission),detail);
  vec3 color=surf*lit;
  if(pane>.001){
    vec3 ray=reflect(-eye,n);
    float facing=clamp(dot(n,eye),0.,1.);
    float grazing=pow(1.-facing,5.);
    // Resolve the two openings of a shallow window recess. From an
    // oblique angle the side return hides part of the glass. The sun
    // follows the reverse path out through the front of the opening.
    float through=1.,shade=1.,skyView=1.,inside=1.,sash=0.;
    vec2 q=openingAt;
    if(detail>0.){
      vec3 tangent=vec3(-n.z,0.,n.x)/max(.001,length(n.xz));
      vec3 up=cross(tangent,n);
      vec2 slope=vec2(dot(eye,tangent),dot(eye,up))/max(.06,facing);
      vec2 solar=vec2(dot(sun,tangent),dot(sun,up));
      vec2 inset=glass?vec2(.022,.009):band?vec2(.018):
        photo?vec2(.033):deco||black?vec2(.098,.063):vec2(.057);
      q-=inset*slope*detail;
      vec2 back=1.-smoothstep(size-delta*.5,size+delta*.5,abs(q));
      through=mix(1.,back.x*back.y,detail);
      vec2 gap=size-abs(q);
      skyView=1.-.43*detail*(1.-smoothstep(0.,.086,min(gap.x,gap.y)));
      vec2 path=q+inset*solar/max(.045,incidence);
      vec2 sunlit=smoothstep(-delta-.008,delta+.008,size-abs(path));
      shade=mix(1.,sunlit.x*sunlit.y,detail);
      // A sill can catch direct sun while the lintel above it stays dark.
      float faceLight=mix(-sign(q.y)*solar.y,-sign(q.x)*solar.x,edge(gap.x,delta.x+delta.y,gap.y));
      float bounce=sunlight*max(0.,faceLight)*smoothstep(0.,.15,incidence);
      vec3 stone=photo?mix(surf,vec3(.17,.141,.12),.55):surf;
      vec3 jamb=stone*(skylight*.46+warm*bounce);
      color=mix(color,jamb,pane*(1.-through));
      if(paired)sash=1.-edge(atlas?.018:.038,delta.x,abs(openingAt.x));
      else if(!glass&&!band&&kind!=5.)sash=1.-edge(.012,delta.y,abs(photo?openingAt.y:q.y));
      sash*=detail;
      inside=mix(1.,roomLight(clamp(q,-size,size),slope,delta,room),detail);
    }
    pane*=through*(1.-.91*sash);
    float sky=smoothstep(-.17,.33,ray.y+.39*wall.z-.21+.044*storey);
    float shimmer=sin(ray.x*32.+ray.z*45.+ray.y*53.+.36*storey)*.5+.5;
    // Each face sees a different part of the sky and adjoining roofs.
    // A coated panel facing another tower is substantially darker than
    // one facing the bright horizon. Keep both stable while walking.
    float horizon=.5+.5*sin(ray.x*13.+ray.z*7.+r*2.5);
    float sunward=pow(max(0.,dot(ray,sun)),5.);
    vec3 reflected=mix(vec3(.04,.058,.084),vec3(.33,.543,.77),.06+.56*sky+.24*horizon+.14*shimmer);
    reflected*=mix(.55,1.3,horizon)*mix(.69,1.16,s);
    reflected+=sunward*warm*.37*sunlight;
    #ifdef CITY_RELIEF
      if(glass||band||range<600.){
        // Match the equirectangular coordinates of the real sky probe.
        // Let a small amount of panel bow break up the reflected clouds.
        float u=.59961+(atan(ray.z,ray.x)-atan(sun.z,sun.x))*.15915494;
        float h=asin(clamp(ray.y+.021*(variation-.5),0.,1.))*.318309886;
        vec3 cloud=textureLod(clearSky,vec2(u,.5+h+.089*sin(h*6.2831853)),0.).rgb;
        float cover=smoothstep(.54,1.,cloud.r/max(.01,cloud.b)-.115*smoothstep(.61,2.1,cloud.g));
        vec3 air=mix(vec3(.143,.352,.68),vec3(.77,.848,.92),cover);
        vec3 late=textureLod(duskSky,vec2(u,.5+h),0.).rgb;
        float warmth=1.-smoothstep(.015,.34,sun.y);
        vec3 glaze=mix(air,clamp(late,vec3(.048,.069,.147),vec3(1.3,.75,.56)),warmth);
        reflected=mix(reflected,glaze*(.36+.55*sky+.21*horizon),.36+.25*sky);
        // The mirror vector crosses actual surrounding roofs. Keep the
        // sky visible in the upper panels, and pick up warm stone below.
        float blocked=cityCover(ray,start,parcelId,2.3);
        vec3 city=mix(vec3(.05,.064,.08),vec3(.203,.16,.129),horizon*.62+.38*storey);
        reflected=mix(reflected,city*(.64+.5*variation),blocked*.86);
      }
    #endif
    if(kind==12.)reflected*=vec3(.48,.33,.247);
    if(kind==13.||black)reflected*=vec3(.202,.241,.28);
    if(lattice)reflected*=vec3(.31,.34,.398);
    if(prism)reflected*=mix(vec3(.24,.42,.63),vec3(1.76,1.61,1.53),smoothstep(-.093,.076,n.y));
    float fresnel=mix(glass?.56:band?.45:.273,1.,grazing);
    vec3 glassColor=reflected*(.033+.971*day)*fresnel*(.536+.484*variation+.316*storey)*skyView;
    #ifdef LOCAL_STRUCTURES
      glassColor+=lampReflection*(closeLight*skyView);
    #endif
    vec3 roomLit=skylight*skyView+warm*daylight*1.43*shade;
    float blinds=step(.721,fract(2.37*room+column))*edge((column-.53)*.69,delta.y,q.y)*clarity;
    glassColor+=(vec3(.021,.024,.026)*inside+vec3(.21,.195,.172)*(glass?.44:.65)*blinds)*roomLit;
    glassColor+=warm*pow(max(0.,dot(ray,sun)),155.)*sunlight*shade*(glass?1.7:.42);
    float mirror=mix(photo?.55:1.,curtain?.39:.33,(curtain||atlas)?1.-smoothstep(158.,650.,range):0.);
    color=mix(color,mix(surf*roomLit,glassColor,mix(mirror,1.,grazing)),pane);
    if(glass||band||black||deco||limestone){
      float panels=(deco||limestone?.59:.346)*bay+.285*section;
      color*=1.+stripe*panels;
    }
    float occupancy=(glass||band)?.33:kind==5.?.145:.23;
    float on=smoothstep(1.-occupancy,.997,room*.76+floorGlass*.24);
    // At long range the eye resolves a few offices together. Avoid a
    // solid glowing band for every floor on the horizon.
    vec2 block=vec2(glass?3.:2.,1.5);
    vec2 group=floor(span/block);
    float resolved=1.-smoothstep(.42,1.42,max(delta.x/block.x,delta.y/block.y));
    float bank=hash(group+floor(vec2(s,r)*480.));
    // Once even a bank of rooms is subpixel, use its mean radiance.
    light=mix(mix(.047,.008+.225*smoothstep(.65,1.,bank),resolved),on,clarity);
    vec3 lamp=mix(vec3(.88,.465,.164),vec3(1.,.839,.636),storey);
    if(glass)lamp=mix(lamp,vec3(.762,.909,1.04),mix(.44,step(.56,mix(bank,floorGlass,clarity)),resolved));
    float interior=mix(inside,.51+.17*q.y,blinds);
    if(photo||curtain)interior*=mix(1.,.29+1.03*smoothstep(.012,.21,transmission),detail);
    lamps=lamp*light*pane*interior*(1.-grazing)*(glass?1.72:1.23);
  }
  color=color*floorShade*vertical+lamps*night;
  // Low buildings sit in haze. A sunlit crown retains contrast even
  // when its lower storeys have disappeared into the intervening city.
  float air=.000067*mix(1.49,.62,smoothstep(0.,144.,wall.w));
  float portal=smoothstep(.0011,.006,fogDensity);
  float depth=range*mix(air,fogDensity,portal);
  float haze=1.-exp(-depth*(.56+.44*smoothstep(60.,1360.,range)));
  vec3 atmosphere=fogColor*mix(vec3(.651,.737,.904),vec3(1.),portal);
  if(aerialOutside>0.){
    vec3 ray=-toEye;
    float tau=aerialDepth(ray);
    haze=mix(haze,1.-exp(-tau),aerialOutside);
    atmosphere=mix(atmosphere,aerialColor(ray,tau,fogColor),aerialOutside);
  }
  vec3 result=mix(color,atmosphere,haze);
  gl_FragColor=vec4(result,1.);
  #include <colorspace_fragment>
}
`

export function glazing(kit:Surfaces,frontage?:T.Texture,rooftops?:T.DataTexture){
  const library=masonry(kit)
  return new T.ShaderMaterial({name:'NYC masonry and curtain walls',fog:true,
    defines:{...rooftops&&{CITY_RELIEF:1},...kit.structureLight&&{LOCAL_STRUCTURES:1}},
    vertexShader:vertex,fragmentShader:fragment,uniforms:{
      rooftops:{value:rooftops},
      beforeWar:{value:library?.prewar??kit.facades},afterWar:{value:library?.modern??kit.facades},
      eraMaps:{value:!!(library?.prewar&&library?.modern)},
      ...kit.structureLight?.uniforms,
      ...kit.structureLight?.lamps.uniforms,
      ...kit.structureLight?.fixtures.uniforms,
      clearSky:{value:kit.sky},duskSky:{value:kit.darkSky},
      ...T.UniformsUtils.clone(T.UniformsLib.fog),
      sheet:{value:kit.facades},frontage:{value:frontage??kit.facades},tallBays:{value:!!frontage},localCell:{value:new T.Vector2()},
      sun:{value:new T.Vector3()},day:{value:1},beam:{value:1},night:{value:0}
    }})
}
export function illuminate(material:T.ShaderMaterial,s:ReturnType<typeof solarPosition>){
  const u=material.uniforms
  u.sun.value.set(s.x,s.y,s.z)
  u.day.value=s.skyLight;u.beam.value=s.direct;u.night.value=s.windows
}
