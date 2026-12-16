// Original cut-outs and glass compositions for Liberty Avenue.
// The MTA catalogue identifies the materials, themes and panel groups.
import {MeshStandardMaterial,DoubleSide} from 'three'
import type {BayContext} from './nyc-bay.ts'
import {type Batch,HALF,PI,random} from './geometry.ts'
import {canvasMap} from './materials.ts'

type Ctx=CanvasRenderingContext2D
type Panel=[count:number,width:number,centers:number[]]
const locations:Record<string,Panel>={
  A59:[3,1.771,[-39.624,-1.524,57.912]],
  A60:[4,1.489,[-36.576,1.524,51.816]],
  A61:[3,1.624,[-51.054,53.34]],
  A63:[4,1.143,[-32.004,-.762,57.15]],
  A64:[4,1.492,[-59.436,-1.524,61.722]]
}
const silver='#d7d3c5'
function disk(c:Ctx,x:number,y:number,r:number){
  c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
}

function spiral(c:Ctx,k:number){
  c.translate(128,160);c.rotate(k*.681)
  for(let j=0;j<12;j++){
    c.rotate(PI/6)
    const tail=14+7*Math.sin(j*.731+k)
    c.beginPath();c.moveTo(tail,0)
    c.bezierCurveTo(69,5,118,24,91,129)
    c.bezierCurveTo(84,67,74,24,tail,0)
    c.fill()
    c.beginPath();c.moveTo(116,-6)
    c.bezierCurveTo(151,33,166,60,148,127)
    c.bezierCurveTo(147,71,131,38,116,-6)
    c.fill()
  }
}

// Twelve changing profiles for each direction. The inset border has a
// series number and each sheet has 19 × 19 apertures plus four corners.
function honeycomb(c:Ctx,k:number){
  for(const x of [8,248])for(const y of [8,312])disk(c,x,y,3.3)
  for(let i=0;i<19;i++)for(let j=0;j<19;j++){
    const t=(k*.318+i*.15+j*.111)
    c.beginPath()
    c.ellipse(19+i*12.1,17+j*15.17,4.947,6.16+.441*Math.cos(i*.3),Math.sin(t)*1.32,0,PI*2)
    c.fill()
  }
  c.font='bold 11px Arial';c.fillText(String(82+k)+' ST',21,309)
}

// Card faces alternate a compass rose, a little sail, the sunrise and
// an unfurling flower. The four names remain legible under the canopy.
function cards(c:Ctx,k:number){
  for(let i=0;i<4;i++){
    const x=i%2?237:19,y=i>1?302:18
    disk(c,x,y,6)
  }
  c.fillRect(16,39,224,219)
  c.globalCompositeOperation='source-over';c.fillStyle=c.strokeStyle=silver
  c.lineWidth=6
  for(let i=0;i<8;i++){
    const x=i*31+17
    c.beginPath();c.moveTo(x,37);c.lineTo(x+21,259);c.stroke()
  }
  c.save();c.translate(128,151)
  if(k%4===1){
    c.beginPath();c.moveTo(-83,42);c.lineTo(86,42);c.lineTo(45,72);c.lineTo(-41,72);c.fill()
    c.fillRect(-2,-84,5,129)
    for(const s of [-1,1]){
      c.beginPath();c.moveTo(s*9,-73);c.lineTo(s*9,31);c.lineTo(s*67,31);c.fill()
    }
  }else{
    const len=k%4===3?17:9
    for(let i=0;i<len;i++){
      c.rotate(2*PI/len)
      c.beginPath();c.moveTo(0,-18);c.lineTo(85,0);c.lineTo(0,15);c.fill()
      if(k%4===3)disk(c,65,0,10)
    }
    disk(c,0,0,k%4===2?42:28)
    if(k%4===2)for(let i=0;i<6;i++)c.fillRect(-109,11+i*14,218,6)
  }
  c.restore()
  c.globalCompositeOperation='destination-out'
  c.font='bold 25px Arial';c.textAlign='center'
  c.fillText(['WANDER','HOPE','WARMTH','GROW'][k%4],128,293,187)
}

function lace(c:Ctx,k:number){
  for(let j=0;j<2;j++)for(let i=0;i<3;i++){
    const x=10+i*81,y=19+j*143,r=(i+j+k)%3
    const apex=y+6*r
    c.beginPath();c.moveTo(x,y+39);c.lineTo(x+37,apex)
    c.lineTo(x+74,y+39);c.lineTo(x+58,y+39);c.lineTo(x+37,apex+14)
    c.lineTo(x+16,y+39);c.fill()
    for(let u=0;u<3;u++)for(let v=0;v<2;v++)
      c.fillRect(x+5+u*22,y+45+v*38,17,28)
    if(r===1)disk(c,x+37,y+32,6)
    for(let u=0;u<7;u++)disk(c,x+5+u*10,y+119,3.612)
  }
  for(let j=0;j<24;j++)disk(c,12+10*j,153,4.024)
}

function jewels(c:Ctx,k:number){
  const shades=['#ffbe47','#7dd9c5','#ad80c9','#5c91c1','#ef9162','#99d054']
  const rnd=random(352+k),points=[]
  for(let i=0;i<=4;i++)for(let j=0;j<=5;j++){
    const x=i*64+(i===0||i===4?0:17*rnd()-8)
    const y=j*64-21*Math.sin(i+k+j*.74)
    points.push({x,y})
    for(const n of [1,6]){
      const neighbor=points[points.length-1-n]
      if(!neighbor||n===1&&j===0)continue
      c.strokeStyle='#aeb7ba';c.lineWidth=7
      c.beginPath();c.moveTo(neighbor.x,neighbor.y);c.lineTo(x,y);c.stroke()
    }
  }
  for(const {x,y} of points){
    const r=8+13*rnd()
    c.fillStyle='#393939';disk(c,x,y,r+4.5)
    c.fillStyle='#ced9d9';disk(c,x,y,r+2.293)
    c.fillStyle=shades[Math.floor(rnd()*shades.length)];disk(c,x,y,r)
    c.fillStyle='#ffffff7e';disk(c,x-r*.3,y-r*.38,r*.253)
  }
}

function cutout(b:Batch,id:string,index:number){
  const key='liberty-screen-'+id+'-'+index
  b.ownSign(key)
  if(!b.kit.has(key)){
    const glass=id==='A61'
    const map=b.kit.keep(canvasMap(256,320,(c,w,h)=>{
      if(glass)return jewels(c,index)
      const g=c.createLinearGradient(0,0,w,h)
      g.addColorStop(0,'#979f9b');g.addColorStop(.36,'#f5f5eb')
      g.addColorStop(.61,'#afb1a6');g.addColorStop(.91,'#e3e3d6')
      c.fillStyle=g;c.fillRect(0,0,w,h)
      c.globalCompositeOperation='destination-out';c.fillStyle='#000'
      if(id==='A59')spiral(c,index)
      else if(id==='A60')honeycomb(c,index)
      else if(id==='A63')cards(c,index)
      else lace(c,index)
    }))
    b.kit.set(key,new MeshStandardMaterial({map,side:DoubleSide,alphaTest:.468,
      roughness:glass?.2:.281,metalness:glass?.12:.472,emissiveMap:map,
      emissive:0xffffff,emissiveIntensity:glass?.348:.058}))
  }
  return key
}

export function libertyPanels(ctx:BayContext,x:number,s:number){
  const {b,id,f,deck,north}=ctx
  const slots:number[][]=[],row=locations[id]
  if(!row)return slots
  const [count,pitch,centers]=row,span=pitch*count,m=0x225244
  for(const [j,offset] of centers.entries()){
    const d=deck.d+offset*north,a=d-span/2,z=d+span/2
    slots.push([a,z])
    b.sweep('base',a,z,[[x,f,.749],[x,f+.746,1.182]],0xe1dbc8,1.524)
    for(const h of [.142,.741,2.663])b.box('column',d,x,f+h,.136,.119,span,m)
    for(let i=0;i<=count;i++){
      const at=d+north*(i-count/2)*pitch
      b.box('column',at,x,f+1.372,.14,2.744,.083,m)
      if(i===count)continue
      const u=at+north*pitch/2,n=j*count+i
      const layer=(shift:number,part:number)=>{
        const v=x+shift*s
        b.face(cutout(b,id,part),u,v,f+1.701,pitch-.089,1.813,s*HALF)
        for(const k of [-1,1]){
          b.box('steel',u,v,f+1.701+k*.914,.053,.047,pitch-.052,0xa5aaa4)
          b.box('steel',u+k*(pitch/2-.056),v,f+1.701,.053,1.842,.046,0xa5aaa4)
        }
      }
      layer(.021,n)
      if(id==='A59'&&i===1)layer(-.078,n+7)
    }
  }
  return slots
}
