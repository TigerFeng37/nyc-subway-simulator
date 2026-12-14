import * as T from 'three'
import type {Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'

const pale=0xd5cabb,limestone=0xb5aa99,brass=0xd7aa55,vein=0x938575
const cupola=0x803f39,dark=0x2c3433,glazing=0x3b5664
const tau=2*Math.PI
const ball=new T.SphereGeometry(.5,12,7)
const disk=new T.CylinderGeometry(.5,.5,1,32)
const arch=new T.TorusGeometry(.5,.072,5,20,Math.PI)

// Fit radial sections to the roof returns above 42 m. The weather vane
// and the survey center of the drum are slightly off the parcel center.
const drumX=-.89,drumN=.55
const profile=[[9.37,42.72],[9.22,43.53],[8.71,44.85],[8.1,46],[7.4,47],
  [6.52,48.14],[5.64,49.03],[4.64,49.94],[3.36,50.97],[2.16,51.64],[0,51.94]]
const shell=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),48)

function dome(b:Batch){
  const x=drumX,n=drumN
  const ring=(y:number,r:number,h:number,tone:number)=>{
    b.place(disk,'base',n,x,y,r*2,h,r*2,tone)
  }
  ring(39.33,9.13,6.95,pale)
  for(const [h,r,t,tone] of [
    [36.91,9.49,.79,vein],[37.44,9.49,.24,pale],[37.91,9.24,.18,limestone],
    [41.56,9.24,.13,vein],[42.34,9.44,.42,limestone],[42.63,9.63,.24,pale]
  ])ring(h,r,t,tone)
  b.place(shell,'base',n,x,0,1,1,1,cupola)
  for(let j=0;j<24;j++){
    const a=j*tau/24,s=Math.sin(a),c=Math.cos(a)
    const at=(r:number,y:number)=>b.coord(n-c*r,x+s*r,y)
    for(let i=1;i<profile.length-1;i++){
      const [r0,h0]=profile[i-1],[r1,h1]=profile[i]
      b.rod('base',at(r0+.036,h0),at(r1+.036,h1),.061,brass,.125)
    }
    b.place(ball,'base',n-c*9.32,x+s*9.32,42.98,.34,.65,.34,brass)
    if(j%3===0)b.box('base',n-c*9.12,x+s*9.12,39.51,.48,4.73,.47,pale,a)
    const v=a+tau/48
    for(const [r,w,tone] of [[9.11,1.78,limestone],[9.17,1.54,pale],[9.23,1.32,glazing]]){
      b.place(disk,'base',n-Math.cos(v)*r,x+Math.sin(v)*r,39.66,w,.13,w*1.27,tone,v,Math.PI/2)
    }
  }
  for(const [h,r,t,tone] of [
    [51.86,2.31,.4,dark],[52.41,1.8,.81,vein],[53.09,2.05,.62,dark],[53.51,2.27,.23,brass],
    [54.21,1.61,1.19,dark],[57.63,1.63,.36,vein],[58.02,1.94,.45,brass],[58.34,1.67,.28,dark]
  ])ring(h,r,t,tone)
  for(let j=0;j<8;j++){
    const a=j*tau/8,s=Math.sin(a),c=Math.cos(a)
    b.pole('base',n-c*1.34,x+s*1.34,56.06,.166,3.44,limestone)
    b.pole('base',n-c*2.09,x+s*2.09,53.9,.055,.97,dark)
    b.rod('base',b.coord(n-c*2.09,x+s*2.09,54.39),
      b.coord(n-Math.cos(a+tau/8)*2.09,x+Math.sin(a+tau/8)*2.09,54.39),.05,dark,.081)
  }
  b.place(ball,'base',n,x,58.47,3.49,3.28,3.49,cupola)
  ring(60.3,.245,.78,brass)
  b.pole('base',n,x,62.35,.082,4.21,brass)
  b.place(ball,'base',n,x,61.74,.82,.82,.82,brass)
  for(const y of [62.32,63.9])b.box('base',n,x,y,2.41,.123,.124,brass)
}

function masonry(b:Batch){
  const e=Math.PI/2
  for(const [x,n,w,d] of [[-.6,1.54,19.6,27.72],[-19.9,3.1,19.12,23.3]]){
    b.box('base',n,x,19.2,w,34.4,d,limestone)
    for(const [h,t,extra,color] of [[15.4,1.8,.53,vein],[22.21,.53,.49,vein],[22.67,.4,.68,pale],
      [30.81,.31,.46,vein],[31.1,.22,.72,pale],[31.77,.62,.53,vein],[32.3,.36,1.25,pale],
      [35.47,.28,.19,vein],[36.18,.42,.85,pale]])
      b.box('base',n,x,h,w+extra,t,d+extra,color)
    for(const a of [0,e,-e,Math.PI]){
      const breadth=a===e||a===-e?d:w
      const dist=(a===e||a===-e?w:d)/2
      const piece=(u:number,z:number,y:number,w:number,h:number,d:number,col:number)=>{
        b.box('base',n+u*Math.sin(a)-z*Math.cos(a),x+u*Math.cos(a)+z*Math.sin(a),y,w,h,d,col,a)
      }
      for(const sign of [-1,1]){
        piece(sign*(breadth/2-.75),dist,23.27,1.56,16.2,.71,pale)
        for(const j of [0,1,2,3])piece(sign*(5+j*.87),dist+.44,23.5,.47,14.91,.62,pale)
        for(const t of [16.88,20.87,24.8,29.13]){
          piece(sign*6.55,dist+.04,t,2.4,2.73,.21,dark)
          piece(sign*6.54,dist+.2,t-1.45,2.81,.28,.39,pale)
        }
      }
      piece(0,dist+.07,19.19,8.97,5,.15,dark)
      piece(0,dist+.19,24.59,7.9,4.36,.34,glazing)
      const cx=x+Math.sin(a)*(dist+.36),cn=n-Math.cos(a)*(dist+.36)
      b.place(disk,'base',cn,cx,25.71,7.82,.16,7.82,glazing,a,Math.PI/2)
      b.place(arch,'base',cn,cx,25.71,8.28,8.28,3.61,pale,a)
      for(let j=-4;j<=4;j++){
        const dy=Math.sqrt(15.6-(j*.8)**2)
        piece(j*.8,dist+.5,24.25+dy/2,.116,dy+3.1,.12,pale)
      }
      for(let j=-8;j<=8;j++)piece(j*1.05,dist+.38,31.68,.33,.45,.34,pale)
      piece(0,dist+.23,30.16,9.2,.87,.51,vein)
    }
  }
  // Rectangular rear face and clock visible from the passing train.
  b.box('base',13.85,-.11,26.49,14.25,25.05,5.66,pale)
  b.place(disk,'base',16.73,-.11,25.6,4.21,.45,4.21,brass,Math.PI,Math.PI/2)
  b.place(disk,'base',16.97,-.11,25.6,3.82,.17,3.82,vein,Math.PI,Math.PI/2)
  b.place(disk,'base',17.09,-.11,25.6,2.89,.21,2.89,pale,Math.PI,Math.PI/2)
  for(let j=0;j<12;j++){
    const a=tau*j/12
    b.box('base',17.24,-.11+Math.sin(a)*1.21,25.6+Math.cos(a)*1.21,.14,.32,.08,vein,0,0,-a)
  }
  for(const [a,length] of [[-.84,1.13],[1.08,.86]])
    b.box('base',17.27,-.11+Math.sin(a)*length/2,25.6+Math.cos(a)*length/2,.13,length,.09,dark,0,0,-a)
}

// The lettering on the east wall across Driggs is just below the dome
// from Marcy. Keep it on the building as the camera rounds the S bend.
function tradeSign(b:Batch){
  const key='Marcy • Peter Luger'
  if(!b.kit.has(key)){
    const map=b.kit.keep(canvasMap(768,408,p=>{
      p.fillStyle='#d4bb90';p.fillRect(0,0,768,408)
      p.fillStyle='#4b2d20';p.fillRect(24,70,720,144)
      p.textAlign='center'
      p.fillStyle='#fff0ca';p.font='bold 112px Georgia,serif';p.fillText('Peter Luger',384,177,684)
      p.fillStyle='#41271b';p.font='bold 66px Georgia,serif';p.fillText('STEAK HOUSE',384,286,668)
      p.font='bold 32px Georgia,serif';p.fillText('BROOKLYN          GREAT NECK',384,370,672)
    }))
    b.kit.set(key,new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffd29e}))
  }
  const sign=b.kit.material(key) as T.MeshStandardMaterial
  b.box('base',.16,46.62,17.34,38.1,28.7,27.2,0x584843)
  for(const h of [15.7,21.25,26.67,31.93])b.box('base',.16,46.62,h,38.29,.39,27.44,0x806e5f)
  for(const side of [-1,1])for(let i=0;i<12;i++){
    for(let j=0;j<3;j++){
      const x=29.47+3.09*i,y=18.39+j*5.35
      b.box('base',.16+13.65*side,x,y,1.74,3.1,.19,0x2e3437)
      b.box('base',.16+13.81*side,x,y-1.63,2.14,.32,.26,limestone)
    }
  }
  b.box('base',.16,46.62,32.07,38.31,.73,27.56,0x454143)
  b.box('base',10.47,30.68,33.39,4.1,3.15,7.37,0x4e423d)
  b.box('base',1.25,65.86,24.21,1.21,10.17,18.83,0x332824)
  b.face(key,1.25,66.51,24.21,18.41,9.78,Math.PI/2)
  for(let i=-2;i<=2;i++)b.box('base',1.25+3.98*i,66.77,29.45,1.56,.18,.72,dark)
  return (night:number)=>{sign.emissiveIntensity=.61*night}
}

export function bank(b:Batch){
  const dx=Math.sin(.4403),dz=-Math.cos(.4403)
  let lighting:(night:number)=>void
  b.onRail(d=>({x:2328.62+dx*d,z:2757.9+dz*d,y:0,dx,dz,yaw:-.4403,pitch:0}),()=>{
    masonry(b)
    dome(b)
    lighting=tradeSign(b)
  })
  return lighting!
}
