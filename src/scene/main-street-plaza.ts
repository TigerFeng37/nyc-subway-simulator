import {type Batch,PI} from './geometry.ts'
import {position,type Axis,type Layout} from './hub-plan.ts'
import {box,corners,run,skin} from './hub-room.ts'
import {installLift} from './hub-lift.ts'
import {member} from './outdoor-frame.ts'
import {stairRun,beltRun} from './atlas-stack-stairs.ts'
import {porcelain} from './bmt-ceramic.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {plate,label} from './union-signs.ts'
import {bullets} from './nyc-sign-graphics.ts'
import {bond,white} from './main-street-tile.ts'
import {depth,escalators,half,high,iron,ivory,last,lift,liftRise,stairs,stairWidth,track,width} from './main-street-plan.ts'

const verde=0x20423d,metal=0x969789
const cap=3.043,stairRise=40*.3048
const length=stairRun(stairRise/2),turn=1.846

// Layer the frosted glazing against a softly illuminated backing.
// Each Roosevelt Avenue canopy has a single sloped roof across its width.
function canopy(state:Layout,b:Batch,axis:Axis,d:number,w:number){
  const exit=d+3.791,back=d-3.361
  const s=w/2,grade=.47/w,h=(x:number)=>cap-x*grade
  const landing=box(axis,d,exit,-s,s)
  state.rooms.push(box(axis,d-.349,exit,-s,s))
  skin(state,b,corners(landing),axis.h,[],false,1.413)
  run(state,b,axis,()=>{
    for(const k of [-1,1]){
      const x=k*s
      b.box('base',d+1.861,x,.206,.157,.413,3.852,0x888681)
      b.box('light',(back+exit)/2,x+k*.079,(h(x)-1.034)/2,.039,h(x)+1.034,exit-back,0xacc7c4)
      b.box('glass',(back+exit)/2,x,(h(x)-1.034)/2,.036,h(x)+1.034,exit-back,0xd4e8e5)
      for(const y of [.472,1.967,h(x)-.129])b.box('column',(back+exit)/2,x,y,.137,.104,exit-back,verde)
      for(let i=0;i<=6;i++){
        const u=back+i*(exit-back)/6
        b.box('column',u,x,(h(x)-1.054)/2,.112,h(x)+1.189,.103,verde)
        if(k<0)continue
        member(b,'column',b.coord(u,-s,h(-s)),b.coord(u,s,h(s)),.121,.144,verde)
      }
      for(let i=0;i<3;i++)
        b.box('lamp',back+1.187+i*2.37,x-k*.089,h(x)-.276,.142,.129,2.226,0xfff7e5)
    }
    b.box('light',(back+exit)/2,0,cap+.074,w+.239,.046,exit-back,0xd4e6eb,0,0,-Math.atan(grade))
    b.box('glass',(back+exit)/2,0,cap+.039,w+.186,.044,exit-back,0xc1d4d3,0,0,-Math.atan(grade))
    const name=plate(b,'flushing-subway-station',1008,224,(p,w,h)=>{
      p.fillStyle='#12191d';p.fillRect(0,0,w,h)
      p.fillStyle='white';p.fillRect(0,7,w,4)
      label(p,'Main Street',34,74,87,641)
      label(p,'Subway Station',34,164,87,671)
      bullets(p,'7',834,119,76)
    })
    b.box('column',exit,0,2.491,w,.551,.168,verde)
    b.face(name,exit-.097,0,2.49,w-.123,.462,0)
    b.box('light',exit+.045,0,1.459,w,2.917,.071,0xc9dddf)
    b.box('glass',exit-.014,0,1.216,w,2.424,.031,0xd3e9eb)
    b.box('steel',exit-.065,0,.218,w,.428,.161,metal)
    for(const k of [-1,1])b.box('column',exit-.079,k*w/6,1.147,.064,2.295,.067,verde)
  })
}

function car(state:Layout,b:Batch){
  const rise=liftRise,door=1.233,total=rise+cap
  const shaft=box(lift,0,depth,-half,half)
  installLift(state,b,{axis:lift,code:'EL414',rise,through:true,width:half*2-.286,depth,door})
  const upper={...lift,h:rise}
  state.blocks.push(shaft,{...shaft,axis:upper})
  canopy(state,b,upper,depth,half*2)
  run(state,b,lift,()=>{
    for(const k of [-1,1]){
      b.box('steel',depth/2,k*(half-.053),total/2,.131,total,depth,metal)
      for(const d of [.124,depth/2,depth-.124])
        b.box('column',d,k*half,total/2,.117,total,.144,verde)
      const top=k>0,d=top?depth:0,y=top?rise:0,h=top?cap:rise
      const span=half-door/2
      b.box('steel',depth-d,0,y+h/2,2*half,h,.171,metal)
      b.box('column',d,0,y+(h+2.19)/2,half*2,h-2.19,.149,verde)
      for(const j of [-1,1]){
        const x=j*(half-span/2)
        b.box('steel',d,x,y+1.095,span,2.19,.167,metal)
        b.box('chrome',d+k*.099,j*(door/2+.05),y+1.083,.101,2.165,.054,0xd7d3c5)
        b.box('rubber',d+k*.102,x,y+1.193,.157,.344,.062,iron)
        b.box('steel',d+k*.146,x,y+1.194,.082,.082,.039,ivory)
        b.box('lamp',d+k*.163,x,y+1.195,.049,.04,.015,0xd9eab6)
        b.box('column',depth/2,j*half,y+2.444,.18,.127,depth,verde)
      }
      const key=plate(b,'flushing-lift-'+k,1024,151,(p,w,h)=>{
        p.fillStyle='#191919';p.fillRect(0,0,w,h)
        p.fillStyle='white';p.fillRect(0,5,w,3)
        label(p,top?'Elevator to':'Elevator to street',19,78,73,704)
        if(top)bullets(p,'7',502,80,58)
        label(p,'EL414',w-16,78,54,216,'white','right')
      })
      b.box('rubber',d+k*.109,0,y+2.419,2.266,.349,.082,iron)
      b.face(key,d+k*.157,0,y+2.419,2.232,.328,top?PI:0)
      b.box('lamp',d+k*.142,0,y+2.229,1.394,.052,.163,0xfff3da)
    }
    b.box('steel',depth/2,0,total-.053,2*half,.112,depth,verde)
  })
}

// The fixed stair has four flights. Split the run at a generous middle
// landing to keep all three horizontal pauses usable in both directions.
function fixed(state:Layout,b:Batch,axis:Axis){
  const mid=stairRise/2,next=last+length+turn,top=next+length
  const span=stairWidth/2,ctx=state.main.ctx[0]
  const landing={...axis,h:mid},step=box(landing,last+length,next,-span,span)
  state.rooms.push(box(landing,last+length-.293,next+.293,-span,span))
  skin(state,b,corners(step),mid)
  for(const q of [axis,landing]){
    const a=q.h?next:last
    run(state,b,q,()=>{
      const bay=accessBay(b,0,0,0,high,1,ctx.labels,iron,false,false,false,true)
      bay.stair(a+length/2,1,stairWidth,'',mid)
      state.main.flights.push({ctx,o:bay.openings[0],axis:q,from:q.h,to:q.h+mid,divided:true})
    })
  }
  run(state,b,landing,()=>{
    for(const k of [-1,0,1])for(const h of [.568,.94]){
      b.pipe('chrome',last+length+.228,next-.228,k*(span-.135),h,.029,metal)
    }
  })
  return top
}

// Separate sidewalk wells. The two northern belts face in opposite
// directions, and the wider stair rises beside the southern exit.
function enclosure(state:Layout,b:Batch,axis:Axis,a:number,z:number,w:number,rise:number,motor:number){
  const n=19,span=w/2,end=z-3.339
  const top=(d:number)=>Math.min(rise+cap-.293,Math.max(high,rise*(d-a)/(z-a)+3.573))
  run(state,b,axis,()=>{
    const key=wayfinding(b,motor<0?'No Entry':'Exit Roosevelt Av & Union St')
    b.box('rubber',a-.138,0,2.493,w-.043,.399,.136,iron)
    b.face(key,a-.217,0,2.493,Math.min(2.388,w-.098),.37,0)
    for(const k of [-1,1]){
      b.pole('steel',a-.131,k*(span-.248),(high+2.627)/2,.023,high-2.627,0x716e63)
      b.sweep(porcelain(b),a,z,[[k*span,-.318],[k*span,rise-1]],white,bond)
      b.sweep(porcelain(b),a,end,[[k*span,rise-1],[k*span,rise+cap]],white,bond)
    }
    for(let i=0;i<n;i++){
      const u=a+(end-a)*i/n,v=a+(end-a)*(i+1)/n
      member(b,'cement',b.coord(u,0,top(u)),b.coord(v,0,top(v)),w+.192,.154,0xd8d2c1)
      if(i%3===0)b.box('column',u,0,top(u)-.136,w+.117,.322,.148,ivory)
      for(const k of [-1,1]){
        const x=k*(span-.254)
        member(b,'lamp',b.coord(u+.025,x,top(u)-.191),b.coord(v-.025,x,top(v)-.191),
          .119,.072,0xfff6dc)
      }
    }
    // Close the transition between the straight shaft and roof slope.
    b.box('column',end,0,rise+cap-.112,w+.164,.628,.191,verde)
  })
  canopy(state,b,{...axis,h:rise},z,w)
}

export function lippmannPlaza(state:Layout,b:Batch){
  const shift=(x:number)=>({...track,...position(track,0,x)})
  car(state,b)
  for(const {code,a,x,down,rise} of escalators){
    const axis=shift(x),z=a+beltRun(rise),ctx=state.main.ctx[0]
    run(state,b,axis,()=>{
      const bay=accessBay(b,(a+z)/2,0,0,high,1,ctx.labels,ivory,false,false,false,true)
      bay.escalator(0,1,code,rise,0,1.727,undefined,down,'',z-a)
      state.main.flights.push({ctx,o:bay.openings[0],axis,from:0,to:rise})
      for(const high of [false,true]){
        const at=high?z:a,h=high?rise:0
        for(const s of [-1,1]){
          b.box('rubber',at,s*.698,h+.648,.234,.206,.12,iron)
          b.box('light',at,s*.698,h+.699,.099,.044,.133,high===down?0x5edd96:0xdb4a2a)
        }
      }
    })
    state.rooms.push(box(axis,a-.681,a+.308,-width/2,width/2))
    enclosure(state,b,axis,a,z,width,rise,down?-1:1)
  }
  const axis=shift(stairs),z=fixed(state,b,axis)
  state.rooms.push(box(axis,last-.748,last+.29,-stairWidth/2,stairWidth/2))
  enclosure(state,b,axis,last,z,stairWidth,stairRise,0)
}
