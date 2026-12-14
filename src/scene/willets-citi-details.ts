import * as T from 'three'
import {canvasMap} from './materials.ts'
import {random,type Batch} from './geometry.ts'

// East/south survey frame. Positive depth goes into the building and the
// local front faces the viewer. Heights stay in metres NAVD88 throughout.
export function wall(b:Batch,x:number,z:number,yaw:number,build:()=>void){
  const dx=-Math.sin(yaw),dz=-Math.cos(yaw)
  b.onRail(d=>({x:x+d*dx,z:z+d*dz,y:0,dx,dz,yaw,pitch:0}),build)
}

export function line(b:Batch,d:number,x:number,h:number,v:number,u:number,y:number,
  width:number,color:number){
  b.rod('base',b.coord(d,x,h),b.coord(v,u,y),width/2,color,width)
}

const n=6
const cards=Array.from({length:n+1},(_,j)=>{
  const g=new T.PlaneGeometry(),uv=g.getAttribute('uv')
  for(let i=0;i<uv.count;i++){
    const panel=j===n?1:j
    uv.setX(i,(panel+.002+.996*uv.getX(i))/n)
    if(j===n)uv.setY(i,uv.getY(i)*9.2/29)
  }
  return g
})
export function bayFace(b:Batch,i:number,d:number,w:number,y=3.67,h=28.83){
  b.place(cards[i],'Citi Field masonry',d,0,y+h/2,w,h,1)
}

// Six repeated bays share a sheet and one night mask. The upper arches
// have real openings. Their windows and the rotunda sit behind the piers.
function sheet(night:boolean){
  const scale=night?18:36
  return canvasMap(n*6*scale,29*scale,p=>{
    const rng=random(20090413)
    const brick=document.createElement('canvas')
    brick.width=216;brick.height=108
    const ctx=brick.getContext('2d')!
    ctx.fillStyle='#c3977f';ctx.fillRect(0,0,216,108)
    for(let j=0;j<36;j++)for(let i=-1;i<27;i++){
      const v=Math.floor(37*rng())
      ctx.fillStyle='rgb('+(136+v)+','+(73+v*.72)+','+(50+v*.66)+')'
      ctx.fillRect(i*8+(j%2)*4,j*3,7.67,2.72)
    }
    const solid=(x:number,h:number,w:number,y:number,c:string,light='#000')=>{
      p.fillStyle=night?light:c;p.fillRect(x,h,w,y)
    }
    const pattern=p.createPattern(brick,'repeat')!
    const brickwork=(h:number,y:number)=>{
      p.save()
      p.scale(1/36,1/36)
      p.fillStyle=night?'#000':pattern
      p.fillRect(0,h*36,216,y*36)
      p.restore()
    }
    const arch=(y:number,r:number,fill:string,width=0)=>{
      p.beginPath();p.arc(3,y,r,0,Math.PI)
      if(width){p.lineWidth=width;p.strokeStyle=night?'#000':fill;p.stroke()}
      else{p.fillStyle=night?'#000':fill;p.fill()}
    }
    const glow=(y:number,height:number)=>{
      const g=p.createLinearGradient(0,y,0,y+height)
      g.addColorStop(0,night?'#ffc3849e':'#00000043')
      g.addColorStop(.29,night?'#e889502b':'#00000004')
      g.addColorStop(1,night?'#ffbf7412':'#00000053')
      p.fillStyle=g;p.fillRect(0,y,6,height)
    }
    const iron='#28282b',limestone='#d9c6a7'
    for(let i=0;i<n;i++){
      p.save()
      p.setTransform(scale,0,0,-scale,i*6*scale,29*scale)
      p.beginPath();p.rect(0,0,6,29);p.clip()
      if(i<3){
        brickwork(0,29)
        solid(0,25.32,6,3.68,'#d9b38742')
        solid(0,0,6,.89,'#8a8274')
        solid(0,8.08,6,1.08,limestone)
        solid(0,7.89,6,.21,'#553a31')
        solid(0,9.18,6,.11,'#897257')
        solid(0,19.84,6,5.5,limestone)
        solid(0,25.29,6,.17,'#89604b')
        for(let y=20.4;y<25.25;y+=.88)solid(0,y,6,.028,'#7d5e4a')
        for(const x of [.37,5.12]){
          solid(x,.88,.24,2.2,'#f5dec9','#ffdda2')
          solid(x-.05,3.09,.36,.12,iron)
        }
        arch(4.23,2.46,'#a25839',.52)
        arch(4.23,2.27,'#462b25',.13)
        arch(4.23,2.21,'#181919')
        for(const r of [.78,1.48,2.08])arch(4.23,r,'#565759',.074)
        for(let k=1;k<8;k++){
          p.save();p.translate(3,4.23);p.rotate(Math.PI*k/8)
          solid(.27,-.031,1.84,.062,'#6b6b6a');p.restore()
        }
        solid(.77,0,4.46,4.25,'#2c2422')
        for(let j=0;j<3;j++){
          const x=.91+j*1.44
          solid(x,.09,1.32,3.1,iron)
          solid(x+.08,.51,1.16,2.41,'#3a4146','#987857')
          solid(x+.08,2.2,1.16,.085,'#26242a')
        }
        if(i===1){
          p.save();p.translate(3,3.35);p.scale(1,-1)
          p.fillStyle=night?'#ffdda5':'#e8d9b7'
          p.textAlign='center';p.font='.59px Georgia';p.fillText('T I C K E T S',0,0,4.04)
          p.restore()
        }
        if(i===2){
          solid(0,9.2,6,16.03,'#cdb89b')
          solid(0,21.16,6,.12,'#897052')
          solid(0,23.98,6,.12,'#897052')
          p.clearRect(.61,9.24,4.78,13.78)
        }else{
          arch(20.07,2.64,'#794133',.72)
          arch(20.07,2.79,'#b96c4e',.27)
          arch(20.07,2.49,'#a65436',.24)
          arch(20.07,2.36,'#582e21',.09)
          for(let j=0;j<34;j++){
            p.save();p.translate(3,20.07);p.rotate(Math.PI*j/34)
            solid(2.35,-.013,.59,.026,'#dbad8c');p.restore()
          }
          p.beginPath();p.moveTo(2.51,23.36);p.lineTo(3.49,23.36)
          p.lineTo(3.32,22.31);p.lineTo(2.68,22.31);p.closePath()
          p.fillStyle=night?'#000':'#e3cbab';p.fill()
          p.clearRect(.69,9.2,4.62,10.9)
          p.save();p.globalCompositeOperation='destination-out'
          arch(20.07,2.31,'#000');p.restore()
        }
        p.save();p.globalCompositeOperation='source-atop';glow(9.18,16.14);glow(0,8);p.restore()
      }else{
        // The arcade is open below the clerestory, with steel inside.
        solid(0,0,6,29,'#151821')
        const deep='#2e3039'
        for(let j=0;j<5;j++){
          const y=9+j*3.18
          solid(0,y,6,.09,deep)
          solid(0,y+.12,6,.12,'#11161e')
          solid(.48,y+.22,1.3,.082,'#936646','#ffbd69')
          solid(3.9,y+.22,1.7,.082,'#a5683b','#ffd28b')
        }
        if(i===3){
          p.save();p.translate(0,10.08);p.rotate(.75)
          solid(0,-.11,8,.24,'#30323a');p.restore()
          solid(0,10.1,6,.72,'#161420')
          for(let t=0;t<14;t++)solid(.26+t*.412,10.31,.18,.19,'#9a3f29','#fc3d21')
        }
        for(let j=i===3?4:0;j<7;j++)for(let k=0;k<2;k++){
          const y=9+j*2.02,v=Math.floor(11*j+21*rng()),x=k*3
          const c='rgb('+(32+v)+','+(45+v)+','+(51+v)+')'
          const lit=i===5&&(j===2||j===1&&k===0||j===5&&k===1)||i===4&&j===2
          solid(x+.05,y+.047,2.9,1.93,c,lit?'#b6a17a':'#1e1921')
          solid(x+.066,y+.07,2.86,.15,'#18171933',lit?'#584a3c':'#231a15')
          solid(x+.05,y+1.88,2.9,.08,'#b3baba3b')
          if(j%3===2)solid(x,y-.18,3,.87,'#31323a')
          if(j===4&&i===3)solid(x,y-.52,3,1.23,iron)
        }
      }
      p.restore()
    }
  })
}

// Original vector lettering follows the curve of the main sign. Drawing
// strokes explicitly keeps the width and apertures independent of fonts.
function letters(){
  return canvasMap(960,216,p=>{
    p.lineJoin='round';p.lineCap='butt'
    p.shadowColor='#23170ece';p.shadowBlur=4;p.shadowOffsetX=4;p.shadowOffsetY=6
    const stroke=(color:string,width:number,pts:number[])=>{
      p.beginPath();p.moveTo(pts[0],pts[1])
      for(let i=2;i<pts.length;i+=2)p.lineTo(pts[i],pts[i+1])
      p.strokeStyle=color;p.lineWidth=width;p.stroke()
    }
    const arc=(color:string,w:number,x:number,y:number,r:number,a:number,z:number)=>{
      p.beginPath();p.arc(x,y,r,a,z);p.strokeStyle=color;p.lineWidth=w;p.stroke()
    }
    const red='#f23c32',white='#f5f3e9',orange='#f05732'
    arc(red,18,202,162,139,3.82,5.61)
    arc(white,26,90,134,55,.73,5.56)
    for(const x of [172,308])stroke(white,25,[x,68,x,192])
    stroke(white,25,[235,43,235,162,240,179,260,188,279,183])
    stroke(white,23,[205,85,278,85])
    for(const x of [370,554]){
      stroke(orange,23,[x+88,63,x,63,x,181,...(x===554?[x+88,181]:[])])
      stroke(orange,23,[x,120,x+75,120])
    }
    stroke(orange,23,[506,51,506,192])
    stroke(orange,23,[688,51,688,181,771,181])
    stroke(orange,23,[853,63,807,63,807,181,853,181])
    arc(orange,23,853,122,59,-Math.PI/2,Math.PI/2)
  })
}

function roundel(){
  return canvasMap(256,256,p=>{
    const disk=(r:number,color:string)=>{
      p.beginPath();p.arc(128,128,r,0,Math.PI*2)
      p.fillStyle=color;p.fill()
    }
    disk(127,'#e0753e');disk(121,'#f7ede0');disk(115,'#143e86');disk(108,'#fbecdb')
    p.clip()
    p.fillStyle='#164790';p.fillRect(0,97,256,104)
    const rng=random(19620411)
    for(let i=16;i<240;i+=16)p.fillRect(i,56+32*rng(),13,45)
    p.fillRect(73,49,16,55);p.fillRect(78,33,4,26)
    p.fillRect(129,47,19,55);p.fillRect(137,28,3,30)
    p.translate(121,154);p.rotate(-.12)
    p.font='italic bold 87px Georgia';p.textAlign='center';p.lineWidth=5
    p.strokeStyle='#faead3';p.strokeText('Mets',0,15)
    p.fillStyle='#ed6e33';p.fillText('Mets',0,15)
  })
}

export function fieldLights(b:Batch){
  const kit=b.kit
  if(!kit.has('Citi Field masonry')){
    const map=kit.keep(letters())
    kit.set('Shea medallion',new T.MeshStandardMaterial({map:kit.keep(roundel()),alphaTest:.45}))
    kit.set('Citi Field letters',new T.MeshStandardMaterial({map,alphaTest:.32,emissiveMap:map,emissive:0xffffff}))
    kit.set('Citi Field masonry',new T.MeshStandardMaterial({
      map:kit.keep(sheet(false)),alphaTest:.5,emissiveMap:kit.keep(sheet(true)),emissive:0xfff1de,roughness:.74
    }))
    kit.set('Citi Field bulbs',new T.MeshBasicMaterial())
    const wash=canvasMap(64,192,(p,w,h)=>{
      const g=p.createLinearGradient(0,h,0,0)
      g.addColorStop(0,'#ffdda8de');g.addColorStop(.31,'#ffb66c66')
      g.addColorStop(.74,'#ffa86024');g.addColorStop(1,'#ffb76d00')
      p.fillStyle=g;p.fillRect(0,0,w,h)
      p.globalCompositeOperation='destination-in'
      const t=p.createLinearGradient(0,0,w,0)
      t.addColorStop(0,'#ffffff00');t.addColorStop(.5,'#fff');t.addColorStop(1,'#ffffff00')
      p.fillStyle=t;p.fillRect(0,0,w,h)
    })
    kit.set('Citi Field uplights',new T.MeshBasicMaterial({
      map:kit.keep(wash),blending:T.AdditiveBlending,transparent:true,depthWrite:false
    }))
  }
  const lettersGlow=kit.material('Citi Field letters') as T.MeshStandardMaterial
  const windows=kit.material('Citi Field masonry') as T.MeshStandardMaterial
  const bulbs=kit.material('Citi Field bulbs')
  const uplights=kit.material('Citi Field uplights')
  return (night:number)=>{
    lettersGlow.emissiveIntensity=.31+night*2.78
    windows.emissiveIntensity=night*1.17
    bulbs.color.setScalar(.68+5.52*night)
    uplights.visible=night>.002
    uplights.opacity=night*.93
  }
}
