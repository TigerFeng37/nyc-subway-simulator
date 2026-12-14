import {BufferGeometry,CatmullRomCurve3,Float32BufferAttribute,ExtrudeGeometry,PlaneGeometry,Shape,ShapeGeometry,Vector3} from 'three'
import {smoothstep} from '../lines.ts'
import {cityHallTiles} from './nyc-terminal-faience.ts'
import {Batch,HALF,PI,type ProfilePoint} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Terminal} from './nyc-terminal-plan.ts'

// The former City Hall platform sits on the outside of the local balloon
// loop. Keep the express bore below the returning arc. This is a scenic
// continuation beyond the passenger stop, independent of driven chainage.
const radius=44.88
const gap=12.29
const bays=12,spring=3.943,crown=2.562
const glazed=(bay:number)=>bay===2||bay===5||bay===9
const south=(x:number,d:number)=>new Vector3(x,0,-d)
type Paths=ReturnType<typeof buildLoop>
let shared:Paths|undefined

function buildLoop(){
  const control=[south(gap,0),south(gap,13),south(13.1,28),south(16.6,47),
    south(28.2,66),south(44.8,79),south(56.1,84.5)]
  for(let j=0;j<=36;j++){
    const a=-1.122+(PI+1.122)*j/36
    control.push(south(46.64+radius*Math.cos(a),128+radius*Math.sin(a)))
  }
  control.push(south(.69,111),south(-4.6,93),south(-9.21,72),south(-11.54,50),
    south(-gap,28),south(-gap,12),south(-gap,0))
  const path=new CatmullRomCurve3(control,false,'centripetal')
  path.arcLengthDivisions=1550
  const length=path.getLength()
  const start=length*.397,finish=start+73.15
  function at(d:number){
    const p=path.getPointAt(d/length),t=path.getTangentAt(d/length)
    return {p,n:new Vector3(-t.z,0,t.x),yaw:Math.atan2(-t.x,-t.z)}
  }
  // This curve doubles back on itself, so a normal longitudinal sweep in
  // course coordinates cannot represent it. Cache strips in station space.
  const sheets:{shape:BufferGeometry;key:string;tint:number}[]=[]
  function sheet(key:string,from:number,to:number,profile:ProfilePoint[],tint:number,scale=1.829,arch=false){
    const vertex:number[]=[],uv:number[]=[],index:number[]=[]
    const n=arch?12:Math.ceil((to-from)/1.016),m=profile.length
    for(let i=0;i<=n;i++){
      const d=from+(to-from)*i/n,{p,n:normal}=at(d)
      let u=0
      for(let j=0;j<m;j++){
        const [x,y]=profile[j]
        if(j)u+=Math.hypot(x-profile[j-1][0],y-profile[j-1][1])
        const dome=arch?.425*Math.sin(PI*i/n)**2*Math.sin(PI*j/(m-1)):0
        vertex.push(p.x+normal.x*x,y+dome,p.z+normal.z*x)
        if(arch||key==='loop-640-brick')uv.push(j/(m-1),i/n)
        else uv.push(u/scale,d/scale)
        const v=i*m+j
        if(i&&j)index.push(v-m-1,v-m,v,v-m-1,v,v-1)
      }
    }
    const shape=new BufferGeometry()
    shape.setAttribute('position',new Float32BufferAttribute(vertex,3))
    shape.setAttribute('uv',new Float32BufferAttribute(uv,2))
    shape.setIndex(index)
    shape.computeVertexNormals()
    shape.computeBoundingSphere()
    sheets.push({shape,key,tint})
  }
  sheet('bed',0,length,[[-2.39,-.328],[-.306,-.33],[-.112,-.427],[.12,-.427],[.293,-.332],[2.39,-.33]],0x574e45)
  for(const sign of [-1,1]){
    const x=.752*sign
    sheet('grime',0,length,[[x-.067,-.15],[x-.014,-.102],[x-.014,-.019],[x+.014,-.019],
      [x+.014,-.102],[x+.067,-.15]],0x794d35)
    sheet('chrome',0,length,[[x-.034,-.029],[x-.031,0],[x+.031,0],[x+.034,-.029]],0xd2cec3)
  }
  sheet('steel',0,length,[[-1.274,-.089],[-1.274,.161],[-1.116,.161],[-1.116,-.046]],0x625847)
  for(const [a,z] of [[0,start],[finish,length]]){
    sheet('liner',a,z,[[-2.39,-.375],[-2.39,3.789],[-1.46,4.365],[1.576,4.365],[2.39,3.787],[2.39,-.371]],0x746656)
    for(const s of [-1,1])for(const y of [.557,.671,.789,1.959,2.067]){
      sheet('rubber',a,z,[[s*2.312,y-.06],[s*2.199,y-.048],[s*2.173,y+.049],[s*2.312,y+.056]],0x302d2a)
    }
  }
  sheet('cement',start,finish,[[1.773,-.367],[1.773,1.097],[6.175,1.097]],0xdac698)
  sheet('paint',start,finish,[[1.775,1.101],[1.907,1.101]],0xc7a56b)
  sheet('liner',start,finish,[[-2.39,-.366],[-2.39,spring]],0x826954)
  const roof:ProfilePoint[]=[]
  for(let i=0;i<=24;i++)roof.push([1.895-4.29*Math.cos(i*PI/24),spring+crown*Math.sin(i*PI/24)])
  const pitch=(finish-start)/bays
  for(let i=0;i<bays;i++){
    const a=start+i*pitch,z=a+pitch
    sheet(glazed(i)?'loop-640-glass':'loop-640-vault',a,z,roof,0xffffff,1,true)
    if(i!==6)sheet('loop-640-brick',a,z,[[6.175,1.097],[6.175,spring]],0xffffff)
  }
  // The small running bore opens into a much taller and wider chamber.
  // Close the spandrel and return at each end, retaining the track opening.
  const arch=new Shape()
  arch.moveTo(-2.395,3.787)
  for(const [x,y] of roof)arch.lineTo(x,y)
  arch.lineTo(6.185,1.036)
  arch.lineTo(2.388,1.036)
  arch.lineTo(2.388,3.787)
  arch.lineTo(1.576,4.365)
  arch.lineTo(-1.46,4.365)
  arch.closePath()
  const portal=new ShapeGeometry(arch)
  const uv=portal.getAttribute('uv')
  for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getY(i)-.999)/5.591,(uv.getX(i)+2.395)/8.58)
  const tablet=new PlaneGeometry(2.728,.584,32)
  const pts=tablet.getAttribute('position')
  for(let j=0;j<pts.count;j++)pts.setY(j,pts.getY(j)-.213*pts.getX(j)**2)
  tablet.computeVertexNormals()
  const stair=new Shape()
  stair.moveTo(-3.45,1.056)
  stair.lineTo(-1.91,1.056)
  for(let j=0;j<=48;j++){
    const x=3.82*(j/48-.5)
    stair.lineTo(x,3.535-.199*x*x)
  }
  stair.lineTo(1.91,1.056)
  stair.lineTo(3.45,1.056)
  stair.lineTo(3.45,4.284)
  stair.lineTo(-3.45,4.284)
  stair.closePath()
  const lintel=new ExtrudeGeometry(stair,{depth:.691,bevelSegments:2,bevelSize:.017,bevelThickness:.019})
  return {sheets,at,length,start,finish,portal,tablet,lintel}
}

export function cityHallLoop(ctx:BayContext,q:Terminal){
  const {b:world,plan:{rails}}=ctx
  const {edge,k}=q
  const mid=(rails[0]+rails[rails.length-1])/2
  const loop=shared??=buildLoop()
  const tiles=cityHallTiles(world)
  // Beyond the platform the course still follows the curving express
  // alignment. Project every local fixture from one fixed tangent so
  // sleepers, ribs, plaques and lamps stay on the same curve as the shell.
  const base=world.frame(edge)
  const axis=world.coord(edge,mid,0)
  const b=new class extends Batch{
    override frame(d:number){
      return {x:axis.x+base.dx*d*k,y:axis.y,z:axis.z+base.dz*d*k,
        dx:base.dx*k,dz:base.dz*k,yaw:base.yaw+(k>0?0:PI),pitch:0}
    }
    override add(...args:Parameters<Batch['add']>){world.add(...args)}
  }(world.course,world.kit)
  const position=(p:Vector3)=>({d:-p.z,x:p.x})
  for(const {shape,key,tint} of loop.sheets)b.place(shape,key,0,0,0,1,1,1,tint)
  for(const d of [loop.start,loop.finish]){
    const {p,yaw}=loop.at(d)
    b.place(loop.portal,tiles.wall,-p.z,p.x,0,1,1,1,0xd1b392,yaw)
  }
  for(let j=0;j<loop.length/.625;j++){
    const d=j*.625,{p,n,yaw}=loop.at(d)
    const at=position(p),angle=yaw
    b.box('sleeper',at.d,at.x,-.224,2.652,.151,.221,0x4d382a,angle)
    if(d>loop.start&&d<loop.finish)continue
    if(j%6===0){
      for(const s of [-1,1]){
        const u=position(p.clone().addScaledVector(n,2.244*s))
        b.box('column',u.d,u.x,1.686,.112,4.087,.119,0x363634,angle)
      }
      b.box('column',at.d,at.x,4.036,4.49,.196,.128,0x372e29,angle)
    }
    if(j%12===0){
      const u=position(p.clone().addScaledVector(n,j%24?1.994:-1.994))
      b.box('column',u.d,u.x,2.985,.334,.195,.894,0x454039,angle)
      b.box('light',u.d,u.x,2.875,.221,.061,.773,0xf3dbab,angle)
    }
  }
  const bay=(loop.finish-loop.start)/bays
  for(let i=0;i<=bays;i++){
    const d=loop.start+bay*i
    const {p,n}=loop.at(d)
    const point=(x:number,h:number)=>{
      const v=position(p.clone().addScaledVector(n,x))
      return b.coord(v.d,v.x,h)
    }
    for(let j=0;j<24;j++){
      const t=j*PI/24,v=t+PI/24
      const rim=(a:number)=>point(1.895-4.279*Math.cos(a),spring-.045+crown*Math.sin(a))
      b.rod('column',rim(t),rim(v),.075,j%2?0x80512f:0x5a714f,.184)
    }
    const pier=position(p.clone().addScaledVector(n,6.097))
    b.pole(tiles.trim,pier.d,pier.x,(spring+1.097)*.5,.185,spring-1.097,0xb99365)
    if(i===bays)continue
    const center=loop.at(d+bay*.5)
    const {yaw}=center
    const shifted=(x:number,l=0)=>{
      const v=center.p.clone().addScaledVector(center.n,x)
      v.x+=center.n.z*l;v.z-=center.n.x*l
      return position(v)
    }
    const at=(x:number,h:number,l=0)=>{
      const v=shifted(x,l)
      return b.coord(v.d,v.x,h)
    }
    const c=shifted(2.238)
    const arms=glazed(i)?5:4
    b.pole('steel',c.d,c.x,5.564,.026,2.72,0x9b866c)
    for(const [h,r,size] of [[4.438,.113,.378],[4.303,.176,.081],[4.226,.088,.093]]){
      b.pole('steel',c.d,c.x,h,r,size,0x916742)
    }
    for(let j=0;j<arms;j++){
      const angle=j*PI*2/arms,l=.461*Math.sin(angle),x=.461*Math.cos(angle)+2.238
      const lamp=shifted(x,l)
      b.rod('steel',at(2.238,4.397),at(x,4.279,l),.038,0x997550)
      b.pole('steel',lamp.d,lamp.x,4.32,.121,.059,0xa78e72)
      b.pole('lamp',lamp.d,lamp.x,4.433,.085,.186,0xffc784)
      b.pole('light',lamp.d,lamp.x,4.542,.044,.035,0xffefce)
    }
    b.face('reflection',c.d,c.x,1.118,5.491,5.371,yaw,0xe8ab5b,-HALF)
    if(i===2||i===6||i===10){
      const wall=shifted(i===6?5.808:6.12)
      if(i===6)b.place(loop.tablet,tiles.name,wall.d,wall.x,3.921,1,1,1,0xffffff,yaw-HALF)
      else b.face(tiles.name,wall.d,wall.x,2.873,2.728,.584,yaw-HALF)
      const plaque=shifted(-2.354)
      b.box(tiles.trim,plaque.d,plaque.x,2.176,.102,1.629,1.334,0x8b6734,yaw)
    }
    if(i===6){
      // The upper landing and flanking returns enclose the former stair.
      const room=shifted(9.315)
      b.box('cement',room.d,room.x,6.337,7.042,.182,6.861,0x735a39,yaw)
      const door=shifted(12.66)
      b.box('column',door.d,door.x,3.664,.18,6.111,6.86,0x5c4934,yaw)
      for(let j=0;j<17;j++){
        const u=shifted(6.31+.285*j)
        b.box(tiles.trim,u.d,u.x,1.115+.164*j,.291,.321,3.871,0xc3a37a,yaw)
      }
      for(const sign of [-1,1]){
        const u=shifted(9.49,sign*2.623)
        b.box(tiles.stairs,u.d,u.x,3.508,6.449,5.62,1.436,0xbc9d6e,yaw)
        b.rod('steel',at(6.156,2.074,sign*1.704),at(11.141,4.981,sign*1.704),.048,0x807352)
      }
      const lintel=shifted(6.56)
      b.place(loop.lintel,tiles.trim,lintel.d,lintel.x,0,1,1,1,0xd4974d,yaw-HALF)
      for(let j=0;j<32;j++){
        const x=3.82*(j/32-.5),z=x+3.82/32
        b.rod('steel',at(5.83,3.595-.199*x*x,x),at(5.83,3.595-.199*z*z,z),.037,0xe8cf86)
      }
    }
  }
  const lo=Math.min(edge,edge+k*179),hi=Math.max(edge,edge+k*179)
  // The through pair slopes out of sight under the return side of the
  // local route. Retain genuine rails through both portal mouths.
  world.grade(d=>-6.96*smoothstep(3,104,Math.abs(d-edge)),()=>{
    world.sweep('cement',lo,hi,[[mid-4.231,-.382],[mid-4.231,4.396],[mid+4.231,4.396],
      [mid+4.231,-.382],[mid-4.231,-.382]],0x62605d,2.28,1.226)
    for(const x of [rails[1],rails[2]]){
      for(const sign of [-1,1]){
        const u=x+.752*sign
        world.sweep('steel',lo,hi,[[u-.037,-.153],[u-.037,0],[u+.037,0],[u+.037,-.153]],0x968575,1,1)
      }
      for(let d=lo;d<hi;d+=.625)world.box('sleeper',d,x,-.222,2.636,.158,.225,0x564337)
    }
    for(let d=lo;d<hi;d+=4.572){
      world.box('column',d,mid,2.009,.193,4.611,.165,0x403b38)
      world.box('lamp',d,mid+3.908,2.694,.098,.139,.763,0xffdfad)
    }
    world.box('liner',edge+k*178.91,mid,1.978,8.462,4.96,.167,0x1b1816)
  })
}
