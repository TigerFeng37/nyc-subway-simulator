// A small original set of steel, iron and coloured glass reliefs for
// the nine piers of Woodhaven's mezzanine. Different silhouettes on
// adjacent bays and lamps on the beam distinguish them from the blues.
import {DoubleSide,MeshStandardMaterial} from 'three'
import {regoRoof as roof} from '../nyc-rego-site.ts'
import {random,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import type {Layout,Axis} from './hub-plan.ts'
import {run,box} from './hub-room.ts'

const brass=0xd3b091,nickel=0xd6c5b3,gunmetal=0x393634
function panel(b:Batch,n:number){
  const key='slattery-glass-'+n
  b.ownSign(key)
  if(!b.kit.has(key)){
    const map=b.kit.keep(canvasMap(328,916,(p,w,h)=>{
      const rng=random(1996+n*79)
      const cold=['#183f46','#24645f','#1a335e','#51899e','#a9c2ae','#6a6c5d']
      const warm=['#71231a','#ac4327','#b59350','#e7c5a1','#6d392d','#52414a']
      p.fillStyle='#c4ad96';p.fillRect(0,0,w,h)
      for(let j=0;j<2400;j++){
        p.fillStyle=j%2?'#5a38251a':'#fffde630'
        const x=rng()*w,y=rng()*h
        p.beginPath();p.moveTo(x,y);p.lineTo(x+32*rng(),y+8*rng())
        p.lineTo(x-7,y+24*rng());p.fill()
      }
      p.lineWidth=4;p.strokeStyle='#4b4335'
      for(const s of [-1,1]){
        p.save();p.translate(w*.5,h*.51);p.scale(s,1)
        if(n===1){
          for(const a of [1,-1]){
            p.save();p.scale(1,a)
            p.fillStyle='#2f2924'
            p.beginPath();p.moveTo(31,62);p.bezierCurveTo(237,-138,83,302,52,386)
            p.bezierCurveTo(48,234,169,6,31,62);p.fill();p.restore()
          }
        }
        const colors=n===0?warm:cold
        for(let j=0;j<12;j++){
          const y=-396+j*66
          p.fillStyle=colors[Math.floor(rng()*colors.length)]
          if(n===1){
            p.beginPath();p.moveTo(0,y);p.lineTo(23,y+22);p.lineTo(23,y+87);p.lineTo(0,y+66)
          }else if(n===2){
            if(j>2&&j<9)continue
            p.beginPath();p.arc(56,y+33,21,0,Math.PI*2);p.stroke();p.fill()
            p.beginPath();p.arc(116,y+33,21,0,Math.PI*2)
          }else{
            const r=93+rng()*52
            p.beginPath();p.moveTo(6,y+107);p.bezierCurveTo(57,y-39,r-33,y+29,r,y-33)
            p.bezierCurveTo(r,y+64,89,y+20,6,y+107)
          }
          p.closePath();p.fill();p.stroke()
        }
        p.restore()
      }
      if(n===2){
        p.fillStyle='#3d483f';p.fillRect(37,256,254,152)
        for(let i=0;i<48;i++){
          p.beginPath();p.moveTo(163,336)
          for(let j=i;j<=i+1;j++)
            p.lineTo(163+117*Math.cos(j*Math.PI/24),336+68*Math.sin(j*Math.PI/24))
          p.fillStyle=cold[i%6];p.fill()
        }
      }
    }))
    b.kit.set(key,new MeshStandardMaterial({map,bumpMap:map,bumpScale:.0023,
      side:DoubleSide,metalness:.413,roughness:.246,emissive:0xffeddb,emissiveMap:map,emissiveIntensity:.266}))
  }
  return key
}

function sleeve(b:Batch,d:number,x:number,index:number){
  const kind=[0,3,1,2,1,3,3,2,0][index],flat=kind!==3
  const h=roof-.386
  if(flat){
    b.box('steel',d,x,h/2+.093,.366,h,.349,gunmetal)
    const key=panel(b,kind)
    for(let j=0;j<4;j++){
      const s=Math.sin(j*Math.PI/2),c=Math.cos(j*Math.PI/2)
      const corner=(a:number,t:number)=>{
        const r=(kind===0?.416-.183*t:kind===1?.286+.039*Math.sin(6*t):.294)
        return b.coord(d+c*r-s*r*a,x+s*r+c*r*a,.094+h*t)
      }
      b.ribbon(key,0xffffff,10,(t,k)=>[corner(2*k-1,t),k,t])
      for(let i=0;i<10;i++)b.rod('steel',corner(1,i/10),corner(1,(i+1)/10),.016,nickel)
    }
    if(kind===2)for(let j=0;j<5;j++)
      b.box('chrome',d,x,1.047+j*.066,.631,.051,.631,brass)
  }else{
    b.pole('steel',d,x,h/2+.089,.313,h,nickel)
    for(const [j,color] of [0x236875,0x90452c,0x335364,0x923c22].entries()){
      const y=.571+j*.482
      b.pole('paint',d,x,y,.323,.133,color)
      for(const s of [-1,1])b.pole('chrome',d,x,y+s*.069,.33,.019,brass)
    }
  }
  const rim=kind===0?.933:.756
  b.box('steel',d,x,.055,rim,.11,rim,brass)
  b.box('steel',d,x,roof-.301,.721,.131,.721,nickel)
  b.box('base',d,x,roof-.226,.813,.04,.818,gunmetal)
  for(const k of [-1,1]){
    b.pole('base',d,x+k*.71,roof-.278,.082,.147,gunmetal)
    b.pole('lamp',d,x+k*.71,roof-.357,.066,.025,0xffeac1)
  }
}

export function woodhavenPiers(state:Layout,b:Batch,axis:Axis){
  run(state,b,axis,()=>{
    for(let j=0;j<9;j++){
      const d=3.733+Math.floor(j/3)*4.572,x=(j%3-1)*3.81
      sleeve(b,d,x,j)
      state.blocks.push(box(axis,d-.482,d+.482,x-.482,x+.482))
    }
  })
}
