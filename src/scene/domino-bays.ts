import * as T from 'three'
import {random,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'

const kinds=['porcelain','sugar','copper','zinc','glass','brick'] as const
type Kind=typeof kinds[number]
const variants=8,swatches=['#e7e8e6','#d7d8d3','#a56443','#808080','#597280','#914b37']
const key='Domino Park • glazing'
export const east=Math.PI/2,north=Math.PI,west=-east

// Keep the white cladding rough and turn down roughness only on the
// recessed glass. Use the same seeded variations in the night mask.
function sheet(which:'color'|'light'|'rough'){
  const color=which==='color',light=which==='light',scale=color?1:.5
  return canvasMap(128*variants*scale,160*kinds.length*scale,p=>{
    const rng=random(18820529)
    for(let j=0;j<kinds.length;j++)for(let i=0;i<variants;i++){
      p.save()
      p.setTransform(scale,0,0,scale,128*i*scale,160*j*scale)
      p.beginPath();p.rect(0,0,128,160);p.clip()
      const type=kinds[j],rough=type==='brick'?'#efefef':type==='porcelain'?'#aaa':'#ccc'
      const ink=(tone:string,lit='#000',r=rough)=>color?tone:light?lit:r
      const rect=(x:number,y:number,w:number,h:number,tone:string,lit?:string,r?:string)=>{
        p.fillStyle=ink(tone,lit,r);p.fillRect(x,y,w,h)
      }
      const wash=(x:number,y:number,w:number,h:number,top:string,bottom:string)=>{
        if(!color)return
        const g=p.createLinearGradient(x,y,x,y+h)
        g.addColorStop(0,top);g.addColorStop(1,bottom)
        p.fillStyle=g;p.fillRect(x,y,w,h)
      }
      const lit=['#ffd4a2','#956c47','#c7c5b1','#221407','#070606','#0b0d14','#171319','#0c0e0f'][i]
      rect(0,0,128,160,swatches[j])
      if(type==='brick'){
        for(let y=0;y<160;y+=4)for(let x=-6;x<128;x+=12){
          const t=rng()
          rect(x+(y%8===0?6:0),y,11.56,3.47,t<.1?'#70372b':t>.86?'#a96248':t>.45?'#8a4230':'#97533d')
        }
        const arch=(w:number,foot:number,tone:string,night?:string,r?:string)=>{
          p.beginPath();p.arc(64,67,w,Math.PI,2*Math.PI)
          p.lineTo(64+w,foot);p.lineTo(64-w,foot);p.closePath()
          p.fillStyle=ink(tone,night,r);p.fill()
        }
        arch(41,128,'#622d26');arch(38,126,'#b46245')
        for(let k=0;k<17;k++){
          const a=k*Math.PI/16
          p.beginPath();p.moveTo(64+28*Math.cos(a),67-28*Math.sin(a))
          p.lineTo(64+38*Math.cos(a),67-38*Math.sin(a))
          p.lineWidth=1.29;p.strokeStyle=ink('#572f26');p.stroke()
        }
        arch(31,125,'#24191b')
        arch(25,123,i%3===0?'#283241':'#2e282b',lit,'#777')
        rect(62,45,2,81,'#241f1c');rect(36,69,55,2.8,'#221918')
        rect(28,124,72,5,'#b09b84')
        wash(29,129,70,12,'#29120c98','#28140a00')
        p.restore();continue
      }
      const modern=type==='sugar'||type==='porcelain'
      const clear=type==='glass',dark=type==='copper'||type==='zinc'
      const w=clear?125:type==='sugar'?89:dark?91:86
      const h=clear?155:dark?133:124
      const x=(128-w)/2,y=(160-h)/2
      if(type==='sugar'){
        // Beveled white cast-concrete facets vary between rows.
        p.beginPath();p.moveTo(0,0);p.lineTo(i%3===0?4:28,0);p.lineTo(24,160);p.lineTo(0,160)
        p.closePath();p.fillStyle=ink(i%2?'#989e9d':'#babbaf');p.fill()
        rect(104,0,13,160,'#f0f0e9')
      }
      if(dark){
        for(let k=0;k<128;k+=3)rect(k,0,.64,160,'#432e2a69')
        rect(0,7,128,1.1,'#492d2e')
        rect(0,9,128,1.18,'#f1f0df54')
      }
      if(modern){
        rect(0,0,128,.93,'#b0afab')
        rect(0,2,128,1.27,'#ffffffa3')
        rect(0,0,.88,160,'#b9b6b4')
      }
      rect(x-2,y-2,w+5,h+4,clear?'#646d6f':'#797e7e')
      rect(x,y,w,h,'#253641')
      const v=clear?55+i*5:dark?41+i*5:48+i*4
      rect(x+4,y+5,w-7,h-8,'rgb('+v+','+(v+24)+','+(v+39)+')',lit,'#535353')
      wash(x+4,y+5,w-7,h-8,'#c2f4ff6b','#07142465')
      if(!clear){
        const length=2+Math.floor(96*rng()**2)
        if(i!==5&&i!==7){
          rect(x+4,y+5,w-7,length,'#b3b6b6',i<3?'#614f36':'#100f0f')
          rect(x+4,y+4+length,w-7,2,'#474c4d')
        }
        rect(x+2,y+h*.78,w-4,3.4,'#43515a')
        if(i%3===0)rect(x+w*.56,y+h*.78,2,h*.22,'#394251')
        wash(x+1,y+1,w-2,13,'#14212bd4','#20212a00')
        rect(x-1,y+h,w+3,2.42,'#b9c5c9')
      }else{
        rect(0,121,128,22,'#435864')
        rect(0,141,128,4,'#9daaa9')
      }
      p.restore()
    }
  })
}

export class DominoBays{
  private vertices:number[]=[]
  private uv:number[]=[]
  private indices:number[]=[]
  private colors:number[]=[]
  private rng=random(18560607)
  private b:Batch
  constructor(b:Batch){this.b=b}

  // Distances across the park and along the river, with the southern
  // face at angle zero. Rotate positive toward Kent Avenue.
  wall(kind:Kind,x:number,n:number,y:number,width:number,h:number,a:number,cols:number,rows:number,tone=0xffffff){
    const base=this.b.coord(n,x,y),angle=this.b.frame(n).yaw+a
    const u=Math.cos(angle),v=-Math.sin(angle),rgb=new T.Color(tone)
    const cw=width/cols,ch=h/rows,j=kinds.indexOf(kind)
    for(let i=0;i<rows;i++)for(let k=0;k<cols;k++){
      const dx=cw*k-width/2,dy=y+ch*i
      const x0=base.x+u*dx,z0=base.z+v*dx,x1=x0+u*cw,z1=z0+v*cw
      const next=this.vertices.length/3
      this.vertices.push(x0,dy,z0,x1,dy,z1,x1,dy+ch,z1,x0,dy+ch,z0)
      this.indices.push(next,next+1,next+2,next+2,next+3,next)
      const variant=Math.floor(this.rng()*variants)
      const l=(variant+.008)/variants,r=(variant+.992)/variants
      const t=1-(j+.005)/kinds.length,bt=1-(j+.995)/kinds.length
      this.uv.push(l,bt,r,bt,r,t,l,t)
      const brightness=(.94+.09*this.rng())*(.81+.19*Math.min(1,(i+2)/7))
      for(let q=0;q<4;q++)this.colors.push(rgb.r*brightness,rgb.g*brightness,rgb.b*brightness)
    }
  }
  block(kind:Kind,x:number,n:number,lo:number,top:number,w:number,d:number,cols:number,ends:number,rows:number,tone=0xffffff){
    this.wall(kind,x,n-d/2,lo,w,top-lo,0,cols,rows,tone)
    this.wall(kind,x,n+d/2,lo,w,top-lo,north,cols,rows,tone)
    this.wall(kind,x-w/2,n,lo,d,top-lo,west,ends,rows,tone)
    this.wall(kind,x+w/2,n,lo,d,top-lo,east,ends,rows,tone)
    this.b.box('base',n,x,top-.13,w+.06,.26,d+.06,0x8b8b85)
  }
  finish(){
    const b=this.b
    if(!b.kit.has(key)){
      const map=b.kit.keep(sheet('color')),emissiveMap=b.kit.keep(sheet('light'))
      const roughnessMap=b.kit.keep(sheet('rough'))
      roughnessMap.colorSpace=T.NoColorSpace
      b.kit.set(key,new T.MeshStandardMaterial({map,emissiveMap,roughnessMap,emissive:0xfff7ec,
        roughness:1,metalness:.08,vertexColors:true,emissiveIntensity:0}))
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(this.vertices,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    geo.setAttribute('color',new T.Float32BufferAttribute(this.colors,3))
    geo.setIndex(this.indices);geo.computeVertexNormals();geo.computeBoundingSphere()
    const material=b.kit.material(key) as T.MeshStandardMaterial
    b.ownMesh(geo,material).name='Domino Park • the waterfront'
    return (night:number)=>{material.emissiveIntensity=.78*night}
  }
}
