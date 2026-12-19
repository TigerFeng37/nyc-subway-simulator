// At Canarsie the diagonal through the paved area is a survivor of a
// larger fan. It diverges from the east ladder, not the passenger line.
// Local u runs south and w east from Rockaway Parkway (see survey).
import {weatheredRail} from './rail-oxide.ts'
import {Vector3} from 'three'
import survey from '../data/nyc-canarsie-yard.json' with {type:'json'}
import {ayToe,oldSpur} from '../nyc-canarsie-yard.ts'
import {trackOffsets} from '../union.ts'
import {getTrainSpec} from '../train/fleet.ts'
import type {Course,Frame} from '../course.ts'
import {mix,smoothstep} from '../lines.ts'
import {coord,HALF,PI,random,tint,type Batch} from './geometry.ts'
import {Alignment,unpack} from './outdoor-coney-data.ts'
import {stabledSets} from './outdoor-coney-stock.ts'
import {tieSheet} from './broadway-junction-yard.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {parkedCar} from './parked-car.ts'
import {orchardGrass} from './understory.ts'

type Axis=(u:number)=>Frame
type Point=[number,number]
const dark=0x454340,rust=0x8c5f40
const local=(c:Course,u:number)=>c.dir===1?c.length+u:-u
// Match the surveyed ladder to the third track at the last switch
// and the midpoint between the two running tracks at the terminal.
export function canarsieGrid(c:Course):Axis{
  const k=c.dir,entry=trackOffsets(c,local(c,ayToe))
  const jog=Math.abs(entry[k>0?2:0]-(entry[1]+entry[k>0?0:2])*.5)-6.1
  return u=>{
    const d=local(c,u),tracks=trackOffsets(c,d)
    const mid=(tracks.at(k>0?0:-1)!+tracks.at(k>0?1:-2)!)*.5
    const x=mid-k*jog*(1-smoothstep(ayToe,-183,u))
    const p=c.place(d,x,0),dx=k*p.dx,dz=k*p.dz
    return {...p,dx,dz,yaw:Math.atan2(-dx,-dz),pitch:p.pitch*k}
  }
}

// Tangent points at the nodes are common to both legs of every switch.
// Ease only the corners in between. This also keeps the two ends of a
// 120 m straight fixed when the adjacent curve is very tight.
export function ayAlignments(c:Course,grid=canarsieGrid(c)){
  const mark=grid(0)
  const grade=(x:number,z:number)=>c.frame(local(c,(x-mark.x)*mark.dx+(z-mark.z)*mark.dz)).y
  const nodes=new Set(survey.flatMap(p=>[p[1]+','+p[2],p.at(-2)+','+p.at(-1)]))
  return survey.map(([id,...points])=>{
    const pairs=unpack(points),path:Point[]=[]
    for(let i=0;i<pairs.length;i++){
      const [u,w]=pairs[i],p=coord(grid(u),-w,0)
      if(!i||i===pairs.length-1||nodes.has(points[2*i]+','+points[2*i+1])){
        path.push([p.x,p.z])
        continue
      }
      const [v,x]=pairs[i+1],f=coord(grid(v),-x,0)
      const [a,b]=path.at(-1)!,r=new Vector3(a,p.y,b)
      const l=Math.min(p.distanceTo(r)*.44,p.distanceTo(f)*.42,5.12)
      r.lerp(p,1-l/p.distanceTo(r));f.lerp(p,1-l/p.distanceTo(f))
      for(let j=0;j<=4;j++){
        const t=j/4
        path.push([mix(mix(r.x,p.x,t),mix(p.x,f.x,t),t),mix(mix(r.z,p.z,t),mix(p.z,f.z,t),t)])
      }
    }
    return {line:new Alignment(path,grade),id,spur:id===oldSpur}
  })
}

// The margin steps back from the paved part of the old yard to the
// present storage tracks and follows the staggered ends at the south.
const outer:Point[]=[[ayToe,9.2],[-270,16],[-253,30],[-232,51],[-213,80],
  [-193,98],[-181,105],[-170,110],[-132,113],[-51,106],[-47,100],[-42,95],
  [-35,89],[-12,84],[-2,79],[7,74],[15,69],[28,65],[67,61]]
const shoulder=(u:number)=>3.615+3.163*smoothstep(-214,-99,u)+.35*(1-smoothstep(ayToe,-267,u))
function ballast(b:Batch){
  for(let i=1;i<outer.length;i++){
    const [a,x]=outer[i-1],[z,y]=outer[i]
    const width=(u:number)=>mix(x,y,(u-a)/(z-a))
    b.sweep('stone',a,z,[[0,-.195,.72],[1,-.195]],0x9b8a7a,3.1,2.37,
      u=>-width(u),undefined,(u,w)=>[u/3.1,w/3.1],u=>width(u)-shoulder(u))
    b.sweep('grime',a,z,[[0,-.196],[0,-.51]],0x726757,1.77,3,u=>-width(u))
  }
  b.sweep('stone',ayToe,67,[[0,-.194],[.312,-.374,.64]],0x827565,1.6,2,u=>-shoulder(u))
  // Cable trough between the two railways. Leave the switch clear.
  const trough=(u:number)=>-shoulder(u)-.57
  b.sweep('cement',-243,58,[[-.17,-.282],[-.17,-.061],[.17,-.061],[.17,-.282]],0x8c8171,1.5,2,trough)
  const rng=random(8602)
  for(let u=-242.21;u<58;u+=1.524){
    const x=trough(u)
    b.box('cement',u,x,-.046,.376,.068,1.507,tint(0x9f9885,.7+.36*rng()),(trough(u-1)-trough(u+1))*.5)
    if(rng()<.54&&b.kit.has('cityWild'))b.place(orchardGrass,'cityWild',u,x-.643-rng(),-.207,
      .72,.159+rng()*.36,.862,tint(0x93814e,.87+rng()*.4),rng()*6)
  }
}

function road(b:Batch,line:Alignment,spur:boolean,ties:string){
  const end=line.length
  b.onRail(d=>line.frame(d),()=>{
    // As the spur leaves the live yard it loses the sleepers under
    // patched asphalt. The two rails end short of the material stacks.
    b.sweep(spur?'bed':'stone',0,end,[[-1.526,-.183],[1.526,-.183]],spur?0x635950:0x817264,2.698,2.222)
    b.sweep(ties,0,spur?45:end,[[-1.342,-.15],[1.342,-.15]],0xffffff,2.684,1.943)
    for(const side of [-1,1]){
      const x=.7515*side
      b.sweep(weatheredRail(b.kit),0,end,[[x-.055,-.15],[x-.034,-.015],[x-.033,0],
        [x+.033,0],[x+.034,-.015],[x+.055,-.15]],spur?0xdab9a0:0xffffff,1,1.52)
    }
    if(spur){
      const apron=b.kit.has('asphalt')?'asphalt':'bed'
      // Leave a separate dark flangeway along either edge of the patch.
      for(const [l,r] of [[-1.61,-.809],[-.691,.691],[.807,1.67]]){
        b.sweep(apron,44.19,end,[[l,-.054],[r,-.054]],0x807975,3.412,1.23)
        for(const d of [49.46,54.87,65.73,82.01,98.16,119.71,136.01]){
          b.box('rubber',d,(l+r)*.5,-.055,r-l,.018,.05,0x352f2a)
          b.box('grime',d-.15,l+.122,-.05,.205,.02,.284,0x655a50)
        }
      }
      for(let i=0;i<15;i++)b.box('cement',46.73+5.162*i,-1.638,.081,.152,.272,5.05,0xb5ac98)
      for(let i=0;i<7;i++){
        const d=29.415+i*9.06
        b.pole('steel',d,-2.428,.479,.068,1.32,0x9b6f32)
        b.pole('paint',d,-2.428,1.083,.072,.142,0xe3bd56)
      }
    }
    b.box('column',end,0,.148,2.011,.265,.29,spur?0x80472d:0x69503c)
    for(const s of [-1,1])b.box('steel',end-.29,s*.752,.067,.145,.167,.625,rust)
  })
}

function perimeter(b:Batch){
  const mesh=exteriorSkin(b,'wire')
  // The main road and the two storage ladders are open to one another.
  // A second line of wire crosses the old yard behind the diagonal.
  for(const [u,w,v,x] of [[ayToe,8.912,-266,20],[-266,20,-238,34.5],[-238,34.5,-227,51.2],
    [-173,169,-44,108],[-44,108,67,65],[67,65,67,9.81]]){
    const at=(t:number,h:number)=>b.coord(mix(u,v,t),-mix(w,x,t),h)
    const length=Math.hypot(v-u,x-w)
    b.ribbon(mesh,0x9e9d92,Math.ceil(length/3),(t,k)=>[at(t,k?2.204:-.053),k*1.19,t*length/1.897])
    const n=Math.ceil(length/3.046)
    for(let i=0;i<n;i++){
      const t=i/n
      b.rod('column',at(t,-.281),at(t,2.235),.047,dark)
      b.rod('steel',at(t,2.143),at((i+1)/n,2.143),.029,dark)
    }
  }
}

function serviceArea(b:Batch){
  // The long red shed and triangular yard at the head of the old
  // approach are good landmarks even with trains on the outer curve.
  const roof=exteriorSkin(b,'roof'),tin=exteriorSkin(b,'tin')
  const edge=[[-270,21],[-249,27],[-235,34],[-222,47],[-213,57],[-198,75],
    [-187,87],[-184,94],[-171,168]]
  for(let i=1;i<edge.length;i++){
    const [a,x]=edge[i-1],[z,y]=edge[i]
    b.sweep('bed',a,z,[[0,-.139],[1,-.139]],0x999188,3.68,2.31,()=>-171,
      undefined,(u,w)=>[u/3.68,w/3.68],u=>171-mix(x,y,(u-a)/(z-a)))
  }
  b.box('cement',-254.9,-58.41,2.602,37.82,6.311,18.717,0xaaa397)
  b.box('grime',-254.9,-58.41,5.789,38.194,.215,19.041,0x484446)
  for(let i=0;i<7;i++){
    const x=-43.45-i*4.984
    b.box('column',-245.495,x,1.835,3.593,3.839,.185,dark)
    b.box(tin,-245.31,x,1.744,3.386,3.62,.168,i%3?0x7b776f:0x5b5c5b)
  }
  b.box('cement',-240.61,-73.286,1.896,49.386,4.914,6.773,0xa76c52)
  // Broad end of the shed faces the train as it clears the ladder.
  b.box(tin,-240.61,-48.546,2.007,6.71,4.201,.161,0xa9553d,HALF)
  b.box('base',-240.61,-48.43,1.662,4.372,3.632,.16,0x473b33,HALF)
  b.box(tin,-240.61,-48.321,1.607,4.061,3.508,.135,0x87695c,HALF)
  b.box('steel',-240.61,-48.224,3.541,4.791,.144,.441,0xd0b898,HALF)
  for(const z of [-243.73,-237.53])b.pole('column',z,-48.33,1.029,.084,2.373,0xd69634)
  for(const s of [-1,1]){
    b.box(roof,-240.61+s*1.81,-73.286,4.649,50.404,.15,3.931,0xb4462b,0,-s*.211)
    b.box('steel',-240.61+s*3.699,-73.286,4.231,50.592,.171,.162,0xd7b493)
  }
  for(let i=0;i<15;i++){
    const x=-50.241-i*3.298
    b.box('column',-237.19,x,2.043,.152,4.284,.177,0x764939)
    b.box('paint',-237.172,x-1.539,2.33,1.933,1.456,.11,0x3f4b49)
    b.box('steel',-237.073,x-1.539,3.097,2.151,.104,.286,0xbcaa94)
  }
  if(b.kit.has('cityGround'))for(const i of [0,2,3,5,8,9,11,12]){
    const d=-232.942,x=-53.17-i*3.128
    parkedCar(b,d,x,-.15,b.frame(d).yaw+(i%3?PI:0),[0xb4b4b4,0x39495a,0x858788,0x714039][i%4],i%2===1,i*.057,true)
  }
  const rng=random(1917)
  // The narrow triangle on the near side of the spur is still ballast.
  // The scattered bundles on the pavement lie beyond the diagonal.
  for(const [u,w,n] of [[-222.9,76.2,4],[-225.48,81.14,5],[-216.35,87.32,3],
    [-206.917,116.8,4],[-205.345,124.7,2]]){
    for(let i=0;i<n;i++){
      const d=u+(.5-rng())*.201,y=i*.234+.018
      b.box('sleeper',d,-w,y,1.935,.211,2.48,tint(0x81624b,.76+.4*rng()))
      for(const k of [-1,1])b.box('steel',d,-w+.628*k,y,.049,.235,2.507,dark)
    }
  }
  b.box('bed',-226.3,-124.4,-.154,79.7,.178,24.671,0x867f75)
  for(let j=0;j<23;j++){
    const u=-215.722-6.331*(j%4),w=94.4+12.506*Math.floor(j/4)
    if(j%4===0){
      for(let s=0;s<6;s++)b.box('steel',u+s*.356,-w,.101,9.011,.214,.235,tint(rust,.53+.56*rng()))
    }else{
      const h=1.029+rng()*1.9
      b.box('grime',u,-w,h*.5,8.162,h,2.507,[0x7e4935,0x7f8381,0x365c5f,0x715946][j%4])
      for(let i=0;i<11;i++)b.box('column',u+1.275,-w+i*.717-3.55,h*.5,.072,h,.094,0x695446)
    }
  }
  // Low equipment shed in the gap between the two storage banks.
  b.box('cement',-112.107,-46.98,1.93,3.54,4.273,38.283,0xa6a197)
  b.box('base',-112.107,-46.98,4.182,3.78,.293,38.736,0xbbbdad)
  for(const x of [-45.2,-48.76])b.box('steel',-112.107,x,3.818,.134,.205,38.358,dark)
  for(const t of [-1,1]){
    const u=-112.107+t*19.19
    b.box('rubber',u,-46.98,1.823,2.77,4.129,.147,0x262628)
    b.box('column',u,-46.98,3.877,3.23,.295,.273,0x45483b)
  }
}

const parking=new Map([
  [51864935,4],[51864936,4],[51864938,4],[51864940,4],
  [51864942,4],[51864944,8],[51864946,8],[51864948,4],
  [51864950,4],[51864951,4],[51864952,4],[51864955,8]
])
function towers(b:Batch){
  for(const [u,w] of [[-241.42,12.31],[-186,21],[-174,52.6],
    [-82,46.8],[-54.82,46.19],[23.247,44.8]]){
    const ink=0x7d7260
    b.pole('cement',u,-w,.294,.292,.968,0x968271)
    b.pole('steel',u,-w,5.79,.103,11.82,ink)
    b.box('column',u,-w,11.373,3.059,.084,.135,ink)
    for(const j of [-1,1]){
      b.box('column',u,-w+j*1.386,11.687,.52,.202,.728,dark,HALF,0,.034*j)
      b.box('paint',u,-w+j*1.386,11.571,.509,.047,.631,0xf4dfb9,HALF)
    }
  }
}

export function canarsieFan(b:Batch){
  const grid=canarsieGrid(b.course),ties=tieSheet(b)
  b.onRail(grid,()=>{
    ballast(b)
    serviceArea(b)
    perimeter(b)
    towers(b)
  })
  const storage=[]
  for(const {line,spur,id} of ayAlignments(b.course,grid)){
    road(b,line,spur,ties)
    const count=parking.get(id)
    if(count){
      const spec=getTrainSpec(id%3?'I':'R160A'),start=line.length-count*spec.length-3.54
      storage.push({line,count,spec,type:3,start})
    }
  }
  stabledSets(b,storage)
}
