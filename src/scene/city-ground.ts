import * as T from 'three'
import type {Tile} from '../city.ts'
import type {Course} from '../course.ts'
import {clamp,mix,pointAt,smoothstep} from '../lines.ts'
import {citySpans,streetHeight,waterLevel} from '../nyc-land.ts'
import {trackOffsets} from '../union.ts'
import type {Surfaces} from './materials.ts'
import type {solarPosition} from './solar.ts'
import {astoriaCutout} from './astoria-survey.ts'
import type {Plant} from './nyc-canopy.ts'
import {footprintShadow} from './city-shade.ts'
import {softenShadowBoundary} from './sun-shadow.ts'
import {lampShader} from './street-lamps.ts'
import {coneyFloor} from './outdoor-coney-data.ts'
import {coneyDistrict,coneyWeight} from '../nyc-coney.ts'
import {junctionOrigin,junctionGround,junctionWeight} from '../nyc-broadway-junction.ts'
import {districtApron,hubApertures} from './hub-ground.ts'
import {districtAt,districtClear,districtOrigins,districtWeight} from '../nyc-mixed-stations.ts'
import {yardFloor} from './sunnyside-ground.ts'
import {irtYard,type YardFootprint} from '../nyc-irt-yards.ts'
import {willetsFloor,coronaPaving} from './willets-ground.ts'
import {inAquariumLot} from './aquarium-lot.ts'
import {inYankeePlaza} from './yankee-plaza.ts'
import {arverneGround,arvernePlanting} from './arverne-coast.ts'
import {terrainFor,type Terrain} from './nyc-terrain.ts'
import {BayGround} from './bay-ground.ts'
import {riverbed,type Riverbed} from './riverbed.ts'
import {streetParcels,atCurb,type CurbSegment,type Parcels} from './city-parcels.ts'
import {Batch} from './geometry.ts'
import {onStreet,type Parked} from './parked-car.ts'
import {asphaltDetail} from './nyc-asphalt.ts'
import {roadWidths} from './tree-sites.ts'

// One district texture spans six building tiles. The mesh, the close-up
// street strips and the banks all use the same survey coordinates in metres.
const block=164,extent=6*block,resolution=1536
// nyc-open sweeps the detailed ground 65 m to either side of the avenue.
// Allow the full vehicle footprint even halfway between survey samples.
const avenueEdge=65,spacing=32,parkingLimitSq=(avenueEdge+3.5)**2+(spacing/2)**2
// The coarsest terrain cells are 1/5 block wide. Extend the grade a
// little farther to catch the slanted triangles at the edge of a sweep.
const shoulder=block/4,streetReach=avenueEdge+2*shoulder,skirtDepth=1.82

// Canvas clipping happens after stroke tessellation. Exclude distant
// linework before stroking, especially the sub-metre rail tie pattern.
// Keep entire intersecting paths so dashes retain their original phase.
function localStreets(tile:Tile,x:number,z:number,curbs:CurbSegment[]){
  if(!tile.lines)return tile.paths
  const clipped=new Map<number,Path2D>()
  const unit=4096/tile.size,r=(extent*.5+14)*unit
  const u=(x-tile.x)*unit,v=(z-tile.y)*unit
  for(const [kind,data] of tile.lines){
    const path=new Path2D()
    for(let i=0;i<data.length;){
      const n=data[i++],end=i+n*2
      let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity
      for(let j=i;j<end;j+=2){
        minX=Math.min(minX,data[j]);maxX=Math.max(maxX,data[j])
        minY=Math.min(minY,data[j+1]);maxY=Math.max(maxY,data[j+1])
      }
      if(maxX>=u-r&&minX<=u+r&&maxY>=v-r&&minY<=v+r){
        path.moveTo(data[i],data[i+1])
        for(let j=i+2;j<end;j+=2){
          path.lineTo(data[j],data[j+1])
          if(kind<8||kind>11)continue
          const a=tile.x+data[j-2]/unit,b=tile.y+data[j-1]/unit
          const du=(data[j]-data[j-2])/unit,dv=(data[j+1]-data[j-1])/unit
          if(Math.abs(a-x+du*.5)>251+Math.abs(du)*.5||Math.abs(b-z+dv*.5)>251+Math.abs(dv)*.5)continue
          const length=Math.hypot(du,dv)
          if(length>.5)curbs.push({x:a,z:b,u:du/length,v:dv/length,length,kind})
        }
      }
      i=end
    }
    clipped.set(kind,path)
  }
  return clipped
}

type StreetTile={streets:Map<number,Path2D>;tx:number;ty:number;scale:number}
function backyards(ctx:CanvasRenderingContext2D,homes:Footprint[],x:number,z:number,m:number){
  const lawns=['#5b603e','#625f46','#475335','#656246','#616844','#625e54']
  for(const [east,south,w,l,yaw,,,,,seed] of homes){
    const width=Math.min(w,l),depth=Math.max(w,l)
    const angle=yaw+(w>l?Math.PI/2:0),c=Math.cos(angle)*m,s=Math.sin(angle)*m
    ctx.setTransform(c,-s,s,c,resolution/2+(east-x)*m,resolution/2+(south-z)*m)
    const u=width*.5+1.13,v=depth*.5+4.8+seed!%5
    ctx.fillStyle=lawns[seed!%lawns.length];ctx.fillRect(-u,-v,u*2,v*2)
    ctx.fillStyle='#343729';ctx.fillRect(-u,-v,.46,v*2)
    ctx.fillStyle='#827c70';ctx.fillRect(width*.5,-v,1.32,v*2)
    ctx.fillStyle='#989184';ctx.fillRect(-width*.32,-v,.93,v*2)
    ctx.fillStyle='#797368';ctx.fillRect(-u*.81,-depth*.5-2.23,u*.96,3.12)
  }
}
function paintDistrict(ctx:CanvasRenderingContext2D,paths:Tile[],x:number,z:number,homes:Footprint[],parcels?:Parcels){
  const m=resolution/extent
  const roads:StreetTile[]=[]
  const curbs:CurbSegment[]=[]
  ctx.fillStyle='#69665e';ctx.fillRect(0,0,resolution,resolution)
  for(const tile of paths){
    const tx=(tile.x-x)*m+resolution/2,ty=(tile.y-z)*m+resolution/2,size=tile.size*m
    if(tx>resolution||ty>resolution||tx+size<0||ty+size<0)continue
    ctx.save()
    ctx.beginPath();ctx.rect(Math.floor(tx),Math.floor(ty),Math.ceil(size)+1,Math.ceil(size)+1);ctx.clip()
    ctx.setTransform(size/4096,0,0,size/4096,tx,ty)
    ctx.lineJoin='round';ctx.lineCap='round'
    const unit=4096/tile.size
    for(const [layer,fill] of [[1,'#605c55'],[2,'#526135'],[5,'#354b50']] as const){
      const p=tile.paths.get(layer)
      if(p){ctx.fillStyle=fill;ctx.fill(p)}
    }
    if(homes.length){
      ctx.save()
      backyards(ctx,homes,x,z,m)
      ctx.restore()
    }
    if(parcels){
      ctx.save()
      ctx.setTransform(m,0,0,m,resolution/2-x*m,resolution/2-z*m)
      parcels.paint(ctx,x,z,extent*.5)
      ctx.restore()
    }
    const streets=localStreets(tile,x,z,curbs)
    roads.push({streets,tx,ty,scale:size/4096})
    const stroke=(layer:number,width:number,color:string)=>{
      const p=streets.get(layer)
      if(p){ctx.lineWidth=width*unit;ctx.strokeStyle=color;ctx.stroke(p)}
    }
    stroke(6,8,'#3e5258');stroke(7,4.2,'#908a7d')
    // Railway yards, cuts and sidings visible beyond the elevated line.
    stroke(12,8.8,'#514a40');stroke(12,4.7,'#786d5f')
    ctx.lineCap='butt'
    ctx.setLineDash([.42*unit,.53*unit]);stroke(12,2.8,'#362f2a')
    ctx.setLineDash([]);stroke(12,1.76,'#b4a79b');stroke(12,1.24,'#4e463f')
    // Lay the curb and the asphalt in separate passes so intersections
    // remain open and the sidewalks stop at every cross street.
    for(let k=8;k<=11;k++)stroke(k,roadWidths[k]+5.4,k===11?'#75726c':'#908c80')
    for(let k=8;k<=11;k++)stroke(k,roadWidths[k]+.85,'#494742')
    for(let k=8;k<=11;k++)stroke(k,roadWidths[k],k===8?'#55524e':'#474849')
    ctx.lineCap='butt'
    for(let k=9;k<=10;k++)stroke(k,.33,'#d9ac61')
    ctx.setLineDash([3*unit,5.8*unit]);stroke(11,.4,'#e4e2d8')
    ctx.restore()
  }
  return {roads,curbs}
}

// The street map is opaque. Its alpha channel holds lamp falloff at
// night and a distant building-shadow mask in daylight. Both leave
// the street albedo in RGB for local lighting.
function* streetLighting(ctx:CanvasRenderingContext2D,roads:StreetTile[],lots:Path2D){
  const scale=resolution/extent
  for(const {streets,tx,ty,scale:s} of roads){
    ctx.save()
    ctx.globalCompositeOperation='destination-out'
    ctx.lineCap='round';ctx.strokeStyle='#000'
    ctx.setTransform(s,0,0,s,tx,ty)
    for(let i=8;i<=11;i++){
      const path=streets.get(i)
      if(!path)continue
      const w=roadWidths[i]
      ctx.setLineDash([6.7*scale/s,(i===8?29.3:23.3)*scale/s])
      for(const [r,a] of [[34,.09],[24,.15],[16,.17],[11,.19],[7,.23],[3,.19]]){
        ctx.lineWidth=(r+.34*w)*scale/s;ctx.globalAlpha=a
        ctx.stroke(path)
      }
    }
    ctx.restore()
    yield
  }
  ctx.save()
  ctx.globalCompositeOperation='destination-out'
  ctx.lineCap='round';ctx.strokeStyle='#000'
  ctx.setTransform(scale,0,0,scale,resolution/2,resolution/2)
  ctx.setLineDash([])
  for(const [width,opacity] of [[26,.08],[18,.15],[12,.19],[7,.21],[3,.17]]){
    ctx.lineWidth=width;ctx.globalAlpha=opacity;ctx.stroke(lots)
  }
  ctx.restore()
}

export type Footprint=[east:number,south:number,w:number,l:number,yaw:number,height:number,x:number,z:number,base:number,home?:number]
type Sun=ReturnType<typeof solarPosition>

// A single silhouette for each mass, painted into the street texture.
// The near shadow map still handles vertical faces, trains and structures.
// Use a consistent winding so overlapping shadows only darken a street once.
function* paintAtlas(ctx:CanvasRenderingContext2D,paths:Tile[],tiles:{footprints:Footprint[]}[],
  x:number,z:number,near:(x:number,z:number)=>boolean,cars:Parked[],sun?:Sun,plants?:Plant[],parcels?:Parcels){
  const homes:Footprint[]=[]
  for(const {footprints} of tiles)for(const f of footprints){
    if(f[9]!==undefined&&Math.max(Math.abs(f[0]-x),Math.abs(f[1]-z))<extent*.5+28)homes.push(f)
  }
  const {roads,curbs}=paintDistrict(ctx,paths,x,z,homes,parcels)
  const lamps=new Path2D()
  yield
  if(parcels){
    yield* parcels.parked(ctx,x,z,extent*.5,resolution/extent,lamps,near,cars)
    const trees=plants?.filter(p=>Math.abs(p[0]-x)<242&&Math.abs(p[1]-z)<242)??[]
    yield* atCurb(parcels,curbs,x,z,near,cars,trees)
  }
  let count=0
  const scale=resolution/extent,shadow=new Path2D(),contact=new Path2D()
  const dx=sun?-sun.x/Math.max(.28,sun.y):0,dz=sun?-sun.z/Math.max(.28,sun.y):0
  for(const {footprints} of tiles)for(const [a,b,w,l,yaw,height] of footprints){
    const i=a-x,j=b-z
    const reach=(w+l)*.5
    if(Math.abs(i)>extent*.5+reach+height*Math.abs(dx)||Math.abs(j)>extent*.5+reach+height*Math.abs(dz))continue
    footprintShadow(contact,shadow,i,j,w,l,yaw,dx,dz,sun?.direct?Math.min(62,height):0)
    if(++count%164===0)yield
  }
  ctx.save();ctx.setTransform(scale,0,0,scale,resolution/2,resolution/2)
  ctx.lineJoin='round';ctx.strokeStyle='#15171725';ctx.lineWidth=7;ctx.stroke(contact)
  ctx.strokeStyle='#0f131433';ctx.lineWidth=2.3;ctx.stroke(contact)
  ctx.restore()
  if(plants&&sun?.direct)yield* shadeTrees(ctx,plants,x,z,sun)
  if(sun?.windows)yield* streetLighting(ctx,roads,lamps)
  else if(sun?.direct){
    // Retain enough alpha for an 8-bit canvas to preserve pavement
    // colours when the browser unpremultiplies during texture upload.
    ctx.save();ctx.setTransform(scale,0,0,scale,resolution/2,resolution/2)
    ctx.globalCompositeOperation='destination-out'
    ctx.fillStyle='rgba(0,0,0,.75)';ctx.fill(shadow)
    ctx.restore()
  }
}

function* shadeTrees(ctx:CanvasRenderingContext2D,plants:Plant[],x:number,z:number,sun:Sun){
  let count=0
  const scale=resolution/extent,shadow=new Path2D(),dx=-sun.x/Math.max(.26,sun.y),dz=-sun.z/Math.max(.26,sun.y)
  const angle=Math.atan2(dz,dx),stretch=Math.min(2.4,1+.58*Math.hypot(dx,dz))
  for(const [a,b,h] of plants){
    const u=a-x+dx*h*.61,v=b-z+dz*h*.61
    if(Math.abs(u)>extent*.53||Math.abs(v)>extent*.53)continue
    shadow.moveTo(u,v)
    shadow.ellipse(u,v,h*.29*stretch,h*.285,angle,0,2*Math.PI)
    if(++count%312===0)yield
  }
  ctx.save();ctx.setTransform(scale,0,0,scale,resolution/2,resolution/2)
  ctx.fillStyle=`rgba(16,28,36,${.351*sun.direct})`;ctx.fill(shadow)
  ctx.restore()
}

function pavement(grit:T.Texture,atlas:T.Texture,center:T.Vector2,astoria:boolean,lighting:T.Uniform<T.Vector2>,avenue=false,holes=''){
  const m=new T.MeshStandardMaterial({map:grit,roughness:avenue?.85:.93})
  m.customProgramCacheKey=()=> 'city-pavement-'+astoria+'-'+avenue+holes
  m.onBeforeCompile=shader=>{
    shader.uniforms.district={value:atlas}
    shader.uniforms.origin={value:center}
    shader.uniforms.streetLight=lighting
    const vary='varying vec2 streetUV;\n'
    shader.vertexShader=vary+'uniform vec2 origin;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      streetUV=(uv-origin)/${extent}.;
      vMapUv=uv/30.;
    `)
    const cut=astoria?'uniform vec2 origin;\n'+astoriaCutout:''
    shader.fragmentShader=vary+cut+lampShader+'uniform sampler2D district; uniform vec2 streetLight;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      ${astoria?`if(inAstoriaCut(streetUV*${extent}.+origin)) discard;`:''}
      ${holes}
      vec4 city=texture2D(district,streetUV+.5);
      float fade=smoothstep(.36,.497,max(abs(streetUV.x),abs(streetUV.y)));
      ${avenue?'diffuseColor.rgb*=texture2D(map,vMapUv).rgb;':`
        float districtShade=(1.-city.a)*streetLight.y*(1.-fade);
        #if !defined(USE_SHADOWMAP) || NUM_DIR_LIGHT_SHADOWS == 0
          // Low quality uses the district texture alone.
          city.rgb*=1.-vec3(.88,.79,.67)*districtShade;
        #endif
        float dust=texture2D(map,vMapUv).g;
        float aggregate=texture2D(map,mat2(.128,.053,-.053,.128)*vMapUv).r;
        diffuseColor.rgb*=mix(city.rgb,vec3(.106,.103,.089),fade)*clamp(.11+4.36*dust+1.56*aggregate,.44,1.41);
      `}
      if(streetLight.x>0.&&fade<1.){
        // Near the track, leave only the diffuse city glow. Actual fittings
        // light this material in the same pass as the paint and sidewalk.
        float mapped=1.;
        #ifdef STREET_FIXTURES
          mapped-=${avenue?'.965':'.72'}*streetPower.x*fixtureRange(length(vViewPosition));
        #endif
        totalEmissiveRadiance+=diffuseColor.rgb*lampIrradiance(district,streetUV,vMapUv*30.)*(1.-fade)*streetLight.x*mapped;
      }
    `).replace('#include <fog_fragment>',`
      // The untextured apron extends to 2.7 km. Match the haze over
      // distant roofs here so the apron cannot turn into a strip of sky.
      #if defined(USE_FOG) && defined(FOG_EXP2)
        float lengthInAir=fogDensity*vFogDepth;
        float dense=smoothstep(.0011,.006,fogDensity);
        float districtFog=1.-exp(-lengthInAir*lengthInAir);
        float taper=smoothstep(450.,1770.,vFogDepth)*(1.-dense);
        vec3 apron=mix(gl_FragColor.rgb,fogColor,
          mix(districtFog,.38*min(.93,lengthInAir),taper));
        gl_FragColor.rgb=cityView(apron,gl_FragColor.rgb,vAerialRay,1.);
      #else
        #include <fog_fragment>
      #endif
    `)
  }
  return m
}

// A low-resolution skirt follows the street grade outside the detailed
// strips. Sample in the survey's coordinate system, then translate to the
// smoothed rail frame exactly as the adjacent buildings do. Vertices stay
// fixed when the train moves between districts.
export class CityGround{
  readonly mesh:T.Mesh<T.PlaneGeometry,T.MeshStandardMaterial>
  private center=new T.Vector2(Infinity,Infinity)
  private atlas:T.CanvasTexture
  private lighting=new T.Uniform(new T.Vector2())
  private paths:Tile[]
  private parcels?:Parcels
  private lastSun?:Sun
  private streetView=false
  private drawing?:{x:number;z:number;layers:Generator<void>;done:boolean;sun?:Sun;cars:Parked[]}
  private parking?:Batch
  private course:Course
  private kit:Surfaces
  private samples:{x:number;z:number;dx:number;dz:number;tx:number;tz:number;y:number;bed:number;avenue:boolean;street?:number}[]=[]
  private terrain?:Terrain
  private bay?:BayGround
  private river?:Riverbed
  private intervals=5
  private steps=60
  private yard:boolean
  private irt?:YardFootprint
  private willets:boolean
  private coney:ReturnType<typeof coneyDistrict>
  private junction:ReturnType<typeof junctionOrigin>
  private districts:ReturnType<typeof districtOrigins>
  constructor(kit:Surfaces,c:Course,paths:Tile[],blocks?:Int32Array){
    this.course=c;this.kit=kit
    this.irt=irtYard(c)
    this.paths=paths
    this.parcels=streetParcels(kit)
    if(blocks)this.terrain=terrainFor(blocks)
    if(this.terrain&&citySpans(c).some(p=>p.kind.endsWith('Channel'))){
      this.bay=new BayGround(kit,this.terrain)
      this.steps=104;this.intervals=12
    }
    this.river=riverbed(c,block/this.intervals)
    this.coney=coneyDistrict(c)
    this.junction=junctionOrigin(c)
    this.districts=districtOrigins(c)
    this.yard=c.scenery.some(s=>s.nyc?.id==='716'||s.nyc?.id==='R09')
    this.willets=c.scenery.some(s=>s.nyc?.id==='702')
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=resolution
    this.atlas=kit.keep(new T.CanvasTexture(canvas))
    this.atlas.flipY=false;this.atlas.colorSpace=T.SRGBColorSpace;this.atlas.anisotropy=4
    const lamps=kit.structureLight?.lamps
    if(lamps){
      lamps.uniforms.streetAtlas.value=this.atlas
      lamps.uniforms.streetCenter.value=this.center
      lamps.uniforms.lampScale.value=1/extent
    }
    const grit=kit.material(kit.has('asphalt')?'asphalt':'bed').map!
    const m=pavement(grit,this.atlas,this.center,c.scenery.some(s=>s.nyc?.id==='R03'),this.lighting,false,hubApertures(c))
    asphaltDetail(kit,m,true)
    // Blend full geometry into the coarse footprint at the edge of
    // the local projection. Both estimates affect sunlight only.
    kit.set('cityGround',m)
    softenShadowBoundary(m,kit.structureLight,'1.-1.25*districtShade')
    if(kit.has('asphalt')){
      const avenue=pavement(grit,this.atlas,this.center,false,this.lighting,true,hubApertures(c,true))
      asphaltDetail(kit,avenue)
      kit.set('avenueAsphalt',avenue)
    }
    this.mesh=new T.Mesh(new T.PlaneGeometry(1,1,this.steps,this.steps),m)
    this.mesh.receiveShadow=true
    this.mesh.name='NYC streets and parks'
    this.mesh.visible=false
    // The last GTFS shape point is the *centre* of the terminal.
    // Protect the rest of the platform, including the relay end.
    for(let d=-160;d<=c.length+160;d+=spacing){
      const at=clamp(d,0,c.length),q=pointAt(c.line.path,c.dir>0?at:c.length-at),p=c.frame(d)
      if(d!==at){
        const end=c.frame(at)
        q.x+=p.x-end.x
        q.y+=p.z-end.z
      }
      const rail=trackOffsets(c,d,c.nearestScenery(d)),axis=clamp((rail[0]+rail.at(-1)!)/2,-8.8,8.8)
      const covered=c.tunnel(d),height=streetHeight(c,at)
      const avenue=height< -5.91&&!citySpans(c).some(r=>at>=r.from&&at<=r.to)&&
        !(this.junction&&Math.abs(at-this.junction.d)<221)&&
        !this.districts.some(h=>Math.abs(at-h.d)<districtApron)
      let y=covered?p.y-7:p.y+(d===at?height:streetHeight(c,d))-skirtDepth
      let street=avenue&&!covered?d:undefined
      // The more detailed shore meshes supply the surface at crossings.
      // Stay below the water here, including on the approaches.
      for(const span of citySpans(c)){
        const blend=smoothstep(115,560,Math.max(span.from-d,d-span.to))
        if(blend<1)street=undefined
        y=mix(Math.min(y,waterLevel(span.kind)-2.4),y,blend)
      }
      // Leave room for the lower Culver station and its open ramps.
      const deep=c.line.code==='NYCD'&&c.nearestScenery(at).nyc?.id==='B12'
      this.samples.push({x:q.x,z:q.y,dx:p.x-p.dz*axis-q.x,dz:p.z+p.dx*axis-q.y,y,bed:p.y-(deep?8.7:4.2),
        tx:p.dx,tz:p.dz,avenue,street})
    }
  }
  // The street address may sit uphill while a corner faces the river.
  // Sample the same bank profile as the terrain when the tile streams in.
  bankDepth(x:number,z:number,base:number,w:number,l:number,yaw:number){
    const bed=this.river
    if(!bed)return 0
    const co=Math.cos(yaw)*.5,si=Math.sin(yaw)*.5
    let low=bed.floor(x,z,base)
    for(const u of [-w,w])for(const v of [-l,l])
      low=Math.min(low,bed.floor(x+u*co+v*si,z-u*si+v*co,base))
    return base-low
  }
  origin(x:number,z:number){
    let best=Infinity,nearest=this.samples[0]
    for(const p of this.samples){
      const distance=(x-p.x)**2+(z-p.z)**2
      if(distance<best){best=distance;nearest=p}
    }
    const district=districtAt(this.districts,x,z)
    if(district){
      const t=districtWeight(district.site,x,z)
      return {dx:mix(nearest.dx,district.x,t),dz:mix(nearest.dz,district.z,t)}
    }
    if(this.junction){
      const t=junctionWeight(x,z)
      return {dx:mix(nearest.dx,this.junction.x,t),dz:mix(nearest.dz,this.junction.z,t)}
    }
    return {dx:nearest.dx,dz:nearest.dz}
  }
  // Meet the same triangle that the ground shader draws. In particular,
  // tree roots must follow the coarse grade outside the detailed streets.
  surface(east:number,south:number){
    const pos=this.mesh.geometry.attributes.position
    const {steps,intervals}=this
    const u=clamp(steps/2+(east-this.center.x)*intervals/block,1,steps-1)
    const v=clamp(steps/2+(south-this.center.y)*intervals/block,1,steps-1)
    const a=Math.floor(u),b=Math.floor(v),x=u-a,y=v-b
    let idx=b*(steps+1)+a
    const px=idx+1,py=idx+steps+1
    if(x+y>1)idx+=steps+2
    const point=(i:number)=>{
      const delta=(p:number)=>pos.getComponent(p,i)-this.mesh.geometry.attributes.uv.getComponent(p,i===2?1:0)
      const read=i===1?(p:number)=>pos.getY(p):delta
      return Math.abs(1-x-y)*read(idx)+(x+y<=1?x:1-y)*read(px)+(x+y<=1?y:1-x)*read(py)
    }
    return {x:east+point(0),y:point(1),z:south+point(2)}
  }
  update(east:number,south:number,d:number,tiles:Iterable<{footprints:Footprint[]}>,sun?:Sun,plants?:Plant[],streetView=false){
    const s=this.lastSun
    // Windows close at 5 degrees of solar elevation. Keep both uses
    // of the mask at zero as the atlas switches between them.
    this.lighting.value.set(smoothstep(.17,.77,sun?.windows??0),sun&&!sun.windows?smoothstep(.0872,.19,sun.y):0)
    const lamps=this.kit.structureLight?.lamps
    if(lamps){
      lamps.power=this.lighting.value.x
      if(lamps.power)lamps.place(this.samples,Math.round((d+160)/spacing),skirtDepth)
    }
    // Start drawing the next streets about 40 metres early. Advance a
    // layer per frame, keeping the complete texture on the GPU until the
    // new atlas, shadows and survey origin are ready to switch together.
    const distance=Math.max(Math.abs(east-this.center.x),Math.abs(south-this.center.y))
    // A walker can reach the street directly above a portal approach
    // without changing tiles. Restore the continuous pavement up there.
    const moved=distance>=block*.78||streetView!==this.streetView
    const relight=sun&&(!s||!!s.windows!==!!sun.windows||Math.abs(s.direct-sun.direct)>=.15||
      sun.direct&&s.x*sun.x+s.y*sun.y+s.z*sun.z<=.994)
    if(distance<block*.54&&!moved&&!relight)return
    const shift=moved||!relight
    const cx=shift?Math.round(east/block)*block:this.center.x
    const cz=shift?Math.round(south/block)*block:this.center.y
    const ctx=this.atlas.image.getContext('2d')!
    if(!this.drawing||this.drawing.x!==cx||this.drawing.z!==cz||relight){
      const nearby=this.samples.filter(p=>Math.max(Math.abs(p.x-cx),Math.abs(p.z-cz))<extent*.5+76)
      const close=(x:number,z:number)=>this.irt?.inside(x,z)||nearby.some(p=>{
        const dx=x-p.x,dz=z-p.z
        if(p.avenue)return dx*dx+dz*dz<parkingLimitSq
        return Math.abs(dx*p.tx+dz*p.tz)<17.5&&Math.abs(dx*p.tz-dz*p.tx)<13.9
      })
      const cars:Parked[]=[]
      const layers=paintAtlas(ctx,this.paths,Array.from(tiles),cx,cz,close,cars,sun,plants,this.parcels)
      this.drawing={x:cx,z:cz,layers,done:false,sun,cars}
    }
    const task=this.drawing
    if(!moved&&!relight){
      if(!task.done)task.done=!!task.layers.next().done
      return
    }
    // Starting, jumping or reversing across a boundary can skip the lead.
    while(!task.done)task.done=!!task.layers.next().done
    this.drawing=undefined
    this.center.set(cx,cz)
    this.lastSun=task.sun
    this.atlas.needsUpdate=true
    if(!moved)return
    this.streetView=streetView
    const slice=Math.round((d+160)/spacing)
    const samples=this.samples.slice(Math.max(0,slice-57),slice+58)
    const g=this.mesh.geometry,position=g.attributes.position
    const {steps,intervals}=this
    const offset=(i:number)=>i===0?-2700:i===steps?2700:i===1?-1580:i===steps-1?1580:(i-steps/2)*block/intervals
    for(let i=0;i<position.count;i++){
      const x=cx+offset(i%(steps+1)),z=cz+offset(Math.floor(i/(steps+1)))
      let best=Infinity,nearest=samples[0]
      for(const p of samples){
        const distance=(x-p.x)**2+(z-p.z)**2
        if(distance<best){best=distance;nearest=p}
      }
      // Local streets and retaining walls finish the first 53–65 m.
      // Bury this coarser skirt beneath the tracks there. Otherwise an
      // open cut gets a second, solid road straight through the cars.
      const radius=Math.sqrt(best)
      const low=mix(Math.min(nearest.bed,nearest.y),nearest.y,smoothstep(61,98,radius))
      const fallback=mix(low,Math.min(low,0),smoothstep(145,345,radius))
      const coast=this.bay&&z>=8580&&z<=15750&&x>12350&&x<17440
      const terrain=this.terrain&&radius>60&&!coast?this.terrain.height(x,z,fallback)-.32:fallback
      let ground=mix(fallback,terrain,smoothstep(62,122,radius)*(1-smoothstep(560,960,radius)))
      // Follow the street's longitudinal grade across the apron edge.
      // Keep the interior below the detailed mesh and ease back into
      // surveyed terrain beyond the coarse triangles that meet the edge.
      if(nearest.street!==undefined&&radius<streetReach&&!coast){
        const at=nearest.street+(x-nearest.x)*nearest.tx+(z-nearest.z)*nearest.tz
        const h=streetHeight(this.course,at)
        if(h< -5.91){
          // The local slab sits 15 cm down. Allow another 6 cm for
          // linear interpolation between terrain samples on curves.
          const road=this.course.frame(at).y+h-.15-.06
          const blend=smoothstep(5,avenueEdge-shoulder,radius)*(1-smoothstep(avenueEdge+shoulder,streetReach,radius))
          ground=mix(ground,road,blend)
        }
      }
      // Project onto the local tangent. Point distances alone cut a
      // scalloped edge into the narrow approaches to the causeway.
      const across=this.bay?Math.abs((x-nearest.x)*nearest.tz-(z-nearest.z)*nearest.tx):radius
      const grade=this.junction&&junctionWeight(x,z)?junctionGround(x,z,ground):
        this.bay?this.bay.floor(x,z,ground,across):
        this.coney&&z>15847?coneyFloor(x,z,ground):this.willets&&x>11600?
          willetsFloor(x,z,ground):this.yard?yardFloor(x,z,ground):ground
      const y=this.bay&&x>16000&&z>15000?arverneGround(x,z,grade):this.irt?this.irt.floor(x,z,grade):grade
      // Do not stretch a hillside or a depressed road across a river.
      const edge=smoothstep(920,1770,Math.max(Math.abs(x-cx),Math.abs(z-cz)))
      const coney=this.coney&&z>15847?this.coney:undefined
      const district=districtAt(this.districts,x,z)
      const anchor=district??coney??this.junction
      const weight=district?districtWeight(district.site,x,z):coney?coneyWeight(x,z):this.junction?junctionWeight(x,z):0
      const dx=weight?mix(nearest.dx,anchor!.x,weight):nearest.dx
      const dz=weight?mix(nearest.dz,anchor!.z,weight):nearest.dz
      // The detailed cut or tunnel already supplies the ground along the
      // active alignment. A district apron sloping from street level to
      // the buried skirt would otherwise run through the bore at 137 St.
      const below=district&&(district.inCut||!streetView&&this.course.tunnel(district.d))
      const pavementWeight=below?weight*smoothstep(22,42,radius):weight
      const top=district?mix(y,district.site.street+(district.site.grade?.(x,z)??0)-.169,pavementWeight):y
      const surface=mix(top,Math.min(top,-1),edge)
      const height=this.river?this.river.floor(x+dx,z+dz,surface):surface
      position.setXYZ(i,x+dx,height,z+dz)
      g.attributes.uv.setXY(i,x,z)
    }
    position.needsUpdate=g.attributes.uv.needsUpdate=true
    g.computeVertexNormals();g.computeBoundingSphere()
    this.parking?.dispose()
    if(task.cars.length){
      const parking=this.parking=new Batch(this.course,this.kit,'Parked cars on local streets')
      for(const car of task.cars){
        if(districtClear(this.districts,car.x,car.z))continue
        if(this.bay&&arvernePlanting(car.x,car.z)||this.willets&&coronaPaving(car.x,car.z))continue
        if(this.coney&&inAquariumLot(car.x,car.z)||inYankeePlaza(car.x,car.z))continue
        onStreet(parking,this,car,(car.x-cx)**2+(car.z-cz)**2>145**2)
      }
      this.mesh.add(parking.finish().group)
    }else this.parking=undefined
  }
  dispose(){this.parking?.dispose();this.drawing=undefined;this.mesh.removeFromParent();this.mesh.geometry.dispose()}
}
