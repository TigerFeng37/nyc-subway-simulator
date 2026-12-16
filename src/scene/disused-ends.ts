// Beyond the modern gates the old island tips taper between live tracks.
// Shape each face independently so the narrowed platform follows the fan.
import {alongSite,atSite,type Ruin} from '../nyc-disused.ts'
import {smoothstep} from '../lines.ts'
import {HALF,random,type Batch} from './geometry.ts'
import {wallUV,wornWall} from './disused-finish.ts'
import {ceramic} from './irt-surfaces.ts'

type Axis=(d:number)=>number
const rooms=(west:boolean)=>[[.02,9.944],west?[31.51,38.182]:[16.75,28.519]]

// Behind the teeth of the old gap fillers are two different kinds of
// infill. Block storerooms use some bays on both islands. On the west
// the 1910 tiled wall continues where the local curves towards City Hall.
function bridgeBack(b:Batch,p:Ruin,a:number,z:number,s:number,x:Axis,edge:Axis,f:number,roof:number){
  const west=s*p.dir>0
  const cover=(start:number,end:number,build:(a:number,z:number)=>void)=>{
    const lo=atSite(p,start),hi=atSite(p,end)
    const l=Math.max(a,Math.min(lo,hi)),r=Math.min(z,Math.max(lo,hi))
    if(r-l>.0001)build(l,r)
  }
  // Stretcher bond, nominal eight-by-sixteen-inch units.
  const block=ceramic(b,'subway')
  if(west){
    const face=(d:number)=>x(d)-s*.217
    for(let i=2;i<12;i++){
      cover(i*4.572,(i+1)*4.572,(l,r)=>{
        b.sweep('liner',l,r,[[s*.045,f],[s*.045,roof]],0x494039,2.286,.762,face)
        b.ribbon(wornWall(b,'bridge'),0xbda78c,Math.ceil((r-l)/.61),(t,j)=>{
          const d=l+(r-l)*t
          const [u,v]=wallUV(i%8,1+i-alongSite(p,d)/4.572,j)
          return [b.coord(d,face(d),j?roof:f),u,v]
        })
        b.sweep('paint',l,r,[[0,roof-.294],[-s*.098,roof-.276],[-s*.107,roof-.181],[0,roof-.161]],
          0x88593b,1,.61,face)
      })
    }
  }
  const front=(d:number)=>edge(d)+s*1.21
  for(const [start,end] of rooms(west)){
    cover(start,end,(l,r)=>{
      const height=roof-.37
      b.sweep(block,l,r,[[0,f,.42],[0,f+.27,.75],[0,height,.94]],
        0x918b7e,3.2512,.61,front)
      b.sweep('cement',l,r,[[0,f+.163],[-s*.059,f+.159],[-s*.059,f]],0x494846,1.219,.61,front)
      b.sweep('cement',l,r,[[0,height],[1,height]],0x716a5d,1.61,.61,front,
        undefined,undefined,d=>x(d)-front(d))
      if(!west||start<1)b.sweep('cement',l,r,[[0,f],[0,height]],0x6a5b4b,1.48,.61,x)
      for(const h of [height-.119,height-.217])
        b.sweep('rubber',l,r,[[0,h],[s*-.065,h+.068]],0x3a2e2c,1,.61,front)
    })
    for(const u of [start,end]){
      const d=atSite(p,u)
      if(d<a||d>=z)continue
      b.box('cement',d,(x(d)+front(d))/2,(roof-.37+f)/2,Math.abs(x(d)-front(d)),roof-.37-f,.095,0x6e675c)
    }
    const d=atSite(p,start+3.277)
    if(d<a||d>=z)continue
    const side=front(d)
    b.box('column',d,side-s*.022,f+1.064,.127,2.128,1.124,0x302d29)
    b.box('paint',d,side-s*.076,f+1.041,.056,2.081,.988,0x695d48)
    b.box('steel',d+.331,side-s*.149,f+.941,.087,.172,.042,0x968672)
    for(let i=0;i<9;i++)b.box('rubber',d,side-s*.121,f+.179+i*.047,.036,.032,.72,0x403831)
    b.box('lamp',d,side-s*.154,f+2.397,.103,.082,.641,0xffcf9d)
    b.face('reflection',d,side-s*.212,f+2.388,2.481,1.613,-s*HALF,0xf2cf9d)
    for(const k of [1,2]){
      const v=d+p.dir*(.857+k*.091)
      b.pole('steel',v,front(v)-s*.051,roof-.976,.027,1.347,0x675951)
    }
    const v=d+p.dir
    b.box('column',v,front(v)-s*.086,f+1.354,.183,.606,.393,0x544943)
    b.box('steel',v,front(v)-s*.191,f+1.361,.031,.518,.34,0x78736e)
  }
}

// Small maintenance lights at the old ends. Keep the Bridge lamps
// between the express edge and the brick service rooms, not inside.
export function endLamp(p:Ruin,tracks:number[],s:number,i:number){
  const inner=tracks.at(s>0?1:-2)!,outer=tracks.at(s>0?0:-1)!
  const bridge=p.kind==='bridge'
  const x=bridge?inner+s*2.246:(outer+inner)*.5-s*.848
  return {x,y:3.414,color:i%4?0xffc985:0xffdfac,intensity:bridge?9.2:10.6}
}

export function oldIslandEnds(b:Batch,p:Ruin,a:number,z:number,roof:number,axes:(d:number)=>number[]){
  const bridge=p.kind==='bridge',f=bridge?1.055:1.109
  for(const s of [-1,1]){
    const up=s*p.dir<0
    const outer=(d:number)=>axes(d).at(s>0?0:-1)!
    const inner=(d:number)=>axes(d).at(s>0?1:-2)!
    const x=(d:number)=>outer(d)-s*(bridge?1.615:1.759)
    const edge=(d:number)=>{
      const u=alongSite(p,d)
      // The old Manhattan-bound curve was chipped back for long cars.
      const cut=bridge?0:up?.128+.089*Math.sin(3.31*u)+.147*smoothstep(4,31,u):u<7.87?.598:.159
      return inner(d)+s*((bridge?1.616:1.73)+cut)
    }
    const mid=(d:number)=>(x(d)+edge(d))/2
    b.sweep('bed',a,z,[[0,f],[1,f]],bridge?0x786652:0x857968,1.56,.37,edge,undefined,
      (d,u)=>[u/1.56,d/1.56],d=>x(d)-edge(d))
    for(const face of [x,edge]){
      b.sweep('cement',a,z,[[0,-.39,.29],[0,f-.116,.65],[0,f]],0x82715d,1.861,.37,face)
      const side=face===x?s:-s
      b.sweep('grime',a,z,[[side*.019,f-.119],[side*.019,f-.037]],0x735339,.8,.39,face)
    }
    const tip=atSite(p,p.length)
    if(Math.min(Math.abs(a-tip),Math.abs(z-tip))<.001)
      b.box('liner',tip,mid(tip),f/2-.21,Math.abs(x(tip)-edge(tip)),f+.42,.136,0x504638)
    const place=(u:number,draw:(d:number)=>void)=>{
      const d=atSite(p,u)
      if(d>=a&&d<z)draw(d)
    }
    for(let i=0;i*4.572+1.683<p.length;i++){
      place(1.683+i*4.572,d=>{
        const v=mid(d)
        b.box('column',d,v,(f+roof-.31)/2,.253,roof-f-.31,.236,0x58473b)
        b.box('steel',d,v,f+.083,.441,.166,.426,0x493825)
        if(bridge||i%3===0){
          b.box('column',d,v,roof-.463,.287,.243,.428,0x5a4538)
        }
        const rng=random(210+i)
        for(let n=0;n<5;n++)b.box('cement',d+p.dir*rng(),v+p.dir*(rng()-.5),f+.021,.206,.042,.161,0x7f725c,rng()*2)
      })
    }
    for(let i=Math.ceil((a-1.25)/15);15*i+1.25<z-.00001;i++){
      const d=i*15+1.25,{x:u,y,color}=endLamp(p,axes(d),s,2*i)
      b.pole('column',d,u,(y+roof)/2,.027,roof-y,0x534438)
      b.box('steel',d,u,y+.17,.227,.142,.417,0x635747)
      b.pole('lamp',d,u,y,.066,.22,color)
      for(const side of [-1,1])
        b.face('reflection',d,u+side*.074,y,1.62,1.13,side*HALF,color)
      b.face('reflection',d,u,f+.027,bridge?1.071:3.87,4.385,0,color,-HALF)
      if(bridge&&rooms(s*p.dir>0).some(([l,r])=>alongSite(p,d)>=l&&alongSite(p,d)<r))
        b.face('reflection',d,u+s*.542,f+1.127,3.979,2.783,-s*HALF,color)
    }
    if(bridge){
      bridgeBack(b,p,a,z,s,x,edge,f,roof)
      // Old retracted gap filler housings and strips of serrated metal.
      for(let i=0;i<3;i++)for(const offset of [3.28,10.34])for(let j=0;j<12;j++)
        place(i*15.65+offset+j*.126,d=>{
          b.box('steel',d,edge(d)+s*.241,f-.021,.558,.097,.101,j%3?0x765d41:0x9d8759)
          b.box('column',d,edge(d)+s*.241,f+.044,.443,.048,.072,0x584535)
        })
    }else{
      for(const k of [0,1])for(let i=0;i<7;i++)place(.76+1.233*i,d=>{
        const u=x(d)-s*.386
        if(!k)b.pole('column',d,u,f+.574,.03,1.148,0x73684d)
        b.rod('column',b.coord(d,u,f+.612+.528*k),b.coord(d+1.233*p.dir,x(d+1.233*p.dir)-s*.386,f+.612+.528*k),.029,0x756146)
      })
    }
  }
}
