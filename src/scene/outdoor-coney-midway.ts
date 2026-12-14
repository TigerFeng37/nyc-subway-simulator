// The smaller rides are silhouettes for the view across Surf Avenue.
// Keep their independently surveyed positions, including the narrow
// strips between the Cyclone, Jones Walk and West 12th Street.
import {CatmullRomCurve3,Vector3} from 'three'
import {random,type Batch} from './geometry.ts'
import {coastData} from './outdoor-coney-data.ts'
import {bulb,ground,tau,tubes,type Lace} from './outdoor-coney-lattice.ts'
import {member} from './outdoor-frame.ts'

const red=0xf0362e,blue=0x2577ba,navy=0x143467,gold=0xffbc36,white=0xfff7dd
const color=[red,blue,gold,0x2e9988,0xe97236,0xb33349]
const signs=[-1,1]
const at=(x:number,h:number,z:number)=>new Vector3(x,h+ground,z)
type Site=keyof typeof coastData.centres
const site=(id:Site)=>coastData.centres[id]
const ring=(x:number,z:number,t:number,r:number,h:number)=>at(x+r*Math.sin(t),h,z+r*Math.cos(t))

function gate(b:Batch,bars:Lace,lit:Lace){
  const portal=(u:number,h:number,v=0)=>at(977.26+u-.096*v,h,17753.81+.096*u+v)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*5.116,h=Math.abs(x)>4?6.334:8.267
    const r=2.354
    const ray=(j:number,r:number,v=0)=>portal(x+Math.cos(tau*j/12)*r,h+Math.sin(tau*j/12)*r,v)
    for(let j=0;j<12;j++){
      member(b,'base',ray(j,.612),ray(j,r),.447,.357,red)
      lit.add(ray(j,.866,-.223),ray(j,2.219,-.223),.109,0xffdf81)
      bars.add(ray(j,2.463),ray(j+1,2.463),.119,gold)
      for(const a of [j,j+.5])lit.add(ray(a,2.463),ray(a+.226,2.463),.117,gold)
      for(const z of [0,1]){
        const u=portal(x,h,z*.246)
        bars.add(u,ray(j,.66,z*.246),.362,navy)
      }
    }
  }
  for(const k of signs)for(const dx of [5.09,10.31]){
    const h=dx<6?11.543:8.887
    member(b,'base',portal(k*dx,-.942),portal(k*dx,h),.916,1.087,red)
    const ball=portal(k*dx,h)
    b.block('base',ball.x,ball.y,ball.z,1.132,1.038,1.12,gold)
    bars.add(portal(k*dx,2.418),portal(k*dx,7.444),.57,gold)
    const roof=portal(k*8.921,3.288,5.584)
    b.block('base',roof.x,roof.y,roof.z,5.773,.48,9.827,navy,-.092)
    for(const t of [1,2])lit.add(portal(k*dx+t*.23,0,-.568),portal(k*dx+t*.23,h,-.568),.078,gold)
  }
  for(const dz of [0,8]){
    for(let j=0;j<16;j++){
      const pt=(i:number)=>portal(5.2*Math.cos(Math.PI*i/16),3.711+1.517*Math.sin(Math.PI*i/16),dz)
      bars.add(pt(j),pt(j+1),.302,blue)
    }
  }
}

function rides(b:Batch,bars:Lace,lit:Lace){
  function tower(id:Site,h:number,paint:number,crown:boolean){
    const [x,z]=site(id)
    b.block('base',x,ground+h*.5,z,1.642,h,1.642,paint)
    for(let j=0;j<8;j++){
      const a=tau*j/8
      const pt=(r:number,y:number)=>ring(x,z,a,r,y)
      lit.add(pt(1.166,.716),pt(1.166,h),.157,j%2?0xff88bd:gold)
      bars.add(pt(1.631,h-5.1),pt(4.222,h-2.94),.297,paint)
      bars.add(pt(4.222,h-2.94),ring(x,z,a+tau/8,4.222,h-2.94),.476,red)
      if(crown){
        lit.add(pt(1.16,h-2.9),pt(3.149,h-.28),.498,gold)
        lit.add(pt(3.149,h-.28),pt(3.327,h+.621),.7,red)
      }else{
        bars.add(pt(4.222,h-2.94),pt(7.633,h-9.872),.216,0x928680)
        const car=pt(7.633,h-9.872)
        b.block('base',car.x,car.y,car.z,1.443,.89,1.287,color[j%6],a)
      }
    }
  }
  tower('8816101417',41.86,0xea7231,true)
  tower('8816101473',30.3,0xf8e3cf,false)
  tower('8816101480',13.772,blue,true)

  // Coney Clipper, Zenobio, and the two uprights at the Sling Shot.
  const [ship,water]=site('8816101477')
  b.block('base',ship,ground+3.102,water,4.824,1.763,17.422,0xc17847)
  for(const k of signs){
    const pivot=at(ship+k*2.413,13.488,water)
    for(const m of signs){
      bars.add(pivot,at(ship+k*3.938,-.51,water+m*5.93),.54,blue)
      lit.add(pivot,at(ship+k*2.413,3.72,water+m*4.722),.189,red)
    }
  }
  const [sx,sz]=site('8816101426')
  for(const s of signs){
    const a=at(sx+s*9.677,-.433,sz),q=at(sx+s*10.544,38.611,sz)
    bars.add(a,q,.569,0x315697)
    for(const k of signs){
      const v=at(sx+s*10.277,4.328,sz+k*3.547)
      bars.add(v,q,.421,blue)
      lit.add(v,q,.191,k>0?red:0x9b7bf2)
      bars.add(q,at(sx,4.112,sz),.11,0x35322c)
    }
    for(let j=0;j<10;j++)bars.add(at(sx+s*(9.68+.08*j),3.81*j,sz-3+.3*j),
      at(sx+s*(9.68+.08*j),3.81*j+1.61,sz+3-.3*j),.126,blue)
  }
  const [zx,zz]=site('8816101425')
  bars.add(at(zx,0,zz),at(zx,18.032,zz),.785,red)
  lit.add(at(zx-6.13,2.966,zz),at(zx+6.13,33.098,zz),.675,0xee5444)
}

function carousel(b:Batch,bars:Lace,lit:Lace,id:Site,r:number,h:number,paint:number){
  const [x,z]=site(id)
  const pt=(i:number,v:number,y:number)=>ring(x,z,tau*i/12,v,y)
  b.block('base',x,ground+h*.474,z,.327*r,h,.326*r,gold)
  for(let j=0;j<12;j++){
    const a=pt(j,r,h*.818),c=pt(j+1,r,h*.818),p=pt(j,r*.79,h*.456)
    member(b,'base',a,c,.335,r*.284,paint)
    member(b,'base',pt(j+.5,.041,h),pt(j+.5,r,h*.819),.381*r,.291,j%2?white:paint)
    bars.add(a,p,.137,white)
    lit.add(a,c,.155,gold)
    b.block('base',p.x,p.y,p.z,.188*r,.932,.242*r,color[j%6],tau*j/12)
  }
}

// Minor coaster footprints are represented by their most visible turns
// and peak heights. The two full track surveys are drawn separately.
function familyCoaster(b:Batch,bars:Lace,id:Site,w:number,l:number,h:number,track:number,frame:number){
  const [x,z]=site(id)
  const layout=[[-.46,.36,.204],[-.46,-.31,1],[-.33,-.467,.851],[.356,-.417,.38],
    [.453,.17,.289],[.31,.44,.698],[-.327,.484,.368],[-.114,-.24,.338],
    [.263,-.351,.586],[.199,.247,.245],[-.271,.405,.205]]
  const curve=new CatmullRomCurve3(layout.map(([a,d,y])=>at(x+a*w,h*y,z+d*l)),true)
  const n=80
  let previous=curve.getPointAt(0)
  for(let i=1;i<=n;i++){
    const point=curve.getPointAt(i/n)
    bars.add(previous,point,.628,track)
    if(i%4===0){
      const foot=point.clone()
      foot.x+=i%8?2:-2
      foot.y=ground-.361
      bars.add(point,foot,.431,frame)
      if(i%8===0)b.block('base',foot.x,ground,foot.z,1.321,.455,1.315,0xaba49b)
    }
    previous=point
  }
}

function booths(b:Batch){
  const r=random(8121)
  const booth=(x:number,z:number,w:number,l:number,yaw:number,front:number)=>{
    const ink=color[Math.floor(r()*color.length)]
    const h=3.246+r()*1.581
    const p=(v:number)=>[x+Math.sin(yaw)*v,z+Math.cos(yaw)*v]
    b.block('base',x,ground+h/2-.518,z,w,h+.964,l,0xb6a68f,yaw)
    b.block('base',x,ground+h,z,w+.229,.341,l+.641,ink,yaw)
    for(const [distance,y,height,shade] of [[.12,1.871,1.692,0x373639],[.365,h-.84,.953,ink],[.441,h-.221,.119,gold]]){
      const [a,c]=p(front*(l/2+distance))
      b.block(shade===gold?bulb:'base',a,ground+y,c,w-.202,height,.318,shade,yaw)
    }
  }
  for(let i=0;i<11;i++)booth(784+i*7.582,17824.5-i*.452,7.291,7.283,.063,-1)
  for(let i=0;i<10;i++)booth(997-i*.954,17801.4+i*10.838,9.386,8.118,1.474,-1)
  for(let i=0;i<6;i++)booth(925.3,17838.3+i*7.134,6.877,10.822,Math.PI/2,-1)
  for(let i=0;i<23;i++){
    const x=775.4+i*10.847
    if(x>863&&x<945||x>1001)continue
    booth(x,17976.347-(x-773)*.143,10.501,15.837,.143,1)
  }
}

export function midway(b:Batch){
  const bars=tubes(b),lit=tubes(b,bulb)
  gate(b,bars,lit)
  rides(b,bars,lit)
  for(const [i,id] of (['355344544','355345360','355345361','355345363','355345364',
    '355345472','230062419','8816101418','8816101455','8816101486','11217196499'] as Site[]).entries()){
    const r=i===6?12.77:i===0?10.884:i<6?4.221:6.881
    carousel(b,bars,lit,id,r,.66*r+1.661,color[i%6])
  }
  familyCoaster(b,bars,'1025732072',32.1,72.3,20.726,0xf1a64b,0x8a253e)
  familyCoaster(b,bars,'631706787',22.52,44.2,14.26,0xce333b,0xc9a343)
  familyCoaster(b,bars,'952530239',23.3,42.4,11.79,0x295b8d,0xaba3a4)
  familyCoaster(b,bars,'952516012',16.17,43.3,10.22,0xe9742d,0xecce52)
  familyCoaster(b,bars,'952516015',14.62,25.7,5.14,blue,red)
  booths(b)
  bars.finish();lit.finish()
}
