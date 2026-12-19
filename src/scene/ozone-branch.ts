// Between Liberty Avenue and Aqueduct, the former LIRR viaduct
// approaches the active pair from the east. Positive x is west, in
// both directions of travel and on both arms of Liberty Junction.
import {weatheredRail} from './rail-oxide.ts'
import type {Course,Frame} from '../course.ts'
import {mix,smoothstep} from '../lines.ts'
import {otherBranch,rockaway,towardsBay,type Rockaway} from '../nyc-rockaway-junction.ts'
import {ozone,abandonedEnds,abandonedRoad,eastBank,oldCenter} from '../nyc-queens-branch.ts'
import {random,tint,type Batch} from './geometry.ts'
import {interval} from './tunnels.ts'
import {across,directions} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {plant} from './understory.ts'
import {tree} from './streetscape.ts'
import {parkedCar} from './parked-car.ts'

const oxide=0x803f27,rust=0x573727,brown=0x473a31,patina=0x817163,concrete=0x9d9688
const {lead,split,bank,end,crossing}=ozone
const north=-166
type Axis=(u:number)=>number

function south(c:Course,q:Rockaway,u:number){
  const k=q.dir,d=q.base+k*(lead+u),f=q.lefferts?otherBranch(c,q,d):c.frame(d)
  const dx=k*f.dx,dz=k*f.dz,x=q.lefferts?-1.93:-1.93*k
  return {x:f.x-dz*x,z:f.z+dx*x,dx,dz,y:f.y,yaw:Math.atan2(-dx,-dz),pitch:0}
}
export function ozoneFrame(c:Course,q:Rockaway,u:number):Frame{
  if(u>=split)return south(c,q,u)
  // Continue on a tangent *under* Liberty while F3/F4 turn away.
  const f=south(c,q,split)
  const y=mix(15.93,f.y,smoothstep(0,split,u))
  return {...f,x:f.x+(u-split)*f.dx,z:f.z+(u-split)*f.dz,y}
}

// Test projected building lots in the local frame of the two railways.
// The city's footprint coordinates otherwise follow the active curve
// right across the old viaduct.
const parcels=new WeakMap<Course,number[][]>()
export function ozoneParcel(c:Course,d:number,x:number,z:number,w:number,l:number,yaw:number){
  const q=rockaway(c)
  if(!q||Math.abs(towardsBay(q,d)-420)>600)return false
  let bays=parcels.get(c)
  if(!bays){
    bays=[]
    for(let u=north;u<end;u+=28){
      const p=ozoneFrame(c,q,u)
      const left=eastBank(u)-(u<110?10.4:1.5)
      const right=u<0?oldCenter(u)+15:u<47?oldCenter(u)+24:6
      bays.push([p.x,p.z,p.dx,p.dz,p.yaw,left,right])
    }
    // Keep the other arm of the fork free where the two streets meet.
    for(let v=184;v<433;v+=28){
      const f=otherBranch(c,q,q.base+q.dir*v)
      const south=!q.lefferts&&v<280?11:4
      bays.push([f.x,f.z,f.dx,f.dz,f.yaw,q.dir>0?-11:-south,q.dir>0?south:11])
    }
    parcels.set(c,bays)
  }
  for(const [px,pz,dx,dz,angle,left,right] of bays){
    const a=x-px,b=z-pz
    if(Math.abs(a)+Math.abs(b)>76+w+l)continue
    const co=Math.abs(Math.cos(angle-yaw)),si=Math.abs(Math.sin(angle-yaw))
    const at=b*dx-a*dz,r=(co*w+si*l)/2
    if(at+r>=left&&at-r<=right&&Math.abs(a*dx+b*dz)<15+(co*l+si*w)/2)return true
  }
  return false
}

function remnants(b:Batch,a:number,z:number){
  for(const [i,stop] of abandonedEnds.entries()){
    const last=Math.min(stop,z)
    if(last<=a)continue
    const axis=(u:number)=>abandonedRoad(u,i)
    for(const s of directions){
      const x=s*.7515
      b.sweep(weatheredRail(b.kit),a,last,[[x-.078,-.159],[x-.023,-.115,.57],[x-.023,-.027],
        [x-.036,-.016],[x-.035,0],[x+.035,0],[x+.036,-.016],[x+.022,-.027,.62],
        [x+.022,-.115],[x+.077,-.159]],0xdab9a0,1,3.47,axis)
    }
    interval(a,last,.657,(u,j)=>{
      const rng=random(113621+j*73+i*3273),x=axis(u)
      const bridge=u> -14.5&&u<8.29||u>111.2+2.4*i&&u<140.6+i*2.31
      if(bridge||rng()>.16)b.box('sleeper',u,x,-.238,2.681,.163,.222,
        tint(brown,.78+rng()*.63),.071+(bridge?0:(rng()-.5)*.148))
      if(!bridge&&b.kit.has('cityWild')&&rng()<(u< -15||u>153?.68:.24)){
        const h=.258+rng()*(u>166?.88:.593)
        plant(b,u,x+rng()*2.68-1.34,-.277,h,Math.floor(rng()*4),rng)
      }
    })
  }
}

function parapet(b:Batch,a:number,z:number,axis:Axis){
  b.sweep('cement',a,z,[[-.136,-.561],[-.136,.136],[.136,.136],[.136,-.561]],concrete,1.8,3,axis)
  b.sweep('column',a,z,[[-.082,.127],[-.065,.184],[.08,.184],[.084,.127]],patina,1.8,3,axis)
  for(const y of [.56,1.112])
    b.sweep('column',a,z,[[-.029,y-.031],[-.029,y+.031],[.029,y+.031],[.029,y-.031]],rust,1,2.2,axis)
  interval(a,z,2.865,(u,i)=>{
    const x=axis(u)
    b.box('column',u,x,.643,.095,1.129,.088,i%4?rust:oxide)
    if(i%5===0)b.box('cement',u,x,.176,.386,.435,.611,concrete)
    if(i%7===0||!b.kit.has('cityWild'))return
    const rng=random(16752+i*829)
    for(let j=0;j<3;j++)plant(b,u+rng()*.68,x+rng()-.5,-.286,.47+rng()*.859,j,rng)
  })
}

function viaduct(b:Batch,a:number,z:number){
  // The space between the reinforced concrete piers is largely enclosed.
  // Recess the brick infill, roller doors and lintels behind the supports.
  const skin=exteriorSkin(b,'concrete')
  const brick=exteriorSkin(b,'brick')
  b.sweep(skin,a,z,[[-12.411,-.978],[-12.411,-.367],[4.43,-.367],[4.43,-.978]],concrete,2.6,4,oldCenter)
  b.sweep(brick,a,z,[[-11.96,-6.91],[-11.96,-.94],[3.98,-.94],[3.98,-6.91]],0x956a54,2.07,5,oldCenter)
  const n=Math.ceil((z-a)/7.65),pitch=(z-a)/n
  for(let i=0;i<=n;i++){
    const u=a+i*pitch
    for(const s of directions){
      const w=s>0?4.046:-12.027
      b.box(skin,u,oldCenter(u)+w,-3.475,.788,5.623,.735,concrete,.071)
      b.box(skin,u,oldCenter(u)+w,-1.267,.823,.829,1.599,concrete,.071)
      if(i===n)continue
      const d=u+pitch/2,x=oldCenter(d)+w
      b.box('grime',d,x,-3.609,.169,3.614,pitch-.99,i%3?0x65706d:0x373330,.071)
      b.box('column',d,x,-1.772,.369,.239,pitch-.948,patina,.071)
      b.box('steel',d,x,-2.367,.183,.081,pitch-.99,rust,.071)
    }
    if(!i||i===n)b.box(skin,u,oldCenter(u)-3.989,-3.284,16.306,5.083,.707,concrete,.071)
  }
}

// Low girders above the skew street spans. Each pair of beams ends on
// its own bearing. No derelict track carries a third rail.
function spans(b:Batch,liberty:boolean){
  for(let i=0;i<5;i++){
    const a=liberty?-14.97+.18*i:110.12+2.36*i
    const z=liberty?7.67+.23*i:139.55+2.27*i
    const axis=(u:number)=>abandonedRoad(u,0)+1.97-i*3.94-(!liberty&&!i?.262:0)
    b.sweep('column',a,z,[[-.189,.593],[.189,.593],[.189,.522],[.055,.522],
      [.055,-.906,.57],[.216,-.906],[.216,-.977],[-.216,-.977],[-.216,-.906],
      [-.058,-.906],[-.058,.522],[-.189,.522],[-.189,.593]],patina,1.1,2,axis)
    for(let j=0;j<=16;j++){
      const u=mix(a+.107,z-.107,j/16)
      b.box('column',u,axis(u),-.181,.31,1.435,.062,j%4?rust:oxide)
    }
    for(const d of [a,z])b.box('cement',d,axis(d),-1.052,.68,.313,.993,concrete)
    if(i<4){
      b.sweep('bed',a,z,[[-2,-.961],[-2,-.368],[2,-.368],[2,-.961]],
        brown,2.76,2.13,u=>abandonedRoad(u,i))
    }
  }
}

function frontage(b:Batch){
  // Service alleys flanking the old viaduct. Leave the two crossing
  // streets open, and stop the west alley as the A draws alongside.
  const west=(u:number)=>oldCenter(u)+4.53,east=(u:number)=>oldCenter(u)-12.56
  const asphalt=b.kit.has('asphalt')?'asphalt':'bed'
  for(const k of directions){
    const edge=k>0?west:east
    for(const [a,z] of [[north,-16.69],[13.42,k===1?40.38:104.6]]){
      b.sweep(asphalt,a,z,[[0,-.03],[k*8.41,-.03]],asphalt==='bed'?0x787472:0xb5b1a9,4,4,edge)
      b.sweep('cement',a,z,[[k*8.39,-.31],[k*8.39,.083],[k*10.354,.083]],0xafaea2,2.97,4,edge)
      if(!b.kit.has('cityGround'))continue
      interval(a+2.72,z-2.72,7.905,(u,j)=>{
        const rng=random(1640+j*236+k),x=edge(u)
        if(rng()>.73)return
        const paint=[0x484a51,0x996d47,0x793634,0x978f85,0xf4f3e3,0x3a5d73][Math.floor(rng()*6)]
        parkedCar(b,u,x+k*7.161,-.024,b.frame(u).yaw-.071+(k===1?0:Math.PI),paint,rng()>.73,rng(),true)
      },k*1.17)
    }
  }
  // Low commercial roof on the inside of the bend.
  const brick=exteriorSkin(b,'brick'),front=(u:number)=>oldCenter(u)+14.88
  b.sweep(brick,16.15,35.81,[[0,-.39],[0,3.676],[8.64,3.676],[8.64,-.39]],0xa8715b,2.14,3,front)
  b.sweep(exteriorSkin(b,'roof'),16.15,35.81,[[-.126,3.709],[8.77,3.709]],0xb3afa1,3,3,front)
  for(const u of [16.15,35.81])b.box(brick,u,front(u)+4.32,1.66,8.714,4.192,.294,0x945b45,-.071)
  for(const x of [0,8.64])b.sweep('cement',16,36,[[x,3.62],[x,4.025],[x+.14,4.025],[x+.14,3.62]],0x9e8b77,2,3,front)
  for(let j=0;j<4;j++){
    const u=18.56+4.91*j
    b.box('grime',u,front(u)-.019,1.436,.167,2.927,4.247,0x4b5357,-.071)
    b.box('steel',u,front(u)-.11,3.091,.43,.343,4.36,0x785945,-.071)
    if(j%2)b.box('base',u,front(u)+3.829,4.174,1.892,.964,2.352,0x95897c,-.071)
  }
}

function boulevard(b:Batch){
  // Rockaway Boulevard crosses the two bridges on a skew.
  const p=b.frame(127),yaw=p.yaw-Math.PI/2-.484
  const dx=-Math.sin(yaw),dz=-Math.cos(yaw)
  b.onRail(t=>({x:p.x+dx*t,z:p.z+dz*t,y:10.797,dx,dz,yaw,pitch:0}),()=>{
    const asphalt=b.kit.has('asphalt')?'asphalt':'bed'
    b.sweep(asphalt,-58,52,[[-10.52,0],[10.52,0]],asphalt==='bed'?0x686662:0xc7c2bd,3.71)
    for(const k of directions){
      b.sweep('cement',-58,52,[[k*10.49,-.343],[k*10.49,.174],[k*12.99,.174],[k*12.99,-.386]],0xbdb9ae,2.381)
      b.box('paint',-3,k*.124,.009,.127,.017,110,0xecbd51)
      b.box('paint',-3,k*6.848,.009,.106,.017,110,0xd4d0c4)
      interval(-56,50,7.22,d=>b.box('paint',d,k*3.516,.009,.119,.017,3.05,0xe2e0d6))
    }
  })
}

function oldViaduct(b:Batch){
  viaduct(b,north,-14.65)
  viaduct(b,8.29,split)
  spans(b,true)
  b.sweep('stone',north,split,[[-12.369,-.612],[-12.369,-.338],[-11.2,-.283],
    [3.016,-.292],[4.389,-.338],[4.389,-.612]],0x756052,2.91,3.17,oldCenter)
  for(const edge of [-12.262,4.257])parapet(b,north,split,u=>oldCenter(u)+edge)
  // Keep the adjoining streets visible between the deep flyover and
  // the lower viaduct, even on the A where the camera turns south.
  b.sweep('bed',north,split,[[-25,-5.71],[15,-5.71]],0x858179,4.5,4,oldCenter)
  const top=b.frame(split).y
  b.grade(u=>10.541-mix(15.93,top,smoothstep(0,split,u)),()=>frontage(b))
  remnants(b,north,split)
}

// West of the dead rails, a steel bridge carries F3/F4 over Rockaway
// Boulevard. At its abutment both pairs share a retained earthwork.
function commonBank(b:Batch,a:number,z:number){
  const shared=a>=bank-.001
  const west=(u:number)=>shared?4.499:oldCenter(u)+4.38
  const steps=Math.ceil((z-a)/2.55)
  b.ribbon('stone',0x807064,steps,(t,k)=>{
    const u=mix(a,z,t),x=k?west(u):eastBank(u)
    return [b.coord(u,x,-.304),x/2.74,u/2.74]
  })
  if(shared){
    const wall=exteriorSkin(b,'concrete')
    for(const s of directions){
      const edge=s<0?eastBank:west
      b.sweep(wall,a,z,[[s*.121,-6.94],[s*.121,-.355],[0,-.279],[-.476*s,-.288]],
        concrete,2.6,2.4,edge)
      b.sweep('cement',a,z,[[-.101,-.626],[-.101,-.146],[.101,-.146],[.101,-.626]],patina,1,2.56,edge)
      b.sweep(exteriorSkin(b,'wire'),a,z,[[0,-.151],[0,1.468]],0x706757,1.529,2.139,edge)
      interval(a,z,3.048,(u,i)=>{
        const x=edge(u)
        b.pole('column',u,x,.677,.036,1.681,rust)
        if(!b.kit.has('cityWild'))return
        const rng=random(1973+i*141+s*2)
        for(let j=0;j<5;j++)plant(b,u+rng()*.989,x-s*rng()*.876,-.313,.495+rng()*.989,j%4,rng)
      })
      if(b.kit.has('cityTree'))interval(a,z,7.86,(u,i)=>{
        const rng=random(3024+79*i+s)
        if(rng()>(s===1?.48:.84))return
        const p=b.coord(u,edge(u)+s*(2.73+rng()*2.43),-6.29)
        tree(b,p.x,p.y,p.z,7.86+rng()*6.49,rng,'mid',5.473)
      })
    }
    if(b.kit.has('cityWild'))interval(a,Math.min(z,414),1.079,(u,i)=>{
      const rng=random(i*119+1978)
      const center=abandonedRoad(u,3)
      for(let j=0;j<5;j++){
        const x=mix(center+1.365,-3.972,rng())
        plant(b,u+rng()*.896,x,-.315,.41+rng()*.935,j%4,rng)
      }
    })
  }else{
    parapet(b,a,z,eastBank)
    if(a<114)parapet(b,a,Math.min(z,114),west)
  }
  remnants(b,a,z)
}

function overpass(b:Batch,q:Rockaway){
  const k=q.dir,m=0x38514b,c=b.course
  const axis=(v:number)=>{
    const d=q.base+k*v,f=q.lefferts?c.frame(d):otherBranch(c,q,d)
    const dx=k*f.dx,dz=k*f.dz,x=q.lefferts?-3.86*k:-3.86
    return {...f,dx,dz,x:f.x-dz*x,z:f.z+dx*x,yaw:Math.atan2(-dx,-dz)}
  }
  b.onRail(axis,()=>{
    for(const s of directions){
      const v=crossing+s*14.328
      across(b,v,-6.68,6.68,-1.294,.591,.771,m)
      for(const k of directions){
        const x=k*5.971
        b.box('column',v,x,-6.274,.497,9.236,.526,m)
        b.box('cement',v,x,-10.169,1.054,1.458,1.169,concrete)
        b.rod('column',b.coord(v,x,-3.473),b.coord(v,x-2.195*k,-1.523),.211,m)
      }
    }
  })
}

export function ozoneSection(b:Batch,q:Rockaway,a:number,z:number){
  const low=towardsBay(q,q.dir>0?a:z),high=towardsBay(q,q.dir>0?z:a)
  const old=(u:number)=>ozoneFrame(b.course,q,u)
  if(low<=crossing&&high>crossing){
    overpass(b,q)
    b.onRail(old,()=>oldViaduct(b))
  }
  if(low<=lead+split&&high>lead+split)b.onRail(old,()=>{
    spans(b,false)
    boulevard(b)
  })
  const from=Math.max(split,low-lead),to=Math.min(end,high-lead)
  if(to>from+.0001)b.onRail(old,()=>commonBank(b,from,to))
}
