import {type Batch,HALF,PI,tint} from './geometry.ts'
import {galleryPlan,type GalleryPlan,type Edge} from './union-gallery-layout.ts'
import {doNotEnter} from './union-signs.ts'
import {gallerySigns} from './union-gallery-signs.ts'
import {fareControl} from './fare-control.ts'
import {squareLines} from './square-plan.ts'
import {galleryArch,frameBar} from './square-iron.ts'
import {formerExit} from './square-fragments.ts'
import {ceramic} from './irt-surfaces.ts'
import {passage} from './union-gallery-passage.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import type {BayContext,Opening,Rect} from './nyc-bay.ts'
export {galleryWalk,galleryTransfer} from './union-gallery-layout.ts'

type Plan=BayContext['plan']
const bay=4.572,iron=0x293135,steel=0x464b4c,blue=0x2b4d5b
const clear=2.91
const mid=(a:number,b:number)=>(a+b)*.5

// A bent can either bear the lower ceiling, frame the bridge deck, or
// cross an open track at the higher roof. Split at the actual stair sides.
function bent(b:Batch,d:number,l:number,r:number,y:number,holes:Rect[],paint:number){
  const beam=(a:number,z:number)=>{
    if(z<a+.05)return
    const x=mid(a,z)
    b.box('column',d,x,y-.14,z-a,.253,.063,paint)
    b.box('column',d,x,y-.28,z-a,.044,.266,tint(paint,1.16))
    b.box('column',d,x,y-.023,z-a,.038,.235,paint)
  }
  let x=l
  for(const h of holes.filter(h=>d>h.a-.14&&d<h.z+.14).sort((p,q)=>p.l-q.l)){
    beam(x,Math.min(r,h.l));x=Math.max(x,h.r)
  }
  beam(x,r)
}

function roof(b:Batch,p:Plan,g:GalleryPlan,y:number,shafts:Opening[]){
  const {a,z,left:l,right:r,rails}=p,{a:start,z:end}=g.atrium
  const level=y+.37,high=level+clear
  const shade=(d:number)=>.74+.37*Math.sin(d*PI/bay)**2
  for(const [a,z,h,paint] of [[p.a,start,y,0x837d72],[end,p.z,y,0x817e79],[start,end,high,0xb6b5ab]]){
    // Jack arches dip along each 5-foot iron beam. The flat slab
    // behind the arch remains at the measured roof elevation.
    b.sweep('cement',a,z,[[l,h],[r,h]],paint,2.4,.76,undefined,shade)
    if(squareLines.has(b)){
      const spring=(d:number)=>Math.cos(PI*(d-a-.42)/1.524)**2
      b.grade(d=>-.018-.109*spring(d),()=>b.sweep('base',a,z,[[l,h],[r,h]],
        h===high?0xe8e1cf:0xbfb5a1,1.524,.172,undefined,d=>1.055-.34*spring(d)))
    }
    for(let d=a+.42,i=0;d<z;d+=bay/3,i++){
      if(i%3===0)bent(b,d,l,r,h,[],h===high?0x767771:steel)
      else b.box('column',d,mid(l,r),h-.076,r-l,.15,.12,h===high?0x7d7e78:0x474645)
    }
  }
  // Keep the deep section only between the two low approaches. This is
  // a continuous roof, not a shaft opening to exterior light.
  for(const d of [start,end]){
    b.box('cement',d,mid(l,r),mid(y,high),r-l,high-y,.17,0x575c59)
    bent(b,d,l,r,y,[],iron)
  }
  for(const {l:x,a,z} of g.walls){
    const s=x===l?1:-1
    b.sweep(ceramic(b,'subway'),a,z,[[x,y,.33],[x,level+.25,.83],[x,level+1.32,1.18],[x,high,.55]],
      0xf4f1e8,1.219,.7,undefined,shade)
    for(const [h,w,tone] of [[.1,.2,0x353b3d],[2.21,.124,0x839e9b],[2.33,.046,blue]]){
      const u=x+s*.019
      b.sweep('paint',a,z,[[u,level+h-w/2],[u,level+h+w/2]],tone)
    }
    for(let d=a+.45;d<z-.17;d+=bay){
      g.posts.push({a:d-.15,z:d+.15,l:x-.206,r:x+.206})
      b.box('column',d,x+s*.096,mid(y,high),.207,high-y,.307,iron)
      b.box('column',d,x+s*.124,high-.36,.25,.21,.406,steel)
    }
  }
  // The over-platform galleries sit above the old column line.
  // Leave a window over each running line between crossings.
  const middle=mid(rails[1],rails[2])
  for(let d=g.at(0)+bay*Math.ceil((start-g.at(0))/bay);d<end;d+=bay){
    bent(b,d,l,r,y,shafts,iron)
    g.posts.push({a:d-.142,z:d+.142,l:middle-.126,r:middle+.126})
    b.box('column',d,middle,mid(y,high),.203,high-y,.198,iron)
    for(const s of [-1,1]){
      b.rod('column',b.coord(d,middle,high-.98),b.coord(d,middle+s*.79,high-.29),.061,iron,.126)
      b.box('steel',d,middle+s*.11,mid(y,high),.032,high-y,.231,steel)
    }
    for(const track of rails){
      if(g.rooms.some(q=>d>q.a&&d<q.z&&track>q.l&&track<q.r))continue
      for(const s of [-1,1])b.box('steel',d,track+s*.44,mid(high,y-.39),.027,high-y+.39,.041,iron)
      b.box('steel',d,track,y-.412,.975,.046,.071,steel)
    }
  }
  // Build a dark, dense utility spine between the two express tracks.
  // The lower clear panels and horizontal bundles are visible across cars.
  for(const s of [-1,1]){
    const x=middle+s*.152
    for(const [h,r] of [[1.64,.094],[2.07,.045],[2.36,.038],[3.04,.066],[3.24,.081],[3.39,.056],[3.61,.048]]){
      const u=x+s*r
      b.sweep('column',a,z,[[x,h-r],[u,h-r],[u+s*.033,h],[u,h+r],[x,h+r]],h>3?iron:steel,1,1)
    }
    for(let d=a+.43;d<z;d+=1.524){
      b.box('steel',d,x+s*.129,3.37,.029,.817,.055,0x5a5751)
      b.box('column',d,x+s*.052,2.25,.107,.404,.048,iron)
    }
  }
}

// A slab ends in a shallow fascia and a dark web. Full-height iron bars
// protect the view over the trains. Stair wells have low stainless rails.
function screen(b:Batch,q:Edge,h:number){
  const {a,z,l,r,guard}=q
  const length=b.coord(a,l,0).distanceTo(b.coord(z,r,0))
  const arcade=!guard&&length>1.34
  const extent=guard?1.072:arcade?2.191:clear,metal=guard?0xb5bab8:iron
  const place=(t:number)=>({d:a+(z-a)*t,x:l+(r-l)*t})
  const rail=(u:number,v:number,w:number,depth:number,key:string,color:number)=>{
    const c=place(u),e=place(v)
    if(a===z)b.box(key,a,mid(c.x,e.x),h+w,Math.abs(e.x-c.x)+.019,depth,depth,color)
    else b.sweep(key,c.d,e.d,[[l-depth/2,h+w-depth/2],[l-depth/2,h+w+depth/2],[l+depth/2,h+w+depth/2],
      [l+depth/2,h+w-depth/2],[l-depth/2,h+w-depth/2]],color,1,.67)
  }
  if(a===z)b.box('column',a,mid(l,r),h-.184,r-l,.368,.081,iron)
  else b.sweep('column',a,z,[[l,h-.37],[l,h]],iron,1,.68)
  for(const [y,t] of [[-.355,.082],[-.052,.069],[.077,.071],[extent-.034,.058],[guard?.55:1.009,.038]])
    rail(0,1,y,t,'steel',metal)
  if(!guard)rail(0,1,extent-.23,.031,'column',iron)
  else rail(0,1,.302,.035,'steel',metal)
  const major=Math.max(1,Math.ceil(length/1.63)),minor=guard?1:Math.ceil(length/(major*.156))
  for(let i=0;i<=major;i++){
    const {d,x}=place(i/major)
    b.box('steel',d,x,h+extent*.5,.059,extent,.059,metal)
    b.box('column',d,x,h+.046,.104,.092,.104,guard?steel:metal)
    if(!guard&&length>3.2&&i%3===1){
      // Narrow painted reveals run the full height of selected grilles.
      frameBar(b,d,x,h,l===r)
    }
    if(i===major)break
    if(arcade)galleryArch(b,h,i,major,place,l===r)
    for(let j=1;j<minor;j++){
      const {d,x}=place((i+j/minor)/major)
      b.box('column',d,x,h+extent/2,.021,extent-.096,.021,metal)
    }
  }
}

function deck(b:Batch,g:GalleryPlan,h:number,shafts:Opening[]){
  const under=h-.37
  for(const {a,z,l,r} of g.slabs){
    b.sweep(ceramic(b,'granite'),a,z,[[l,h],[r,h]],0xe7e4d9,1.219,.68)
    b.sweep('cement',a,z,[[l,under],[r,under]],0xc6c3b2,2.36,.68)
  }
  for(const edge of g.edges)screen(b,edge,h)
  for(const {a,z,l,r,ascent} of shafts){
    const d=ascent!>0?z:a
    b.box('base',d,mid(l,r),h-.099,r-l,.195,.052,steel)
    b.box('paint',d+ascent!*.046,mid(l,r),h+.004,r-l-.18,.009,.091,0xe9b52e)
  }
  // Continuous hanging service spines with shorter transverse fluorescents.
  // Use the same reference distances on the two travel directions.
  for(const q of g.rooms){
    const along=q.z-q.a>q.r-q.l
    const a=along?q.a:q.l,z=along?q.z:q.r
    const centre=along?mid(q.l,q.r):mid(q.a,q.z)
    const box=(pos:number,y:number,t:number,w:number,depth:number,key:string,paint:number)=>
      b.box(key,along?pos:centre,along?centre:pos,y,along?w:depth,t,along?depth:w,paint)
    const count=Math.ceil((z-a)/2.41),pitch=(z-a)/count
    for(let j=0;j<count;j++){
      const u=a+(j+.5)*pitch,top=h+clear
      const width=Math.min(along?q.r-q.l:q.z-q.a,3.53)-.4
      box(u,top-.261,.173,.403,pitch+.06,'column',0x595d57)
      box(u,top-.363,.163,width,.261,'column',0x727671)
      box(u,top-.451,.054,width-.096,.208,'lamp',j%5===1?0xffedcf:0xe6f3ff)
      if(along&&j%2===0){
        const lo=mid(q.l,q.r)
        if(shafts.some(o=>u>o.a-1.68&&u<o.z+1.68&&lo>o.l-1&&lo<o.r+1))continue
        b.box('base',u,lo,under-.112,width,.18,.207,0x7e7d75)
        b.box('strip',u,lo,under-.22,width-.134,.064,.172,0xf3f3ec)
      }
    }
  }
  // Rectangular painted columns under both crossing halls. Keep a
  // collision footprint upstairs separate from the two platform grids.
  const post=(d:number,x:number)=>{
    if(shafts.some(q=>d>q.a-.85&&d<q.z+.85&&x>q.l-.6&&x<q.r+.6))return
    g.posts.push({a:d-.177,z:d+.177,l:x-.177,r:x+.177})
    b.box('column',d,x,h+clear/2,.27,clear,.259,blue)
    b.box('column',d,x,h+.117,.345,.242,.336,iron)
    for(const k of [-1,1])b.box('column',d,x+k*.131,h+clear/2,.033,clear,.324,blue)
    b.box('steel',d,x,h+clear-.382,.357,.213,.411,iron)
    b.face('shadow',d,x,h+.009,1.12,1.12,0,0xffffff,-HALF)
  }
  for(const bridge of [g.north,g.south]){
    for(const s of [-1,1]){
      const d=mid(bridge.a,bridge.z)+(bridge.z-bridge.a)*s*.32
      for(const x of [g.x+g.dir*3.65,g.u-g.dir*3.07,g.x-g.dir*4.29])post(d,x)
    }
  }
}

function headwalls(b:Batch,p:Plan,g:GalleryPlan){
  const sign=doNotEnter(b),f=p.site.floor
  for(const island of p.decks){
    const l=island.left+.08,r=island.right-.08,x=mid(l,r)
    for(const s of [-1,1]){
      const dt=island.d===g.at(0)
      const d=island.d+s*(p.site.span/2+(dt&&s*g.dir<0?1.4:0)-.19)
      // Stainless gates return to a narrower steel personnel door. The
      // flanking sections carry the red track-crossing warnings.
      for(const [a,z] of [[l,x-.514],[x-.486,x+.486],[x+.514,r]]){
        for(const w of [a,z])b.pole('steel',d,w,f+.574,.033,1.158,0xa9aead)
        for(const w of [.095,.494,.814,1.135])b.rod('steel',b.coord(d,a,f+w),b.coord(d,z,f+w),.032,0xcdcecb)
        if(z-a>1){
          b.box('column',d-s*.027,mid(a,z),f+.791,.398,.465,.04,0x353733)
          flushPanel(b,sign,d-s*.027,mid(a,z),f+.791,.381,.4477,-s*.025)
        }
      }
      if(dt=== (s*g.dir>0)){
        // Between staggered platform ends the equipment passage takes
        // over the island. Close the otherwise visible open end of its liner.
        b.box('cement',d+s*.28,x,f+1.54,r-l,3.81,.104,0x565951)
        b.box('column',d+s*.209,x,f+1.041,1.18,2.17,.089,iron)
        b.box('column',d+s*.16,x,f+1.009,1.064,2.035,.045,0x465957)
        for(let j=0;j<8;j++)b.box('rubber',d+s*.123,x,f+.24+j*.043,.673,.022,.036,iron)
        b.box('strip',d+s*.118,x,f+2.31,.87,.063,.133,0xffe5bc)
      }
    }
  }
}

export function unionGallery(b:Batch,plan:Plan,y:number,shafts:Opening[],ctx:BayContext){
  const g=galleryPlan(b,plan,y,shafts)
  roof(b,plan,g,y,shafts)
  deck(b,g,y+.37,shafts)
  headwalls(b,plan,g)
  gallerySigns(b,g,y+.37,shafts)
  if(squareLines.has(b))formerExit(b,g.at(57.168),g.east,g.dir,y+.37)
  for(const hall of g.entries){
    const f=y+.37
    b.sweep('column',hall.a,hall.z,[[hall.x,y],[hall.x,f]],iron)
    if(hall.street){
      // On live routes the 14 St opening continues through the gate
      // to a separately aligned street entrance beneath the towers.
      if(hall.street!=='14 St & 4 Av'||!squareLines.has(b))fareControl({...ctx,f,y:f+clear},hall)
    }
    else passage(b,g,hall,f,clear)
  }
}
