import * as T from 'three'
import {mobile} from '../ios.ts'
import {Batch,random} from './geometry.ts'
import {canvasMap,type Surfaces} from './materials.ts'

// Glass bounds in each 627 px cell of facades.png, in reading order.
// Keep four-by-four alternatives for occupancy and curtain colour.
const panes=[
  {x:[[94,159],[284,348],[478,541]],y:[[64,180],[280,402],[493,610]]},
  {x:[[73,122],[141,188],[269,318],[335,383],[463,511],[531,578]],y:[[63,178],[275,391],[486,601]]},
  {x:[[87,154],[281,349],[473,539]],y:[[80,197],[292,412],[502,615]]},
  {x:[[44,94],[104,149],[193,241],[252,297],[340,388],[400,445],[487,535],[547,590]],y:[[31,138],[194,299],[352,453],[511,610]]}
]
function lightCell(p:CanvasRenderingContext2D,n:number){
  const rng=random(n+8191),layout=panes[n]
  for(let y=0;y<4;y++)for(let x=0;x<4;x++){
    p.save();p.translate(x*256,y*256);p.scale(256/(.494*1254),256/(.494*1254));p.translate(-3.762,-3.762)
    for(const [a,b] of layout.y){
      let occupied=false,tone=''
      for(const [i,[l,r]] of layout.x.entries()){
        if(i===0||i%2===0||rng()<.31){
          occupied=rng()<(n>1?.39:.57)
          tone=n>1?(rng()<.31?'#ffda94':'#c5dfef'):(rng()<.28?'#e4eff8':'#ffd28a')
        }
        // The alpha channel also describes the physical glass, including
        // dark windows. Keep the colour channels for warm / cool interiors.
        p.globalAlpha=1;p.fillStyle='#000';p.fillRect(l,a,r-l,b-a)
        if(!occupied)continue
        const height=b-a
        const shade=rng()>.78?rng()*.57*height:0
        const glow=p.createLinearGradient(0,a,0,b)
        glow.addColorStop(0,tone);glow.addColorStop(.5,tone+'df');glow.addColorStop(1,tone+'79')
        p.globalAlpha=.47+rng()*.5
        p.fillStyle=glow;p.fillRect(l,a+shade,r-l,height-shade)
        p.fillStyle=tone+'63';p.fillRect(l,a,r-l,shade)
        if(n<2&&rng()>.32){
          for(let j=0;j<6;j++){p.fillStyle='#44271044';p.fillRect(l+j*(r-l)/6,a,3,height)}
        }
        if(n>=2&&shade<4){p.fillStyle='#fcfffc';p.fillRect(l+7,a+14,r-l-14,3)}
        if(i%3===1&&rng()>.58){p.fillStyle='#151921b3';p.fillRect(l+3,b-height*.27,(r-l)*.53,height*.27)}
      }
    }
    // Window-mounted air conditioners on the paired-window facade block the light.
    if(n===1){
      p.clearRect(529,146,52,36)
      p.clearRect(71,363,54,32)
      p.clearRect(461,577,54,29)
    }
    p.restore()
  }
}
export function facade(kit:Surfaces,night:T.Uniform<number>){
  // Keep all four wall types in one draw per tile. The light atlas follows
  // the same quadrant order as the photograph, with 16 occupancy patterns.
  const light=kit.keep(canvasMap(2048,2048,p=>{
    for(let n=0;n<4;n++){
      p.save();p.translate((n%2)*1024,n<2?0:1024)
      lightCell(p,n)
      p.restore()
    }
  },mobile?.5:1))
  const mat=new T.MeshStandardMaterial({map:kit.facades,emissive:0xfff8ec,emissiveMap:light})
  mat.customProgramCacheKey=()=> 'city-glazing'
  mat.onBeforeCompile=shader=>{
    shader.uniforms.cityNight=night
    const varying='varying vec2 buildingSeed, region; varying vec3 wall; varying float office;\n'
    shader.vertexShader=varying+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      #ifdef USE_INSTANCING
        vec2 scale=vec2(abs(normal.x)>.4 ? length(instanceMatrix[2].xyz) : length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
        buildingSeed=fract(instanceMatrix[3].xz*vec2(.17317,.0912));
        float height=max(scale.y*(.81+.36*buildingSeed.x),instanceMatrix[3].y-13.);
        office=step(33.,height);
        float style=floor(fract(dot(buildingSeed,vec2(4.784,7.713)))*3.);
        style=mix(style,3.,office);
        region=.5*vec2(mod(style,2.),1.-floor(style*.5));
        vec2 moduleSize=mix(vec2(9.4+2.7*buildingSeed.x,9.65),vec2(13.+4.7*buildingSeed.y,15.8),office);
        // Snap to whole windows to match the scale on short and tall blocks.
        float cells=3.+office;
        vMapUv=uv*max(vec2(1.),floor(cells*scale/moduleSize+.45))/cells;
        wall=vec3(uv.y*scale.y,(1.-uv.y)*scale.y,1.-abs(normal.y));
        if(buildingSeed.y>.5)vMapUv.x=-vMapUv.x;
        vEmissiveMapUv=(vMapUv+floor(buildingSeed*4.))*.25;
      #endif
    `)
    shader.fragmentShader=varying+'uniform float cityNight;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 uvRect=region+.003+fract(vMapUv)*.494;
      vec4 building=textureGrad(map,uvRect,dFdx(vMapUv)*.494,dFdy(vMapUv)*.494);
      vec2 lit=region+.5*fract(vEmissiveMapUv);
      vec4 rooms=textureGrad(emissiveMap,lit,dFdx(vEmissiveMapUv)*.5,dFdy(vEmissiveMapUv)*.5);
      vec2 bays=vMapUv*(3.+office);
      vec2 room=floor(bays)+floor(buildingSeed*317.);
      vec3 h=fract(room.xyx*vec3(.1031,.103,.0973));
      h+=dot(h,h.yzx+33.33);
      float blind=fract((h.x+h.y)*h.z);
      float pane=rooms.a*wall.z;
      // Curtain-wall towers get thinner mullions and strips of spandrel
      // glass. Filter these metre-scale details out in the distance.
      float curtain=office*step(.42,buildingSeed.x);
      vec2 width=max(fwidth(bays),vec2(.001));
      vec2 edge=abs(fract(bays)-.5);
      vec2 frame=1.-smoothstep(vec2(.473,.395)-width*.48,vec2(.473,.395)+width*.48,edge);
      float glazing=mix(frame.x*frame.y,.74,smoothstep(.32,1.,max(width.x,width.y)));
      float shade=mix(.48,1.12,blind);
      vec3 glass=mix(vec3(.054,.113,.148),vec3(.167,.158,.14),smoothstep(.64,.89,buildingSeed.y));
      vec3 front=mix(building.rgb,building.rgb*shade*vec3(.78,.92,1.06),pane);
      front=mix(front,mix(glass*.49,glass*shade+.23*building.rgb,glazing),curtain);
      pane=mix(pane,glazing*wall.z,curtain);
      float ao=(.48+.52*smoothstep(0.,5.6,wall.x))*(.54+.46*smoothstep(0.,.63,wall.y));
      diffuseColor.rgb*=mix(vec3(.133,.135,.137),front*ao,wall.z);
    `).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.87,.255-.099*office,pane);')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=mix(.012,.23+.27*office,pane);')
      .replace('#include <emissivemap_fragment>',`
      // Stagger the lights per window without a timer per room.
      float start=blind*.69*(1.-.36*office);
      totalEmissiveRadiance*=rooms.rgb*wall.z*(.009*office+1.13*smoothstep(start,start+.29,cityNight));
    `)
  }
  return kit.set('facade',mat)
}

/** Keep the footprint and height of the source mass. Stepped masonry
 * crowns and narrower penthouses give the taller blocks a skyline. */
export function tower(b:Batch,x:number,z:number,w:number,l:number,bottom:number,top:number,yaw:number,paint:T.Color){
  const h=top-bottom, seed=(Math.imul(x,771)^Math.imul(z,9327))>>>0
  const stepped=h>59&&Math.min(w,l)>13&&seed%5!==2
  const count=stepped?(h>104&&seed%3!==1?3:2):1
  let low=bottom
  for(let j=0;j<count;j++){
    const high=j===count-1?top:top-h*(j===0?.24+seed%9*.01:.105)
    if(j){w*=.66+.1*(seed%4);l*=.71+.08*((seed>>>3)%4)}
    b.block('facade',x,(low+high)*.5,z,w,high-low,l,paint,yaw)
    if(stepped)b.block('base',x,high,z,w,.54,l,0x949392,yaw)
    low=high
  }
  if(h<=59)return false
  b.block('base',x,top+1.82,z,w*(.38+.09*(seed%5)),3.65,l*(.37+.13*(seed%3)),0x6e7475,yaw)
  if(h>104&&seed%5===1){
    const length=Math.min(38,.14*h)
    b.block('base',x,top+length*.5,z,1.08,length,1.08,0x818889,yaw)
    b.block('base',x,top+length,z,.35,length*.56,.35,0xa8acb4,yaw)
    b.block('cityLamp',x,top+length*1.28,z,.62,.75,.62,0xff3118,yaw)
  }
  return true
}
