// Shallow steel-frame construction. See the IRT Historic American Engineering
// Record, NY-122, and Engineering News, Design of Structure and Track (1914).
// The five-foot grid is physical. Coatings and individual repairs are scenic.
import * as T from 'three'
import {atlasStops} from '../nyc-atlas.ts'
import {type Batch,HALF,PI,random,tint} from './geometry.ts'
import {tunnelFinish} from './nyc-tunnel-finish.ts'
import {rockPatch} from './track-ballast.ts'

export const bay=1.524
const styles={
  IRT:{rust:0x583f34,iron:0x3b3734,wall:0xb3a48f,rise:.145,web:.226,foot:.073},
  BMT:{rust:0x60493d,iron:0x434043,wall:0xaaa099,rise:.103,web:.253,foot:.122},
  IND:{rust:0x554338,iron:0x3a4445,wall:0xaaaca7,rise:.054,web:.284,foot:.188}
}
export function frameStyle(id:string){
  const family=atlasStops[id].division
  return family==='IRT'?styles.IRT:family==='IND'?styles.IND:styles.BMT
}
type Style=ReturnType<typeof frameStyle>
type Axis=(d:number)=>number

// Flat faces on a single rolled section. Its ends sit inside the bearing
// plates. This uses 24 triangles and one matrix instead of three solid boxes.
function rolledSection(){
  const p:number[]=[],uv:number[]=[],indices:number[]=[]
  const loop=[[-.5,-.5],[-.4,-.5],[-.4,-.064],[.4,-.064],[.4,-.5],[.5,-.5],
    [.5,.5],[.4,.5],[.4,.064],[-.4,.064],[-.4,.5],[-.5,.5]]
  for(let i=0;i<loop.length;i++){
    const [x,z]=loop[i],[u,v]=loop[(i+1)%loop.length],n=i*4
    p.push(x,-.5,z,x,.5,z,u,.5,v,u,-.5,v)
    uv.push(0,0,0,1,1,1,1,0)
    indices.push(n,n+1,n+2,n,n+2,n+3)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices);g.computeVertexNormals()
  return g
}
const column=rolledSection()
const wheel=new T.TorusGeometry(.108,.012,5,16)

// A shallow jack arch runs *along* the line, between transverse beams.
// Its spring line and the columns use the same absolute distance phase.
export function archDepth(d:number){
  const phase=d/bay
  return (2*(phase-Math.floor(phase)) - 1)**2
}
// At a widening station approach, sample the actual outer rails at each
// distance. Anchor texture U to the route axis even as the span changes.
export function slab(b:Batch,a:number,z:number,west:Axis,east:Axis,y:number,key:string,color:number,tile:number,
                     step=1.5,light?:Axis){
  b.sweep(key,a,z,[[0,y],[1,y]],color,tile,step,west,light,
    (d,x)=>[x/tile,d/tile],d=>east(d)-west(d))
}
export function archRoof(b:Batch,a:number,z:number,roof:number,west:Axis,east:Axis,style:Style){
  b.grade(d=>-style.rise*archDepth(d),()=>{
    slab(b,a,z,west,east,roof,'liner',0x928a7c,2.86,bay/6,
      d=>(.89-.48*archDepth(d))*(.84+.16*Math.sin(d*.19)))
  })
}

export function masonry(b:Batch,a:number,z:number,side:number,wall:number,roof:number,at:Axis,style:Style){
  const x=side*wall
  const {key,tile}=tunnelFinish(b.kit,'wall')
  const offset=(d:number)=>at(d)+side*style.rise*.58*(1-archDepth(d))
  const light=(d:number)=>{
    const beam=.98-.29*archDepth(d)
    const pool=(.5-.5*side*Math.cos((d-1.25)*PI/7.5))**4
    return beam*(.62+1.13*pool)*(.9+.13*Math.sin(d*.41+side))
  }
  b.sweep(key,a,z,[[x,-.46,.24],[x,.41,.42],[x,1.62,.81],[x,2.64],[x,roof-.53,.76],
    [x-side*.43,roof,.35]],style.wall,tile,bay/5,offset,light)
  // A longitudinal ledge above the supply pipe. The drip lip remains
  // continuous along the widening approach to an island platform.
  b.sweep('grime',a,z,[[x,roof-.62,.48],[x-side*.17,roof-.58],
    [x-side*.21,roof-.562],[x-side*.21,roof-.495],[x,roof-.494,.64]],0x736456,1.37,1.4,at)
  b.sweep('rubber',a,z,[[x-side*.1,3.03],[x-side*.151,3.067],
    [x-side*.146,3.118],[x-side*.1,3.133]],0x443b37,1,1.4,at)
}

export function roofBeam(b:Batch,d:number,roof:number,x:number,width:number,style:Style){
  b.box('column',d,x,roof-.155,width,.315,.045,style.iron)
  b.box('column',d,x,roof-.304,width,.034,.204,style.rust)
}

// Where posts are missing, carry two tracks under a single span. The
// heavier web and knee plates land on the two surviving support rows.
export function crossoverHeader(b:Batch,d:number,i:number,roof:number,lo:number,hi:number,style:Style){
  if(i%2!==0)return
  const w=hi-lo,mid=(lo+hi)/2
  b.box('column',d,mid,roof-.287,w,.382,.112,style.iron)
  b.box('steel',d,mid,roof-.475,w,.047,.347,style.rust)
  for(const x of [lo,hi]){
    const k=x===lo?1:-1
    b.box('column',d,x+k*.308,roof-.501,.649,.225,.281,style.iron)
    b.box('steel',d,x+k*.111,roof-.668,.252,.156,.302,style.rust)
    b.rod('column',b.coord(d,x+k*.12,roof-.772),b.coord(d,x+k*.728,roof-.463),.039,style.iron,.211)
    for(const v of [.117,.294,.471])b.box('steel',d,x+k*v,roof-.553,.041,.045,.319,0x947961)
  }
}

export function wallFrame(b:Batch,d:number,i:number,roof:number,wall:number,side:number,style:Style){
  const x=wall-side*.029
  b.box('column',d,x,roof*.5-.052,.103,roof-.303,.143,style.iron)
  b.box('column',d,x-side*.16,roof-.409,.51,.219,.236,style.rust)
  if(i%3===0){
    b.box('steel',d,x-side*.128,3.087,.25,.198,.068,0x695f55)
    b.box('column',d,x-side*.193,roof-.567,.427,.112,.256,style.iron)
  }
  if(i%4===0){
    // Split collars and a cast support around the red service line.
    const pipe=wall-side*.215,ink=i%12?0x84503b:0x674a42
    b.box('column',d,wall-side*.111,1.35,.179,.17,.084,style.iron)
    b.pipe('column',d-.071,d+.071,pipe,1.35,.086,ink)
    // Some of the frame grid passes behind a longer cabinet on the
    // hanger grid. Keep the projecting fittings clear of its door.
    const hanger=Math.round((d-hangerStart)/hangerPitch)
    if((hanger+side)%10===0&&Math.abs(d-hanger*hangerPitch-hangerStart)<.4)return
    b.box('steel',d,pipe-side*.087,1.35,.051,.061,.072,0x74695a)
    if((i/4+2*side)%11===0){
      // A recessed handwheel and spindle, set in front of the pipe bank.
      const u=wall-side*.399
      b.box('steel',d,u+side*.061,1.35,.194,.057,.051,0x735245)
      b.place(wheel,'column',d,u,1.35,1,1,1,0xb4492c,side*HALF)
      for(const angle of [0,HALF])b.box('column',d,u,1.35,.021,.214,.018,0x9b402e,0,angle)
      b.box('steel',d,u-side*.024,1.35,.031,.036,.036,0xbda77d)
    }
  }
}

// The armoured feeders hang off angle-iron brackets. The water main and
// conduit above them are rigid. Keep the sag tied to the bracket spacing.
export const hangerPitch=2.286,hangerStart=.55
export function drop(d:number){
  const t=(d-hangerStart)/hangerPitch
  const f=t-Math.floor(t)
  return -4*f*(1-f)*(.67+.21*Math.sin(Math.floor(t)*1.89))
}

// Junction cabinet mounted in front of the lower cable bank. The folded
// door returns, hinges, lock and gland plate pick up the headlight in turn.
export function cabinet(b:Batch,d:number,i:number,x:number,s:number){
  const tint=i%3?0x6c6657:0x974a37
  b.box('column',d,x,1.55,.162,.614,.484,0x3d3732)
  b.box('grime',d,x-s*.094,1.55,.056,.571,.452,tint)
  b.box('column',d,x-s*.015,1.865,.232,.023,.533,0x4b4239)
  for(const off of [-.145,.145]){
    b.pole('rubber',d+off,x,1.187,.043,.14,0x322f2b)
    b.box('steel',d+off,x,1.233,.101,.035,.094,0x7b7468)
  }
  for(const y of [1.389,1.713])b.box('steel',d+s*.228,x-s*.105,y,.044,.093,.025,0x776c5c)
  b.box('base',d-s*.163,x-s*.135,1.546,.038,.126,.032,0x292723)
  b.box('steel',d-s*.163,x-s*.156,1.546,.03,.075,.025,0xa39682)
  b.box('base',d,x-s*.128,1.731,.019,.099,.213,0x282720)
  b.box('paint',d,x-s*.139,1.731,.009,.076,.191,0xc4b99e)
  for(let j=0;j<4;j++)b.box('column',d,x-s*.13,1.347+j*.037,.018,.017,.24,0x393830)
}

// A bolted shoe, rolled web and flanges, and a cap that spreads the load
// underneath the floor beam. Wider webs in later boxes have shorter knees.
export function bent(b:Batch,d:number,i:number,x:number,j:number,roof:number,bed:number,style:Style){
  const {web,foot,iron,rust}=style
  const rng=random(Math.imul(i,0x9e3779b1)^Math.imul(j,0x85ebca6b))
  const paint=tint(rng()<.28?rust:iron,.67+.59*rng())
  const bottom=foot+.038,cap=roof-.389
  b.box('cement',d,x,(bed+foot)/2,.422,foot-bed+.02,.441,tint(0x685f53,.56+.47*rng()))
  b.box('column',d,x,foot+.024,.374,.048,.359,rust)
  if(i%3===0)for(const s of [-1,1])for(const end of [-1,1])
    b.box('steel',d+end*.119,x+s*.154,foot+.061,.041,.032,.043,0x99816b)
  b.place(column,'column',d,x,(cap+bottom)*.5,web,cap-bottom,.252,paint)
  b.box('column',d,x,cap+.033,.445,.09,.289,iron)
  if(style===styles.IRT||i%3===0){
    const flare=style===styles.IRT?.465:.613
    for(const s of [-1,1]){
      b.rod('column',b.coord(d,x+s*(web*.5-.018),cap-.411),
        b.coord(d,x+s*flare,cap+.037),.048,paint,.074)
    }
  }else{
    b.box('column',d,x,cap-.04,.337,.125,.202,rust)
  }
  if(i%4===0){
    for(const s of [-1,1]){
      b.box('steel',d,x+s*(web/2+.009),foot+.21,.018,.335,.217,0x68594c)
      for(const y of [foot+.102,foot+.306])
        b.box('column',d,x+s*(web/2+.027),y,.029,.044,.048,0x927758)
    }
  }
  if((i+j*2)%9===0){
    b.box('paint',d,x,1.49,web+.012,.133,.265,0xd7a641)
    b.box('paint',d,x,1.379,web+.012,.037,.265,0xede5bc)
  }
}

// Narrow iron grates over the drain and occasional track-bed fragments.
// Centres fall between sleepers, independently of the streaming boundary.
export function sump(b:Batch,a:number,z:number,offset:Axis){
  for(let i=Math.ceil((a-.3125)/5);5*i+.3125<z;i++){
    const d=i*5+.3125,x=offset(d)
    if(i%3===0){
      for(const side of [-1,1])b.box('grime',d,x+side*.174,-.279,.034,.046,.35,0x806859)
      for(let k=-3;k<=3;k++)b.box('steel',d+k*.048,x,-.27,.34,.018,.019,0x625548)
    }
    const rng=random(Math.imul(i,0x85ebca6b)+Math.round(x*31))
    const side=rng()<.5?-1:1
    const n=Math.floor(4*rng())
    for(let k=0;k<n;k++){
      const dz=d+(rng()-.5)*1.1
      const u=x+side*(1.32+rng()*.175)
      rockPatch(b,dz,u,-.247,rng,.61)
    }
    if(i%7===2)b.face('shadow',d,x+side*1.431,-.234,.34,1.26,0,0x695242,-HALF)
  }
}
