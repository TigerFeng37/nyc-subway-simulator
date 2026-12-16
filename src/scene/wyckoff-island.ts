// The Myrtle platform was once two islands separated by a centre
// track. The patched-in bay has its own framing beneath the skylight.
import type {BayContext,Opening} from './nyc-bay.ts'
import {HALF} from './geometry.ts'
import {finish,roofSections,slope} from './outdoor-profile.ts'
import {bay,clear,girder,knee,spans} from './outdoor-members.ts'

const paint=0x203832,patch=1.463

export function formerTrack(ctx:BayContext){
  const {deck,b,north,f,y}=ctx,x=(deck.left+deck.right)/2
  const half=(deck.z-deck.a)/2,mark=(d:number)=>deck.d+north*d
  // Read along the el from Middle Village. A long open span separates
  // the busy transfer end from a short second crosswalk near Irving.
  const gaps:Opening[]=[]
  for(const [u,v] of [[-half,-57.829],[-8.074,60.798],[78.215,half]]){
    const a=mark(north>0?u:v),z=mark(north>0?v:u),l=x-patch,r=x+patch
    const o:Opening={a,z,l,r,opening:'both',entry:false}
    gaps.push(o)
    ctx.openings.push(o);ctx.blocks.push(o)
    // The missing track has left two bare girders with diagonal ties.
    for(const side of [-1,1]){
      const edge=x+side*patch
      girder(b,a,z,x+side*.628,-.45,.266,.851,0x504941)
      girder(b,a,z,edge,f-.867,.231,1.265,paint)
      b.box('base',(a+z)/2,edge,f-.127,.182,.355,z-a,0x838173)
      for(const h of [.092,1.193])b.box('column',(a+z)/2,edge,f+h,.055,.056,z-a,paint)
      const n=Math.ceil((z-a)/1.364)
      for(let i=0;i<=n;i++)b.box('column',a+i*(z-a)/n,edge,f+.605,.059,1.221,.055,paint)
      for(let i=0;i<n*9;i++)b.box('column',a+(i+.5)*(z-a)/(n*9),edge,f+.646,.019,1.098,.022,paint)
      for(let i=a+5.648;i<z-2.122;i+=14.37){
        b.box('rubber',i,edge+side*.051,f+.848,.051,.402,2.536,0x161916)
        b.face(deck.panels.name,i,edge+side*.079,f+.848,2.506,.385,side*HALF)
      }
    }
    for(const end of [a,z]){
      for(const h of [.082,1.193])b.box('column',end,x,f+h,r-l,.062,.063,paint)
      for(let j=-10;j<=10;j++)b.box('column',end,x+j*.135,f+.645,.021,1.109,.029,paint)
    }
    for(let i=0,d=a;d<z;i++,d+=1.181){
      const s=i%2?1:-1
      b.rod('column',b.coord(d,x+.613*s,-.083),b.coord(Math.min(z,d+1.181),x-.613*s,-.083),.037,0x574b44,.099)
      if(i%5===0)b.box('column',d,x,-.751,r-l,.344,.201,0x38403c)
    }
  }
  spans(deck.a,deck.z,x-patch,x+patch,ctx.openings,(a,z,l,r)=>{
    b.sweep('cement',a,z,[[l,f+.007],[r,f+.007]],0xb8a897,2.21,2.17)
    for(const offset of [-patch,-patch/3,patch/3,patch]){
      const v=x+offset
      if(v>=l&&v<=r)b.box('base',(a+z)/2,v,f+.009,.013,.003,z-a,0x6a5f51)
    }
    for(let d=deck.d+Math.ceil((a-deck.d)/1.524)*1.524;d<z;d+=1.524)
      b.box('base',d,(l+r)/2,f+.009,r-l,.003,.014,0x736555)
  })
  const {a,z}=roofSections(ctx)[0],style=finish(ctx)
  // The translucent half-cylinder only covers the joined deck. Where
  // the centre track is open to the sky there are two separate eaves.
  const crown=slope(ctx,style,x)+.143
  spans(a,z,x-.795,x+.795,gaps,(lo,hi)=>{
    const curve=(d:number,i:number)=>b.coord(d,x+.786*Math.cos(i*Math.PI/10),crown+.661*Math.sin(i*Math.PI/10))
    b.ribbon('glass',0xe7eff0,10,(t,k)=>[curve(k?hi:lo,t*10),t,k])
    for(let d=lo;d<hi;d+=2.286){
      for(let j=0;j<10;j++)b.rod('steel',curve(d,j),curve(d,j+1),.02,paint)
    }
    for(const j of [3,5,7])b.rod('steel',curve(lo,j),curve(hi,j),.016,paint)
  })
  const h=y-.19
  for(const k of [-1,1]){
    const v=x+k*1.947
    girder(b,a,z,v,h,.235,.287,paint)
    const rail=v+k*.467
    b.box('column',(a+z)/2,rail,h-.172,.19,.151,z-a,0x566059)
    for(let i=a;i<z-.129;i+=2.286){
      const length=Math.min(z-i,2.253)
      b.box('lamp',i+length/2,rail,h-.251,.124,.044,length,0xfff8e3)
    }
    for(let d=deck.d+Math.ceil((a+.334-deck.d)/bay)*bay;d<z-.334;d+=bay){
      if(!clear(ctx,d,v,.45,.4))continue
      ctx.blocks.push({a:d-.142,z:d+.142,l:v-.142,r:v+.142})
      b.pole('column',d,v,(h+f)/2,.101,h-f,paint)
      for(const [y,rise,w] of [[f+.053,.106,.345],[f+.133,.068,.276],[h-.396,.124,.229]])
        b.box('column',d,v,y,w,rise,w,paint)
      for(const s of [-1,1]){
        const arm=clear(ctx,d,v+s*1.135)?1.135:.393
        knee(b,d,v,v+s*arm,h-.095,.729,paint,true)
      }
    }
  }
}
