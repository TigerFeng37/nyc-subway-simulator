import {MeshStandardMaterial,TorusGeometry} from 'three'
import {HALF,PI,random,tint} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {canvasMap} from './materials.ts'
import {arch,bmtColumn,ceilingSpans,crossLights} from './bmt-structure.ts'

const pitch=1.524,iron=0x373734
const guard=new TorusGeometry(.411,.01,5,36)

// Flat cage fans sit between the transverse lamps. Omit a fan wherever
// a transfer stair interrupts the ceiling, even if the hub itself fits.
function fans(ctx:BayContext){
  const {b,deck,north,y,openings}=ctx
  const {left,right}=deck,c=(left+right)/2
  const l=ctx.id==='L03',level=y-(l?.722:.855)
  for(const bay of l?[-16,4,14]:[-4,3,7]){
    const d=deck.d+bay*north*pitch*3
    if(openings.some(q=>q.l<right&&q.r>left&&d>q.a-1&&d<q.z+1))continue
    const hub=0x474541
    b.pole('column',d,c,(level+y)/2,.064,y-level,iron)
    b.pole('steel',d,c,level,.104,.204,hub)
    b.pole('column',d,c,level-.105,.062,.036,iron)
    for(const h of [-.088,.093])b.place(guard,'column',d,c,level+h,1,1,1,iron,0,HALF)
    for(const k of [.442,.706])b.place(guard,'steel',d,c,level-.103,k,k,k,hub,0,HALF)
    const point=(th:number,r:number,h:number)=>b.coord(d+r*Math.cos(th),c+r*Math.sin(th),level+h)
    for(let k=0;k<16;k++){
      const a=k*PI/8
      b.rod('column',point(a,.076,-.106),point(a,.411,-.088),.005,iron,.009)
      if(k%2===0)b.rod('column',point(a,.41,-.088),point(a,.41,.093),.009,iron,.011)
      if(k%4===0)b.rod('paint',point(a,.087,0),point(a+.27,.371,0),.043,hub,.087)
    }
  }
}

// The dark vault is exposed above the rails on both levels. The chamber
// above the passenger aisle has a separate lining and a different datum.
// Match each five-foot arch to the corresponding wall posts in union-walls.
function trackVault({b,y,deck,plan}:BayContext){
  if(deck.opposite)return
  const {left,right,a,z}=plan
  const ordered=[...plan.decks].sort((a,b)=>a.left-b.left)
  const gaps:Array<[number,number]>=[]
  let x=left
  for(const island of ordered){
    gaps.push([x,island.left])
    x=island.right
  }
  gaps.push([x,right])
  const first=deck.d-Math.floor((deck.d-a)/pitch)*pitch
  for(let d=first;d<z-.18;d+=pitch){
    const end=Math.min(d+pitch,z)
    for(const [l,r] of gaps){
      const mid=(l+r)/2,width=r-l
      b.place(arch,'cement',(d+end)/2,mid,y-.034,width,.149,end-d,0x494642)
      b.box('column',d,mid,y-.129,width,.231,.055,iron)
      b.box('column',d,mid,y-.224,width,.048,.163,iron)
    }
  }
}

// The Broadway island has a low plaster soffit between the green girders.
// The L has exposed crossbars, darker infill and pendant cross lighting.
// Clip every surface at the same four edges as the floor and base ceiling.
function aisle(ctx:BayContext){
  const {deck,b,y,north,plan,openings}=ctx
  const {a,z,left,right}=deck
  const l=ctx.id==='L03',c=(left+right)/2
  const inset=plan.site.inset
  const top=y-(l?.318:.534)
  const start=left+inset,end=right-inset
  const cuts=[a,z,...openings.filter(q=>q.opening!=='down'&&q.r>start&&q.l<end)
    .flatMap(q=>[q.a,q.z]).filter(d=>d>a&&d<z)]
  cuts.sort((a,b)=>a-b)
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],z=cuts[i]
    if(z-a<.01)continue
    ceilingSpans(ctx,a,z,(left,right)=>{
      const x=Math.max(start,left),u=Math.min(end,right)
      if(u-x<.054)return
      const high=(a+z-2*deck.d)*north>25
      b.sweep('cement',a,z,[[x,y-.074,.51],[x,top,.72],[u,top,.96],[u,y-.074,.55]],
        l?(high?0x484745:0xb09a79):0xcbc3aa,1.716,1.03)
      if(l){
        for(const dx of [-1.21,0,1.21]){
          const v=c+dx
          if(v<x+.044||v>u-.044)continue
          b.sweep('column',a,z,[[v-.034,top],[v-.034,top-.068],[v+.034,top-.068],[v+.034,top]],
            high?0xd0bd95:0x9a865f)
        }
      }else{
        for(const v of [x+.093,u-.093]){
          if(v<x+.039||v>u-.039)continue
          b.sweep('base',a,z,[[v-.018,top],[v-.018,top-.032],[v,top-.042],[v+.016,top-.031],[v+.016,top]],
            0x504d42)
        }
      }
    })
  }
  const step=l?pitch:3*pitch
  const first=deck.d-Math.floor((deck.d-a)/step)*step
  for(let d=first;d<z;d+=step){
    ceilingSpans(ctx,d-.143,d+.143,(left,right)=>{
      const x=Math.max(left,start),u=Math.min(right,end)
      const w=u-x,mid=(u+x)/2
      if(w<.074)return
      const main=Math.round((d-deck.d)/pitch)%3===0
      const shade=l?0xa99870:0xa19884
      b.box('column',d,mid,top-.026,w,.061,main?.119:.063,shade)
      if(!l){
        b.box('base',d+.083,mid,top-.019,w,.037,.032,0x4f4b42)
        b.box('base',d-.083,mid,top-.034,w,.029,.085,0xbdb49e)
        for(const v of [x+.093,u-.093]){
          b.box('column',d+.094,v,top-.043,.146,.06,.189,0x625f54)
        }
      }else if(main){
        b.box('column',d,mid,top-.121,w,.154,.064,0x9e865d)
        b.box('column',d,mid,top-.207,w,.047,.208,0xbba574)
      }
    })
  }
  if(l)crossLights(ctx)
}

function columns(ctx:BayContext){
  const {b,f,deck,blocks,plan,y}=ctx
  const local=ctx.id==='L03'
  const paint=plan.site.post,mid=(deck.left+deck.right)/2
  // Reuse the actual obstruction rows. At stair necks some positions on
  // the 15 ft grid have been omitted, including one side of the escalator.
  for(const q of blocks){
    const x=(q.l+q.r)/2,d=(q.a+q.z)/2
    const s=x<mid?1:-1,edge=s>0?deck.left:deck.right
    if(Math.abs((x-edge)*s-plan.site.inset)>.004)continue
    const i=Math.round((d-deck.d)/(pitch*3))*ctx.north
    if(local){
      bmtColumn(ctx,d,x,s,0)
      // The web normally remains open. Cables rise just inside the flange
      // to occasional relay cases with a recessed face and hinge strip.
      if(i%5===0){
        b.box('column',d,x+s*.224,f+2.398,.101,.462,.253,iron)
        b.box('paint',d,x+s*.278,f+2.411,.021,.411,.211,0x595953)
        b.box('rubber',d,x+s*.293,f+2.411,.016,.288,.136,0x292a28)
        b.box('steel',d-.102,x+s*.289,f+2.409,.023,.274,.025,0x908a7a)
        b.pole('steel',d,x+s*.214,(f+2.61+y)/2,.023,y-f-2.61,0x5e5851)
      }
      for(const k of [-1,1]){
        b.box('column',d+k*.124,x,f+.115,.311,.23,.09,paint)
        b.box('column',d+k*.094,x,y-.46,.293,.23,.11,0xb87d32)
      }
    }else{
      // The Broadway supports have broad, almost flush painted faces.
      for(const k of [-1,1]){
        b.box('column',d+k*.119,x,(f+y-.52)/2,.282,y-f-.52,.071,paint)
        b.box('column',d+k*.16,x,(f+y-.55)/2,.011,y-f-.55,.016,tint(paint,.79))
      }
      b.box('column',d,x,y-.492,.408,.095,.455,0x28583f)
      b.box('column',d,x,f+.13,.367,.253,.365,paint)
      if(i===-18){
        const v=x+s*.192
        b.pole('paint',d,v,(f+y-.537)*.5,.034,y-f-.537,0xa53424)
        for(const h of [.29,.87,2.21,2.93])b.box('steel',d,v,f+h,.106,.022,.148,iron)
      }
    }
  }
}

function drainCovers({b,deck,f,north}:BayContext){
  const key='union-L03-deck-drain'
  b.ownSign(key)
  if(!b.kit.has(key)){
    const t=canvasMap(256,256,p=>{
      const rng=random(1560)
      p.translate(128,128)
      for(const [i,color] of ['#312d27','#888378','#514f4a','#7c7466'].entries()){
        p.fillStyle=color;p.beginPath();p.arc(0,0,127-4*i,0,2*PI);p.fill()
      }
      p.rotate(.64)
      for(let j=-11;j<=11;j++)for(let k=-11;k<=11;k++){
        if(Math.hypot(j,k)>10.95)continue
        const q=(k+j)%2===0,x=j*10,y=k*10
        p.fillStyle=rng()>.45?'#58554d':'#665f57'
        p.fillRect(x-3,y-3,q?7:3,q?3:7)
        p.fillStyle='#aca294';p.fillRect(x-3,y-4,q?7:3,1)
      }
      for(const x of [-92,92]){
        p.fillStyle='#272622';p.fillRect(x-5,-18,10,36)
      }
    })
    b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(t),bumpMap:t,bumpScale:.003,roughness:.58,
      metalness:.47,alphaTest:.48}))
  }
  for(const off of [22.9,-71.8])for(const s of [-1,1]){
    b.face(key,deck.d+north*off,(deck.left+deck.right)/2+s*1.153,f+.008,.496,.496,0,0xffffff,-HALF)
  }
}

export function unionBmtDetails(ctx:BayContext){
  trackVault(ctx)
  aisle(ctx)
  columns(ctx)
  fans(ctx)
  if(ctx.id==='L03')drainCovers(ctx)
}
