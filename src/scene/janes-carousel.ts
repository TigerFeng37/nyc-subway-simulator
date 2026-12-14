// Jane's Carousel, Empire Fulton Ferry. The acrylic lantern stays fixed
// while the wooden machine turns inside. Survey convention is +Z south.
import * as T from 'three'
import {Batch,random} from './geometry.ts'

const foot=.3048,tau=2*Math.PI
export const pavilion={x:-201.18,z:3401.94,floor:2.875,side:72*foot,height:27*foot,oculus:25*foot}
const ivory=0xf0ebe0,brass=0xe5af55
const pole=new T.CylinderGeometry(1,1,1,9)
const drum=new T.CylinderGeometry(1,1,1,54)
const sky=new T.CircleGeometry(pavilion.oculus,54).rotateX(-Math.PI/2)
const ball=new T.SphereGeometry(1,8,5)
const bead=new T.OctahedronGeometry()
const canopy=new T.CylinderGeometry(.21,1,1,36)
const curb=new T.TorusGeometry(pavilion.oculus,.076,5,54).rotateX(-Math.PI/2)
const lens='Carousel • acrylic',top='Carousel • skylight'
const bulbs='Carousel • incandescent lamps',gilt='Carousel • gilding',lantern='Carousel • lit interior'

function finishes(b:Batch){
  const specs:[string,T.MeshStandardMaterialParameters][]=[
    [lens,{roughness:.095,metalness:.24,transparent:true,opacity:.225,depthWrite:false,side:T.DoubleSide}],
    [top,{roughness:.19,metalness:.26,transparent:true,opacity:.68,depthWrite:false,side:T.DoubleSide}],
    [bulbs,{roughness:.15,emissive:0xffbe5b,toneMapped:false}],
    [gilt,{roughness:.42,metalness:.35,emissive:0xed8834}],
    [lantern,{roughness:.72,emissive:0xffc77a}]
  ]
  for(const [key,settings] of specs){
    if(!b.kit.has(key))b.kit.set(key,new T.MeshStandardMaterial(settings))
    b.ownSign(key)
  }
  const mat=(k:string)=>b.kit.material(k) as T.MeshStandardMaterial
  return (night:number)=>{
    mat(bulbs).emissiveIntensity=1.86+night*5.7
    mat(gilt).emissiveIntensity=.11+night*.78
    mat(lantern).emissiveIntensity=.074+.62*night
    mat(top).opacity=.68-.38*night
    mat(lens).opacity=.27-.155*night
  }
}

function place(b:Batch,shape:T.BufferGeometry,key:string,x:number,y:number,z:number,w:number,h:number,d:number,col:number){
  b.add(shape,key,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),col)
}

function shelter(b:Batch){
  const {x,z,side,floor,oculus}=pavilion,half=side/2
  const ceiling=floor+20*foot,roof=floor+pavilion.height
  const box=(key:string,u:number,y:number,v:number,w:number,h:number,d:number,color:number)=>
    b.block(key,x+u,y,z+v,w,h,d,color)
  box('base',0,floor-.48,0,side+.45,.962,side+.45,0xaba497)
  box(lantern,0,floor,0,side,.097,side,0xccc4ad)
  const height=ceiling-floor
  for(const k of [-1,1]){
    // Four round columns set 6'6" back. The river and garden panels
    // slide to the sides, leaving the middle of the gallery open.
    for(const s of [-1,1]){
      const u=k*(half-6.5*foot),v=s*(half-6.5*foot)
      place(b,pole,'paint',x+u,floor+height/2,z+v,foot,height,foot,0xebe9df)
      place(b,pole,'steel',x+u,floor+.24,z+v,.371,.45,.371,0x999890)
    }
    box(lens,k*half,floor+height/2,0,.041,height,side,0x80b4c0)
    for(let j=-3;j<=3;j++)box('steel',k*half,floor+height/2,j*side/6,.06,height,.049,0x96a39f)
    for(const s of [-1,1]){
      box(lens,s*7.88,floor+height/2,k*half,6.22,height,.041,0x8bbfc3)
      for(let j=0;j<=3;j++)box('steel',s*(half-2.067*j),floor+height/2,k*half,.076,height,.119,0x9eaaa8)
    }
    for(const y of [floor+.11,ceiling-.097]){
      box('paint',k*half,y,0,.14,.171,side+.124,0x8b9390)
      box('paint',0,y,k*half,side+.122,.175,.14,0x858b8b)
    }
    box('base',k*half,ceiling+.931,0,.153,2.05,side+.227,ivory)
    box('base',0,ceiling+.931,k*half,side+.227,2.05,.155,0xeee9e2)
    box('steel',0,roof,k*half,side+.241,.18,.211,ivory)
    box('steel',k*half,roof,0,.219,.18,side+.239,ivory)
  }
  // Square roof with an actual circular opening. From the train you can
  // see its ring, radial seams, skylight and the edge of the pale fascia.
  const shape=new T.Shape([[-half,-half],[half,-half],[half,half],[-half,half]].map(([a,b])=>new T.Vector2(a,b)))
  const hole=new T.Path()
  hole.absarc(0,0,oculus,0,tau,true)
  shape.holes.push(hole)
  const geom=new T.ExtrudeGeometry(shape,{depth:1.864,bevelEnabled:false,curveSegments:27})
  geom.rotateX(-Math.PI/2).translate(x,ceiling,z)
  const mesh=b.ownMesh(geom,b.kit.material('base',true))
  const shade=new T.Color(0x8a8a88),v=geom.attributes.position
  const color=new Float32Array(v.count*3)
  for(let i=0;i<v.count;i++)shade.toArray(color,i*3)
  geom.setAttribute('color',new T.BufferAttribute(color,3))
  mesh.name='Jean Nouvel pavilion • 50 ft oculus'
  place(b,sky,top,x,roof-.116,z,1,1,1,0x8eb5b1)
  place(b,curb,'steel',x,roof-.105,z,1,1,1,0x485052)
  for(let j=0;j<12;j++)b.block('paint',x,roof-.079,z,.049,.091,2*oculus,0x748784,tau*j/24)
  place(b,drum,'steel',x,roof-.078,z,.53,.14,.53,0x718384)
  for(const k of [-1,1]){
    box('steel',k*8.04,ceiling-.089,0,.1,.1,16.21,0x393a36)
    for(let j=-4;j<=4;j++)box(bulbs,k*8.04,ceiling-.192,j*1.84,.221,.122,.223,0xffdeb2)
  }
}

function machine(b:Batch){
  // Painted deck, inner scenery panels, scalloped rounding boards and
  // the crown seen through the glazing. All coordinates turn about the hub.
  place(b,drum,'base',0,.176,0,7.4,.268,7.4,0x674535)
  place(b,drum,lantern,0,.333,0,7.345,.061,7.345,0xb27c4b)
  place(b,drum,gilt,0,2.144,0,2.592,3.66,2.592,0xb6843c)
  place(b,canopy,lantern,0,5.347,0,7.436,1.416,7.436,0xddceb2)
  place(b,drum,gilt,0,4.73,0,7.524,.288,7.524,brass)
  const a=tau/18
  for(let j=0;j<18;j++){
    const yaw=a*j,sn=Math.sin(yaw),cs=Math.cos(yaw)
    const panel=(r:number,y:number,w:number,h:number,d:number,c:number,key='base')=>
      b.block(key,r*sn,y,r*cs,w,h,d,c,yaw)
    panel(2.589,2.06,.764,2.981,.108,j%2?0x576b67:0x855140,'paint')
    panel(2.683,2.14,.506,1.584,.101,0x8faaaa,'steel')
    panel(7.314,4.26,2.601,.929,.331,j%3?0xd49e46:0xbd8733,gilt)
    panel(7.498,4.304,1.911,.641,.088,0x994030)
    panel(7.551,4.312,1.679,.474,.094,j%2?0x875348:0x497071)
    panel(7.54,3.821,2.632,.162,.123,brass,gilt)
    panel(4.9,3.955,.175,.148,5.19,0xb28d50)
    place(b,ball,gilt,7.4*sn,4.877,7.4*cs,.417,.403,.417,brass)
    for(let k=0;k<11;k++){
      const t=yaw+a*(k-5)/11
      for(const y of [3.788,4.697])place(b,bead,bulbs,7.63*Math.sin(t),y,7.63*Math.cos(t),.073,.071,.073,0xffe8bd)
    }
    for(const r of [3.58,4.917,6.37]){
      const t=yaw+(r<4?.133:r<5?.064:0),x=r*Math.sin(t),z=r*Math.cos(t)
      if(j%9===0&&r<6)continue
      place(b,pole,'steel',x,2.117,z,.045,3.61,.045,0xcead60)
    }
    if(j%9===0){
      panel(4.267,.741,1.79,.717,2.112,0x773324)
      panel(4.267,1.196,1.659,.344,1.89,0xc89546,gilt)
      for(const k of [-1,1])panel(4.267+k*1.033,1.284,1.731,1.219,.107,0xc79547,gilt)
    }
  }
}

function horse(b:Batch,angle:number,r:number,jumper:boolean,color:number,saddle:number){
  const sn=Math.sin(angle),cs=Math.cos(angle)
  const point=(u:number,y:number,v:number)=>new T.Vector3((r+v)*sn+u*cs,y,(r+v)*cs-u*sn)
  const part=(u:number,y:number,v:number,w:number,h:number,d:number,rot:number,c:number)=>{
    const m=new T.Matrix4().makeRotationY(angle).multiply(new T.Matrix4().makeRotationZ(rot))
    b.add(ball,'paint',m.scale(new T.Vector3(w,h,d)).setPosition(point(u,y,v)),c)
  }
  const y=jumper?1.67:1.45
  part(0,y,0,.646,.31,.229,0,color)
  part(.43,y+.343,0,.207,.47,.19,-.332,color)
  part(.696,y+.648,0,.346,.146,.152,-.63,color)
  part(.534,y+.867,0,.052,.164,.09,0,color)
  part(-.071,y+.232,0,.326,.146,.257,0,saddle)
  part(-.585,y-.143,0,.102,.483,.114,-.49,0x573929)
  for(const side of [-1,1])for(const k of [-1,1]){
    const hoof=point(k*.53+side*.132,jumper?.835:.39,side*.176)
    const knee=point(.414*k+(jumper?.315:.08)*side,y-.53,side*.158)
    b.rod('paint',point(k*.365,y,side*.119),knee,.092,color)
    b.rod('paint',knee,hoof,.057,color)
  }
}

export function janesCarousel(b:Batch){
  const light=finishes(b),rng=random(1922)
  shelter(b)
  const turn=new T.Group()
  turn.name='Jane’s Carousel • 48 horses and two chariots'
  turn.position.set(pavilion.x,pavilion.floor,pavilion.z)
  b.group.add(turn)
  const groups=['Platform and 18 standers','Jumpers • 1','Jumpers • 2','Jumpers • 3'].map(name=>new Batch(b.course,b.kit,name))
  machine(groups[0])
  const coats=[0xeee7d7,0x946240,0xaf7847,0xf2e8cb,0x553a29,0xcab899]
  for(let i=0;i<18;i++)for(let k=0;k<3;k++){
    if(k>0&&i%9===0)continue
    // A chariot takes two adjacent inner places at each end of the deck.
    if(k===2&&i%9===1)continue
    const jumper=k>0
    const slot=jumper?1+(i+k)%3:0
    horse(groups[slot],(i/18)*tau+k*.066,[6.37,4.917,3.58][k],jumper,
      coats[Math.floor(rng()*coats.length)],[0x733129,0x225d67,0x414065][i%3])
  }
  for(const group of groups)turn.add(group.finish().group)
  return {
    update(t:number,night:number){
      light(night)
      turn.rotation.y=t*.303
      for(let i=1;i<groups.length;i++)groups[i].group.position.y=.264*Math.sin(t*1.591+tau*i/3)
    },
    dispose(){for(const group of groups)group.dispose()}
  }
}
