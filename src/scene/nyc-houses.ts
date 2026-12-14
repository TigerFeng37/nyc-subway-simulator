import * as T from 'three'
import type {Batch} from './geometry.ts'
import type {Surfaces} from './materials.ts'
import type {Site} from './nyc-envelope.ts'
import {masonry} from './nyc-masonry.ts'
import {wearMap} from './wear-map.ts'
import {reliefNormal} from './station-wear.ts'

// The property survey distinguishes one- and two-family buildings but
// doesn't record the ridge. Use the short dimension for the gable and
// keep the peak at the measured height. Retain high, attached row houses.
export function pitchedHouse(site:Site){
  const {w,l,h,kind,storeys,seed}=site
  const a=Math.min(w,l),b=Math.max(w,l)
  return (kind==='A'||kind==='B')&&storeys<=2&&h>=4.6&&h<=10.52&&a>=4.16&&a<12.41&&
    b<23.2&&b>6.36&&h/a<1.83&&(kind==='A'||seed%5!==0)
}

type P=[number,number,number]
const eaves=.755,bayWidth=2.57,twoFloors=5.78
function shell(){
  const p:number[]=[],uv:number[]=[],indices:number[]=[]
  function face(zone:number,wall:number,...corners:P[]){
    const start=p.length/3
    for(const [i,q] of corners.entries()){
      p.push(...q);uv.push(zone,wall)
      if(i>=2)indices.push(start,start+i-1,start+i)
    }
  }
  const e=eaves
  for(const s of [-1,1]){
    const x=s*.5,z=s*.5
    face(0,s,[-x,0,z],[x,0,z],[x,e,z],[0,.995,z],[-x,e,z])
    face(0,0,[x,0,z],[x,0,-z],[x,e,-z],[x,e,z])
    // Project the roof and give it an actual fascia and a dark soffit.
    const u=s*.521,v=s*.51
    face(1,0,[0,1,v],[u,.745,v],[u,.745,-v],[0,1,-v])
    face(2,0,[u,.745,v],[u,.722,v],[u,.722,-v],[u,.745,-v])
    face(3,0,[u,.722,v],[x,.736,v],[x,.736,-v],[u,.722,-v])
    for(const k of [-1,1])face(2,s,[0,.978,v],[k*.521,.722,v],[k*.521,.745,v],[0,1,v])
    // Fold a narrow gutter over the fascia. Its lip stays beneath the
    // roof plane and shares the shell draw even on distant houses.
    const lip=s*.535
    face(4,0,[u,.743,v],[lip,.743,v],[lip,.743,-v],[u,.743,-v])
    face(5,0,[lip,.743,v],[s*.531,.728,v],[s*.531,.728,-v],[lip,.743,-v])
    face(3,0,[s*.531,.728,v],[u,.728,v],[u,.728,-v],[s*.531,.728,-v])
  }
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(p,3))
  shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  shape.setIndex(indices);shape.computeVertexNormals();shape.computeBoundingSphere()
  return shape
}

const shape=shell(),pose=new T.Object3D()
const paint=[0xb7c0bf,0xc3b594,0xc0c0b2,0xc5c8c5,0x879ea9,0x9eaa95,0xb1a594,0x9f9e98]
const roofing=[0x56545a,0x69483e,0x38525f,0x685643,0x3c5651,0x483d3a]
const stages=/* glsl */`
  varying vec3 home;
  flat varying vec3 lot;
  flat varying vec2 piece;
  flat varying float houseSeed;
`

// The cap courses overlap the first row of tabs on both roof slopes.
// Work in metres along the slope so a steep gable keeps its exposure.
const shingles=/* glsl */`
  vec2 slope=vec2(home.z,length(vec2(home.x,home.y-lot.y)));
  vec2 pitch=mix(vec2(.302,.144),vec2(.337,.171),seed);
  vec2 row=slope/pitch;
  vec2 pixel=max(fwidth(row),.001);
  row.x+=.5*mod(floor(row.y),2.)+seed;
  vec2 tab=fract(row);
  vec2 cell=floor(row);
  float stone=texture2D(map,slope*.71).g-.19;
  vec4 wear=texture2D(houseWear,slope*vec2(.27,.13)+seed);
  float trail=texture2D(houseWear,slope*vec2(.27,.027)-seed).r;
  float clear=1.-smoothstep(.28,1.01,max(pixel.x,pixel.y));
  float shake=fract(dot(cell,vec2(.383,.747))+seed*13.);
  float shade=fract(shake*(shake+3.72)*7.43);
  float lap=1.-smoothstep(.018,.114+pixel.y*.55,tab.y);
  float slit=abs(tab.x-.5);
  float cut=(1.-smoothstep(.0,.024+.54*pixel.x,slit))*min(.048/pixel.x,1.);
  float granules=1.+2.52*stone+.93*(wear.r-.5)-.26*wear.g+.62*(trail-.5);
  float tabs=clear*(.31*(shade-.5)-.42*lap-.53*cut+.1*tab.y);
  vec3 felt=mix(vec3(.066,.075,.082),vec3(.169,.115,.084),smoothstep(.19,.86,seed));
  float cap=1.-smoothstep(.135,.159+.38*pixel.y*pitch.y,slope.y);
  float tuck=(1.-smoothstep(.012,.04+.47*pixel.y*pitch.y,abs(slope.y-.157)))*clear;
  diffuseColor.rgb=felt*clamp(granules+mix(tabs,.16-.26*cut,cap)-.51*tuck,.24,1.66);
  roughnessFactor=clamp(.83+.19*(wear.r-.5)+.07*lap,.61,.97);
  lift=.003*tab.y-.002*(1.-smoothstep(.0,.028,slit))+.003*stone
    +.004*(1.-smoothstep(.012,.04,abs(slope.y-.157)));
  detail=clear;
`

// Both halves of the room sheet contain the same layout of single
// or double sashes. Sample with the continuous wall gradients, avoiding
// neighbours at the edge of each opening and shimmer between bays.
const windows=/* glsl */`
  vec2 index=floor(vec2(choice,fract(choice*19.27))*4.);
  vec2 scale=vec2(paired?.242:.117,.242);
  vec2 uv=index*.25+.004;
  if(!paired)uv.x+=.125*step(.5,fract(choice*7.));
  uv.x=uv.x*.5+.5*step(.33,seed);
  scale.x*=.5;
  vec3 view=textureGrad(houseRooms,uv+st*scale,du*scale,dv*scale).rgb;
  float sash=abs(st.y-.5);
  if(paired)sash=min(sash,abs(st.x-.5));
  float glass=smoothstep(.004,.035,-dist)*mix(1.,smoothstep(.009,.027,sash),detail);
  vec3 reflection=vec3(.013,.024,.039)*(.74+.77*st.y);
  diffuseColor.rgb=mix(diffuseColor.rgb,(view*(1.12+.52*choice)+reflection*glass)*recess,pane);
  roughnessFactor=mix(roughnessFactor,.173+.12*choice,glass*pane);
  vec3 lamp=mix(vec3(1.,.47,.194),vec3(1.,.825,.623),fract(choice*3.73));
  totalEmissiveRadiance+=lamp*night*pane*glass*smoothstep(.62,.81,light)
    *(.124+1.23*smoothstep(.003,.24,view.r))*(.58+.51*st.y);
`
const doorPanel=/* glsl */`
  // Wooden, ironwork and glazed residential entries are on the top row.
  float style=floor(fract(seed*9.21)*3.);
  float origin=.25*(style+step(1.5,style));
  vec2 scale=vec2(.244,.492);
  vec3 door=textureGrad(houseDoors,vec2(origin+.003,.504)+scale*st,du*scale,dv*scale).rgb;
  diffuseColor.rgb=mix(diffuseColor.rgb,door*recess,pane);
  roughnessFactor=mix(roughnessFactor,.52,pane);
  // Restrict the glow to each design's fanlight or glazed insert.
  vec2 glass=style<.5?vec2(.413,.073):style<1.5?vec2(.329,.321):vec2(.258,.216);
  float centre=style<.5?.866:style<1.5?.556:.646;
  vec2 gapToGlass=abs(st-vec2(.5,centre))-glass;
  float glow=1.-smoothstep(-.008,.019,max(gapToGlass.x,gapToGlass.y));
  totalEmissiveRadiance+=vec3(.72,.39,.164)*night*pane*glow*smoothstep(.052,.36,door.g);
`

const walls=/* glsl */`
  bool gable=abs(piece.y)>.5;
  float span=gable?lot.x:lot.z;
  float u=gable?home.x*piece.y:-sign(home.x)*home.z;
  float floors=lot.y>${twoFloors}?2.:1.;
  float height=lot.y*${eaves};
  float columns=max(2.,floor(span/${bayWidth}+.4));
  vec2 size=vec2(span/columns,height/floors);
  vec2 wall=vec2(u,home.y);
  vec2 panel=vec2((u/span+.5)*columns,home.y/size.y);
  vec2 cell=floor(panel);
  bool entry=piece.y>.5&&cell.y<1.&&cell.x<1.;
  bool attic=home.y>=height;
  bool paired=gable&&cell.y<1.&&size.x>2.21;
  vec2 opening=vec2(paired?min(.817,.301*size.x):clamp(.202*size.x,.46,.578),clamp(.247*size.y,.57,.811));
  vec2 local=(fract(panel)-vec2(.5,.54))*size;
  if(entry){
    opening=vec2(.51,1.017);
    local.y=home.y-1.197;
  }else if(attic){
    local=vec2(u,home.y-.839*lot.y);
    opening=vec2(.403,min(.251,.042*lot.y));
  }
  vec2 wallDx=dFdx(wall),wallDy=dFdy(wall);
  vec2 pixel=max(abs(wallDx)+abs(wallDy),.001);
  float aa=max(pixel.x,pixel.y);
  detail=1.-smoothstep(.036,.21,aa);
  float slatDetail=1.-smoothstep(.014,.043,pixel.y);
  float column=fract(seed*41.492);
  float choice=fract(dot(cell,vec2(.3621,.587))+seed*15.51+piece.y*.337);
  float light=fract(choice*7.81+seed*.461);
  float night=smoothstep(.49,3.4,houseLight.r);
  vec2 gap=abs(local)-opening;
  float dist=max(gap.x,gap.y);
  float vent=fract(13.93*seed);
  if(attic&&vent>.66)dist=length(local)-min(.28,.052*lot.y);
  else if(attic&&vent<.34)dist=max(dist,gap.x+gap.y+.144);
  float pane=1.-smoothstep(-.51*aa,.51*aa,dist);
  float border=1.-smoothstep(.083-aa*.44,.105+aa*.44,dist);
  float reveal=1.-smoothstep(.009,.035+.47*aa,dist);
  float recess=.59+.41*smoothstep(.0,.152,-dist);
  vec2 st=clamp(.5+.5*local/opening,0.,1.);
  vec2 du=.5*wallDx/opening,dv=.5*wallDy/opening;

  // Horizontal laps cast a narrow shadow onto the board below. Shade
  // the actual rake of the gable and let water collect near the sill.
  float end=.5*span-abs(u);
  float overhang=height-home.y+(gable?.48*lot.y*end/lot.x:0.);
  float pitch=.143+.033*seed;
  float joint=mod(home.y,pitch);
  float lip=(1.-smoothstep(.002,.022+.43*pixel.y,min(joint,pitch-joint)))*min(.041/pixel.y,1.);
  vec4 grain=texture2D(houseWear,wall*vec2(.109,.291)+seed);
  vec2 rain=texture2D(houseWear,wall*vec2(.256,.051)-seed).rg;
  float wear=texture2D(map,wall*vec2(.17,.39)).g-.19;
  float drip=(1.-smoothstep(.04,.33,abs(gap.x)))*smoothstep(.0,.12,-local.y-opening.y)
    *(1.-smoothstep(.09,.79,-local.y-opening.y));
  float soil=1.-smoothstep(.0,.9+.59*rain.x,home.y);
  float patina=clamp(.946+1.07*wear+.43*(grain.r-.5)+.37*(rain.x-.5)-.21*grain.g-.32*soil-.29*drip,.45,1.35);
  vec3 boards=vColor.rgb*(1.-.37*lip);
  float plank=.003*(joint/pitch-smoothstep(pitch-.011,pitch,joint));
  #ifdef HOUSE_BRICK
    if(seed<.29&&home.y<size.y){
      vec3 brick=textureGrad(houseBrick,wall+seed,wallDx,wallDy).rgb;
      boards=brick*mix(vec3(1.48,.98,.81),vec3(1.29,1.47,1.61),column);
      plank=.014*brick.g;
    }
  #endif
  float corner=1.-smoothstep(.073,.127+.5*aa,end);
  float band=1.-smoothstep(.037,.063+.4*aa,abs(height-home.y-.01));
  #ifdef HOUSE_BRICK
    if(seed<.29)band=max(band,1.-smoothstep(.046,.065+.4*aa,abs(size.y-home.y)));
  #endif
  float curb=1.-smoothstep(.214,.264,home.y);
  boards=mix(boards,vec3(.134,.119,.107),curb);
  boards=mix(boards,trim,max(corner,band));
  boards*=patina*(.56+.44*smoothstep(.0,.61,overhang));
  // Selected houses retain louvred shutters flanking the front sashes.
  if(gable&&!entry&&!attic&&column>.54){
    vec2 leaf=vec2(abs(gap.x-.251)-.144,gap.y-.043);
    float shade=1.-smoothstep(-aa*.5,.018+aa*.5,max(leaf.x,leaf.y));
    float slat=smoothstep(.01,.048,-max(leaf.x,leaf.y));
    vec3 paint=mix(vec3(.033,.068,.071),vec3(.124,.041,.026),step(.79,column));
    boards=mix(boards,paint*patina*(1.-slat*(.28+.26*cos(local.y*119.)*slatDetail)),shade);
  }
  float contact=1.-smoothstep(.057,.164+.048*grain.r,dist);
  float weather=.90+.42*grain.r-.37*rain.y-.25*grain.g;
  vec3 trimColor=trim*weather*(1.-.59*reveal);
  diffuseColor.rgb=mix(boards*(1.-.51*contact),trimColor,border);
  float molding=1.-smoothstep(.068,.109,dist);
  lift=mix(plank+.0031*wear-.002*grain.g,.027,molding)-.052*(1.-smoothstep(-.017,.023,dist));
  if(attic){
    float slats=.5+.5*cos(home.y*96.);
    diffuseColor.rgb=mix(diffuseColor.rgb,trim*(.19+.32*mix(.5,slats,slatDetail))*recess,pane);
  }else if(entry){
    #ifdef HOUSE_ENTRIES
      if(pane>0.){
        ${doorPanel}
      }
    #else
      vec3 door=mix(vec3(.192,.048,.027),vec3(.015,.052,.069),smoothstep(.19,.62,seed));
      vec2 lite=1.-smoothstep(vec2(.31,.28),vec2(.347,.321),abs(local-vec2(.0,.48)));
      door=mix(door,vec3(.051,.076,.092),lite.x*lite.y);
      diffuseColor.rgb=mix(diffuseColor.rgb,door*recess,pane);
    #endif
    // A wall light under the stoop canopy. Light only the nearby
    // siding and door. The shared street dimmer drives dusk and dawn.
    vec2 offset=local-vec2(.694,.64);
    float fixture=max(abs(offset.x)-.049,abs(offset.y)-.112);
    float casing=1.-smoothstep(.0,.018+.48*aa,fixture);
    float lens=1.-smoothstep(-.017,.0+.46*aa,fixture);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.041+.37*lens),casing);
    float porch=night*step(.25,light)*min(1.,.123/aa);
    float glow=1.-smoothstep(.01,.425,length(offset*vec2(1.27,.98)));
    totalEmissiveRadiance+=vec3(1.,.543,.22)*porch*(1.84*lens+.53*diffuseColor.rgb*glow);
  }else if(pane>0.){
    #ifdef HOUSE_ROOMS
      ${windows}
    #else
      float slat=cos(132.*st.y)*slatDetail;
      float blind=smoothstep(.59,.68,st.y+.45*choice);
      vec3 view=mix(vec3(.038,.064,.082),trim*(.64+.134*slat),blind);
      float sash=smoothstep(.009,.034,abs(st.y-.5));
      if(paired)sash*=smoothstep(.009,.034,abs(st.x-.5));
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(trim,view,sash)*recess,pane);
      totalEmissiveRadiance+=vec3(1.,.63,.289)*pane*night*step(.65,light)*sash*(1.-.43*blind);
    #endif
  }
`

// One instanced draw for roof, walls, doors and lit rooms. Missing
// optional artwork retains the procedural windows and painted entries.
function cladding(kit:Surfaces){
  const key='nyc-house'
  if(kit.has(key))return key
  const grit=kit.material('bed').map
  const m=new T.MeshStandardMaterial({map:grit,roughness:.84})
  const {rooms,entries,brick}=masonry(kit)??{}
  const mask=grit?wearMap(kit):undefined
  if(mask)m.onBeforeCompile=shader=>{
    shader.uniforms.houseLight={value:kit.has('cityLamp')?kit.material('cityLamp').color:new T.Color(0)}
    shader.uniforms.houseWear={value:mask}
    let maps='uniform vec3 houseLight;\nuniform sampler2D houseWear;\n'
    if(rooms){
      shader.uniforms.houseRooms={value:rooms}
      maps+='#define HOUSE_ROOMS\nuniform sampler2D houseRooms;\n'
    }
    if(entries){
      shader.uniforms.houseDoors={value:entries}
      maps+='#define HOUSE_ENTRIES\nuniform sampler2D houseDoors;\n'
    }
    if(brick){
      shader.uniforms.houseBrick={value:brick}
      maps+='#define HOUSE_BRICK\nuniform sampler2D houseBrick;\n'
    }
    shader.vertexShader=stages+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      lot=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      home=position*lot;piece=uv;
      houseSeed=fract(dot(instanceMatrix[3].xz,vec2(.1731,.3157))+lot.y*.397);
    `)
    shader.fragmentShader=stages+maps+reliefNormal+shader.fragmentShader
      .replace('#include <map_fragment>','').replace('#include <color_fragment>','')
      .replace('#include <roughnessmap_fragment>',`
        float roughnessFactor=roughness;
        float seed=houseSeed;
        float lift=0.,detail=0.;
        vec3 trim=vec3(.657,.649,.607)*(.69+.31*seed);
        if(piece.x>1.5){
          float shade=piece.x<2.5?.86:piece.x<3.5?.32:piece.x<4.5?.18:.72;
          diffuseColor.rgb=trim*shade;
        }else if(piece.x>.5){
          ${shingles}
        }else{
          ${walls}
        }
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        normal=applyWear(normal,-vViewPosition,lift,detail);
      `)
  }
  m.customProgramCacheKey=()=>key+'-'+Number(!!rooms)+Number(!!entries)+Number(!!brick)
  return kit.set(key,m)
}

export function house(b:Batch,s:Site,dx:number,dz:number,detail:boolean){
  const {x,z,w,l,base,h,seed}=s
  let yaw=s.yaw+(w>l?Math.PI/2:0)
  if(dx*Math.sin(yaw)+dz*Math.cos(yaw)>0)yaw+=Math.PI
  const width=Math.min(w,l),depth=Math.max(w,l)
  pose.position.set(x,base,z);pose.rotation.set(0,yaw,0)
  pose.scale.set(width,h,depth);pose.updateMatrix()
  b.add(shape,cladding(b.kit),pose.matrix,paint[seed%paint.length])
  if(!detail)return
  const a=Math.cos(yaw),c=Math.sin(yaw)
  const box=(u:number,v:number,y:number,W:number,H:number,L:number,tint:number)=>
    b.block('base',x+a*u+c*v,base+y,z-c*u+a*v,W,H,L,tint,yaw)
  const front=depth*.5,columns=Math.max(2,Math.floor(width/bayWidth+.4))
  const point=(u:number,v:number,y:number)=>new T.Vector3(x+a*u+c*(front+v),base+y,z-c*u+a*(front+v))
  const bay=width/columns,door=.5*(bay-width),top=2.453
  const trim=seed%3?0xd4d0c2:0xb0b4ae
  if(seed%5!==1){
    const u=width*(seed%2?.21:-.21),v=depth*((seed%7)/15-.21)
    box(u,v,h*.928,.59,h*.208,.62,0x7c5649)
    box(u,v,h*1.035,.645,.094,.69,0x857e72)
    box(u,v,h*1.035+.111,.197,.161,.242,0x975e42)
  }
  // Match the openings in the shader, including the paired street
  // sashes. Use the same box batch as the stoops for all projections.
  const floors=h>twoFloors?2:1,level=h*eaves/floors
  const firstSill=level*.54-T.MathUtils.clamp(.247*level,.57,.811)
  for(let floor=0;floor<floors;floor++){
    const paired=floor===0&&bay>2.21
    const half=paired?Math.min(.817,.301*bay):T.MathUtils.clamp(.202*bay,.46,.578)
    for(let i=floor?0:1;i<columns;i++){
      box(door+i*bay,front+.037,firstSill+level*floor-.068,2*half+.266,.086,.176,trim)
    }
  }
  const pipe=width*.5-.086,elbow=h*.728-.23
  box(pipe,front+.054,.5*elbow,.081,elbow,.087,trim)
  b.rod('base',point(pipe,.054,elbow),point(width*.526,depth*.009,h*.736),.041,trim,.081)
  box(pipe,front+.13,.116,.094,.094,.215,trim)
  // Local foundations follow surveyed lots, the street is a coarser
  // grade. Let the unneeded lower treads disappear into the pavement.
  box(door,front+.375,-.72,1.81,1.8,.81,0x978d7f)
  for(let i=0;i<7;i++){
    const y=.011-.172*i
    box(door,front+.91+i*.265,y-.78,1.8,1.56,.27,i%2?0x93897d:0x90877b)
  }
  const cover=seed%3===1?1.135:.968
  box(door,front+cover*.5-.024,top,2.04,.124,cover,roofing[seed%roofing.length])
  box(door,front+cover-.074,top-.117,2.016,.121,.09,trim)
  for(const k of [-1,1]){
    const u=door+k*.81
    box(u,front+.71,top*.5,.093,top,.097,trim)
    box(u,front+.71,.397,.165,.442,.157,0xaba398)
    b.rod('base',point(u,.72,1.06),point(u,2.47,-.076),.026,0x424040,.052)
    for(const v of [1.48,2.43])box(u,front+v,1.04-(v-.72)*.65-.48,.043,.96,.044,0x424040)
  }
  if(seed%4===0){
    const unit=-door+(bay>2.21?.272:0),mid=firstSill+.172
    box(unit,front+.122,mid,.63,.38,.267,0xa4a29a)
    box(unit,front+.263,mid,.53,.29,.041,0x474848)
    for(const h of [-.05,.05])box(unit,front+.288,mid+h,.544,.017,.016,0x8e918d)
  }
}
