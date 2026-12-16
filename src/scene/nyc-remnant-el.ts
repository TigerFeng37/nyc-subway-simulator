// Four Bronx terminals retain the two former unloading platforms, with
// separate canopies across the tracks from the working central island.
import {HALF,tint} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {fence} from './outdoor-walls.ts'
import type {Remnant} from './nyc-remnants.ts'

const bay=4.572
const colors:Record<string,[number,number,number,number]>={
  // truss, ribbed windscreen, fascia, proportion of platform sheltered
  '101':[0x344e49,0xe2e2de,0x8f3932,.8],
  '201':[0x254c49,0xd5c6aa,0x90402f,.93],
  '401':[0x275d5d,0xc6ced0,0x9b3833,.88],
  '601':[0x326957,0xcac2ae,0xa14235,.77]
}

export function oldSide(ctx:BayContext,q:Remnant){
  const {b,id,f,north,deck}=ctx,{a,z,l,r}=q
  const [post,screen,fascia,fraction]=colors[id]
  const k=l>deck.right?1:-1
  const near=k>0?l:r,far=k>0?r:l
  const mid=(l+r)*.5,width=r-l
  const upper=north>0?z:a,lower=north>0?a:z
  const end=upper-north*fraction*(z-a),low=Math.min(end,upper),high=Math.max(end,upper)
  const rear=far-k*.17,front=near+k*.64,edge=near-k*.289
  const eave=f+(id==='101'||id==='601'?3.517:3.26),ridge=eave+.455
  // Lattice joists and open knee braces carry the outside platform above
  // the transverse bent. The gap permits a clear view down to the avenue.
  for(const x of [near+k*.24,far-k*.27]){
    b.sweep('column',a,z,[[x-.14,-.36],[x+.14,-.36],[x+.14,-.277],[x,-.277],
      [x,f-.264],[x+.146,f-.264],[x+.146,f-.211],[x-.14,f-.211]],post,1,2.21)
  }
  for(let d=a+.438;d<z;d+=bay){
    b.box('column',d,mid,.035,width,.341,.172,post)
    b.rod('column',b.coord(d,near+k*.171,.05),b.coord(d,far-k*.171,f-.26),.046,post,.087)
  }
  const w=Math.min(end,lower),v=Math.max(end,lower)
  if(v-w>1)fence(b,w,v,far-k*.056,f,1.19,post)
  // Ribbed and timber windscreens are interrupted by glazed or open
  // panels at Wakefield and Woodlawn.
  const panel=exteriorSkin(b,id==='601'||id==='101'?'tin':'board')
  const lowScreen=id==='401'||id==='201'
  const wallTop=lowScreen?f+1.137:eave
  b.sweep(panel,low,high,[[rear,f,.61],[rear,f+.24],[rear,wallTop,.86]],screen,1.89,.87)
  if(lowScreen){
    b.sweep('glass',low,high,[[rear,wallTop],[rear,eave]],0xbeccce,1.07,1.55)
    b.sweep('column',low,high,[[rear-k*.08,wallTop],[rear-k*.08,wallTop+.093]],post)
  }
  const roof=exteriorSkin(b,'roof')
  b.sweep(roof,low,high,[[edge,eave+.061],[mid,ridge+.062],[far+k*.166,eave+.061],
    [far+k*.166,eave],[mid,ridge,.79],[edge,eave]],0xb5a99a,1.529,1.34)
  for(const x of [edge,far+k*.166]){
    b.sweep('column',low,high,[[x-.049,eave+.126],[x-.049,eave-.104],[x+.049,eave-.104],[x+.049,eave+.126]],fascia)
    b.sweep('steel',low,high,[[x-.074,eave-.102],[x+.074,eave-.102],[x+.074,eave-.156]],0x9c9c8f)
  }
  for(const level of [eave-.086,eave-.399])
    b.sweep('column',low,high,[[front-.069,level-.05],[front+.069,level-.05],
      [front+.069,level+.05],[front-.069,level+.05]],post)
  const count=Math.ceil((high-low)/bay)
  const pitch=(high-low)/count
  for(let i=0;i<=count;i++){
    const at=low+pitch*i
    for(const u of [front,rear]){
      b.box('column',at,u,(eave+f)/2,.109,eave-f,.145,post)
      for(const s of [-1,1])b.box('column',at+s*.063,u,(eave+f)/2,.179,eave-f,.036,post)
      b.box('column',at,u,f+.068,.256,.136,.259,tint(post,.72))
      b.box('column',at,u,eave-.203,.251,.157,.235,post)
      if(id==='601')b.box('paint',at,u,f+.367,.184,.47,.176,0xdeb64b)
    }
    b.box('column',at,mid,eave-.114,width+.296,.113,.13,post)
    b.rod('column',b.coord(at,front,eave-.845),b.coord(at,front+k*.846,eave-.138),.049,post,.083)
    if(i===count)break
    for(let j=0;j<12;j++){
      const a=at+j*pitch/12
      b.rod('column',b.coord(a,front,eave-(j%2?.402:.087)),
        b.coord(a+pitch/12,front,eave-(j%2?.087:.402)),.026,tint(post,1.19),.066)
    }
    const d=at+pitch/2
    if(lowScreen)b.box('column',d,rear,f+1.995,.094,1.905,.065,post)
    if(i%4===2){
      const x=rear-k*.112
      b.box('column',d,x,f+1.829,.138,.667,3.037,0x14191a)
      b.face(deck.panels.name,d,x-k*.071,f+1.829,2.996,.626,-k*HALF)
    }
    if(i%3===1){
      b.box('column',d,mid,eave-.134,.23,.129,2.54,0x5a574c)
      b.box('light',d,mid,eave-.211,.178,.025,2.47,0xeae2c8)
    }
  }
  // The 6 terminal still has the faded contrast band at the outer edge.
  const stripe=id==='601'?.425:.185
  b.sweep('cement',a,z,[[near,f+.002],[near+k*stripe,f+.002]],id==='101'?0x917550:0xcca846,1.927)
  for(const d of [a+.092,z-.092]){
    b.box('column',d,mid,f+.602,width-.133,1.084,.037,post)
    b.box('steel',d,mid,f+1.141,width-.067,.068,.101,0x676962)
  }
}
