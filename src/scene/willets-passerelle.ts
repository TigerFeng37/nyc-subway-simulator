// The crossing from Roosevelt Avenue to Flushing Meadows. The two bends
// and sloping spans follow the surface returns in the city's laser survey.
// All heights include the site datum, including the low Port Washington line.
import * as T from 'three'
import type {Batch} from './geometry.ts'
import {span} from './willets-beams.ts'

type Station=[x:number,z:number,h:number,half:number]
const deck:Station[]=[
  [12180.6,-2170.1,12.597,14.2],[12186,-2152,12.60,14.2],
  [12192.6,-2138,9.21,12.5],[12198,-2125,10.13,11.65],[12200,-2120,10.37,11.7],
  [12220.6,-2079.3,10.38,8.83],[12230.9,-2066,10.28,6.17],
  [12303.9,-1975.7,10.24,6.17],[12319,-1956.6,9.95,6.32],
  [12332,-1940.4,9.64,11.73],[12347.4,-1920.6,9.08,20.88],
  [12362.4,-1888.4,8.37,21.5],[12368.3,-1875.7,8.14,21.58]
]
const lampTop=new T.SphereGeometry(1,7,5)
const silver=0xb2b1ae
function section(i:number,lateral:number,y=0){
  const [x,z,h]=deck[i]
  const a=deck[Math.max(0,i-1)],q=deck[Math.min(deck.length-1,i+1)]
  const yaw=i===0?.376:Math.atan2(q[0]-a[0],q[1]-a[1])
  return new T.Vector3(x+Math.cos(yaw)*lateral,h+y,z-Math.sin(yaw)*lateral)
}

function boardwalk(b:Batch){
  const xyz:number[]=[],uv:number[]=[],rgb:number[]=[],index:number[]=[]
  let chain=0,light=0
  function face(a:T.Vector3,c:T.Vector3,d:T.Vector3,e:T.Vector3,color:number){
    const i=xyz.length/3
    const tint=new T.Color(color)
    const w=a.distanceTo(c)*.32,h=c.distanceTo(d)*.32
    for(const q of [a,c,d,e]){
      xyz.push(q.x,q.y,q.z)
      rgb.push(tint.r,tint.g,tint.b)
    }
    uv.push(0,0,w,0,w,h,0,h)
    index.push(i,i+1,i+2,i,i+2,i+3)
  }
  for(let j=1;j<deck.length;j++){
    const i=j-1,w=deck[i][3],v=deck[j][3]
    const a=section(i,0),c=section(j,0),len=a.distanceTo(c)
    // Starts on top at right. Cross to left, then along the deck to
    // keep the walking surface upward-facing in east/south coordinates.
    face(section(i,w),section(i,-w),section(j,-v),section(j,v),0xb0a18b)
    face(section(i,-w,-.62),section(i,w,-.62),section(j,v,-.62),section(j,-v,-.62),0x564e43)
    const at=(t:number,x:number,y:number)=>section(i,x*w,y).lerp(section(j,x*v,y),t)
    const parts=Math.max(1,Math.round(len/2.66))
    for(const k of [-1,1]){
      if(k===1)face(section(i,w,-.62),section(i,w),section(j,v),section(j,v,-.62),0x8e897a)
      else face(section(i,-w),section(i,-w,-.62),section(j,-v,-.62),section(j,-v),0x736e64)
      for(const h of [.13,.49,.83,1.18])b.rod('paint',at(0,k,h),at(1,k,h),h>1?.053:.035,silver)
      for(let p=0;p<parts;p++){
        const t=p/parts,m=at(t,k,.33)
        b.block('paint',m.x,m.y,m.z,.107,1.78,.107,0x92928e)
      }
      span(b,'base',at(0,k*.86,-.7),at(1,k*.86,-.7),.34,.48,0x6b6358)
    }
    for(let n=0;n<len;n+=.66){
      const q=n/len
      span(b,'base',at(q,-.998,.003),at(q,.998,.003),.025,.014,0x817665)
    }
    if(j>2&&j<10)span(b,'base',at(0,.07,.019),at(1,.07,.019),.131,.016,0xc7a242)
    for(;light<chain+len;light+=20.27){
      const t=(light-chain)/len
      for(const k of [-1,1]){
        const m=at(t,k*.85,0)
        b.rod('paint',m,m.clone().setY(m.y+3.37),.068,0x2c2d2e)
        b.add(lampTop,'Willets light',new T.Matrix4().makeScale(.186,.32,.186).setPosition(m.x,m.y+3.53,m.z),0xffdea6)
        b.block('paint',m.x,m.y+3.8,m.z,.343,.112,.348,0x2f2f2f)
      }
    }
    chain+=len
  }
  const g=new T.BufferGeometry()
  g.setIndex(index)
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals()
  b.ownMesh(g,b.kit.material('bed',true)).name='Passerelle • timber walk'
}

// Bent locations exclude the yard loop, storage tracks and the two through
// roads. The last pair straddle the Port Washington island on the island itself.
export function passerelleBents(){
  const rows:{x:number;z:number;y:number;yaw:number;w:number;bottom:number}[]=[]
  function bent(p:T.Vector3,yaw:number,w:number,bottom=2.59){
    rows.push({x:p.x,z:p.z,y:p.y-.63,yaw,w,bottom})
  }
  for(const j of [1,2,4])bent(section(j,0),.39,8.19)
  for(const d of [0,16,37,57,77,97,117,138])bent(
    new T.Vector3(12220.6+d*.624,10.38-d*.0011,-2079.3+d*.781),.674,4.35)
  bent(new T.Vector3(12324.2,9.76,-1949.92),.435,6.55,4.89)
  bent(section(10,0),.435,14.76)
  bent(section(11,0),.435,17.3)
  return rows
}

function gate(b:Batch,x:number,z:number,y:number,w:number,d:number,yaw:number,count:number){
  const sn=Math.sin(yaw),cs=Math.cos(yaw)
  const p=(u:number,v:number,h:number)=>new T.Vector3(x+cs*u+sn*v,y+h,z+cs*v-sn*u)
  const pitch=w/count
  for(let i=0;i<count;i++){
    const mid=(i+.5)*pitch-w/2
    for(const k of [-1,1]){
      const end=mid+k*pitch/2
      span(b,'paint',p(mid,0,5.08),p(end,0,3.31),d,.22,0xd7d6ce)
      for(const v of [-d/2,d/2]){
        span(b,'base',p(mid,v,4.91),p(end,v,3.14),.25,.31,0xbdbbb1)
        if(k===1&&i<count-1)continue
        b.rod('paint',p(end,v,-.66),p(end,v,3.2),.118,0x364554)
      }
    }
  }
}

function island(b:Batch){
  const yaw=.435,sn=Math.sin(yaw),cs=Math.cos(yaw)
  const p=(u:number,v:number,h:number)=>new T.Vector3(12329+cs*u+sn*v,h,-1952.3-sn*u+cs*v)
  const block=(u:number,v:number,y:number,w:number,h:number,d:number,col:number)=>{
    const q=p(u,v,y)
    b.block('base',q.x,q.y,q.z,w,h,d,col,yaw)
  }
  block(0,0,4.59,219,.66,5.42,0x908a7e)
  for(const k of [-1,1])block(0,k*2.49,4.929,219,.028,.391,0xd8ad49)
  for(let i=-104;i<=104;i+=8){
    block(i,0,3.47,1.75,1.98,3.37,0x676259)
    if(Math.abs(i)<18)continue
    b.rod('paint',p(i,0,4.93),p(i,0,8.87),.082,0x505453)
    block(i,0,8.82,.26,.23,2.2,0x697179)
    for(const k of [-1,1])block(i,k*.9,8.646,.87,.129,.42,0xe0d9bb)
    if(i%16===0){
      block(i+3,0,6.86,3,.59,.127,0x18305b)
      block(i+3,0,6.93,2.52,.117,.134,0xe4e5de)
      for(const s of [-1,1])block(i+3+s*1.41,0,6.06,.092,2.22,.091,0x626869)
    }
  }
  for(const k of [-1,1]){
    span(b,'base',p(4*k,.42,9.39),p(k*12.82,.42,4.91),2.32,.46,0x6a645a)
    for(let i=0;i<27;i++)block(k*(4.2+i*.32),.42,9.52-i*.171,.34,.18,2.31,0x98958e)
  }
}

export function passerelle(b:Batch){
  boardwalk(b)
  island(b)
  for(const {x,z,y,yaw,w,bottom} of passerelleBents()){
    b.block('base',x,y-.24,z,2*w+1.78,.55,.58,0x64615a,yaw)
    for(const k of [-1,1]){
      const a=x+Math.cos(yaw)*w*k,c=z-Math.sin(yaw)*w*k
      b.block('base',a,(y+bottom)/2,c,.651,y-bottom,.614,0x827e74,yaw)
      b.block('base',a,bottom+.37,c,.934,.741,.886,0x777269,yaw)
    }
  }
  // Elevated fare control at the subway end. The outside edge of the
  // station roof stays clear of the south platform and its running rail.
  gate(b,12183.14,-2163.22,12.42,27.37,11.51,.376,3)
  for(let j=-9;j<=9;j++){
    const x=12184.5+1.26*j,z=-2160.89-.498*j
    b.block('paint',x,13.31,z,.424,1.45,1.71,0x888c8b,.376)
    if(j%3===0)b.block('paint',x,15.12,z,3.752,.51,.14,0x1f252c,.376)
  }
  gate(b,12326.5,-1941.61,9.59,14.4,17.54,.435,2)
  gate(b,12365,-1882.47,8.33,42.12,11.29,.435,5)
}
