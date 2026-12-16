import type {BayContext} from './nyc-bay.ts'
import {postPair,flushPanel} from './nyc-sign-placement.ts'
import {HALF} from './geometry.ts'
import {porcelain} from './bmt-ceramic.ts'
import {blockTile} from './atlas-tiles.ts'
import {atlasStops} from '../nyc-atlas.ts'

export function fultonPosts(ctx:BayContext,d:number,x:number,s:number,bay:number){
  const {deck,b,id,y,f,blocks,north}=ctx
  const hoyt=id==='233',edge=s*north
  const old=hoyt?deck.uptown:edge*(deck.uptown?1:-1)>0
  const color=hoyt?0xb44337:0x507263
  const h=y-f-.27
  let r=.168
  if(hoyt&&old){
    r=.279
    const key=porcelain(b,true)
    const name=blockTile(b,atlasStops[id],'HOYT',true)
    b.box('cement',d,x,f+.061,2*r+.032,.124,2*r+.032,0x756d60)
    for(const k of [-1,1]){
      for(const side of [true,false]){
        b.ribbon(key,0xfffdf6,2,(t,back)=>{
          const along=(2*t-1)*r,alt=back?y-.279:f+.124
          return [b.coord(d+(side?along:k*r),x+(side?k*r:along),alt),alt/1.8288,along/1.8288,back?1.13:.821]
        })
      }
      if(bay%2)flushPanel(b,name,d,x,f+1.747,.396,.147,k*(r+.007))
    }
    b.box('tile',d,x,f+2.643,.566,.087,.566,0x979c9b)
    b.box('cement',d,x,y-.332,.645,.155,.651,0xd7d4c7)
  }else if(!hoyt&&old){
    // Riveted square posts on the express edge. Round columns are on
    // the local side, nearest the 1908 station-name tablets.
    r=.18
    b.box('column',d,x,f+h/2,.286,h,.301,color)
    for(const k of [-1,1]){
      b.box('column',d+k*.154,x,f+h/2,.354,h,.048,color)
      b.box('column',d,x+k*.152,f+h/2,.044,h,.039,0x3c554a)
      for(let i=0;i<13;i++)b.rivet(d,x+k*.17,f+.181+i*.22,color,k*HALF,.017,.01)
    }
    b.box('column',d,x,f+h-.126,.426,.257,.457,color)
    b.box('steel',d,x,f+.079,.416,.162,.411,0x44493f)
  }else{
    b.pole('column',d,x,f+h/2,r,h,color)
    for(const [v,w,size] of [[.08,.411,.161],[.214,.371,.069],
      [h-.241,.373,.068],[h-.148,.448,.14],[h-.076,.523,.054]])
      b.pole('column',d,x,f+v,w/2,size,color)
    b.box('column',d,x,y-.312,.533,.132,.512,color)
  }
  if(!(bay%2))postPair(b,deck.panels.pole,d,x,f+1.673,r*2,.331,.334)
  b.face('shadow',d,x,f+.015,1.342,1.162,0,0xffffff,-HALF)
  blocks.push({a:d-r-.036,z:d+r+.036,l:x-r-.033,r:x+r+.033})
  return true
}
