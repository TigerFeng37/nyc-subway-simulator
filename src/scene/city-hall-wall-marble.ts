import {random} from './geometry.ts'

// Three lengths of pale marble. Some fine calcite seams run alongside
// coarser grey veins. The wall geometry follows the same three joints.
export function wallMarble(p:CanvasRenderingContext2D,w:number,h:number){
  const rng=random(193)
  p.fillStyle='#ece8de';p.fillRect(0,0,w,h)
  for(let i=0;i<112;i++){
    const x=rng()*w,y=rng()*h,r=8+rng()*h*.87
    const grain=p.createRadialGradient(x,y,0,x,y,r)
    grain.addColorStop(0,i%3?'#7e899728':'#fffef448')
    grain.addColorStop(1,'#81786700')
    p.fillStyle=grain;p.fillRect(x-r,y-r,r*2,r*2)
  }
  for(let i=0;i<49;i++){
    let x=rng()*w,y=rng()*h
    const slope=rng()-.36
    p.beginPath();p.moveTo(x,y)
    for(let j=0;j<28;j++){
      x+=rng()*6-1;y+=slope*2+rng()*4-2
      p.lineTo(x,y)
    }
    p.strokeStyle='#52606d12';p.lineWidth=3+rng()*4;p.stroke()
    p.strokeStyle=i%3?'#43536838':'#ffffff93';p.lineWidth=.3+rng()*1.1;p.stroke()
  }
  for(let i=0;i<3600;i++){
    p.fillStyle=i%3?'#45403320':'#ffffff59'
    p.fillRect(rng()*w,rng()*h,.45+1.7*rng(),.55+1.3*rng())
  }
  for(let i=0;i<3;i++){
    const x=w*i/3
    p.fillStyle='#533c2cac';p.fillRect(x,0,1,h)
    p.fillStyle='#fffdf5a1';p.fillRect(x+1,0,1,h)
  }
  const grime=p.createLinearGradient(0,0,0,h)
  grime.addColorStop(0,'#4a392989');grime.addColorStop(.11,'#55483e00')
  grime.addColorStop(.88,'#55483e00');grime.addColorStop(1,'#4a3929b0')
  p.fillStyle=grime;p.fillRect(0,0,w,h)
}
