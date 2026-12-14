import type {Batch} from './geometry.ts'
import type {DominoBays} from './domino-bays.ts'

const pearl=0xdbe0e0,louver=0x838d93,iron=0x3c4951,concrete=0xb1a79d

function penthouse(b:Batch,x:number,n:number,y:number,w:number,d:number,h:number){
  b.box('base',n,x,y+h/2,w,h,d,louver)
  for(let i=0;i<h;i+=.57)b.box('base',n,x,y+i,w+.1,.142,d+.1,0x606a70)
  for(const side of [-1,1]){
    for(let i=-2;i<=2;i++)b.box('base',n+side*d/2,x+i*w/5,y+h/2,.19,h,.47,pearl)
    b.box('base',n,x+side*w/2,y+h/2,.27,h,.24,pearl)
  }
  b.box('base',n,x,y+h,w+.46,.37,d+.42,0x9facae)
}

function oneDomino(b:Batch,bays:DominoBays){
  // The bridge is just south of the site. The taller tower stands by
  // Kent Avenue. Stagger both blocks to preserve the slice of sky.
  for(const [x,n,w,d,rows] of [[86.6,-4.15,23.54,27.9,42],[57.87,24.27,29.24,22.74,31]]){
    const level=27.86,south=rows>40
    const top=south?153.2:122.68,cap=south?171.8:141.2
    const cols=south?10:12,ends=south?11:10
    b.box('base',n,x,2.03,w,4.12,d,iron)
    bays.block('glass',x,n,4,10.19,w,d,cols,ends,1)
    bays.block('porcelain',x,n,10.19,level,w,d,cols,ends,5,0xe4e4df)
    bays.block('porcelain',x,n,level,top,w,d,cols,ends,rows)
    for(const side of [-1,1]){
      for(let i=0;i<=cols;i++)b.box('base',n+side*d/2,x+w*(i/cols-.5),.5*(top+level),
        i===0||i===cols?.39:.171,top-level,.26,pearl)
      for(let i=1;i<ends;i++)b.box('base',n+d*(i/ends-.5),x+side*w/2,.5*(top+level),.27,top-level,.17,pearl)
      for(let i=0;i<=cols;i+=2)b.box('base',n+side*d/2,x+w*(i/cols-.5),6.78,.56,7.3,.48,pearl)
    }
    for(const h of [level,top,top+5.78])b.box('base',n,x,h,w+.12,.47,d+.12,pearl)
    // Two recessed glazed penthouse floors and the silver equipment
    // enclosure are separate from the white porcelain grid.
    bays.block('glass',x,n,top,top+5.67,w-3.45,d-3.46,cols,ends,2)
    b.box('base',n,x,top+5.86,w-3.11,.38,d-3.11,iron)
    penthouse(b,x+(south?2:-1.4),n,top+6.13,w*.56,d*.6,cap-top-6.13)
    for(const side of [-1,1]){
      b.pole('base',n+side*4.1,x+(south?-7:9.4),top+7.76,1.42,3.75,0xada586)
      b.pole('base',n+side*4.1,x+(south?-7:9.4),top+9.71,1.46,.29,iron)
    }
  }
  // Seven-story plinth has a skew face, following the diagonal path
  // toward the corner of River Street and the bridge.
  for(const [x,n,w,d] of [[85.68,22.82,25.71,26.3],[69.18,7.48,11.36,11.2],[51.28,33.43,16.28,4.9]]){
    b.box('base',n,x,2.19,w,4.42,d,concrete)
    bays.block('glass',x,n,4.12,10.32,w,d,Math.round(w/2),Math.round(d/2),1)
    bays.block('porcelain',x,n,10.32,27.87,w,d,Math.round(w/2),Math.round(d/2),5,0xe1e0d0)
  }
  b.box('base',2.11,64.49,13.88,40.25,27.81,5.78,0xa6a397,-.717)
  bays.wall('glass',62.44,-.13,4.18,40.29,6.09,-.717,18,1)
  bays.wall('porcelain',62.42,-.15,10.27,40.29,17.42,-.717,18,5,0xeee8dc)
}

// The bridge at the top of 325 Kent and descending copper terraces
// frame a courtyard that remains visible from the East River.
function kent325(b:Batch,bays:DominoBays){
  b.box('base',82.66,167.3,3.62,96.12,54.68,9.23,0x57483d)
  bays.block('glass',167.3,82.66,8.21,14.45,96.08,54.68,30,18,1)
  bays.block('copper',167.3,82.66,14.45,24.19,96.08,54.68,33,19,3)
  for(const side of [-1,1]){
    const n=82.66+side*19.97
    for(let i=0;i<6;i++){
      const w=i===0?29.86:13.21,x=i===0?134.22:149.14+w*(i-.5)
      const rows=i===0?11:11-i
      const top=24.19+rows*3.31
      bays.block('copper',x,n,24.19,top,w,14.62,Math.round(w/2.85),5,rows)
      b.box('base',n,x,top+.29,w+.08,.61,14.7,0x724c3d)
      b.box('base',n,x,top+.72,w+.12,.14,14.79,0xaca292)
      for(let j=1;j<rows;j++)b.box('base',n,x,24.19+j*3.31,w+.14,.16,14.89,0x87503e)
    }
  }
  bays.block('zinc',134.27,82.64,60.61,72.56,29.84,54.67,13,21,3)
  b.box('base',82.64,134.27,60.61,29.93,.31,54.92,iron)
  penthouse(b,134.45,85.37,72.49,16.86,28.32,4.42)
}

function southFirst(b:Batch,bays:DominoBays){
  // One South First and Ten Grand share a low podium. The narrower
  // office slab projects over the north end of the park.
  const top=134.35
  b.box('base',345.2,77.95,2.67,36.44,5.49,55.07,iron)
  for(const [x,n,w,d,h,cols,ends,rows] of [
    [84.5,348.74,24.52,58.14,top,9,23,40],
    [61,332.67,21.88,25.4,79.91,8,9,18],
    [69.92,358.52,4.95,32.56,86.29,2,12,22]
  ]){
    b.box('base',n,x,2.91,w,5.82,d,louver)
    bays.block('glass',x,n,5.79,12.79,w,d,cols,ends,1)
    bays.block('sugar',x,n,12.79,h,w,d,cols,ends,rows)
    for(const s of [-1,1]){
      for(let j=0;j<=cols;j++)b.box('base',n+d*s/2,x+w*(j/cols-.5),(h+12.79)/2,.25,h-12.79,.31,pearl)
      for(let j=0;j<=ends;j++)b.box('base',n+d*(j/ends-.5),x+w*s/2,(h+12.79)/2,.29,h-12.79,.26,pearl)
    }
    for(const h0 of [12.79,h])b.box('base',n,x,h0,w+.43,.43,d+.49,pearl)
  }
  penthouse(b,85.81,338.14,top,16.57,26.85,4.06)
  penthouse(b,58.71,333.2,80.11,10.31,16.19,4.94)
}

// The north frame of 280 Kent stands above its neighbor. The south
// structure is still at the podium in December 2026 photographs.
function kent280(b:Batch,bays:DominoBays){
  b.box('base',264.11,68.67,4.55,57.6,8.9,66.95,0x7f7772)
  const x=68.7,n=279.87,w=55.9,d=32.12,step=3.45,top=9+step*40
  bays.block('glass',x,n,9,9+step*27,w,d,21,13,27,0xd4dfdd)
  b.box('base',n,x+.28,(top+15)/2,15.71,top-5,11.69,0x958879)
  for(let j=0;j<=40;j++){
    const y=9+step*j
    b.box('base',n,x,y,w,.37,d,concrete)
    if(j<27){
      for(const side of [-1,1]){
        const depth=.49+1.45*Math.abs(Math.sin(j*Math.PI/9))
        b.box('base',n,x+side*w*.5,y,depth,.26,d-.23,0xb4bfc4)
        b.box('base',n,x+side*(w*.5+depth*.43),y+.61,.088,.82,d-.42,0x688082)
      }
    }
    if(j>=36)for(const s of [-1,1]){
      b.box('base',n+s*d/2,x,y-.68,w+.84,2.93,.94,j>=39?0x899aa0:0xc16e3c)
      b.box('base',n,x+s*w/2,y-.68,.72,2.91,d+.56,j>=39?0x8b9ba0:0xc36e38)
    }
  }
  for(const side of [-1,1]){
    for(let i=-5;i<=5;i++)b.box('base',n+side*(d/2-.92),x+i*5.19,117.4,.59,31.16,.69,concrete)
    for(let i=-2;i<=2;i++)b.box('base',n+i*6.09,x+side*(w/2-.89),117.4,.6,31.16,.71,concrete)
  }
  for(let j=0;j<4;j++)b.box('base',246.84,68.9,9+step*j,55.96,.41,30.18,concrete)
  for(const side of [-1,1])for(let i=-4;i<=4;i++)
    b.box('base',246.84+side*13.94,68.9+i*6.42,14.08,.58,10.45,.68,concrete)

  // Lattice construction crane beside the unfinished floors.
  const q=261.25,base=74.34,height=172.56,yellow=0xc79846
  for(const m of [-1,1])for(const s of [-1,1])
    b.box('base',q+m*1.68,base+s*1.68,height/2,.35,height,.35,yellow)
  for(let i=0;i<34;i++){
    const a=i%2===0?1:-1
    for(const s of [-1,1]){
      b.rod('base',b.coord(q+s*1.68,base-a*1.68,i*5),b.coord(q+s*1.68,base+a*1.68,i*5+5),.117,yellow,.185)
      b.rod('base',b.coord(q-a*1.68,base+s*1.68,i*5),b.coord(q+a*1.68,base+s*1.68,i*5+5),.117,yellow,.185)
    }
  }
  b.box('base',q,base,height,6.12,3.5,4.89,0xd6cfb6)
  b.box('base',q,base+13,height,8.64,5.31,4.16,0x5e5d5d)
  b.box('base',q,base+8,height-1.54,19.15,.66,4.55,yellow)
  const tip=b.coord(q,base-38,height+33)
  for(const s of [-1,1]){
    b.rod('base',b.coord(q+s*1.51,base,height),b.coord(q+s*.77,base-38,height+33),.23,yellow,.39)
    b.rod('base',b.coord(q+s*1.11,base+7,height+10.28),tip,.079,iron,.13)
    b.rod('base',b.coord(q+s*1.46,base+2,height),b.coord(q+s*1.11,base+7,height+10.28),.21,yellow,.38)
  }
  b.rod('base',tip,b.coord(q,base-38,height-53),.073,iron,.11)
  b.box('base',q,base-38,height-53,.89,1.59,.95,yellow)
}

export function towers(b:Batch,bays:DominoBays){
  oneDomino(b,bays)
  kent325(b,bays)
  southFirst(b,bays)
  kent280(b,bays)
}
