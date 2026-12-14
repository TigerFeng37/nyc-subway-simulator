// The workshop fronts follow the bearings of the mapped building edges.
// Door centres come from intersections of the yard tracks with those
// edges, even where the spacing varies from bay to bay.
import * as T from 'three'
import {canvasMap} from './materials.ts'
import {type Batch,random,tint} from './geometry.ts'
import {axis,type Axis,member} from './outdoor-frame.ts'
import {coneyData,unpack,yardAlignments} from './outdoor-coney-data.ts'

const floor=2.65,ash=0x69645f,zinc=0xb9b4a5,paint=0xc6c1b1,glass=0x546568
const lights='coney-yard-floodlights'

function lettering(b:Batch){
  const key='coney-overhaul'
  if(!b.kit.has(key)){
    const map=canvasMap(2048,96,(p,w,h)=>{
      p.textBaseline='middle';p.textAlign='center'
      p.font='bold 79px Arial, sans-serif'
      const text='N.Y.C.T.      CONEY ISLAND RAPID TRANSIT CAR OVERHAUL SHOP'
      p.fillStyle='#37271e';p.fillText(text,w*.501,h*.55,w*.992)
      p.fillStyle='#faf4e4';p.fillText(text,w*.5,h*.49,w*.992)
    })
    b.kit.set(key,new T.MeshStandardMaterial({map:b.kit.keep(map),alphaTest:.48,roughness:.53}))
  }
  b.ownSign(key)
  return key
}

// Roof and brickwork share a single indexed material for the district.
// Nine-inch brick courses retain the texture scale across each return.
function shells(b:Batch){
  const key='coney-masonry'
  if(!b.kit.has(key)){
    const map=canvasMap(512,512,(p,w,h)=>{
      const r=random(2284)
      p.fillStyle='#a7a198';p.fillRect(0,0,w,h)
      for(let j=0;j<39;j++)for(let i=-1;i<13;i++){
        const x=(i+(j%2)*.5)*w/13,y=j*h/39,v=Math.floor(173+70*r())
        p.fillStyle='rgb('+v+','+(v-4)+','+(v-6)+')'
        p.fillRect(x+.78,y+.7,w/13-1.35,h/39-1.12)
        p.fillStyle='#624e3925';p.fillRect(x+1,y+1,w/13-2,2)
      }
      for(let j=0;j<3755;j++){
        p.fillStyle=r()>.5?'#77635443':'#ffeecc4c'
        p.fillRect(r()*w,r()*h,2+r()*13,.8)
      }
    })
    map.wrapS=map.wrapT=T.RepeatWrapping
    b.kit.set(key,new T.MeshStandardMaterial({map:b.kit.keep(map),roughness:.88}))
  }
  b.ownSign(key)
  const xyz:number[]=[],uv:number[]=[],rgb:number[]=[],idx:number[]=[]
  function vertex(p:T.Vector3,s:number,t:number,color:number){
    xyz.push(p.x,p.y,p.z)
    uv.push(s/3.019,t/3.019)
    const c=new T.Color(color)
    rgb.push(c.r,c.g,c.b)
  }
  function roof(points:[number,number][],y:number){
    const contour=points.map(([x,z])=>new T.Vector2(x,z))
    const triangles=T.ShapeUtils.triangulateShape(contour,[])
    const offset=xyz.length/3
    for(const v of contour)vertex(new T.Vector3(v.x,y,v.y),v.x,v.y,0x979591)
    for(const [a,c,d] of triangles)idx.push(offset+a,offset+d,offset+c)
  }
  function wall(q:Axis,h:number,c:number){
    const i=xyz.length/3
    vertex(q.at(0,0,-.8),0,-.8,c)
    vertex(q.at(0,0,h),0,h,c)
    vertex(q.at(q.run,0,h),q.run,h,c)
    vertex(q.at(q.run,0,-.8),q.run,-.8,c)
    idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  function finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
    b.ownMesh(g,b.kit.material(key,true))
  }
  return {roof,wall,finish}
}

export function trackDoors(a:Axis){
  const offsets:number[]=[]
  for(const {line:q} of yardAlignments){
    for(const [x,z] of [q.points[0],q.points.at(-1)!]){
      const dx=x-a.origin.x,dz=z-a.origin.z,d=dx*a.u.x+dz*a.u.z
      if(Math.abs(dx*a.v.x+dz*a.v.z)<.39&&d>1.91&&d<a.run-1.91&&offsets.every(t=>Math.abs(t-d)>3.5))
        offsets.push(d)
    }
  }
  return offsets.sort((a,z)=>a-z)
}

function doors(a:Axis,positions:number[]){
  for(const [i,d] of positions.entries()){
    const open=i%5===1
    a.box('base',d,.049,2.718,.12,5.38,4.136,0x282625)
    a.box('base',d,.13,5.488,.293,.31,4.627,ash)
    a.box('base',d,.227,5.598,.224,.13,4.531,zinc)
    if(!open){
      a.box('base',d,.164,2.72,.135,5.199,3.855,i%3===1?0x848b88:0xb6b4ac)
      for(let y=.418;y<5.258;y+=.419)a.box('base',d,.233,y,.04,.043,3.833,0x585755)
      a.box('base',d,.235,2.701,.081,.305,3.646,glass)
    }else{
      a.box('base',d,.162,4.827,.128,1.02,3.94,0x5a5854)
      a.box('base',d,.169,2.22,.102,4.209,3.616,0x101516)
      a.box('base',d,.254,.319,.419,.34,3.942,0x665f55)
    }
    for(const k of [-1,1]){
      a.box('base',d+k*1.99,.261,1.336,.249,2.653,.177,0xe5b52f)
      a.box('base',d+k*1.99,.267,.153,.286,.325,.214,0x513e27)
    }
    a.box('base',d,.266,6.24,.445,.199,.724,ash)
    a.box(lights,d,.389,6.164,.239,.071,.65,0xf4dfb6)
  }
}

function roofMonitor(a:Axis,h:number,x:number,depth:number,span:number){
  // Long parallel roof lights over the high bays.
  const d=depth*.5
  a.box('base',x,-d,h+.566,depth,1.136,span,ash)
  a.box('base',x,-d,h+1.201,depth+.4,.16,span+.421,zinc)
  for(const s of [-1,1]){
    a.box('base',x+s*span*.499,-d,h+.672,depth-.532,.674,.121,glass)
    for(let j=7;j<depth;j+=7)a.box('base',x+s*span*.5,-j,h+.69,.133,.797,.185,paint)
  }
}

function facade(a:Axis,id:number,h:number,j:number){
  const {box,run}=a
  const overhaul=id===248834942,side=id===248835076,wash=id===248835284
  const front=overhaul&&j===22||side&&j===6
  const main=overhaul||side||id===248835194
  box('base',run/2,0,h+.089,.311,.2,run+.12,ash)
  box('base',run/2,.016,.309,.224,1.11,run+.151,0x83796e)
  if((wash||main)&&run>4.5){
    const opening=wash&&run<12?[run/2]:trackDoors(a)
    doors(a,opening)
    if(wash&&run>20){
      box('base',run/2,.061,h*.513,.134,h-.617,run,0xa3a99f)
      box('base',run/2,.16,h-.839,.096,.874,run,0x495c59)
      for(let i=1;i<run;i+=4.9)box('base',i,.241,h*.486,.268,h-.28,.146,0x766f61)
      return
    }
    if(front){
      if(overhaul)a.sign(lettering(a.b),103.7,.32,h-2.45,85.39,2.851,1,true)
      const n=overhaul?8:3
      for(let i=0;i<n;i++)roofMonitor(a,h,7.22+i*(run-12.5)/(n-1),overhaul?126.6:171.2,6.123)
    }
  }
  if(run<5.3)return
  const count=Math.max(1,Math.round(run/(main?6.034:4.83))),pitch=run/count
  const y=h*(overhaul?.651:.762),height=h*(overhaul?.086:.186)
  for(let i=0;i<count;i++){
    const d=(i+.5)*pitch
    box('base',d,.055,y,.162,height,pitch*.783,glass)
    box('base',d,.107,y-height*.5,.242,.126,pitch*.827,zinc)
    box('base',d,.145,y,.038,height,.064,ash)
    if(!front&&i%2===0)box('base',i*pitch,.072,h/2,.225,h,.29,main?0x9b6952:ash)
  }
  if(run>10&&(!front||main))box('base',run/2,.066,h-.403,.22,.217,run,0x938778)
}

function tower(b:Batch,x:number,z:number,h:number){
  const a=axis(b,new T.Vector3(x,2.64,z),new T.Vector3(x+.986,2.64,z-.148))
  const bottom=(i:number,k:number,y:number)=>a.at(i*(.786-.271*y/h),k*(.786-.271*y/h),y)
  b.block('base',x,2.769,z,2.3,.719,2.3,0x979288)
  const steel=0x65716e
  for(const i of [-1,1])for(const k of [-1,1]){
    member(b,'base',bottom(i,k,0),bottom(i,k,h),.143,.147,steel)
    const n=Math.ceil(h/3.43)
    for(let j=0;j<n;j++){
      const d=h*j/n,e=h*(j+1)/n
      member(b,'base',bottom(i,k,d),i===k?bottom(-i,k,d):bottom(i,-k,d),.114,.1,steel)
      const p=(j%2?1:-1)*i
      if(i===k)member(b,'base',bottom(p,k,d),bottom(-p,k,e),.092,.074,steel)
      else member(b,'base',bottom(i,p,d),bottom(i,-p,e),.092,.074,steel)
    }
  }
  a.box('base',0,0,h,3.152,.273,3.41,steel)
  for(const k of [-1,1]){
    a.box('base',0,1.447*k,h+.937,.103,.098,3.41,steel)
    a.box('base',1.621*k,0,h+.937,2.98,.099,.111,steel)
    for(const r of [-1,1])a.box('base',r*1.616,1.455*k,h+.46,.085,.911,.105,steel)
    for(let i=-1;i<=1;i++){
      a.box('base',i*.989,k*1.325,h+.689,.412,.58,.826,ash)
      a.box(lights,i*.989,k*1.54,h+.655,.056,.444,.684,0xffe6b7)
    }
  }
}

function stacks(b:Batch){
  for(const [x,z,h,r] of [[1262.5,16225,36.5,1.63],[1259.4,16208,24.8,1.47],[1155,16287,23,1.12]]){
    const at=(y:number)=>new T.Vector3(x,y,z)
    b.rod('base',at(2.65),at(h),r,0x805039)
    for(let y=h-1.3;y>10;y-=4.825)b.rod('base',at(y),at(y+.219),r+.073,0x50504b)
    b.rod('base',at(h-.281),at(h+.221),r+.171,zinc)
    b.rod('base',at(h+.231),at(h+.26),r-.156,0x282723)
  }
}

export function yardShops(b:Batch){
  if(!b.kit.has(lights))b.kit.set(lights,new T.MeshBasicMaterial({color:0x77746a}))
  b.ownSign(lights)
  const shell=shells(b),r=random(447)
  for(const [id,h,...row] of coneyData.buildings){
    const p=unpack(row),points=p.map(([x,z])=>new T.Vector3(x,floor,z))
    shell.roof(p,floor+h)
    const brick=tint(id===248834942?0xcb836d:h>6?0x965744:0xb19c84,.92+.137*r()).getHex()
    for(let j=0;j<points.length-1;j++){
      const q=axis(b,points[j],points[j+1])
      shell.wall(q,h,brick)
      facade(q,id,h,j)
    }
  }
  shell.finish()
  stacks(b)
  for(const [x,z,h] of [[1088.9,16607.4,24.2],[1188.3,16515.3,23.8],[1075.6,16503.7,22.4],
    [771.4,16668.1,20.1],[757.8,16565.1,21.5],[783.9,16951.3,19.8],[1025.5,16102.2,23.3]])tower(b,x,z,h)
  const fixture=b.kit.material(lights)
  return (night:number)=>fixture.color.setScalar(.395+night*2.643)
}
