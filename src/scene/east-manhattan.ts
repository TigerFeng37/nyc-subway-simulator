import * as T from 'three'
import {financialDistrict} from './east-manhattan-financial.ts'
import {spruceStreet,pearlStreet,pearlLettering,civicCenter} from './east-manhattan-civic.ts'
import type {Course} from '../course.ts'
import type {Surfaces} from './materials.ts'
import {RiverFaces,rect,riverMaterial,glass,bronze,vents,slits} from './east-manhattan-facades.ts'

// Quarter-metre survey keys, shared by the nearest streets and horizon.
export function inEastManhattan(x:number,z:number){
  return x===-124&&z===2734.75||x===-429.25&&z===2821.25||
    x===-1313.75&&z===2683||x===-945.75&&z===2683.25||
    x===-1150.5&&z===2452.5||x===-1038.5&&z===2369.75||
    x===-1608&&z===3535.75||x===-1245.75&&z===3282.5||x===-1305&&z===3311.25
}

// Long glass faces are offset from one another along both local axes.
// Longitudinal bronze spandrels show only around the two narrow ends.
// Heights here and on the facades below are absolute NAVD88 metres.
function manhattanSquare(e:RiverFaces){
  const mist=0x9bb8d2,bright=0xb9c9d2
  // South Street plinth, perforated metal skin and stepped garden deck.
  e.at(-123.7,2732.9,.115)
  e.box(-3,6.61,50.8,98.2,0x424347,bronze,2.19,1)
  e.box(6.61,10.78,51.72,98.71,0x464349,vents,2.25,23)
  e.box(10.78,11.32,52.28,99.19,0x474548)
  e.box(11.32,11.56,51.94,98.89,0x928771)
  for(const s of [-1,1]){
    e.box(11.56,12.21,51.74,.357,0x83796c,0,1,1,0,s*49.254)
    e.box(11.56,12.21,.32,97.97,0x736b61,0,1,1,s*25.77)
  }
  e.drum(11.58,12.46,4.42,4.42,0xa89a87,0,1,15,-28,24)
  e.drum(12.46,12.5,3.87,3.87,0x354043,0,1,15,-28,24)
  e.at(-124,2734.75,-.864)
  for(const [side,x,z,crown] of [[-1,-11.8,-6.59,256.04],[1,15.15,8.97,261.2]]){
    const w=37.92,l=17.46,sill=19.34,rim=crown-6.23
    const loop=rect(w,l,x,z)
    e.box(11.55,sill,w-3.7,l-3.3,0x26333c,bronze,1.86,2,x,z)
    e.box(sill-.49,sill,w,l,0x222a32,0,1,1,x,z)
    for(let i=0;i<4;i++){
      const a=loop[i],b=loop[(i+1)%4],end=i%2===1
      const lower=side===1&&end&&i===1
      e.wall(sill,lower?rim-8.2:rim,a,b,end?0x829eb4:mist,end?bronze:glass,end?12:27,lower?66:69,a,b,31*i)
      if(lower)e.wall(rim-8.2,rim,a,b,0x453d34,vents,7,18)
      e.box(sill-.16,rim,.115,.116,bright,0,1,1,a[0],a[1])
    }
    e.box(rim,crown-.04,w-.22,l-.22,0x3a474f,vents,1.8,24,x,z)
    for(let i=0;i<=38;i++)for(const j of [-1,1])
      e.box(rim+.78,crown,.188,.389,0xa7bdc9,0,1,1,x+(i-19)*.99,z+j*8.76)
    for(let i=0;i<=17;i++)for(const j of [-1,1])
      e.box(rim+.78,crown,.411,.194,0x8799a5,0,1,1,x+j*18.96,z+(i-8.5)*1.012)
    e.box(crown-.23,crown,w+.29,l+.21,0xbdc7ce,0,1,1,x,z)
    e.box(crown,crown+.09,w-2.46,l-2.18,0x6e7478,0,1,1,x,z)
  }
}

// 220 South Street. The old newspaper plant steps back from its
// riverside elevation around the low warehouse wing to the north.
function southStreet(e:RiverFaces){
  e.at(-429.25,2821.25,.202)
  const bone=0xb7ada0,pale=0xddd0ba
  e.box(-4,25.64,69.2,33.46,bone,slits,3.26,5,-23.2,-4.76)
  e.box(-4,11.08,14.2,33.08,0x5a5450,vents,1,28,-65.47,-4.91)
  e.box(-3,25.43,126.3,11.74,0xbaafa1,slits,3.33,5,8,18.4)
  for(const x of [-54.3,-12.7,24.3,68.06]){
    e.box(2.01,26.42,4.18,13.18,pale,slits,2.04,5,x,18.7)
    e.box(26.42,26.82,4.43,13.36,bone,0,1,1,x,18.7)
  }
  for(let i=0;i<37;i++){
    const x=-51.92+i*3.315
    e.box(6.41,25.69,.61,.825,pale,0,1,1,x,24.31)
  }
  e.box(25.39,25.87,126.3,12.47,pale,0,1,1,8,18.4)
  e.box(25.65,29.63,17.44,13.2,0x8f877c,0,1,1,-20.27,-12.53)
  e.box(25.66,38.94,8.44,8.58,bone,slits,3.87,1,5.83,10.42)
  e.box(38.94,39.52,8.82,9.02,pale,0,1,1,5.83,10.42)
  e.box(39.52,40.43,7.75,7.97,0x699682,0,1,1,5.83,10.42)
}

export function eastManhattan(_c:Course,kit:Surfaces){
  const group=new T.Group(),night=new T.Uniform(0)
  group.name='East River • Manhattan shore'
  const material=riverMaterial(kit,night)
  const geometries:T.BufferGeometry[]=[]
  const add=(name:string,build:(e:RiverFaces)=>void)=>{
    const e=new RiverFaces()
    build(e)
    const g=e.geometry(),mesh=new T.Mesh(g,material)
    mesh.name=name;group.add(mesh);geometries.push(g)
  }
  add('One Manhattan Square',manhattanSquare)
  add('220 South Street',southStreet)
  add('8 Spruce Street',spruceStreet)
  add('375 Pearl Street',pearlStreet)
  add('Manhattan Municipal Building and Foley Square',civicCenter)
  add('Water Street and Maiden Lane',financialDistrict)
  const logo=pearlLettering()
  group.add(logo)
  return {group,update:(_seconds:number,value:number)=>{night.value=value},dispose:()=>{
    for(const geometry of geometries)geometry.dispose()
    logo.geometry.dispose();logo.material.map?.dispose();logo.material.dispose()
    material.dispose()
    group.clear()
  }}
}
