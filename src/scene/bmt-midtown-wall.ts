import type {BayContext} from './nyc-bay.ts'
import {HALF,tint} from './geometry.ts'
import {direction,porcelain} from './bmt-ceramic.ts'
import {badge,fifthTablet,glazedBrick,lexInsert,midtownFrieze,parkLife} from './bmt-midtown-tile.ts'

const tile=.1524,bay=10*tile,iron=0x47433c
const mod=(i:number,n:number)=>((i%n)+n)%n
type Placement=(ctx:BayContext,x:number,s:number,d:number)=>void

// The track walls on these islands use ten six-inch tiles between upright
// channels. Keep the wider Lexington Ave tablet in front of two posts.
function islands(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {id,b,f,y,north,deck}=ctx
  const lex=id==='R11',times=id==='R16'
  const base=porcelain(b),trim=lex?0xa04630:times?0x4b5a42:0x702b29
  const band=midtownFrieze(b,id),under=f+15*tile,top=under+.38
  const shade=(d:number)=>.9+.23*Math.cos(Math.PI*(d-deck.d)/4.572)**2
  b.sweep('cement',a,z,[[x,-.43,.32],[x,f-.15,.65],[x,f+.17,.82]],0x6d6057,1.65,1)
  b.sweep(base,a,z,[[x,f+tile,.82],[x,f+.75,.93],[x,f+1.805,1.21],[x,under,.85],[x,top,.72]],
    0xfffced,tile*12,.81,undefined,shade)
  b.sweep('cement',a,z,[[x,top,.75],[x,y,.68]],lex?0xbdb097:0x807260,1.9)
  const field=x+s*.011
  b.sweep(base,a,z,[[field,under-.067],[field,under]],trim,tile*12)
  if(lex)b.sweep(base,a,z,[[field,f+.16],[field,f+.213]],trim,tile*12)
  for(const h of [top+.08,top+.155]){
    const u=x+s*.078
    b.sweep('rubber',a,z,[[u,h-.052],[u+s*.048,h-.041],[u+s*.048,h+.041],[u,h+.052]],0x2b2926)
  }
  for(const h of [.34,.481,.634]){
    const u=x+s*.099
    b.sweep('rubber',a,z,[[u,h-.053],[u+s*.047,h-.04],[u+s*.047,h+.04],[u,h+.053]],0x38332f)
  }
  const center=deck.d
  for(let i=Math.floor((a-center)/bay);center+i*bay<z-.002;i++){
    const t=center+i*bay,d=t+bay/2
    const lo=Math.max(t,a),hi=Math.min(t+bay,z)
    const slot=north>0?i:-i-1
    const phase=mod(slot,12),name=lex&&(phase===5||phase===6)
    const tinting=tint(0xffffff,.844+.164*Math.cos(21.79*slot))
    const face=(key:string,along:number,h:number,w:number,high:number,off:number)=>
      b.face(key,along,x+s*off,h,w,high,s*HALF,tinting)
    face(band,(lo+hi)/2,(under+top)*.5,hi-lo+.006,top-under,.022)
    if(t>a+.074&&t<z-.074){
      const lower=f+.153
      const pos=x+s*.077,material=lex?0x84735d:times?0x41423b:0x9c8f78
      b.box('column',t,pos,(lower+under)/2,.151,under-lower,.117,material)
      b.box('paint',t,x+s*.144,(lower+under)/2,.023,under-lower,.138,material)
      for(const k of [-1,1]){
        const u=t+k*.091
        b.sweep(base,u-.026,u+.026,[[field,lower],[field,under-.046]],trim,12*tile)
      }
      if(!lex){
        b.box('column',t,pos,(under+y)/2,.144,y-under,.122,iron)
        b.rod('column',b.coord(t,x+s*.133,under+.035),b.coord(t,x+s*.975,y-.171),.047,iron,.107)
        b.box('column',t,x+s*.474,y-.116,.989,.226,.133,iron)
      }
      if(i%3===0)b.box('steel',t,x+s*.161,.484,.04,.509,.064,0x776d5d)
    }
    if(hi-lo<bay-.01)continue
    if(lex){
      if(!name)face(lexInsert(b),d,f+tile*12,3*tile,tile,.016)
      if(phase===5&&d+north*bay>a&&d+north*bay<z){
        const mid=d+north*bay*.5
        b.box('paint',mid,x+s*.082,under+.107,.178,.584,2.986,trim)
        face(badge(b,id,'LEXINGTON AVE.'),mid,under+.131,2.923,.499,.179)
      }else if(!name&&phase%3===1){
        const deep=phase===1||phase===10
        const r=deep?.502:.367
        face(badge(b,id,deep?'LEX':'L'),d,under+(deep?.108:.189),r,r,.032)
      }
    }else if(phase%3===1){
      b.box('paint',d,x+s*.031,under+.083,.04,.541,.583,trim)
      face(badge(b,id,times?'42':'57'),d,under+.121,.502,.485,.058)
    }
  }
}

function fifth(ctx:BayContext,x:number,s:number,a:number,z:number,door:Placement){
  const {b,id,f,y,deck,north}=ctx
  const under=f+tile*16,top=under+tile*2.5,surface=porcelain(b)
  const base=f+tile*4,rim=0xc58b44,band=midtownFrieze(b,id)
  const light=(d:number)=>.85+.36*Math.sin(Math.PI*(d-deck.d)/4.572)**2
  b.sweep(surface,a,z,[[x,f,.74],[x,base]],0x522f24,tile*12,1)
  b.sweep(surface,a,z,[[x,base,.85],[x,f+1.61,1.27],[x,under,.97],[x,top,.75]],
    0xfffff5,tile*12,.87,undefined,light)
  b.sweep(surface,a,z,[[x+s*.009,base],[x+s*.009,base+.052]],rim,tile*12)
  b.sweep('cement',a,z,[[x,top,.72],[x,y,.47]],0xbcb3a6,1.98)
  b.sweep('steel',a,z,[[x+s*.027,f],[x+s*.027,f+.057]],0x534740)
  for(let i=Math.floor((a-deck.d)/bay);deck.d+i*bay<z-.002;i++){
    const t=deck.d+i*bay,lo=Math.max(t,a),hi=Math.min(t+bay,z)
    b.face(band,(lo+hi)/2,x+s*.022,(under+top)*.5,hi-lo+.006,top-under,s*HALF)
  }
  for(let i=-21;i<=21;i++){
    const d=deck.d+north*(i+.5)*bay*3
    if(d-1.63<a||d+1.63>z)continue
    const u=(d-deck.d)*north
    const face=(key:string,h:number,w:number,high:number,depth=.035)=>
      b.face(key,d,x+s*depth,h,w,high,s*HALF)
    const phase=mod(i,4)
    const free=!ctx.openings.some(o=>o.l-.65<x&&o.r+.65>x&&d>o.a-2&&d<o.z+2)
    if(phase%2===0){
      for(const sign of [-1,1]){
        const v=d+sign*tile
        b.sweep(surface,v-.5*tile,v+.5*tile,[[x+s*.013,base],[x+s*.013,under]],rim,12*tile)
      }
      face(badge(b,id,'5'),(under+top)/2,3*tile,3*tile)
      if(free&&Math.abs(u)>21&&Math.abs(u)<73){
        face(direction(b,id,u>0?'TO 60TH STREET':'TO 59TH STREET',s*north*u>0),f+tile*12.5,tile*13,3*tile)
      }
    }else if(free){
      if(phase===1)face(fifthTablet(b),f+tile*12.5,tile*17,5*tile)
      else if(Math.abs(u)>51)face(parkLife(b,u<0),base+.581,2.67,1.086)
      else if(i===-5)door(ctx,x,s,d)
    }
  }
}

function fortyNine(ctx:BayContext,x:number,s:number,a:number,z:number,door:Placement){
  const {b,deck,f,y,north,labels}=ctx
  const surface=glazedBrick(b)
  const light=(d:number)=>1.02+.32*Math.sin(Math.PI*(d-deck.d)/3.048)**2
  const top=y-.532
  b.sweep(surface,a,z,[[x,f,.56],[x,f+.337,.94],[x,f+1.749,1.21],[x,top,.88]],
    0xfffbef,20*.0813,.69,undefined,light)
  b.sweep('cement',a,z,[[x,top,.73],[x,y,.63]],0xbcb2a2,1.65)
  b.sweep('steel',a,z,[[x+s*.014,top],[x+s*.014,top+.044]],0x4d4642)
  b.sweep('cement',a,z,[[x+s*.013,f],[x+s*.013,f+.069]],0x72675c)
  for(let i=-6;i<=6;i++){
    // Independent of the gate jambs. A pair of digital panels occupies a
    // reserved stretch at +32 metres (see nyc-sign-placement.ts).
    const u=i*15.24-2.91,d=deck.d+north*u
    if(d-1.13>a&&d+1.13<z){
      const cy=f+1.863
      b.box('steel',d,x+s*.033,cy,.066,.481,1.764,0x77736b)
      b.box('rubber',d,x+s*.073,cy,.046,.473,1.733,0x19191a)
      b.face(labels.name,d,x+s*.1,cy,1.691,.451,s*HALF)
    }
    const run=d+north*6.152
    if(run-2.3<a||run+2.3>z||Math.abs((run-deck.d)*north-32)<4.04)continue
    if(i===-4){
      door(ctx,x,s,run)
      continue
    }
    for(let j=-1;j<=1;j++){
      const at=run+north*1.432*j,cy=f+1.418
      const tone=tint(0xffffff,.81+.095*Math.sin(i*11.3+j))
      b.box('column',at,x+s*.029,cy,.055,1.486,1.352,0x222020)
      b.box('steel',at,x+s*.061,cy,.029,1.443,1.316,0x716a65)
      b.face('ad'+mod(i*3+j,4),at,x+s*.079,cy,1.283,1.407,s*HALF,tone)
      for(const sign of [-1,1])b.box('base',at,x+s*.081,cy+sign*.732,.042,.036,1.369,0x201f1e)
    }
  }
}

export function midtownWall(ctx:BayContext,x:number,s:number,a:number,z:number,door:Placement){
  if(ctx.id==='R13')fifth(ctx,x,s,a,z,door)
  else if(ctx.id==='R15')fortyNine(ctx,x,s,a,z,door)
  else islands(ctx,x,s,a,z)
}
