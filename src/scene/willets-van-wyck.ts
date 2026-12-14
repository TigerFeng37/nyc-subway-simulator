import * as T from 'three'
import type {Course} from '../course.ts'
import {streetElevation} from '../nyc-atlas.ts'
import {clamp,smoothstep} from '../lines.ts'
import {Batch,random} from './geometry.ts'
import {canvasMap,type Surfaces} from './materials.ts'
import {trafficPaint} from './nyc-asphalt.ts'
import {RoadFleet} from './vehicle-pool.ts'
import {roadCar,streetSeed} from './road-fleet.ts'

// Sections of NYC roadbed i36f-5ih7 sampled across I-678. Distance north
// from the city datum, then the inner stripe's east coordinate and median
// pavement elevation on each side of the divider (southbound first).
// Elevations are USGS NY_NewYorkCity metres NAVD88. The deck of Roosevelt
// hides about 20 m of road, so use the visible approaches there.
const sections=[
  [1830,12996.27,11.05,12998.33,10.96],[1890,12964.99,12.27,12967.06,12.15],
  [1950,12933.85,13.48,12935.83,13.36],[2010,12902.53,14.67,12904.52,14.55],
  [2055,12879.09,15.48,12881.11,15.43],[2070,12871.27,15.67,12873.33,15.57],
  [2100,12855.81,15.67,12857.77,15.53],[2130,12840.79,15.37,12842.69,15.13],
  [2145,12833.99,15.11,12835.82,14.8],[2160,12827.67,14.65,12829.39,14.45],
  [2175,12821.82,14.16,12823.41,13.96],[2190,12816.3,13.59,12817.85,13.4],
  [2220,12806.29,12.37,12808.05,12.16],[2250,12798.42,11.14,12800.04,10.9],
  [2265,12795.0,10.52,12796.6,10.28],[2280,12791.95,9.89,12793.5,9.69],
  [2310,12786.74,8.61,12788.29,8.52],[2340,12781.92,7.33,12783.55,7.37],
  [2370,12777.28,6.11,12779.15,6.19],[2400,12772.61,4.89,12774.7,4.97],
  [2430,12767.99,3.92,12769.99,3.99],[2445,12765.66,3.58,12767.66,3.68],
  [2460,12763.32,3.38,12765.32,3.39],[2475,12761.04,3.25,12762.99,3.24],
  [2490,12758.71,3.19,12760.67,3.18],[2505,12756.38,3.27,12758.35,3.2],
  [2520,12754.09,3.37,12756.1,3.24],[2550,12749.75,3.6,12751.62,3.34],
  [2580,12746.34,3.84,12748.44,3.4],[2610,12745.07,4.04,12746.83,3.63],
  [2625,12745.03,4.13,12746.9,3.8],[2640,12745.64,4.11,12747.43,3.85],
  [2655,12746.81,4.09,12748.41,3.93],[2670,12747.99,4.16,12749.62,4.02],
  [2685,12749.16,4.19,12751.39,4.18],[2700,12750.49,4.21,12753.27,4.22],
  [2730,12753.28,4.33,12757.12,4.39],[2760,12756.06,4.44,12760.95,4.61],
  [2790,12758.72,4.51,12764.2,4.84],[2820,12760.03,4.54,12765.92,5.16],
  [2835,12759.99,4.55,12766.12,5.29],[2850,12759.47,4.67,12765.7,5.4],
  [2880,12755.35,4.97,12762.97,5.78],[2910,12750.06,5.52,12757.94,6.35],
  [2940,12742.12,6.52,12750.51,7.08],[2970,12730.69,7.59,12740.14,7.98],
  [3000,12718.29,8.97,12728.42,8.81],[3030,12705.7,10.47,12716.37,9.65],
  [3060,12693.12,11.94,12705.63,10.52],[3090,12680.64,13.48,12697.12,11.38],
  [3105,12675.05,14.2,12693.75,11.72]
]
const exit=[
  [2610,12756.3,3.34],[2640,12758.1,3.59],[2685,12764.1,4.13],[2730,12772.7,4.26],
  [2790,12784.8,5.23],[2835,12789.4,5.38],[2880,12793.7,5.28],[2910,12796.4,5.11],
  [2940,12802.8,4.35],[2970,12813.4,3.38],[3000,12828.7,2.54],[3030,12845.8,2.1]
]
const entry=[
  [2850,12745.8,4.34],[2880,12743.8,4.62],[2910,12737.5,5.3],[2940,12728.3,6.31],
  [2970,12716.2,7.56],[3000,12702.4,8.69],[3030,12688.3,9.69],[3060,12669.8,10.18],
  [3090,12644.6,10.14],[3105,12631.4,9.43]
]
const start=sections[0][0],end=sections.at(-1)![0]
const lane=3.68,white=0xe1ded4,wall=0xb4a995,steel=0x555658
const lamps='Van Wyck • lighting'

function evaluate(rows:number[][],d:number,index:number){
  let lo=0,hi=rows.length-1
  while(hi>lo+1){
    const i=(lo+hi)>>1
    if(rows[i][0]<=d)lo=i
    else hi=i
  }
  const p=rows[Math.max(0,lo-1)],a=rows[lo],b=rows[hi],q=rows[Math.min(hi+1,rows.length-1)]
  const len=b[0]-a[0],t=clamp((d-a[0])/len,0,1)
  const m=len*(b[index]-p[index])/(b[0]-p[0]),n=len*(q[index]-a[index])/(q[0]-a[0])
  return a[index]+(b[index]-a[index])*t*t*(3-2*t)+t*(1-t)*((1-t)*m-t*n)
}

export function inVanWyck(x:number,z:number){
  const d=-z
  if(x<12610||x>13026||d<start||d>end)return false
  if(x>evaluate(sections,d,1)-16&&x<evaluate(sections,d,3)+16)return true
  return [entry,exit].some(r=>d>=r[0][0]&&d<=r.at(-1)![0]&&Math.abs(x-evaluate(r,d,1))<6)
}

type Path=(d:number,v:number,h?:number)=>T.Vector3

// Offset the lanes normal to the grade line, accounting for the growing
// east-west width of a horizontal section as the road turns south-east.
function alignment(side:number){
  const i=side<0?1:3,r=side<0?entry:exit
  const split=side<0?2900:2694,last=r.at(-1)![0]
  const main:Path=(d,v,h=0)=>{
    const slope=(evaluate(sections,d+1,i)-evaluate(sections,d-1,i))*.5
    const x=evaluate(sections,d,i)+side*v*Math.hypot(1,slope)
    return new T.Vector3(x,evaluate(sections,d,i+1)+h,-d)
  }
  const branch:Path=(d,v,h=0)=>{
    const p=main(d,v+lane*2.5,h)
    if(d<=r[0][0]-47)return p
    const slope=(evaluate(r,d+2,1)-evaluate(r,d-2,1))*.25
    const x=evaluate(r,d,1)+side*v*Math.hypot(1,slope)
    return p.lerp(new T.Vector3(x,evaluate(r,d,2)+h,-d),smoothstep(r[0][0]-47,r[0][0]+32,d))
  }
  return {main,branch,split,last,side}
}

type Way=ReturnType<typeof alignment>

function deck(b:Batch,road:Way){
  const {main,branch,side,split,last}=road
  const lines=trafficPaint(b.kit),pavement=b.kit.has('asphalt')?'asphalt':'bed'
  // Both sides of the fork follow their own surveyed vertical curves.
  const band=(key:string,color:number,a:number,z:number,left:(d:number)=>T.Vector3,right:(d:number)=>T.Vector3,step=3.6)=>{
    b.ribbon(key,color,Math.max(1,Math.ceil((z-a)/step)),(t,j)=>{
      const d=a+(z-a)*t,k=side>0?j:1-j
      const p=(k?right:left)(d)
      const under=1-.54*(1-smoothstep(10,18,Math.abs(d-2451-.534*(p.x-12765))))
      return [p,p.x*.49,p.z*.49,key==='cement'?1:under]
    })
  }
  function strip(path:Path,a:number,z:number,x:number,w:number,key:string,color:number,height:number,step=3.6){
    band(key,color,a,z,d=>path(d,x-w/2,height),d=>path(d,x+w/2,height),step)
  }
  const yellow=0xf2ac29
  strip(main,start,end,3.25,8.22,pavement,0xe7e3db,0)
  // Tie the lane centre to the ramp elevation as soon as it departs
  // from the main grade, including the taper ahead of the split.
  band(pavement,0xe7e3db,start,split,d=>main(d,lane*2),d=>branch(d,0))
  strip(branch,start,split,1.97,3.94,pavement,0xe7e3db,0)
  strip(main,split,end,8.17,1.62,pavement,0xe7e3db,0)
  strip(branch,split,last,.66,6.56,pavement,0xd8d7d0,0)
  strip(main,start,end,.06,.173,lines,yellow,.023)
  strip(main,split-60,end,2*lane,.175,lines,white,.024)
  strip(branch,start,last,1.87,.161,lines,white,.023)
  strip(branch,split-60,last,-1.84,.156,lines,white,.024)
  // Narrow wheel paths, transverse deck joints and irregular repairs.
  const rng=random(side+1731)
  for(let i=0;i<3;i++)for(const k of [-1,1]){
    const x=(i===2?0:(i+.5)*lane)+k*.79
    strip(i===2?branch:main,start,i===2?last:end,x,.49,pavement,0xc3c0ba,.009)
  }
  for(let d=start+2.1;d<end-3;d+=12.19){
    strip(main,d,d+3.05,lane,.149,lines,white,.025)
    if(d<split-61)strip(main,d,d+3.05,2*lane,.149,lines,white,.025)
    if(rng()<.31){
      const x=1.8+rng()*3.8
      strip(main,d,d+1+rng()*7,x,1.67,pavement,0xaaa9a5,.016)
    }
  }
  for(let d=start+16;d<end;d+=19.53){
    const right=d>split?(v:number)=>main(v,8.69,.027):(v:number)=>branch(v,3.71,.027)
    band('base',0x625d56,d,d+.104,x=>main(x,-.65,.027),right)
  }
  for(let d=split-41;d<split;d+=4.05)
    band(lines,white,d,d+.42,x=>main(x,2*lane,.031),x=>branch(x+1.27,-1.84,.031))
  function parapet(path:Path,a:number,z:number,v:number,k:number){
    const edge=(x:number,y:number)=>(d:number)=>path(d,v+x*k,y)
    const shape=[[-.46,.001],[-.29,.36],[-.24,.87],[.03,.87],[.03,-.41],[0,-.41],[0,-1.03]]
    for(let i=0;i<shape.length-1;i++){
      const [u,y]=shape[i],[w,h]=shape[i+1]
      const color=i===2?0xd1c5ae:i>=4?steel:wall
      if(k>0)band('cement',color,a,z,edge(u,y),edge(w,h),5.1)
      else band('cement',color,a,z,edge(w,h),edge(u,y),5.1)
    }
  }
  parapet(main,start,end,-.86,-1)
  parapet(branch,start,last,3.94,1)
  parapet(main,split,end,8.98,1)
  parapet(branch,split,last,-2.62,-1)
  // Slab soffits with a dark steel lip and a separate branch.
  const low=(p:Path,x:number)=>(d:number)=>p(d,x,-.99)
  band('base',0x464342,start,split,low(branch,3.94),low(main,-.86),6.8)
  band('base',0x464342,split,end,low(main,8.98),low(main,-.86),6.8)
  band('base',0x464342,split,last,low(branch,3.94),low(branch,-2.62),6.8)
}

const glow='Van Wyck • pools',pool=new T.PlaneGeometry(16,28).rotateX(-Math.PI/2)
function fittings(b:Batch,road:Way){
  const {main,branch,split,side,last}=road
  // Inclined pile pairs under a transverse concrete cap, with extra
  // timber fender groups along the creek's open eastern channel.
  function pier(d:number,path:Path,left:number,right:number){
    const top=(x:number)=>path(d,x,-1.41)
    const a=top(left),z=top(right)
    b.rod('base',a,z,.44,0x827c70,1.07)
    for(let i=0;i<3;i++){
      const p=top(left+(right-left)*(.12+i*.38)),lean=Math.min(1.46,p.y*.25)
      for(const k of [-1,1]){
        const foot=new T.Vector3(p.x+k*lean,-1.25,p.z)
        b.rod('base',p,foot,.302,0x837e71,.62)
      }
    }
  }
  for(let d=start+8;d<end-3;d+=19.53){
    // Port Washington tracks and Northern Boulevard cross below.
    if(Math.abs(d-2178)<17||Math.abs(d-3071)<20)continue
    pier(d,main,-.37,d>split?8.38:12.49)
    if(d>split&&d<last-6)pier(d,branch,-2.13,3.49)
  }
  if(side>0)for(let d=2418;d<2590;d+=8.84){
    const p=branch(d,9.04,0)
    for(let j=0;j<3;j++){
      const x=p.x+.38*Math.sin(j*2.094),z=p.z+.38*Math.cos(j*2.094)
      b.rod('base',new T.Vector3(x,-1.02,z),new T.Vector3(x,2.92-j*.17,z),.199,0x413529)
    }
    for(const h of [.61,1.93])b.block('base',p.x,h,p.z,1.18,.087,1.18,0x433d35)
  }
  const pose=new T.Object3D()
  for(let d=side>0?1887:1893;d<end-8;d+=37.49){
    if(Math.abs(d-2452)<35||Math.abs(d-2686)<6||Math.abs(d-2074)<8)continue
    const at=d<split?branch:main,v=d<split?3.84:8.82
    const foot=at(d,v,.74),top=at(d,v,8.52),end=at(d,v-3.26,10.14)
    b.rod('base',foot,top,.086,0x83817a)
    b.rod('base',top,end,.067,0xb3afa6)
    b.block('base',end.x, end.y,end.z,1.26,.18,.394,0x6c7171)
    b.block(lamps,end.x,end.y-.102,end.z,1.13,.081,.33)
    const p=at(d,v-6.42,.058),q=at(d+1,v-6.42,.058)
    pose.position.copy(p)
    pose.rotation.set(Math.atan2(q.y-p.y,1),Math.atan(p.x-q.x),0,'YXZ')
    pose.updateMatrix()
    b.add(pool,glow,pose.matrix,0xffe7c9)
  }
}

// Each board is printed once. The lettering is legible from the overpass
// and the reverse has exposed stiffeners for the opposing carriageway.
function board(b:Batch,p:T.Vector3,yaw:number,w:number,h:number,rows:string[],warning=false){
  const key='Van Wyck • '+rows.join(' ')
  if(!b.kit.has(key)){
    const map=b.kit.keep(canvasMap(512,256,g=>{
      const color=warning?'#211615':'#e9ebdb'
      g.fillStyle=warning?'#f16212':'#105f4f';g.fillRect(0,0,512,256)
      g.strokeStyle=color;g.lineWidth=5;g.strokeRect(8,8,496,240)
      g.fillStyle=color;g.textAlign='center';g.textBaseline='middle'
      rows.forEach((s,i)=>{
        g.font='bold '+(rows.length===2?81:56)+'px Arial'
        g.fillText(s,256,23+210*(i+.5)/rows.length,466)
      })
    }))
    b.kit.set(key,new T.MeshStandardMaterial({map,roughness:.74,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.13}))
  }
  b.ownSign(key)
  const nx=Math.sin(yaw),nz=Math.cos(yaw)
  const mesh=b.ownMesh(new T.PlaneGeometry(w,h),b.kit.material(key))
  mesh.position.set(p.x+.063*nx,p.y,p.z+.063*nz);mesh.rotation.y=yaw
  b.block('base',p.x,p.y,p.z,w,h,.103,0x696e68,yaw)
  for(const k of [-.38,0,.38])b.block('base',p.x-.121*nx,p.y+k*h,p.z-.121*nz,w,.115,.138,0x909691,yaw)
}

function signs(b:Batch,road:Way){
  const {main,branch,side}=road
  const d=side>0?2686:2074
  const a=main(d,-.56,7.55),z=branch(d,3.43,7.55),height=Math.max(a.y,z.y)
  a.y=z.y=height
  for(const p of [a,z]){
    const foot=p.clone();foot.y-=7.46
    b.rod('base',p,foot,.171,0x878b87)
  }
  const along=(f:number,h:number)=>new T.Vector3().lerpVectors(a,z,f).add(new T.Vector3(0,h,0))
  for(const y of [-.69,.69])b.rod('base',along(0,y),along(1,y),.104,0xb5b5a9)
  for(let j=0;j<14;j++)b.rod('base',along(j/14,j%2?.69:-.69),along((j+1)/14,j%2?-.69:.69),.055,0xadb1aa)
  if(side>0){
    board(b,along(.245,.07).add(new T.Vector3(0,0,.23)),0,6.91,2.88,['I-678   NORTH','Whitestone Br','↑            ↑'])
    board(b,along(.751,.82).add(new T.Vector3(0,0,.23)),0,7.23,3.59,['EXIT  13','Northern Blvd','Astoria Blvd     ↗'])
  }else{
    board(b,along(.62,.35).add(new T.Vector3(0,0,-.23)),Math.PI,8.52,3.47,['EXIT  12A','College Point Blvd','I-495   East     ↗'])
  }
  for(const path of [main,branch]){
    const d=2452+side*56,v=path===main?-.51:3.81
    const foot=path(d,v,.76),top=path(d,v,2.34)
    b.rod('base',foot,top,.039,steel)
    board(b,top,side>0?0:Math.PI,.69,.804,['ROAD','WORK','AHEAD'],true)
  }
}

// Sample arc length before assigning traffic. A constant change in northing
// would speed the vehicles up on the long bend over the Port Washington line.
function stream(road:Way,i:number,near:RoadFleet,distant:RoadFleet){
  const {side,branch,main,last}=road
  const max=i===2?last:end
  const points:T.Vector3[]=[],distances:number[]=[]
  let length=0
  for(let d=start;d<=max;d+=3){
    const p=i===2?branch(d,0,.031):main(d,lane*(i+.5),.031)
    if(points.length)length+=p.distanceTo(points.at(-1)!)
    points.push(p);distances.push(length)
  }
  const seed=613985+101345*side+615*i,rng=random(seed)
  const speed=(side>0?22.67:17.08)-i*2.19
  const count=Math.floor(length/(side>0?39+i*4:31+i*3))
  const cars=Array.from({length:count},(_,j)=>{
    const {kind,paint}=roadCar(streetSeed(seed,j),'highway')
    const body=i&&rng()<.079?'truck':kind==='taxi'||kind==='suv'||kind==='van'?kind:'sedan'
    return {start:(j+rng()*.56)*length/count,body,paint} as const
  })
  const pose=new T.Object3D(),delta=new T.Vector3()
  return (seconds:number)=>{
    const travel=speed*seconds
    for(const car of cars){
      const s=((car.start+side*travel)%length+length)%length
      let a=0,z=distances.length-1
      while(z>a+1){
        const m=(a+z)>>1
        if(distances[m]>s)z=m
        else a=m
      }
      pose.position.lerpVectors(points[a],points[z],(s-distances[a])/(distances[z]-distances[a]))
      delta.subVectors(points[z],points[a]).multiplyScalar(side)
      pose.rotation.set(Math.atan2(delta.y,Math.hypot(delta.x,delta.z)),Math.atan2(-delta.x,-delta.z),0,'YXZ')
      pose.updateMatrix()
      const fleet=Math.abs(pose.position.z+2451)<42?near:distant
      fleet.get(car.body).add(pose.matrix,car.paint,travel)
    }
  }
}

export function vanWyck(c:Course,kit:Surfaces){
  const group=new T.Group(),b=new Batch(c,kit,'I-678 • Flushing Creek')
  group.name='Van Wyck Expressway'
  if(!kit.has(lamps))kit.set(lamps,new T.MeshBasicMaterial({color:0xfff0cd}))
  if(!kit.has(glow))kit.set(glow,new T.MeshBasicMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    map:kit.keep(canvasMap(64,64,g=>{
      const light=g.createRadialGradient(32,32,0,32,32,32)
      light.addColorStop(0,'#ffffff');light.addColorStop(.4,'#ffffff6d');light.addColorStop(1,'#ffffff00')
      g.fillStyle=light;g.fillRect(0,0,64,64)
    }))}))
  b.ownSign(lamps);b.ownSign(glow)
  const near=new RoadFleet(b.group,kit,36),far=new RoadFleet(b.group,kit,250,true)
  const streams=[-1,1].flatMap(k=>{
    const road=alignment(k)
    deck(b,road);fittings(b,road);signs(b,road)
    return [0,1,2].map(i=>stream(road,i,near,far))
  })
  group.add(b.finish().group)
  b.group.position.y=-streetElevation('702')
  for(const mesh of b.group.children)mesh.castShadow=false
  return {group,update(seconds:number,night:number){
    kit.material(lamps).color.setScalar(.68+night*3.38)
    kit.material(glow).opacity=night*.155
    for(const draw of streams)draw(seconds)
    near.finish();far.finish()
  },dispose(){group.removeFromParent();near.dispose();far.dispose();b.dispose()}}
}
