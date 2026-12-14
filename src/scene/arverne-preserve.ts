import * as T from 'three'
import {random,tint} from './geometry.ts'
import {tree} from './streetscape.ts'
import {canvasMap} from './materials.ts'
import {accent} from './shore-finish.ts'
import {coast} from './arverne-coast.ts'
import {duneHeight} from './arverne-shore.ts'
import {ShoreBatch,type Path} from './arverne-surfaces.ts'

// Trail nodes traced at junctions and breaks of curvature in the ortho.
const trails:Path[]=[
  [[17470,15927],[17552,15945],[17643,15908],[17684,15934],[17716,15944],[17748,15898],
    [17777,15887],[17809,15897],[17831,15890],[17866,15901],[17894,15888],[17915,15878],
    [17954,15873],[17992,15885],[18017,15882],[18034,15865],[18059,15856],[18076,15846],[18094,15846],[18114,15850]],
  [[17712,15866],[17705,15898],[17716,15944],[17718,15996]],
  [[17899,15842],[17905,15863],[17915,15878],[17937,15912],[17933,15947],[17932,15979]],
  [[17937,15912],[17966,15895],[17992,15885]],
  [[18034,15865],[18037,15850],[18049,15855],[18059,15856]],
  [[18104,15814],[18114,15849],[18112,15878],[18114,15905],[18123,15943],[18126,15956]],
  [[18112,15889],[18136,15892],[18156,15890],[18154,15843],[18123,15842],[18112,15846]],
  [[18126,15944],[18087,15953],[18078,15961]]
]
function onPath(x:number,z:number,tolerance:number){
  for(const nodes of trails)for(let i=1;i<nodes.length;i++){
    const [a,c]=nodes[i-1],dx=nodes[i][0]-a,dz=nodes[i][1]-c
    const t=T.MathUtils.clamp(((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz),0,1)
    if((x-a-t*dx)**2+(z-c-t*dz)**2<tolerance*tolerance)return true
  }
  return false
}
const grass=new T.PlaneGeometry(1,1).translate(0,.5,0)
const tuft='arverne-beachgrass'
// American beachgrass grows in low, dense patches. Draw the straw tips
// as finer strands over a darker, continuous tangle of stems. Keeping
// that mass opaque survives mip filtering across the avenue.
function marram(b:ShoreBatch){
  if(!b.kit.has(tuft)){
    const map=canvasMap(384,192,(g,w,h)=>{
      const rng=random(207)
      for(let i=0;i<821;i++){
        const u=rng(),t=Math.pow(Math.sin(Math.PI*u),.28),x=w*(.05+.84*u)
        const top=h*(1-t*(.38+.61*rng())*(.85+.12*Math.cos(.19*x)+.13*Math.sin(.073*x)))
        const length=h-top,slope=rng()*47-16
        const color=tint(i%5?0xd6cd87:0x8e945c,.43+.72*rng())
        g.strokeStyle='#'+color.getHexString();g.lineWidth=.68+rng()*1.68
        g.beginPath();g.moveTo(x,h);g.quadraticCurveTo(x,h-length*.74,x+slope*t,top);g.stroke()
      }
      const shade=g.createLinearGradient(0,0,0,h)
      shade.addColorStop(.16,'#ffffff22');shade.addColorStop(.45,'#5b693600')
      shade.addColorStop(.98,'#231609b0')
      g.globalCompositeOperation='source-atop';g.fillStyle=shade;g.fillRect(0,0,w,h)
    })
    b.kit.set(tuft,new T.MeshStandardMaterial({map:b.kit.keep(map),alphaTest:.34,roughness:.93}))
  }
  b.ownSign(tuft)
}
function scrubCrown(tile:number){
  const g=new T.PlaneGeometry(),uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,tile*.5+.006+.488*uv.getX(i),.628+.366*uv.getY(i))
  return g
}
const scrub=[scrubCrown(0),scrubCrown(1)]
const matrix=new T.Object3D()
function plant(b:ShoreBatch,x:number,z:number,h:number,shrub:boolean,rng:()=>number){
  const yaw=rng()*Math.PI,width=(2.36+rng()*2.51)*h
  const y=duneHeight(x,z)-.28
  if(h>1.36)b.shade(x,y+.365,z,width*.91,width*.72,yaw)
  matrix.position.set(x,y,z)
  matrix.scale.set(width,h*.86,width)
  for(let j=0;j<2;j++){
    matrix.rotation.y=yaw+j*Math.PI*.5;matrix.updateMatrix()
    b.add(grass,tuft,matrix.matrix,tint(shrub?0xccdeab:0xfff7d1,.81+.61*rng()))
  }
}

function bush(b:ShoreBatch,x:number,y:number,z:number,width:number,h:number,rng:()=>number){
  const yaw=rng()*Math.PI,shape=scrub[rng()>.56?1:0]
  b.shade(x,y+.103,z,width*1.06,width*.81,yaw)
  matrix.position.set(x,y+h*.145,z)
  matrix.scale.set(width,h,width)
  const color=tint(0xc8cebd,.48+.54*rng())
  for(let k=0;k<2;k++){
    matrix.rotation.y=yaw+k*Math.PI*.5;matrix.updateMatrix()
    b.add(shape,'cityTree',matrix.matrix,color)
  }
}

function reserveTrees(b:ShoreBatch){
  const rng=random(39742)
  const natural=(x:number,z:number)=>x<18108||x>18177&&x<18421&&z>15891||
    x>=18421&&z>15798&&z<15832&&x<18800||x>18421&&z>15865&&x<18793
  if(b.kit.has('cityTree'))for(let i=0;i<1560;i++){
    const x=17383+1021*rng(),road=coast(x,1),depth=coast(x,2)-road
    const t=rng(),z=road+4+t*(depth-33)
    if(!natural(x,z)||onPath(x,z,3.03))continue
    const patch=Math.sin(.059*x+.053*z)+1.23*Math.cos(.129*x-.096*z)+.48*Math.sin(.23*z+.017*x)
    if(patch<-.19||t>.72&&rng()<.74)continue
    const h=Math.max(2.7,(4.14+3.06*rng()+patch)*(1-.46*t))
    const y=duneHeight(x,z)
    tree(b,x,y-1.2,z,h,rng,false,h*1.39)
    b.shade(x,y+.09,z,h*1.47,h*1.64,x)
  }
  if(b.kit.has('cityTree'))for(let i=0;i<2550;i++){
    const x=17437+1323*rng(),road=coast(x,1),depth=coast(x,2)-road
    const t=rng(),z=road+3+t*(depth-27)
    if(!natural(x,z)&&z<coast(x,2)-24&&!(x>18151&&x<18512&&z>15872))continue
    if(onPath(x,z,2.48)||Math.sin(x*.059+.032*z)+Math.sin(z*.11-.047*x)<-.76)continue
    const width=3.22+rng()*8.64,h=(1.44+width*.364)*(1-.38*t)
    bush(b,x,duneHeight(x,z),z,width,h,rng)
  }
  marram(b)
  // Restored patches between the welcome center, the lot and the paths.
  for(let j=0;j<646;j++){
    const x=18106+109*rng(),z=15806+105*rng()
    if(z<coast(x,1)+1.5||z<15842&&x>18137||x>18123&&x<18159&&z<15890||onPath(x,z,2.3))continue
    plant(b,x,z,.88+rng()*1.24,z<15890,rng)
  }
  // Ground cover at the school and across the dormant lots to its south.
  for(let j=0;j<1070;j++){
    const x=18718+rng()*307,z=15570+251*rng(),skew=x-.144*(z-15611)
    if(skew<18734||skew>18774&&skew<18796||skew>18858&&skew<18883||
      skew>18780&&skew<18866&&z<15646||z<coast(x,1)+4)continue
    const h=.78+rng()*1.38
    if(skew>18778&&z<15742&&j%4===0){
      tree(b,x,.88,z,h*2.68,rng,false)
      b.shade(x,duneHeight(x,z)+.098,z,h*3.75,h*3.46)
    }
    else plant(b,x,z,h,true,rng)
  }
  // Follow the west curb across the side street and continue behind
  // the sheeting. This ground is lower than the eastern fence top.
  for(let j=0;j<163;j++){
    const z=15570+98*rng(),x=18734+.144*(z-15558)+rng()*26
    plant(b,x,z,.81+1.08*rng(),true,rng)
  }
  for(let j=0;j<359;j++){
    const x=17375+1470*rng(),board=coast(x,2)
    const z=board-12-rng()*Math.min(board-coast(x,1)-14,212)
    if(!natural(x,z)&&z<board-31)continue
    const shrub=z<board-38&&rng()<.74
    const h=shrub?1.64+rng()*.99:1.31+rng()*.59
    for(let k=0;k<11;k++){
      const a=x+(rng()-.5)*15,c=z+(rng()-.5)*9
      if(!onPath(a,c,2.4)&&c>coast(a,1)+1.6)plant(b,a,c,h*(.71+rng()*.56),shrub,rng)
    }
  }
  if(b.kit.has('cityTree')){
    // The clipped hedge at PS 106 stops short of the entry stairs.
    for(let i=-7;i<=7;i++){
      const v=i*1.55
      bush(b,18797.1+.143*v,2.565,15612.8+v,2.8,1.42+.38*rng(),rng)
    }
    for(let i=0;i<354;i++){
      const x=18731+rng()*292,z=15561+rng()*232,u=x-.143*(z-15611)
      if(u<18736||u>18769&&u<18796||u>18858&&u<18881||
        u>18776&&u<18861&&z<15646||z<coast(x,1)+5)continue
      bush(b,x,duneHeight(x,z),z,4.56+5.51*rng(),2.18+1.35*rng(),rng)
    }
    for(let i=0;i<144;i++){
      const x=18101+rng()*102,z=15827+rng()*71
      if(x>18124&&x<18159||x>18148&&z<15846||onPath(x,z,3.1))continue
      bush(b,x,duneHeight(x,z),z,2.65+rng()*4.41,1.36+2.84*rng(),rng)
    }
    for(let i=-3;i<=3;i++)
      bush(b,18134.33+i*1.11,2.33,15831.17-.195*i,2.36,1.25+.58*rng(),rng)
  }
  // The landward toe of the dune is protected with short runs of
  // sand fence. Stop at each boardwalk approach.
  for(let x=17414;x<18958;x+=8.4){
    const z=coast(x,2)-15.7+1.35*Math.sin(x*.16)
    if(onPath(x,z,5.8)||Math.abs(x-18825)<11)continue
    const y=duneHeight(x,z),a=x+8.46,c=coast(a,2)-15.7+1.35*Math.sin(a*.16),v=duneHeight(a,c)
    b.quad([x,y-.2,z],[a,v-.2,c],[a,v+.56,c],[x,y+.56,z],0x837862)
    b.quad([x,y+.68,z],[a,v+.68,c],[a,v+.81,c],[x,y+.81,z],0x6b624e)
  }
}
export function preserve(b:ShoreBatch){
  for(const [j,p] of trails.entries()){
    const nodes:Path=[]
    for(let i=1;i<p.length;i++){
      const [x,z]=p[i-1],dx=p[i][0]-x,dz=p[i][1]-z,n=Math.ceil(Math.hypot(dx,dz)/4.32)
      for(let k=0;k<n;k++)nodes.push([x+dx*k/n,z+dz*k/n])
    }
    nodes.push(p.at(-1)!)
    b.path(nodes,j>=5?3.37:2.84,(x,z)=>duneHeight(x,z)+.22,0xd6c7a6)
  }
  for(const [x,z] of [[18114,15845],[18112,15882],[18120,15923],[18123,15944],[17911,15871],[17935,15908]]){
    const y=duneHeight(x,z)
    b.block('base',x+2,y+1.61,z,.105,3.53,.105,0x4e554e)
    b.block('base',x+2,y+3.49,z,.63,.16,.65,0x343632)
    accent(b,x+2,y+3.35,z,0xffd4a6,1.16)
  }
  reserveTrees(b)
}
