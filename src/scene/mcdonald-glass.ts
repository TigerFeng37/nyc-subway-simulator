// Original panes for the side platforms. The motifs, media and locations
// follow the MTA catalogue. No photographs or reproductions are used.
import type {BayContext} from './nyc-bay.ts'
import {PI,random} from './geometry.ts'

const groups:Record<string,number[]>={
  F29:[-54,0,51],F31:[-68,-4,55],F32:[-44,0,41],F33:[-52,0,56],
  F34:[-49,0,47],F36:[-66,-3,51],F38:[-59,0,58]
}

// Three groups of five bays per platform. Keep each run intact beside
// the exit stair, including when the F course is reversed.
export function panes({deck,id,north}:BayContext,a:number,z:number,count:number){
  const marks=groups[id]
  if(!marks||count<18)return
  const index=new Map<number,number>()
  for(const offset of marks){
    const t=(deck.d+north*offset-a)/(z-a)
    if(t<=0||t>=1)continue
    const mid=Math.max(2,Math.min(count-3,Math.floor(t*count)))
    for(let j=-2;j<=2;j++)index.set(mid+j*north,2+j)
  }
  return index
}

type Ctx=CanvasRenderingContext2D
function wash(c:Ctx,a:string,b:string){
  const g=c.createLinearGradient(0,0,193,320)
  g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,384,320)
}
function ellipse(c:Ctx,x:number,y:number,a:number,b:number,angle:number,color:string){
  c.beginPath();c.ellipse(x,y,a,b,angle,0,2*PI);c.fillStyle=color;c.fill()
}
function pressed(c:Ctx,part:number){
  const hot=part===1||part===3
  wash(c,hot?'#294c4c':'#274572',hot?'#412f50':'#14616d')
  const pale=hot?'#ffb77c':'#d7ee7d',blue=hot?'#72c8b6':'#72baca'
  for(let i=-1;i<9;i++)for(let j=-1;j<8;j++){
    const x=i*56+(j%2)*28,y=j*47
    ellipse(c,x,y,20,11,PI/2,blue)
    ellipse(c,x,y,17,9,PI/2,hot?'#c84859':'#274486')
    ellipse(c,x,y,10,5,PI/2,pale)
    for(let k=0;k<6;k++){
      const a=PI/3*k
      ellipse(c,x+23*Math.cos(a),y+23*Math.sin(a),4,1.9,a,'#d0eff9ae')
    }
  }
  for(const x of [0,192,384])for(const y of [0,160,320]){
    const count=y===160?12:8
    for(let j=0;j<count;j++){
      const a=PI*2*j/count
      ellipse(c,x+34*Math.cos(a),y+34*Math.sin(a),32,7,a,'#e6f7f68f')
      ellipse(c,x+37*Math.cos(a),y+37*Math.sin(a),21,3,a,hot?'#dd4664':'#173f80')
    }
    ellipse(c,x,y,13,13,0,pale);ellipse(c,x,y,7,7,0,'#f58648')
  }
}

function sky(c:Ctx,part:number){
  const rng=random(612+part)
  wash(c,part===2?'#986baa':'#356599',part%2?'#fbc5a7':'#a2d1ec')
  // Reflected clouds around angled, transparent seams.
  for(let i=0;i<8;i++){
    c.save();c.translate(192,160);c.rotate(PI*i/4);if(i%2)c.scale(1,-1)
    c.beginPath();c.moveTo(0,0);c.lineTo(312,-130);c.lineTo(312,130);c.closePath();c.clip()
    const cloud=random(915+part*54)
    c.fillStyle=i%3?'#79bbd32f':'#ffb89765';c.fillRect(0,-130,300,260)
    for(let j=0;j<79;j++){
      const x=29+cloud()*211,y=(cloud()-.54)*57+Math.sin(x*.04)*28
      ellipse(c,x,y,10+cloud()*33,4+cloud()*13,-.21,'#ffffff25')
    }
    c.beginPath();c.moveTo(0,0);c.lineTo(280,116)
    c.lineWidth=rng()*2.5;c.strokeStyle='#f6f4f788';c.stroke()
    c.restore()
  }
}
function coral(c:Ctx,part:number){
  const rng=random(231+part*53)
  wash(c,'#88d9d277','#f4e2b795')
  for(let i=0;i<20;i++){
    const x=rng()*411-12,y=rng()*310,r=rng()*58+16
    const color=['#f08942','#cf3741','#0d7a97','#2a8271','#608c37','#ffd569'][i%6]
    for(let j=0;j<4;j++){
      c.beginPath()
      for(let k=0;k<97;k++){
        const t=2*PI*k/96,rad=r*(1+.261*Math.sin(t*(5+part))+.128*Math.sin(13*t))*(1-j*.177)
        c.lineTo(x+rad*Math.cos(t),y+rad*Math.sin(t)*.842)
      }
      c.closePath();c.strokeStyle=j%2?color:'#ffeeabb0';c.lineWidth=j%2?5:3;c.stroke()
      c.fillStyle=color+(j%2?'40':'99');c.fill()
    }
  }
}
function reflections(c:Ctx,part:number){
  wash(c,'#7295b5','#d9c99d')
  const rng=random(321+part)
  for(let i=0;i<3;i++){
    c.save();c.globalAlpha=.74-i*.14
    c.transform(i===1?-1:1,.08*(i-1),-.07*i,1,i===1?384:0,i*19)
    for(let j=-1;j<6;j++){
      const x=j*79,y=rng()*131+36
      c.fillStyle=['#ac704c','#5c6763','#db9272','#b49b82'][(i+j+1)%4]
      c.fillRect(x,y,78,330);c.fillStyle='#323e42';c.fillRect(x-2,y-5,82,11)
      for(let k=0;k<3;k++)for(let o=0;o<4;o++){
        c.fillStyle=rng()<.43?'#202d33':'#aecee1'
        c.fillRect(x+8+k*22,y+16+o*44,14,25)
      }
      c.fillStyle=i===1?'#f2c93c':'#a12723';c.fillRect(x,205,78,22)
    }
    c.restore()
  }
}
function tree(c:Ctx,part:number){
  wash(c,'#fffef4','#f3ebda')
  const rng=random(91+part*17)
  function limb(x:number,y:number,a:number,n:number){
    const l=n*(9+rng()*6),u=x+Math.sin(a)*l,v=y-Math.cos(a)*l
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+(u-x)*.61,y+(v-y)*.32,u,v)
    c.lineWidth=n*n*.583;c.strokeStyle=part%2?'#79365a':'#005c75';c.stroke()
    if(n>1)for(const k of [-1,1])limb(u,v,a+k*(.24+rng()*.79),n-1)
    else for(let j=0;j<9;j++)ellipse(c,u+26*(rng()-.5),v+26*(rng()-.5),7,3,rng()*PI,
      ['#d74938c0','#805793cf','#e68f1ec3','#2590a1c9'][(j+part)%4])
  }
  limb(part%2?74:321,337,part%2?.49:-.52,6)
}
function gestures(c:Ctx,part:number){
  wash(c,'#f3d19aa0','#f9f6da98')
  const rng=random(53+part),color=['#ed503d','#1b55a1','#db8539','#7b326a','#188e7a','#e8c429']
  for(let i=0;i<8;i++){
    const x=rng()*380,y=rng()*279,w=rng()*582-233,h=rng()*445-66
    for(let j=0;j<14;j++){
      c.beginPath();c.moveTo(x+j*3,-71)
      c.bezierCurveTo(w+j*4,y-90,384-w,y+j*7,h+j*2,384)
      c.lineWidth=3+rng()*7;c.strokeStyle=color[(i+part)%6]+(j%3?'85':'bc');c.stroke()
    }
  }
}
function ink(c:Ctx,part:number){
  wash(c,'#e4e9edb8','#afc3c5b0')
  const rng=random(738+part*51)
  for(let j=0;j<147;j++){
    const x=rng()*444-29,y=rng()*339,r=8+rng()*41
    for(let i=0;i<3;i++){
      c.beginPath();c.arc(x,y,r+i*3.15,-PI/2,PI*(.6+rng()))
      c.lineTo(x+r*1.88,320-y);c.lineTo(388,320-y+i*2)
      c.lineWidth=i===0?1.66:.73;c.strokeStyle=j%7?'#27385596':'#17689199';c.stroke()
    }
    ellipse(c,x,y,2.44,2.44,0,'#16364b')
  }
}
function vista(c:Ctx,part:number){
  const rng=random(995+part)
  wash(c,'#a8b5b88f','#eff2ee94')
  for(let i=0;i<100;i++){
    const x=rng()*624-120,y=90*Math.sin(.011*x+part*.789)+rng()*133+63
    ellipse(c,x,y,11+rng()*112,rng()*68,-.34,'#fffef626')
  }
  if(part<6){
    const tree=(x:number,y:number,a:number,h:number,n:number)=>{
      const v=x+Math.cos(a)*h,u=y+Math.sin(a)*h
      c.beginPath();c.moveTo(x,y);c.lineTo(v,u);c.lineWidth=1.8*n
      c.strokeStyle='#19252ad6';c.stroke()
      if(n){
        for(const s of [-1,1])tree(v,u,a+s*(rng()*.68+.16),h*(.813+rng()*.14),n-1)
      }else{
        for(let i=0;i<7;i++)ellipse(c,v+rng()*61-30,u+rng()*31-14,19,4+rng()*4,a+.41*i,'#101b1ed4')
      }
    }
    tree(12,333,-.965,92,6-part)
    if(part<3)tree(386,-4,2.462,76,4)
  }else{
    const line=(x:number,y:number,v:number,u:number,w:number)=>{
      c.beginPath();c.moveTo(x,y);c.lineTo(v,u);c.lineWidth=w
      c.strokeStyle='#101c21e6';c.stroke()
    }
    const curve=(x:number)=>173-139*Math.cos(x*.0056+(part-8)*2.15)
    for(let x=-24;x<410;x+=48){
      const y=curve(x),u=curve(x+48)
      line(x,y,x,321,9)
      line(x,y,x+48,u,12)
      line(x,y-25,x+48,u-25,3)
      line(x,y-25,x,y,4)
      for(let j=0;j<4;j++){
        const z=y+j*86
        line(x,z,x+48,z+86,4)
        line(x,z+86,x+48,z,3)
      }
    }
  }
}
const painted:Record<string,(c:Ctx,part:number)=>void>={
  F29:pressed,F31:sky,F32:coral,F33:reflections,F34:tree,F36:gestures,F38:ink,F39:vista
}
export function culverGlass(c:Ctx,id:string,part:number){
  if(!painted[id])return false
  painted[id](c,part)
  return true
}
