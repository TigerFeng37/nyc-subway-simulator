// Small glass-cutting vocabulary for the two Jerome Avenue installations.
// The narrow facets catch white light independently of the wider outlines
// of the leaded figures. Coordinates use a 300-unit square drawing field.
import type {Ctx} from './nyc-sign-graphics.ts'
import {random} from './geometry.ts'

export const gold='#ffbd24',sun='#ffed73',red='#eb412c',pink='#f17daa',violet='#8a3dac',
  sea='#10bdd2',blue='#115aaf',night='#233472',snow='#f4fbf3',leaf='#54b538',fir='#107b52',lead='#192030'
export function studio(p:Ctx,seed:number){
  const rng=random(seed)
  p.strokeStyle=lead;p.lineWidth=4.5;p.lineJoin='round';p.lineCap='round'
  function shape(color:string){
    p.fillStyle=color;p.closePath();p.fill();p.stroke()
  }
  function poly(color:string,...xy:number[]){
    p.beginPath();p.moveTo(xy[0],xy[1])
    for(let i=2;i<xy.length;i+=2)p.lineTo(xy[i],xy[i+1])
    shape(color)
  }
  const rect=(color:string,x:number,y:number,w:number,h:number)=>poly(color,x,y,x+w,y,x+w,y+h,x,y+h)
  function oval(color:string,x:number,y:number,w:number,h=w,t=0){
    p.beginPath();p.ellipse(x,y,w,h,t,0,2*Math.PI);shape(color)
  }
  function stem(color:string,width:number,...xy:number[]){
    p.save()
    for(const k of [-1,1]){
      p.lineWidth=k<0?width+7:width;p.strokeStyle=k<0?lead:color
      p.beginPath();p.moveTo(xy[0],xy[1])
      for(let i=2;i<xy.length;i+=2)p.lineTo(xy[i],xy[i+1])
      p.stroke()
    }
    p.restore()
  }
  function fade(a:string,b:string){
    const g=p.createLinearGradient(68,0,235,300)
    g.addColorStop(0,a);g.addColorStop(1,b);p.fillStyle=g;p.fillRect(0,0,300,300)
  }
  function building(x:number,y:number,w:number,c:string,step=23){
    rect(c,x,y,w,300-y)
    rect(night,x-2,y-6,w+4,10)
    for(let u=x+8;u<x+w-10;u+=step)for(let v=y+15;v<300;v+=step+6)
      rect(rng()>.5?sun:'#9cd7d8',u,v,11,16)
  }
  function bird(x:number,y:number,c:string){
    poly(gold,x+23,y+19,x+27,y+44,x+49,y+47,x+35,y+40)
    poly(c,x-84,y-21,x-36,y+5,x-95,y+33,x-22,y+18,x-5,y-4)
    oval(snow,x,y,59,37,-.2)
    oval(c,x-19,y-8,52,26,.32)
    poly(c,x-60,y-13,x-20,y-38,x+21,y-4,x-29,y+1)
    oval(c,x+39,y-26,29,27)
    oval(snow,x+44,y-34,9)
    oval(lead,x+46,y-35,4)
    poly(gold,x+63,y-26,x+90,y-16,x+65,y-13)
  }
  function blossom(x:number,y:number,r:number){
    for(let i=0;i<6;i++){
      const a=Math.PI*i/3
      oval(i%2?pink:red,x+r*Math.cos(a),y+r*Math.sin(a),r,.6*r,a)
    }
    oval(sun,x,y,r*.67)
  }
  return {rng,poly,rect,oval,stem,fade,building,bird,blossom}
}

export type Studio=ReturnType<typeof studio>

export function facets(p:Ctx,seed:number,river:boolean){
  const rng=random(seed+9751)
  const n=river?12:8,m=river?15:10
  type XY=[number,number]
  const grid=Array.from({length:m+1},(_,j)=>Array.from({length:n+1},(_,i)=>[
    (i+(i>0&&i<n?rng()*.81-.405:0))*300/n,
    (j+(j>0&&j<m?rng()*.81-.405:0))*300/m
  ] as XY))
  p.lineWidth=river?1.51:2.89
  p.strokeStyle=river?'#171c26bd':'#12172de3'
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const [a,b]=grid[j].slice(i,i+2),[d,c]=grid[j+1].slice(i,i+2)
    p.beginPath()
    p.moveTo(...a);p.lineTo(...b);p.lineTo(...c);p.lineTo(...d);p.closePath()
    p.fillStyle=rng()>.49?'#10123321':'#fcfff526';p.fill();p.stroke()
    p.beginPath();p.moveTo(...a);p.lineTo(...c);p.lineTo(...d);p.closePath()
    p.fillStyle=rng()>.34?'#ffe9b411':'#192c4418';p.fill()
    if(rng()>.746)p.stroke()
    p.strokeStyle='#ffffff6e'
    p.beginPath();p.moveTo(a[0]+3,a[1]+2.5);p.lineTo(b[0]-2,b[1]+2.5);p.stroke()
    p.strokeStyle=river?'#171c26bd':'#12172de3'
  }
}
