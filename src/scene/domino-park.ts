import * as T from 'three'
import {paving} from './curbs.ts'
import {type Batch,random} from './geometry.ts'
import {tree} from './streetscape.ts'

const iron=0x3a3733,blue=0x68a8a9,pale=0x8fc9c6,green=0x316a71
const stone=0xb4aca2,grain=0x8a6542,ash=0x767069
const silo=new T.CylinderGeometry(.5,.5,1,19)
const mast=new T.CylinderGeometry(.5,.5,1,7)

// The original pale blue gantries are restored in the raised position.
// Both booms face the river. A dark iron frame runs through their legs.
function gantry(b:Batch,n:number){
  const x=22.5,top=28.37
  for(const side of [-1,1]){
    const mid=n+side*2.41
    for(const s of [-1,1]){
      b.rod('base',b.coord(mid,x+s*5,4),b.coord(mid,x+s*3,14.9),.33,blue,.42)
      b.rod('base',b.coord(mid,x+s*5,4.68),b.coord(mid,x-s*3,14.1),.094,green,.16)
      b.rod('base',b.coord(n+s*2.44,x+side*4.59,6.84),b.coord(n-s*2.44,x+side*3.36,14.1),.135,blue,.23)
    }
    b.box('base',mid,x,14.62,13.48,.84,.56,blue)
    b.box('base',mid,x,10.9,9.11,.27,.25,pale)
    // Lattice chords follow the inclined conveyor.
    const at=(v:number,r:number)=>b.coord(n+side*1.35,x+2.57-9.4*v+r,11.68+15.61*v+r*.6)
    for(const r of [-1,1]){
      b.rod('base',at(0,r),at(1,r),.173,blue,.27)
      b.rod('base',at(.17,r),b.coord(n+side*1.35,x+6.2,15.1),.149,blue,.31)
    }
    for(let i=0;i<9;i++){
      const r=i%2?-1:1
      b.rod('base',at(i/9,r),at((i+1)/9,-r),.077,pale,.144)
      b.rod('base',at(i/9,-1),at(i/9,1),.079,green,.145)
    }
    b.rod('base',at(.95,1),b.coord(n+side*1.35,x+6.2,15),.041,iron,.072)
    b.box('base',n+side*1.35,x+5.13,13.54,.91,4.16,.86,green)
  }
  b.box('base',n,x+1.16,12.41,6.71,3.97,4.41,blue)
  b.box('base',n,x+1.3,16.05,4.98,2.43,3.41,pale)
  b.box('base',n,x-1.3,16.19,.23,1.29,3.12,0x284446)
  b.box('base',n,x-6.55,top-.91,1.97,.83,3.22,pale)
  for(let i=0;i<=7;i++){
    b.box('base',n,x+2.57-i*9.4/7,11.68+15.61*i/7,.31,.35,2.93,blue)
  }
}

function artifactWalk(b:Batch){
  const x=18.94
  b.box('base',292.6,x,8.16,4.11,.54,142.12,blue)
  b.box('base',292.6,x,8.52,4.07,.26,142.13,0x8f7565)
  for(const s of [-1,1]){
    b.box('base',292.6,x+s*1.98,9.62,.092,.121,142,iron)
    b.box('base',292.6,x+s*1.98,9.19,.071,.088,142,iron)
    for(let j=0;j<48;j++)b.box('base',222+3*j,x+s*1.98,9.12,.079,1.17,.069,iron)
  }
  for(let i=0;i<21;i++){
    const n=222.6+6.86*i
    b.box('base',n,x+1.49,9.71,.48,11.98,.56,iron)
    b.box('base',n,x,7.72,4.59,.41,.57,iron)
    if(i%2===0){
      b.box('base',n,x-1.49,5.74,.3,4.28,.41,iron)
      b.rod('base',b.coord(n,x-1.49,4.7),b.coord(n,x+1.49,7.63),.105,iron,.16)
    }
  }
  for(const h of [11.55,15.59])b.box('base',291.22,x+1.51,h,.42,.41,137.77,iron)
  gantry(b,351.09)
  gantry(b,366.3)

  // Three small playground volumes, the process tower and slide.
  for(const [n,w,d,h] of [[267.2,7,6.1,3.93],[277.4,4.37,5.2,8.34],[285.78,4.1,4.39,5.7]]){
    b.box('base',n,10.33,4+h/2,w,h,d,0x774a37)
    b.box('base',n,10.33,4.19+h,w+.53,.38,d+.58,blue)
    for(let i=-1;i<=1;i++)b.box('base',n+i*1.29,10.32,2.66+h,w+.12,1.57,.68,0x293633)
  }
  b.rod('base',b.coord(277.42,8.21,9.13),b.coord(270.56,5.1,4.33),.42,pale,.8)

  // Four salvaged tanks stand at the Fog Bridge south of the fountain.
  for(let i=0;i<4;i++){
    const n=108.36+i*4.81,x=i%2?11.64:8.56,r=1.94
    b.place(silo,'base',n,x,9.45,r*2,11.01,r*2,[0x38646a,0x426979,0x63514a,0x364f55][i])
    for(const h of [4.86,8.21,11.34,14.83])b.place(silo,'base',n,x,h,4.04,.23,4.04,iron)
    for(let j=0;j<3;j++)b.box('base',n+(j-1)*.46,x-r,7.14+j*2.75,.15,2.62,.069,0x85503b)
  }
  b.box('base',115,15.34,4.56,2.18,.27,24.75,iron)
  for(const x of [14.33,16.34])b.box('base',115,x,5.67,.09,.112,24.73,iron)
}

function quay(b:Batch){
  // The mapped bulkhead turns slightly at the south end. Keep the
  // fender line just outside the land triangles used by the river.
  for(const [a,z,x,slope] of [[-2.1,118,-1.93,-.0157],[118,390.5,-2.79,0]]){
    const n=(a+z)/2,length=z-a
    b.box('base',n,x+.42,1.06,1.48,4.83,length,0x66605b,-slope)
    b.box('base',n,x+.45,3.58,1.94,.59,length,stone,-slope)
    for(const h of [4.31,4.94])b.box('base',n,x+.44,h,.095,.087,length,0x5e645f,-slope)
    for(let j=a+1;j<z;j+=3.74){
      const u=x+(j-n)*slope
      b.box('base',j,u+.44,4.29,.114,1.33,.127,0x6f797c)
      b.box('base',j,u-.38,1,.43,3.8,.64,0x4a433e)
    }
  }
  b.box('base',196,49.12,1.65,100.74,4.08,396,0xa9a095)
  b.box('base',12,31.92,1.71,6.56,4.09,56.24,0x918882)
  const pavers=paving(b.kit)
  b.sweep(pavers,-1.68,392.5,[[-1.15,3.81],[4.73,3.81]],0xbbb7ac,1.6,8)
  for(let i=0;i<33;i++){
    const n=4+i*11.85
    b.box('base',n,4.13,5.88,.11,4.36,.11,0x81888a)
    b.place(mast,b.kit.has('cityLamp')?'cityLamp':'light',n,4.13,8.03,.52,.37,.52,0xffe1b5)
    b.box('base',n,4.13,8.29,.69,.106,.69,0x737d7c)
    if(i%3===0)b.box('base',n+2.54,-1.53,4.14,.57,.69,.71,iron)
    if(i%4===0)for(let k=0;k<4;k++)b.box('base',n+6.82,4.54+.22*k,4.32,.178,.103,3.12,grain)
  }
  const road=b.kit.has('asphalt')?'asphalt':'bed'
  for(const [a,z,x,width] of [[45,207,30.26,9.55],[207,308,27.33,8.32],[-15,395,107,15.02]]){
    b.box('base',(a+z)*.5,x,1.57,width+7.51,4.13,z-a,ash)
    b.sweep(road,a,z,[[x-width/2,3.79],[x+width/2,3.79]],0xa69f98,1,7)
    for(let j=a+4;j<z;j+=6.25)b.box('base',j,x,3.826,.163,.044,2.39,0xbfa261)
    for(const u of [x-width*.5,x+width*.5])b.box('base',(a+z)*.5,u,3.83,.41,.24,z-a,stone)
  }
  for(const n of [45.4,119.93,217.82,308.22]){
    b.box('base',n,65.49,3.77,71.21,.19,9.79,0x736c65)
    for(let i=-3;i<=3;i++)b.box('base',n+.83*i,34.69,3.93,3.77,.079,.48,0xede6d5)
  }
}

function planting(b:Batch){
  const rng=random(20180610)
  const grass=b.kit.has('grass')?'grass':'base'
  const lawn=(x:number,n:number,w:number,d:number)=>{
    b.box('base',n,x,3.81,w,.34,d,0x615238)
    b.sweep(grass,n-d/2,n+d/2,[[x-w*.5,4.02],[x+w*.5,4.02]],grass==='base'?0x637341:0x9caa81,3,5)
  }
  for(const [x,n,w,d] of [[15,13.4,16.1,26],[14.6,41.4,18,23],[15.6,76.1,17,29.7],
    [12.6,100.3,17.2,9],[14.33,137.1,16.45,17],[15.24,184.62,19.1,11.8],
    [14.01,201.14,17.18,14.89],[12.17,249.54,12.7,19],[10.37,315,12.57,33],[9.85,356.64,11,38],
    [46,166,7,72],[40.8,88,5.19,41.7],[39.17,263.7,4.5,61]])lawn(x,n,w,d)
  b.box('base',74.7,15.74,4.084,13.89,.075,22.67,0xdac9a3)
  b.box('base',74.71,15.74,6.07,10.26,.56,.11,0x858787)
  for(const s of [-1,1])b.box('base',74.7,15.74+s*5.22,5.41,.13,2.84,.13,0x917437)
  // The fountain occupies the center of the park. Domino Square sits
  // on the far side of River Street, between the two tower sites.
  b.box('base',163.71,13.28,3.856,12.07,.27,22.91,0x667c83)
  for(let i=0;i<8;i++)b.box('base',163.71,19.82+i*.79,4.111+i*.311,.82,.42,23.96,i%2?0x967456:ash)
  for(let j=-2;j<=2;j++)for(let k=-4;k<=4;k++){
    const h=.48+rng()*1.74
    b.box('base',163.71+k*2.23,12.56+j*2.13,4+h*.5,.112,h,.116,0xbed5d5)
  }
  b.box('base',82.61,74.25,3.87,50.18,.37,52.38,0xa59b8b)
  b.box('base',82.61,74.25,4.12,33,.21,33,0x9fa3a0)
  for(let i=0;i<6;i++){
    b.box('base',82.61,92+i*.83,4.27+i*.31,.86,.41,37,stone)
    b.box('base',63.9-i*.81,76.48,4.27+i*.31,35,.41,.88,stone)
  }
  for(const n of [62.6,102.21])for(const x of [55,86])lawn(x,n,7.38,7.01)
  const shadow=(x:number,n:number,w:number,d:number,y=4.099)=>b.face('shadow',n,x,y,w,d,0,0x999999,-Math.PI/2)
  shadow(53.38,167,25.77,79.43)
  shadow(46.03,24.12,27.44,31.23)
  shadow(42.5,266,23.47,76.22)
  if(!b.kit.has('cityTree'))return
  for(const [x,a,z,step,h] of [[21,4,73,8,6],[20,89,144,7,7],[18,184,247,8,6],
    [6,126,147,8,5],[7,179,214,6,5],[8,8,49,6,6],[10,239,258,7,4],
    [38,54,108,7,8],[41,129,206,6,8],[38,226,303,7,6],[62,54,106,9,7],
    [91,52,108,8,6],[6,292,345,11,5],[65,389,425,7,7]]){
    for(let n=a;n<z;n+=step){
      const u=x+rng()*2.93-1.41,v=n+rng()*3.7,height=h*(.81+.58*rng())
      const p=b.coord(v,u,3.8)
      shadow(u,v,height*1.03,height*.85,4.13)
      tree(b,p.x,p.y,p.z,height,rng,n<56||n>125&&n<209?'mid':false,8)
    }
  }
}

export function park(b:Batch){
  quay(b)
  artifactWalk(b)
  planting(b)
}
