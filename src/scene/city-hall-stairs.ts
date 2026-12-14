import {mezzanine} from './city-hall-mezzanine.ts'
import {hall,type CityHallLoop} from '../nyc-city-hall.ts'
import {PI,type Batch} from './geometry.ts'
import type {CityHallTiles} from './nyc-terminal-faience.ts'
import {floor,grid,spring,stairHall,wall} from './city-hall-shapes.ts'
import {cityHallLetters} from './city-hall-inscription.ts'
import {checkedArch,lamp,reliefTile} from './city-hall-ceramic.ts'

const {front,half,rise,rim,first,tread,step,steps,top,left,radius,sill}=stairHall
const jade=0x30503c,ivory=0xf5e3b9,bronze=0x936d35

// In tangent coordinates the right-hand end of the inscription points
// back along the train. Use just the central ivory part of the name tile.
// The arched tablet has raised jade beads in place of the ochre border.
function tabletPoint(u:number,v:number){
  const a=(u-.5)*1.089,r=v*.532-.037
  return {d:-(half+r)*Math.sin(a),y:spring+(rise+r)*Math.cos(a)}
}
const faceU=(u:number)=>.5+(u-.5)*.958
const faceV=(v:number)=>.5+(v-.5)*.942
const name=grid(54,2,(a,b)=>{
  const u=.144+.712*a,v=.243+.514*b
  const {d,y}=tabletPoint(faceU(u),faceV(v))
  return [0,y,-d,u,v]
})

function inscriptionArch(b:Batch,t:CityHallTiles){
  const point=(u:number,v:number,h:number)=>{
    const {d,y}=tabletPoint(u,v)
    return b.coord(d,front-h,y)
  }
  b.ribbon(t.white,ivory,66,(u,k)=>[point(u,.1+.8*k,.034),u*1.83,.006+k*.068])
  b.place(name,t.name,0,front-.041,0,1,1,1)
  cityHallLetters(b,(u,v,h)=>point(faceU(u),faceV(v),.041+h))
  // Moulded surrounds, including the two arrow-shaped spandrels.
  const jadeBead=(a:number,c:number,z:number,e:number,steps=1)=>{
    const profile=[[-.018,.036,0x484531],[-.012,.059,0x48664b],
      [-.004,.064,0x8bad7e],[.004,.064,0x647f5c],[.012,.059,0x335744],[.018,.036]]
    const length=Math.hypot((z-a)*2.39,(e-c)*.53)
    for(let j=0;j+1<profile.length;j++)b.ribbon('paint',profile[j][2],steps,(u,k)=>{
      const [q,h]=profile[j+k]
      return [point(a+(z-a)*u+q*(c-e)*.53/length/2.39,c+(e-c)*u+q*(z-a)*2.39/length/.53,h),u,k]
    })
  }
  for(const s of [0,1]){
    const x=(q:number)=>s?1-q:q
    const h=(q:number)=>s?1-q:q
    jadeBead(0,h(.116),1,h(.116),62)
    jadeBead(.144,h(.228),.856,h(.228),54)
    jadeBead(x(.145),.122,x(.145),.878)
    jadeBead(x(.018),.116,x(.018),.884)
    jadeBead(x(.013),.106,x(.144),.5,8)
    jadeBead(x(.013),.894,x(.144),.5,8)
  }
  for(let i=0;i<10;i++){
    const x=faceU(.5+(i-4.5)*79/1024)
    b.ribbon('column',0x674c37,1,(u,k)=>[point(x+.0014*k,.254+.492*u,.043),u,k])
  }
}

function surround(b:Batch,t:CityHallTiles){
  const edge=hall.span/hall.bays/(2*hall.radius)
  const width=(wall+hall.radius)*Math.sin(edge)
  const arc=(a:number,r:number,x:number)=>b.coord((half+r)*Math.sin(a),x,spring+(rise+r)*Math.cos(a))
  // The arch is built up from wedge-shaped blocks, a thin moulding, and
  // two courses of glazed green voussoirs fanning out into the lunette.
  const fillet=(r:number,w:number,depth:number,color:number)=>{
    b.ribbon('paint',color,80,(u,k)=>[arc((u-.5)*PI,r+k*w,front-depth),u,k])
    b.ribbon('paint',color,80,(u,k)=>[arc((u-.5)*PI,r,front-depth+k*(depth+.022)),u,k,k?.54:1])
  }
  fillet(-.012,.036,.038,0x4f5a3e)
  fillet(.015,.011,.039,0xc3ae83)
  fillet(rim-.018,.048,.034,0x344639)
  fillet(rim-.011,.017,.038,0x75825b)
  const setting=(u:number,v:number,h:number)=>{
    const a=(u-.5)*PI
    const r=half+rim+.023+(width-half-rim-.023)*v
    const y=rise+rim+.023+(2.54-rise-rim-.023)*v
    return b.coord(r*Math.sin(a),front+.142*v-h,spring+y*Math.cos(a))
  }
  b.ribbon('column',0x73614a,88,(u,k)=>[setting(u,k,-.005),u,k])
  b.ribbon('column',0x6b5d49,64,(u,k)=>[arc((u-.5)*PI,k*rim,front+.002),u,k])
  for(let j=0;j<32;j++){
    const angle=(u:number)=>((j+u)/32-.5)*PI
    reliefTile(b,t,j%2?0xfdebc9:0xfff2d9,
      (u,v,h)=>arc(angle(u),v*rim,front-h),.012+(j%3)*.002,3)
    if([4,7,9,22,24,27].includes(j)){
      const r=rim/2,a=angle(.5)
      lamp(b,(half+r)*Math.sin(a),front-.139,spring+(rise+r)*Math.cos(a),true)
    }
  }
  const green=[0x667f4c,0x557248,0x657c42,0x526a3f,0x6b8248]
  for(let j=0;j<44;j++)for(let k=0;k<2;k++){
    const color=green[(j*3+k)%5]
    reliefTile(b,t,color,(u,v,h)=>setting((u+j)/44,(v+k)/2,h),.015+(j+k)%4*.002,2)
  }
  inscriptionArch(b,t)
  // Return the upper edge to the actual curved brick wall.
  b.ribbon(t.trim,0x576e4b,88,(u,k)=>{
    const a=(u-.5)*PI,d=width*Math.sin(a)
    const x=k?Math.sqrt((hall.radius+wall)**2-d*d)-hall.radius+.023:front+.132
    return [b.coord(d,x,spring+2.54*Math.cos(a)),u*4,k*.21]
  })
  for(const s of [-1,1]){
    const w=width-half
    const d=s*(half+w/2)
    b.box(t.wall,d,front+.368,(floor+spring)/2,.721,spring-floor,w,0xdcb386)
    b.box(t.stone,d,front+.32,spring-.084,.766,.162,w+.04,0xffefce)
    b.box(t.stone,d,front+.021,spring-.015,.227,.038,w+.063,0xffefce)
    b.box('column',d,front+.016,spring-.168,.128,.012,w+.038,0x49301d)
    b.box('column',s*(half+.019),front+.091,floor+.533,.356,1.066,.076,0x38352d)
  }
}

function stairSides(b:Batch,t:CityHallTiles,s:number,barrel:number){
  const ceiling=(x:number)=>spring+(sill-spring)*Math.max(0,x-barrel)/(left-barrel)
  const climb=(x:number)=>floor+(x-first)*step/tread
  const side=(x:number,y:number,h:number)=>b.coord(s*(half-h),x,y)
  // Long vertical tiles in running bond, cut to the climbing barrel.
  // Small patches of missing glaze expose the old mortar on one side.
  const cols=22,base=(x:number)=>climb(x)+.198
  const width=(left-front)/cols
  b.ribbon('column',0x6f5e47,cols,(u,k)=>{
    const x=front+(left-front)*u
    return [side(x,k?ceiling(x)+.06:climb(x)-.087,-.005),u,k]
  })
  for(let i=0;i<cols;i++){
    const x0=front+i*width,x1=x0+width
    for(let j=0;j<10;j++){
      const low=floor+(j-i%2*.5)*.293,high=low+.293
      if(high<=base(x0)||low>=ceiling(x1))continue
      const chipped=s===-1&&[31,51,62,82].includes(i*10+j)
      if(chipped)continue
      reliefTile(b,t,(i+2*j)%5===0?0xf8e1bf:0xfff3d8,(u,v,h)=>{
        const x=x0+width*u
        const edge=(y:number)=>Math.min(ceiling(x)+.013,Math.max(base(x),y))
        return side(x,edge(low)*(1-v)+edge(high)*v,h)
      },.008+(3*i+j)%4*.001)
    }
  }
  for(const [y0,y1,h,color] of [[-.04,.224,.034,0x483e38],[.224,.245,.048,0x887560]])
    b.ribbon('column',color,1,(u,k)=>{
      const x=front+(left-front)*u
      return [side(x,climb(x)+(k?y1:y0),h),u,k]
    })
  // Polished rail, turned ends and independent brackets with wall plates.
  const rail=(x:number)=>side(x,climb(x)+.941,.129)
  const a=first-.106,z=left-.065
  b.rod('steel',rail(a),rail(z),.034,0xafa08a)
  for(const x of [a,z]){
    const y=climb(x)+.941,end=x===a?-.102:.101
    b.rod('steel',rail(x),side(x+end,y,.129),.034,0x958572)
    b.rod('steel',side(x+end,y,.129),side(x+end,y,.017),.032,0x8d7e6c)
  }
  for(let i=0;i<4;i++){
    const x=first+.063+i*(left-first-.163)/3,y=climb(x)+.831
    b.rod('steel',side(x,y-.049,.002),side(x,y-.049,.049),.075,0x665242)
    b.rod('steel',side(x,y-.049,.049),side(x,y,.129),.022,bronze)
    b.rod('steel',side(x,y,.129),rail(x),.021,bronze)
    b.rod('steel',rail(x-.026),rail(x+.026),.038,0x685337)
  }
  const bound=(u:number)=>s*(half+(radius-half)*u)
  b.ribbon(t.wall,0xe6b590,1,(u,k)=>[b.coord(bound(u),left,top+k*(sill-top)),u,k*.56])
  b.box(t.stone,bound(.5),left+.013,sill-.079,.069,.163,radius-half)
  b.box('paint',bound(.5),left+.031,sill+.062,.068,.12,radius-half,jade)
}

function staircase(b:Batch,t:CityHallTiles){
  for(let i=0;i<steps;i++){
    const x=first+i*tread,y=floor+(i+1)*step
    b.box('cement',0,x+tread/2,y-.098,tread+.006,.196,half*2,0x514942)
    b.box('rubber',0,x+.008,y-.081,.029,.143,half*2-.036,0x332f29)
    b.box('steel',0,x+.015,y-.008,.076,.023,half*2-.036,0xaaa094)
    for(const d of [-1.82,-1.27,-.68,0,.68,1.27,1.82])
      b.pole('steel',d,x+.038,y+.003,.009,.007,0x655b4c)
    for(const u of [.064,.086,.108])b.box('grime',0,x+u,y+.002,.012,.005,half*2-.081,0x5f5349)
  }
  // A checkerboard return beneath the arch. The barrel beyond climbs
  // with the stair to the higher spring line of the mezzanine.
  checkedArch(b,t,42,(u,v,h)=>{
    const a=(u-.5)*PI
    return b.coord((half-h)*Math.sin(a),front-.03+v*.545,spring+(rise-h)*Math.cos(a))
  })
  const barrel=front+.501
  b.ribbon(t.dome,0xffdeb5,46,(u,k)=>{
    const a=(u-.5)*PI
    return [b.coord(half*Math.sin(a),barrel+(left-barrel)*k,spring+(sill-spring)*k+rise*Math.cos(a)),u,k]
  })
  for(const s of [-1,1])stairSides(b,t,s,barrel)
}

// The stair hall has straight walls. Run it in a tangent frame at the
// middle of the glazed bay instead of curving each step with the track.
export function cityHallStairs(b:Batch,loop:CityHallLoop,tiles:CityHallTiles){
  const p=b.frame(loop.bay(hall.stairs))
  b.onRail(d=>({...p,x:p.x+d*p.dx,z:p.z+d*p.dz}),()=>{
    surround(b,tiles)
    staircase(b,tiles)
    mezzanine(b,tiles)
  })
}
