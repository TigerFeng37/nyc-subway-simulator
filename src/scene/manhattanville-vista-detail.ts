import * as T from 'three'
import {canvasMap} from './materials.ts'
import {random,type Batch} from './geometry.ts'

// Local coordinates are metres across Broadway (positive east), then
// up Broadway (positive north). Survey heights are metres NAVD88.
const origin=[2667.85,-8975.68]
export const bearing=Math.atan2(.4842,.87495)
const c=Math.cos(bearing),s=Math.sin(bearing)
export const east=Math.PI/2,north=Math.PI,west=-east
export function broadway(b:Batch,build:()=>void){
  b.onRail(d=>({x:origin[0]+s*d,z:origin[1]-c*d,y:0,dx:s,dz:-c,yaw:-bearing,pitch:0}),build)
}

export function face(b:Batch,x:number,n:number,a:number,build:()=>void){
  const p=b.coord(n,x,0),yaw=a-bearing
  const dx=-Math.sin(yaw),dz=-Math.cos(yaw)
  b.onRail(d=>({x:p.x+dx*d,z:p.z+dz*d,y:0,dx,dz,yaw,pitch:0}),build)
}

// Each row in the sheet has eight deterministic variants. A building's
// individual bays are packed into one mesh, including the emission mask.
const variants=8,kinds=['andersen','claremont','houses','residence','greene','tracery','lancet','college'] as const
type Kind=typeof kinds[number]
const swatches=['#d3b694','#4b4e59','#935d44','#dbe5e7','#a6bcc6','#b9b09d','#b4a999','#a2765f']
function sheet(emission:boolean){
  const ratio=emission?.5:1,width=128,height=192
  return canvasMap(variants*width*ratio,kinds.length*height*ratio,p=>{
    const rng=random(19100517)
    for(let j=0;j<kinds.length;j++)for(let i=0;i<variants;i++){
      const kind=kinds[j]
      p.save();p.setTransform(ratio,0,0,ratio,i*width*ratio,j*height*ratio)
      p.beginPath();p.rect(0,0,width,height);p.clip()
      const paint=(tone:string,lit='#000')=>emission?lit:tone
      const rect=(x:number,y:number,w:number,h:number,base:string,lit?:string)=>{
        p.fillStyle=paint(base,lit);p.fillRect(x,y,w,h)
      }
      const grad=(x:number,y:number,w:number,h:number,a:string,z:string,horizontal=false)=>{
        if(emission)return
        const g=p.createLinearGradient(x,y,x+(horizontal?w:0),y+(horizontal?0:h))
        g.addColorStop(0,a);g.addColorStop(1,z)
        p.fillStyle=g;p.fillRect(x,y,w,h)
      }
      rect(0,0,width,height,swatches[j])
      const stone=kind==='lancet'||kind==='tracery',modern=kind==='residence'||kind==='greene'
      if(!modern){
        const dx=stone?32:8,dy=stone?12:3
        for(let y=0;y<height;y+=dy)for(let x=-dx;x<width;x+=dx){
          const v=40+rng()*189
          rect(x+(y/dy%2)*dx*.5,y,dx-.48,dy-.38,'rgba('+v+','+v+','+v+',.15)')
        }
      }
      const light=kind==='greene'&&i>=3?(i<7?'#e5c087':'#876842'):i<3?['#edc082','#ad875c','#e9d4ad'][i]:'#100e0d'
      if(stone){
        const cathedral=kind==='tracery'
        // Two smaller lancets nest under one large pointed arch. The
        // open belfry has a darker backing than the office levels.
        const arch=(x:number,base:number,w:number,h:number,tone:string,lit?:string)=>{
          p.beginPath();p.moveTo(x-w,base);p.lineTo(x-w,base-h*.68)
          p.quadraticCurveTo(x-w,base-h*.84,x,base-h)
          p.quadraticCurveTo(x+w,base-h*.84,x+w,base-h*.68)
          p.lineTo(x+w,base);p.closePath()
          p.fillStyle=paint(tone,lit);p.fill()
        }
        arch(64,186,59,179,'#7b7267');arch(64,184,55,172,'#d6cbbb')
        arch(64,181,48,161,'#4d4944')
        for(const x of [42,86]){
          arch(x,178,22,128,'#a39987')
          arch(x,175,17,119,cathedral?'#282629':'#403e38',cathedral?'#130e0b':light)
          rect(x-1,70,2,108,'#a2998a')
          for(let y=99;y<176;y+=cathedral?9:25)rect(x-16,y,32,2,'#686158')
        }
        for(const [v,y,r] of [[64,42,10],[48,51,6],[80,51,6]]){
          p.beginPath();p.arc(v,y,r,0,Math.PI*2);p.strokeStyle=paint('#c1b6a1');p.lineWidth=3;p.stroke()
        }
        rect(2,181,124,4,'#c9c2af')
        grad(0,185,128,7,'#241c1180','#33201300')
        p.restore();continue
      }
      const paired=kind==='houses'||kind==='college'
      const steel=kind==='greene'
      const w=steel?125:kind==='residence'?69:kind==='claremont'?88:kind==='college'?54:paired?64:65
      const h=steel?162:kind==='residence'?171:kind==='claremont'?147:kind==='college'?78:paired?92:107
      const x=(128-w)*.5,y=steel?9:(192-h)*.5-4
      const trim=modern?'#d9dfe2':kind==='claremont'?'#a7a4a1':'#b8aa94'
      const frame=modern?'#617783':'#29292d'
      if(kind==='houses'&&i%4===1)rect(9,y,110,h,'#a88568')
      if(steel){
        for(let k=0;k<128;k+=5)rect(k,0,1,192,'#d4dee1')
      }
      if(kind==='residence'){
        rect(0,0,128,4,'#909699');rect(0,4,128,2,'#f2f5f2')
        for(let k=0;k<128;k+=5)rect(k,7,1,185,'#8e9ca35b')
      }
      rect(x-5,y-5,w+10,h+10,'#574a4094')
      rect(x-2,y-2,w+6,h+6,frame)
      const v=Math.floor((modern?51:kind==='andersen'?49:29)+i*6)
      rect(x+3,y+4,w-5,h-7,'rgb('+v+','+(v+(modern?27:9))+','+(v+(modern?42:17))+')',light)
      grad(x+3,y+4,w-5,h-7,modern?'#d5f1ff88':'#c0d7e435','#1a264469')
      const shade=Math.floor(9+rng()**2*(h-35))
      if(i%3<2&&!steel){
        rect(x+4,y+4,w-7,shade,modern?'#93a0a7':'#8f8680',i<3?'#44352b':'#0b0b0a')
        for(let k=5;k<shade;k+=4)rect(x+5,y+k,w-10,.76,'#71686155',i<3?'#675442':'#0b0b0a')
      }
      if(!modern)grad(x,y,w,h*.24,'#12151cd9','#19151900')
      if(kind!=='residence'){
        rect(63,y,3,h,frame);rect(63,y,1,h,trim)
      }
      const bars=steel?[.22,.62,.9]:kind==='residence'?[.21,.76]:[.49]
      for(const r of bars)rect(x,y+r*h,w,steel?2.1:3.8,frame)
      if(steel||kind==='residence'){
        rect(x-4,y,3,h,'#c3d4d7')
        rect(x+w+2,y,2,h,'#d6e0e6')
        if(steel){
          rect(0,3,128,7,'#d4dbdb')
          rect(0,h+8,128,19,'#6e8089')
          for(let j=0;j<13;j+=3)rect(0,h+10+j,128,1,'#b2bcbe')
        }
      }else{
        rect(x-6,y+h+3,w+14,5,trim)
        grad(x-5,y+h+8,w+12,18,'#211b1799','#281d1800')
        if(i===1||i===5||i===6){
          rect(x+5,y+h-24,w*.44,26,'#c2bdb2')
          rect(x+7,y+h-21,w*.38,21,'#554f4b')
          for(let j=0;j<19;j+=3)rect(x+8,y+h-20+j,w*.34,1,'#c5c4bd')
        }
        grad(0,0,13,192,'#211b1729','#281d1800',true)
      }
      p.restore()
    }
  })
}

const key='Manhattanville • glazing and masonry'
export class Bays{
  private vertices:number[]=[]
  private indices:number[]=[]
  private uv:number[]=[]
  private colors:number[]=[]
  private rng=random(19041027)
  private batch:Batch
  constructor(b:Batch){this.batch=b}

  // x and n refer to the center of the face. Azimuth is in radians
  // from the south-facing front, positive towards east.
  panel(kind:Kind,x:number,n:number,y:number,w:number,h:number,a:number,cols:number,rows:number,tone=0xffffff){
    const u=Math.cos(a-bearing),v=-Math.sin(a-bearing),c=new T.Color(tone)
    const i=kinds.indexOf(kind)
    const start=this.batch.coord(n,x,y)
    const dx=w/cols,dy=h/rows
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
      const base=this.vertices.length/3
      const t=col*dx-w/2,d=row*dy
      const x0=start.x+t*u,z0=start.z+t*v,x1=x0+dx*u,z1=z0+dx*v
      this.vertices.push(x0,y+d,z0,x1,y+d,z1,x1,y+d+dy,z1,x0,y+d+dy,z0)
      this.indices.push(base,base+1,base+2,base+2,base+3,base)
      const variant=Math.floor(this.rng()*variants)
      const l=(variant+.005)/variants,r=(variant+.995)/variants
      const top=1-(i+.005)/kinds.length,bottom=1-(i+.995)/kinds.length
      this.uv.push(l,bottom,r,bottom,r,top,l,top)
      const brightness=(.976+this.rng()*.042)*(.79+.21*Math.min(1,(row+2)/6))
      for(let k=0;k<4;k++)this.colors.push(c.r*brightness,c.g*brightness,c.b*brightness)
    }
  }

  // Apply the same grid to the four faces of one volume.
  wrap(kind:Kind,x:number,n:number,y:number,w:number,h:number,d:number,cols:number,rows:number,end:number,
    a=0,tone=0xffffff){
    for(let j=0;j<4;j++){
      const t=a+j*east,r=(j%2?w:d)*.5
      this.panel(kind,x+Math.sin(t)*r,n-Math.cos(t)*r,y,j%2?d:w,h,t,j%2?end:cols,rows,tone)
    }
  }

  finish(){
    const b=this.batch
    if(!b.kit.has(key)){
      const map=b.kit.keep(sheet(false)),emissiveMap=b.kit.keep(sheet(true))
      b.kit.set(key,new T.MeshStandardMaterial({
        map,emissiveMap,emissive:0xfff2dc,emissiveIntensity:0,roughness:.69,vertexColors:true
      }))
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.vertices,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3))
    g.setIndex(this.indices);g.computeVertexNormals();g.computeBoundingSphere()
    const material=b.kit.material(key) as T.MeshStandardMaterial
    b.ownMesh(g,material).name='Manhattanville • facade bays'
    return (night:number)=>{material.emissiveIntensity=night*.79}
  }
}
