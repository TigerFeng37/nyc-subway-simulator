// Lawrence Street was cut into two existing, iron-lined tubes. Keep
// the curved, dark back of each bore visible behind the service cables.
import type {BayContext} from './nyc-bay.ts'
import {HALF,type Batch,type ProfilePoint} from './geometry.ts'
import {porcelain} from './bmt-ceramic.ts'
import {postNotices} from './nyc-sign-placement.ts'

// The former revenue-train loading point is visible across the
// Brooklyn-bound F track. The steel shutter is now permanently closed.
export function revenueDoor({b,f,deck,north,plan}:BayContext){
  const d=deck.d+20.574*north,x=north>0?plan.left:plan.right
  const slab=(key:string,depth:number,h:number,w:number,t:number,len:number,color:number,delta=0)=>
    b.box(key,d+delta,x+north*depth,f+h,w,t,len,color)
  slab('base',.073,1.474,.055,2.826,2.972,0x3e3934)
  slab('steel',.134,2.651,.126,.438,2.911,0xa29e8d)
  slab('chrome',.202,2.852,.023,.028,2.957,0xc5bfae)
  const pitch=.077
  for(let j=0;j<30;j++){
    const y=.134+(j+.5)*pitch
    slab('steel',.128,y,.039,pitch-.01,2.44,j%6?0xada696:0xa19c90)
    slab('chrome',.144,y+.029,.032,.011,2.44,0xbdbbae)
  }
  for(const s of [-1,1]){
    slab('steel',.144,1.26,.13,2.404,.189,0x797564,s*1.336)
    slab('chrome',.219,1.26,.028,2.407,.027,0xc9c3af,s*1.397)
    slab('column',.188,1.26,.118,2.407,.047,0x403c37,s*1.231)
    for(let j=0;j<6;j++)b.rivet(d+s*1.34,x+north*.218,f+.29+j*.38,0x403e3a,0)
    slab('base',.226,-.383,.219,.846,.168,0x4d433a,s*.961)
  }
  slab('base',.28,.046,.451,.231,3.261,0x403a34)
  slab('steel',.285,.178,.465,.038,3.356,0x655d54)
}

export function lawrenceWall({b,f,y}:BayContext,x:number,s:number,a:number,z:number){
  const liner:ProfilePoint[]=[[-.03,-.434,.38],[-.095,.018,.32],[-.25,.64,.57],[-.367,1.31,.66],
    [-.409,2.12,.87],[-.358,2.79,.96],[-.238,3.38,.91],[-.057,3.893,.84],
    [.179,4.315,.68],[.498,y,.42],[0,y,.42]]
  const curve=(offset:number):ProfilePoint[]=>liner.map(([u,v,t])=>[x+s*(u+offset),v,t])
  b.sweep('cement',a,z,curve(0),0xa7a39c,2.137)
  b.sweep('base',a,z,[[x-s*.371,f-.216],[x+s*.04,f-.216],
    [x+s*.04,f+.158],[x-s*.371,f+.158]],0x433f3b)
  for(let d=a+.61;d<z-.055;d+=1.829){
    b.sweep('column',d,d+.055,curve(.042),0x585657)
    for(const h of [f-.29,f+1.218,f+1.94]){
      b.box('steel',d,x-s*.161,h,.531,.065,.063,0x888579)
      b.box('column',d,x-s*.217,h+.103,.36,.044,.049,0x57544c,0,0,-s*.592)
    }
  }
  for(const h of [f-.232,f+.983,f+1.082,f+1.187,f+1.889]){
    const u=x+s*.055
    b.sweep('rubber',a,z,[[u,h-.042],[u+s*.048,h-.032],[u+s*.048,h+.032],[u,h+.042]],0x222422)
  }
}

// The pale tiling, navy capitals and stainless kick plates return
// around all four faces. Map the courses in metres on narrow piers.
export function jayPier(b:Batch,d:number,x:number,f:number,top:number,width:number,plain=false){
  const r=width/2
  b.box('steel',d,x,f+.106,width+.034,.212,width+.034,0x716c64)
  if(plain){
    b.box('cement',d,x,(f+top+.205)/2,width,top-f-.205,width,0xaca89b)
  }else{
    const tile=porcelain(b)
    const course=(lo:number,hi:number,color:number)=>{
      for(const k of [-1,1]){
        b.sweep(tile,d-r,d+r,[[x+k*r,lo],[x+k*r,hi]],color,1.829)
        b.ribbon(tile,color,1,(t,v)=>[b.coord(d+k*r,x+(t-.5)*width,v?hi:lo),t*width/1.829,v*(hi-lo)/1.829])
      }
    }
    const band=top-.642
    course(f+.209,f+.262,0x26314d)
    course(f+.262,band,0xf5f3e8)
    course(band,band+.114,0x1e2b51)
    course(band+.114,band+.19,0x42557b)
    course(band+.19,band+.31,0x1e2b51)
    course(band+.31,top,0xeeeade)
  }
  b.box('base',d,x,top-.073,width+.052,.146,width+.052,0xc9c5b9)
}

const green=0x394f41
export function jayColumn(ctx:BayContext,d:number,x:number,s:number,signedBay:number){
  const {b,y,f,deck,blocks,north,openings}=ctx
  let width:number
  if(ctx.id==='R29'){
    // A single row, interrupted by the long stairs and the former
    // crossover at the west end. Keep the two outside aisles open.
    if(s<0||(d-deck.d)*north>30)return true
    x=(deck.left+deck.right)/2
    if(openings.some(o=>d>o.a-1.88&&d<o.z+1.88&&x>o.l-.44&&x<o.r+.44))return true
    width=.345
    const h=y-f
    b.box('column',d,x,f+h/2,.054,h,width,green)
    for(const k of [-1,1]){
      b.box('column',d+k*.153,x,f+h/2,.325,h,.039,green)
      for(const u of [-.109,.109])for(const v of [.315,.461,h-.584,h-.428])
        b.rivet(d+k*.173,x+u,f+v,0x596955,k*HALF)
    }
    b.box('steel',d,x,f+.115,.409,.229,.407,0x4b4941)
    b.box('column',d,x,y-.24,.536,.256,.573,green)
    b.box('steel',d,x,y-.099,.715,.088,.61,0x676458)
  }else{
    // On the southbound IND island the building supports on the
    // outer side of the platform retain their concrete finish.
    width=.592
    jayPier(b,d,x,f,y-.28,width,s*north>0&&(d-deck.d)*north>0)
  }
  if(signedBay%2===0)postNotices(b,deck,d,x,f,signedBay/2,width)
  b.face('shadow',d,x,f+.016,1.46,1.34,0,0xffffff,-HALF)
  const pad=width/2+.032
  blocks.push({a:d-pad,z:d+pad,l:x-pad,r:x+pad})
  return true
}
