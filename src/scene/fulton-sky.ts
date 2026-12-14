// The reflector is suspended between the lower balconies and a tilted
// compression ring. Both cable families follow the changing waist, so the
// openings stay diamonds when viewed from the side as well as from below.
import {BufferGeometry,Float32BufferAttribute,MeshBasicMaterial,Vector3} from 'three'
import {PI,HALF,tint,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {prefs} from '../preferences.ts'
import {SolarClock} from './solar.ts'
import {box,corners,line,run,skin,type XY} from './hub-room.ts'
import {label,plate} from './union-signs.ts'
import {outsideRadius,radial} from './fulton-center.ts'
import {cross,grade,hub,middle,type Plan} from './fulton-plan.ts'

const count=56
const levels=19
const radius=16.15/2
const top=29.835
const tilt=.277
const glass='fulton-oculus'
const metal='fulton-reflector'
const curtain='fulton-curtain'
const steel=0x989695
const lip=0x878381
const floorA=5.441,floorB=10.314
const clocks=new WeakMap<Batch,SolarClock>()

function lacquer(b:Batch){
  if(!b.kit.has(metal)){
    const map=b.kit.keep(canvasMap(144,192,(c,w,h)=>{
      c.fillStyle='#f4f4f5';c.fillRect(0,0,w,h)
      for(let j=0;j<36;j++)for(let i=0;i<26;i++){
        c.fillStyle='#9da7ad'
        c.beginPath();c.arc(3+i*5.5+(j%2)*2.75,2+j*5.3,1.53,0,2*PI);c.fill()
      }
    }))
    b.kit.set(metal,new MeshBasicMaterial({map,vertexColors:true}))
  }
  b.ownSign(metal)
  const points:number[]=[],uv:number[]=[],color:number[]=[],indices:number[]=[]
  function node(i:number,j:number){
    const a=PI*i/count,t=j/levels
    const lower=floorA+.065+(floorB-floorA)*(.5+.5*Math.cos(a))
    const bow=Math.sin(PI*t)
    const r=outsideRadius+(radius-outsideRadius)*t-bow*(3.171+.699*Math.cos(a))
    const u=r*Math.sin(a)
    const v=r*Math.cos(a)*(1+(Math.cos(tilt)-1)*t)-bow*1.024
    const h=lower+(top+radius*Math.sin(tilt)*Math.cos(a)-lower)*t
    return b.coord(hub+u,-middle-v,h)
  }
  const vec=new Vector3()
  for(let j=1;j<levels;j++)for(let i=j%2;i<2*count;i+=2){
    const pos=[node(i,j-1),node(i+1,j),node(i,j+1),node(i-1,j)]
    const origin=node(i,j)
    const k=points.length/3
    // Small gaps around each independent sheet reveal the cable web
    // and the shadow of the deep frustoconical wall outside it.
    const t=j/levels,a=PI*i/count
    const sun=.797+.286*Math.sin(a*1.5-t*4.756)+.133*Math.cos(6.519*t-a*3.91)+
      .251*Math.sin(i*11.142+j*7.719)
    const tinting=tint(Math.sin(a-t*PI)<.32?0xfff5e8:0xdceeff,sun)
    for(const [index,p] of pos.entries()){
      vec.lerpVectors(origin,p,.931)
      points.push(vec.x,vec.y,vec.z)
      const c=(index===0?.672:index===3?.831:1.17)
      color.push(tinting.r*c,tinting.g*c,tinting.b*c)
    }
    uv.push(.5,0,1,.5,.5,1,0,.5)
    indices.push(k,k+1,k+2,k,k+2,k+3)
    // The two strands in each cable pair read together at platform
    // distance. Use a single section for each span and a solid clamp.
    for(const end of [pos[1],pos[3]])b.rod('steel',pos[0],end,.009,steel,.017)
    if(j===levels-1)for(const end of [pos[1],pos[3]])b.rod('steel',end,pos[2],.009,steel,.017)
    b.block('steel',pos[0].x,pos[0].y,pos[0].z,.127,.098,.105,0x4d4a45)
  }
  const geom=new BufferGeometry()
  geom.setAttribute('position',new Float32BufferAttribute(points,3))
  geom.setAttribute('color',new Float32BufferAttribute(color,3))
  geom.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geom.setIndex(indices)
  geom.computeBoundingSphere()
  b.ownMesh(geom,b.kit.material(metal))
  // The shaded outside lining remains behind the gaps right up to the
  // inclined skylight, including views straight up from the lower level.
  const at=(a:number,r:number,h:number)=>b.coord(hub+Math.sin(a)*r,-middle-Math.cos(a)*r,h)
  const eave=(a:number,r:number)=>b.coord(hub+Math.sin(a)*r,-middle-Math.cos(a)*r*Math.cos(tilt),
    top+r*Math.cos(a)*Math.sin(tilt))
  for(let i=0;i<count;i++){
    const a=(i+.5)*2*PI/count
    const point=node(i*2,0)
    const k=2*PI*i/count
    const base=at(k,outsideRadius+1.602,Math.cos(k)>0?floorB:floorA)
    b.rod('steel',point,base,.082,0xb9b7ae,.113)
    const angle=PI*2/count
    b.rod('paint',eave(k,radius),eave(k+angle,radius),.166,lip)
    b.rod('chrome',eave(k,radius-.12),eave(k+angle,radius-.12),.048,steel)
    const r=outsideRadius+1.463,x=r*Math.sin(a),v=r*Math.cos(a)
    const width=2*r*Math.tan(PI/count)+.026
    b.box('base',hub+x,-middle-v,21.92,width,18.769,.241,0xb9b4ac,HALF-a)
    b.box('steel',hub+x,-middle-v,21.945,.073,18.739,.379,0x999997,HALF-a)
    // Inclined metal cheeks stop at the glazing frame.
    const l=eave(a,radius+.112),r2=at(a,r+.079,29.169)
    b.rod('base',l,r2,.147,0x8e8983,width)
  }
}

// Blue sky through an inclined, orthogonal glazing grid. The solar
// clock modulates the sky, reflected panels and street glazing together.
function skylight(b:Batch){
  if(!b.kit.has(glass)){
    const sky=canvasMap(512,512,(p,w,h)=>{
      const g=p.createRadialGradient(w*.66,h*.34,18,w*.54,h*.42,w*.66)
      g.addColorStop(0,'#fffffd');g.addColorStop(.321,'#add7fc')
      g.addColorStop(.782,'#4384c3');g.addColorStop(1,'#3263a4')
      p.fillStyle=g;p.fillRect(0,0,w,h)
      for(let i=0;i<42;i++){
        p.fillStyle='#ffffff12'
        p.beginPath();p.ellipse((177+i*463)%568,101+31*Math.sin(1.11*i)+i*8.2,
          26+16*Math.cos(5.669*i),7+5*Math.sin(.522*i),-.113,0,PI*2);p.fill()
      }
    })
    b.kit.sign(glass,sky,1.66)
    b.kit.material(glass).fog=false
  }
  b.ownSign(glass)
  const grid=(u:number,v:number,h=0)=>b.coord(hub+u,-middle-v*Math.cos(tilt),top+v*Math.sin(tilt)+h)
  const corners=[grid(0,0,.067)]
  for(let i=0;i<=count;i++){
    const a=i*2*PI/count
    corners.push(grid(Math.sin(a)*radius,Math.cos(a)*radius,.067))
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(corners.flatMap(x=>[x.x,x.y,x.z]),3))
  geo.setAttribute('uv',new Float32BufferAttribute([.5,.5,...corners.slice(1).flatMap((_,i)=>
    [.5+.5*Math.sin(i*2*PI/count),.5+.5*Math.cos(i*2*PI/count)])],2))
  geo.setIndex(Array.from({length:count},(_,i)=>[0,i+1,i+2]).flat())
  b.ownMesh(geo,b.kit.material(glass))
  for(let i=-7;i<=7;i++){
    const u=i*1.022,v=Math.sqrt(radius*radius-u*u)
    b.rod('base',grid(u,-v),grid(u,v),.045,steel,.071)
    b.rod('base',grid(-v,u),grid(v,u),.041,steel,.071)
    if(i%3===0)b.rod('paint',grid(u,-v,-.081),grid(u,v,-.081),.096,lip,.117)
  }
}

function facade(b:Batch){
  if(!b.kit.has(curtain))b.kit.sign(curtain,canvasMap(960,512,(p,w,h)=>{
    const grad=p.createLinearGradient(0,0,0,h)
    grad.addColorStop(0,'#aabed3');grad.addColorStop(.5,'#d0dde0');grad.addColorStop(1,'#7d7972')
    p.fillStyle=grad;p.fillRect(0,0,w,h)
    for(let k=0;k<5;k++){
      const x=k*218-76,y=k*97%184-88
      p.fillStyle=['#b7b3a7','#ad9e90','#888a87','#b4b1a8','#9ba09b'][k]
      p.fillRect(x,y,211,479)
      for(let j=0;j<11;j++){
        const v=y+j*39
        p.fillStyle='#ded9ca';p.fillRect(x,v,211,5)
        for(let i=0;i<6;i++){
          const d=x+13+32*i
          p.fillStyle=(i*7+j*11+k)%5?'#4f5c65':'#6f787b'
          p.fillRect(d,v+12,24,23);p.fillStyle='#bdc3c2';p.fillRect(d,v+18,24,2)
        }
      }
    }
    p.fillStyle='#3a4147';p.fillRect(0,422,w,35)
    for(let x=0;x<w;x+=56){
      p.fillStyle='#aba496';p.fillRect(x,419,7,38)
      p.fillStyle='#e9e5d8';p.fillRect(x+9,431,41,6)
    }
  }),1.16)
  b.ownSign(curtain)
  b.kit.material(curtain).fog=false
}

function perimeter(state:Plan,b:Batch,a:XY,z:XY,windows:boolean){
  line(state,b,a,z,grade,length=>{
    const height=15.328
    if(windows){
      b.face(curtain,length*.5,.288,height*.5,length+.63,height+.556,-HALF)
      b.box('glass',length*.5,.04,height*.5,.043,height,length,0xcbe0ec)
    }else{
      b.box('base',length*.5,.151,height*.5,.26,height,length,0x74422d)
    }
    const n=Math.round(length/(windows?1.912:3.338))
    for(let i=0;i<=n;i++){
      const d=i*length/n
      b.box('steel',d,-.101,height*.5,.245,height,.134,0x514e4a)
      if(windows&&i%4===1)b.pole('paint',d,-.399,height*.5,.244,height,0xc3bfb7)
      if(i<n&&!windows)for(let j=0;j<3;j++){
        const y=j*4.979+2.242,x=d+length/n*.5
        b.box('base',x,-.121,y,.264,4.384,length/n-.343,0x985234)
        b.box('base',x,-.214,y,.124,3.022,length/n-1.042,0x1f2c34)
        b.box('chrome',x,-.289,y,.054,3.026,.075,steel)
        b.box('paint',x,-.297,y-1.513,.193,.132,length/n-.836,0xb49376)
        for(const k of [-1,1])b.box('base',x+k*(length/n*.5-.269),-.23,y,
          .466,4.96,.45,0xb36d49)
      }
    }
    for(const y of [1.016,3.627,floorA,7.774,floorB,12.565,14.94])
      b.box('steel',length/2,-.113,y,.288,.114,length,0x716c62)
    if(!windows){
      const text=plate(b,'fulton-corbin',1024,168,(c,w,h)=>{
        c.fillStyle='#28211f';c.fillRect(0,0,w,h)
        label(c,'C O R B I N   B U I L D I N G',w/2,h/2,73,w-61,'#e0cfa2','center',400)
      })
      b.face(text,length/2,-.479,3.819,4.926,.81,-HALF)
    }
  })
}

export function pavilion(state:Plan,b:Batch){
  const p=box(cross(grade),-121.69,-73.971,9.413,63.048)
  const points=corners(p)
  facade(b)
  // Looking from inside the pavilion, positive cross is outside.
  for(let i=0;i<4;i++)perimeter(state,b,points[(i+1)%4],points[i],i!==2)
  for(const y of [floorA,floorB,15.331]){
    const radius=outsideRadius+(y===floorA?.373:y===floorB?.635:1.214)
    skin(state,b,points,grade+y,[],false,1,[radial(radius)])
    skin(state,b,points,grade+y-.469,[],true,1,[radial(radius)])
    run(state,b,cross(grade+y),()=>{
      for(let i=0;i<count;i++){
        const angle=(i+.5)*2*PI/count
        const x=Math.sin(angle),v=Math.cos(angle),w=radius*2*Math.tan(PI/count)
        const d=(r:number)=>hub+r*x
        const off=(r:number)=>-middle-r*v
        const a=HALF-angle
        b.box('paint',d(radius),off(radius),-.243,w+.043,.496,.302,0xaaa79d,a)
        b.box('strip',d(radius-.142),off(radius-.142),-.422,w+.029,.052,.112,0xfef5e1,a)
        if(y>floorB)continue
        b.box('glass',d(radius),off(radius),.6,w+.012,1.175,.046,0xbae4e9,a)
        b.box('chrome',d(radius),off(radius),1.215,w+.017,.064,.087,0xb5ad9b,a)
        b.pole('chrome',d(radius),off(radius),.6,.034,1.235,steel)
        if(i%4===0){
          const r=radius+2.082
          b.pole('paint',d(r),off(r),2.386,.212,4.831,0xa5a39d)
          b.pole('chrome',d(r),off(r),.291,.265,.601,steel)
        }
      }
    })
  }
  run(state,b,p.axis,()=>{
    lacquer(b)
    skylight(b)
    for(const u of [p.a+2,p.z-2])for(const v of [12.413,p.r-4.031]){
      b.pole('paint',u,v,2.741,.412,5.511,0xb2b2aa)
      b.pole('steel',u,v,.271,.436,.542,steel)
      state.blocks.push(box(p.axis,u-.429,u+.429,v-.429,v+.429))
    }
  })
  clocks.set(b,new SolarClock())
  lightPavilion(b,0)
}

export function lightPavilion(b:Batch,elapsed:number){
  const clock=clocks.get(b)
  if(!clock)return
  const {skyLight:s,twilight:t}=clock.sample(prefs.light,elapsed)
  b.kit.material(glass).color.setRGB(.034+s*1.639+t*.814,.052+s*1.644+t*.41,.09+s*1.678+t*.285)
  b.kit.material(curtain).color.setScalar(.066+s*1.191+t*.153)
  b.kit.material(metal).color.setRGB(.31+s*1.11+t*.4,.319+s*1.109+t*.215,.362+s*1.132+t*.161)
}
