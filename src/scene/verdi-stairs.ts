import {clamp} from '../lines.ts'
import {type Batch,PI,random,tint} from './geometry.ts'
import {type Layout,type Line,type Room,mapped} from './hub-plan.ts'
import {box,corners,endPad,skin} from './hub-room.ts'
import {type BayContext,type Opening} from './nyc-bay.ts'
import {porcelain} from './bmt-ceramic.ts'
import {ceramic} from './irt-surfaces.ts'
import {reveal} from './atlas-service-stairs.ts'
import {plate,transferFace} from './union-signs.ts'
import {arrow,label,red} from './nyc-sign-graphics.ts'
import {direction,lifts,plaza,rise} from './verdi-plan.ts'

const metal=0xbbbeb9,dark=0x313736,gold=0xf5bf45
const old={steps:12,tread:.23,landing:.7,width:1.398,covered:1.979}
const rebuilt={steps:13,tread:.272,landing:1.16,width:2.116,covered:2.691}

function sign(ctx:BayContext,o:Opening,modern:boolean,top=false){
  const {b,f,y,deck}=ctx,s=o.ascent!*(top?-1:1)
  const d=(s===1?o.a:o.z)-s*(top?.163:.228),x=(o.l+o.r)/2
  const w=o.r-o.l-.043,h=modern?.341:.282
  const name=modern?'73 St':'71 St'
  const key=top?plate(b,'verdi-down-'+deck.uptown,1344,218,
    transferFace(direction(deck.uptown),'123',0,true)):plate(b,'verdi-from-'+name,810,165,(p,w,h)=>{
      p.fillStyle='#10151a';p.fillRect(0,0,w,h)
      arrow(p,91,80,60)
      p.fillStyle=red;p.fillRect(180,0,309,h)
      label(p,'Exit',192,79,152,288)
      label(p,'72 St',507,43,78,276);label(p,name,507,123,78,276)
    })
  const level=f+(top?rise:0),height=level+2.393,ceiling=top?level+(modern?3.527:3.017):y
  b.box('rubber',d,x,height,w+.047,h+.025,.067,0x141414)
  b.face(key,d-s*.038,x,height,w,h,s>0?0:PI)
  b.face(top?key:deck.panels.name,d+s*.038,x,height,w,h,s>0?PI:0)
  for(const k of [-1,1])b.box('column',d,x+k*w*.379,(height+ceiling)/2,.026,ceiling-height,.028,dark)
}

function aperture(o:Opening){
  const exposed=o.exposed!
  return {...o,a:o.ascent!>0?o.z-exposed:o.a,z:o.ascent!<0?o.a+exposed:o.z}
}

function balusters(b:Batch,o:Opening,level:number,modern:boolean){
  const {l,r,a,z,ascent:s}=o,d=s!>0?a:z,tone=modern?metal:0x303f39
  const head=s!>0?z:a
  for(const k of [-1,0,1]){
    const x=k<0?l+.052:r-.052,length=k?z-a:r-l-.106
    const at=(t:number,h:number)=>b.coord(k?a+t*length:d,k?x:l+.053+length*t,level+h)
    for(const y of [.18,1.055])b.rod('steel',at(0,y),at(1,y),y<1?.064:.028,tone,.051)
    const n=Math.ceil(length/.135)
    for(let i=0;i<=n;i++){
      const post=i%9===0||i===n
      b.rod('column',at(i/n,post?.011:.214),at(i/n,1.072),post?.024:.011,tone,post?.053:.021)
    }
    if(!k)continue
    b.box('base',(a+z)/2,x,level+.058,.13,.116,z-a,0x625e55)
    b.box('steel',head,x,level+.552,.084,1.104,.085,tone)
  }
  b.box('base',d,(l+r)/2,level+.058,r-l,.116,.125,0x625e55)
  b.box('paint',head+s!*.078,(l+r)/2,level+.01,r-l-.226,.019,.116,gold)
}

function stair(ctx:BayContext,line:Line,head:number,orientation:number,modern=false){
  const {b,deck,north,f,y}=ctx
  const {steps,tread,width,landing,covered}=modern?rebuilt:old
  const part=steps*tread,length=part*2+landing,step=rise/(2*steps)
  const s=north*orientation,x=(deck.left+deck.right)/2
  // Both stair banks meet one straight street frontage, independent
  // of the offset between northbound and southbound stopping places.
  const tip=line.axis.d+north*head,foot=tip-s*length,at=(t:number)=>foot+t*s
  const profile=(t:number)=>.5*(clamp(t*length/part,0,1)+clamp((t*length-part-landing)/part,0,1))
  const height=(u:number)=>f+rise*profile(u/length)
  const o:Opening={l:x-width/2,r:x+width/2,a:Math.min(tip,foot),z:Math.max(tip,foot),
    ascent:s,rise,opening:'up',exposed:length-covered,sideWall:modern?undefined:.039}
  ctx.openings.push(o)
  line.flights.push({ctx,o,from:0,to:rise,profile})
  const hole=aperture(o)
  // Only the upper part of the flight opens through the sidewalk. Its
  // feet may be well outside the building, below an intact subway roof.
  b.sweep('cement',Math.min(foot,at(covered)),Math.max(foot,at(covered)),
    [[o.l,y],[o.r,y]],0x968e7c,2.4384)
  reveal(ctx,hole,y,f+rise)
  balusters(b,hole,f+rise,modern)
  sign(ctx,o,modern)
  // In the pavilion the diagonal arrows are mounted on the window
  // transoms. In the historic building each stair has its own board.
  if(!modern)sign(ctx,o,false,true)
  const rng=random(Math.round(head*1000))
  const tile=porcelain(b),base=modern?'steel':ceramic(b,'brick')
  for(let j=0;j<2;j++)for(let i=0;i<steps;i++){
    const start=(part+landing)*j+i*tread,d=at(start+tread/2)
    const level=f+(j*steps+i+1)*step
    const warning=i===0||i===steps-1
    b.box('base',d,x,level-step*.5-.034,width-.106,step+.066,tread+.01,
      tint(0x79776f,.91+.127*rng()))
    b.box('base',d,x,level-.016,width-.113,.034,tread+.012,tint(0xa6a196,.92+.137*rng()))
    b.box('steel',at(start),x,level-.016,width-.135,.031,.044,warning?gold:metal)
    b.box('rubber',at(start+.053),x,level+.002,width-.135,.005,.05,0x464342)
    if(warning)b.box('paint',at(start-.009),x,level-.096,width-.145,.115,.009,gold)
  }
  b.box('base',at(length/2),x,f+rise/2-.107,width-.114,.214,landing,0xa7a39c)
  for(const k of [-1,1]){
    const edge=x+k*(width/2-.039),rail=edge-k*.105
    const tintBase=modern?0x6d7470:0xa1653e
    // The small utility rooms below the old stairs have brown glazed
    // brick dadoes and white square tiles climbing under the stringers.
    const top=(u:number)=>Math.max(f,Math.min(y,height(u)-.082))
    const band=(u:number)=>Math.min(top(u),f+.637)
    if(!modern){
      for(const [key,tone,lo,hi] of [[base,tintBase,()=>f,band],[tile,0xf6eee2,band,top]] as const)
        b.ribbon(key,tone,30,(t,j)=>{
          const u=length*t,h=(j?hi:lo)(u)
          return [b.coord(at(u),edge,h),(h-f)/1.8288,u/1.8288,.88+.23*j]
        })
    }else{
      b.pipe('steel',foot,tip,edge,f+.82,.029,metal)
      for(let i=0;i<=7;i++){
        b.pole('steel',at(length*i/7),edge,f+.41,.021,.82,metal)
      }
      // Two stub rails keep riders out from below the open backs.
      b.rod('steel',b.coord(tip,o.l,f+.821),b.coord(tip,o.r,f+.821),.031,metal)
    }
    for(const [a,z] of [[0,part],[part,part+landing],[part+landing,length]]){
      const pos=(u:number,h:number,e=edge)=>b.coord(at(u),e,height(u)+h)
      b.rod('steel',pos(a,-.057),pos(z,-.057),.117,modern?metal:dark,.088)
      b.rod('chrome',pos(a,.885,rail),pos(z,.885,rail),.029,0xe2ded4)
      const n=Math.ceil((z-a)/.128)
      for(let i=0;i<n;i++){
        const u=a+i*(z-a)/n
        const cap=modern?height(u)+.917:Math.max(height(u)+.918,Math.min(f+rise+1.041,y))
        b.box('steel',at(u),edge,(height(u)+cap)/2,.022,cap-height(u),.022,metal)
        if(i%6===0)b.rod('chrome',pos(u,.83),pos(u,.879,rail),.019,metal)
      }
      if(modern)b.rod('steel',pos(a,.918),pos(z,.918),.026,metal,.053)
    }
    b.pole('steel',foot,rail,f+.43,.03,.86,metal)
    if(modern)b.pole('column',tip,edge,(y+f)/2,.083,y-f,0x942c2c)
  }
  if(!modern){
    b.box('steel',tip,x,(f+y)/2,width,y-f,.091,0x9d998a)
    b.box('paint',tip+s*.053,x,f+1.101,.934,2.173,.043,0xb9b4a6)
    for(let j=0;j<10;j++)b.box('column',tip+s*.081,x,f+1.352+j*.043,.54,.019,.013,0x56534e)
    b.pole('steel',tip+s*.109,x+.331,f+.986,.023,.22,0xcdd2c9)
  }
}

export function access(ctx:BayContext,line:Line){
  if(ctx.deck.uptown){
    // Looking across the express pair, the first two flights rise one
    // after another to the north. The third faces back towards them.
    stair(ctx,line,-14.226,1);stair(ctx,line,-6.587,1);stair(ctx,line,-4.947,-1)
  }else{
    stair(ctx,line,-11.35,1);stair(ctx,line,-7.89,-1)
  }
  stair(ctx,line,38.305,1,true);stair(ctx,line,47.718,1,true)
  const {axis,code,depth,width}=lifts.find(q=>q.up===ctx.deck.uptown)!
  const hole=mapped(axis,box(axis,0,depth,-width/2,width/2),line.axis)
  const o:Opening={...hole,opening:'up',entry:false,ascent:ctx.north}
  ctx.openings.push(o)
  line.flights.push({ctx,o,from:0,to:rise,lift:code})
}

export function floor(state:Layout,b:Batch,q:Room){
  const {main}=state,holes=[]
  for(const {o,lift} of main.flights){
    const cut=lift?o:aperture(o),hole={...mapped(main.axis,cut,plaza),axis:plaza}
    if(hole.a<q.a||hole.z>q.z)continue
    holes.push(hole)
    const s=main.axis.c*o.ascent!
    state.blocks.push(lift?hole:{...endPad(hole,s),axis:plaza})
  }
  state.rooms.push(q)
  skin(state,b,corners(q),rise,holes,false,.854)
}
