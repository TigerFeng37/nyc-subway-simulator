import {AdditiveBlending,CatmullRomCurve3,Float32BufferAttribute,LatheGeometry,MeshBasicMaterial,
  MeshStandardMaterial,PlaneGeometry,TubeGeometry,Vector2,Vector3} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {hall,type CityHallLoop} from '../nyc-city-hall.ts'
import {PI,HALF,type Batch} from './geometry.ts'
import {tablets} from './city-hall-bronze.ts'
import {floor,trackWall,vaultAxis,wall} from './city-hall-shapes.ts'
import {canvasMap} from './materials.ts'

const brass='loop-640-brass'
// Turned brass. Darken recessed rings and vary the polish up the neck.
// A shared profile keeps the body, ceiling cup and spindle in one draw.
function turn(rows:[r:number,h:number,l?:number][],segments:number){
  const g=new LatheGeometry(rows.map(([x,y])=>new Vector2(x,y)),segments)
  const colors=[]
  for(let j=0;j<=segments;j++)for(const [,,k=1] of rows)colors.push(k,k,k)
  g.setAttribute('color',new Float32BufferAttribute(colors,3))
  return g
}
function brasswork(){
  const pendant=mergeGeometries([
    turn([[0,-.265,.34],[.03,-.252],[.028,-.236,.27],[.05,-.224],[.058,-.192],[.046,-.173,.24],
      [.075,-.16,.78],[.104,-.153,1.19],[.136,-.114,.66],[.145,-.108,1.18],[.143,-.098,.35],
      [.162,-.092],[.165,-.072,1.32],[.144,-.057,.34],[.125,.017],[.133,.078],
      [.144,.092,.74],[.118,.112,.94],[.056,.133,.34],[.051,.157,.18],[.076,.177,.095],
      [.082,.226,.11],[.105,.238,.22],[.099,.256,.65],[.048,.271,.26],[.018,.3,.16]],16),
    turn([[.021,.286,.12],[.021,1.04,.09],[.044,1.052,.38],[.045,1.07,.56],
      [.023,1.096,.15],[.021,1.66,.09],[.05,1.68,.21],[.064,1.733,.23],[.09,1.761,.12],
      [.151,1.782,.29],[.152,1.808,.23],[.126,1.814,.08],[.126,1.871,.07]],8)
  ])
  const tube=new TubeGeometry(new CatmullRomCurve3([
    [.1,.013],[.207,.043],[.309,.177],[.364,.204],[.429,.193],[.482,.142],[.5,.068]
  ].map(([x,y])=>new Vector3(x,y,0))),12,.016,6)
  tube.setAttribute('color',new Float32BufferAttribute(new Float32Array(tube.attributes.position.count*3).fill(.69),3))
  const arm=mergeGeometries([tube,
    turn([[.027,-.03,.16],[.059,-.03,.63],[.06,-.009],[.045,-.003,.28],
      [.042,.058,.57],[.023,.069,.23],[.027,.085,.8],[.012,.087,.37]],8).translate(.5,0,0),
    turn([[.038,-.007,.29],[.04,.004,.86],[.03,.014,.4],[.017,.019,.19]],6)
      .rotateZ(-HALF+.226).translate(.127,.018,0)
  ])
  return {pendant,arm}
}
let metal:ReturnType<typeof brasswork>|undefined
const clearBulb=new LatheGeometry([[0,-.079],[.033,-.066],[.053,-.032],[.054,-.003],
  [.038,.037],[.023,.059],[.02,.089]].map(([x,y])=>new Vector2(x,y)),12)
const halo=new PlaneGeometry()

// Soft incandescent spill close to each bulb. Billboard a single
// instanced batch so a far fixture remains visible from any window.
export function lampGlow(b:Batch,d:number,x:number,y:number,size:number){
  const key='loop-640-glow'
  b.ownSign(key)
  if(!b.kit.has(key)){
    const map=canvasMap(128,128,p=>{
      const c=p.createRadialGradient(64,64,0,64,64,64)
      for(const [r,col] of [[0,'#fff2bfff'],[.092,'#ffdfa6e6'],[.21,'#ffbe715f'],[.48,'#ffb96621'],[1,'#ff974100']] as const)
        c.addColorStop(r,col)
      p.fillStyle=c;p.fillRect(0,0,128,128)
    })
    const glow=new MeshBasicMaterial({map:b.kit.keep(map),transparent:true,depthWrite:false,blending:AdditiveBlending})
    glow.onBeforeCompile=s=>{
      s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
        vec4 mvPosition = modelViewMatrix * instanceMatrix[3];
        mvPosition.xy += transformed.xy * length(instanceMatrix[0].xyz);
        mvPosition.z += .063;
        gl_Position = projectionMatrix * mvPosition;
      `)
    }
    b.kit.set(key,glow)
  }
  b.place(halo,key,d,x,y,size,size,1)
}

function chandelier(b:Batch,d:number){
  const x=vaultAxis,h=4.52,arms=4
  const {pendant,arm}=metal??=brasswork()
  b.place(pendant,brass,d,x,h,1,1,1,0xc69d65)
  for(let j=0;j<arms;j++){
    const angle=PI*2*(j+.25)/arms,c=Math.cos(angle),s=Math.sin(angle)/(1+x/hall.radius)
    b.place(arm,brass,d,x,h,1,1,1,0xb38b56,angle)
    const u=d+s*.5,v=x+c*.5
    b.place(clearBulb,'lamp',u,v,h-.083,1,1,1,0xffdc9d)
    lampGlow(b,u,v,h-.096,1.19)
  }
  b.face('reflection',d,3.199,floor+.012,3.512,4.47,0,0xffbb65,-HALF)
}

function cableBrackets(b:Batch,loop:CityHallLoop){
  // The empty peg racks lean out over the track. The surviving lines
  // hang in short catenaries just below the marble belt.
  const count=29,step=(loop.finish-loop.start)/count
  for(let i=0;i<count;i++){
    const d=loop.start+(i+.5)*step
    b.box('steel',d,trackWall+.135,1.59,.04,.624,.054,0x4d4036,0,0,-.39)
    b.box('steel',d,trackWall+.133,1.865,.257,.026,.041,0x534431)
    b.box('steel',d,trackWall+.053,1.988,.078,.252,.024,0x624839)
    for(let j=0;j<5;j++){
      // Keep even the most projecting peg head 2.20 m off the rail axis.
      const x=trackWall+.214-j*.038,y=1.815-j*.091
      b.box('steel',d,x+.045,y,.127,.029,.027,0x524436)
      b.rivet(d,x+.103,y,0x413428,0,.031,.043)
    }
  }
  for(const [x,y,sag,r] of [[.068,2.033,.04,.009],[.077,2.013,.069,.008],[.224,1.901,.03,.016]]){
    const corners=[[x-r,y],[x,y-r],[x+r,y],[x,y+r],[x-r,y]]
    for(let i=0;i<4;i++)b.ribbon('rubber',0x514236,count*4,(u,k)=>{
      const [xx,yy]=corners[i+k]
      const t=Math.abs(u*count-Math.floor(u*count)-.5)
      const slack=sag*(1+.19*Math.sin(1.91*Math.round(u*count)))
      return [b.coord(loop.start+u*step*count,trackWall+xx,yy-slack*4*t*(1-t)),k,u*count]
    })
  }
}

export function cityHallFittings(b:Batch,loop:CityHallLoop){
  b.ownSign(brass)
  if(!b.kit.has(brass))b.kit.set(brass,new MeshStandardMaterial({roughness:.49,metalness:.48,vertexColors:true}))
  // The hanging stems anchor in the masonry. The leaded lights are unobstructed.
  for(let i=0;i<hall.bays;i++)if(!hall.glass.includes(i))chandelier(b,loop.bay(i))
  tablets(b,loop)
  cableBrackets(b,loop)
  for(const i of [.88,5.35,9.32,13.73]){
    const d=loop.bay(i)
    b.box('steel',d,wall-.065,floor+.216,.128,.345,.227,0x63533f)
    b.box('column',d,wall-.132,floor+.213,.02,.244,.172,0x372e26)
    b.pole('steel',d,wall-.066,floor+.612,.021,.463,0x806b4f)
  }
  for(const [a,z] of [[loop.start,loop.bay(hall.stairs-.5)],[loop.bay(hall.stairs+.5),loop.finish]])
    b.sweep('rubber',a,z,[[wall-.09,floor+.12],[wall-.09,floor+.159],[wall-.05,floor+.159]],0x524230,1,.4)
}
