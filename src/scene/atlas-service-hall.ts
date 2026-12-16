import {PI} from './geometry.ts'
import {porcelain} from './bmt-ceramic.ts'
import {center,slab} from './atlas-sas-layout.ts'
import {rect} from './atlas-deep-layout.ts'
import {registerLevel} from './atlas-levels.ts'
import {exposedWell,hallHeader,type Routewell} from './atlas-service-stairs.ts'
import {plate,transferFace} from './union-signs.ts'
import {fareControl} from './fare-control.ts'
import {archerMaterial} from './archer-materials.ts'
import {ceramic} from './irt-surfaces.ts'
import {glassScreen} from './archer-finish.ts'
import type {BayContext,Rect} from './nyc-bay.ts'

const base=0x433e3b,steel=0x535452

export function hanger(ctx:BayContext,d:number,x:number,h:number,s:number,key:string,w=2.451){
  const {b}=ctx
  const a=h-.653
  b.box('rubber',d,x,a,w+.036,.402,.091,0x212323)
  for(const k of [-1,1])b.box('column',d,x+k*w*.394,a+.319,.043,.638,.044,steel)
  b.face(key,d-s*.054,x,a,w,.373,s>0?0:PI)
}

export function pier(ctx:BayContext,d:number,x:number,f:number,y:number,paint:number){
  const {b}=ctx
  const mid=center(f,y)
  b.box('column',d,x,mid,.256,y-f,.091,paint)
  for(const k of [-1,1])b.box('column',d,x+k*.119,mid,.063,y-f,.282,paint)
  b.box('column',d,x,y-.194,.416,.176,.381,paint)
  b.box('base',d,x,f+.098,.325,.196,.375,base)
  for(const k of [-1,1])for(let i=0;i<4;i++){
    b.box('paint',d+k*.123,x+.149,f+.241+i*.114,.046,.032,.029,0x536758)
  }
}

export function hallBounds(ctx:BayContext,lo:number,hi:number,pad:number){
  const {deck,north,plan}=ctx
  const centerline=center(plan.left,plan.right)
  return rect(deck.d+north*lo,deck.d+north*hi,centerline-pad,centerline+pad)
}

// This is a continuous paid mezzanine. Both banks of wells cut the same
// slab and the two directions share a walkable centre aisle.
export type Passage={at:number;side:number;width:number;street?:string;lift?:string;lanes?:number;highExit?:boolean;modern?:boolean}
export function serviceHall(ctx:BayContext,rise:number,height:number,area:Rect,all:Routewell[],
  obstacles:Rect[]=[],portals:Passage[]=[],lifts:Rect[]=[],openEnd=0){
  const {b,f:origin,id}=ctx
  const {l,r,a,z}=area
  const f=origin+rise,y=f+height
  const x=center(l,r),w=r-l
  const lex=id==='629',fourth=id==='D20',airport=id==='G06',parsons=id==='G05'
  const paint=lex?0x234b41:fourth?0x144635:ctx.plan.site.post
  const tile=airport||parsons?archerMaterial(b,airport?'check':'bronze'):porcelain(b)
  const wall=lex?0xefece0:0xf4f2e8
  const down=all.filter(q=>q.high===rise)
  const up=all.filter(q=>q.low===rise)
  const through=all.filter(q=>q.low<rise&&q.high>rise)
  const wells=through.map(q=>q.o).filter(o=>o.a<z&&o.z>a)
  const cuts:Rect[]=[...down.map(q=>exposedWell(q.o)),...wells,...lifts]
  const roof=up.map(q=>q.o).concat(wells)
  const openings=up.concat(down).map(q=>q.o)
  const posts:Rect[]=[...obstacles,...wells,...lifts]
  const free=(d:number,u:number,dx:number,dz:number)=>
    ![...openings,...posts].some(v=>d>=v.a-dz&&d<=v.z+dz&&u>=v.l-dx&&u<=v.r+dx)
  for(const q of down)hallHeader(q,f,y,true)
  for(const q of up)hallHeader(q,f,y,false)
  slab(area,cuts,(a,z,l,r)=>{
    const finish=airport||parsons?ceramic(b,airport?'granite':'square'):lex?tile:'cement'
    b.sweep(finish,a,z,[[l,f],[r,f]],airport?0xb4b0a5:parsons?0xb59c7e:lex?0xc4b8a5:0xa79f91,lex?3.6576:1.829)
    b.sweep('cement',a,z,[[l,f-.136],[r,f-.136]],0x79746d)
  })
  slab(area,roof,(a,z,l,r)=>{
    const roof=airport||parsons?archerMaterial(b,airport?'panel':'slat'):'cement'
    b.sweep(roof,a,z,[[l,y],[r,y]],airport?0xaaa9a8:0xb8afa2,parsons?1.2192:2.4384)
  })
  for(const k of [-1,1]){
    const edge=k<0?l:r
    const breaks=portals.filter(p=>p.side===k).map(p=>{
      const d=ctx.deck.d+ctx.north*p.at
      if(p.street){
        const {width,street,lift,lanes,highExit,modern}=p
        fareControl({...ctx,f,y},{x:edge,s:-k,a:d-width/2,z:d+width/2,upper:true,street,lift,lanes,highExit,modern})
        posts.push(rect(d-width/2,d+width/2,edge+k*.83,edge+k*.83))
      }
      return rect(d-p.width/2,d+p.width/2,edge-.08,edge+.08)
    })
    slab(rect(a,z,edge-.01,edge+.01),breaks,(from,to)=>{
      b.sweep(tile,from,to,[[edge,f,.68],[edge,f+1.61,1.197],[edge,y,.71]],wall,airport||parsons?1.2192:1.829)
      if(airport||parsons){
        b.box('base',center(from,to),edge,f+.091,.097,.182,to-from,base)
        return
      }
      for(const [h,t,shade] of [[.096,.192,base],[2.298,.131,paint],[2.43,.029,paint]]){
        b.sweep('paint',from,to,[[edge-k*.016,f+h-t*.5],[edge-k*.016,f+h+t*.5]],shade)
      }
    })
    const d=k<0?a:z
    if(k===ctx.north*openEnd)continue
    if(id==='G06'){
      glassScreen(ctx,d,x,w,f,height)
      continue
    }
    b.box(tile,d,x,center(f,y),w,height,.136,wall)
    b.box('base',d,x,f+.098,w,.196,.157,base)
    b.box('column',d,x,f+2.298,w,.131,.167,paint)
    for(const j of [-1,1]){
      const u=x+j*w*.301
      b.box('column',d-k*.088,u,f+1.023,1.167,2.049,.083,paint)
      b.box('paint',d-k*.137,u,f+1.012,1.02,1.976,.043,0x686c61)
      for(let i=0;i<9;i++)b.box('base',d-k*.164,u,f+.211+i*.044,.807,.022,.016,base)
    }
  }
  // Light channels occupy the flat ceiling strips between the metal
  // beams. Stop the run before any up stair or escalator enclosure.
  if(!airport&&!parsons)for(let d=a+.565;d<z-.219;d+=1.524){
    slab(rect(d-.102,d+.102,l,r),roof,(p,q,u,v)=>{
      if(v-u<.081)return
      b.box('cement',center(p,q),center(u,v),y-.057,v-u,.127,q-p,0x9f978b)
    })
  }
  const lights=lex?[x-2.59,x,x+2.59]:fourth?[x-8.991,x-2.804,x+2.804,x+8.991]:
    w<14?[x-w*.336,x,x+w*.336]:[x-w*.404,x-w*.148,x+w*.148,x+w*.404]
  for(const u of lights){
    slab(rect(a,z,u-.161,u+.161),roof,(p,q,l,r)=>{
      if(r-l<.291)return
      if(airport){
        // Recessed fixtures in the black suspended panels.
        for(let d=p+1.833;d<q-.637;d+=3.6576){
          b.box('column',d,u,y-.046,.657,.092,1.241,0x514f4c)
          b.box('lamp',d,u,y-.097,.586,.02,1.18,0xf0f2fb)
          if(free(d,u,.44,.81))b.face('reflection',d,u,f+.008,.761,2.16,0,0xe5e9e6,-PI/2)
        }
        return
      }
      b.sweep('steel',p,q,[[l,y],[l,y-.181],[r,y-.181],[r,y]],0x67655e)
      for(let d=p+.015;d<q-.098;d+=1.524){
        const length=Math.min(1.465,q-d-.039)
        for(const k of [-1,1]){
          b.box('lamp',d+length/2,u+k*.063,y-.199,.091,.042,length,0xfffcec)
        }
      }
    })
  }
  if(!lex){
    for(let i=-20;i<=20;i++){
      const d=ctx.deck.d+ctx.north*i*4.572
      if(d<a+.53||d>z-.53)continue
      for(const side of [-1,1]){
        for(const sideX of [3.924,8.443]){
          const u=x+side*sideX
          if(!free(d,u,.605,.544)||u<l+.658||u>r-.658)continue
          if(airport||parsons){
            const turned=archerMaterial(b,'turned')
            b.box('steel',d,u,center(f,y),.373,height,.373,0x95948e)
            for(const k of [-1,1]){
              b.face(turned,d+k*.188,u,center(f,y),.368,height-.1,k>0?PI:0)
              b.face(turned,d,u+k*.188,center(f,y),.368,height-.1,k*PI/2)
            }
            b.box('base',d,u,f+.052,.391,.104,.391,0x6e6c6a)
          }else pier(ctx,d,u,f,y,paint)
          posts.push(rect(d-.163,d+.163,u-.156,u+.156))
        }
        if(fourth&&i%6===0){
          const uptown=side===ctx.north
          const title=uptown?'Uptown & The Bronx':'Downtown & Brooklyn'
          const key=(arrow:number)=>plate(b,'nyc-to-west4-'+Number(uptown)+'-'+arrow,1920,218,
            transferFace(title,'ACEBDFM',arrow))
          const u=x+side*1.811
          hanger(ctx,d,u,f+height,1,key(side),3.283)
          b.face(key(-side),d+.054,u,y-.653,3.283,.373,PI)
        }
      }
    }
  }
  registerLevel(ctx,rise,[rect(a+.291,z-.291,l+.3,r-.3)],posts,openings)
}
