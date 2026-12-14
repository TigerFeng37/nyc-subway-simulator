import {type Batch,HALF,random,tint} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {arch,ceilingSpans} from './bmt-structure.ts'
import {postNotices} from './nyc-sign-placement.ts'
import {plate} from './union-signs.ts'

const bay=4.572,iron=0x403f3c,plateSteel=0x818482
const mid=(a:number,z:number)=>(a+z)*.5

function floorMark(b:Batch){
  return plate(b,'canarsie-bedford-footmark',128,128,(p,w,h)=>{
    const rng=random(1407)
    p.fillStyle='#938772';p.fillRect(0,0,w,h)
    p.fillStyle='#d9af3d';p.fillRect(2,2,w-4,h-4)
    p.strokeStyle='#b68626';p.lineWidth=3;p.strokeRect(8,8,w-16,h-16)
    for(let j=0;j<6;j++)for(let i=0;i<6;i++){
      const x=i*18+19,y=j*18+19
      p.fillStyle='#b59132';p.beginPath();p.arc(x,y,5,0,Math.PI*2);p.fill()
      p.fillStyle='#f3cb6c';p.beginPath();p.arc(x-.5,y-.9,4,0,Math.PI*2);p.fill()
    }
    for(let i=0;i<1720;i++){
      p.fillStyle=i%2?'#382e1d51':'#dbc59b81'
      p.fillRect(rng()*w,rng()*h,rng()*5,rng()*3)
    }
  })
}

// Eighth Avenue's square red jackets, Bedford's paired green posts and
// Lorimer's open steel sections have different caps, bases and web faces.
export function canarsieColumn(ctx:BayContext,d:number,x:number,s:number){
  const {b,id,deck,f,y,plan,blocks,north}=ctx
  const eight=id==='L01',bedford=id==='L08',lorimer=id==='L10'
  const paint=plan.site.post,top=y-.339,h=top-f,center=f+h*.5
  const light=tint(paint,1.31),dark=tint(paint,.75)
  const index=Math.round((d-deck.d)*north/bay)
  const signed=index%2===0
  if(!lorimer){
    b.box('column',d,x,center,.334,h,.32,paint)
    if(bedford)for(const k of [-1,1]){
      b.box('paint',d+k*.152,x,center,.014,h,.026,dark)
      b.box('column',d,x+k*.163,center,.025,h,.032,dark)
    }
  }else{
    b.box('column',d,x,center,.314,h,.035,dark)
    for(const k of [-1,1]){
      b.box('column',d,x+k*.15,center,.035,h,.32,paint)
      b.box('column',d+k*.03,x,center,.266,h,.029,paint)
      for(let y=.41;y<h-.15;y+=.242){
        if(signed&&Math.abs(y-1.65)<.2)continue
        b.box('paint',d+k*.047,x+s*.099,f+y,.031,.031,.016,light)
      }
    }
  }
  if(eight){
    b.box('column',d,x,f+.089,.359,.178,.343,dark)
    b.box('paint',d,x,f+.193,.357,.038,.342,paint)
  }else{
    b.box('column',d,x,f+.138,.37,.276,.36,paint)
    b.box('steel',d,x,f+.029,.39,.058,.384,dark)
    b.box('paint',d,x,top-.115,.368,.205,.366,paint)
    for(const k of [-1,1])for(const t of [-1,1]){
      b.box('paint',d+k*.188,x+t*.103,top-.12,.036,.036,.026,light)
      b.box('paint',d+k*.107,x+t*.189,top-.12,.026,.036,.033,light)
    }
    if(bedford&&index%2===0){
      const u=x+s*.688
      if(!ctx.openings.some(q=>d>q.a-.35&&d<q.z+.35&&u>q.l-.26&&u<q.r+.26))
        b.face(floorMark(b),d,u,f+.009,.262,.272,0,0xfff4da,-HALF)
    }
  }
  b.box('paint',d,x,top-.018,.397,.043,.392,light)
  b.face('shadow',d,x,f+.017,1.316,1.312,0,0xffffff,-HALF)
  if(signed)postNotices(b,deck,d,x,f,index/2,.326)
  blocks.push({a:d-.201,z:d+.201,l:x-.21,r:x+.21})
  return true
}

function ceiling(ctx:BayContext){
  const {deck,b,y,id}=ctx
  const {a,z,inward,left,right}=deck
  const first=id==='L06',lorimer=id==='L10',bedford=id==='L08'
  const paint=first?0xc7bda7:lorimer?0xb7ab96:bedford?0xa69676:0xc6c3b6
  const ceiling=first?0xd3cfbb:lorimer?0xc3b69f:bedford?0xb3a68e:0xcdc8bb
  const pitch=1.524,wall=inward>0?right:left
  for(let i=0,d=a+.65;d<z-.048;i++,d+=pitch){
    const end=Math.min(z,d+pitch),u=mid(d,end)
    const vent=(first||lorimer)&&i%17>=12
    const limit=wall-inward*(first?1.33:1.18)
    ceilingSpans(ctx,d,end,(l,r)=>{
      let lo=l,hi=r
      if(vent&&(inward>0?hi===wall:lo===wall)){
        const x=mid(limit,wall)
        b.box('base',u,x,y-.055,Math.abs(wall-limit),.068,end-d,0x201f1e)
        for(let j=-2;j<=2;j++)b.box('column',u,x+j*.207,y-.112,.045,.102,end-d,0x312f2b)
        if(inward>0)hi=limit
        else lo=limit
      }
      if(lo>hi-.069)return
      const shade=tint(ceiling,1+.053*Math.sin(i*12.18))
      if(first||lorimer)b.place(arch,'cement',u,mid(lo,hi),y-.041,hi-lo,.164,end-d,shade)
      else b.box('cement',u,mid(lo,hi),y-.043,hi-lo,.071,end-d,shade)
    })
    ceilingSpans(ctx,d-.18,d+.18,(l,r)=>{
      const x=mid(l,r),w=r-l
      if(i%3){
        const trim=bedford?.083:.18
        b.box('column',d,x,y-.129,w,.228,.066,paint)
        b.box('column',d,x,y-.231,w,.036,trim,paint)
      }else b.box('column',d,x,y-.276,w,.037,.279,paint)
      if(first||lorimer){
        // The end of each white joist splays into the wall above the
        // mosaic. No haunches are placed across the opening of a stair.
        if(l!==wall&&r!==wall)return
        b.box('cement',d,wall-inward*.296,y-.35,.633,.207,.132,paint,0,0,inward*.351)
      }
    })
  }
  if(!deck.island){
    // Longitudinal rib separates the jack arches from the dark service run.
    const x=wall-inward*(first?1.33:1.18)
    for(let d=a;d<z;d+=pitch){
      const end=Math.min(z,d+pitch)
      if(ctx.openings.some(q=>q.l<x+.13&&q.r>x-.13&&q.a<end&&q.z>d))continue
      b.box('cement',mid(d,end),x,y-.206,.177,.231,end-d+.006,paint)
    }
  }
}

// Independent spacing for the hanger saddles, red main and low-voltage
// trays. Sweep the full runs so they stay on the curve at the Lorimer end.
function lines(ctx:BayContext){
  const {deck,b,y,plan,id,north}=ctx
  const {a,z,left,right,inward}=deck
  for(const s of deck.island?[1,-1]:[inward]){
    const x=(s>0?left:right)+s*plan.site.inset
    const red=id==='L08'&&s===north
    if(red){
      const v=x+s*.542
      b.sweep('paint',a,z,[[v-.045,y-.371],[v-.074,y-.436],[v-.046,y-.513],[v+.038,y-.52],
        [v+.074,y-.46],[v+.071,y-.417],[v+.033,y-.374]],0x812e20,1,.915)
    }
    for(let d=deck.d+Math.ceil((a-deck.d)/bay)*bay;d<z;d+=bay){
      const v=x+s*.423
      if(ctx.openings.some(q=>d>q.a-.07&&d<q.z+.07&&v>q.l-.35&&v<q.r+.35))continue
      b.box('steel',d,v,y-.483,.586,.025,.066,iron)
      b.box('steel',d,x+s*.681,y-.302,.036,.379,.047,plateSteel)
      if(red)b.box('paint',d+.218,x+s*.542,y-.451,.167,.161,.099,0x943426)
      for(const k of [-1,1])b.box('steel',d,v+k*.204,y-.508,.052,.032,.055,plateSteel)
    }
  }
}

export function canarsieDetails(ctx:BayContext){
  ceiling(ctx)
  lines(ctx)
}
