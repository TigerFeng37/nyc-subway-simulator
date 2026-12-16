// The disused Myrtle Avenue El crosses the Broadway El on its own bearing.
// Work in metres along the old island towards Central Avenue. The lower
// alignment reverses at M11 when the M uses the Broadway tracks.
import {MeshStandardMaterial,RepeatWrapping} from 'three'
import {type Batch,random} from './geometry.ts'
import {myrtleCrossing,myrtleSpan} from '../nyc-old-el.ts'
import {streetHeight} from '../nyc-land.ts'
import type {BayContext} from './nyc-bay.ts'
import {across,center,directions,girder,knee} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {canvasMap} from './materials.ts'
import {spray} from './disused-finish.ts'

const {west,east,rim,sine,cosine}=myrtleSpan
const post=0x415949,metal=0x657f6a,flange=0x74533a,steel=0x48534b
const h=6.31,pitch=3.048
function underside(ctx:BayContext){
  const {x,d}=myrtleCrossing(ctx.b.course,ctx.plan),u=center(ctx.deck.left,ctx.deck.right)
  const middle=d-(u-x)*cosine/sine
  return {middle,u}
}

export function myrtleCanopy(ctx:BayContext,run:{a:number;z:number}){
  const {middle}=underside(ctx)
  const gap=rim/sine+.31
  return [{a:run.a,z:middle-gap},{a:middle+gap,z:run.z}]
}

// Painted plate girders. Wide sheets of green paint have survived above
// the lower platforms, with exposed oxide at the stiffeners and flanges.
function fascia(b:Batch){
  const key='myrtle-plate'
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=canvasMap(2048,256,(p,w,h)=>{
    const rng=random(19208)
    p.fillStyle='#91b39f';p.fillRect(0,0,w,h)
    for(let i=0;i<17;i++){
      const x=i*128
      p.fillStyle=rng()>.62?'#b47b34a4':'#dad9b323';p.fillRect(x,0,128,h)
      for(let n=0;n<57;n++){
        p.fillStyle=n%3?'#58270012':'#6943241d'
        p.fillRect(x+17*rng()-8,0,rng()*6,8+rng()*h)
      }
      for(let y=6;y<h;y+=11)for(const k of directions){
        p.fillStyle='#564d39';p.fillRect(x+k*5-1,y,3,3)
        p.fillStyle='#b0ab85';p.fillRect(x+k*5-1,y,3,1)
      }
    }
    p.save();p.translate(844,-101);p.scale(1.19,.686)
    spray(p,2491,.92)
    p.restore()
    for(let i=0;i<17300;i++){
      p.fillStyle=rng()<.45?'#563b2367':'#f5e5c828'
      p.fillRect(w*rng(),h*rng(),.2+rng()*3,1+rng()*4)
    }
    for(let i=0;i<431;i++){
      const x=w*rng(),y=rng()**5*96
      p.fillStyle='#6c421841';p.fillRect(x,h-y-6,1+rng()*11,y+7)
    }
  })
  map.wrapS=RepeatWrapping
  b.kit.keep(map)
  return b.kit.set(key,new MeshStandardMaterial({map,bumpMap:map,bumpScale:.019,metalness:.31,roughness:.719}))
}

// Continue the two painted traffic lanes under the approaches. The
// regular street renderer draws the intersection and the Broadway curb.
function avenue(b:Batch,street:number){
  if(!b.kit.has('asphalt'))return
  const grade=street-.032
  for(const sign of directions){
    const end=sign>0?east:west
    const d=center(20*sign,end),span=Math.abs(end)-20
    b.box('asphalt',d,0,grade-.129,10.407,.258,span,0xbcbcb6)
    for(const side of directions){
      const far=side*5.206,curb=center(27*sign,end),length=span-7
      b.box('paint',d,side*.109,grade+.014,.099,.014,span,0xe3b452)
      b.box('paint',curb,side*3.85,grade+.014,.102,.014,length,0xc7c4ba)
      b.box('cement',curb,far+side*1.104,grade-.045,2.209,.341,length,0xaaa7a1)
      b.box('cement',curb,far,grade+.064,.199,.179,length,0xb8afa4)
      for(let j=28;j<Math.abs(end);j+=3.05)
        b.box('paint',sign*j,far+side*1.13,grade+.13,1.997,.012,.033,0x807c76)
    }
    for(let j=-3;j<=3;j++)
      b.box('paint',sign*23.3,j*1.42,grade+.029,.457,.016,2.942,0xd9d4c8)
  }
}

function spans(b:Batch,street:number){
  avenue(b,street)
  const face=fascia(b)
  for(const k of directions){
    const x=k*rim
    for(const v of [2.273,3.327,4.852])girder(b,west,east,k*v,h-.694,.36,.759,steel)
    // The elevated guideway remains open to the sky between the girders.
    for(const j of [-1,1])b.box('column',center(west,east),x,h+.026+j*.872,
      .49,.093,east-west,j>0?metal:flange)
    b.ribbon(face,0xffffff,Math.ceil((east-west)/1.524),(t,j)=>{
      const d=west+t*(east-west)
      return [b.coord(d,x,h-.824+1.75*j),.5+k*((d/(8*pitch))-.094),j]
    })
    for(let i=-21;i<=25;i++){
      const d=i*pitch
      b.box('column',d,x+k*.056,h,.107,1.721,.073,metal)
      b.box('column',d,x+k*.098,h,.031,1.699,.178,i%5?0x73816b:flange)
      if(Math.abs(i)<=9)for(const y of [-.692,-.561,.61,.747])
        b.rivet(d,x+k*.112,h+y,0x655a3c,0,.025)
      if(i%4===1){
        b.box('column',d,x+k*.19,h-.652,.455,.081,.912,flange)
        for(const j of directions)b.box('column',d+j*.434,x+k*.112,h-.214,.152,.86,.064,metal)
      }
    }
  }
  for(let i=-21;i<=25;i++){
    const d=i*pitch
    across(b,d,-rim,rim,h-.926,.319,.486,i%4?steel:flange)
    for(const k of directions){
      if(i<25)b.rod('column',b.coord(d,k*2.35,h-.932),b.coord(d+pitch,k*5.97,h-.932),.057,post,.093)
      if(Math.abs(i)>=8&&i%5===0){
        const x=k*4.573
        const cap=h-1.09
        b.box('column',d,x,center(street,cap),.515,cap-street,.514,steel)
        b.box('column',d,x,h-1.284,.832,.5,.796,metal)
        knee(b,d,x,x-k*2.91,h-1.083,2.83,metal)
        b.box('cement',d,x,street-.141,.924,1.183,.935,0x786f61)
      }
    }
  }
}

// The surviving covered part is largely enclosed by a maintenance room.
// The island extends a little way past the two open gabled ends.
function island(b:Batch){
  const deck=h+.91,lo=-48.768,hi=51.816
  const tin=exteriorSkin(b,'tin'),roof=exteriorSkin(b,'roof')
  b.box('cement',center(lo,hi),0,deck-.531,4.523,1.061,hi-lo,0x867e71)
  for(const k of directions){
    girder(b,lo,hi,k*2.255,deck-.203,.164,.49,flange)
    b.box('column',center(lo,hi),k*2.252,deck+.025,.174,.083,hi-lo,0x896d4c)
    b.box('column',center(lo,hi),k*1.44,deck-.174,.238,1.032,hi-lo,steel)
    for(const d of [lo+.18,hi-.18]){
      b.pole('column',d,k*2.089,deck+.631,.053,1.254,steel)
      b.box('column',d,k*1.041,deck+1.193,2.104,.089,.078,flange)
    }
    // A shallow pitched roof with exposed trusses and purlins.
    b.sweep(roof,-36.576,39.624,[[0,deck+3.853],[k*2.583,deck+3.427],
      [k*2.583,deck+3.329],[0,deck+3.744]],0x615b50,1.58)
    b.sweep(tin,-29.972,30.48,[[k*1.593,deck],[k*1.593,deck+3.494]],0xceb997,1.53)
    for(let i=-6;i<=6;i++){
      const d=i*6.096
      b.box('column',d,k*1.551,deck+1.734,.171,3.493,.145,metal)
      b.rod('column',b.coord(d,k*1.553,deck+2.282),b.coord(d,k*2.505,deck+3.324),.051,steel,.096)
      b.rod('column',b.coord(d,0,deck+3.668),b.coord(d,k*2.614,deck+3.251),.087,metal,.092)
      if(Math.abs(i)>4){
        b.rod('column',b.coord(d,k*1.555,deck+2.132),b.coord(d,0,deck+3.627),.067,post,.106)
        continue
      }
      const x=k*1.61
      b.box('column',d+.79,x,deck+2.683,.078,.529,1.137,steel)
      for(let j=-2;j<=2;j++)
        b.box('grime',d+.79,x+k*.062,deck+2.683+j*.084,.062,.037,.98,0x2f312e)
    }
    for(const y of [.19,3.285])girder(b,-30.48,30.48,k*1.614,deck+y,.096,.111,0x887256)
  }
  for(const d of [-29.972,30.48]){
    const k=Math.sign(d)
    b.box(tin,d,0,deck+1.738,3.202,3.49,.107,0xbfae91)
    b.box('column',d+k*.083,0,deck+1.138,1.374,2.271,.127,0x485048)
    b.box('grime',d+k*.167,0,deck+1.109,1.156,2.177,.071,0x5a6759)
  }
}

export function myrtleUpper(ctx:BayContext){
  const {b,plan}=ctx
  const {x,d,frame}=myrtleCrossing(b.course,plan)
  b.onRail(frame,()=>{
    spans(b,streetHeight(b.course,d))
    island(b)
  })
  // Intermediate bents stand on the islands at the former transfer.
  // Keep foot traffic, the open stairwells, and both platform faces clear.
  for(const deck of plan.decks){
    const u=center(deck.left,deck.right),middle=d-(u-x)*cosine/sine
    for(const side of directions){
      const here=middle+side*4.72
      const occupied=ctx.openings.some(o=>o.l<u+.43&&o.r>u-.43&&o.a<here+.63&&o.z>here-.63)
      if(occupied)continue
      const high=h-1.158
      b.box('column',here,u,center(ctx.f,high),.273,high-ctx.f,.312,post)
      b.box('column',here,u,ctx.f+.23,.471,.473,.516,steel)
      b.box('column',here,u,high-.077,.62,.194,.702,metal)
      ctx.blocks.push({a:here-.252,z:here+.252,l:u-.236,r:u+.236})
    }
    b.box('column',middle,u,h-1.307,.332,.326,12.207,post)
    for(const s of directions){
      b.box('column',middle,u+s*1.562,h-1.319,.211,.182,7.432,steel)
      for(const off of [-2.21,2.21]){
        const v=middle+off
        b.box('lamp',v,u+s*1.562,h-1.427,.126,.065,1.834,0xf6ebcc)
      }
    }
  }
}
