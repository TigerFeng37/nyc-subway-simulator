import {weatheredRail} from './rail-oxide.ts'
import * as T from 'three'
import {coneyClear} from '../nyc-coney.ts'
import {coord,type Batch,random} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {member} from './outdoor-frame.ts'
import {coneyData,yardRings,yardAlignments} from './outdoor-coney-data.ts'
import {bay50Yard,oldDiamond,bay50LeadDetail} from './west-end-junction.ts'
import {avenueXYard} from './avenue-x-leads.ts'

const beam=0x58695b,iron=0x534a41
function crib(b:Batch){
  const key='coney-crib'
  const kit=b.kit
  if(!kit.has(key)){
    const map=canvasMap(512,512,(p,w,h)=>{
      const randomPoint=random(1719)
      p.fillStyle='#887d6f';p.fillRect(0,0,w,h)
      const stone=['#92867a','#615a52','#756456','#93887c','#806f61','#9a9186','#564c41','#82776a']
      for(let i=0;i<33882;i++){
        const j=randomPoint()*w,k=randomPoint()*h
        p.fillStyle=stone[i%8]
        p.fillRect(j,k,1+randomPoint()*6,1+randomPoint()*3.5)
      }
      const ties=['#534538','#42362c','#665042','#4c3d2f','#594536']
      for(let i=0;i<6;i++){
        const y=(i+.5)*h/6
        p.fillStyle='#342d26';p.fillRect(65,y-17,w-130,36)
        p.fillStyle=ties[(17*i+3)%5];p.fillRect(69,y-15,w-138,31)
        for(let j=0;j<18;j++){
          p.fillStyle=j%3?'#9a7a542d':'#1d161027'
          p.fillRect(68+randomPoint()*262,y-15+randomPoint()*28,randomPoint()*123,1.41)
        }
        for(const x of [151,361]){
          p.fillStyle='#2c261e';p.fillRect(x-16,y-14,32,28)
          p.fillStyle='#706057';p.fillRect(x-14,y-11,29,22)
          p.fillStyle='#342f2a'
          for(const s of [-1,1])p.fillRect(x+s*9-3,y-7,6,13)
        }
      }
      const patina=p.createLinearGradient(0,0,w,0)
      patina.addColorStop(0,'#27211a19');patina.addColorStop(.28,'#21161067')
      patina.addColorStop(.31,'#17110b96');patina.addColorStop(.5,'#291e1369')
      patina.addColorStop(.7,'#1e150c7f');patina.addColorStop(.74,'#21161030')
      patina.addColorStop(1,'#96827216')
      p.fillStyle=patina;p.fillRect(0,0,w,h)
    })
    map.wrapS=map.wrapT=T.RepeatWrapping
    kit.set(key,new T.MeshStandardMaterial({map:kit.keep(map),roughness:.97}))
  }
  b.ownSign(key)
  return kit.material(key)
}
// The broad ballast surface and the much narrower steel strips are
// batched for the whole yard. Only the two running pairs need individual
// fasteners and full profile rail sections at the player's eye level.
function ribbon(width=1){
  const xyz:number[]=[],uv:number[]=[],indices:number[]=[]
  function strip(a:T.Vector3,z:T.Vector3,s:number,first:boolean){
    const j=xyz.length/3
    xyz.push(a.x,a.y,a.z,z.x,z.y,z.z)
    uv.push(0,s,width,s)
    if(!first)indices.push(j-2,j-1,j,j,j-1,j+1)
  }
  function finish(b:Batch,material:T.Material){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(indices)
    g.computeVertexNormals();g.computeBoundingSphere()
    b.ownMesh(g,material)
  }
  return {strip,finish}
}
function yardLadder(b:Batch){
  const stone=ribbon(),heads=ribbon(.106),web=ribbon(),boards=ribbon()
  const approach=avenueXYard(b.course),west=bay50Yard(b.course)
  for(const [index,{line,group,id}] of yardAlignments.entries()){
    if(approach&&group===4)continue
    if(oldDiamond(b.course,id))continue
    const lead=west?.get(id),q=lead??approach?.get(id)??line
    if(lead)bay50LeadDetail(b,id,q)
    const deck=group>=3||q!==line
    const cuts=q.stations(deck?7.3:25.71)
    const samples=cuts.map(d=>q.frame(d,.655))
    const strip=(r:ReturnType<typeof ribbon>,x:number,z:number,h:number,t=h,cut=false)=>{
      let first=true
      for(const [i,p] of samples.entries()){
        // End the power board before the lead merges with the N.
        if(cut&&(id===103081458&&p.z>16978||lead&&cuts[i]>q.length-18)){first=true;continue}
        r.strip(coord(p,x,h),coord(p,z,t),r===heads?cuts[i]:cuts[i]/3.75,first)
        first=false
      }
    }
    if(!lead)strip(stone,-1.831,1.831,-.189-.003*(index%11))
    else{
      for(const [i,p] of samples.entries()){
        if(cuts[i]>q.length-134.7)break
        stone.strip(coord(p,-1.831,-.194),coord(p,1.831,-.194),cuts[i]/3.75,!i)
      }
    }
    for(const s of [-1,1]){
      const x=.7515*s
      strip(heads,x-.053,x+.053,.003)
      strip(web,x-.071,x-.036,-.17,-.011)
      strip(web,x+.036,x+.071,-.011,-.17)
    }
    if(q.length>85){
      const x=1.144*(index%2===0?-1:1)
      strip(boards,x-.111,x+.111,.211,.211,true)
      strip(web,x-.057,x-.057,-.117,.201,true)
      strip(web,x+.057,x+.057,.201,-.117,true)
    }
    if(deck){
      for(let j=1;j<cuts.length;j++){
        const a=cuts[j-1],z=cuts[j]
        member(b,'column',q.at(a,0,-.546),q.at(z,0,-.546),3.698,.61,beam)
        for(const s of [-1,1])member(b,'column',q.at(a,s*1.168,-.88),q.at(z,s*1.168,-.88),.253,.331,iron)
      }
      // Single center caps and plate girders across the outdoor leads.
      for(let d=9.144;d<q.length;d+=18.288){
        const p=q.at(d),h=p.y-3.57
        if(h<.06||!coneyClear(p.x,p.z,.51,.51,0)||p.x<573)continue
        b.block('column',p.x,1.877+h/2,p.z,.469,h+.995,.446,beam,q.frame(d).yaw)
        member(b,'column',q.at(d,-1.825,-1.132),q.at(d,1.825,-1.132),.487,.301,beam)
      }
    }
  }
  const material=(id:string,color:number,metalness:number)=>{
    if(!b.kit.has(id))b.kit.set(id,new T.MeshStandardMaterial({color,metalness,roughness:.59,side:T.DoubleSide}))
    b.ownSign(id)
    return b.kit.material(id)
  }
  stone.finish(b,crib(b))
  heads.finish(b,b.kit.material(weatheredRail(b.kit)))
  web.finish(b,material('coney-web',0x775541,.19))
  boards.finish(b,material('coney-boards',0x8f897c,.09))
}

export function coneySurface(b:Batch,poly:number[][],height:(x:number,z:number)=>number,
                             key:string,c:number,size:number){
  const contour=poly.map(([x,z])=>new T.Vector2(x,z))
  const triangles=T.ShapeUtils.triangulateShape(contour,[])
  const xyz:number[]=[],uv:number[]=[],colors:number[]=[],faces:number[]=[]
  const tint=new T.Color(c)
  for(const {x,y:z} of contour){
    xyz.push(x,height(x,z),z);uv.push(x/size,z/size)
    colors.push(tint.r,tint.g,tint.b)
  }
  for(const [i,j,k] of triangles){
    const p=contour[i],q=contour[j],r=contour[k]
    if((q.x-p.x)*(r.y-p.y)<(r.x-p.x)*(q.y-p.y))faces.push(i,j,k)
    else faces.push(i,k,j)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(faces);g.computeVertexNormals();g.computeBoundingSphere()
  const mesh=b.ownMesh(g,b.kit.material(key,true))
  mesh.receiveShadow=true
}

function points(b:Batch){
  for(const [index,d,stop] of coneyData.nodes){
    if(oldDiamond(b.course,yardAlignments[index].id))continue
    if(yardAlignments[index].group===4&&b.course.line.code.startsWith('NYCF'))continue
    const {line:q}=yardAlignments[index],pole=index%2?1:-1,s=pole*1.352
    const housing=q.at(d,s)
    if(!coneyClear(housing.x,housing.z,.71,.89,q.frame(d).yaw))continue
    // Switch head, drive and the orange hand throw. The end stops are
    // plain impact beams on two braced legs.
    b.onRail(u=>q.frame(u),()=>{
      if(stop){
        const k=d<q.length/2?1:-1
        for(const s of [-.745,.745]){
          b.box('steel',d,s,.361,.195,.854,.185,0x9b7c3c)
          member(b,'steel',q.at(d,s,.656),q.at(d+k*.86,s,.081),.142,.138,0x875948)
        }
        b.box('sleeper',d,0,.763,1.832,.266,.285,0xe7b33e)
        b.box('paint',d+k*.16,0,.775,.626,.194,.039,oxide)
      }else{
        b.box('steel',d,s,.047,.438,.203,.861,iron)
        b.box('steel',d,s,.16,.406,.074,.771,0x958270)
        b.box('paint',d-.217,s,.202,.347,.021,.163,0xe4aa25)
        b.box('steel',d,0,-.077,2.757,.069,.066,0x756958)
        if(index%5===0){
          b.box('column',d,s,.431,.054,.872,.045,iron)
          b.box('paint',d,s,.872,.263,.179,.066,0xcd7323)
        }
      }
    })
  }
}
const oxide=0xb45733
export function yardTrack(b:Batch){
  for(const perimeter of yardRings)coneySurface(b,perimeter,
    (x,z)=>x<1065&&z<16210?1.648:2.665,'stone',0xc7bdae,4.29)
  yardLadder(b);points(b)
}
