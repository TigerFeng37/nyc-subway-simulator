import * as T from 'three'
import type {Course} from '../course.ts'
import {Batch,random} from './geometry.ts'
import {canvasMap,type Surfaces} from './materials.ts'
import {parkedCar} from './parked-car.ts'
import {tree} from './streetscape.ts'

// Simplified west and east visitor lots, NYC Planimetrics 2022 (7cgt-uhhz).
// Coordinates match the Coney district, in metres east and south.
type Point=[number,number]
const west:Point[]=[
  [1080,17759.4],[1077.6,17770],[1086.2,17770.6],[1092,17780.6],[1098.6,17780.8],
  [1098.9,17772.4],[1111,17773.6],[1108.6,17828.8],[1114.7,17834.9],[1122.6,17832.1],
  [1121.6,17845.9],[1112.1,17843.6],[1105.3,17848.2],[1100.7,17914.6],[1090.1,17915.1],
  [1089.1,17948.1],[1081,17949],[1080.7,17938.3],[1076.5,17932.6],[1077.8,17913.4],
  [1056,17911.1],[1056.7,17905.2],[1044,17903.4],[1054.9,17768.2],[1072.1,17769.5],[1073.9,17758.7]
]
const east:Point[]=[
  [1147.6,17780.5],[1248.9,17798.6],[1247.9,17830.6],[1242.9,17830.4],[1242.7,17836.6],
  [1237.4,17836.7],[1235.6,17844.4],[1239.6,17848.9],[1239.8,17874.4],[1222.6,17879.9],
  [1218.5,17868],[1232.6,17862],[1227.6,17842.7],[1215.1,17846.4],[1180.1,17864],
  [1150.6,17885.4],[1136.1,17886.1],[1131,17884.1],[1133.9,17850.5],[1139.3,17852.8],
  [1145.1,17851],[1140.1,17846.1],[1133.9,17849.7],[1135.1,17831.5],[1140.9,17836],
  [1146.8,17832],[1141.2,17832.5],[1143.6,17792.5],[1149.9,17787.9]
]

function inside(points:Point[],x:number,z:number){
  let hit=false
  for(let j=points.length-1,i=0;i<points.length;j=i++){
    const [a,b]=points[j],[u,v]=points[i]
    if((z<b)!==(z<v)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
  }
  return hit
}
export function inAquariumLot(x:number,z:number){
  return x>=1044&&x<1249&&z>=17758&&z<17950&&inside(x<1130?west:east,x,z)
}

// The Surf Avenue gate feeds the lots from a separate two-way drive.
const drive:Point[]=[[1126.7,17765.6],[1142.5,17769],[1139.2,17771.7],[1131,17884.1],
  [1123.5,17882.4],[1119.8,17875.7]]
const westLevel=2.38,eastLevel=1.88
const paint=[0xe5e1d9,0xa5a6a4,0x2f3339,0x687789,0xdbdbd9,0x743733,0xa4aeb6,0x212834,
  0xc5bfb5,0x213545,0xb5392b,0xdee2e1,0x445a53,0x807e78]
const asphalt='aquarium-pavement',lamp='aquarium-lamps',pool='aquarium-light-pool'
const glow=new T.PlaneGeometry(18,15).rotateX(-Math.PI/2)
type Bay={x:number;z:number;yaw:number;dx:number;dz:number;occupied:boolean}

// Approximate the rows in the state orthophoto, preserving the planted
// breaks, service court and diagonal one-way aisles east of the gate.
function rows(){
  const bays:Bay[]=[],rng=random(82025)
  function row(x:number,z:number,n:number,angle:number,skew:number,fill:number,pitch=2.78){
    const dx=pitch*Math.sin(angle),dz=pitch*Math.cos(angle)
    const yaw=angle+Math.PI/2+skew
    for(let i=0;i<n;i++){
      bays.push({x:x+i*dx,z:z+i*dz,dx,dz,yaw,occupied:rng()<fill})
    }
  }
  row(1060,17772.5,5,1.49,0,.38)
  for(const x of [1062,1073.4,1084.3,1095.2]){
    const z=17784+(x-1062)*.08
    row(x,z,11,-.08,0,.52)
    row(x-2.97,z+37,5,-.08,0,.48)
  }
  row(1106.5,17783.8,15,-.073,0,.73)
  row(1102.4,17850,20,-.074,0,.57)
  row(1150.5,17784.7,22,1.393,.56,.83,2.93)
  row(1146.7,17795.5,13,-.074,.39,.73,2.97)
  for(const [x,z,n,skew] of [[1158.8,17796.8,24,-.31],[1173.8,17799.3,20,.49],[1188.9,17801.5,15,-.31]]){
    for(const s of [0,1])row(x+5.22*s,z+s*1.05,n,-.079,skew,.79,3.07)
  }
  row(1205.4,17805,12,-.08,.48,.75,3.06)
  row(1238.6,17807.3,7,-.011,0,.31)
  return bays
}

const planting:Point[]=[[1079.3,17787],[1078.5,17798],[1077.6,17809],[1076.8,17821],
  [1098.7,17793],[1097.8,17804],[1096.9,17816],[1096.1,17828],[1089,17848],[1087.8,17857],
  [1117.7,17779.4],[1116.6,17795.2],[1115.4,17812.6],[1114.4,17826],[1112.5,17852],
  [1111.5,17868],[1066,17845.3],[1096,17767],[1106,17768]]
const lights:Point[]=[[1078.9,17792],[1077.1,17815],[1098.2,17799],[1096.5,17823],
  [1095.8,17863],[1092.8,17903],[1152.7,17832],[1169.1,17814],[1182,17826],[1208,17845]]

// A shared surface map avoids paying a draw or a pair of triangles per
// stripe. Keeping the origin local preserves sub-metre paint widths.
function pavementMap(bays:Bay[]){
  return canvasMap(1024,1024,p=>{
    const r=random(602)
    p.fillStyle='#525256';p.fillRect(0,0,1024,1024)
    for(let i=0;i<9600;i++){
      p.fillStyle=i%2?'#dbcdba10':'#13161912'
      p.fillRect(r()*1024,r()*1024,1+r()*8,.5+r()*4)
    }
    p.scale(1024/216,1024/216);p.translate(-1040,-17750)
    function line(ax:number,az:number,bx:number,bz:number,width:number,color:string){
      p.beginPath();p.moveTo(ax,az);p.lineTo(bx,bz)
      p.strokeStyle=color;p.lineWidth=width;p.stroke()
    }
    for(const {x,z,dx,dz,yaw} of bays){
      const w=2.54*Math.sin(yaw),l=2.54*Math.cos(yaw)
      for(const k of [-.5,.5]){
        const u=x+dx*k,v=z+dz*k
        line(u-w,v-l,u+w,v+l,.114,'#dddacbd6')
      }
    }
    for(const z of [17784,17800,17816,17860]){
      const x=1133.1-.068*(z-17770)
      line(x,z,x-.44,z+6.5,.164,'#d9b05f')
    }
    for(let i=0;i<15;i++){
      line(1121.7+i*.87,17838.4,1121.4+i*.87,17842.4,.44,'#e1e0d8')
      line(1210.1+i*1.24,17797.4+i*.221,1212.6+i*1.24,17801.9+i*.221,.15,'#e1e0d8')
    }
    for(let i=0;i<8;i++){
      const x=1135.1-i*.238,z=17853+i*3.4
      line(x,z,x+4.5,z+1.84,.17,'#86bcde')
      if(i<7)line(x+4.5,z+1.84,x+4.26,z+5.24,.17,'#86bcde')
    }
    for(const [x,z] of planting){
      p.beginPath();p.ellipse(x,z,1.61,3.4,.08,0,2*Math.PI)
      p.fillStyle='#4d523a';p.fill();p.lineWidth=.22;p.strokeStyle='#a3a29c';p.stroke()
    }
  })
}

function surface(b:Batch,points:Point[],height:number){
  const pavement=new T.ShapeGeometry(new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z))))
  pavement.rotateX(-Math.PI/2).translate(0,height,0)
  const {position,uv}=pavement.attributes
  for(let i=0;i<position.count;i++)
    uv.setXY(i,(position.getX(i)-1040)/216,1-(position.getZ(i)-17750)/216)
  b.ownMesh(pavement,b.kit.material(asphalt))
  // Blend the measured lots down into the coarser city ground. Both
  // visitor lots meet the centre drive at the pedestrian crossing.
  const skirt=new T.BufferGeometry(),rim:number[]=[],indices:number[]=[],colors:number[]=[]
  const top=new T.Color(0x97938a),base=new T.Color(0x57564f)
  for(const [i,[x,z]] of points.entries()){
    const n=points.length,[u,v]=points[(i+1)%n],[a,c]=points[(i+n-1)%n]
    const len=Math.hypot(u-x,v-z),prev=Math.hypot(x-a,z-c)
    const dx=(v-z)/len+(z-c)/prev,dz=(x-u)/len+(a-x)/prev
    const j=2*i,k=(j+2)%(2*n)
    rim.push(x,height,z,x+dx*1.85,-.22,z+dz*1.85)
    colors.push(top.r,top.g,top.b,base.r,base.g,base.b)
    indices.push(j,k,j+1,j+1,k,k+1)
    const entry=x>1118&&x<1142&&z>17830&&z<17850
    if(points!==drive&&!entry)b.block('base',(x+u)/2,height-.071,(z+v)/2,.21,.22,len,0xbab4a8,Math.atan2(u-x,v-z))
  }
  skirt.setAttribute('position',new T.Float32BufferAttribute(rim,3))
  skirt.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  skirt.setIndex(indices);skirt.computeVertexNormals()
  b.ownMesh(skirt,b.kit.material('base',true))
}

// The back of the west lot is a working service court. Keep the visitor
// aisle open along the eastern edge, right through to the boardwalk.
function serviceCourt(b:Batch){
  const fences=0x667273
  for(const z of [17851,17875]){
    b.block('base',1072,westLevel+.9,z,37,.088,.11,fences)
    b.block('base',1072,westLevel+1.95,z,37,.086,.11,fences)
    for(let i=0;i<=19;i++)b.block('base',1053.5+37*i/19,westLevel+1,z,.102,2,.102,fences)
  }
  const colors=[0x89887e,0x6d7985,0x9d5d44,0x414e60,0xbbaf9a,0x84776a]
  for(let i=0;i<9;i++){
    const x=1054+i*3.93,z=i<3?17863:17884
    const h=i<3?3.64:2.74,l=i<3?12.6:9.94
    b.block('base',x,westLevel+h*.5,z,3.5,h,l,colors[i%6],-.05)
    b.block('base',x,westLevel+h,z,3.63,.12,l+.2,i%3?0xccc4b5:0x9ea6aa,-.05)
    b.block('base',x+.25,westLevel+h*.48,z-l*.5,2.73,h*.84,.21,0x4f5354,-.05)
    for(let k=0;k<3;k++)b.block('base',x+.25,westLevel+h*(.2+.25*k),z-l*.5-.12,2.73,.052,.045,0xb6b3a9,-.05)
  }
  // Planted islands between the visitor bays and the in/out lanes.
  for(const [x,z,l,yaw] of [[1116,17803,54,-.07],[1111.9,17865,32,-.07],[1101,17767.5,16,1.46]]){
    b.block('base',x,1.21,z,9.5,2.24,l,0x666340,yaw)
    for(const s of [-1,1]){
      b.block('base',x+s*4.72*Math.cos(yaw),2.31,z-s*4.72*Math.sin(yaw),.21,.2,l,0xb6ad9e,yaw)
      b.block('base',x+s*l*.5*Math.sin(yaw),1.22,z+s*l*.5*Math.cos(yaw),9.5,2.31,.19,0x898579,yaw)
    }
  }
}

function fittings(b:Batch){
  const r=random(822)
  serviceCourt(b)
  if(b.kit.has('cityTree'))for(const [x,z] of planting)tree(b,x,westLevel-.15,z,4.7+r()*3.6,r,'mid')
  for(const [x,z] of lights){
    const high=(x<1130?westLevel:eastLevel)+7.1
    b.block('base',x,high-3.55,z,.17,7.1,.17,0x454748)
    b.block('base',x,high,z,2.37,.142,.44,0x44454a)
    for(const k of [-1,1])b.block(lamp,x+k*.8,high-.091,z,.69,.063,.41)
    b.add(glow,pool,new T.Matrix4().makeTranslation(x,high-7.05,z),0xffe1b7)
  }
  // Paired entry lanes, ticket readers, windows, overhanging flat caps.
  for(const x of [1126.8,1131.5]){
    b.block('base',x,2.12,17822,1.65,.48,7.21,0xb8a678,-.068)
    b.block('base',x,3.47,17822,1.36,2.4,2.27,0x457180,-.068)
    b.block('base',x,3.96,17822,1.39,1.06,2.32,0x213441,-.068)
    b.block('base',x,4.72,17822,2.15,.3,3.03,0xc8c9c1,-.068)
    b.block('base',x,2.86,17819.5,.43,1.06,.48,0xd18836)
    b.block('paint',x-1.73,3.25,17819.5,3.16,.14,.14,0xe0dfd9)
    for(let i=0;i<5;i++)b.block('paint',x-.5-i*.61,3.25,17819.5,.22,.152,.152,0xc5402d)
  }
}

export function aquariumLot(c:Course,kit:Surfaces){
  const b=new Batch(c,kit,'New York Aquarium • Surf Avenue')
  const bays=rows(),rng=random(1045)
  if(!kit.has(asphalt))kit.set(asphalt,new T.MeshStandardMaterial({map:kit.keep(pavementMap(bays)),roughness:.96}))
  if(!kit.has(lamp))kit.set(lamp,new T.MeshBasicMaterial())
  if(!kit.has(pool))kit.set(pool,new T.MeshBasicMaterial({transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,map:kit.keep(canvasMap(64,64,p=>{
      const g=p.createRadialGradient(32,32,0,32,32,32)
      g.addColorStop(0,'white');g.addColorStop(.4,'#ffffff88');g.addColorStop(1,'#ffffff00')
      p.fillStyle=g;p.fillRect(0,0,64,64)
    }))}))
  b.ownSign(asphalt);b.ownSign(lamp);b.ownSign(pool)
  surface(b,west,westLevel);surface(b,east,eastLevel);surface(b,drive,2.05)
  // parkedCar normally follows the track. This district is fixed in
  // survey space, so use a straight frame looking north at datum zero.
  b.onRail(d=>({x:0,y:0,z:-d,dx:0,dz:-1,yaw:0,pitch:0}),()=>{
    for(const {x,z,yaw,occupied} of bays){
      if(!occupied)continue
      const turn=yaw+(rng()<.37?Math.PI:0)+.034*(rng()-.5)
      // High detail is useful only in the front rows beside the Cyclone.
      const far=z>=17792||x>1120
      parkedCar(b,-z,x,x<1130?westLevel:eastLevel,turn,paint[Math.floor(rng()*paint.length)],rng()<.41,rng(),far)
    }
  })
  fittings(b)
  b.finish()
  for(const mesh of b.group.children){mesh.castShadow=false;mesh.receiveShadow=false}
  return {group:b.group,update(_seconds:number,night:number){
    kit.material(lamp).color.setScalar(.64+night*4.3)
    kit.material(pool).opacity=night*.09
  },dispose(){b.dispose()}}
}
