import type {BayContext} from './nyc-bay.ts'
import type {Line} from './hub-plan.ts'
import {HALF,PI,type Batch} from './geometry.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {tubes} from './willets-point-steel.ts'
import {wells} from './paid-wells.ts'
import {plate} from './union-signs.ts'
import {manhattan,flushing} from './corona-plan.ts'
import {queensGlass} from './sunnyside-glass.ts'
import {type Sunnyside,hall,roof,offset,stairWidth,xStair,teal,green,warm,stone,grey,base,ochre} from './sunnyside-plan.ts'

// The bell luminaires turn back over the platform from the top rail.
function crook(b:Batch,d:number,x:number,y:number,k:number){
  const color=0x525852,head=x-k*.718
  b.pole('column',d,x,y+2.394,.041,2.471,color)
  for(const h of [1.223,1.348,3.316])b.pole('steel',d,x,y+h,.087,.079,grey)
  const point=(t:number)=>b.coord(d,x-k*.359*(1-Math.cos(t)),y+3.624+.359*Math.sin(t))
  for(let i=0;i<14;i++)b.rod('paint',point(PI*i/14),point(PI*(i+1)/14),.037,color)
  b.pole('column',d,head,y+3.486,.039,.316,color)
  for(const [h,r,a] of [[3.323,.119,.127],[3.214,.149,.109],[3.126,.216,.113],[3.052,.284,.055]])
    b.pole('steel',d,head,y+h,r,a,color)
  for(let j=0;j<5;j++)b.pole('lamp',d,head,y+3.013-j*.035,
    .186*Math.cos(j*PI/10),.046,0xffdd91)
}

function ends(ctx:BayContext,site:Sunnyside,x:number){
  const {b,f,deck,north}=ctx,k=deck.inward
  for(const s of [-1,1]){
    const from=deck.d+north*(s>0?site.east:site.west),to=deck.d+north*s*site.half
    const a=Math.min(from,to),z=Math.max(from,to),w=z-a
    b.box('cement',(a+z)/2,x,f+.552,.292,1.224,w,stone)
    for(const y of [1.134,1.207])b.box('cement',(a+z)/2,x,f+y,.373,.063,w,warm)
    const count=Math.max(1,Math.round(w/7.987))
    for(let i=0;i<=count;i++){
      const d=a+.151+(w-.302)*i/count
      b.box('cement',d,x,f+.617,.424,1.234,.311,warm)
      b.box('cement',d,x,f+1.216,.481,.112,.426,warm)
      if(i>0&&i<count||i===0&&from===a||i===count&&from===z)crook(b,d,x,f,k)
      if(i===count)continue
      const v=d+(w-.302)/count/2,span=(w-.302)/count-.529
      const outside=x+k*.159
      b.box('cement',v,outside,f+.633,.05,.665,span,0x988e7b)
      b.box('cement',v,outside+k*.027,f+.632,.041,.587,span-.079,stone)
      if(i===Math.floor(count/2)){
        b.box('paint',v,x-k*.158,f+.87,.086,.442,2.579,0x17191a)
        b.face(deck.panels.name,v,x-k*.206,f+.87,2.516,.402,-k*HALF)
      }
    }
  }
}

function beam(b:Batch,d:number,x:number,k:number,h:number,w:number){
  const metal=0x213f39
  // Cantilevered roof with a curved rolled knee inside the full-height pier.
  for(const s of [-1,1])b.box('column',d+s*.072,x,h-1.424,.169,2.83,.038,metal)
  b.box('column',d,x,h-.071,w*2,.146,.154,metal)
  const at=(t:number,a:number)=>b.coord(d,x-k*(.041+.696*(1-Math.cos(t))),h-.829+.666*Math.sin(t)+a)
  for(let i=0;i<8;i++){
    const a=HALF*i/8,z=HALF*(i+1)/8
    b.rod('column',at(a,0),at(z,0),.049,green,.137)
    b.rod('paint',at(a,.068),at(z,.068),.031,teal,.116)
  }
}

function oldFascia({b,deck,f}:BayContext){
  const k=deck.inward,x=k>0?deck.left:deck.right
  const key=plate(b,'sunnyside-fascia',464,136,(p,w,h)=>{
    p.fillStyle='#b8aea0';p.fillRect(0,0,w,h)
    p.fillStyle='#9a3e36'
    for(let i=-1;i<=5;i++){
      const x=i*103
      p.beginPath();p.moveTo(x,0);p.lineTo(x+42,0);p.lineTo(x-62,h);p.lineTo(x-104,h);p.fill()
    }
  })
  for(let d=deck.a+.37;d<deck.z-3.048;d+=3.048){
    for(const s of [1,2]){
      const at=d+(s-.5)*1.524
      b.box('paint',at,x+k*.066,f-.769,.038,.406,1.039,0x564e46)
      b.face(key,at,x+k*.039,f-.761,.986,.309,-k*HALF)
    }
    b.box('steel',d+1.524,x+k*.069,f-.741,.15,.838,.081,0x746e5e)
  }
}

export function sunnysidePlatform(ctx:BayContext,line:Line,site:Sunnyside){
  const {b,f,deck,north}=ctx,k=deck.inward,center=(deck.left+deck.right)/2
  const x=k>0?deck.right-.036:deck.left+.036
  const start=deck.d+north*site.west,finish=deck.d+north*site.east
  const a=Math.min(start,finish),z=Math.max(start,finish),length=z-a
  deck.rearScreen={a,z,face:x-k*.272,end:x-k*.199}
  const middle=(a+z)/2,depth=deck.right-deck.left
  const edge=x-k*(depth+.071)
  const side=(deck.slot===0?-1:1)*xStair-north*(center-line.axis.x)
  for(const h of site.houses){
    const destination=deck.slot===0?manhattan:flushing
    const bank=wells({...ctx,y:f+2.898},line,hall.h,roof,destination,'7',undefined,'Exit '+h.title+' & Queens Blvd')
    for(const s of [-1,1])bank.stairs(h.mid+s*offset,s,stairWidth,side)
  }
  ends(ctx,site,x)
  if(site.id!=='714')oldFascia(ctx)
  // Concrete and glass-block screen with true lights at each colored panel.
  const glass=exteriorSkin(b,'glass-block'),y=f+3.142
  const profile:[number,number][]=[[x-k*.272,f],[x-k*.272,f+.873],[x-k*.142,f+1.081],[x-k*.142,f+1.137]]
  b.sweep('cement',a,z,profile,warm,1.524)
  b.box('cement',middle,x,f+.517,.403,1.05,length,warm)
  b.box('cement',middle,x,y-.265,.307,.633,length,warm)
  b.box('cement',middle,x+k*.14,y-.071,.332,.294,length,stone)
  b.box('paint',middle,x-k*.269,f+.117,.046,.219,length,grey)
  const n=Math.round(length/3.868),pitch=length/n
  const letters=site.letters[deck.slot!]
  const indices=Array.from(letters,(_,j)=>Math.round(.144*n+(j*.231)*n))
  for(let i=0;i<n;i++){
    const d=start+north*(i+.5)*pitch,post=d-north*pitch/2
    const p=d-pitch/2,q=d+pitch/2,opening=2.793
    const index=indices.indexOf(i)
    b.box('cement',post,x,f+1.823,.441,1.546,pitch-opening,warm)
    b.box('cement',post,x+k*.151,f+1.497,.314,3.121,.41,stone)
    b.box('cement',post,x+k*.356,y-.169,.183,.321,.443,warm)
    b.box('paint',post,x+k*.462,y-.173,.059,.167,.169,ochre)
    if(i===n-1)b.box('cement',finish,x,f+1.823,.493,1.591,pitch-opening,warm)
    if(index<0)b.sweep(glass,d-opening/2,d+opening/2,[[x,f+1.123],[x,f+2.582]],0xc7ded2,1.385)
    else b.face(queensGlass(b,letters[index]),d,x,f+1.827,opening,1.398,-k*HALF)
    for(const s of [-1,1])b.box('column',d+s*opening/2,x,f+1.835,.237,1.567,.106,green)
    for(const h of [1.112,2.566])b.box('column',d,x,f+h,.231,.096,opening+.136,teal)
    for(const s of [-1,1]){
      const m=post+s*.178
      b.box('paint',m,x-k*.252,f+1.54,.099,2.873,.057,teal)
    }
    if(i%6===0&&index<0){
      b.box('paint',d,x-k*.134,f+2.335,.104,.396,2.709,0x212222)
      b.face(deck.panels.name,d,x-k*.193,f+2.342,2.667,.352,-k*HALF)
    }
    beam(b,post,x-k*.314,k,y-.114,.318)
    b.box('column',post,center,y-.136,depth+.313,.169,.163,teal)
    for(let j=1;j<7;j++)b.box('paint',p+(q-p)*j/7,center,y-.069,depth+.121,.081,.073,base)
  }
  b.sweep(exteriorSkin(b,'roof'),a,z,[[x+k*.238,y+.189],[edge,y+.124]],0x837c71,1.378)
  b.sweep(exteriorSkin(b,'board'),a,z,[[x+k*.038,y+.008],[edge,y-.046]],0xc3bdad,1.378)
  b.box('column',middle,edge,y-.131,.148,.489,length,green)
  b.box('steel',middle,edge-k*.083,y+.086,.054,.056,length,grey)
  tubes(b,a,z,edge+k*.134,y-.433,2.438,0xffeebc)
  for(let i=0;i<3;i++)b.pipe('steel',a,z,edge+k*(.331+.089*i),y-.309,.041,base)
}
