// 45 Road's painted cast-steel brackets and the 2012 beige panel system.
// The lift towers project past the windscreens instead of occupying a
// strip down the middle of each platform.
import {HALF,type Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Line,Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {tubes} from './willets-point-steel.ts'
import {across,girder,knee} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {wells} from './paid-wells.ts'
import {label,plate} from './union-signs.ts'
import {cream,steel,seven,step7,upper,over,lip,lift7,jade,black} from './court-square-plan.ts'

function idPanel(b:Batch){
  return plate(b,'court-square-cream-screen',1192,218,(p,w,h)=>{
    p.fillStyle='#131516';p.fillRect(0,0,w,h)
    p.fillStyle='#f8f6ee';p.fillRect(0,7,w,4)
    label(p,'Court Square',37,119,151,w-63)
  })
}

function screen(ctx:BayContext,x:number,s:number){
  const {deck,b,north,f}=ctx,wire=exteriorSkin(b,'wire'),name=idPanel(b)
  const front=x-s*.063,outer=x+s*.163
  const height=2.534,top=f+height
  function group(a:number,z:number,count:number){
    const pitch=(z-a)/count,side=(p:number)=>deck.d+north*p
    for(const y of [f+.062,f+.778,top]){
      b.box('column',side((a+z)/2),x,y,.115,.082,z-a+.028,jade)
    }
    for(let i=0;i<=count;i++){
      const start=side(a+pitch*i),d=start+north*pitch/2
      const isEnd=a+i*pitch>61.25
      b.box('column',start,x,f+height/2,.117,height,.089,jade)
      if(i%4===0){
        b.box('column',start,outer,f+1.029,.189,3.047,.118,jade)
        b.box('steel',start,outer+s*.096,f+1.063,.043,2.961,.193,jade)
        for(let j=0;j<4;j++)b.rivet(start,outer+s*.121,f+.216+j*.573,steel,s*HALF,.017)
      }
      if(i===count)continue
      const w=pitch-.074,window=i%9===4||i%9===5||i===2
      b.box('paint',d,x,f+.418,.059,.659,w,cream)
      if(window)b.sweep(wire,d-w/2,d+w/2,[[x,f+.799],[x,top-.019]],0x8e928a,1.092)
      else b.box('paint',d,x,f+1.636,.062,1.758,w,cream)
      if(isEnd){
        b.box('paint',d,x,f+1.614,.092,1.747,.034,jade)
        b.box('paint',d,x,f+1.629,.094,.046,w,jade)
        if(i%4===1&&i%14!==9){
          b.pole('column',start,x-s*.12,f+1.633,.052,3.26,jade)
          b.box('paint',start,x-s*.253,f+3.222,.443,.187,.278,jade)
          b.box('lamp',start,x-s*.349,f+3.108,.252,.067,.227,0xffedb7)
        }
      }
      if(i%14===8){
        b.box('column',d+north*pitch/2,front,f+2.176,.097,.631,pitch*2-.046,jade)
        b.face(name,d+north*pitch/2,front-s*.054,f+2.18,pitch*2-.122,.55,-s*HALF)
      }
      if(i%2===1&&isEnd){
        b.box('paint',start,x-s*.137,top-.142,.195,.254,.221,jade)
        b.box('lamp',start,x-s*.188,top-.191,.154,.088,.136,0xffedab)
      }
    }
  }
  group(-89,lift7-1.538,10)
  group(lift7+1.538,89,98)
}

function canopy(ctx:BayContext,x:number,k:number){
  const {deck,b,north,f}=ctx
  const d=(u:number)=>deck.d+north*u
  const edge=k>0?deck.left:deck.right
  const a=Math.min(d(-89),d(63.146)),z=Math.max(d(-89),d(63.146))
  const high=f+3.533,at=edge+k*1.434
  const outer=x+k*.271,inner=edge-k*.209
  b.sweep(exteriorSkin(b,'roof'),a,z,[[inner,high+.126],[outer,high-.231]],0x764633,2.046)
  b.sweep(exteriorSkin(b,'board'),a,z,[[inner,high-.029],[outer,high-.381]],0xe3dfcf,2.447)
  girder(b,a,z,inner,high-.136,.163,.399,jade)
  girder(b,a,z,outer,high-.458,.208,.354,jade)
  tubes(b,a,z,inner+k*.212,high-.474,2.787)
  b.pipe('steel',a,z,at-k*.211,high-.384,.036,steel)
  b.pipe('paint',a,z,at-k*.332,high-.418,.055,cream)
  for(let i=0;i<=33;i++){
    const u=62.669-i*4.572,p=d(u)
    const y=high-.39
    b.rod('column',b.coord(p,inner,high-.143),b.coord(p,outer,high-.491),.119,jade,.174)
    across(b,p,deck.left,deck.right,y-.078,.106,.11,jade)
    for(let j=0;j<6;j++){
      const a=p-north*j*.762,z=p-north*(j+1)*.762
      if(j===1&&i===33)break
      b.rod('column',b.coord(a,x,top(j)),b.coord(z,x,top(j+1)),.044,jade,.088)
      function top(n:number){return f+(n%2?2.587:3.036)}
    }
    if(u< -67)continue
    const h=y-f
    ctx.blocks.push({a:p-.173,z:p+.173,l:at-.144,r:at+.144})
    for(const s of [-1,1]){
      b.box('column',p+s*.132,at,f+h/2,.24,h,.037,jade)
      b.box('paint',p,at+s*.073,f+h/2,.046,h,.222,jade)
      knee(b,p,at,at+s*1.093,y-.057,.734,jade,true)
    }
    for(const q of [f+.118,y-.123])b.box('column',p,at,q,.331,.211,.36,jade)
    b.box('steel',p,at,f+.032,.354,.062,.418,black)
    if(i%3===1)for(const s of [-1,1])
      b.face(deck.panels.pole,p+s*.164,at,f+1.671,.359,.429,s>0?Math.PI:0)
  }
}

export function courtSeven(ctx:BayContext,line:Line){
  const {deck,b,north,f}=ctx,k=deck.uptown?1:-1,s=deck.inward
  const q=wells(ctx,line,upper,over,k>0?'Flushing':'Manhattan','7')
  q.stairs(step7,1,3.076,k*.417,'to-G22')
  const x=s>0?deck.right:deck.left
  screen(ctx,x,s)
  canopy(ctx,x,s)
  // A short vestibule projects out to the elevator face.
  const d=deck.d+lift7*north,head=line.axis.x+north*k*lip
  const width=Math.abs(head-x)+.082
  b.box('base',d,(x+head)/2,f-.123,width,.246,3.083,steel)
  b.box('column',d,(x+head)/2,f+2.846,width+.113,.173,3.081,jade)
  for(const end of [-1,1]){
    b.box('glass',d+end*1.495,(x+head)/2,f+1.432,width,2.825,.048,0x91afb0)
    b.box('column',d+end*1.509,x,f+1.43,.149,2.878,.148,jade)
    b.box('steel',d+end*1.512,(x+head)/2,f+.924,width,.067,.144,steel)
  }
}

export function topVestibules(state:Layout,b:Batch){
  const axis=seven.grid
  for(const k of [-1,1]){
    state.rooms.push(box(axis,lift7-1.497,lift7+1.497,k*7.606,k*(lip+.054)))
    run(state,b,axis,()=>{
      for(const d of [lift7-1.497,lift7+1.497])
        b.box('column',d,k*(lip+.362),1.407,.849,2.816,.158,jade)
    })
  }
}
