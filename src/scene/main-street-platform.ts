import type {BayContext} from './nyc-bay.ts'
import type {Line} from './hub-plan.ts'
import {HALF,tint,type Batch} from './geometry.ts'
import {plate} from './union-signs.ts'
import {postPair} from './nyc-sign-placement.ts'
import {porcelain} from './bmt-ceramic.ts'
import {terrazzo} from './atlas-sas-surfaces.ts'
import {wells} from './paid-wells.ts'
import {bond,mainFrieze,navy,repeat,white} from './main-street-tile.ts'
import {main,mezz,roof} from './main-street-plan.ts'

export function mainStreetFloor(ctx:BayContext,a:number,z:number,l:number,r:number,light:(d:number)=>number){
  const {b,f,deck}=ctx,mid=(deck.left+deck.right)/2
  const lo=mid-1.134,hi=mid+1.134
  for(const [left,right] of [[l,Math.min(r,lo)],[Math.max(l,hi),r]]){
    if(right>left+.001)
      b.sweep(porcelain(b),a,z,[[left,f],[right,f]],0x7e7d7c,3.658,1.299,undefined,light)
  }
  const x=Math.max(lo,l),u=Math.min(hi,r)
  if(u-x<.001)return
  b.sweep(terrazzo(b),a,z,[[x,f],[u,f]],0xe4ddcc,1.183,1.426,undefined,light)
  for(let d=deck.d+Math.ceil((a-deck.d)/1.524)*1.524;d<z-.006;d+=1.524)
    b.box('base',d,(x+u)/2,f+.002,u-x,.003,.008,0x6e604b)
}

function label(b:Batch,track:string){
  return plate(b,'flushing-track-'+track,280,145,(p,w,h)=>{
    p.fillStyle='#15171a';p.fillRect(0,0,w,h)
    p.fillStyle='#f9f8f6';p.textAlign='center';p.textBaseline='middle'
    p.font='bold 56px Arial';p.fillText('Track',w/2,38)
    p.font='bold 74px Arial';p.fillText(track,w/2,109)
  })
}

// The steel piers at the older passenger entrances have deep flanges
// and double rows of rivets. The last three pairs are tiled over.
function pier(ctx:BayContext,d:number,i:number,x:number,side:number,outer:number){
  const {b,f,y,plan:{site},deck}=ctx
  const tiled=i>=16,half=tiled?.289:.183,top=y-.306,h=top-f
  ctx.blocks.push({a:d-half,z:d+half,l:x-half,r:x+half})
  b.box('base',d,x,f+.079,2*half+.029,.158,2*half+.029,tiled?navy:0x857e72)
  if(tiled){
    const sheet=porcelain(b),key=mainFrieze(b)
    for(const k of [-1,1]){
      const u=x+k*half
      b.sweep(sheet,d-half,d+half,[[u,f+.138],[u,top]],white,bond)
      b.ribbon(sheet,white,1,(t,j)=>[b.coord(d+k*half,x-half+.578*t,f+h*j),t/3,j*h/bond])
      const end=d+k*(half+.005)
      b.ribbon(key,0xffffff,1,(t,j)=>[b.coord(d-half+t*2*half,u+k*.005,f+2.28+j*.397),.43+t*.14,j])
      b.ribbon(key,0xffffff,1,(t,j)=>[b.coord(end,x-half+t*2*half,f+2.28+j*.397),.43+t*.14,j])
    }
  }else{
    const paint=site.post
    b.box('column',d,x,(top+f)/2,.068,h,.345,tint(paint,.9))
    for(const k of [-1,1]){
      b.box('column',d+k*.164,x,(top+f)/2,.366,h,.038,paint)
      b.box('column',d+k*.108,x,(top+f)/2,.109,h,.067,tint(paint,.93))
      for(let n=0;n<17;n++){
        const height=.23+.177*n
        if(Math.abs(height-1.674)<.214)continue
        for(const s of [-1,1])
          b.rivet(d+k*.183,x+s*.112,f+height,tint(paint,1.19),k*HALF,.022,.019)
      }
    }
    b.box('column',d,x,top-.088,.499,.176,.487,paint)
    if(i%2===0){
      const u=x+side*.196
      b.box('rubber',d,u,f+1.703,.041,.171,.316,0x222320)
      const num=side===outer?outer*ctx.north>0?'2':'1':'M'
      b.face(label(b,num),d,u+side*.024,f+1.703,.307,.158,side*HALF)
    }
  }
  if(i%2===0)postPair(b,deck.panels.pole,d,x,f+1.673,half*2,.329,.34)
}

export function mainStreetPlatform(ctx:BayContext,line:Line){
  const {b,deck,y,north}=ctx,x=(deck.left+deck.right)/2
  const side=Math.sign(x-line.axis.x)
  const bank=wells(ctx,line,mezz.h,roof,'Manhattan','7',undefined,'Exit '+main)
  for(const [i,k] of [[-6,-1],[-2,1],[2,-1],[6,1]]){
    bank.stairs(i*repeat,k,2.183)
  }
  const cuts=ctx.openings.filter(o=>o.l<x&&o.r>x)
  // Stop both longitudinal roof girders either side of each opening.
  let start=deck.a
  function span(z:number){
    if(z<=start)return
    const d=(z+start)/2
    for(const k of [-1,1]){
      b.box('column',d,x+k*.968,y-.201,.111,.366,z-start,0x423c35)
      b.box('column',d,x+k*.968,y-.325,.416,.053,z-start,0x514638)
    }
  }
  for(const o of cuts.sort((p,q)=>p.a-q.a)){
    span(o.a);start=o.z
  }
  span(deck.z)
  for(let i=-18;i<=18;i++){
    const d=deck.d+i*repeat*north
    if(cuts.some(o=>d>=o.a-.876&&d<=o.z+.876))continue
    for(const k of [-1,1])pier(ctx,d,i,x+k*(i>=16?.863:.968),k,side)
  }
}
