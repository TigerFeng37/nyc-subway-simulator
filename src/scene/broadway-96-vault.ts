// The main barrel spans Broadway. Smaller barrels over the two entries
// meet its flanks at right angles. The ribs over each stair are glazed.
import {CatmullRomCurve3,InstancedMesh,Matrix4,TubeGeometry,Vector3} from 'three'
import {type Batch,HALF,PI,random,tint} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {iron,middle,plaza,steel} from './broadway-96-plan.ts'

const bronze=0xa39073,frame=0x857e71,alloy=0xd4c8af,glass=0x8ea9be
const radius=12.06,crown=6.881,rim=9.924
const throat=4.471,skin=7.326
const vault=(u:number)=>crown-radius+Math.sqrt(radius**2-u*u)
export const portal=(x:number)=>4.704-6.818+Math.sqrt(6.818**2-x*x)
const join=(x:number)=>Math.sqrt(radius**2-(portal(x)+radius-crown)**2)

function gable(b:Batch,k:number){
  const x=skin*k
  // Stone sill and the curtain wall, cut to the circular head.
  b.box('base',middle,x,.538,.199,1.097,rim*2,0x89847e)
  b.box('steel',middle,x,1.119,.234,.068,2*rim,frame)
  b.ribbon('glass',glass,44,(t,s)=>{
    const u=(t*2-1)*rim,y=s?vault(u)-.129:1.128
    return [b.coord(middle+u,x,y),u,y]
  })
  for(let i=-10;i<=10;i++){
    const u=i*rim/10,h=vault(u)-1.123
    b.box('steel',middle+u,x,h/2+1.123,.122,h,.061,frame)
  }
  for(let i=0;i<8;i++){
    const y=1.165+.693*i
    const reach=Math.min(rim,Math.sqrt(radius**2-(y+radius-crown+.071)**2))
    b.box('steel',middle,x,y,.128,.057,reach*2,frame)
  }
  // The glazing springs from a slanted masonry cheek beyond each gate.
  for(const side of [-1,1]){
    const d=middle+side*9.802
    b.box('base',d,k*5.894,.796,2.918,1.602,.323,0xaca9a5)
    const a=b.coord(d,k*4.454,1.443),z=b.coord(d,k*7.31,1.443)
    b.rod('steel',a,z,.079,alloy,.137)
  }
  // A strip of open sky between paired steel arches, with transverse
  // battens and light channels under the skylights.
  b.ribbon('glass',0xb3c8cf,42,(t,s)=>{
    const u=(2*t-1)*rim
    return [b.coord(middle+u,k*(s?skin:throat),vault(u)),u,3*s]
  })
  for(let j=0;j<=16;j++){
    const theta=(j/8-1)*Math.asin(rim/radius),u=Math.sin(theta)*radius,y=vault(u)
    const d=middle+u,angle=-theta
    b.box('paint',d,k*5.884,y-.107,2.87,.219,.171,alloy,0,angle)
    b.box('lamp',d,k*5.874,y-.236,2.453,.048,.088,0xffeedb,0,angle)
    b.box('chrome',d,k*5.893,y+.033,2.888,.063,.133,steel,0,angle)
  }
  for(const [edge,thickness] of [[throat,.399],[skin,.314]]){
    for(const [width,top,bottom,col] of [[.139,.11,-thickness,alloy],
      [.302,.161,.101,0xa69e91],[.286,-thickness,-thickness-.072,alloy]]){
      for(const s of [-1,1])b.ribbon('paint',col,48,(t,h)=>{
        const u=(t*2-1)*rim
        return [b.coord(middle+u,k*edge+s*width/2,vault(u)+(h?top:bottom)),u,h]
      })
      for(const h of [top,bottom])b.ribbon('steel',col,48,(t,s)=>{
        const u=(t*2-1)*rim
        return [b.coord(middle+u,k*edge+(s-.5)*width,vault(u)+h),u,s]
      })
    }
  }
  // The louvered light shelf curves with the inside of the vault.
  for(let j=0;j<8;j++)b.ribbon('steel',frame,38,(t,s)=>{
    const u=(t*2-1)*8.72
    return [b.coord(middle+u,k*(throat-.069-.329*s),vault(u)-.121-j*.051),u,s]
  })
}

function shell(b:Batch){
  const daylight=0x8b9396,lining=0xc0b4a6
  // Follow the actual intersection of the two cylinders along every
  // panel. This keeps sunlight from entering at a rectangular seam.
  for(let j=0;j<14;j++){
    const a=j/7-1,z=a+1/7
    for(const [h,col,key] of [[.078,daylight,'steel'],[-.083,lining,'paint']] as const)
      b.ribbon(key,tint(col,1-.038*(j%2)),26,(t,s)=>{
        const x=(2*t-1)*throat,u=join(x)*(s?z:a)
        return [b.coord(middle+u,x,vault(u)+h),t*8,u]
      })
  }
  for(let j=-6;j<=6;j++){
    const u=j*join(0)/7
    b.box('paint',middle+u,0,vault(u)-.083,throat*2,.153,.047,0x786656)
  }
  for(const k of [-1,1]){
    for(const [h,col,key] of [[.074,0x909ca9,'steel'],[-.107,bronze,'paint']] as const)
      b.ribbon(key,col,38,(t,s)=>{
        const x=(2*t-1)*throat
        return [b.coord(middle+k*(s?13.212:join(x)),x,portal(x)+h),x,7*s]
      })
    b.ribbon('glass',0xc4d6e2,32,(t,s)=>{
      const x=(2*t-1)*throat
      return [b.coord(middle+k*(s?15.23:13.201),x,portal(x)),x,2*s]
    })
    // Sealed line of intersection and the rolled leading edge of
    // each transparent canopy. The recessed lamps face the approach.
    for(const d of [0,10.984,13.212,15.216]){
      for(const [offset,w] of [[-.203,.089],[.141,.117]])b.ribbon('steel',alloy,32,(t,s)=>{
        const x=(2*t-1)*throat,start=d||join(x)
        return [b.coord(middle+k*(start+(s-.5)*w*2.4),x,portal(x)+offset),x,s]
      })
      for(const sign of [-1,1])b.ribbon('paint',alloy,38,(t,s)=>{
        const x=(2*t-1)*throat,start=d||join(x)
        return [b.coord(middle+k*(start+sign*.125),x,portal(x)+(s?.144:-.212)),x,s]
      })
    }
    for(let j=-5;j<=5;j++){
      const x=j*.837
      b.pole('steel',middle+k*15.144,x,portal(x)-.234,.114,.076,frame)
      b.pole('lamp',middle+k*15.144,x,portal(x)-.284,.087,.033,0xffefcc)
      if(j%2===0)continue
      b.box('paint',middle+k*14.182,x,portal(x)-.014,.079,.141,2.008,alloy)
      b.pole('light',middle+k*10.076,x,portal(x)-.14,.092,.036,0xfff5de)
    }
  }
}

// Original bent-wire flower silhouette. The seven polished rows share
// one geometry across both directions. Each outline is a continuous loop.
const bloom=(()=>{
  const points:Vector3[]=[]
  for(let i=0;i<7;i++){
    for(const [phase,r] of [[0,.198],[.233,.448],[.48,.5],[.71,.481]]){
      const a=(i+phase)*2*PI/7
      points.push(new Vector3(r*Math.cos(a),r*Math.sin(a),.027*Math.sin(a*3)))
    }
  }
  return new TubeGeometry(new CatmullRomCurve3(points,true),63,.017,4,true)
})()
const movement=new WeakMap<Batch,{mesh:InstancedMesh,base:Matrix4[],last:number}>()
const pitch=new Matrix4(),piece=new Matrix4()
export function shimmer(b:Batch,elapsed:number){
  let q=movement.get(b)
  if(!q){
    const mesh=b.group.children.find(m=>m instanceof InstancedMesh&&m.geometry===bloom)
    if(!(mesh instanceof InstancedMesh))return
    const base=Array.from({length:mesh.count},(_,i)=>{
      const a=new Matrix4()
      mesh.getMatrixAt(i,a)
      return a
    })
    movement.set(b,q={mesh,base,last:-1})
  }
  if(elapsed-q.last<.059)return
  q.last=elapsed
  for(let i=0;i<q.mesh.count;i++){
    const lean=Math.sin(elapsed*1.861+i*2.391)*.042
    piece.multiplyMatrices(q.base[i],pitch.makeRotationX(lean))
    q.mesh.setMatrixAt(i,piece)
  }
  q.mesh.instanceMatrix.needsUpdate=true
}

function flowers(b:Batch){
  const rng=random(9601)
  for(let j=-3;j<=3;j++){
    const d=middle+j*1.693,y=vault(d-middle)
    b.box('paint',d,0,y-.328,8.731,.451,.173,alloy)
    for(const k of [-1,1]){
      const z=d+k*.412,h=vault(z-middle)
      b.box('steel',z,0,h-.224,8.382,.302,.194,bronze)
      b.box('strip',z,0,h-.396,8.212,.061,.125,0xffefd7)
      for(let i=-5;i<=5;i++)b.box('steel',z,i*.741,h-.405,.018,.081,.149,bronze)
    }
    const n=Math.abs(j)===2?25:26
    for(let i=0;i<n;i++){
      const u=(i%13-6+(i<13?-.162:.175))*.618
      const size=.413+.168*rng(),height=(i<13?.337:.847)+rng()*.075
      b.pole('steel',d,u,y-.529-height/2,.009,height,steel)
      b.place(bloom,'steel',d,u,y-.539-height,size,size,size,tint(0xebf4ff,1.07+rng()*.53),
        (rng()-.5)*.364,0,rng()*HALF)
    }
  }
}

export function vaulting(state:Layout,b:Batch){
  run(state,b,plaza,()=>{
    shell(b)
    for(const k of [-1,1])gable(b,k)
    flowers(b)
    for(const k of [-1,1]){
      // End walls on each side of the arched portal.
      for(const side of [-1,1]){
        b.box('base',middle+side*11.674,k*4.385,1.487,.292,2.989,6.392,0xb7b2ac)
        b.box('base',middle+side*11.674,k*4.374,.588,.346,1.178,6.401,0x807d77)
        b.box('base',middle+side*11.674,k*4.31,.11,.288,.22,6.414,iron)
        b.box('steel',middle+side*11.674,k*4.379,3.066,.29,.184,6.427,alloy)
        for(let j=0;j<4;j++)b.box('steel',middle+side*(8.65+j*1.64),k*4.25,1.538,.03,3.055,.018,frame)
      }
    }
  })
}
