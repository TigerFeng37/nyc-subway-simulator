// Archer Avenue, 1988. The suspended lining at Jamaica Center has
// flat shoulders, with longitudinal metal slats folding over the E and
// J/Z. At Sutphin the slats turn across the tracks. The E extends up
// into the two ends of the glazed crossover above the platform.
import type {BayContext,Rect} from './nyc-bay.ts'
import {center,slab} from './atlas-sas-layout.ts'
import {HALF,type ProfilePoint} from './geometry.ts'
import {plate,label} from './union-signs.ts'

const bronze=0x87775b,steel=0x989993,light=0xfff7dd,dark=0x353431
export const archer=(id:string)=>id==='G05'||id==='G06'
export const sutphinHall={a:-60.38,z:52.16,h:3.964}

export function glassScreen(ctx:BayContext,d:number,x:number,w:number,f:number,h:number){
  const {b}=ctx
  const n=Math.ceil(w/1.31)
  b.box('base',d,x,f+.124,w,.248,.173,0x46463f)
  b.box('rubber',d,x,f+.242,w,.047,.159,0x232321)
  for(let i=0;i<=n;i++){
    const u=x+w*(i/n-.5)
    b.box('steel',d,u,f+h*.5,.076,h,.169,steel)
    b.box('paint',d-.091,u,f+h*.5,.026,h,.019,dark)
    if(i===n)continue
    b.box('glass',d,u+w/n*.5,f+h*.5+.05,w/n-.06,h-.336,.024,0x9daba9)
  }
  for(const y of [.311,1.027,1.15,h-.073]){
    b.box('steel',d,x,f+y,w,.064,.181,steel)
    if(y===1.027)b.box('column',d,x,f+y-.053,w,.037,.185,dark)
  }
}

function jamaica(ctx:BayContext,top:Rect[]){
  const {plan:{a,z,left:l,right:r},y,b,deck}=ctx
  const x=center(deck.left,deck.right),flat=(deck.right-deck.left)*.32
  const height=(u:number)=>y-.12-Math.max(0,Math.min(1,(Math.abs(u-x)-flat)/1.523))*.396
  // The cove stops at the rear of the platform light. Leave room for
  // the train under uncovered concrete beyond the edge of the cove.
  for(const k of [-1,1]){
    const edge=k>0?deck.right:deck.left,side=k>0?r:l
    b.sweep('cement',a,z,[[side,y,.38],[edge,y,.59],[edge,height(edge),.362]],0x6e6455,2.163)
  }
  slab({a,z,l:deck.left,r:deck.right},top,(a,z,l,r)=>{
    const n=Math.ceil((r-l)/.118)
    const points:ProfilePoint[]=[]
    for(let i=0;i<n;i++){
      const u=l+(r-l)*i/n,v=l+(r-l)*(i+1)/n
      points.push([u,height(u)+.051,.32],[u+.009,height(u),.947],[v-.011,height(v),.78],
        [v,height(v)+.044,.148])
    }
    b.sweep('column',a,z,points,0xab936b,1.21,2.22)
    for(let d=deck.a+Math.ceil((a-deck.a)/3.048)*3.048;d<z;d+=3.048){
      for(let i=0;i<4;i++){
        const a=l+(r-l)*i/4,t=a+(r-l)/4
        b.rod('base',b.coord(d,a,height(a)-.007),b.coord(d,t,height(t)-.007),.012,0x504936)
      }
    }
  })
  for(const q of top)for(const d of [q.a,q.z]){
    const u=center(q.l,q.r)
    b.box('column',d,u,y-.218,q.r-q.l+.075,.158,.111,bronze)
    b.box('lamp',d,u,y-.321,q.r-q.l-.031,.054,.077,light)
  }
}

function sutphin(ctx:BayContext,top:Rect[]){
  const {plan:{a,z,left:l,right:r},b,y,deck,north:k}=ctx
  const x=center(l,r),w=r-l
  const full=deck.level===0
  const p=deck.d+Math.min(sutphinHall.a*k,sutphinHall.z*k)
  const q=deck.d+Math.max(sutphinHall.a*k,sutphinHall.z*k)
  const high=ctx.f+sutphinHall.h+3.19
  const areas=full?[[a,p,high],[p,q,y],[q,z,high]]:[[a,z,y]]
  for(const [start,end,h] of areas){
    const tall=h>y
    slab({a:start,z:end,l,r},top,(u,v,i,j)=>{
      b.sweep('column',u,v,[[i,h],[j,h]],tall?0x71614b:0x574d41,2.36,1.214)
      for(let d=a+Math.ceil((u-a)/.162)*.162;d<v-.011;d+=.162){
        b.box('column',d,center(i,j),h-.079,j-i,.132,.101,tall?0xb8a688:0x9b8e7e)
      }
    })
    if(tall){
      for(const s of [-1,1]){
        const edge=s>0?r:l
        b.sweep('cement',start,end,[[edge,y,.974],[edge,h,.417]],0x968369,2.4384)
        for(let d=start+.373;d<end;d+=1.232){
          b.box('steel',d,edge-s*.024,center(y,h),.061,h-y,.047,bronze)
        }
        const endWall=start===a?a:z
        b.box('liner',endWall,x,center(y,h),w,h-y,.168,0x645e53)
      }
      for(let d=start+2.45;d<end-1;d+=6.096){
        for(const j of [-1,1]){
          const p=x+j*1.211
          b.box('rubber',d,p,h-.184,.675,.096,1.193,dark)
          for(let i=0;i<12;i++)b.box('column',d+.09*i-.496,p,h-.238,.607,.049,.033,bronze)
        }
        b.box('steel',d,x,h-.297,.618,.244,1.545,dark)
        b.box('lamp',d,x,h-.416,.563,.061,1.427,light)
      }
    }
  }
  if(!full)return
  for(const d of [p,q]){
    b.box('cement',d,x,y+.103,w,.319,.424,0x837c71)
    b.box('steel',d,x,y-.079,w,.046,.465,steel)
  }
}

export function archerRoof(ctx:BayContext,top:Rect[]){
  if(ctx.id==='G05')jamaica(ctx,top)
  else sutphin(ctx,top)
}

export function archerLights(ctx:BayContext){
  const {b,deck:{a,z,left:l,right:r,level},y,id,f,openings}=ctx
  const centerStation=id==='G05',x=center(l,r)
  const word=centerStation?'Jamaica Center':'Sutphin Blvd'
  const desc=centerStation?'Parsons/Archer':'Archer Av|JFK Airport'
  const name=plate(b,'nyc-archer-fascia-'+id,2048,218,(p,w,h)=>{
    p.fillStyle='#131415';p.fillRect(0,0,w,h)
    p.fillStyle='#fcf9ee';p.fillRect(0,6,w,5)
    label(p,word,33,110,164,1335,'#fff')
    const sub=desc.split('|')
    sub.forEach((t,i)=>label(p,t,1410,sub.length>1?63+91*i:111,sub.length>1?82:93,594,'#fff'))
  })
  for(const s of [-1,1]){
    const edge=s>0?r:l,u=edge-s*.106
    const h=y-(centerStation?.603:.397)
    b.sweep('steel',a,z,[[u-.189,h-.164],[u-.189,h+.186],[u+.189,h+.186],[u+.189,h-.164]],0x88837b,1.219)
    b.sweep('rubber',a,z,[[u-.176,h-.16],[u+.176,h-.16]],dark)
    for(let d=a+.02,i=0;d<z-.09;d+=1.524,i++){
      const w=Math.min(1.472,z-d-.041)
      const mid=d+w/2
      if(i%9===1&&d<z-3.14){
        b.box('rubber',d+1.5,u-s*.203,h, .058,.351,3.014,0x131414)
        b.face(name,d+1.5,u-s*.242,h,2.987,.318,-s*HALF)
      }else if(i%9!==2){
        b.box('lamp',mid,u-s*.199,h,.029,.247,w,centerStation?0xffecd0:0xfdf8e8)
      }
      for(const k of [-1,1])b.box('lamp',mid,u+.061*k,h-.179,.11,.058,w,light)
      b.box('steel',d-.023,u,h,.436,.376,.034,dark)
      if(!centerStation&&i%3===1){
        const t=d-ctx.deck.d
        const inside=t*ctx.north>sutphinHall.a&&t*ctx.north<sutphinHall.z
        const roof=level||inside?y:f+sutphinHall.h+3.19
        b.box('column',d,u,center(h,roof),.047,roof-h,.048,bronze)
      }
    }
  }
  for(let offset=-82.296;offset<83;offset+=9.144){
    const d=ctx.deck.d+ctx.north*offset
    if(openings.some(q=>d>q.a-2.61&&d<q.z+2.61))continue
    if(!centerStation&&level)continue
    const height=!centerStation&&(offset<sutphinHall.a||offset>sutphinHall.z)?sutphinHall.h+3.19:y-f
    const w=centerStation?.64:.483
    const h=f+height*.5
    b.box(centerStation?'tile':'steel',d,x,h,w,height,w,centerStation?0xc89233:0xaaa79e)
    b.box('base',d,x,f+.116,w+.034,.232,w+.034,dark)
    for(const j of [-1,1]){
      b.box('steel',d,x+j*w/2,h,.038,height,w+.019,centerStation?bronze:steel)
      if(!centerStation)b.box('rubber',d+j*w/2,x,h,w+.009,height,.023,0x65635d)
    }
    ctx.blocks.push({a:d-w/2,z:d+w/2,l:x-w/2,r:x+w/2})
  }
}
