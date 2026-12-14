import * as T from 'three'
import {canvasMap} from './materials.ts'
import {random} from './geometry.ts'
import {type Parkway,streetDatum} from './astoria-alignment.ts'

// George T. Douris Tower, 27-40 Hoyt Avenue South. The city's oriented
// envelope encloses a long residential wing and a low community center.
// Local u runs toward the bridge and v points out onto Hoyt Avenue.
const x0=5955.75,z0=-4019,yaw=2.393,ground=9.4-streetDatum
const cs=Math.cos(yaw),sn=Math.sin(yaw)
const left=-31.25,right=33.54,back=4.32,front=22.38
const endRoof=40.2,centerRoof=43,edge=right-left,atlasWidth=84
const pane=new T.PlaneGeometry()
const roof=new T.ShapeGeometry(new T.Shape([
  new T.Vector2(left,back),new T.Vector2(left,front),
  new T.Vector2(right,front),new T.Vector2(26.5,back)
])).rotateX(Math.PI/2)
const cream=0xd6c8ac,metal=0x4a4943,brick=0x9c513b

// A small repeat for the brick avoids painting a whole tower brick by
// brick on the first frame. The cream courses and reveals are 3D.
function brickwork(p:CanvasRenderingContext2D){
  const tile=document.createElement('canvas')
  tile.width=160;tile.height=80
  const g=tile.getContext('2d')!,rng=random(2740)
  g.fillStyle='#b4856d';g.fillRect(0,0,160,80)
  for(let j=0;j<40;j++)for(let i=-1;i<32;i++){
    const t=Math.round(27*rng())
    g.fillStyle='rgb('+(145+t)+','+(71+t*.68)+','+(54+t*.5)+')'
    g.fillRect(i*5+(j%2)*2.5,j*2,4.81,1.83)
  }
  p.fillStyle=p.createPattern(tile,'repeat')!
}

// The long frontage and its return share one sheet. The same seed in
// the emission pass gives each room its own light behind the glazing.
function frontage(lights:boolean){
  const w=lights?768:1536,h=w/2
  return canvasMap(w,h,p=>{
    const rng=random(30109)
    if(lights)p.fillStyle='#000'
    else brickwork(p)
    p.fillRect(0,0,w,h)
    p.setTransform(w/atlasWidth,0,0,-h/centerRoof,0,h)
    const rect=(x:number,y:number,a:number,b:number,c:string,lit='#000')=>{
      p.fillStyle=lights?lit:c;p.fillRect(x,y,a,b)
    }
    const stone='#c4b597',trim='#dfd4ba',steel='#282b2b'
    const bay=(x:number,width:number,wide:boolean)=>{
      for(let floor=0;floor<15;floor++){
        const y=floor===0?0:3.8+(floor-1)*2.8,height=floor===0?3.8:2.8
        const a=x-width/2,base=y+(floor===0?.45:.84),top=y+height-.22
        if(wide)rect(a-.075,y,width+.15,height,steel)
        else rect(a-.067,base-.076,width+.134,top-base+.15,'#c08e78')
        rect(a,base,width,top-base,steel)
        const count=width>2.7?4:width>2?3:2
        const glass=(width-.11)/count
        const room=rng(),power=rng(),on=rng()<.374
        for(let k=0;k<count;k++){
          const l=a+.065+k*glass,v=Math.floor(20*room+24*rng())
          const c='rgb('+(39+v)+','+(49+v)+','+(54+v)+')'
          const light=!on?'#000':power<.36?'#ffcf91':power<.77?'#b68e62':'#bad2df'
          rect(l,base+.075,glass-.056,top-base-.14,c,light)
          if(!lights){
            const sky=p.createLinearGradient(l,base,l,top)
            sky.addColorStop(0,'#15181783');sky.addColorStop(.46,'#9fbec324')
            sky.addColorStop(1,'#e4eeed77')
            p.fillStyle=sky;p.fillRect(l,base+.075,glass-.056,top-base-.14)
          }
          rect(l,top-.39,glass-.056,.31,'#a8bfc433')
          rect(l,base+.14,.074,top-base-.206,'#b8cac636')
          if(room<.63){
            const drop=(top-base)*(.11+room*.92+.14*rng())
            rect(l,top-.07-drop,glass-.056,drop,'#c4c4b48c',on?'#615449':'#000')
            for(let slat=.12;slat<drop;slat+=.16)rect(l,top-.07-slat,glass-.056,.036,'#16171965')
          }else if(room>.83){
            rect(l,base+.09,glass*.36,top-base-.26,'#e2d2ba78',on?'#8f7453':'#000')
          }
          if(wide&&k>0&&k<count-1)rect(l,base+.91,glass,.069,steel)
        }
        if(floor>0){
          rect(x-.355,y+.276,.71,.382,wide?'#11191b':'#502f22')
          for(let j=0;j<3;j++)rect(x-.322,y+.316+j*.102,.644,.043,wide?'#54595a':'#89644e')
        }
      }
    }
    rect(0,0,atlasWidth,6.58,stone)
    rect(0,37.4,atlasWidth,5.6,stone)
    for(const x of [6.42,19.54,32.49,45.54,58.47])
      rect(x-1.59,6.58,6.64,30.82,stone)
    rect(edge+7.87,6.58,2.19,30.82,stone)
    for(let i=0;i<7;i++)rect(0,.52+i*.499,atlasWidth,.036,'#937f67')
    for(const [x,width] of [[1.59,3.14],[6.49,2.39],[9.83,2.39],[13.08,1.43],[16.28,1.43],
      [19.55,2.39],[22.84,2.39],[26.08,1.43],[29.28,1.43],[32.51,2.44],[35.87,2.44],
      [39.17,1.43],[42.39,1.43],[45.59,2.39],[48.99,2.39],[52.17,1.43],[55.36,1.43],
      [58.55,2.39],[63.07,3.19],[edge+1.59,3.14],[edge+8.94,1.41],[edge+16.45,3.14]])
      bay(x,width,width>2)
    for(let i=0;i<=14;i++){
      const y=3.8+i*2.8
      rect(0,y-.16,atlasWidth,.118,'#43393066')
      rect(0,y-.045,atlasWidth,.091,trim)
    }
  })
}

function cladding(b:Parkway){
  const key='astoriaDouris'
  if(!b.kit.has(key)){
    const material=new T.MeshStandardMaterial({
      map:b.kit.keep(frontage(false)),emissiveMap:b.kit.keep(frontage(true)),
      emissive:0xfff4dc,emissiveIntensity:0,roughness:.63
    })
    material.customProgramCacheKey=()=>key
    material.onBeforeCompile=shader=>{
      // Per-instance RGB stores horizontal bounds and the height of
      // each wall in atlas space, preserving a single material batch.
      shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        vMapUv=vec2(mix(instanceColor.r,instanceColor.g,uv.x),uv.y*instanceColor.b);
        vEmissiveMapUv=vMapUv;
      `).replace('#include <color_vertex>','vColor=vec4(1.);')
    }
    b.kit.set(key,material)
  }
  return key
}

export function hanac(b:Parkway){
  const key=cladding(b),pose=new T.Object3D()
  const block=(u:number,v:number,y:number,w:number,h:number,l:number,color:number,angle=0,m='base')=>
    b.block(m,x0+u*cs+v*sn,ground+y,z0-u*sn+v*cs,w,h,l,color,yaw+angle)
  const face=(u:number,v:number,angle:number,width:number,height:number,a:number,z:number)=>{
    pose.position.set(x0+u*cs+v*sn,ground+height/2,z0-u*sn+v*cs)
    pose.rotation.set(0,yaw+angle,0)
    pose.scale.set(width,height,1)
    pose.updateMatrix()
    b.add(pane,key,pose.matrix,new T.Color(a/atlasWidth,z/atlasWidth,height/centerRoof))
  }
  const depth=front-back,middle=(back+front)/2,far=26.5
  pose.position.set(x0,ground+endRoof-.044,z0)
  pose.rotation.y=yaw
  pose.updateMatrix()
  b.add(roof,'base',pose.matrix,0x72726d)
  block(-2.45,middle,endRoof/2-2,57.45,endRoof+3.84,depth-.18,brick)
  block((left+right)/2,front-.087,-.51,edge,1.74,.24,cream)
  block(left+.055,middle,-.51,.23,1.74,depth,cream)
  block(-.73,middle,endRoof+1.29,28.5,2.97,depth-.18,cream)
  for(const [a,z,h] of [[left,-15,endRoof],[-15,13.53,centerRoof],[13.53,right,endRoof]]){
    const u=(a+z)*.5
    face(u,front,0,z-a,h,a-left,z-left)
    const end=Math.min(z,far)
    face((a+end)*.5,back,Math.PI,end-a,h,end-left,a-left)
    block(u,front,h,z-a,.336,.45,cream)
    block((a+end)*.5,back,h,end-a,.31,.4,cream)
  }
  face(left,middle,-Math.PI/2,depth,endRoof,edge,edge+depth)
  const cut=Math.atan2(right-far,depth),farWidth=Math.hypot(right-far,depth)
  face((far+right)*.5,middle,Math.PI/2+cut,farWidth,endRoof,edge,edge+depth)
  block(left,middle,endRoof,.41,.32,depth+.2,cream)
  block((right+far)*.5,middle,endRoof,.41,.32,farWidth+.2,cream,cut)
  for(let level=0;level<=12;level++){
    const h=3.8+level*2.8,band=level<2||level===12?.186:.084
    block((left+right)/2,front+.095,h,edge+.36,band,.26,cream)
    block(left-.091,middle,h,.25,band,depth+.23,cream)
  }
  for(const u of [-28.07,-26.27,-20.14,-13.17,-7.06,-.18,5.96,12.86,19.1,25.85,30.18])
    block(u,front+.046,22.01,.138,30.79,.162,cream)
  // A short one-storey return houses the senior center. Service rooms on
  // the main roof reach 55 m NAVD88, above the raised middle penthouse.
  block(-26.25,-7.65,.44,14.25,8.25,24.31,brick)
  block(-26.25,-7.65,4.67,14.6,.29,24.64,cream)
  for(let i=0;i<8;i++){
    const v=-18.77+i*2.66
    block(-33.43,v,1.81,.105,2.75,1.79,metal)
    block(-33.5,v,1.84,.067,2.49,1.59,0x42545b)
    block(-33.55,v,2.49,.063,.097,1.67,metal)
    block(-33.55,v,1.71,.063,2.56,.101,metal)
    block(-33.54,v,.43,.245,.136,1.86,cream)
  }
  block(-33.44,-7.68,3.83,.31,.24,24.4,cream)
  block(-33.49,-4.41,1.46,.57,2.92,3.79,0x293333)
  for(const side of [-1,1]){
    block(-33.79,-4.41+side*.73,1.37,.031,2.73,1.31,0x506266)
    block(-33.82,-4.41+side*.16,1.04,.033,.62,.069,0xc4bba8)
    block(-36.18,-4.41+side*2.1,1.47,.089,2.94,.084,metal)
  }
  block(-34.7,-4.41,2.864,1.75,.04,3.49,0xffe0ab,0,b.kit.has('cityLamp')?'cityLamp':'light')
  for(const [u,v,w,l,h] of [[-4.5,9.3,10.3,5.96,45.9],[11.64,15.3,5.42,3.78,45.82],
    [-18,10.24,5.7,4.1,45.6],[-24,19.8,5.5,2.27,43.26],[22,19.78,5.82,2.47,43.3]]){
    block(u,v,(h+39)/2,w,h-39,l,0x998573)
    block(u,v,h,w+.19,.18,l+.21,metal)
  }
  for(const u of [-7.64,7.25]){
    block(u,front+.17,1.49,3.33,3.1,.26,0x21333b)
    block(u,front+.33,1.49,.104,3.02,.083,metal)
    block(u,front+1.69,3.03,4.78,.62,3.47,0x164f42)
    block(u,front+1.69,3.48,4.21,.33,3.45,0x206051)
    block(u,front+1.69,2.701,3.68,.042,1.51,0xffdd9a,0,b.kit.has('cityLamp')?'cityLamp':'light')
    for(const side of [-1,1])block(u+2.19*side,front+3.26,1.39,.087,2.79,.09,metal)
  }
  block(-34.74,-4.41,3.24,3.04,.68,4.72,0x175343)
  block(-34.74,-4.41,3.68,3.04,.36,3.97,0x235c4d)
  const material=b.kit.material(key) as T.MeshStandardMaterial
  return (night:number)=>{material.emissiveIntensity=.88*T.MathUtils.smoothstep(night,.08,.9)}
}
