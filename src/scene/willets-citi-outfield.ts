import * as T from 'three'
import {canvasMap} from './materials.ts'
import {random,type Batch} from './geometry.ts'
import {tree} from './streetscape.ts'
import {bayFace,line,wall} from './willets-citi-details.ts'

const brick=0x955640,ledge=0xcab99d,iron=0x303237,soffit=0x252529

// A continuous, lower outfield profile is visible on the long approach
// from Flushing. The ramps between the taller wings stay open at the top.
type Site=[x:number,z:number]
function wing(b:Batch,a:Site,v:Site,h:number,ramp=false){
  const dx=v[0]-a[0],dz=v[1]-a[1],w=Math.hypot(dx,dz),yaw=Math.atan2(-dz,dx)
  const n=Math.round(w/7.89),pitch=w/n
  const rng=random(Math.round(a[0]*100+a[1]))
  wall(b,a[0],a[1],yaw,()=>{
    const y=ramp?h-9.63:h
    // Set the return back at each corner so that the hidden face of a
    // slab never emerges through the next bank of windows.
    b.box('base',4.8,w*.5,y*.5,w-3.3,y,6.1,soffit)
    b.box('base',2.61,w*.5,5.81,w-2.2,11.6,5.28,brick)
    b.box('base',1.7,w*.5,y-.47,w-.36,.81,4.7,ledge)
    b.box('base',1.24,w*.5,y-1.88,w-.17,2.21,3.01,brick)
    b.box('base',.31,w*.5,11.7,w+.03,.54,1.89,ledge)
    b.box('base',.12,w*.5,3.52,w+.07,1.26,.51,0x706358)
    b.box('base',-3.71,w*.5,2.51,w+.18,1.08,8.67,0x988e82)
    if(ramp){
      for(let i=0;i<3;i++)b.box('base',3,w*.5,y+.25+i*4.68,w-.65,.55,7.13,iron)
      b.box('base',4.37,w*.5,y+4.8,w-1.81,9.6,2.29,brick)
    }
  })
  for(let i=0;i<n;i++){
    const t=(i+.5)/n
    wall(b,a[0]+dx*t,a[1]+dz*t,yaw,()=>{
      const y=ramp?h-9.63:h
      bayFace(b,5,.54,pitch+.05,3.2,y-3.2)
      bayFace(b,6,-.22,pitch+.03,3.2,8.4)
      b.box('base',-.52,-pitch/2,(y+8.9)/2,.79,y-12,.79,ledge)
      b.box('base',-.41,0,10.76,pitch+.08,.58,.41,brick)
      if(i%2===0&&b.kit.has('cityTree')){
        const p=b.coord(-5.56,0,3.02)
        tree(b,p.x,p.y,p.z,6.54+rng()*3.29,rng,'mid')
        b.face('shadow',-5.24,0,3.104,9.34,7.12,0,0xffffff,-Math.PI/2)
      }
      if(ramp){
        b.box('base',-.48,-pitch/2,h*.5,.63,h,.69,iron)
        for(let j=0;j<2;j++)line(b,-.51,-pitch*.5,y+4.68*j,-.51,pitch*.5,y+4.68*j+4.68,.31,iron)
      }
    })
  }
}

// The ad spaces are procedural, using a fixed skyline and team colors.
// Their lighting follows the stadium clock, independent of any game.
function panel(){
  return canvasMap(768,432,(p,w,h)=>{
    const grad=p.createLinearGradient(0,0,w,h)
    grad.addColorStop(0,'#101d3b');grad.addColorStop(.52,'#243e88');grad.addColorStop(1,'#070f26')
    p.fillStyle=grad;p.fillRect(0,0,w,h)
    const rng=random(19691016)
    for(let x=0;x<w;x+=18){
      const height=Math.floor(rng()*157)
      p.fillStyle='#0d1735';p.fillRect(x,h-height,19,height)
      p.fillStyle='#e3bb9774'
      for(let j=0;j<height/5-2;j++)if(rng()>.51)p.fillRect(x+3,h-j*5,11,1)
    }
    p.fillStyle='#ed6c3e'
    p.fillRect(0,h-27,w,9);p.fillRect(0,16,w,9)
    p.fillStyle='#f9eadb';p.textAlign='center';p.font='bold 43px Arial'
    p.fillText('N E W   Y O R K',w/2,103)
    p.save();p.translate(360,255);p.rotate(-.11)
    p.font='italic bold 228px Georgia';p.strokeStyle='#f4ebd6';p.lineWidth=13
    p.strokeText('Mets',0,49);p.fillStyle='#e35d29';p.fillText('Mets',0,49);p.restore()
    p.fillStyle='#25273149'
    for(let i=0;i<h;i+=3)p.fillRect(0,i,w,1)
  })
}

function displays(b:Batch){
  const key='Citi Field displays'
  if(!b.kit.has(key)){
    const map=b.kit.keep(panel())
    b.kit.set(key,new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xfffcfb,emissiveIntensity:.53}))
  }

  // The older center board supplies the measured bearing and center.
  // Allow for the larger dual-sided LED display installed in 2023.
  wall(b,12188.77,-2541.46,-.2289,()=>{
    for(let j=-2;j<=2;j++){
      b.box('base',0,j*11.8,25.4,1.48,22.8,2.16,iron)
      if(j<2)line(b,0,j*11.8,18.5,0,(j+1)*11.8,31.3,.57,iron)
    }
    b.box('base',0,0,45.29,54.11,31.39,4.86,iron)
    b.face(key,-2.52,0,45.29,53.54,30.19,0)
    b.face(key,2.53,0,45.29,33.6,19.08,Math.PI)
    for(let j=-4;j<=4;j++){
      b.box('base',0,j*3.9,63.77,.41,6.2,.73,iron)
      if(j<4)line(b,.2,j*3.9,61,.2,(j+1)*3.9,66.79,.23,iron)
    }
    b.box('base',0,0,66.81,31.47,.19,1.03,iron)
    for(const side of [-1,1])b.face('Citi Field letters',side*1.11,0,63.94,27.9,6.26,side>0?Math.PI:0)
  })

  // From the east, the Seaver Way display is nearly broadside to the
  // approaching 7, with a separate steel light standard behind it.
  wall(b,12242.69,-2518.62,1.94,()=>{
    for(let j=-3;j<=3;j++)b.box('base',0,j*8.59,30,.56,15.1,.8,iron)
    b.box('base',0,0,43.91,53.13,20.34,3.59,iron)
    b.face(key,-1.86,0,43.91,31.9,19.71,0)
    for(const side of [-1,1]){
      b.box('base',-1.83,side*21.26,43.91,9.99,19.68,.34,side<0?0xd9a93a:0x314976)
    }
    for(let i=0;i<=7;i++)b.box('base',0,0,32.81+i*2.97,53.68,.19,4.02,iron)
    b.face('Citi Field letters',-11.91,0,24.72,24.71,5.57,0)
  })
  wall(b,12267.09,-2476.87,.989,()=>{
    for(const x of [-12.37,12.37]){
      b.box('base',0,x,33.84,.51,17.13,.64,iron)
      for(let i=0;i<6;i++)line(b,-1.21,x,29+i*2.1,1.21,x,31.1+i*2.1,.22,iron)
    }
    b.box('base',0,0,39.05,25.66,5.81,1.36,iron)
    b.face('Citi Field letters',-.77,0,39.07,24.75,5.57,0)
    b.box('base',0,0,31.35,25.43,8.93,1.96,0x802e2c)
    b.face(key,-1.11,0,31.38,16.88,8.47,0)
    for(const x of [-12.37,12.37])b.box('base',0,x,24.53,1.22,7.16,1.37,iron)
  })
}

export function outfield(b:Batch){
  const east:Site=[12254.72,-2398.28],ramp:Site=[12257.8,-2429.21]
  const offices:Site=[12294,-2438.53],corner:Site=[12238,-2578.8]
  const left:Site=[12027.68,-2517],west:Site=[12045.84,-2449.35]
  wing(b,east,ramp,37.56,true)
  wing(b,ramp,offices,23.96)
  wing(b,offices,corner,25.1)
  wing(b,corner,[12157,-2558.71],18.83)
  wing(b,[12157,-2558.71],left,27.71)
  wing(b,left,[12053.66,-2452.34],27.84)
  wing(b,[12053.66,-2452.34],west,37.61,true)
  displays(b)
  const screens=b.kit.material('Citi Field displays') as T.MeshStandardMaterial
  return (night:number)=>{screens.emissiveIntensity=.21+.86*night}
}
