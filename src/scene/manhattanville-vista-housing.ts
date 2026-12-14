import * as T from 'three'
import type {Batch} from './geometry.ts'
import {east,face,type Bays} from './manhattanville-vista-detail.ts'

const steel=0x292729,brick=0x804330,coping=0xb2aa98
const roof=new T.ConeGeometry(.5,1,14)

function cistern(b:Batch,x:number,n:number,y:number,r:number){
  b.pole('base',n,x,y+3.65,r,3.82,0x684935)
  for(const h of [1.84,2.35,3.1,4.05,4.86,5.5])b.pole('base',n,x,y+h,r+.06,.143,steel)
  b.place(roof,'base',n,x,y+5.91,r*2.14,.91,r*2.14,0x443f3b)
  for(const sign of [-1,1])for(const side of [-1,1]){
    b.box('base',n+r*side,x+r*sign,y+2.92,.18,5.87,.18,steel)
    b.box('base',n+r*side,x,y+(sign<0?1.74:5.6),r*2.1,.23,.18,steel)
    b.box('base',n,x+r*sign,y+(side<0?1.74:5.6),.18,.23,r*2.1,steel)
    b.rod('base',b.coord(n+r*side,x+r*sign,y),b.coord(n+r*side,x-r*sign,y+1.74),.08,steel,.13)
  }
}

function wing(b:Batch,bays:Bays,x:number,n:number,a:number,w:number,d:number,top:number,
  cols:number,ends:number,tone=0xffffff){
  const base=top-57
  b.box('base',n,x,(base+5)/2,w,base-5,d,brick,a)
  b.box('base',n,x,top-.5,w+.24,1,d+.24,brick,a)
  bays.wrap(n>0?'college':'houses',x,n,base,w,56,d,cols,20,ends,a,tone)
  b.box('base',n,x,top-.04,w+.51,.19,d+.51,coping,a)
}

function grant(b:Batch,bays:Bays,x:number,n:number,top:number){
  const a=-Math.PI/4
  wing(b,bays,x,n,a,70.1,12.1,top,22,4,0xfff6ed)
  // Central projecting stair and service wings step out asymmetrically
  // on the two long faces of the slab.
  for(const [dx,dz,w] of [[0,6.8,27.9],[12.1,-6.8,11.8],[-12.1,-6.8,11.8]]){
    const cx=x+dx*Math.cos(a)-dz*Math.sin(a),cn=n+dx*Math.sin(a)+dz*Math.cos(a)
    wing(b,bays,cx,cn,a,w,1.72,top,Math.round(w/3.1),1,0xf2ece0)
  }
  face(b,x,n,a,()=>{
    for(const sign of [-1,1]){
      b.box('base',0,sign*34.15,top-28.5,1.05,56.95,12.48,brick)
      b.box('base',0,sign*14,top+1.45,5.2,2.9,4.1,0x814530)
      b.box('base',0,sign*14,top+2.91,5.5,.16,4.35,coping)
    }
    // Pale spandrels linking the middle pair of sash windows on the
    // narrow end are especially visible across Broadway.
    for(let i=0;i<20;i++){
      b.box('base',0,-35.16,top-2.46-i*2.8,.19,1.53,1.48,0xc2ae8e)
    }
    const rise=n< -160?9.7:0
    if(rise)b.box('base',0,5.4,top+rise/2,10.36,rise,7.84,0x624439)
    cistern(b,5.4,0,top+rise,2.36)
  })
}

function gardens(b:Batch,bays:Bays,x:number,n:number,top:number){
  wing(b,bays,x,n,east,55.3,13.5,top,19,4,0xf7eef0)
  wing(b,bays,x,n-1.9,east,11.1,17.6,top,4,5,0xe6e9ea)
  for(const side of [-1,1]){
    const cn=n+side*16.15-1.5
    b.box('base',cn,x-6.93,top-28.7,.42,55.8,6.3,0x483a34)
    for(let j=0;j<20;j++){
      const y=top-56.8+j*2.8
      b.box('base',cn,x-7.8,y,2.2,.29,6.55,0xcdc6b7)
      b.box('base',cn,x-8.81,y+.54,.13,.88,6.47,0x918a82)
      b.box('base',cn,x-8.81,y+1.04,.17,.11,6.55,0xddd6c8)
    }
  }
  const rise=n< -300?7.55:.85
  b.box('base',n-2,x,top+rise/2,8.6,rise,8,0x594540)
  cistern(b,x,n-2,top+rise,2.47)
}

// Three-wing towers north of 125th Street. The second has a fourth
// perpendicular bar at the end of its east wing.
function manhattanvilleHouses(b:Batch,bays:Bays,x:number,n:number,top:number,second:boolean){
  wing(b,bays,x-10.6,n-17.7,Math.PI/3,30.2,11,top,9,3)
  wing(b,bays,x-7,n+11.9,-Math.PI/3,23.1,11,top,7,3)
  wing(b,bays,x+22,n,0,30,11,top,9,3)
  if(second)wing(b,bays,x+40,n-5.9,east,57,14,top,17,4)
  else wing(b,bays,x-16.1,n+14.7,Math.PI/6,16,7.3,top,5,2)
  b.box('base',n,x,top-26.6,12,61.45,12,0x884c3d)
  b.box('base',n,x,top+4.2,12.36,.31,12.36,coping)
  // Recessed, open-air landings where the three wings meet.
  b.box('base',n-2.22,x-6.5,top-28,1.4,56.4,4.86,0x281d1c)
  for(let j=0;j<20;j++){
    const y=top-56+j*2.8
    b.box('base',n-2.22,x-7.11,y,1.92,.22,4.93,0xd4c9b8)
    b.box('base',n-2.22,x-7.98,y+.56,.14,.9,4.82,0x706d6c)
    b.box('base',n-2.22,x-8,y+1.1,.15,.09,4.82,0xbab8b0)
  }
  for(const side of [-1,1])b.box('base',n-5.87,x+side*4,top-26.6,2.1,60.6,.7,0x714231)
}

// Five joined slabs of 3333 Broadway. The city file gives all of them
// the tallest block's height. The laser survey shows a stepped crescent.
function riversidePark(b:Batch,bays:Bays){
  b.box('base',464,-138,16.15,151.2,22.6,80,0x644338)
  for(const [x,n,a,top,capX,capN,capY] of [
    [-67.4,450.6,2,105,-67.4,447.9,112.6],[-85.8,494.6,-1,121,-85.6,493.6,138],
    [-131.4,513.4,0,104.8,-131.4,512.2,121.1],[-176.7,494.6,1,81,-176,494.1,87],
    [-195,450.8,2,57,-194.5,447.8,63.4]
  ]){
    const angle=a*Math.PI/4,w=a===2?52.4:55.4,d=14
    bays.wrap('houses',x,n,27,w,top-27,d,17,Math.round((top-27)/2.93),4,angle,0xc2acaa)
    b.box('base',n,x,top-.39,w+.2,.91,d+.34,0x723931,angle)
    b.box('base',n,x,top,w+.34,.17,d+.44,coping,angle)
    b.box('base',capN,capX,(top+capY)/2,12.9,capY-top,7.44,0x753732,angle)
    b.box('base',capN,capX,capY,13.19,.29,7.63,0xa08473,angle)
    for(let j=1;j<6;j++)b.box('base',n,x,27+(top-27)*j/6,w+.38,.13,d+.42,0xb98067,angle)
  }
}

export function housing(b:Batch,bays:Bays){
  riversidePark(b,bays)
  grant(b,bays,57.8,-96.6,69.6)
  grant(b,bays,57.9,-179.4,72.9)
  gardens(b,bays,62.39,-277.12,75.6)
  gardens(b,bays,62.6,-351.86,81.2)
  manhattanvilleHouses(b,bays,73.8,136.7,70,false)
  manhattanvilleHouses(b,bays,47.7,207.9,72.2,true)
}
