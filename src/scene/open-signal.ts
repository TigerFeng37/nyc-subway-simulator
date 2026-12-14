import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {HALF,PI,type Batch} from './geometry.ts'
import {canvasMap,type Surfaces} from './materials.ts'

// A single casting shared by all three-aspect heads. Local +Z faces the
// approaching train. Cut the bottom of each projecting shade away to let
// the lens stay visible from below when passing the post.
const center=1.89,step=.313
function casting(){
  const pieces:T.BufferGeometry[]=[]
  const part=(shape:T.BufferGeometry,tint:number,x:number,y:number,z:number)=>{
    const geo=shape.index?shape.toNonIndexed():shape
    geo.translate(x,y,z)
    const colors=new Float32Array(geo.attributes.position.count*3),c=new T.Color(tint)
    for(let i=0;i<colors.length;i+=3)c.toArray(colors,i)
    geo.setAttribute('color',new T.BufferAttribute(colors,3))
    pieces.push(geo)
  }
  const round=(width:number,height:number,depth:number,r:number)=>{
    const a=width*.5-r,b=height*.5-r,s=new T.Shape()
    s.absarc(a,b,r,0,HALF,false);s.absarc(-a,b,r,HALF,PI,false)
    s.absarc(-a,-b,r,PI,PI+HALF,false);s.absarc(a,-b,r,PI+HALF,2*PI,false)
    return new T.ExtrudeGeometry(s,{depth,bevelThickness:.004,bevelSize:.004,bevelSegments:1,curveSegments:3})
  }
  const iron=0x303333,black=0x191b1b,edge=0x535753
  part(round(.309,1.056,.24,.072),iron,0,0,-.128)
  part(round(.38,1.154,.026,.154),black,0,0,.118)
  part(round(.268,.973,.036,.035),0x272c29,0,0,-.164)
  for(let i=-1;i<2;i++){
    const y=i*step
    const ring=(r:number,h:number)=>new T.CylinderGeometry(r,r,h,24).rotateX(HALF)
    part(ring(.139,.048),edge,0,y,.163)
    part(ring(.127,.05),black,0,y,.182)
    part(new T.TorusGeometry(.107,.007,5,26),0x474744,0,y,.209)
    const hood=new T.CylinderGeometry(.132,.142,.24,24,1,true,-PI*.687,1.374*PI).rotateX(-HALF)
    const p=hood.getAttribute('position')
    for(let j=0;j<p.count;j++){
      if(p.getZ(j)>0)p.setZ(j,.047+.073*p.getY(j)/.142)
    }
    hood.computeVertexNormals()
    part(hood,0x202222,0,y,.285)
    for(const s of [-1,1]){
      part(new T.BoxGeometry(.034,.104,.077),edge,s*.161,y,.096)
      part(new T.CylinderGeometry(.012,.012,.053,6).rotateX(HALF),0x807b72,s*.16,y,.127)
    }
  }
  for(const s of [-1,1])part(new T.BoxGeometry(.214,.037,.123),edge,0,.326*s,-.203)
  return mergeGeometries(pieces)
}

const head=casting(),glass=new T.CircleGeometry(.101,32)
function surfaces(kit:Surfaces){
  if(kit.has('signal-case'))return
  const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.31,roughness:.64,map:kit.material('grime').map})
  if(metal.map){
    metal.customProgramCacheKey=()=> 'signal-case'
    metal.onBeforeCompile=shader=>{
      shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        vMapUv=(abs(normal.z)>.5?position.xy:abs(normal.x)>.5?position.zy:position.xz)*.84;
      `)
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
        diffuseColor.rgb*=.62+2.43*texture2D(map,vMapUv).rgb;
      `)
    }
  }
  kit.set('signal-case',metal)
  const lens=new T.MeshBasicMaterial()
  lens.customProgramCacheKey=()=> 'signal-glass'
  lens.onBeforeCompile=shader=>{
    const vary='varying vec2 disk;\n'
    shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      disk=uv*2.-1.;
    `)
    shader.fragmentShader=vary+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float r=length(disk);
      float detail=1.-smoothstep(.015,.114,fwidth(r));
      float grooves=sin(73.*r)*detail;
      diffuseColor.rgb*=.67+.21*grooves+.49*(1.-r*r);
      if(diffuseColor.g>1.)diffuseColor.rgb+=vec3(.094,.67,.45)*exp(-4.*r*r);
      else diffuseColor.rgb+=vec3(.07,.094,.107)*smoothstep(.51,.97,-disk.y);
    `)
  }
  kit.set('signal-glass',lens)
  const flare=kit.keep(canvasMap(96,96,c=>{
    const gr=c.createRadialGradient(48,48,0,48,48,48)
    gr.addColorStop(0,'#fff8');gr.addColorStop(.27,'#fff2');gr.addColorStop(1,'#fff0')
    c.fillStyle=gr;c.fillRect(0,0,96,96)
  }))
  kit.set('signal-glow',new T.MeshBasicMaterial({map:flare,transparent:true,depthWrite:false,
    opacity:.56,blending:T.AdditiveBlending,side:T.FrontSide}))
  kit.material('signal-glow').side=T.FrontSide
  kit.material('signal-glass').side=T.FrontSide
}

// Decorative boards use the game's own chainage and carry no speed limit.
function marker(b:Batch,d:number,x:number){
  const tag=String(Math.round(d/30.48)).padStart(3,'0')
  const key='signal-tag-'+tag
  if(!b.kit.has(key)){
    const plate=canvasMap(192,128,(p,w,h)=>{
      p.fillStyle='#d6d4c6';p.fillRect(0,0,w,h)
      p.strokeStyle='#2c302c';p.lineWidth=5;p.strokeRect(5,5,w-10,h-10)
      p.fillStyle='#1b1d1d';p.textAlign='center';p.font='bold 97px Arial'
      p.fillText(tag,w/2,99,w-33)
      for(const y of [15,113]){p.beginPath();p.arc(w/2,y,4,0,2*PI);p.fill()}
    })
    b.kit.set(key,new T.MeshStandardMaterial({map:b.kit.keep(plate),roughness:.46}))
  }
  b.ownSign(key)
  b.box('steel',d-.069,x,1.146,.311,.21,.03,0x504e48)
  b.face(key,d-.087,x,1.146,.306,.203,0)
}

const green=new T.Color(.029,4.83,1.75)
export function openSignal(b:Batch,d:number,x:number,tag:boolean){
  surfaces(b.kit)
  const stand=0x464946,iron=0x393c39
  b.box('column',d,x,-.228,.351,.434,.373,stand)
  b.box('steel',d,x,.002,.367,.044,.401,iron)
  for(const s of [-1,1])for(const k of [-1,1])b.pole('steel',d+s*.147,x+k*.134,.043,.023,.054,0x6c6051)
  b.pole('column',d,x,.633,.064,1.27,stand)
  b.pole('column',d+.201,x,1.741,.043,1.267,iron)
  b.box('column',d+.1,x,1.206,.145,.147,.321,iron)
  b.pole('rubber',d+.076,x+.057,.624,.017,1.21,0x262727)
  for(const h of [.11,.37,1.088,1.26])b.pole('steel',d,x,h,.093,h<.2?.181:.054,0x626258)
  b.place(head,'signal-case',d,x,center,1,1,1)
  for(let i=-1;i<=1;i++)b.place(glass,'signal-glass',d-.211,x,center+step*i,1,1,1,i===1?green:i?0x481a13:0x3d2f17)
  b.face('signal-glow',d-.239,x,center+step,.739,.739,0,0x41ffac)
  if(tag)marker(b,d,x)
}
