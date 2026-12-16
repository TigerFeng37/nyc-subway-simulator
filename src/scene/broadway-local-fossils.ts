// 137 St–City College. New bronze tile studies in the spirit of Steve
// Wood's Fossils. Square modules fit the surrounding glazed tile joints.
import {MeshStandardMaterial,LatheGeometry,Vector2} from 'three'
import {type Batch,random} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {plate} from './union-signs.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Wall} from './atlas-wall.ts'

function bronze(b:Batch,mode:number){
  const key='city-college-cast-'+mode
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=b.kit.keep(canvasMap(224,224,(p,w,h)=>{
    const glow=p.createRadialGradient(80,44,12,111,111,165)
    for(const [i,c] of ['#9b7245','#775532','#503524','#321f1d'].entries())glow.addColorStop(i/3,c)
    p.fillStyle=glow;p.fillRect(0,0,w,h)
    const r=random(904+mode)
    for(let i=0;i<2187;i++){
      p.fillStyle=r()>.5?'#1c281d65':'#ffd99050';p.fillRect(w*r(),h*r(),r()*4+.8,r()*2+.6)
    }
    p.lineJoin='round';p.lineCap='round'
    for(const [v,t,c] of [[7,23,'#281c13'],[0,20,'#8d5427'],[-3,11,'#cd8842'],[-6,4,'#ffdc95']] as const){
      p.save();p.translate(111,113+v);p.strokeStyle=c;p.fillStyle=c;p.lineWidth=t;p.beginPath()
      if(mode===0){
        for(let i=0;i<138;i++){
          const a=i*.091,r=3+i*.641;p.lineTo(r*Math.cos(a),r*Math.sin(a))
        }
      }else if(mode===1){
        for(let i=0;i<5;i++){
          p.rotate(2*Math.PI/5)
          p.moveTo(0,0);p.quadraticCurveTo(17,-38,-8,-86)
          for(let j=0;j<5;j++){
            p.moveTo(-2,-11-j*13);p.lineTo(12,-9-j*13)
          }
        }
      }else if(mode===2){
        p.moveTo(-83,62);p.quadraticCurveTo(-25,-19,73,-76)
        for(let i=0;i<6;i++){
          const x=i*21-55,y=44-i*18
          p.moveTo(x,y);p.quadraticCurveTo(x+17,y-24,x+3,y-49)
          p.moveTo(x,y);p.quadraticCurveTo(x+32,y+9,x+50,y-5)
        }
      }else{
        for(let i=0;i<9;i++){
          const a=.4+i*.291,r=81+i%2*8
          p.moveTo(0,65);p.quadraticCurveTo(26*Math.cos(a),-7,r*Math.cos(a),-r*Math.sin(a))
        }
      }
      p.stroke();p.restore()
    }
    p.lineWidth=4;p.strokeStyle='#a67846';p.strokeRect(3,3,w-6,h-6)
  }))
  b.kit.set(key,new MeshStandardMaterial({map,bumpMap:map,bumpScale:.022,metalness:.42,roughness:.43,
    emissiveMap:map,emissive:0xffd4a8,emissiveIntensity:.113}))
  return key
}

export function casts(w:Wall,d:number,i:number){
  const size=.3048,center=(Math.floor(d/size)+.5)*size,first=Math.abs(i)%4
  for(const [index,[u,v]] of [[-1,0],[0,0],[0,1],[1,1],[2,2]].entries()){
    if(index===1&&i%3!==0||index>=3&&i%2===0)continue
    const t=center+u*size,y=.148+(v+3.5)*size
    w.box('base',t,y,.304,.304,.032,0x61452a,.034)
    w.face(bronze(w.ctx.b,(index+first)%4),t,y,.298,.298,.053)
  }
}

const capital=new LatheGeometry([
  [.416,0],[.505,.052],[.565,.094],[.571,.193],[.536,.267],[.556,.296],
  [.615,.358],[.636,.467],[.615,.536],[.535,.592],[.52,.607]
].map(([r,h])=>new Vector2(r,h)),24)
export function collegePost(ctx:BayContext,d:number,x:number,width:number){
  const {b,f,y}=ctx,top=y-.258
  const key=plate(b,'137-city-wrap',1672,153,(p,w,h)=>{
    p.fillStyle='#101113';p.fillRect(0,0,w,h)
    p.fillStyle='#fff';p.fillRect(0,14,w,4)
    p.textAlign='center';p.textBaseline='middle'
    for(const j of [0,836]){
      p.font='bold 122px "Helvetica Neue",Arial';p.fillText('137',j+165,87,231)
      p.font='bold 78px "Helvetica Neue",Arial';p.fillText('City College',j+549,86,441)
    }
  })
  b.pole('stone',d,x,f+.108,width*.536,.216,0x292828)
  b.pole('base',d,x,(f+top)/2-.146,width*.5,top-f-.591,0xf1e6d6)
  b.pole(key,d,x,top-.929,width*.505,.228,0xffffff)
  b.pole('stone',d,x,top-.641,width*.513,.068,0xd9cdbb)
  b.place(capital,'paint',d,x,top-.609,width,1,width,0x8d3e42)
  b.pole('base',d,x,top+.049,width*.582,.102,0xcac1b4)
  for(const h of [f+.256,f+1.173,top-1.106])b.pole('base',d,x,h,width*.502,.008,0xbdb3a6)
}
