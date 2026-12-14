import * as T from 'three'
import type {Batch} from './geometry.ts'
import {east,north,west,face,type Bays} from './manhattanville-vista-detail.ts'

const spire=new T.ConeGeometry(.5,1,8)
const stone=0xb3a99c,pale=0xd8cfc0,shadow=0x615951

// Nave, carillon and crown. The tower's sides are sampled at the setbacks
// in the point cloud. The east and north faces are visible up Broadway.
function riverside(b:Batch,bays:Bays){
  const x=-153.71,n=-553.59
  b.box('base',-535.5,-154,37.5,29,65,89,stone)
  b.box('base',-565,-146,37.5,31,61,33,0xa89c8b)
  b.box('base',-560,-127,34,35,60,6,0xb7ab97)
  for(const sign of [-1,1]){
    const a=sign===1?east:west
    const side=-154+14.5*sign
    bays.panel('tracery',side+.06*sign,-517,51,48,18,a,8,1)
    b.box('base',-517,side,69.8,1.2,.6,49,pale)
    b.box('base',-517,-154+7.3*sign,76.7,20,.8,51,0x535155,0,0,-sign*.743)
    for(let i=0;i<9;i++)b.box('base',-541+6*i,side,57,1.95,31,1.15,stone)
  }
  const cap=(cx:number,cn:number,base:number,w:number,h:number,tone:number)=>{
    b.box('base',cn,cx,base+h*.25,w,h*.5,w,tone)
    b.box('base',cn,cx,base+h*.45,w*1.27,h*.065,w*1.27,pale)
    b.place(spire,'base',cn,cx,base+h*.74,w*1.25,h*.52,w*1.25,tone)
  }
  for(const [low,high,w,opening,rows] of [
    [69,108,21.5,11,2],[108,123,20.4,12.3,1],[123,130,19.6,12,1],
    [130,140,17.5,10.7,1],[140,155.2,15.2,10.4,1]
  ]){
    const h=high-low,r=w*.5
    b.box('base',n,x,low+h/2,w-1.28,h,w-1.28,stone)
    b.box('base',n,x,high-.55,w+.5,.82,w+.5,shadow)
    b.box('base',n,x,high-.08,w+.9,.45,w+.9,pale)
    for(const a of [0,east,north,west]){
      const cx=x+Math.sin(a)*r,cn=n-Math.cos(a)*r
      bays.panel(low>=108?'tracery':'lancet',cx+Math.sin(a)*.1,cn-Math.cos(a)*.1,low+.3,
        opening,h-1.1,a,low===123?3:2,rows)
      face(b,cx,cn,a,()=>{
        if(low!==123)b.box('base',-.24,0,low+h/2,.89,h,.66,pale)
        for(const sign of [-1,1]){
          const dx=sign*(opening*.5+.35)
          b.box('base',0,dx,low+h*.5,1,h,1.5,stone)
          b.box('base',-.7,dx,low+h*.5,.33,h,.43,pale)
          b.box('base',-.15,(r-.8)*sign,low+h*.5,1.65,h,1.6,stone)
          if(low>=130){
            b.box('base',-.92,sign*1.24,high-1.38,.36,4.4,.5,pale,0,0,sign*.55)
            b.box('base',-.37,dx,high+.27,1.2,.45,1.4,pale)
          }
        }
      })
    }
    for(const sign of [-1,1])for(const side of [-1,1]){
      const cx=x+sign*(r-1.9),cn=n+side*(r-1.9)
      b.box('base',cn,cx,low+h/2,2.85,h,2.85,stone,Math.PI/4)
      cap(cx,cn,high,low===140?1.4:1.65,low===140?7.36:3.3,stone)
    }
  }
  for(const a of [0,east,north,west])for(const u of [-3,0,3]){
    cap(x+7.35*Math.sin(a)+u*Math.cos(a),n-7.35*Math.cos(a)+u*Math.sin(a),155.2,.7,u===0?4.7:2.8,stone)
  }
  b.pole('base',n,x,158.6,.12,6.8,0x635c4f)
}

// Manhattan School of Music. The short return and mechanical cap sit
// in front of Claremont Hall from both ends of the station.
function andersen(b:Batch,bays:Bays){
  const x=-54.95,n=-392.79,buff=0xbd9e78
  b.box('base',-392,-53.8,17,57,24,37,0xb59872)
  b.box('base',-392,-53.8,43.95,57.2,.5,37.2,buff)
  bays.wrap('andersen',-53.8,-392,29,57,14.8,37,15,4,10)
  for(const [cx,base,top,w,d,cols,rows] of [
    [x,44,87.6,49.6,20,14,14],[x,87.6,92.5,36,14,10,1],
    [-56,92.5,97.8,16,10,0,0],[-54,97.8,101.6,11,8,0,0]
  ]){
    if(!rows)b.box('base',n,cx,(base+top)/2,w,top-base,d,buff)
    b.box('base',n,cx,top-.6,w+.2,.72,d+.3,0x876950)
    b.box('base',n,cx,top-.08,w+.67,.27,d+.73,0xd8c5a8)
    if(!rows)continue
    for(const sign of [-1,1])for(const side of [-1,1])
      b.box('base',n+side*d/2,cx+sign*w/2,(base+top)*.5,.49,top-base,.62,0xc2a17a)
    bays.wrap('andersen',cx,n,base,w,top-base-.88,d,cols,rows,Math.round(d/3.2))
    for(let i=1;i<cols;i++){
      b.box('base',n,cx-w/2+i*w/cols,(base+top)*.5,.43,top-base,d+.56,i%2?0xb39874:0xe1c5a0)
    }
    const bands=rows>1?[base,top-.88-(top-base-.88)/rows]:[base]
    for(const side of [-1,1])for(const y of bands){
      b.box('base',n+side*d/2,cx,y,w+.23,.42,.64,0xe1c9a6)
    }
  }
  b.pole('base',n-1,-53,101.78,.12,.54,0x4d4d4c)
}

// The upper part of the new tower is absent from the older laser survey.
// Use the 2023 footprint and the published height for its envelope.
function claremont(b:Batch,bays:Bays){
  const n=-528.45
  for(const [x,base,top,w,d,rows] of [
    [-67.25,33,77,32.7,38,12],[-68.45,77,123,29.6,32.5,14],
    [-69.2,123,144,26,29,6],[-70.4,144,162.5,23,25,5],[-71,162.5,172.4,21,21,3]
  ]){
    const cols=Math.round(w/2.9),ends=Math.round(d/3)
    bays.wrap('claremont',x,n,base,w,top-base-.47,d,cols,rows,ends)
    for(let i=1;i<cols;i++){
      b.box('base',n,x-w/2+i*w/cols,(base+top)/2,.26,top-base,d+.75,i%2?0x8f8379:0x575356)
    }
    for(let i=1;i<ends;i++)b.box('base',n-d/2+i*d/ends,x,(base+top)/2,w+.55,top-base,.24,0x6a6664)
    for(const sign of [-1,1])for(const side of [-1,1])
      b.box('base',n+side*d/2,x+sign*w/2,(base+top)/2,.47,top-base,.47,0x83796f)
    b.box('base',n,x,top-.3,w+.48,.59,d+.44,0x92877e)
    if(base>=77){
      const cx=x-2,cn=n+d/2+.52
      b.box('base',cn,cx,(base+top)/2,4.56,top-base,1,0x282933)
      for(const sign of [-1,1])b.box('base',cn,cx+sign*2.24,(base+top)/2,.35,top-base,1.6,0x9c938b)
      for(let i=0;i<rows;i++)b.box('base',cn+.42,cx,base+i*(top-base)/rows,4.9,.35,.54,0x8c8581)
    }
  }
  b.box('base',n,-71,173.72,18.6,2.64,17,0x504e51)

  // Union Theological Seminary's Broadway wing and square corner tower.
  for(const [x,n,w,d,top] of [[-31.5,-557.2,13.3,136,62],[-76,-589,13.3,72,68],[-54,-611.3,56.5,28,65]]){
    b.box('base',n,x,23,w,36,d,0x8a7561)
    bays.wrap('lancet',x,n,41,w,top-41,d,Math.ceil(w/4),3,Math.ceil(d/4),0,0xd0b9a9)
    b.box('base',n,x,top,w+.2,.58,d+.2,0x554b40)
  }
  const x=-31.11,corner=-619.99
  b.box('base',corner,x,75.1,11,20.2,12,0x988775)
  bays.wrap('tracery',x,corner,67,13,16.4,14,3,2,3,0,0xbfac9d)
  b.box('base',corner,x,84.9,13.6,.65,14.7,0x9c8e7c)
  for(const i of [-1,1])for(const j of [-1,1]){
    b.box('base',corner+i*6.5,x+j*6,76,1.6,20,1.6,0xa5907a)
    b.place(spire,'base',corner+i*6.5,x+j*6,87.2,1.8,2.6,1.8,0x665b52)
  }
}

export function morningside(b:Batch,bays:Bays){
  riverside(b,bays)
  andersen(b,bays)
  claremont(b,bays)
}
