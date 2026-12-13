import type { TrainSpec } from './fleet'
import {
  CoachMesh, control, desk, flatAt, frit, light, lining, mix, monitor, rail, rubber, sides,
  sticker, tint, topAt, upholstery, vinyl, window, type UV, type V
} from './geometry'
import {placard,screen} from './printing'
import type {CarSpace} from './shell'
import {styleOf} from './classes.ts'

const inox=0xe0e3e1
const dark=0x24282c
const ivory=0xebe8e1
/** A thin formed end panel surrounding an actual glazing cut-out.
 * The opening is smaller in the curved armrests of the two third-rail fleets. */
function divider(m:CoachMesh,f:TrainSpec,g:CarSpace,s:number,z:number) {
  const point=(depth:number,height:number,dist=0):V=>[s*(g.half-depth),f.floor+height,z+dist]
  // Brushed stainless draft screens at each seat end, without glazing.
  const skinColor=0xc4c8c8
  const skin=lining
  const wide=false
  const oedo=false
  if(!m.detailed){
    m.fill(skin,skinColor,point,[[.116,.114],[.56,.145],[.66,.219],[.639,.554],[.54,.915],[.407,1.049],[.116,1.09]])
    return
  }
  const [lo,hi]=[.473,.764]
  const hasGlass=false
  const outer=(h:number)=>{
    const t=(h-.112)/.978
    return .666-.116*t*t-.066*t**4-.139*t**14-.123*(1-Math.min(1,t*7))**3
  }
  const edge=wide?.0265:oedo?.071:.022
  const shape=(h:number)=>{
    const t=Math.max(0,Math.min(1,(h-lo)/(hi-lo)))
    const right=outer(h)-edge
    const round=Math.sqrt(Math.max(0,1-(2*t-1)**2))
    const rect=Math.sqrt(Math.max(0,1-(2*t-1)**12))
    let width=0
    if(hasGlass) {
      width=oedo?.306*rect:(right-.195)*rect*round
    }
    return [Math.max(.153,right-width),right]
  }
  const heights=[.112,.138,.167,.211,.285,.4,.51,.61,.743,.886,.974,1.028,1.061,1.078,1.09]
  if(hasGlass)for(let j=0;j<=16;j++)heights.push(lo+(hi-lo)*(.5-.5*Math.cos(Math.PI*j/16)))
  const ys=Array.from(new Set(heights)).sort((a,b)=>a-b)
  const edgeAt=(d:number)=>{
    const rim=ys.map(h=>point(outer(h),h,d))
    return [point(.117,.112,d),...rim,point(.117,1.09,d)]
  }
  m.loft(rail,0xa2a7ac,edgeAt(-.011),edgeAt(.011),true)
  for(const k of sides){
    const depth=k*.011
    const inner=ys.map(y=>point(shape(y)[0],y,depth))
    const outerEdge=ys.map(y=>point(shape(y)[1],y,depth))
    m.loft(skin,skinColor,ys.map(y=>point(.117,y,depth)),inner)
    m.loft(skin,skinColor,outerEdge,ys.map(y=>point(outer(y),y,depth)))
  }
  m.tube(rail,inox,edgeAt(0),.013,7,true)
  if(hasGlass){
    const aperture=ys.filter(y=>y>=lo-.00001&&y<=hi+.00001)
    const left=aperture.map(y=>point(shape(y)[0],y))
    const right=aperture.map(y=>point(shape(y)[1],y))
    m.loft(frit,0xb8c9cd,left,right)
    const lip=[...left,...right.slice(1,-1).reverse()]
    m.tube(rubber,0x2e3230,lip,.0096,6,true)
    for(const k of sides)m.tube(rail,inox,lip.map(([x,y,z])=>[x,y,z+k*.009]),.0038,4,true)
  }
}
/** A two-seat fibreglass cross seat against the side wall, facing along the car. */
function crossSeat(m:CoachMesh,f:TrainSpec,g:CarSpace,s:number,z:number,dir:number,color:number){
  const x0=s*(g.half-.12),x1=s*(g.half-1.0),xc=(x0+x1)/2,b=f.floor
  m.box(lining,0x756f68,[xc,b+.2,z+dir*.3],[.88,.4,.42])
  m.box(control,color,[xc,b+.43,z+dir*.3],[.88,.07,.46])
  m.box(control,color,[xc,b+.8,z+dir*.05],[.88,.7,.06])
  if(m.detailed)m.rod(rail,inox,[x1-s*.02,b+1.18,z+dir*.03],[x0,b+1.18,z+dir*.03],.014,8)
}
/** Moulded bucket benches between two seat-end screens. */
function bench(m:CoachMesh,f:TrainSpec,g:CarSpace,s:number,a:number,b:number,bay=1) {
  const style=styleOf(f)
  if(style.seats==='lshape'&&b-a>2.6){
    // L-shaped seating: a pair of cross seats at each end of the bay, back to
    // back with the seat-end screens, then a shorter longitudinal bench.
    crossSeat(m,f,g,s,a+.06,1,style.seat2)
    crossSeat(m,f,g,s,b-.06,-1,style.seat)
    a+=.82;b-=.82
  }
  const count=Math.max(1,Math.round((b-a)/.457)),step=(b-a)/count
  const x=(d:number)=>s*(g.half-d)
  const floor=f.floor
  m.box(lining,0x756f68,[x(.297),floor+.305,(a+b)/2],[.346,.134,b-a])
  m.box(rail,0xc2c8ca,[x(.431),floor+.338,(a+b)/2],[.272,.031,b-a+.014])
  const seat:UV[]=[[.15,.371],[.478,.371],[.551,.378],[.589,.393],[.606,.422],[.593,.442],[.558,.454],[.444,.447],[.265,.427],[.175,.429]]
  const back:UV[]=[[.209,.401],[.247,.446],[.246,.507],[.202,.705],[.184,.773],[.157,.811],[.12,.807],[.116,.777],[.116,.409]]
  // Moulded fibreglass bucket seats, one shell per rider with a small gap
  // between shells. The detailed and distant cars share the same profile.
  const gap=m.detailed&&style.seats!=='bench'?.012:0
  for(let j=0;j<count;j++){
    const z0=mix(a,b,j/count)+gap,z1=mix(a,b,(j+1)/count)-gap
    // Bucket seats alternate two colours; R211 flip seats are yellow.
    let tone=style.seats==='bench'?f.seat:j%2?style.seat2:style.seat
    if(style.flip&&bay===0&&s>0&&j<2)tone=style.flip
    for(const [profile,color] of [[seat,tone],[back,style.seats==='bench'&&!(style.flip&&bay===0&&s>0&&j<2)?f.back:tone]] as const){
      const row=(z:number,dip:number)=>profile.map(([d,y]):V=>[x(d),floor+y-dip*(d>.3&&y<.46?.018:0),z])
      if(m.detailed){
        const mid=(z0+z1)/2
        m.loft(control,color,row(z0,0),row(mid,1))
        m.loft(control,color,row(mid,1),row(z1,0))
      }else m.loft(control,color,row(z0,0),row(z1,0))
    }
  }
  divider(m,f,g,s,a-.005);divider(m,f,g,s,b+.005)
  if(!m.detailed)return
  // Straight floor-to-ceiling stanchions in front of the bench.
  const poles=count>5?[a+step*2,b-step*2]:count>=3?[(a+b)/2]:[]
  for(const z of poles) {
    if(style.looped){
      // Looped stanchion: the pole splits into two arms between hip and head height.
      const lo=floor+.95,hi=floor+1.75,px=x(.66)
      m.rod(rail,inox,[px,floor,z],[px,lo,z],.019,10)
      m.rod(rail,inox,[px,hi,z],[px,g.ceiling-.02,z],.019,10)
      for(const k of sides){
        const arm:V[]=[]
        for(let q=0;q<=8;q++){const t=q/8;arm.push([px,mix(lo,hi,t),z+k*.16*Math.sin(Math.PI*t)])}
        m.tube(rail,inox,arm,.016,8)
      }
    }else m.rod(rail,inox,[x(.66),floor,z],[x(.66),g.ceiling-.02,z],.019,10)
    m.rod(rail,0xa9aeb0,[x(.66),floor,z],[x(.66),floor+.03,z],.04,10)
    m.rod(rail,0xa9aeb0,[x(.66),g.ceiling-.05,z],[x(.66),g.ceiling-.02,z],.035,10)
  }
  // Fit genuine 2:1 landscape cards along the inclined upper rail. Leave
  // narrow unprinted margins rather than stretching the design into the bay.
  const n=Math.max(1,Math.round((b-a)/.564)), pitch=(b-a)/n
  const width=Math.min(.538,pitch-.018),height=width*.5
  const angle=Math.atan2(.172,.211)
  const u=Math.sin(angle)*height*.5,v=Math.cos(angle)*height*.5
  const top=x(.243+u),bottom=x(.243-u),yc=floor+1.9185
  m.quad(lining,0xd8d7d2,[top+s*.005,yc+v,a],[top+s*.005,yc+v,b],[bottom+s*.005,yc-v,b],[bottom+s*.005,yc-v,a])
  for(let j=0;j<n;j++){
    const mid=a+(j+.5)*pitch,near=mid-width*.5,far=mid+width*.5
    const start=s>0?near:far,end=s>0?far:near
    m.card(sticker,placard['ad'+((j+Math.floor(a+10)+(s>0?0:4))%8)],
      [top,yc+v,start],[top,yc+v,end],[bottom,yc-v,end],[bottom,yc-v,start])
  }
  m.rod(rail,inox,[top,yc+v,a],[top,yc+v,b],.006,6)
  m.rod(rail,inox,[bottom,yc-v,a],[bottom,yc-v,b],.006,6)
}

function overhead(m:CoachMesh,f:TrainSpec,g:CarSpace) {
  const {front,back,cabBack,ceiling}=g,b=f.floor
  const len=back-front,mid=(back+front)/2
  const lead=cabBack+.099,end=back-.09
  const stripX=Math.min(.571,g.half*.455)
  const t=ceiling-.032
  const interval=Math.round((end-lead)/2.18)
  for(const s of sides) {
    const x=s*stripX
    m.box(rail,0xa3a39b,[x,t,mid],[.192,.044,len-.104])
    for(let i=0;i<interval;i++) {
      const a=mix(lead,end,i/interval)+.038,v=mix(lead,end,(i+1)/interval)-.038
      const col=styleOf(f).lamp
      m.box(light,col,[x,t-.025,(a+v)/2],[.139,.023,v-a])
      if(m.detailed){
        for(const q of sides){
          m.box(rail,0x94999a,[x+q*.075,t-.027,(a+v)/2],[.008,.027,v-a])
          m.box(rail,0xc9c9c4,[x,t-.021,q<0?a:v],[.159,.037,.018])
        }
      }
    }
    m.box(lining,0xc2c3c0,[s*.232,t+.011,mid],[.119,.022,len-.1])
    m.box(rubber,0x52565a,[s*.232,t-.005,mid],[.104,.013,len-.13])
    for(let j=0;j<3;j++)m.box(rail,0x999da2,[s*(.198+j*.034),t-.012,mid],[.013,.014,len-.13])
    if(!m.detailed)continue
    const railX=s*(stripX-.054),railY=b+(f.code==='E'?1.842:1.89)
    m.rod(rail,inox,[railX,railY,lead],[railX,railY,end],.016,9)
    for(let j=0;j<=interval;j++){
      const z=mix(lead,end,j/interval)
      m.tube(rail,inox,[[railX,railY,z],[s*.394,railY+.062,z],[s*.331,ceiling,z]],.014,7)
      m.box(rail,0xc1c6c8,[s*.331,t-.009,z],[.081,.044,.067])
      m.rod(rail,inox,[railX,railY,z-.023],[railX,railY,z+.023],.024,7)
    }
  }
  if(!m.detailed)return
  for(let i=0;i<=interval*3;i++){
    const z=mix(lead,end,i/(interval*3))
    m.box(rail,0xb4b6b7,[0,t,z],[.33,.01,.011])
  }
  for(let i=0;i<interval;i++){
    const z=mix(lead,end,(i+.51)/interval)
    m.housing(lining,0xc2c2bc,[0,t-.021,z],[.347,.034,.684],.018,'y')
    m.box(rubber,0x484b4b,[0,t-.042,z],[.287,.016,.612])
    for(let j=0;j<15;j++)m.box(rail,0xbcbeb8,[0,t-.051,z-.281+j*.04],[.287,.017,.018])
    for(const d of sides)m.box(rail,0xa6a9ab,[d*.074,t-.063,z],[.012,.007,.612])
  }
}
function endWall(m:CoachMesh,f:TrainSpec,g:CarSpace,z:number,cab:boolean,side:number){
  const S=flatAt(z)
  const b=f.floor,w=g.half-.112,hi=g.ceiling
  const style=styleOf(f)
  const shade=cab?0xe4e2d9:style.wall
  if(!cab&&style.gangway){
    // Open gangway: a wide portal into the next car instead of an end door.
    const pw=.82,ph=b+2.02
    m.sheet(lining,shade,S,-w,b,-pw,hi)
    m.sheet(lining,shade,S,pw,b,w,hi)
    m.sheet(lining,shade,S,-pw,ph,pw,hi)
    m.box(rubber,0x2a2d30,[0,ph-.02,z+side*.05],[2*pw,.06,.12])
    for(const k of sides)m.box(rubber,0x2a2d30,[k*pw,(b+ph)/2,z+side*.05],[.06,ph-b,.12])
    return
  }
  const y=b+1.317,lo=y-.428,up=y+.428
  m.sheet(lining,shade,S,-w,b,w,lo)
  m.sheet(lining,shade,S,-w,up,w,hi)
  m.sheet(lining,0xd6d7d0,S,-w,b,w,b+.056)
  const openings=cab?[[-w+.093,-.398],[-.244,.244],[.398,w-.093]]:[[-.294,.294]]
  let last=-w
  for(const [l,r] of openings){
    m.sheet(lining,shade,S,last,lo,l,up)
    const inner=flatAt(z+.012*side)
    m.ring(rail,0xbfc5c9,S,(l+r)/2,y,r-l,.856,.002,.019,inner,.027,3)
    m.ring(rubber,dark,inner,(l+r)/2,y,r-l-.038,.818,.027,.018,S,.018,3)
    m.round(window,cab?0x152a33:0x314352,S,(l+r)/2,y,r-l-.073,.782,.018,4)
    if(cab)m.box(rail,0xaeb1ac,[(l+r)/2,lo+.148,z+side*.032],[r-l+.018,.023,.027])
    last=r
  }
  m.sheet(lining,shade,S,last,lo,w,up)
  m.ring(rail,0x959f9e,flatAt(z+side*.006),0,b+.97,.729,1.934,.032,.018)
  m.box(rail,inox,[.291,b+.873,z+side*.041],[.033,.4,.034])
  m.box(rail,0x959c9f,[0,b+.113,z+side*.011],[.678,.194,.016])
  if(m.detailed){
    if(cab)m.sticker(sticker,placard.staff,flatAt(z+side*.009),0,b+1.817,.32,.123)
    m.sticker(monitor,screen.carLabel,flatAt(z+side*.012),side*.661,b+1.831,side*.214,.097)
    if(!cab){
      for(const s of sides){
        m.sticker(sticker,placard['ad'+(s>0?4:7)],flatAt(z+side*.01),s*.744,b+1.355,side*.547,.272)
        m.sticker(sticker,placard.label,flatAt(z+side*.01),s*.744,b+.971,side*.365,.239)
      }
    }
  }
}
export function passengerSpace(m:CoachMesh,f:TrainSpec,g:CarSpace,cab:boolean){
  const {front,back,cabBack,half}=g
  const b=f.floor,w=half-.11
  // Interior deck and threshold strips. Directional vinyl reflections are in coatings.ts.
  const floor=topAt(b)
  m.sheet(vinyl,f.deck,floor,-w,front,w,back)
  if(m.distant) {
    for(const s of sides){
      for(let i=0;i<f.doors.length-1;i++){
        const a=f.doors[i]+f.doorWidth/2+.101,v=f.doors[i+1]-f.doorWidth/2-.101
        m.box(upholstery,f.seat,[s*(w-.251),b+.412,(a+v)/2],[.473,.073,v-a])
        m.box(upholstery,f.back,[s*(w-.086),b+.607,(a+v)/2],[.141,.393,v-a])
      }
      m.box(light,0xfff7ee,[s*.55,g.ceiling-.045,(back+cabBack)/2],[.14,.034,back-cabBack])
    }
    m.sheet(lining,ivory,flatAt(back-.028),-w,b,w,g.ceiling)
    m.sheet(cab?desk:lining,cab?0x383e45:ivory,flatAt(cabBack),-w,b,w,g.ceiling)
    return
  }
  for(const s of sides) {
    m.sheet(vinyl,tint(f.deck,.76),topAt(b+.002),s*.728,front,s*w,back)
    m.sheet(rubber,tint(f.deck,.72),topAt(b+.001),s*.51,front,s*.513,back)
    for(const z of f.doors){
      const width=f.doorWidth+.077
      m.sheet(vinyl,tint(f.deck,.62),topAt(b+.005),s*(w-.049),z-width/2,s*w,z+width/2)
      if(m.detailed&&s>0) {
        const y=b+.0025
        m.ring(rail,0xb9bcbf,topAt(y),0,z,.893,.568,.01,.009)
        for(const k of sides)m.sheet(rail,0x979ea1,topAt(y),k*.416,z-.064,k*.381,z+.064)
      }
    }
    for(let i=0;i<f.doors.length-1;i++) {
      const a=f.doors[i]+f.doorWidth/2+.111,v=f.doors[i+1]-f.doorWidth/2-.111
      bench(m,f,g,s,a,v,i)
    }
    const last=f.doors.at(-1)!+f.doorWidth/2+.111
    if(s>0&&back-.17-last>.37)bench(m,f,g,s,last,back-.17)
    else {
      m.rod(rail,inox,[s*(w-.045),b+.824,last],[s*(w-.045),b+.824,back-.16],.014)
      m.rod(rail,inox,[s*(w-.045),b+.668,last],[s*(w-.045),b+.668,back-.16],.014)
    }
  }
  overhead(m,f,g)
  endWall(m,f,g,back-.027,false,-1)
  endWall(m,f,g,cabBack,cab,1)
}
