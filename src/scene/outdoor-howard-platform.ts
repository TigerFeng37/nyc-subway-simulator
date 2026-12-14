// The steel canopy projects from the back wall, leaving an unobstructed
// edge on each side platform. The upper building straddles both eaves.
import type {BayContext} from './nyc-bay.ts'
import {HALF} from './geometry.ts'
import {howardSite,bulk,stud,inside,gray,chrome} from './outdoor-howard-layout.ts'
import {roofSections,slope,finish} from './outdoor-profile.ts'
import {spans,center,directions} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {arrow,plate,label,enamel} from './union-signs.ts'
import {flushPanel} from './nyc-sign-placement.ts'

export function howardCanopy(ctx:BayContext){
  const {b,deck,y,f}=ctx,{left:l,right:r,inward:s}=deck
  const back=s>0?r:l,edge=s>0?l:r,finishKit=finish(ctx)
  const height=(x:number)=>slope(ctx,finishKit,x)
  const {at}=howardSite(ctx)
  const entrance=at(-30)
  for(const {a,z} of roofSections(ctx)){
    spans(a,z,l-.093,r+.093,ctx.openings,(a,z,l,r)=>{
      const skin=exteriorSkin(b,'board')
      b.sweep(skin,a,z,[[l,height(l)],[r,height(r)]],0x908b81,1.388)
      b.sweep('column',a,z,[[l,height(l)],[l,height(l)+.269],[r,height(r)+.269],[r,height(r)]],
        chrome,2.38)
      for(const x of [back-s*.764,edge+s*.569])if(x>l+.133&&x<r-.133){
        const h=height(x)-.08
        b.sweep('steel',a,z,[[x-.125,h-.07],[x-.125,h+.126],[x+.125,h+.126],[x+.125,h-.07]],bulk)
        const n=Math.ceil((z-a)/2.668),step=(z-a)/n
        if(step<.383)continue
        for(let i=0;i<n;i++){
          const d=a+(i+.5)*step
          b.box('strip',d,x,h-.069,.189,.061,step-.209,0xfff6da)
          b.face('reflection',d,x,h-.109,.472,step,0,0xfff9f4,HALF)
        }
      }
    })
    const u=edge-s*.113,h=height(u)
    b.sweep('column',a,z,[[u+s*.254,h-.168],[u,h-.168],[u,h+.27],[u+s*.173,h+.27]],0xacaaaa)
    b.sweep('steel',a,z,[[u-.029,h-.081],[u+.029,h-.081],[u+.029,h-.049],[u-.029,h-.049]],stud)
    for(let at=a+.246;at<z;at+=2.286){
      b.box('steel',at,u,h+.052,.05,.448,.034,0x727579)
      if(Math.abs(at-entrance)<3.98||ctx.openings.some(o=>o.a<at+.29&&o.z>at-.29&&o.r>l&&o.l<r))continue
      b.box('paint',at,back+s*.067,center(f,y),.194,y-f,.218,gray)
      b.rod('paint',b.coord(at,back+s*.07,y-.041),b.coord(at,u,h-.07),.083,gray,.114)
      b.rod('steel',b.coord(at,back+s*.063,y-.64),b.coord(at,back-s*.977,y-.017),.051,gray,.094)
    }
  }
}

function colemanSign(ctx:BayContext,x:number,d:number){
  const {b,deck,f,y}=ctx
  for(const k of directions){
    const key=plate(b,'outdoor-coleman-'+k,1260,217,(p,w,h)=>{
      enamel(p,w,h)
      const left=k>0
      p.fillStyle='#b72824';p.fillRect(left?w-260:0,18,260,199)
      label(p,'Exit',left?w-129:129,122,148,239,'#f5f5ee','center')
      const u=left?w-435:435
      label(p,'Coleman',u,78,73,303,'#ebece6','center')
      label(p,'Square',u,158,73,303,'#ebece6','center')
      arrow(p,left?132:w-132,122,71,-k)
    })
    flushPanel(b,key,d,x,f+2.563,2.641,.455,k*.056)
  }
  b.box('rubber',d,x,f+2.563,2.693,.482,.097,bulk)
  for(const k of directions)b.box('steel',d,x+k*1.121,center(f+2.8,y),.031,y-f-2.8,.034,stud)
  const edge=deck.inward>0?deck.right:deck.left
  b.box('steel',d,edge,f+1.27,.19,2.541,.139,chrome)
}

export function howardWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {at,center:origin}=howardSite(ctx)
  const {b,f,y,deck,north}=ctx
  const cut=(u:number)=>Math.max(a,Math.min(z,at(u)))
  const mouth=[cut(-33.273),cut(-26.818)].sort((l,r)=>l-r)
  const screen=(a:number,z:number)=>{
    if(z-a<.04)return
    const h=f+2.237
    b.sweep('cement',a,z,[[x,f-.201],[x,h],[x-s*.162,h],[x-s*.162,f-.371]],0xd2cfc2,2.591)
    b.sweep('column',a,z,[[x+s*.097,f],[x+s*.097,f+.126],[x,f+.126]],bulk)
    for(let d=a+1.14;d<z;d+=2.286){
      const support=Math.abs((d-origin)*north+7.736)<18.94
      if(support)b.box('paint',d,x-s*.061,center(f,y),.158,y-f,2.293,0xb9babb)
      else{
        b.box('steel',d,x,h+.122,.197,.281,.099,gray)
        b.box('paint',d,x,h+.235,.137,.089,2.328,inside)
      }
      b.box('steel',d,x+s*.012,center(h,f),.024,h-f,.044,gray)
      if(d+1.1<z&&Math.abs(d-origin)>21&&d-a>2&&Math.abs(((d-a)/2.286-3.5)%8)<.16){
        b.box('paint',d,x+s*.073,f+1.724,.147,.513,2.452,bulk)
        b.face(deck.panels.name,d,x+s*.152,f+1.724,2.381,.496,s*HALF)
      }
    }
  }
  screen(a,mouth[0]);screen(mouth[1],z)
  for(const v of mouth)b.box('steel',v,x,center(y,f),.183,y-f,.231,chrome)
  if(!deck.uptown)colemanSign(ctx,center(deck.left,deck.right),at(-30.421))
}
