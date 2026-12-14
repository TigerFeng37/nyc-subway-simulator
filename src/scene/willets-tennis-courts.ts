import * as T from 'three'
import {random,tint} from './geometry.ts'
import {TennisBatch,band,brick,court,cream,iron,skin,steel,type Point,type XY} from './willets-tennis-shell.ts'

// The long ridge of the indoor center runs diagonally across the east
// end of the court grid. Use the NYC 3D model outline and 3DEP slopes.
function indoorCenter(b:TennisBatch){
  const height=(x:number,z:number)=>19.34+.016*z-.103*Math.abs(x+.976*z-295)
  const west:XY[]=[[285.3,10],[177.3,119.9],[153.4,98.9],[186.6,61.1],[165.6,42.6],[194.2,10]]
  const east:XY[]=[[177.3,119.9],[285.3,10],[320.2,40.8],[239.7,131.1],[223.2,116.6],[201.4,141.5],[181.4,125.1]]
  function mass(ring:XY[],level:(x:number,z:number)=>number,paint:number,skipRidge:boolean){
    const roof=ring.map<Point>(([x,z])=>[x,level(x,z),z])
    const faces=T.ShapeUtils.triangulateShape(ring.map(([x,z])=>new T.Vector2(x,z)),[])
    for(const [i,j,k] of faces)b.panel(roof[i],roof[j],roof[k],undefined,paint)
    for(let i=skipRidge?1:0;i<ring.length;i++){
      const a=roof[i],c=roof[(i+1)%ring.length]
      b.panel([a[0],1,a[2]],[c[0],1,c[2]],c,a,0x8a7361)
      b.spar(a,c,.49,0x8e8b84)
    }
  }
  mass(west,height,0xb9b8b0,true);mass(east,height,0x9c9d98,true)
  mass([[165.6,42.6],[186.6,61.1],[153.4,98.9],[135.2,100.1],[123.8,90.3]],()=>7.97,0x98998a,false)
  b.spar([285.3,19.52,10],[177.3,21.26,119.9],.39,0xd0cdbe)
  for(let i=0;i<15;i++){
    const x=195+i*6.06
    b.panel([x,4.42,9.8],[x+5.81,4.42,9.8],[x+5.81,10.98,9.8],[x,10.98,9.8],0x8197a6,skin.glass)
    b.block('base',x,7.28,9.77,.35,8.29,.46,iron)
  }
  for(const [x,z] of [[202,95],[222,70],[254,36]]){
    const y=height(x,z)
    b.block('base',x,y+.6,z,7.72,1.6,4.11,0x757671,-.71)
    for(let i=-1;i<=1;i++)b.block('base',x+1.91*i,y+1.48,z+1.67*i,2.17,.25,3.17,0xabaea9,-.71)
  }
  b.block('base',287.5,6.93,18.38,34.2,11.48,9.6,0x8c7a68,-.72)
}

function floodlight(b:TennisBatch,x:number,z:number,h:number,yaw:number){
  const dx=Math.cos(yaw),dz=-Math.sin(yaw)
  b.spar([x,3,z],[x,h,z],.295,iron)
  b.block('base',x,h,z,4.41,1.83,.28,steel,yaw)
  for(const i of [-1,0,1])for(const s of [-1,1]){
    const a=x+1.41*dx*i,y=h+s*.41,c=z+1.41*dz*i
    b.block(skin.lamp,a-dz*.19,y,c+dx*.19,1.16,.59,.15,0xa8a9a3,yaw)
  }
}

// Grandstand's asymmetric fabric crescent and the smaller, uncovered
// Court 17 sit at opposite ends of the southern promenade.
function arena(b:TennisBatch,x:number,z:number,r:number,grand:boolean){
  const n=grand?24:20,grade=grand?5.16:4.16,rim=grand?16.91:12.52
  const ring=(radius:number)=>Array.from({length:n},(_,i):XY=>{
    const a=2*Math.PI*i/n
    return [x+radius*Math.sin(a),z-radius*Math.cos(a)]
  })
  const outer=ring(r),edge=ring(r-1.31),lower=ring(19.65)
  band(b,outer,1.4,outer,rim,grand?0xc8c2b7:brick)
  band(b,edge,rim,outer,rim,0x938b7a)
  band(b,lower,grade+.1,edge,rim,0xe4e4df,skin.seats)
  b.floor(x,z,40,40,grade,0x44584c)
  court(b,x,z,grade+.1)
  for(let i=0;i<n;i++){
    const [a,c]=outer[i],[u,v]=outer[(i+1)%n]
    b.spar([a,grade,c],[a,rim,c],.35,iron)
    b.spar([a,rim,c],[u,rim,v],.4,cream)
    if(i%5===0)floodlight(b,a,c,grand?25.9:22.8,-i*2*Math.PI/n)
  }
  if(!grand)return
  const segments=27
  const point=(i:number,inset:number):Point=>{
    const t=i/segments,angle=Math.PI*(.55+1.42*t),rise=Math.sin(Math.PI*t)
    const radius=r+1.73-inset*rise*14.9
    return [x+Math.sin(angle)*radius,rim+2.26+rise*(5.51+inset*1.59),z-Math.cos(angle)*radius]
  }
  for(let i=0;i<segments;i++){
    const a=point(i,0),p=point(i+1,0),q=point(i+1,1),d=point(i,1)
    if(i===0)b.panel(a,p,q,undefined,0xebece6,skin.roof)
    else if(i===segments-1)b.panel(a,p,d,undefined,0xebece6,skin.roof)
    else b.panel(a,p,q,d,0xebece6,skin.roof)
    b.panel([a[0],rim,a[2]],[p[0],rim,p[2]],p,a,0xc2c3bf,skin.roof)
    if(i%3===1)b.spar([a[0],rim-2.5,a[2]],d,.329,iron)
  }
}

function outsideCourts(b:TennisBatch){
  const rng=random(7249)
  function bank(x:number,z:number,count:number,pitch:number,grade:number){
    for(let i=0;i<count;i++){
      const a=x+i*pitch
      court(b,a,z,grade+.09)
      for(const s of [-1,1]){
        b.block('base',a,grade+1.66,z+s*18.43,pitch-.31,3.23,.19,tint(0x17365c,.81+.42*rng()))
        b.block('base',a,grade+3.28,z+s*18.43,pitch-.31,.09,.22,0x695e58)
      }
      if(pitch>20){
        const d=a+pitch/2
        b.panel([a+9,grade,z-18],[a+9,grade,z+18],[d,grade+4,z+18],[d,grade+4,z-18],cream,skin.seats)
        b.panel([d,grade+4,z-18],[d,grade+4,z+18],[a+pitch-9,grade,z+18],[a+pitch-9,grade,z-18],cream,skin.seats)
        for(const v of [z-18,z+18]){
          b.panel([a+9,grade,v],[a+pitch-9,grade,v],[d,grade+4,v],undefined,0x535964)
        }
        b.spar([d,grade+4,z-18],[d,grade+4,z+18],.167,iron)
      }
      if(i%2===0)floodlight(b,a-9.8,z-17,grade+20.3,0)
    }
  }
  bank(-163.7,18.2,5,18.63,4.19)
  bank(-153.2,73.8,3,29.21,4.39)
  bank(-74.4,128,1,29.85,4.56)
  bank(72.16,128.9,2,29.17,4.56)
  bank(-85.43,185.6,3,28.73,5.13)
  bank(27.4,185.6,4,28.73,5.13)
  for(const x of [-174.2,-137.5,-100.24])floodlight(b,x,35.8,26.3,Math.PI)
}

export function tennisGrounds(b:TennisBatch){
  // Keep the north apron below the LIRR. A slight rise leads from the
  // indoor hall and Ashe's east entrance to the southern courts.
  const apron=(x:number,z:number,w:number,d:number,y:number,col:number)=>
    b.block('base',x,y*.5,z,w,y,d,col)
  apron(-129,48,95,106,4.14,0x897970)
  apron(-5.21,126.6,285.5,88.42,4.32,0x977f74)
  apron(14.5,185.8,245,46.94,5.08,0x79695e)
  apron(111.3,51.46,61.4,112.97,3.91,0x957e73)
  apron(176.1,-2.51,132,21.34,3.32,0x907869)
  indoorCenter(b)
  outsideCourts(b)
  arena(b,-150,158.9,46.65,true)
  arena(b,159.3,156.4,30.4,false)
  // South plaza fountain pair, East Gate hospitality and training annex.
  for(const x of [-14.21,8.9]){
    apron(x,101.2,21.72,14.61,4.54,0xb8ad9c)
    b.floor(x,101.2,19.52,12.65,4.61,0x5795b8)
  }
  for(const [x,z,w,d,h,yaw] of [[-57.4,92.2,28.1,18.6,14.4,0],[130.74,128,15.5,39.1,20.8,0],
    [67.1,100.5,23.1,24,14.7,-.79]]){
    b.block('base',x,h/2,z,w,h,d,brick,yaw)
    b.block('base',x,h,z,w+.7,.39,d+.7,0xb1b1ac,yaw)
  }
}
