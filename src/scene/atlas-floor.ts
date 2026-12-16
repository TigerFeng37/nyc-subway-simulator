import {plazaFloor} from './outdoor-plaza-finish.ts'
import {mainStreetFloor} from './main-street-platform.ts'
import {bmtFloor} from './bmt-floor.ts'
import {pennFloor} from './penn-tiles.ts'
import {terrazzo} from './atlas-sas-surfaces.ts'
import {secondAvenue} from './atlas-sas-layout.ts'
import {atlasStops} from '../nyc-atlas.ts'
import {porcelain} from './bmt-ceramic.ts'
import {ceramic} from './irt-surfaces.ts'
import {fossil} from './atlas-inlays.ts'
import {HALF} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'

const brick=new Set(['A15','J20','G05','F01','B04','M19'])
const dark=new Set(['R34','R40','R42','G14','A21','D19','127','725','902'])
const granite=new Set(['726','138','G06','D18'])
const rose=new Set(['142','136','D15','E01'])
const tiled=new Set(['A48','A31','G07','A34','A27','A38','G08','D16','D21','M18','R36','R41','R45','L12','L14','L15','L17'])

// All deck surfaces feed the same clipping pass as stair openings. Bond,
// joints and tints belong to the physical stop, including shared platforms.
export function atlasFloor(ctx:BayContext,a:number,z:number,l:number,r:number,light:(d:number)=>number){
  const {id,b,f,deck,station}=ctx
  if(id==='F09'||id==='G22'){
    const crosstown=id==='G22',tile=ceramic(b,crosstown?'granite':'paver')
    b.sweep(tile,a,z,[[l,f],[(l+r)/2,f,1.06],[r,f]],crosstown?0xbdbab3:0xd0c5af,1.2192,1.2192,undefined,light)
    if(!crosstown){
      const x=(deck.inward>0?deck.left:deck.right)+deck.inward*.874
      if(x>l+.133&&x<r-.133)b.sweep(tile,a,z,[[x-.129,f+.002],[x+.129,f+.002]],0x595754,1.2192)
      for(let d=deck.d+Math.ceil((a-deck.d)/4.572)*4.572;d<z-.019;d+=4.572){
        const w=Math.min(z-d,.248)
        b.box('base',d+w/2,(l+r)/2,f+.002,r-l,.003,w,0x777269)
      }
    }
    return
  }
  if(id==='137'){
    b.sweep('cement',a,z,[[l,f],[(l+r)/2,f,1.1],[r,f]],0xada89f,2.286,1.524,undefined,light)
    for(let d=deck.d+Math.ceil((a-deck.d)/1.524)*1.524;d<z;d+=1.524)
      b.box('base',d,(l+r)/2,f+.002,r-l,.003,.009,0x756c62)
    return
  }
  if(id==='228'||id==='229'){
    // Four-by-four sheets of foot-square pavers with darker inserts
    // in the center aisle. The inserts stop before every well.
    const park=id==='228',mid=(deck.left+deck.right)/2
    b.sweep(ceramic(b,'paver'),a,z,[[l,f],[(l+r)/2,f,1.09],[r,f]],park?0xc6bdb3:0xb3b5ac,1.2192,1.09,undefined,light)
    const p=.3048
    if(park&&mid-1.5*p>l&&mid+1.5*p<r){
      for(let d=deck.d+Math.ceil((a-deck.d)/4.572)*4.572;d<z-p*2;d+=4.572)
        for(const k of [-1,0,1])for(let j=0;j<2;j++)b.box('base',d+p*(j+.5),mid+p*k,f+.002,p-.004,.003,p-.004,0x89888a)
    }
    return
  }
  if(id==='233'||id==='234'){
    const hoyt=id==='233'
    b.sweep(ceramic(b,'paver'),a,z,[[l,f],[(l+r)/2,f,1.094],[r,f]],hoyt?0xbeb6a5:0xb5aa9d,hoyt?.9144:1.2192,.762,undefined,light)
    return
  }
  if(id==='124'||id==='126'){
    b.sweep(ceramic(b,'paver'),a,z,[[l,f],[(l+r)/2,f,1.034],[r,f]],0xb0a99f,1.2192,1.524,undefined,light)
    return
  }
  if(id==='701')return mainStreetFloor(ctx,a,z,l,r,light)
  if(id==='D17')return bmtFloor(ctx,a,z,l,r,light)
  if(id==='720'||id==='721'){
    b.sweep('cement',a,z,[[l,f,.82],[(l+r)*.5,f,1.08],[r,f,.92]],id==='720'?0x857869:0x938a7c,2.743,1.218,undefined,light)
    if(id==='721')for(const x of [l+1.524,r-.613])b.box('base',(a+z)/2,x,f+.001,.013,.003,z-a,0x50493f)
    for(let d=deck.d+Math.ceil((a-deck.d)/1.524)*1.524;d<z-.006;d+=1.524)
      b.box('base',d,(l+r)*.5,f+.001,r-l,.003,.012,0x544737)
    return
  }
  if(id==='119'||id==='118'||id==='117'||id==='115'){
    b.sweep(porcelain(b),a,z,[[l,f],[r,f]],0xbeb9ae,3.6576,1.2192,undefined,light)
    return
  }
  if(id==='128'||id==='A28')return pennFloor(ctx,a,z,l,r,light)
  if(id==='236'||id==='237'||id==='238'||id==='241'){
    b.sweep(ceramic(b,'granite'),a,z,[[l,f],[(l+r)/2,f,1.062],[r,f]],0xcac6bb,1.8288,1.524,undefined,light)
    return
  }
  if(id==='235'||id==='D24'||id==='R31'){
    const grade=id==='235'?0xafa79a:id==='D24'?0xb9b6ae:0xd6cdbd
    b.sweep(ceramic(b,id==='R31'?'paver':'granite'),a,z,[[l,f],[(l+r)/2,f],[r,f]],grade,
      id==='R31'?1.8288:1.2192,1.524,undefined,light)
    return
  }
  if(id==='718'||id==='R09')return plazaFloor(ctx,a,z,l,r,light)
  if(id==='621'||id==='250'||id==='M22'){
    // The island lifts and wells interrupt the grid. Clip the framed
    // floor inlays in global platform coordinates around every cut.
    const tile=porcelain(b)
    const mid=(deck.left+deck.right)*.5
    const field=id==='621'?0xc0b9a6:id==='250'?0xc8bba6:0xaea997
    b.sweep(tile,a,z,[[l,f],[r,f]],field,3.6576,1.2192,undefined,light)
    const inlay=id==='621'?0x8a867e:0x877d70
    const pitch=id==='250'?3.6576:4.572
    const pad=.3048
    for(let d=deck.d+Math.ceil((a-deck.d)/pitch)*pitch;d<z-.04;d+=pitch){
      const length=Math.min(z-d,pad)
      b.box('base',d+length/2,(l+r)/2,f+.001,r-l,.002,.009,0x636058)
      if(id==='M22'||mid-2*pad<l||mid+2*pad>r||d+4*pad>z)continue
      for(const k of [-1,1]){
        const v=d+(k>0?3.5:.5)*pad
        b.box('tile',v,mid,f+.002,4*pad,.004,pad,inlay)
        b.box('tile',d+2*pad,mid+k*1.5*pad,f+.002,pad,.004,2*pad,inlay)
      }
    }
    return
  }
  if(id==='125'){
    // Three-foot granolithic modules with a charcoal setback at the edge.
    const edge=deck.inward>0?deck.left:deck.right
    const band=edge+deck.inward*1.108
    const tile=porcelain(b)
    const span=(start:number,end:number,color:number)=>{
      const p=Math.max(l,Math.min(start,end)),q=Math.min(r,Math.max(start,end))
      if(q>p+.001)b.sweep(tile,a,z,[[p,f],[q,f]],color,10.9728,1.442,undefined,light)
    }
    span(edge,band,0x5c5a56)
    span(band,deck.inward>0?deck.right:deck.left,0xccc3ac)
    return
  }
  if(id==='F11'){
    const x=(deck.left+deck.right)*.5
    const edge=deck.right-1.156
    const tile=porcelain(b)
    for(const [u,v,field] of [[deck.left,2*x-edge,0x585758],[2*x-edge,edge,0xc6bfad],[edge,deck.right,0x585758]]){
      const p=Math.max(u,l),q=Math.min(v,r)
      if(q-p>.001)b.sweep(tile,a,z,[[p,f],[q,f]],field,3.6576,1.524,undefined,light)
    }
    return
  }
  if(id==='F12'||id==='D14'||id==='626'||id==='A41'){
    b.sweep(porcelain(b),a,z,[[l,f],[(l+r)/2,f],[r,f]],id==='F12'?0xc6bfb1:id==='626'?0xc6bba5:0xaaa496,
      3.658,1.524,undefined,light)
    return
  }
  if(id==='231'||id==='111'||id==='112'||id==='110'){
    const warm=id==='231',lightGrey=id==='112'
    b.sweep(ceramic(b,'paver'),a,z,[[l,f],[(l+r)/2,f],[r,f]],warm?0xcac1b1:lightGrey?0xbbb3a7:0x999280,
      warm?.619:lightGrey?1.217:1.829,1.218,undefined,d=>.41+.53*light(d))
    return
  }
  if(secondAvenue(id)||id==='B08'||id==='B06'){
    const old=id==='B06'
    const tone=id==='B08'?0x948c81:old?0xa18977:0xe8e7e3
    const k=old?ceramic(b,'paver'):terrazzo(b)
    b.sweep(k,a,z,[[l,f],[(l+r)/2,f,1.017],[r,f]],tone,1.2192,1.2,undefined,d=>.45+.5*light(d))
    if(!old){
      const pitch=3.048
      for(let d=deck.d+Math.ceil((a-deck.d)/pitch)*pitch;d<z;d+=pitch){
        b.box('steel',d,(l+r)*.5,f+.001,r-l,.002,.006,0xa09987)
      }
    }
    return
  }
  const stop=atlasStops[id]
  const out=station.st.outside||stop?.structure!=='Subway'
  const sandy=out&&((id>='N03'&&id<='N10')||id==='D43')
  const fleck=granite.has(id)||dark.has(id)
  const paving=tiled.has(id)||rose.has(id)
  const jointed=!fleck&&!paving&&!brick.has(id)
  const west=id==='A32'||id==='D20'
  const key=brick.has(id)?porcelain(b,true):jointed?west?'cement':'bed':ceramic(b,fleck?'granite':'paver')
  const pitch=brick.has(id)?2.43:jointed?1.83:granite.has(id)?2.44:1.22
  const grey=out?stop?.division==='SIR'?0xb6b6af:0xb0b2b3:stop?.division==='IND'?0x989188:0xb2aba2
  const floor=west?0xaaa59a:brick.has(id)?id==='J20'?0xb36750:0xa16048:
    sandy?id==='D43'?0xc9b696:0xd6cbb3:id==='142'?0xae9f91:rose.has(id)?0xc69989:
    dark.has(id)?0x777879:id==='230'?0x405572:
    fleck?0xdbd8d0:paving?0xc6bdb3:grey
  const margin=(x:number)=>!deck.island&&Math.abs(x-(deck.inward>0?deck.right:deck.left))<.15?.58:1
  const phase=(d:number)=>light(d)*(.987+.029*Math.cos((d-deck.d)*.18))
  function strip(x:number,u:number,color:number){
    const start=Math.max(x,l),end=Math.min(u,r)
    if(end-start<.001)return
    b.sweep(key,a,z,[[start,f,margin(start)],[(start+end)/2,f],[end,f,margin(end)]],
      color,pitch,1.2,undefined,phase)
  }
  const framed=rose.has(id)||dark.has(id)||tiled.has(id)
  const edge=rose.has(id)?0x604e49:id==='A48'?0x969d9e:0x636766
  const left=deck.left+(deck.island||deck.inward>0?.95:.153)
  const right=deck.right-(deck.island||deck.inward<0?.95:.153)
  if(framed&&left<right){
    strip(l,left,edge);strip(left,right,floor);strip(right,r,edge)
  }else strip(l,r,floor)
  if(id==='A21'){
    const mid=(deck.left+deck.right)/2+deck.inward*.347
    if(mid-1.06>l&&mid+1.06<r){
      for(let j=-5;j<=5;j++){
        const d=deck.d+j*18.288
        if(d>a+1.05&&d<z-1.05)b.face(fossil(b,j<0?1:j%2?2:0),d,mid,f+.009,2.09,1.061,0,0xd8d2be,-HALF)
      }
    }
  }
  if(jointed||fleck){
    // Slab joints follow the same expansion grid on either side of a
    // shaft. Only the surviving pieces can receive a transverse seam.
    const pitch=jointed?3.048:2.4384
    const joint=out?0x6d6963:0x615c55
    for(let d=deck.d+Math.ceil((a-deck.d)/pitch)*pitch;d<z;d+=pitch){
      b.box('base',d,(l+r)*.5,f+.001,r-l,.002,jointed?.013:.007,joint)
    }
    for(const x of [deck.left+1.437,deck.right-1.437]){
      if(x>l+.01&&x<r-.01)b.sweep('base',a,z,[[x-.004,f+.002],[x+.004,f+.002]],joint,1)
    }
  }
  if(id==='902'){
    // Dark parallel inlays through the widened Shuttle deck recall the
    // former center tracks at Times Square.
    const center=(deck.left+deck.right)*.5
    for(const s of [-1,1])for(const x of [center+s*.923,center+s*2.358]){
      if(x>l+.049&&x<r-.049)b.sweep('steel',a,z,[[x-.04,f+.003],[x+.04,f+.003]],0x333534)
    }
  }
}
