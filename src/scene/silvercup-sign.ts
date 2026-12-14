import * as T from 'three'
import type {Course} from '../course.ts'
import {Batch,random} from './geometry.ts'
import {canvasMap,type Surfaces} from './materials.ts'

// 150 × 32 feet for the main word. The original sky sign has a level cap
// line and lettering that fans out towards the two descending terminals.
const span=150*.3048, height=32*.3048

export const signRack={x:5.05,y:22.68,z:-3.13,pitch:span/16,footings:[-.23,-1.7,-6.1]}
const bottom=8.17,mid=10.24,top=19.48
const bands=[bottom,mid,12.25,13.92,15.96,17.78,top]

type Stroke=[number,number]|[number,number,number,number,number,number]
function lettering(){
  const shapes:T.Shape[]=[]
  // Design grid for the individual channel letters, measured down from
  // the cap line. The seven much smaller letters sit on a separate rail.
  function letter(x:number,y:number,w:number,h:number,contour:Stroke[],counter?:Stroke[]){
    function draw(path:T.Path,points:Stroke[]){
      const u=(a:number)=>(span-.18)*((x+a*w)/846-.5)
      const v=(a:number)=>19.335-(height-.16)*((y+a*h)/196)
      path.moveTo(u(points[0][0]),v(points[0][1]))
      for(const p of points.slice(1)){
        if(p.length===2)path.lineTo(u(p[0]),v(p[1]))
        else path.bezierCurveTo(u(p[0]),v(p[1]),u(p[2]),v(p[3]),u(p[4]),v(p[5]))
      }
      path.closePath()
    }
    const shape=new T.Shape()
    draw(shape,contour)
    if(counter){
      const hole=new T.Path()
      draw(hole,counter)
      shape.holes.push(hole)
    }
    shapes.push(shape)
  }
  const s:Stroke[]=[[.96,0],[.96,.218],[.78,.085,.29,.106,.31,.26],
    [.305,.39,1,.45,1,.73],[1,.985,.69,1,.45,.987],[.27,.98,.13,.953,.02,1],
    [.02,.755],[.25,.91,.69,.905,.69,.75],[.69,.593,0,.546,0,.27],[0,.04,.33,-.018,.58,0],[.83,.016,.9,.01,.96,0]]
  const u:Stroke[]=[[0,0],[.34,0],[.34,.72],[.34,.875,.68,.91,.68,.73],[.68,0],[1,0],[1,.76],
    [1,1.13,0,1.01,0,.66]]
  letter(0,0,99,194,s)
  letter(126,0,29,166,[[0,0],[1,0],[1,.917],[0,1]])
  letter(189,0,64,143,[[0,0],[.43,0],[.43,.743],[1,.675],[1,.866],[0,1]])
  letter(249,0,98,119,[[0,0],[.33,0],[.528,.65],[.75,0],[1,0],[.68,.958],[.34,1]])
  letter(368,0,63,109,[[0,0],[1,0],[1,.207],[.395,.19],[.395,.4],[.84,.39],[.84,.585],
    [.395,.573],[.395,.806],[1,.776],[1,.983],[0,1]])
  letter(451,0,88,115,[[0,0],[.48,0],[.92,0,.978,.47,.607,.578],[1,1],[.614,.944],[.298,.584],[.298,.93],[0,.918]],
    [[.294,.19],[.452,.19],[.629,.19,.62,.414,.462,.414],[.294,.414]])
  letter(547,0,77,133,[[.98,0],[.98,.268],[.72,.079,.317,.139,.317,.499],
    [.317,.822,.733,.853,1,.727],[1,1],[.88,.97,.855,.969,.727,.959],
    [.318,.934,0,.778,0,.496],[0,.166,.276,-.006,.703,0],[.88,.004,.904,.023,.98,0]])
  letter(649,0,79,162,u)
  letter(758,0,88,196,[[0,0],[.49,0],[1.16,0,1.18,.589,.532,.599],[.33,.599],[.33,1],[0,.926]],
    [[.329,.113],[.481,.113],[.781,.113,.781,.483,.482,.483],[.329,.483]])
  const small=(x:number,w:number,contour:Stroke[],hole?:Stroke[])=>letter(x,189,w,37,contour,hole)
  small(313,20,s)
  small(347,21,[[0,0],[1,0],[1,.178],[.64,.178],[.64,1],[.36,1],[.36,.178],[0,.178]])
  small(385,22,u)
  small(420,22,[[0,0],[.43,0],[1.17,0,1.17,1,.43,1],[0,1]],
    [[.265,.175],[.442,.175],[.827,.175,.827,.825,.442,.825],[.265,.825]])
  small(458,6,[[0,0],[1,0],[1,1],[0,1]])
  small(480,22,[[.5,0],[1.168,0,1.168,1,.5,1],[-.168,1,-.168,0,.5,0]],
    [[.5,.175],[.804,.175,.804,.825,.5,.825],[.196,.825,.196,.175,.5,.175]])
  small(517,20,s)
  return shapes
}

// Sheet seams follow the support grid. Bake the occlusion under the steel
// into the channel backs so distant signs need no extra shadow pass.
function cladding(){
  const rng=random(22117),width=span+.64,base=7.67,height=12.5
  const map=canvasMap(1536,400,(g,w,h)=>{
    const x=(metres:number)=>w*(.5+metres/width),y=(metres:number)=>h*(1-(metres-base)/height)
    g.fillStyle='#e2dfd8';g.fillRect(0,0,w,h)
    for(let i=0;i<16;i++){
      const a=x((i-8)*signRack.pitch),d=x((i-7)*signRack.pitch)-a
      for(let j=1;j<bands.length;j++){
        const top=y(bands[j]),bottom=y(bands[j-1])
        const panel=g.createLinearGradient(a,top,a+d*.43,bottom)
        panel.addColorStop(0,'hsl(34 9% '+(67+17*rng())+'%)')
        panel.addColorStop(.24,'hsl(29 9% '+(84+15*rng())+'%)')
        panel.addColorStop(1,'hsl(32 7% '+(72+20*rng())+'%)')
        g.fillStyle=panel;g.fillRect(a,top,d,bottom-top)
        for(let k=0;k<6;k++){
          const u=a+5+k*(d-10)/5
          g.fillStyle='#403731bd';g.fillRect(u,top+4,1.81,1.76)
          g.fillStyle='rgba(92,58,32,'+(.12*rng()+.033)+')'
          g.fillRect(u,top+6,1+3*rng(),3+24*rng())
        }
        g.fillStyle='#fff8ecaa';g.fillRect(a,top+2,d,1.5)
        g.fillStyle='#6145335c';g.fillRect(a,top,d,1.5)
      }
      const drip=g.createLinearGradient(a-7,0,a+9,0)
      drip.addColorStop(0,'#271b1200');drip.addColorStop(.47,'#271b128e');drip.addColorStop(1,'#271b1200')
      g.fillStyle=drip;g.fillRect(a-7,0,16,h)
    }
    for(let i=0;i<3200;i++){
      g.fillStyle=rng()<.48?'#483d3219':'#ffffff33'
      g.fillRect(w*rng(),h*rng(),1+8*rng(),1+3*rng())
    }
  })
  // Extruded front and rear caps already carry UVs in metres.
  map.repeat.set(1/width,1/height);map.offset.set(.5,-base/height)
  return map
}

function channels(){
  const geometry=new T.ExtrudeGeometry(lettering(),{depth:.21,bevelEnabled:true,bevelSegments:1,bevelThickness:.081,bevelSize:.089,curveSegments:12})
  // Consolidate the per-letter caps and returns into three draws. The
  // galvanized rear lip and enamel return share a vertex-coloured draw.
  const indices:number[][]=[[],[],[]],normal=geometry.getAttribute('normal')
  const colors=new Float32Array(normal.count*3),paint=new T.Color()
  for(let i=0;i<normal.count;i+=3){
    const nz=normal.getZ(i),ny=normal.getY(i)
    const group=nz>.995?0:nz<-.995?1:2
    indices[group].push(i,i+1,i+2)
    if(group===2){
      paint.set(nz<-.1?(ny>.06?0xa8a397:0x45403c):nz>.1?0x9e2817:0x60291c)
      for(let j=0;j<3;j++)paint.toArray(colors,3*(i+j))
    }
  }
  geometry.setAttribute('color',new T.BufferAttribute(colors,3))
  geometry.clearGroups()
  geometry.setIndex(indices.flat())
  let offset=0
  indices.forEach((list,index)=>{
    geometry.addGroup(offset,list.length,index)
    offset+=list.length
  })
  const map=cladding()
  const front=new T.MeshStandardMaterial({map,emissiveMap:map,color:0xe1422b,roughness:.61,emissive:0xff2c11,emissiveIntensity:0})
  const back=new T.MeshStandardMaterial({map,color:0x807e7d,roughness:.78,metalness:.24,
    emissiveMap:map,emissive:0xdc593d,emissiveIntensity:0})
  const edge=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,emissive:0xda2d0d,emissiveIntensity:0})
  const mesh=new T.Mesh(geometry,[front,back,edge])
  mesh.name='SILVERCUP • STUDIOS — dimensional letters'
  return {mesh,update(night:number){
    const flood=T.MathUtils.smoothstep(night,.16,.72)
    front.emissiveIntensity=1.71*flood
    back.emissiveIntensity=.106*flood
    edge.emissiveIntensity=.36*flood
  },dispose(){geometry.dispose();map.dispose();front.dispose();back.dispose();edge.dispose()}}
}

export function silvercupSign(c:Course,kit:Surfaces){
  const rack=new Batch(c,kit,'Silvercup • rooftop sign'),letters=channels()
  const steel=0x353536,rust=0x57473d,rail=0x493f38,bay=signRack.pitch
  // Front faces west-northwest. +Z is out of the face, the platform is
  // behind it, looking through the bracing and the service ladders.
  const chord=(x:number,y:number,z:number,a:number,b:number,d:number,gauge:number,col=steel)=>
    rack.rod('base',new T.Vector3(x,y,z),new T.Vector3(a,b,d),gauge/2,col,gauge)
  const run=(y:number,z:number,h:number,d:number,col:number)=>
    rack.block('base',0,y,z,span+.12,h,d,col)
  for(const y of bands)run(y,-.135,y===bottom||y===top?.13:.085,.16,rail)
  for(const y of [2.04,3.94,5.83])run(y,-.18,.073,.096,rail)
  run(bottom-.13,-.91,.14,1.61,rail)
  run(top-.052,-.32,.088,.41,rust)
  for(const y of [bottom,mid,13.92,17.78,top])run(y,-1.68,.083,.11,steel)
  for(let i=0;i<=16;i++){
    const x=(i-8)*bay,a=x+bay
    const major=i%2===0
    rack.block('base',x,top/2,-.25,major?.15:.103,top,.168,steel)
    if(i<16){
      chord(x,bottom,-.27,a,mid,-.27,.067)
      chord(a,bottom,-.28,x,mid,-.28,.061)
      for(const y of [mid,13.92,17.78]){
        const y1=y===mid?13.92:y===13.92?17.78:top
        chord(x,major?y:y1,-.4,a,major?y1:y,-.4,.053,rust)
      }
      chord(x,major?.4:3.94,-.24,a,major?3.94:.4,-.24,.068)
      chord(x,major?3.94:bottom,-.24,a,major?bottom:3.94,-.24,.062)
    }
    // Short triangular brackets stand proud of the cap rail when seen
    // against the sky from a train on the upper level.
    chord(x,top,-.17,x,top+.366,-1.7,.068,rail)
    chord(x,top+.366,-1.7,x,top-.21,-1.7,.08,steel)
    rack.block('base',x,top-.09,-.288,.289,.28,.1,0x473d35)
    if(!major){
      rack.block('base',x,.132,-.23,.35,.264,.39,0x675e57)
      chord(x,bottom,-1.7,x,top,-1.7,.073,rail)
      for(const y of [bottom,13.92,top])chord(x,y,-.3,x,y,-1.7,.061)
      continue
    }
    rack.block('base',x,top*.5,-1.7,.15,top+.2,.17,rail)
    for(const y of [0,3.94,bottom,mid,12.25,13.92,15.96,17.78,top]){
      chord(x,y,-.3,x,y,-1.7,.088)
      if(y<top)chord(x,y,-1.7,x,Math.min(y+(y<7?3.72:2.06),top),-.3,.064,rust)
    }
    for(const z of signRack.footings){
      rack.block('base',x,.19,z,.61,.38,.68,0x796b5e)
      rack.block('base',x,.398,z,.48,.087,.51,0x433a34)
    }
    chord(x,.43,-6.1,x,mid,-1.71,.136)
    chord(x,.43,-6.1,x,.43,-.2,.16)
    chord(x,3.94,-1.7,x,.43,-6.1,.086)
    if(i<16){
      chord(x,.43,-1.75,x+2*bay,bottom,-1.75,.079)
      chord(x+2*bay,.43,-1.75,x,bottom,-1.75,.079)
    }
  }
  // One open service ladder and small gusset plates on the lower rail.
  const ladder=-4*bay
  for(const s of [-1,1]){
    const x=ladder+s*.27
    chord(x,.36,-1.97,x,top,-1.97,.054)
    for(const y of [1.5,bottom,13.92,top])chord(x,y,-1.97,ladder,y,-1.7,.056)
  }
  for(let y=.58;y<top;y+=.39)rack.block('base',ladder,y,-1.97,.54,.037,.05,0x696052)
  for(let i=-8;i<=8;i++){
    rack.block('base',i*bay,bottom,-1.79,.24,.25,.064,rust)
    rack.block('base',i*bay,mid,-.32,.289,.21,.077,rail)
  }
  rack.finish()
  rack.group.add(letters.mesh)
  rack.group.rotation.y=Math.PI
  rack.group.position.set(signRack.x,signRack.y,signRack.z)
  return {group:rack.group,update:letters.update,dispose(){letters.dispose();rack.dispose()}}
}
