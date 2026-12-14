// Four groups of eleven 65-inch portrait displays in the 41 Street
// passageway. A single texture feeds the entire wall. One static spot
// lasts fifteen simulation seconds, including while a train is stopped.
import {BufferGeometry,Float32BufferAttribute} from 'three'
import {HALF,random,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import type {Ctx} from './nyc-sign-graphics.ts'

const key='times-41-wall',panes=11,cell=216,height=384,width=panes*cell
const diagonal=65*.0254,screenWidth=diagonal*9/Math.hypot(9,16),screenHeight=screenWidth*16/9
const step=.93

// Original seasonal travel campaigns. The strips continue across the
// bezels. Titles stay inside the central and outer screens of each group.
const campaigns=[
  ['THE|CATSKILLS','A WEEKEND|UPSTATE','#ec9487','#ffefd9','#f7a383','#9f362f'],
  ['MIDTOWN|NIGHTS','CITY|LIGHTS','#360d54','#ef5682','#ffb360','#18103d'],
  ['CONEY|ISLAND','THE|BOARDWALK','#1481a5','#c1f4da','#ffd958','#054274'],
  ['LAKE|PLACID','MOUNTAIN|TRAILS','#627cb9','#ffdccb','#e78a63','#324788'],
  ['ON|BROADWAY','AFTER|DARK','#1c175e','#4b83b8','#fede6a','#0d153b'],
  ['ROCKAWAY|BEACH','ATLANTIC|WAVES','#ec676e','#ffe4b1','#f77c6c','#0f6381'],
  ['BEAR|MOUNTAIN','HUDSON|VALLEY','#d57352','#fff8ba','#fdc365','#863e30'],
  ['LOWER|MANHATTAN','RIVER|VIEWS','#10304b','#099793','#ffc17b','#102848'],
  ['THE|HAMPTONS','LONG|ISLAND','#98beed','#fcdfda','#df7862','#1e698d'],
  ['THE|ADIRONDACKS','NORTH|COUNTRY','#628da5','#d4e7e0','#6aabab','#153854'],
  ['BROOKLYN|HEIGHTS','THE|PROMENADE','#621557','#db7042','#f5e35d','#321d42'],
  ['MONTAUK|POINT','OCEAN|BREEZE','#5ec6c4','#fff6ce','#fe8a68','#083456']
]
function artwork(p:Ctx,index:number){
  const [title,detail,sky,paper,sun,ink]=campaigns[index]
  const rng=random(3210+index),city=index%3===1,sea=index%3===2
  const gradient=p.createLinearGradient(0,0,0,height)
  gradient.addColorStop(0,sky);gradient.addColorStop(.61,paper);gradient.addColorStop(1,sun)
  p.fillStyle=gradient;p.fillRect(0,0,width,height)
  const disk=(x:number,y:number,r:number,color:string)=>{
    p.fillStyle=color;p.beginPath();p.arc(x,y,r,0,2*Math.PI);p.fill()
  }
  disk(cell*(sea?7.87:3.36),125,76,city?sun:'#fff4cb')
  // Thin lit clouds against a broad gradient sky.
  for(let j=0;j<104;j++){
    const x=rng()*width,y=43+rng()*166
    p.fillStyle='#fff2dc24';p.beginPath()
    p.ellipse(x,y,9+97*rng(),1+5*rng(),.015,0,Math.PI*2);p.fill()
  }
  if(city){
    for(let j=0;j<2;j++){
      for(let x=-5;x<width;){
        const w=19+Math.floor(rng()*57),y=106+j*74+rng()*115
        p.fillStyle=j?ink:sky
        p.fillRect(x,y,w,height-y);p.fillRect(x+w*.19,y-9,w*.52,15)
        if(rng()<.38)p.fillRect(x+w*.55,y-26,2,31)
        for(let a=x+3;a<x+w-5;a+=8)for(let v=y+6;v<height-4;v+=11){
          if(rng()<.46)continue
          p.fillStyle=rng()<.6?sun:paper;p.fillRect(a,v,4,5)
        }
        x+=w
      }
    }
    // Spire and stepped crown silhouetted against the sun.
    const at=cell*3.37
    p.fillStyle=ink;p.fillRect(at-2,21,4,201)
    for(let j=0;j<6;j++){
      const w=8+10*j
      p.fillStyle=ink;p.fillRect(at-w/2,58+j*18,w,253-j*18)
      for(let i=-j;i<=j;i++){
        p.fillStyle=sun;p.fillRect(at+i*4,63+j*18,2,10)
      }
    }
  }else{
    for(let j=0;j<9;j++){
      const phase=rng()*14
      p.fillStyle=j===8?ink:j<4?sun:sea?sky:ink
      p.globalAlpha=.17+.061*j
      p.beginPath();p.moveTo(0,height)
      for(let i=0;i<=width+3;i+=3){
        const t=i/(sea?96:165)+phase
        const relief=sea?5*Math.sin(3*t)+3*Math.cos(t)+rng()*1.8:
          42*Math.sin(t)+19*Math.cos(3.4*t)+5*Math.sin(11.1*t)+rng()*6
        p.lineTo(i,(sea?203+j*17:123+j*30)+relief)
      }
      p.lineTo(width,height);p.closePath();p.fill()
    }
    p.globalAlpha=1
    if(sea){
      for(let j=0;j<410;j++){
        p.fillStyle='#fff3d48c'
        p.fillRect(width*rng(),207+166*rng(),3+41*rng(),.7+1.36*rng())
      }
      // Wheel and cabins at the shoreline.
      const x=cell*2.42,y=172,r=107
      p.strokeStyle=ink;p.lineWidth=4;p.beginPath();p.arc(x,y,r,0,2*Math.PI);p.stroke()
      for(let j=0;j<20;j++){
        const a=j*Math.PI/10,l=x+r*Math.sin(a),v=y+r*Math.cos(a)
        p.lineWidth=1.4;p.beginPath();p.moveTo(x,y);p.lineTo(l,v);p.stroke()
        disk(l,v,6,j%2?ink:sun)
      }
      p.lineWidth=7;p.beginPath();p.moveTo(x-45,304);p.lineTo(x,y);p.lineTo(x+45,304);p.stroke()
      p.fillStyle=ink;p.fillRect(x-182,302,375,10)
      for(let j=-5;j<=5;j++)p.fillRect(x+32*j,307,4,77)
    }
  }
  for(const i of [0,5,10]){
    const x=i*cell+cell/2
    p.save()
    const words=(i===5?detail:title).split('|')
    const shade=p.createLinearGradient(0,65,0,240)
    shade.addColorStop(0,'#ffffff00');shade.addColorStop(.48,city?ink+'b0':'#fff6df70')
    shade.addColorStop(1,'#ffffff00');p.fillStyle=shade;p.fillRect(i*cell,65,cell,175)
    p.textAlign='center';p.textBaseline='middle'
    p.fillStyle=city?'#fffce5':ink
    p.font='900 55px "Helvetica Neue",Arial,sans-serif'
    p.fillText(words[0],x,122,cell-24)
    p.fillText(words[1],x,176,cell-24)
    p.fillStyle=ink;p.fillRect(i*cell,330,cell,54)
    p.fillStyle='#fff8e8';p.font='700 19px Georgia,serif'
    p.fillText('New York',x,349,cell-18)
    p.font='600 9px Arial,sans-serif';p.fillText('T H E    T R A V E L    I S S U E',x,369,cell-25)
    p.restore()
  }
}

// Each housing has its own gap, but the image group is one instanced
// mesh. UVs split the artwork into 11 slices independent of frame depth.
function ribbon(){
  const points:number[]=[],uv:number[]=[],indices:number[]=[]
  for(let i=0;i<panes;i++){
    const c=(i-5)*step,a=c-screenWidth/2,z=c+screenWidth/2,y=screenHeight/2
    points.push(a,-y,0,z,-y,0,z,y,0,a,y,0)
    const u=i/panes,l=(i+1)/panes,j=i*4
    uv.push(u,0,l,0,l,1,u,1);indices.push(j,j+1,j+2,j,j+2,j+3)
  }
  const mesh=new BufferGeometry()
  mesh.setAttribute('position',new Float32BufferAttribute(points,3))
  mesh.setAttribute('uv',new Float32BufferAttribute(uv,2))
  mesh.setIndex(indices);mesh.computeVertexNormals()
  return mesh
}
const strip=ribbon(),slots=new WeakMap<object,number>()

export function passagePanels(b:Batch,at:(u:number)=>number,x:(v:number)=>number,h:(u:number)=>number,north:number){
  b.ownSign(key)
  if(!b.kit.has(key)){
    const tex=canvasMap(width,height,p=>artwork(p,0))
    slots.set(tex,0)
    b.kit.sign(key,tex,1.25)
  }
  for(let row=0;row<4;row++){
    const center=-171+(row-1.5)*13.271
    const side=x(3.015),y=h(center)+1.414
    b.box('steel',at(center),side+north*.026,y,.052,.615,step*10.67,0x3d4143)
    for(let j=-5;j<=5;j++){
      const d=at(center+j*step)
      b.box('rubber',d,side+north*.085,y,.101,screenHeight+.079,screenWidth+.061,0x1f2328)
      b.box('steel',d,side+north*.137,y+screenHeight/2+.017,.009,.017,.112,0x818585)
      b.box('light',d,side+north*.137,y-screenHeight/2-.013,.006,.005,.008,0x4bc889)
    }
    b.place(strip,key,at(center),side+north*.141,y,1,1,1,0xffffff,north*HALF)
  }
}

export function updatePassage(b:Batch,elapsed:number){
  if(!b.kit.has(key))return
  const tex=b.kit.material(key).map!
  const slot=Math.floor(Math.max(0,elapsed)/15)%campaigns.length
  if(slots.get(tex)===slot)return
  const canvas=tex.image as HTMLCanvasElement
  artwork(canvas.getContext('2d')!,slot)
  tex.needsUpdate=true
  slots.set(tex,slot)
}
