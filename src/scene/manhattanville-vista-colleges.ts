import * as T from 'three'
import type {Batch} from './geometry.ts'
import {face,north,type Bays} from './manhattanville-vista-detail.ts'

const cap=new T.ConeGeometry(.5,1,8)
const slate=0x4a4b4e

function seminary(b:Batch,bays:Bays){
  // Brick wings around the courtyard. In the USGS returns the long
  // ledges stop near 51 m. Only the small cupola reaches 80 m.
  for(const [x,n,w,d,top] of [
    [51,-413.1,56,13.6,51.3],[30,-435,13.8,34,51.3],
    [51.3,-457,28,13.4,51.3],[81.5,-435.1,31,55.7,51.2]
  ]){
    b.box('base',n,x,17,w,24,d,0x815043)
    bays.wrap('college',x,n,29,w,top-29,d,Math.round(w/3),6,Math.round(d/3),0,0xd19d8f)
    for(const y of [top,top-3.3,top-7.1])b.box('base',n,x,y,w+.56,.41,d+.6,0xbda98d)
    b.box('base',n,x,top+1.48,w-2,2.99,d-2.3,slate)
    for(let i=-2;i<=2;i++)b.box('base',n+d*.5-1.35,x+w*i/5,top+1.1,1.42,1.56,2.6,0xc4b9ac)
  }
  const x=34.26,n=-453.8
  b.box('base',n,x,50.2,15.8,38,15.5,0x764335,-Math.PI/4)
  b.box('base',n,x,69.34,16.48,.56,16.2,0xc2b092,-Math.PI/4)
  face(b,x,n,-Math.PI/4,()=>{
    for(const side of [-1,1]){
      b.box('base',0,side*3.92,70.71,8.53,.53,16.23,0x4b433b,0,0,-side*.29)
      b.box('base',side*7.76,0,63.7,1.45,10,.43,0xa5856f)
      b.box('base',0,side*7.92,60.43,.45,17,1.47,0x9a6858)
      b.box('base',0,side*6.94,59.9,.41,17,16.1,0x9e6554)
    }
    b.box('base',0,0,64,16.3,.53,16.32,0x996252)
  })
  b.box('base',n,x,73.89,4.31,5,4.33,0xd4c8ad)
  bays.wrap('lancet',x,n,72.16,4.82,4.71,4.85,1,1,1)
  b.place(cap,'base',n,x,77.98,5.95,2.8,5.95,0x4a4740)
  b.pole('base',n,x,79.4,.19,1.7,0x53493c)
}

// Cream masonry above the seminary, opposite Claremont Hall. The
// footprint record still has the same height as the existing campus.
function vandewater(b:Batch,bays:Bays){
  const x=116.47,n=-435.77,tone=0xc4b49a
  b.box('base',n,x,29.7,40.8,49,56.5,0x9e8b72)
  bays.wrap('andersen',x,n,29,41.1,24.9,56.8,13,8,17,0,0xdde0e2)
  for(const [lo,hi,w,d,rows] of [[54,98.1,34.7,39.4,13],[98.1,123,32.1,37.4,7],[123,136.9,29.7,32.4,4]]){
    const cols=Math.round(w/2.87)
    bays.wrap('andersen',x,n,lo,w,hi-lo,d,cols,rows,Math.round(d/2.74),0,0xf3fdff)
    for(let j=1;j<cols;j++){
      b.box('base',n,x-w*.5+j*w/cols,(lo+hi)*.5,.36,hi-lo,d+.63,tone)
    }
    b.box('base',n,x,hi,w+.72,.53,d+.6,tone)
    b.box('base',n,x-1.7,(lo+hi)*.5,7.35,hi-lo,d+1.17,0xb7a589)
  }
  b.box('base',n,x,141.54,28.4,9.26,30.6,tone)
  for(let i=-7;i<=7;i++)b.box('base',n,x+i*1.93,141.52,.24,9.41,31.1,0xd5c6af)
}

export function colleges(b:Batch,bays:Bays){
  seminary(b,bays)
  vandewater(b,bays)
  // Roof of the 528 Building at Teachers College. Only its upper edge
  // peeks above the seminary from the downtown platform.
  const x=65.65,n=-580.34
  b.box('base',-576.3,77,35,47.6,60,18.6,0x784636)
  b.box('base',n,x,73.4,25.8,20.1,14.5,0x823e32)
  bays.panel('college',x,n+7.64,66,25.8,17.4,north,9,4,0xcc9182)
  b.box('base',n,x,84.17,26.3,1.65,14.9,0x816049)

  // Columbia Science's Northwest Corner Building. Horizontal sunshades
  // wrap the light aluminum screen, punctuated by larger dark openings.
  const cx=36.31,cn=-691.57
  b.box('base',cn,cx,24.9,21.5,39.8,55.3,0x879094)
  bays.wrap('greene',cx,cn,44.7,21.5,60.8,55.3,7,14,17)
  for(let j=0;j<53;j++)b.box('base',cn,cx,45.4+j*1.144,22.17,.41,56.45,0xcdd6db)
  for(const [y,side] of [[67,-1],[81,1],[94,-1]]){
    b.box('base',cn+28.39,cx+5.43*side,y,8.71,6.2,.44,0x596471)
    for(let i=-1;i<=1;i++)b.box('base',cn+28.66,cx+5.43*side+i*2.46,y,.17,6.5,.1,0xd9e5e7)
  }
  b.box('base',cn,cx,106.95,21.1,3.12,55.4,0xa2aaab)
  for(const dx of [-6,-2,2,6])b.box('base',cn+20,cx+dx,109,2.28,1.98,4.8,slate)
}
