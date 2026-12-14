import * as T from 'three'
import {type Parkway} from './astoria-alignment.ts'
import {canvasMap} from './materials.ts'
import {tree} from './streetscape.ts'
import {random} from './geometry.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'

// Pavement stencils at Hoyt Avenue South, the park entrance and the 29 St
// split. The arrows and words are stretched along the travel direction.
const stencil='astoriaStencils'
function markings(b:Parkway){
  if(!b.kit.has(stencil)){
    const map=canvasMap(1024,512,p=>{
      const rng=random(201721)
      p.fillStyle='#dcd8c7';p.strokeStyle='#dcd8c7'
      p.textAlign='center';p.font='bold 108px Arial'
      for(const turn of [-1,0,1]){
        p.save()
        p.translate((turn+1.5)*256,0)
        if(turn)p.scale(turn,1)
        p.beginPath()
        p.moveTo(turn?-38:0,464)
        if(turn){
          p.lineTo(-38,277)
          p.quadraticCurveTo(-38,147,34,147)
          p.lineTo(42,147)
        }else p.lineTo(0,127)
        p.lineWidth=23
        p.stroke()
        p.beginPath()
        if(turn){
          p.moveTo(21,58);p.lineTo(102,146);p.lineTo(21,237)
        }else{
          p.moveTo(-62,173);p.lineTo(0,22);p.lineTo(62,173)
        }
        p.closePath();p.fill()
        p.restore()
      }
      p.setTransform(1,0,0,4.79,896,433)
      p.fillText('ONLY',0,0,228)
      p.setTransform(1,0,0,1,0,0)
      p.globalCompositeOperation='source-atop'
      for(let i=0;i<5500;i++){
        p.fillStyle=rng()<.2?'#45443e7f':'#645e5833'
        p.fillRect(rng()*1024,rng()*512,.61+3*rng(),1+5*rng())
      }
    })
    const m=new T.MeshStandardMaterial({map:b.kit.keep(map),roughness:.93,alphaTest:.058,transparent:true,depthWrite:false})
    m.customProgramCacheKey=()=>stencil
    m.onBeforeCompile=shader=>{
      shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        vMapUv.x=.25*uv.x+instanceColor.r;
      `).replace('#include <color_vertex>','vColor=vec4(1.);')
    }
    b.kit.set(stencil,m)
  }
  const place=(d:number,x:number,turn:number)=>{
    const s=Math.sign(x),pitch=b.frame(d).pitch
    b.face(stencil,d,x,.03,2.36,turn===2?4.55:5.19,s<0?Math.PI:0,
      new T.Color((turn+1)*.25,1,1),-Math.PI/2+s*pitch)
  }
  const arrow=(d:number,x:number,turn:number,only=false)=>{
    place(d,x,turn)
    if(only)place(d-Math.sign(x)*6.4,x,2)
  }
  for(const d of [32,54,71])arrow(d,-20.93,0,true)
  arrow(32,-30.84,1,true)
  arrow(32,-24.31,0)
  arrow(32,-27.68,0)
  arrow(98.1,20.93,0,true)
  arrow(98.1,24.31,0,true)
  arrow(98.1,27.68,-1)
  arrow(98.1,31.12,0,true)
  arrow(98.1,34.51,0,true)
  arrow(98.1,37.9,1,true)
  for(const side of [-1,1]){
    for(const x of [20.93,24.31,27.68])
      arrow(-84-side*21,x*side,0,true)
  }
}

// Low planters and grates sit at the curb. None reaches the sightline
// between the platform and Midtown, even at the northern platform exit.
function sidewalk(b:Parkway){
  const rng=random(56418)
  const shadow=(d:number,x:number,w:number,l:number)=>
    b.face('shadow',d,x,.187,w,l,0,0xffffff,-Math.PI/2+b.frame(d).pitch)
  for(let d=19.52;d<108;d+=1.64)
    b.box('base',d,-38.7,.154,7.96,.01,.024,0x736757)
  for(const d of [27.4,46.2,66.13,90.6,105.61]){
    const x=-35.59
    b.box('base',d,x,.171,1.279,.09,2.39,0x46453c)
    b.box('base',d,x,.227,1.154,.069,2.27,0x36382c)
    for(const s of [-1,1]){
      b.box('base',d+1.07*s,x,.446,1.25,.063,.047,0x303631)
      for(const k of [-1,1]){
        b.box('base',d+s*1.072,x+k*.583,.356,.038,.468,.045,0x262b27)
        b.box('base',d,x+k*.583,.447,.035,.068,2.17,0x262b27)
      }
    }
    if(b.kit.has('cityTree')){
      const p=b.coord(d,x,.137),height=4.05+2.51*rng()
      tree(b,p.x,p.y,p.z,height,rng)
      shadow(d,x,height*1.16,height*1.09)
    }
    shadow(d,x,2.54,3.86)
  }
  // The distant frontage furniture shares the district's existing cylinders.
  for(const d of [21.77,53.8,103.82]){
    const x=-35.12,iron=0x292d2c
    b.pole('base',d,x,.479,.14,.65,iron)
    b.pole('base',d,x,.85,.159,.112,0xbfc2bd)
    b.pole('base',d,x,.939,.104,.07,0xbfc2bd)
    b.rod('base',b.coord(d-.23,x,.56),b.coord(d+.23,x,.56),.075,iron)
    b.rod('base',b.coord(d,x,.56),b.coord(d,x+.25,.56),.104,iron)
    shadow(d,x,.86,.86)
  }
  for(const d of [32,64,101]){
    const x=-35.17
    b.box('base',d,x,.845,.088,1.42,.103,0x393f43)
    b.box('base',d,x,1.478,.346,.554,.25,0x3b4347)
    b.box('base',d,x+.133,1.541,.288,.103,.051,0x417ca3)
    shadow(d,x,.84,.82)
  }
  for(let d=23;d<148;d+=31.68)for(const s of [-1,1]){
    const x=s*33.86
    b.box('base',d,x,.018,.543,.025,.882,0x2d3031)
    for(let j=-3;j<=3;j++)b.box('base',d+j*.116,x,.031,.503,.015,.04,0x615d59)
  }
}

function parkingCourt(b:Parkway,key:string){
  // The orthophoto shows a small delivery yard set back behind the
  // storefronts, with a diagonal row of pale trucks along its rear.
  const paving=(a:number,z:number,u:number,v:number)=>
    b.sweep(key,a,z,[[u,.087],[v,.087]],0xdedcda,1,1.73,undefined,undefined,(d,x)=>[x,d])
  paving(70,109,-63,-40.31)
  paving(109,120,-84,-34.265)
  for(let i=0;i<11;i++){
    const d=74.724+i*3.08
    b.box('base',d,-44.2,.106,5.53,.019,.101,0xd5c49c,0,b.frame(d).pitch)
    b.box('base',d,-58.5,.107,7.47,.019,.108,0xd2ccc1,-.271,b.frame(d).pitch)
  }
  for(let d=110;d<120;d+=1.26)
    b.box('base',d,-38.17,.112,5.61,.023,.692,0xe8dfcc)
  b.sweep('base',121,123,[[-84,.046],[-34.29,.046]],0x726e62)
  const fence=exteriorSkin(b,'wire')
  b.sweep(fence,71,106,[[-40.71,.16],[-40.71,1.58]],0x484c4c,2.06,2.55)
  b.sweep('base',71,106,[[-40.71,1.56],[-40.71,1.62]],0x383d3c,1,2.55)
  for(let i=0;i<=14;i++)b.box('base',71+2.5*i,-40.71,.892,.072,1.565,.072,0x4f5352)
}

export function hoytAvenues(b:Parkway,asphalt:string){
  b.onHoyt(()=>{
    b.sweep('cement',18,109,[[-36.36,.146,.92],[-39.2,.146,.78],[-40.72,.146,.68],[-40.72,-2.4]],0xe4d8c4,3.1,2.3)
    b.sweep('cement',18,71,[[-40.69,.142,.68],[-42.45,.142,.43],[-44.21,.142,.24],[-44.21,-2.4]],0xd4c6b4,3.3,2.3)
    markings(b)
    sidewalk(b)
    parkingCourt(b,asphalt)
  })
}
