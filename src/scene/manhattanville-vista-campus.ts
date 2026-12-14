import * as T from 'three'
import type {Batch} from './geometry.ts'
import {face,east,north,type Bays} from './manhattanville-vista-detail.ts'

const white=0xd0dbe1,ash=0x6c757d
const cool=0xa6b4b8,ink=0x273544

// The pale fluted rainscreen of 600 W 125th. The back of its core,
// visible over the adjacent prewar walk-up, has few windows.
function residence(b:Batch,bays:Bays){
  const x=-38.1,n=-4.9,w=28,d=27.6,base=19.2,step=3.39,top=base+32*step
  b.box('base',n,x,7,w,5,d,ash)
  b.box('base',n,x,14.28,w-.8,9.8,d-.8,ink)
  bays.wrap('greene',x,n,9.4,w,9.8,d,12,2,12,0,0xbac9d0)
  for(const a of [0,east,north,-east]){
    const cx=x+Math.sin(a)*(a===0||a===north?d:w)/2,cn=n-Math.cos(a)*(a===0||a===north?d:w)/2
    const width=a===0||a===north?w:d
    if(a!==0)bays.panel('residence',cx,cn,base,width,top-base,a,12,32)
    face(b,cx,cn,a,()=>{
      for(let j=-6;j<=6;j++){
        const u=width*j/12
        if(j%3===0)b.box('base',.07,u,14.2,.38,9.94,.43,white)
        if(a===0)continue
        const major=j%3===0
        b.box('base',-.12,u,(base+top)/2,major?.51:.14,top-base,major?.43:.3,major?white:0xb9cad3)
        if(major)b.box('base',-.19,u+.235,(base+top)/2,.047,top-base,.31,0x77858c)
      }
      if(a===0){
        b.box('base',.9,0,(base+top)/2,w,top-base,1.6,0x647788)
        for(const [u,size,depth] of [[-10.4,7.1,.35],[-2.1,6.6,-.3],[5.4,6.5,-.35],[11.8,4.4,1.7]]){
          b.box('base',depth,u,(base+top)/2,size,top-base,.96,cool)
          for(let j=0;j<size/1.36;j++){
            b.box('base',depth-.53,u-size/2+.1+j*1.36,(base+top)/2,.048,top-base,.09,ash)
          }
          for(let j=0;j<=32;j++)b.box('base',depth-.5,u,base+step*j,size,.046,.072,ash)
        }
      }
      b.box('base',0,0,base-.18,width+.43,.32,.78,white)
      b.box('base',0,0,base+.1,width+.51,.17,.89,ink)
      if(a!==0)for(let j=1;j<32;j++){
        b.box('base',-.04,0,base+j*step,width+.17,.11,.31,j%6===0?white:cool)
      }
    })
  }
  b.box('base',n,x,top+.5,w+.22,1.04,d+.4,cool)
  b.box('base',n,x,130.92,w-3.2,5.76,d-2,0xbac4cd)
  for(let i=0;i<15;i++)b.box('base',n,x,128.99+.29*i,w-3,.09,d-1.7,0x75838c)
}

// The Forum's sloping southern face follows 125th Street. Its acute
// corner extends over the glazed ground floor, just below eye height.
function forum(b:Batch,bays:Bays){
  const polygon=[[-89.1,85.1],[-88.9,76.1],[-24.4,44.4],[-24.4,85.4]]
  const vertices:number[]=[],rgb:number[]=[]
  for(let i=0;i<polygon.length;i++){
    const [x0,n0]=polygon[i],[x1,n1]=polygon[(i+1)%polygon.length]
    const cx=(x0+x1)/2,cn=(n0+n1)/2,a=Math.atan2(n1-n0,x1-x0)
    const w=Math.hypot(n1-n0,x1-x0),panels=Math.ceil(w/1.68)
    const p=b.coord(n0,x0,26.5)
    vertices.push(...p.toArray())
    const color=new T.Color(0x939c9f)
    rgb.push(color.r,color.g,color.b)
    bays.panel('greene',cx-Math.sin(a)*1.2,cn+Math.cos(a)*1.2,8.2,w-2.5,7.3,a,Math.floor(w/2.4),1,0xb3c1cd)
    face(b,cx,cn,a,()=>{
      b.box('base',1.5,0,6.6,w-1.9,3.25,2,ash)
      b.box('base',1.5,0,15.68,w,.56,3.3,0x56626c)
      b.box('base',.85,0,21,w,10.95,1.68,ash)
      for(let j=0;j<panels;j++){
        const u=w*((j+.5)/panels-.5)
        b.box('base',0,u,21,w/panels-.04,10.95,.18,
          [0xbcc3c6,0xb6bec1,0xb4bdc0,0xbac1c3][j%4])
        if(j%2===1)b.box('base',1.05,u,11.87,.16,7.46,.26,cool)
      }
      for(const y of [18.4,22.8])b.box('base',-.1,0,y,w,.054,.037,ash)
      b.box('base',0,0,26.51,w+.09,.14,.29,white)
    })
  }
  const slab=new T.BufferGeometry()
  slab.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  slab.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  slab.setIndex([0,1,2,2,3,0]);slab.computeVertexNormals()
  b.ownMesh(slab,b.kit.material('base',true))
  b.box('base',75,-48,27.51,25,2.02,11,0xb6bec2)
  for(let i=0;i<5;i++){
    b.box('base',74,-37-i*4.6,28.94,2.13,.84,3.1,white)
    b.box('base',72.45,-37-i*4.6,28.94,1.91,.68,.13,ash)
  }
}

// Jerome L. Greene Science Center. Each of the four projecting glass
// wings has an outer set of slender vertical fins. The tubes stand in
// the open slot facing the platform, in front of the mechanical roof.
function greene(b:Batch,bays:Bays){
  b.box('base',132.5,-57.5,11.75,63.4,14.2,54.4,ink)
  bays.wrap('greene',-57.5,132.5,8.4,63.9,10.55,54.9,28,2,24,0,0x9badbd)
  b.box('base',133,-57.5,28,53,19,49,0x465e6c)
  bays.wrap('greene',-57.5,133,37.45,53,6.86,49,19,1,17,0,0xbad1de)
  for(const [x,n,w,d,floors] of [
    [-75.7,114.9,30.8,21.65,5],[-39.82,114.62,31.9,21.76,4],
    [-74.5,147.8,33.8,27.3,5],[-40.77,147.15,30.7,27.8,5]
  ]){
    const base=18.6,step=5.13,top=base+floors*step
    const cols=Math.round(w/2.6),ends=Math.round(d/2.6)
    bays.wrap('greene',x,n,base,w,top-base,d,cols,floors,ends)
    b.box('base',n,x,base-.1,w+.2,.3,d+.19,0x657a84)
    for(let i=1;i<=floors;i++)b.box('base',n,x,base+i*step,w+.36,.19,d+.36,i===floors?white:0x92a5ac)
    for(const [a,width,count,r] of [[0,w,cols,d*.5],[east,d,ends,w*.5],[north,w,cols,d*.5]]){
      face(b,x+Math.sin(a)*r,n-Math.cos(a)*r,a,()=>{
        for(let i=0;i<=count*3;i++){
          const u=width*(i/count/3-.5),heavy=i%3===0
          b.box('base',-.14,u,(base+top)*.5,heavy?.119:.065,top-base+1.13,.3,heavy?white:0xa6b7c0)
          if(i%6===0)b.box('base',.79,u,13.24,.24,10.77,.24,white)
        }
        if(a!==north){
          for(let i=0;i<floors;i++)b.box('base',-.24,0,base+(i+.29)*step,width,.09,.43,0xb5c4c9)
        }
      })
    }
  }
  const mid=-54.8
  bays.wrap('greene',mid,130,44.11,32.6,6.5,34.1,13,1,14,0,0xbdd5e0)
  b.box('base',130,mid,47.29,32,6.67,33.6,0x385466)
  for(const y of [44.08,49.75,50.28]){
    b.box('base',130,mid,y,35.5,.18,35.5,0xaebbc4)
    for(let i=-8;i<=8;i++)b.box('base',130,mid+i*2.11,y-.16,.11,.23,36,white)
  }
  b.box('base',130,mid,52.25,30.26,3.71,31,white)
  for(let j=0;j<9;j++)b.box('base',130,mid,50.98+j*.31,30.54,.093,31.12,ash)
  for(let i=0;i<4;i++){
    const x=mid-4.71+3.63*i
    b.pole('base',119,x,55.91,1.16,3.85,white)
    b.pole('base',119,x,55.55,1.21,.59,ash)
    b.pole('base',119,x,57.26,1.2,.23,ash)
    b.pole('base',119,x,57.87,1.17,.08,ink)
  }
  for(let i=0;i<3;i++){
    const n=105.21+(i===2?1.67:0),x=-58.16+(i===2?.98:i*1.96)
    b.pole('base',n,x,44.48,.76,47.8,0xe4e8e9)
    b.pole('base',n,x,68.38,.68,.08,ink)
    for(const y of [28,40,53,64.4])b.pole('base',n,x,y,.82,.17,ash)
  }
  for(const side of [-1,1]){
    b.box('base',104.14,mid-2.4+side*3.13,31,.27,25,.31,white)
    for(let j=0;j<4;j++){
      const x=mid-2.4+side*3.13
      b.rod('base',b.coord(103.98,x,19+6*j),b.coord(103.98,mid-2.4,25+6*j),.094,cool,.18)
    }
  }
  // Lenfest Center and the adjacent west wing share the coarse block.
  for(const [x,n,w,d] of [[-113.1,148,30,26.9],[-119.1,114.6,39,21.5]]){
    b.box('base',n,x,23.4,w,38,d,0x9aa4a8)
    b.box('base',n,x,42.55,w+.49,.33,d+.45,cool)
    bays.wrap('greene',x,n,8.8,w+.35,9.1,d+.35,14,2,9)
    for(let j=-6;j<=6;j++)b.box('base',n,x+w*j/13,30,.108,24,d+.39,0x697781)
  }
}

export function campus(b:Batch,bays:Bays){
  residence(b,bays)
  forum(b,bays)
  greene(b,bays)
}
