import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {random,tint,type Batch} from './geometry.ts'
import {canvasMap,latin} from './materials.ts'

// Three strips of rough pine above three small hand-lettered price cards.
// The chart stays on the shared rack. The piles can change independently.
function crateMap(){
  const rng=random(47191)
  return canvasMap(512,256,p=>{
    p.fillStyle='#d09a61'
    p.fillRect(0,0,512,256)
    for(let i=0;i<2700;i++){
      const x=512*rng(),y=144*rng()
      p.fillStyle=i%3?'#571e0018':'#fff7bf45'
      p.fillRect(x,y,4+rng()**4*126,.26+rng()*1.77)
    }
    for(let i=0;i<3;i++){
      const y=i*46+23,x=i*168+4
      for(const u of [15,349])for(const v of [y-11,y+11]){
        p.fillStyle='#3b1f0e'
        p.beginPath();p.arc(u,v,3.4,0,Math.PI*2);p.fill()
        p.fillStyle='#a5967f'
        p.fillRect(u-2,v-2,3,2)
      }
      p.fillStyle=i===1?'#ffdc39':'#fff3cc'
      p.fillRect(x,148,162,104)
      p.strokeStyle='#ce3423';p.lineWidth=4
      p.strokeRect(x+5,153,152,94)
      p.fillStyle='#212320';p.textAlign='center'
      p.font='italic 900 58px '+latin
      p.fillText(['99¢','$1.49','2/$3'][i],x+81,213,136)
      p.font='900 22px '+latin
      p.fillText(i===2?'SPECIAL':'PER LB',x+81,238)
    }
    // Reserve the upper right of the same map for fine flecks on the peel.
    p.fillStyle='#eeeee6';p.fillRect(368,0,144,144)
    for(let i=0;i<780;i++){
      p.fillStyle=i%4?'#fffedaca':'#66351669'
      p.fillRect(368+144*rng(),144*rng(),1.8*rng(),1+2*rng())
    }
  })
}

const tilt=.28,height=.719,depth=.336
function rack(){
  const pieces:T.BufferGeometry[]=[]
  const rng=random(5872)
  function board(x:number,y:number,z:number,w:number,h:number,l:number,shade:number,angled=false){
    const g=new T.BoxGeometry(w,h,l),uv=g.attributes.uv
    const row=Math.floor(3*rng())*46
    for(let i=0;i<uv.count;i++){
      const u=uv.getX(i),v=uv.getY(i)
      const post=h>Math.max(w,l)
      uv.setXY(i,(2+360*(post?v:u))/512,1-(row+3+40*(post?u:v))/256)
    }
    g.translate(x,y,z)
    if(angled)g.rotateX(tilt).translate(0,height,depth)
    g.setAttribute('color',new T.BufferAttribute(new Float32Array(3*uv.count).fill(shade),3))
    pieces.push(g)
  }
  // Stand, inset shadow between the slats, and the rear and front legs
  // cut to support the sloping floor of the three removable crates.
  board(0,.328,.341,1.397,.547,.477,.116)
  for(const k of [-1,1]){
    board(.709*k,.38,.095,.049,.76,.067,.53)
    board(.709*k,.311,.562,.049,.622,.067,.58)
    for(let i=0;i<5;i++)board(.743*k,.11+i*.111,.328,.025,.093,.538,.34+.067*i)
  }
  for(let i=0;i<5;i++)board(0,.111+i*.111,.61,1.476,.093,.027,.39+.083*i)
  for(let i=0;i<3;i++){
    const x=(i-1)*.5
    board(x,-.022,0,.489,.048,.542,.36,true)
    for(const k of [-1,1]){
      board(x+.231*k,.064,0,.026,.132,.493,.82,true)
      for(const y of [.028,.099])board(x,y,.258*k,.49,.06,.024,.89+rng()*.27,true)
    }
    // A short stake holds each price above the highest fruit.
    board(x,.929,.082,.022,.215,.018,.72)
    const sign=new T.PlaneGeometry(.181,.116).rotateZ((rng()-.5)*.154)
      .rotateX(-.39).translate(x,1.022,.107)
    const uv=sign.attributes.uv
    for(let j=0;j<uv.count;j++)uv.setXY(j,(i*168+6+158*uv.getX(j))/512,(6+100*uv.getY(j))/256)
    sign.setAttribute('color',new T.BufferAttribute(new Float32Array(3*uv.count).fill(1),3))
    pieces.push(sign)
  }
  const shape=mergeGeometries(pieces)
  shape.name='Slatted produce rack'
  return shape
}

// A shallow dimple on the crown, warm highlights, and occlusion below
// each piece. Nest a second layer in the hollows of the bottom one.
function pile(){
  const pieces:T.BufferGeometry[]=[],rng=random(18355)
  for(let layer=0;layer<2;layer++)for(let i=0;i<3-layer;i++)for(let j=0;j<4-layer;j++){
    const g=new T.SphereGeometry(1,layer?9:6,3+layer),p=g.attributes.position,uv=g.attributes.uv
    const rgb=new T.BufferAttribute(new Float32Array(3*p.count),3)
    const variation=.72+.57*rng()
    for(let n=0;n<p.count;n++){
      const y=p.getY(n),v=variation*(y>.99?.19:.72+.53*y)
      rgb.setXYZ(n,v,v*(.96+.12*y),v*.89)
      uv.setXY(n,(382+117*uv.getX(n))/512,(122+122*uv.getY(n))/256)
      if(y>.99)p.setY(n,.65)
    }
    g.setAttribute('color',rgb)
    const r=.062+rng()*.006,lean=(rng()-.5)*.99
    const x=(i-1+layer*.5)*.124+(rng()-.5)*.019,y=.056+layer*.082+.005*rng()
    const z=(j-1.5+layer*.5)*.119+(rng()-.5)*.017
    g.rotateY(rng()*Math.PI).scale(r,.059,r).rotateZ(lean).translate(x,y,z)
    pieces.push(g)
    if(layer){
      const stem=new T.PlaneGeometry(.008,.024)
      stem.setIndex([2,3,0])
      stem.attributes.position.setX(0,-.001)
      stem.translate(0,.049,0).rotateZ(lean).translate(x,y,z)
      stem.setAttribute('color',new T.BufferAttribute(new Float32Array(12).fill(.048),3))
      stem.attributes.uv.array.fill(.84)
      pieces.push(stem)
    }
  }
  const shape=mergeGeometries(pieces)
  shape.name='Fruit pyramid'
  return shape
}

let frame:T.BufferGeometry|undefined,fruit:T.BufferGeometry|undefined
const pine='produce-crates',skin='produce-skin'
const colours=[[0xe54021,0xc42b2e],[0xf18719,0xfcc238],[0x83ad33,0xa8c450]]

/** Rear foot of the display, facing local +Z. Two instanced draws per patch. */
export function produceStand(b:Batch,x:number,y:number,z:number,yaw:number,seed:number){
  const kit=b.kit,rng=random(seed)
  if(!kit.has(pine)&&typeof document!=='undefined'){
    const map=kit.keep(crateMap())
    kit.set(pine,new T.MeshStandardMaterial({map,roughness:.86,vertexColors:true}))
    kit.set(skin,new T.MeshStandardMaterial({map,roughness:.47,vertexColors:true}))
  }
  const body=new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z)
  b.add(frame??=rack(),kit.has(pine)?pine:'base',body,tint(kit.has(pine)?0xffffff:0xbd875a,.87+.24*rng()))
  const start=Math.floor(3*rng()),order=rng()<.5?1:2
  const tray=new T.Matrix4().makeRotationX(tilt).setPosition(0,height,depth).premultiply(body)
  for(let i=0;i<3;i++){
    const shade=colours[(start+i*order)%3][rng()<.5?0:1]
    const pose=new T.Matrix4().makeRotationY(rng()<.5?0:Math.PI)
    pose.scale(new T.Vector3(1,.85+.25*rng(),1)).setPosition(.5*(i-1),0,0)
    b.add(fruit??=pile(),kit.has(skin)?skin:'base',pose.premultiply(tray),shade)
  }
}
