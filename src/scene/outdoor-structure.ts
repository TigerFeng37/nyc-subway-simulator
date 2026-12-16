import type {BayContext} from './nyc-bay.ts'
import {westHouse} from '../nyc-west-end.ts'
import {brightonSites} from '../nyc-brighton-kings.ts'
import {plaza} from './outdoor-plaza-access.ts'
import {flushingEl} from './corona-plan.ts'
import {plazaBents} from './outdoor-plaza-structure.ts'
import {smithStructure} from './outdoor-smith.ts'
import {atlasStops} from '../nyc-atlas.ts'
import {type Batch,tint} from './geometry.ts'
import {finish,type Finish} from './outdoor-profile.ts'
import {across,center,directions,girder,knee,spans} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {openCenter} from './unlaid-elevated.ts'
import {localRun} from './jerome-local-plan.ts'
import {northBent} from './jerome-north-plan.ts'
import {elBent} from './pelham-el-plan.ts'
import {clearBent} from './dyre-plan.ts'
import {wprBent} from './wpr-plan.ts'
import {parkwayDeck} from './wpr-mezzanine.ts'
import {belowHouse} from './mcdonald-plan.ts'
import {libertyBent} from './liberty-plan.ts'

function deckEdge(ctx:BayContext,c:number){
  const {deck,b,f}=ctx,{a,z,left:l,right:r}=deck
  for(const k of directions){
    const lip=ctx.id==='D43'||ctx.id==='D42'?.228:.142
    const x=k>0?r-lip:l+lip
    girder(b,a,z,x,.214,.269,.827,c)
    for(let d=a+.37;d<z;d+=3.048){
      b.box('column',d,x,.283,.329,.975,.114,c)
      b.box('steel',d,x,f-.242,.398,.158,.418,tint(c,.92))
    }
  }
  const holes=ctx.openings.filter(h=>h.opening!=='up')
  for(let d=a+.63;d<z;d+=4.572){
    spans(d-.13,d+.13,l,r,holes,(a,z,l,r)=>{
      if(z-a>.18)across(b,d,l,r,f-.343,.187,.34,c)
    })
  }
}

function bank(ctx:BayContext,style:Finish){
  const {b,plan:{a,z,left:l,right:r}}=ctx
  const ground=style.ground
  const h=ground< -1?ground:-.934
  for(const k of directions){
    const x=k>0?r:l
    // The Brighton line sits on a solid earth fill at the high end of
    // the cut. A breast wall and projecting coping carry the parapet.
    b.sweep(exteriorSkin(b,'concrete'),a,z,[[x,-.406],[x+k*.37,-.406],[x+k*.37,-.898,.86],
      [x+k*.27,-.898,.86],[x+k*.516,h,.72]],0xb4a993,2.98,1.57)
    if(ground< -1)for(let d=a+.381;d<z;d+=6.096){
      b.box('cement',d,x+k*.411,center(h,-.72),.415,-.72-h,.423,0xa6977f)
      b.box('cement',d,x+k*.523,-.937,.379,.536,.626,0xb4aa97)
    }
  }
}

function bearing(b:Batch,d:number,x:number,h:number,c:number){
  b.box('cement',d,x,h+.161,.99,.343,.984,0x8c8276)
  b.box('steel',d,x,h+.35,.858,.085,.84,c)
  b.box('column',d,x,h+.541,.551,.341,.564,c)
}

function standardBent(ctx:BayContext,d:number,xs:number[],h:number,c:number,brace:boolean){
  const {b,plan:{left:l,right:r}}=ctx
  const t=-1.402
  const holes=ctx.openings.filter(h=>h.opening!=='up')
  spans(d-.23,d+.23,l,r,holes,(a,z,x,u)=>{
    if(z-a>.26)across(b,d,x,u,t,.539,.681,c)
  })
  for(const [i,x] of xs.entries()){
    const w=.437
    bearing(b,d,x,h,c)
    b.kit.structureLight?.fixtures.column(b.group,b.coord(d,x,h),.255)
    b.box('column',d,x,center(t,h),.128,t-h,.464,tint(c,.74))
    
    for(const k of directions){
      b.box('column',d+k*.227,x,center(t,h),w,t-h,.071,c)
      const u=x+k*Math.min(k===1?r-x:x-l,2.219)
      if(!holes.some(q=>d>q.a-.104&&d<q.z+.104&&q.l<Math.max(x,u)&&q.r>Math.min(x,u)))
        knee(b,d,x,u,t-.248,1.339,c)
    }
    for(const [y,depth,w] of [[t-.438,.652,.574],[t-.221,.282,.713],[h+.656,.13,.583],[h+3,.122,.52]])
      b.box('column',d,x,y,w,depth,w+.051,c)
    if(brace&&i>0){
      const u=xs[i-1]
      for(const k of directions){
        const a=b.coord(d+k*.081,x,k<0?h+1:t-1.15),z=b.coord(d+k*.081,u,k<0?t-1.15:h+1)
        b.rod('column',a,z,.083,c,.203)
      }
      b.box('steel',d,center(x,u),center(h,t),.611,.532,.198,c)
    }
  }
}

function steel(ctx:BayContext,style:Finish,c:number){
  const {b,plan:{left:l,right:r,rails,a,z},id}=ctx
  const h=style.ground,m=center(l,r)
  const width=Math.min(.344*(r-l),6.39)
  const xs=rails.length>3?[m-width,m,m+width]:[m-width,m+width]
  for(const rail of rails)for(const k of directions)girder(b,a,z,rail+k*.796,-.719,.371,.754,c)
  for(const k of directions)girder(b,a,z,k>0?r-.137:l+.137,-.672,.349,.887,c)
  const pitch=13.716,origin=center(a,z)
  const house=localRun(id)
  for(let i=Math.ceil((a+.51-origin)/pitch);origin+pitch*i<z-.541;i++){
    const d=origin+pitch*i
    if(house&&(d-origin)*ctx.north>house[0]-.81&&(d-origin)*ctx.north<house[1]+.81)continue
    if(northBent(id,(d-origin)*ctx.north))continue
    if(elBent(id,(d-origin)*ctx.north))continue
    if(clearBent(id,(d-origin)*ctx.north))continue
    if(wprBent(id,(d-origin)*ctx.north))continue
    if(id==='208'&&(d-origin)*ctx.north> -55&&(d-origin)*ctx.north<27)continue
    if(belowHouse(id,(d-origin)*ctx.north))continue
    if(libertyBent(id,(d-origin)*ctx.north))continue
    const west=westHouse(id)
    if(west){
      const v=(d-origin)*ctx.north
      const reach=west.id<'B20'?21:13
      if(v>west.start-reach&&v<west.end+13||west.annex&&v>west.annex.foot-34&&v<west.annex.foot+11)continue
    }
    if(id==='109'&&(d-origin)*ctx.north<74.7)continue
    if(id==='116'&&Math.abs(d-origin)<48)continue
    if(id==='D42'&&Math.abs(d-origin)>54)continue
    if(id==='213'&&Math.abs(d-origin)<43)continue
    if(id==='B16'&&((d-origin)*ctx.north< -39||(d-origin)*ctx.north>62))continue
    if(id==='M08'&&(d-origin)*ctx.north< -21&&(d-origin)*ctx.north> -59)continue
    if(id==='L22'&&Math.abs(d-ctx.deck.d)<43.8)continue
    if(id==='719'&&(d-ctx.deck.d)*ctx.north< -47)continue
    if(id==='710'){
      const u=(d-ctx.deck.d)*ctx.north
      if(u< -64||u> -19&&u<42)continue
    }
    if(id==='414'){
      const u=(d-origin)*ctx.north
      if(u> -84&&u< -50||u> -29&&u<4)continue
    }
    if(id==='412'||id==='413'){
      const u=(d-origin)*ctx.north
      if(id==='413'?u>2&&u<46:u> -25&&u<13||u>33&&u<54)continue
    }
    if(id==='D40'){
      const u=(d-origin)*ctx.north
      if(u>49&&u<97||u> -64&&u< -36)continue
    }
    standardBent(ctx,d,xs,h,c,h< -10||i%5===3)
  }
  if(id==='D40'){
    for(const u of [-61.943,-37.294,51.419,95.391]){
      const d=origin+ctx.north*u
      standardBent(ctx,d,[m-9.612,m+9.612],h,c,false)
    }
    for(const u of [-51.225,-43.417,60.352,71.101,82.543,91.416]){
      const d=origin+ctx.north*u
      across(b,d,l,r,-4.296,.376,.474,c)
      for(const s of directions){
        const x=m+s*9.612
        b.box('column',d,x,center(-4.296,h),.401,-4.296-h,.427,c)
        bearing(b,d,x,h,c)
        knee(b,d,x,x-s*1.745,-4.503,.861,c,true)
      }
    }
  }
  if(id==='116')manhattanValley(ctx,c)
}

// Manhattan Valley's three parallel parabolic trusses have fourteen
// panels per rib. The lower chord returns to two bearings on piers,
// leaving a clear street crossing beneath the middle of the station.
function manhattanValley(ctx:BayContext,c:number){
  const {b,plan:{left:l,right:r,a,z}}=ctx
  const m=center(l,r),origin=center(a,z)+ctx.north*19.798,count=14,half=25.68
  const v=(i:number)=>i*2/count-1,d=(i:number)=>origin+v(i)*half
  const y=(i:number)=>-1.11-12.57*v(i)**2
  for(let i=0;i<=count;i++){
    const here=d(i),h=y(i)
    const cross=i%2===0?l:m-7.77
    across(b,here,cross,l+r-cross,-1.371,.403,.469,c)
    for(const k of [-1,0,1]){
      const x=m+k*7.468
      const top=(n:number)=>b.coord(d(n),x,y(n)),bottom=(n:number)=>b.coord(d(n),x,y(n)-1.829)
      if(i<count){
        b.rod('column',top(i),top(i+1),.173,c,.438)
        b.rod('column',bottom(i),bottom(i+1),.159,c,.421)
        b.rod('column',bottom(i),top(i+1),.072,c,.128)
        b.rod('column',top(i),bottom(i+1),.072,c,.128)
      }
      if(i===0||i===count){
        b.box('cement',here,x,-16.42,2.178,2.33,2.83,0x8b8475)
        b.box('cement',here,x,-15.54,2.562,.346,3.166,0xaaa190)
        b.box('column',here,x,-15.21,.983,.662,1.042,c)
      }
      b.box('column',here,x,h-.924,.273,1.842,.19,c)
      b.box('steel',here,x,h,.531,.416,.443,c)
      if(h< -1.548){
        b.box('column',here,x,center(h,-1.272),.227,-1.272-h,.325,c)
        if(i<count/2-1||i>count/2+1){
          const neighbor=i+(i<count/2?1:-1)
          b.rod('column',top(i),b.coord(d(neighbor),x,-1.43),.058,c,.13)
        }
      }
    }
    if(i%2===0)across(b,here,m-7.48,m+7.48,h-1.67,.213,.263,c)
  }
}

function masonryBent(ctx:BayContext,h:number,d:number,culver:boolean,arch:boolean){
  const {b,plan:{left:l,right:r}}=ctx
  const c=culver?0x9a8c7a:0xa69d88
  const w=r-l
  for(const k of directions){
    const x=center(l,r)+k*(w/2-(arch?2.38:culver?3.04:1.899))
    const thick=arch?1.589:culver?1.79:.927
    b.kit.structureLight?.fixtures.column(b.group,b.coord(d,x,h),thick*.59)
    b.box('cement',d,x,center(h,-.91),thick,-.91-h,thick+.29,c)
    b.box('cement',d,x,h+.519,thick+.634,1.036,thick+.84,0x8f8778)
    b.box('cement',d,x,-1.832,thick+.266,.744,thick+.624,0xa9a28f)
    b.box('cement',d,x,-1.461,thick+.98,.241,thick+1.04,0xb2aa96)
    if(arch){
      b.box('cement',d,x,h+2.143,thick+.203,.592,thick+.429,0x8b7b65)
      b.box('paint',d,x,h+2.486,thick+.297,.112,thick+.548,0xd6b389)
    }
    if(culver){
      for(const s of directions)b.box('cement',d+s*1.08,x,center(h,-2.2),1.13,-2.2-h,.256,0x8a7f6c)
      if(h< -18){
        b.box('cement',d,center(l,r),h+6.037,w-5.259,.76,1.18,c)
        b.box('cement',d,center(l,r),h+13.74,w-5.259,1.156,1.634,c)
      }
    }
  }
  const holes=ctx.openings.filter(h=>h.opening!=='up')
  spans(d-.421,d+.421,l,r,holes,(a,z,x,u)=>{
    if(z-a>.66)b.box('cement',d,center(x,u),-1.257,u-x,1.17,1.59,c)
  })
}

function concrete(ctx:BayContext,style:Finish,arch:boolean){
  const {b,plan:{a,z,left:l,right:r,rails},id}=ctx
  const culver=id==='F22'||id==='F23',h=style.ground
  const n=Math.max(2,Math.round((z-a)/(culver?19.81:arch?13.414:11.887)))
  const pitch=(z-a-2)/n
  const holes=ctx.openings.filter(h=>h.opening!=='up')
  const concrete=exteriorSkin(b,'concrete')
  const soffit=id==='F23'?-.483:-1.138
  spans(a,z,l,r,holes,(a,z,l,r)=>{
    b.sweep(concrete,a,z,[[l,-.399],[l,soffit,.727],[r,soffit,.691],[r,-.399]],0x928876,3.048,2.126)
  })
  for(const rail of rails)for(const k of directions)girder(b,a,z,rail+k*.819,-1.239,.466,.424,0x746d60)
  for(const k of directions){
    const x=k>0?r:l
    b.sweep('cement',a,z,[[x-k*.243,.694],[x+k*.082,.694],[x+k*.082,-.268],[x+k*.371,-.268],
      [x+k*.371,-.419],[x+k*.095,-.419],[x+k*.095,-1.28],[x-k*.473,-1.28]],0xb4aa93,1.92)
  }
  if(id==='F22')return smithStructure(ctx,h)
  for(let i=0;i<=n;i++){
    const d=a+1+i*pitch
    if(clearBent(id,(d-ctx.deck.d)*ctx.north))continue
    if(id==='F23'&&(d-ctx.deck.d)*ctx.north<3)continue
    masonryBent(ctx,h,d,culver,arch)
    if(arch&&i<n){
      // Paired shallow concrete arches along Queens Boulevard.
      for(const k of directions){
        const x=(k>0?r:l)-k*2.38
        for(let j=0;j<16;j++){
          const p=(t:number)=>d+t*pitch/16
          const y=(t:number)=>-1.613-4.169*(1-Math.sqrt(Math.max(0,1-((t-8)/8)**2)))
          const v=center(p(j),p(j+1))
          const bottom=center(y(j),y(j+1))
          b.box('cement',v,x,center(bottom,-1.085),1.388,-1.085-bottom,pitch/16+.052,0xa39980)
          b.rod('cement',b.coord(p(j),x,y(j)),b.coord(p(j+1),x,y(j+1)),.197,0xbaa989,1.638)
        }
      }
    }
  }
}

export function substructure(ctx:BayContext){
  const {id,deck,plan}=ctx
  const style=finish(ctx)
  const c=atlasStops[id].division==='IRT'?0x40594e:0x4d5b52
  if(style.ground< -1)deckEdge(ctx,c)
  if(flushingEl(id))return
  if(id==='D43'||id==='702'||brightonSites[id]||id==='D41'||id==='D42'&&deck.level===0)return
  if(plaza(ctx.id))return plazaBents(ctx)
  if(deck.left!==plan.decks[0].left||style.openCut)return
  if(id==='211')return parkwayDeck(ctx)
  openCenter(ctx,c)
  const arch=['714','715','716'].includes(id)
  if(id==='501'||id==='502')steel(ctx,style,c)
  else if(style.ground> -6)bank(ctx,style)
  else if(style.viaduct||arch)concrete(ctx,style,arch)
  else if(id==='L22')steel({...ctx,plan:{...plan,a:deck.a,z:deck.z}},style,c)
  else steel(ctx,style,c)
}
