import {atlasStops} from '../nyc-atlas.ts'
import {type Batch,HALF} from './geometry.ts'
import {type BayContext} from './nyc-bay.ts'
import {porcelain,mosaic,serif,frame,diamond} from './bmt-ceramic.ts'
import {blockTile} from './atlas-tiles.ts'
import {ceramic} from './irt-surfaces.ts'

// The W is part of the narrow buff frieze between the black I-beams.
// There are no full station name tablets in the original platform bays.
export function williamBand(b:Batch,initial=false){
  return mosaic(b,initial?'william-W':'william-border',1000,193,(p,w,h)=>{
    frame(p,w,h,[[0,'#38312d'],[6,'#78918f'],[18,'#a4874e'],[26,'#655448'],[32,'#bbb18a']])
    for(let i=0;i<8;i++){
      const x=i*120+20
      p.fillStyle='#6c675f';p.fillRect(x,45,114,101)
      p.fillStyle='#98895a';p.fillRect(x+6,51,102,89)
      p.fillStyle='#bcb592';p.fillRect(x+17,61,80,69)
      diamond(p,x+57,32,13,12,'#63544c')
      diamond(p,x+57,32,7,7,'#955343')
    }
    if(!initial)return
    p.translate(w/2-125,5)
    frame(p,250,h-10,[[0,'#4e4034'],[6,'#eee5cc'],[13,'#477473'],[19,'#594531']])
    serif(p,'W',125,105,199,208,'#f1e5c7')
  },8,'irt-')
}

export function williamDirection(b:Batch,street:string,right:boolean){
  return mosaic(b,'william-arrow-'+street+'-'+right,768,216,(p,w,h)=>{
    frame(p,w,h,[[0,'#6a8783'],[10,'#bf9f5c'],[21,'#4c3924']])
    const cream='#f8eaca'
    serif(p,'TO '+street.toUpperCase(),w/2,98,117,w-112,cream)
    if(!right){p.translate(w,0);p.scale(-1,1)}
    p.fillStyle=cream;p.fillRect(106,157,512,11)
    p.beginPath();p.moveTo(592,141);p.lineTo(672,163);p.lineTo(592,185)
    p.lineTo(604,163);p.closePath();p.fill()
    p.fillRect(96,152,15,20)
  },10,'irt-')
}

function addition(ctx:BayContext,s:number,x:(d:number)=>number,start:number,end:number){
  const {b,f,y}=ctx
  const a=Math.min(start,end),z=Math.max(start,end)
  const name=blockTile(b,atlasStops['230'],'WALL ST',true)
  b.sweep('liner',a,z,[[0,-.39],[0,y]],0x5d5850,2,.287,x)
  b.sweep(ceramic(b,'upright'),a,z,[[s*.006,f-.271],[s*.006,f+2.704]],0xeeeadd,1.829,.287,x)
  for(const [v,h,c] of [[1.552,.023,0x5a796a],[1.575,.236,0x8eb3a5],[1.811,.021,0x607e74]])
    b.sweep('paint',a,z,[[s*.024,f+v],[s*.024,f+v+h]],c,1,.287,x)
  for(let d=a+1.143;d<z-.67;d+=2.286){
    const slope=(x(d+.8)-x(d-.8))/1.6
    b.face(name,d,x(d)+s*.058,f+1.691,1.233,.242,s*HALF-Math.atan(slope))
    const post=d-1.143
    b.box('column',post,x(post)+s*.04,f+1.093,.086,3.134,.102,0x403934)
  }
}

export function wallExtensionTiles(ctx:BayContext,s:number,x:(d:number)=>number,start:number,end:number){
  addition(ctx,s,x,start,end)
  const a=Math.min(start,end),z=Math.max(start,end)
  ctx.b.sweep(ceramic(ctx.b,'warning'),a,z,[[s*.029,ctx.f-.021],[s*.029,ctx.f+.155]],0xfdf9f2,.246,.284,x)
}

export function williamWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,f,y,deck,north}=ctx
  const ext=deck.d+north*64.008
  const edge=north>0?z:a
  addition(ctx,s,()=>x,ext,edge)
  const lo=north>0?a:ext,hi=north>0?ext:z
  b.sweep('liner',lo,hi,[[x,-.419],[x,y]],0x343030,2.408)
  const field=x+s*.017
  b.sweep(porcelain(b),lo,hi,[[field,f-.369],[field,f+1.884]],0xf3f1e9,1.829)
  b.sweep('column',lo,hi,[[field,f+1.853],[field+s*.127,f+1.853],
    [field+s*.127,f+2.045],[field,f+2.045]],0x302e2b)
  const pitch=2.286
  for(let v=-35;v<28;v++){
    const d=deck.d+north*(v+.5)*pitch
    b.face(williamBand(b,v%2===0),d,field+s*.011,f+2.268,pitch+.004,.448,s*HALF)
    const post=d+north*pitch/2
    b.box('column',post,x+s*.044,f+.872,.073,2.724,.102,0x3d3733)
    b.box('column',post,x+s*.114,f+2.458,.213,.887,.188,0x332f2e)
    for(const h of [2.188,2.612])b.box('column',post,x+s*.133,f+h,.254,.061,.268,0x47413a)
    for(const k of [-1,1])for(const v of [2.248,2.536])
      b.rivet(post+k*.055,x+s*.221,f+v,0x58534d,s>0?0:Math.PI)
  }
  for(const h of [2.607,2.716,2.819,2.917])b.pipe('rubber',lo,hi,field+s*.252,f+h,.047,0x252327)
}
