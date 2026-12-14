import {hall} from '../nyc-city-hall.ts'
import {PI,random,type Batch} from './geometry.ts'
import {floor,spring,wall,grid,curved} from './city-hall-shapes.ts'
import {cityHallLetters} from './city-hall-inscription.ts'
import type {CityHallTiles} from './nyc-terminal-faience.ts'

const sideRise=2.54,pitch=hall.span/hall.bays
const outer=(x:number)=>1+x/hall.radius

// Register the mouldings with the 1024 x 216 enamel print. Offsets in
// the first column are pixels from a mitre, relief in the second is mm.
const rim=[[0,0],[2,31],[5,36],[9,49],[13,44],[17,49],[22,42],[27,38],[31,31]]
const bead=[[0,31],[3,48],[7,54],[11,46],[14,48]]
function profile(steps:number[][],q:number){
  if(q<=0)return steps[0][1]
  for(let i=1;i<steps.length;i++)if(q<=steps[i][0]){
    const [a,y]=steps[i-1],[z,h]=steps[i]
    return y+(h-y)*(q-a)/(z-a)
  }
  return steps[steps.length-1][1]
}
const along=(u:number)=>(512-u)*2.54/1024
const height=(v:number)=>3.37+(v-108)*.6/216

// Each letter sits on its own subtly convex fired tile. Sample closely
// at the joint, leaving large triangles on the flat parts of the glaze.
function makeTablet(){
  const mirror=(a:number[],size:number)=>[...a,size/2,...a.map(x=>size-x)].sort((a,b)=>a-b)
  const border=rim.map(([x])=>x)
  const xs=[...border,...bead.map(([x])=>128+x)]
  for(let j=0;j<6;j++){
    const x=512-(j+.5)*79
    xs.push(x-3.5,x,x+3.5)
    if(j)xs.push(x+39.5)
  }
  const cols=mirror(xs,1024),rows=mirror([...border,...bead.map(([y])=>37+y)],216)
  const n=cols.length-1,m=rows.length-1
  const rng=random(1904)
  const tiles=Array.from({length:13},()=>({set:rng()*2-1,tilt:rng()*3-1.5}))
  return grid(n,m,(s,t)=>{
    const u=cols[Math.round(n*s)],v=rows[Math.round(m*t)]
    const x=Math.min(u,1024-u),y=Math.min(v,216-v)
    const outside=Math.min(x,y),inside=Math.min(x-128,y-37)
    const lip=outside<31?profile(rim,outside):profile(bead,inside)
    const joint=Math.abs((512-x)%79-39.5)
    const tile=tiles[Math.round((u-512)/79)+6]
    const sag=joint<3.5?-6:Math.sin(joint*PI/79)*2+tile.set+(v/216-.5)*tile.tilt
    const relief=lip+Math.min(1,outside/12)*sag
    return [...curved(along(u),wall-relief*.001,height(v)),u/1024,v/216]
  })
}
let tablet:ReturnType<typeof makeTablet>|undefined

export function wallTablet(b:Batch,tiles:CityHallTiles,d:number){
  b.place(tablet??=makeTablet(),tiles.name,d,0,0,1,1,1)
  cityHallLetters(b,(u,v,h)=>b.coord(d+along(u*1024),wall-.048-h,height(v*216)))
  // A pair of raised, inward-pointing faience ornaments. Their mitred
  // ridges cast a broken highlight even at a glancing window angle.
  const rings=[[0,.032,0x45503a],[5,.055,0x74936c],[10,.058,0xfff7dc],
    [15,.046,0x406148],[20,.054,0x90b187],[24,.032,0xfffbed]]
  for(const side of [-1,1]){
    const corner=(i:number,j:number)=>{
      const [pad,depth]=rings[i]
      const x=j===0?140-pad:46+pad*.5
      const y=j===0?0:(68-pad)*(j===1?-1:1)
      return b.coord(d+along(side===1?x:1024-x),wall-depth,height(108+y))
    }
    for(let i=0;i<rings.length-1;i++)for(let j=0;j<3;j++){
      b.ribbon(tiles.border,rings[i][2],1,(t,k)=>[
        corner(i+k,(j+t)%3),.01+.043*t,.03+.18*k,k?1.18:.82
      ])
    }
  }
}

// Thirty-two narrow courses per brick repeat. Recess each continuous
// mortar bed, with a sloped edge to catch the light. Head joints follow
// the stagger in the bump map without requiring a box per brick.
const course=2.06/32
function brickwork(b:Batch,key:string,color:number,x:number,sign:number,a:number,z:number,
  low:number,high:number,arch:boolean){
  const arc=outer(x),n=Math.ceil((z-a)*arc/.99)
  const rng=random(Math.round(a*111)),offset=Math.floor(rng()*10)/10
  // The top course ends behind the arch return. At the bottom of the
  // wall round up into the belt, which hides the ends of the courses.
  const rows=(high-low)/course,count=arch?Math.floor(rows):Math.ceil(rows)
  for(let j=0;j<count;j++){
    const raised=.003+rng()*.002
    for(let face=0;face<2;face++)b.ribbon(key,color,n,(t,k)=>{
      const edge=face+k===1
      const v=j+(edge?.927:face),y=low+v*course
      const h=arch?Math.min(1,Math.max(0,(y-spring)/sideRise)):0
      const w=Math.sqrt(1-h*h)
      const d=a+(z-a)*(.5+(t-.5)*w)
      const inset=edge?raised:0
      const dim=arch?.26+.74*(w*w*4*t*(1-t))**.41:
        (.72+.33*Math.sin(PI*(d-a)/pitch)**2)*Math.min(1,.46+(y-low)*2,.58+(high-y)*2)
      return [b.coord(d,x-inset*sign,y),(d-a)*arc/3.1+offset,v/32,dim*(face?.55:1)]
    })
  }
}

// The marble cap is continuous across the piers. Each arch has a darker
// soffit, a glazed rim and a recessed wall of narrow Roman brick.
export function lunette(b:Batch,tiles:CityHallTiles,d:number,x:number,sign:number,glazed:boolean){
  const top=(a:number)=>spring+sideRise*Math.sin(a)
  const s=(a:number)=>d-Math.cos(a)*pitch*.5
  const arc=outer(x)
  brickwork(b,tiles.wall,glazed?0xfff9ee:0xf2ddc7,x,sign,d-pitch/2,d+pitch/2,
    spring,spring+sideRise,true)
  // Taper into the transverse rib at each springing. The end blocks are
  // cut at the shared pier centre so adjacent arch rings never overlap.
  const count=sign===1?51:45
  const joint=[0,.034,.966,1],rng=random(Math.round(d*17))
  const tint=glazed?0x256749:0xb57547
  // Return, bevel, front face. The last row runs into the vault.
  const mould=[[.143,0,.34],[.143,.92,.87],[.124,1,1.11],[-.32,1,.82]]
  for(let j=0;j<count;j++){
    const glaze=.88+.19*rng(),offset=.004*rng(),row=Math.floor(rng()*4)
    for(let i=0;i<mould.length-1;i++){
      b.ribbon(tiles.border,tint,3,(u,k)=>{
        const v=joint[Math.round(u*3)],a=(j+v)*PI/count
        const [level,p,l]=mould[i+k],h=Math.sin(a)
        const edge=v===0||v===1
        const r=level-(edge&&level>=.12?.006:0)
        const depth=.11+.099*Math.min(1,(h/.51)**2)+(edge?-.006:offset)
        const at=Math.max(d-pitch/2,Math.min(d+pitch/2,s(a)+r*Math.cos(a)/arc))
        const point=b.coord(at,x-sign*depth*p,top(a)-r*h)
        const texY=i===0?k:i===2?k*2:.15+k*.45
        return [point,(j+v)/16,(row+texY)/4,l*(edge?.58:glaze)]
      })
    }
  }
}
export function dado(b:Batch,tiles:CityHallTiles,a:number,z:number,x:number,sign:number){
  const left=sign<0
  const foot=left?-.37:floor
  brickwork(b,tiles.wall,left?0xe2c9b3:0xffefe1,x,sign,a,z,foot,spring-.137,false)
  const n=Math.round((z-a)*outer(x)/1.06),rng=random(Math.round(a*31))
  // The marble belt is made of short blocks bedded around the curve,
  // each with a chamfer, a projecting sill and a recessed end joint.
  const stone=(y:number,h:number)=>{
    const profile=[[0,0,.45],[.042,.055,.65],[.057,.126,.87],
      [.057,.88,1],[.047,.956,1.14],[0,1,.74]]
    const joint=[0,.008,.992,1]
    for(let j=0;j<n;j++){
      const patina=.89+.16*rng()
      for(let i=0;i+1<profile.length;i++)b.ribbon(tiles.stone,0xffefce,3,(t,k)=>{
        const v=joint[Math.round(t*3)],d=a+(j+v)*(z-a)/n
        const [depth,u,shade]=profile[i+k],edge=v===0||v===1
        return [b.coord(d,x-sign*depth*(edge?.87:1),y+h*u),(j+v)/3,u,shade*(edge?.4:patina)]
      })
    }
  }
  stone(spring-.163,.17)
  if(!left)stone(floor,.102)
}
