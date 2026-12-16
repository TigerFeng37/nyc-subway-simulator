// Four concrete arch faces retain the northern edge of the tunnel.
// The platform ends were lengthened into daylight and have no steel canopy.
import {type Batch,PI,random} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {type Layout,mapped} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {directions,spans} from './outdoor-members.ts'
import {member} from './outdoor-frame.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {plate} from './union-signs.ts'
import {facing,navy} from './sheepshead-plan.ts'
import {deck,excavation} from './brighton-cut.ts'
import {tiles,tileMounts,maroon} from './brighton-cut-side.ts'
import {rise,rear,mouth,center} from './parkside-plan.ts'

const portal=rear+.233,H=2.975,w=11.111,cap=68.618,iron=0x4c4844,red=0x892f36
const cream=0xe2cba5,dark=0x443c37,slab=0x978969,post=8.431
const posts=Array.from({length:35},(_,i)=>-88.045+i*4.583).filter(d=>d< -10.882||d>13.272)
const tileStart=(uptown:boolean)=>uptown?-95.384:mouth+1.142

export function parkPosts(ctx:BayContext){
  const {plan,blocks,deck,north}=ctx
  tileMounts(ctx,tileStart(deck.uptown),cap,.022)
  const start=(plan.a+plan.z)/2
  const x=(plan.rails[0]+plan.rails.at(-1)!)/2+post*(deck.uptown?1:-1)*north
  for(const s of posts){
    const d=start+s*north
    blocks.push({a:d-.153,z:d+.153,l:x-.141,r:x+.141})
  }
}

function portalFace(b:Batch){
  // Segmental arches repeat at the track centres. The top follows the
  // coping. At the two middle spandrels, repair courses sit proud.
  const spring=2.91,crown=3.548,base=rise+.542
  for(const x of [-5.79,-1.93,1.93,5.79]){
    const pt=(t:number,d:number,r:number)=>{
      const u=(t-.5)*2,y=spring+(crown-spring)*(1-u*u)
      return b.coord(portal+d,x+u*1.799,y+r)
    }
    for(const d of [-.393,.117]){
      b.ribbon('cement',cream,24,(t,j)=>{
        const p=pt(t,d,0)
        return [j?b.coord(portal+d,x+1.799*(2*t-1),base):p,t*1.421,j]
      })
    }
    b.ribbon('cement',slab,24,(t,j)=>[pt(t,j?.117:-.393,0),t,j])
    for(let i=0;i<18;i++){
      const p=pt(i/18,.181,.084),q=pt((i+1)/18,.181,.084)
      member(b,'cement',p,q,.076,.152,i%2?0xe2cca1:0xd9bc8a)
    }
  }
  for(const x of [-7.72,-3.86,0,3.86,7.72]){
    b.box('cement',portal-.081,x,(base-.944)/2,.265,base+.944,.577,cream)
    b.box('cement',portal-.023,x,spring-.148,.443,.228,.757,slab)
    b.box('column',portal-.11,x,.072,.333,1.923,.656,0x7c685c)
    for(const h of [.234,1.081,2.141])b.box('paint',portal-.061,x,h,.314,.166,.656,maroon)
  }
  b.box('cement',portal+.052,0,base,16.268,.206,.641,0xb69b75)
  b.box('cement',portal+.019,0,base+.207,16.116,.216,.557,cream)
  const plaque=plate(b,'park-portal',512,96,(c,w,h)=>{
    c.fillStyle='#8a2623';c.fillRect(0,0,w,h)
    c.fillStyle='#fff1d3';c.font='bold 77px Arial';c.textAlign='center'
    c.fillText('OCEAN AV',w/2,77,w-43)
  })
  const q=facing(b,portal,0,1)
  q.box('column',.272,0,rise+.08,2.511,.51,.193,maroon)
  q.sign(plaque,.378,0,rise+.079,2.457,.464,1)
  for(const h of [rise+.823,rise+1.721,rise+2.367])q.box('column',.116,0,h,16.152,.079,.097,dark)
  for(let i=-33;i<=33;i++)b.pole('column',portal+.121,i*.241,rise+1.495,.029,1.849,dark)
}

function underpass(state:Layout,b:Batch){
  const holes=state.main.flights.filter(q=>!q.axis).map(o=>mapped(state.main.axis,o.o,deck))
  const a=-147.644
  b.sweep('cement',a,portal,[[-7.598,3.569],[7.598,3.569]],0xb7b094,2.219)
  for(let d=a+.367;d<portal-.241;d+=1.756){
    b.box('column',d,0,3.382,15.431,.347,.156,iron)
    b.box('column',d,0,3.178,15.426,.067,.248,0x595451)
  }
  for(const x of [-7.695,-3.857,0,3.857,7.695]){
    b.box('column',(a+portal)/2,x,3.147,.211,.294,portal-a,iron)
    for(let d=a+.123;d<portal-1.161;d+=4.746){
      if(Math.abs(x)>7&&d> -98.121&&d<12.773)continue
      b.box('column',d,x,1.074,.168,4.368,.164,iron)
      for(const k of directions)b.box('column',d+k*.069,x,1.081,.234,4.332,.043,dark)
      b.box('paint',d,x,1.441,.242,.263,.211,0x9f531f)
    }
  }
  for(const k of directions){
    const x=k*w
    const l=k<0?-11.387:7.482,r=k<0?-7.482:11.387
    tiles(b,tileStart(k>0),cap,x,k,'PARKSIDE AVE.',true,H)
    if(k<0){
      tiles(b,-95.414,mouth-1.136,x,k,'PARKSIDE AVE.',true,H)
      b.box('cement',mouth,x,2.849,.263,.632,2.314,cream)
    }
    for(const [a,z] of [[-95.435,portal],[portal,cap]]){
      spans(a,z,l,r,holes,(u,v,x0,x1)=>{
        b.sweep('cement',u,v,[[x0,H+.411],[x0,H],[x1,H],[x1,H+.411]],0xd5c3a2,1.768)
      })
      for(const v of [k*7.71,k*10.929]){
        b.pipe('column',a,z,v,H-.084,.039,iron)
        for(let d=a+.948;d<z-.883;d+=1.897){
          if(a<0&&Math.abs(v)>10&&d> -9.298&&d<13.392)continue
          b.box('column',d,v,H-.114,.246,.157,1.849,dark)
          b.box('lamp',d,v,H-.207,.131,.047,1.788,0xfff5dc)
        }
      }
      const v=k*7.511
      b.box('column',(a+z)/2,v,H+.061,.157,.292,z-a,a>0?red:iron)
      b.box('column',(a+z)/2,k*post,H-.088,.228,.158,z-a,a>0?red:iron)
      if(a>0){
        b.box('cement',(a+z)/2,v,H+.339,.219,.361,z-a,cream)
        b.box('paint',(a+z)/2,v,H+.532,.244,.111,z-a,red)
      }
    }
    for(const d of posts){
      const paint=d>portal?red:iron,v=post*k
      b.pole('column',d,v,1.437,.121,2.906,paint)
      for(let j=0;j<8;j++){
        const phi=j*PI/4
        b.pole('column',d+Math.sin(phi)*.114,v+.114*Math.cos(phi),1.54,.024,2.224,paint)
      }
      for(const [h,r,t] of [[.189,.165,.361],[.416,.187,.097],[.527,.139,.104],[2.668,.154,.131],[2.762,.181,.062]])
        b.pole('column',d,v,h,r,t,paint)
      b.box('column',d,v,2.84,.344,.152,.391,paint)
      b.box('column',d,k*9.439,H-.122,3.621,.176,.196,paint)
      for(const s of directions){
        const at=(t:number)=>b.coord(d+s*.683*(1-Math.cos(t)),v,2.243+.651*Math.sin(t))
        for(let i=0;i<5;i++)member(b,'column',at(i*PI/10),at((i+1)*PI/10),.092,.106,paint)
      }
    }
    // Enclosed south end, including the staff door on the Manhattan side.
    const v=center(k),door=k>0
    const s=facing(b,-94.855,v,1)
    s.box('cement',0,0,1.502,3.432,3.095,.272,0xbda78a)
    if(door){
      s.box('column',.201,0,1.11,1.339,2.223,.206,iron)
      s.box('paint',.324,0,1.091,1.172,2.173,.06,0x655e50)
      s.box('steel',.358,.441,1.136,.117,.343,.035,0xccc4b1)
      s.box('lamp',.322,0,2.517,1.195,.098,.308,0xffedc2)
    }
  }
}

function openEnd(state:Layout,b:Batch){
  const rng=random(1919),end=state.main.st.half
  for(const k of directions){
    const x=w*k
    if(k<0)b.box('cement',.5*(cap+end),x,1.939,.229,4.119,end-cap,0xbeb299)
    else{
      // The east wall returns directly into the rock of the cut.
      b.sweep('stone',cap,end,[[x,-.049],[x+.249,2.433],[x-.189,rise-.123]],0x9d866d,1.691)
      for(let d=cap+.296;d<end-.281;d+=.706+rng()*.895)
        for(let j=0;j<5;j++){
          const u=x+.043-rng()*.092
          b.box('stone',d+rng()*.438,u,j*.802+.254,.281+rng()*.184,.44+rng()*.771,.966+rng()*.584,
            j%2?0x7d705d:0x887c65,.133-rng()*.281,.101-rng()*.171)
        }
    }
    for(let d=cap+3.773;d<end-.331;d+=8.737){
      const q=facing(b,d,x-k*.367,-1)
      const title=state.main.ctx.find(c=>c.deck.uptown===(k>0))!.deck.panels.name
      q.box('column',0,0,1.746,.094,.477,2.437,navy)
      q.sign(title,0,-k*.062,1.745,2.388,.458,-k,true)
    }
    const l=k*9.396
    for(const h of [rise-.337,rise+1.669])
      b.pipe('column',portal,cap,l,h,.056,dark)
    b.sweep(exteriorSkin(b,'wire'),portal,cap,[[l,rise-.419],[l,rise+1.666]],iron,1.754)
    for(let d=portal+.174;d<cap;d+=2.679)b.pole('column',d,l,rise+.624,.052,2.074,dark)
    b.sweep('cement',portal,cap,[[l,H+.394],[l,rise-.219],[x,rise+.083],[k*11.711,rise+.112]],0xb7a37d,1.943)
    const edge=k*11.19
    b.sweep(exteriorSkin(b,'wire'),cap,end,[[edge,rise],[edge,rise+1.665]],iron,1.821)
    for(const h of [rise+.02,rise+1.691])b.pipe('column',cap,end,edge,h,.054,iron)
    for(let d=cap;d<end;d+=2.367)b.pole('column',d,edge,rise+.793,.049,1.776,dark)
  }
}

export function parkCut(state:Layout,b:Batch){
  excavation(state,b)
  run(state,b,deck,()=>{
    underpass(state,b)
    openEnd(state,b)
    portalFace(b)
  })
}
