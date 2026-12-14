import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {type Batch,HALF,PI} from './geometry.ts'
import {canvasMap,type Surfaces} from './materials.ts'

// One sheet serves all intersections. The three round lenses and the walk
// display share a row, so the hand and traffic head always change together.
const frames=['walk','hand','blank','amber','red'] as const
export const cycle=72
export function signalPhase(mark:number){return (Math.round(mark/80)%12)*6}
function indications(){
  return canvasMap(512,128*frames.length,p=>{
    p.lineCap='round';p.lineJoin='round'
    for(const state of frames){
      p.fillStyle='#0c1011';p.fillRect(0,0,512,128)
      const active=state==='red'?0:state==='amber'?1:2
      for(let n=0;n<3;n++){
        const x=64+n*128
        const glass=p.createRadialGradient(x,60,8,x,64,64)
        glass.addColorStop(0,n===active?['#ff4222','#ffb621','#10ffae'][n]:['#351310','#2b1f10','#0c211f'][n])
        glass.addColorStop(1,n===active?['#c20400','#dd6700','#08b174'][n]:'#060707')
        p.fillStyle=glass;p.fillRect(n*128,0,128,128)
        p.strokeStyle='#ffffff16';p.lineWidth=1.5
        for(let r=8;r<59;r+=5){
          p.beginPath();p.arc(x,64,r,0,PI*2);p.stroke()
        }
      }
      p.save();p.translate(384,0)
      if(state==='walk'){
        p.fillStyle=p.strokeStyle='#fff7df'
        p.beginPath();p.arc(72,22,10,0,2*PI);p.fill()
        p.lineWidth=18;p.beginPath();p.moveTo(66,42);p.lineTo(58,68);p.stroke()
        p.lineWidth=11
        for(const line of [[34,62,45,44,65,39,81,56,95,62],[33,108,57,67,76,84,84,108]]){
          p.beginPath()
          for(let i=0;i<line.length;i+=2)p.lineTo(line[i],line[i+1])
          p.stroke()
        }
      }else if(state!=='blank'){
        p.strokeStyle=p.fillStyle='#ff580c';p.lineWidth=11
        for(const [x,y] of [[47,29],[61,19],[75,24],[89,35]]){
          p.beginPath();p.moveTo(x,y);p.lineTo(x,73);p.stroke()
        }
        p.beginPath();p.moveTo(41,58);p.lineTo(94,58);p.lineTo(94,86)
        p.lineTo(81,107);p.lineTo(53,107);p.lineTo(24,64)
        p.quadraticCurveTo(26,52,41,70);p.fill()
      }
      p.restore()
      // Fine LED grid fades naturally into the mipmaps at train distance.
      p.fillStyle='#100d0d44'
      for(let j=0;j<512;j+=5)p.fillRect(j,0,1,128)
      for(let j=0;j<128;j+=5)p.fillRect(0,j,512,1)
      p.translate(0,128)
    }
  })
}

type Bank={sheet:T.Texture;phases:Map<number,T.Texture>}
const banks=new WeakMap<Surfaces,Bank>()
function show(map:T.Texture,seconds:number){
  // Three seconds of amber and two of all-red before the other approach.
  const t=seconds%cycle
  const frame=t<22?'walk':t<31?(t%1<.5?'hand':'blank'):t<34?'amber':'red'
  map.offset.y=1-(frames.indexOf(frame)+1)/frames.length
}
export function updateStreetSignals(kit:Surfaces,seconds:number){
  banks.get(kit)?.phases.forEach((map,phase)=>show(map,seconds+phase))
}
function display(kit:Surfaces,phase:number){
  const key='street-led-'+phase
  if(kit.has(key))return key
  let bank=banks.get(kit)
  if(!bank){
    bank={sheet:kit.keep(indications()),phases:new Map()}
    banks.set(kit,bank)
  }
  // UV transforms differ, but all phases retain the same texture source.
  const map=kit.keep(bank.sheet.clone())
  bank.phases.set(phase,map)
  map.repeat.y=1/frames.length
  show(map,phase)
  kit.sign(key,map,2.62)
  kit.material(key).side=T.FrontSide
  return key
}

const pitch=.343,yellow=0xe79b25,black=0x262624
function head(){
  const parts:T.BufferGeometry[]=[]
  const part=(g:T.BufferGeometry,color:number,x:number,y:number,z:number)=>{
    const tint=new T.Color(color),c=new Float32Array(g.attributes.position.count*3)
    for(let i=0;i<c.length;i+=3)tint.toArray(c,i)
    g.setAttribute('color',new T.BufferAttribute(c,3))
    parts.push(g.translate(x,y,z))
  }
  const glass:T.BufferGeometry[]=[]
  for(let n=0;n<3;n++){
    const y=(1-n)*pitch
    part(new T.BoxGeometry(.385,.339,.291),yellow,0,y,0)
    part(new T.BoxGeometry(.352,.325,.032),0x473729,0,y,.151)
    part(new T.CylinderGeometry(.156,.156,.045,20).rotateX(HALF),black,0,y,.18)
    // Open-bottom visors shade the lamps without hiding them from below.
    const hood=new T.CylinderGeometry(.153,.153,.21,16,1,true,-2.14,4.28).rotateX(-HALF)
    const pos=hood.attributes.position
    for(let j=0;j<pos.count;j++)if(pos.getZ(j)>0)pos.setZ(j,.037+pos.getY(j)*.52)
    hood.computeVertexNormals()
    part(hood,0x212324,0,y,.298)
    for(const sign of [-1,1])part(new T.BoxGeometry(.021,.09,.056),yellow,sign*.18,y,.154)
    const lens=new T.CircleGeometry(.137,24)
    const uv=lens.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,(n+.02+.96*uv.getX(i))*.25,.02+.96*uv.getY(i))
    glass.push(lens.translate(0,y,.204))
  }
  for(const k of [-1,1]){
    part(new T.BoxGeometry(.052,.96,.029),0xb8751f,k*.102,0,-.15)
    part(new T.CylinderGeometry(.056,.056,.088,8),0x815d30,0,k*.55,0)
  }
  return {case:mergeGeometries(parts),glass:mergeGeometries(glass)}
}
const signal=head()
const pedestrian=new T.PlaneGeometry(.459,.459).translate(0,0,.108)
const uv=pedestrian.attributes.uv
for(let i=0;i<uv.count;i++)uv.setXY(i,.754+.242*uv.getX(i),.016+.968*uv.getY(i))

function trafficHead(b:Batch,d:number,x:number,h:number,yaw:number,phase:number){
  const key='street-signal'
  if(!b.kit.has(key))b.kit.set(key,new T.MeshStandardMaterial({vertexColors:true,roughness:.58,metalness:.19}))
  b.place(signal.case,key,d,x,h,1,1,1,0xffffff,yaw)
  b.place(signal.glass,display(b.kit,phase),d,x,h,1,1,1,0xffffff,yaw)
}

function walkHead(b:Batch,d:number,x:number,h:number,yaw:number,phase:number){
  const a=d-.286*Math.cos(yaw),u=x+.286*Math.sin(yaw)
  b.box('base',(d+a)/2,(x+u)/2,h,.082,.082,.29,black,yaw)
  b.box('base',a,u,h,.537,.537,.176,yellow,yaw)
  b.box('base',a,u,h,.493,.493,.202,black,yaw)
  b.box('base',a-.13*Math.cos(yaw),u+.13*Math.sin(yaw),h+.241,.493,.026,.117,black,yaw)
  b.place(pedestrian,display(b.kit,phase),a,u,h,1,1,1,0xffffff,yaw)
}

// Opposite corners share a clock, including when the train reverses or a
// block is unloaded. A lower, post-mounted head fits beneath shallow spans.
export function trafficMast(b:Batch,d:number,x:number,k:number,yaw:number,mark:number,tall:boolean,incoming=true){
  const phase=signalPhase(mark),across=(phase+cycle/2)%cycle
  const steel=0x89908e,top=tall?6.25:4.85,level=tall?5.09:3.27
  b.pole('base',d,x,top/2,.098,top,steel)
  b.pole('base',d,x,.496,.153,.78,0x646f6e)
  for(const y of [.21,.87,top])b.pole('base',d,x,y,.166,.076,0x595f5f)
  if(tall){
    const end=x-3.61*k
    b.rod('base',b.coord(d,x,5.81),b.coord(d,end-.18*k,5.81),.065,steel)
    b.rod('base',b.coord(d,x,6.16),b.coord(d,end,5.81),.032,steel)
    b.pole('base',d,end,5.739,.052,.197,0x555c58)
    trafficHead(b,d,end,level,k>0?0:PI,phase)
  }else{
    b.box('base',d-k*.174,x,level,.086,.092,.35,steel)
    trafficHead(b,d-k*.35,x,level,k>0?0:PI,phase)
  }
  if(incoming){
    b.box('base',d,x+k*.284,level,.578,.092,.086,steel)
    trafficHead(b,d,x+k*.58,level,yaw,across)
  }
  walkHead(b,d,x,2.36,k>0?0:PI,phase)
  walkHead(b,d,x,2.36,-k*HALF,across)
}
