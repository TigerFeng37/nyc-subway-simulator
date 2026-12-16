// Structural work below the E 180th Street yard. Follow both service
// alignments through the interlocking so the open deck never overlaps
// a rising running road or the covered station stairs below.
import type {Batch} from './geometry.ts'
import {HALF} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {label,plate} from './union-signs.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {estate} from './bronx-180-plan.ts'
import {type Curve,active,rail,shopDoors,through,westRail,yardHeight} from './bronx-180-tracks.ts'

const iron=0x3e6152,dark=0x31473f,street=-2.26
const gray=0x839296,paint=0x456681,trim=0xadc0ca
function slab(b:Batch,a:number,z:number,l:Curve,r:Curve,steel:boolean){
  const n=Math.ceil((z-a)/3.251),key=steel?'column':'cement'
  const corner=(t:number,k:number,h:number)=>{
    const d=a+(z-a)*t,[x,y]=(k?r:l)(d)
    return b.coord(d,x,y+h)
  }
  b.ribbon('stone',0x6c6053,n,(t,k)=>{
    const d=a+(z-a)*t,[x,h]=(k?r:l)(d)
    return [b.coord(d,x,h-.402),x/2.479,d/2.479]
  })
  b.ribbon(key,steel?iron:0x968975,n,(t,k)=>[corner(t,k,-.798),t*n,k])
  for(const s of [0,1])b.ribbon(key,steel?iron:0x958975,n,(t,k)=>
    [corner(t,s,-.401-.397*k),t*n,k])
  for(let d=a+4.273;d<z;d+=13.708){
    const [x,u]=l(d),[y,v]=r(d),h=Math.min(u,v)
    const w=y-x
    if(w<2)continue
    const dx=Math.min(1.36,w*.28)
    b.rod(key,b.coord(d,x,u-.943),b.coord(d,y,v-.943),.261,steel?iron:0x968976,.541)
    const count=Math.max(1,Math.ceil((w-2*dx)/12.32))
    for(let i=0;i<=count;i++){
      const f=i/count,p=x+dx+f*(w-2*dx),top=u+(v-u)*f-.991
      b.box('cement',d,p,street+.23,1.147,.691,1.231,0xa2917b)
      b.box(key,d,p,(street+top)/2,steel?.478:.932,top-street,.613,steel?iron:0x948b78)
      for(const sign of [-1,1])
        b.rod(key,b.coord(d,p,top-1.287),b.coord(d,p+sign*1.178,top),
          steel?.12:.193,steel?dark:0x8c836f,steel?.213:.552)
    }
    if(steel)b.box('column',d,(x+y)/2,h-1.225,w,.081,.643,dark)
  }
}

function supports(state:Layout,b:Batch){
  const west=active(state,b,0),east=active(state,b,2)
  const yardH=yardHeight(west,westRail),eastH=yardHeight(east,rail)
  const wall=through([[-43.18,-36.89],[158.97,-36.89],[159.47,-66.57],[181.36,-62.13],
    [269.84,-37.22],[292.4,-31.82],[321.05,-36.06]])
  // Separate the sharp shop corner from the sloping northern approach.
  slab(b,-42.36,159.49,d=>[-36.89,yardH(d)],d=>[-10.98,yardH(d)],true)
  const strip=(curve:Curve,k:number):Curve=>d=>{
    const [x,h]=curve(d)
    return [x+k*1.879,h]
  }
  const left=strip(west,-1),right=strip(east,1)
  slab(b,159.52,321.05,d=>[wall(d)[0],yardH(d)],left,true)
  slab(b,86.24,292.6,left,right,true)
  // The remaining elevated Westchester line peels off beside the east
  // local track. Unlike the shop lead its embankment carries a concrete cap.
  const outer=through([[69.8,53],[122,51.38],[191.7,43.92],[233.88,33.18],[258.68,26.87]])
  const inner=through([[69.8,25.024],[86.3,18.123],[102.4,9.793],[126.4,8.65],[182.42,11],[221.7,17.1],[258.68,17.9]])
  const rim:Curve=d=>{
    const w=Math.max(0,Math.min((d-91)/13,(214-d)/41,1))
    return [inner(d)[0]*(1-w)+w*right(d)[0],eastH(d)]
  }
  slab(b,69.83,258.68,rim,d=>[outer(d)[0],eastH(d)],false)
  // Two western tail tracks rest on their own steel span, as does
  // the short approach to the Unionport ladder.
  const tail:Curve=d=>{
    const [x,h]=west(d)
    const t=Math.max(0,Math.min(1,(d-321)/134))
    return [Math.min(-36.06-(d-321)*.334,x-11.67)*(1-t)+t*(x-11.49),h]
  }
  slab(b,321.05,535,tail,left,true)
  const apex=through([[258.68,19.02],[276,14.33],[291.64,12.48]])
  slab(b,258.68,292.01,right,d=>[apex(d)[0],eastH(d)],true)
  for(let d=-40.626;d<127;d+=3.312){
    const x=-10.976
    b.box('column',d,x,westRail+.392,.079,1.211,.08,iron)
    for(const h of [.321,.941])b.box('column',d+1.656,x,westRail+h,.064,.061,3.318,iron)
  }
  for(let d=-32.477;d<143;d+=36.576){
    for(const x of [-18.996,-29.921]){
      b.pole('steel',d,x,westRail+3.351,.092,7.079,0x988c7b)
      b.box('column',d,x,westRail+6.869,.27,.173,1.781,iron)
      for(const k of [-1,1]){
        b.box('column',d+k*.587,x,westRail+7.047,.523,.391,.586,dark,0,.391*k)
        b.box('strip',d+k*.758,x,westRail+6.941,.472,.283,.397,0xffeec7,0,.391*k)
      }
    }
  }
}

function office(b:Batch){
  // The closed staff overbridge arrives at the east wall of this wing.
  const a=-74.051,z=-56.24,d=(a+z)/2,l=-34.07,r=-11.08
  const x=(l+r)/2,top=8.971,w=r-l
  const brick=exteriorSkin(b,'brick')
  b.box('base',d,x,3.259,w,11.329,z-a,0xa3957c)
  b.sweep(brick,a,z,[[r+.014,-2.28],[r+.014,top]],0xad8671,3.64)
  for(const f of [a,z]){
    for(let j=0;j<6;j++){
      const side=l+2.221+j*3.629
      for(const h of [.189,3.502,6.85]){
        b.box('base',f,side,h,1.774,1.75,.078,0x455461)
        b.box('column',f,side,h,.094,1.751,.139,0x969580)
      }
    }
  }
  for(let j=0;j<4;j++){
    const u=d-6.469+4.06*j
    for(const h of [.29,3.517,6.869]){
      b.box('base',u,r+.048,h,.111,1.762,1.911,0x3e5256)
      b.box('column',u,r+.113,h,.065,1.74,.076,0x968d7c)
    }
  }
  b.box('cement',d,x,top,w+.345,.251,z-a+.311,0xb5a38b)
  // A low vestibule receives the elevated bridge on top of the office.
  b.box('base',-62.64,-19.52,10.299,4.87,2.64,3.455,0xc6b894)
  b.box('column',-62.64,-19.52,11.712,5.216,.239,3.869,dark)
  b.box('base',-62.64,-17.07,10.217,.076,2.479,1.852,0x464942)
}

function shop(b:Batch){
  const a=-75.71,z=159.53,r=-36.91,m=(a+z)/2,w=z-a
  const top=10.623
  const tin=exteriorSkin(b,'tin')
  const left=through([[a,-43.09],[-42.87,-54.03],[22.28,-75.73],[121.72,-75.89],[136.38,-72.69],
    [145.06,-71.11],[z,-66.75]])
  b.ribbon('base',0x767b7f,65,(t,k)=>{
    const d=a+t*w,x=k?r:left(d)[0]
    return [b.coord(d,x,top),t,k]
  })
  for(const k of [-1,1]){
    b.ribbon(tin,gray,56,(t,j)=>{
      const d=a+t*w
      return [b.coord(d,k<0?left(d)[0]:r,j?top:street),d/2.341,j*5.28]
    })
  }
  b.box('cement',m,r-.01,1,.177,6.382,w,0xa49988)
  b.box('base',m,r+.013,5.34,.097,2.117,w,paint)
  b.box('base',m,r+.045,8.48,.08,2.41,w,0x526773)
  for(let j=0;j<85;j++){
    const d=a+1.317+j*2.762
    b.box('column',d,r+.132,8.408,.16,2.832,.117,trim)
    if(j%4===0)b.box('column',d,r+.115,6.845,.183,7.595,.192,trim)
  }
  for(const y of [4.239,6.829,7.218,8.318,9.661,10.597])
    b.box('column',m,r+.127,y,.223,.112,w,trim)
  b.box('base',a,-39.988,4.372,6.462,12.53,.122,gray)
  b.box('base',z,-51.824,4.373,29.832,12.548,.189,gray)
  for(const [j,x] of shopDoors.entries()){
    b.box('column',z+.158,x,6.528,3.593,4.89,.123,0x293a40)
    b.box('base',z+.227,x,6.643,3.285,4.56,.098,j%2?0x697a83:0x34464c)
    for(let k=0;k<11;k++)b.box('column',z+.29,x,4.645+k*.387,3.263,.047,.075,0x52626a)
    for(const k of [-1,1])b.box('paint',z+.308,x+1.69*k,5.438,.136,2.539,.181,0xe2ac37)
    b.box('lamp',z+.362,x,9.348,1.34,.153,.257,0xfff3d7)
  }
  // Raised north-light roof monitors, ventilation boxes and exhausts.
  for(let d=-51.89;d<151;d+=14.532){
    const x=left(d)[0]+2.553,len=r-x-3.26
    if(len<1.4)continue
    b.box('base',d,x+len/2,top+.578,len,1.216,3.423,0x536575)
    b.box('base',d-.187,x+len/2,top+1.172,len+.37,.162,4.168,gray,0,-.197)
    b.box('base',d+4.17,r-4.133,top+.613,2.261,1.258,1.793,0x91999b)
    b.pole('steel',d+4.42,r-4.136,top+1.591,.283,1.212,0x75685c)
  }
  const plaque=plate(b,'east180-shop',1024,192,(p,w,h)=>{
    p.fillStyle='#ebedef';p.fillRect(0,0,w,h)
    p.fillStyle='#123e80';p.beginPath();p.arc(99,96,77,0,Math.PI*2);p.fill()
    label(p,'MTA',98,97,64,137,'white','center')
    label(p,'New York City Transit',216,62,52,774,'#13315b')
    label(p,'180 Street Maintenance Shop',216,129,54,786,'#142944')
  })
  for(const d of [-33.796,63.788])b.face(plaque,d,r+.304,6.141,9.271,1.732,HALF)
}

export function yard(state:Layout,b:Batch){
  run(state,b,estate,()=>{
    supports(state,b)
    office(b)
    shop(b)
  })
}
