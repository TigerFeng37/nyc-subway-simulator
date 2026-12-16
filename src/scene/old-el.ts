// Surviving cut-off spans have transverse floor beams, light open
// diaphragms and paired stringers. No continuation of the running rail,
// guard or third rail. Distances are along each branch's own alignment.
import {oldEls,type OldEl} from '../nyc-old-el.ts'
import {type Batch,random,tint} from './geometry.ts'
import {across,center,directions,girder,knee} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {formerIrt} from './bronx-el.ts'

const oxide=0x895337,iron=0x34574c,ash=0x4b544e
const post=0x54675b,redLead=0x713d29,soot=0x232521

export function skeleton(b:Batch,a:number,z:number,l:number,r:number,paint:number,deep=false){
  const n=Math.ceil((z-a)/4.572)
  const rng=random(1567+Math.round(a))
  const h=deep?1.067:.74,y=-.369-h*.5
  for(const x of [l+.109,r-.109])girder(b,a,z,x,y,.297,h,paint)
  for(let x=l+1.17;x<r-.54;x+=3.86){
    for(const v of [x,x+1.52]){
      girder(b,a,z,v,-.683,.31,.678,paint)
      for(let i=0;i<n;i++){
        const d=a+(i+.5)*(z-a)/n
        b.box('steel',d,v,-.317,.286,.056,.458,i%4?0x60533d:0x724732)
        for(const k of directions)b.box('column',d+k*.167,v,-.26,.077,.075,.064,redLead)
      }
    }
  }
  for(let i=0;i<=n;i++){
    const d=a+i*(z-a)/n,next=a+(i+1)*(z-a)/n
    const tone=rng()<.33?oxide:paint
    across(b,d,l,r,i===n||!i?-.746:-.94,.264,i===n||!i?.776:.413,tone)
    for(const k of directions){
      const x=k>0?r-.109:l+.109
      b.box('column',d,x,y,.276,h-.027,.092,tone)
      b.box('column',d,x,y+.322,.364,.083,.352,tone)
      if(i%3===0)for(const j of directions)b.rivet(d+j*.119,x,y+.371,oxide,0,.026)
      if(i===n)continue
      const mid=center(l,r)
      b.rod('column',b.coord(d,x,-.799),b.coord(next,mid,-.827),.053,paint,.09)
      b.rod('column',b.coord(next,x,-.713),b.coord(d,mid,-.724),.039,tone,.084)
    }
  }
}

export function bent(b:Batch,d:number,l:number,r:number,floor:number,ink:number){
  const h=-1.497
  across(b,d,l-.434,r+.434,h,.674,.512,ink)
  for(const k of directions){
    const x=k<0?l:r
    const low=floor-.51
    b.box('column',d,x,center(h,low),.403,h-low,.456,ink)
    for(const j of directions)b.box('column',d,x+j*.209,center(h,low),.041,h-low,.53,ink)
    b.box('column',d,x,h-.278,.618,.42,.674,post)
    b.box('cement',d,x,floor-.188,.869,1.23,.898,0x877967)
    knee(b,d,x,x-k*Math.min(1.73,(r-l)*.45),h+.114,1.52,ink)
  }
}

function guard(b:Batch,a:number,z:number,x:number,paint:number){
  const n=Math.ceil((z-a)/1.831)
  for(let i=0;i<=n;i++){
    const d=a+i*(z-a)/n
    b.box('column',d,x,.204,.064,1.416,.069,i%7?paint:oxide)
    b.box('column',d,x,-.261,.194,.357,.139,i%3?paint:oxide)
  }
  for(const y of [-.091,.423,.89])
    b.sweep('column',a,z,[[x-.032,y],[x,y+.035],[x+.032,y],[x,y-.035],[x-.032,y]],paint,1,1.784)
}

// Glazing bars, boarded panes, projecting eaves and a riveted bed frame
// distinguish the out-of-use cabin from the current platform shelters.
function tower(b:Batch,d:number,x:number,y:number,wide:boolean){
  const tone=wide?0x99704e:0xb0aa8f
  const w=wide?3.99:3.016,l=wide?7.3:5.388
  const roof=y+3.036
  b.box('column',d,x,y-.291,w+.27,.59,l+.228,iron)
  b.box(exteriorSkin(b,'siding'),d,x,y+1.476,w,2.952,l,tone)
  b.box('column',d,x,roof,w+.55,.191,l+.618,ash)
  b.box('grime',d,x,roof+.136,w+.292,.087,l+.34,0x574f46)
  for(const k of directions){
    const end=d+k*(l*.5+.032),side=x+k*(w*.5+.032)
    for(const v of [y+.184,y+1.215,y+2.719]){
      b.box('column',d,side,v,.128,.128,l+.193,iron)
      b.box('column',end,x,v,w+.211,.128,.117,iron)
    }
    for(const j of directions)b.box('column',end,x+j*w/2,y+1.446,.14,3.04,.124,iron)
    for(const along of [true,false]){
      const count=along?wide?9:7:wide?5:4
      const step=((along?l:w)-.28)/count
      const piece=(u:number,h:number,offset:number,width:number,height:number,color:number)=>{
        const off=u*step
        b.box('grime',along?d+off:end+k*offset,along?side+k*offset:x+off,
          y+h,along?.087:width,height,along?width:.087,color)
      }
      for(let i=0;i<count;i++){
        const u=i-(count-1)*.5
        const closed=!wide&&along&&i%3===1
        piece(u,1.951,.033,step-.047,1.404,closed?0x80604a:i%3?0x293433:0x383f3c)
        piece(u,closed?2.27:2.29,.093,step,.054,closed?0x5f4435:post)
        if(!closed)piece(u,2.476,.086,step-.04,.282,0x485958)
        piece(u+.5,1.961,.096,.051,1.422,iron)
      }
    }
  }
  b.box('column',d-l*.3,x,roof+.376,.564,.631,.696,ash)
  b.box('steel',d-l*.3,x,roof+.722,.714,.085,.869,iron)
}

function culver(b:Batch,s:OldEl){
  const {a,z,ground}=s
  // Behind the west platform. The paired girders continue round the
  // curve, while only the short outside arm survives of the other road.
  skeleton(b,a,z,-1.93,1.93,0x445b50)
  skeleton(b,a,-101.69,-5.79,-1.93,0x545849)
  guard(b,a,z,1.846,iron)
  guard(b,a,-115,-5.654,0x445b50)
  for(let i=-8;i<=5;i++){
    const d=i*15.24
    across(b,d,-6.82,2,-1.251,.501,.544,iron)
    if(i%3===1||i< -6)bent(b,d,-5.835,1.461,ground,iron)
  }
  bent(b,a+.56,-5.27,1.29,ground,post)
  // Short timber walkway and cable run behind the windscreen.
  for(let i=0;i<3;i++)b.sweep('sleeper',a,z,[[1.041+i*.192,-.267],[1.223+i*.192,-.267],
    [1.223+i*.192,-.352]],i===1?0x61554a:0x74634d,1,1.53)
  for(let j=0;j<2;j++)
    b.sweep('rubber',a,z,[[1.82,-.114+j*.161],[1.71,-.084+j*.161],[1.73,-.031+j*.161],[1.82,j*.161]],soot)
  for(const d of [-117.02,-106.61,81.39]){
    for(let i=0;i<4;i++)b.box('sleeper',d+i*.558,0,-.214,2.784,.185,.197,tint(0x503e32,.88+.07*i))
  }
  // The smaller cabin projects beyond the Manhattan-bound platform.
  const x=-18.66
  tower(b,99.301,x,1.118,false)
  for(const k of directions)girder(b,95.71,102.69,x+k*1.217,.236,.226,1.25,iron)
  bent(b,101.986,x-1.139,x+1.139,ground,iron)
  for(const k of directions)b.box('column',101.986,x+k*1.139,-.739,.374,1.408,.456,iron)
}

function branch(b:Batch,s:OldEl){
  const {a,z,kind,ground}=s
  if(kind==='culver')return culver(b,s)
  if(kind==='bronx-park'){
    skeleton(b,a,z,-3.86,3.86,0x70452d,true)
    guard(b,a,-131,3.788,0x744435)
    for(const d of [a+.457,a+15.697,a+30.937])bent(b,d,-3.166,3.146,ground,0x744d39)
    // Deep laced outer girders on the abrupt end above Lebanon Street.
    for(let i=0;i<27;i++){
      const u=a+i*1.479
      for(const k of directions)b.rod('column',b.coord(u,3.843,-.879-k*.49),
        b.coord(u+1.479,3.843,-.879+k*.49),.046,i%6?redLead:oxide,.095)
    }
  }else if(kind==='ferry'){
    skeleton(b,a,z,-5.79,5.79,0x486359,true)
    guard(b,162.18,z,-5.724,post)
    for(const d of [176.62,191.86,207.1])bent(b,d,-4.597,4.597,ground-.46,iron)
    tower(b,199.86,-2.811,.265,true)
    for(const k of directions)girder(b,193.61,205.37,-2.811+k*1.79,-.201,.252,.29,iron)
    for(let i=0;i<19;i++)b.box('sleeper',191.71+i*.791,.2,-.253,1.403,.184,.736,i%3?0x6c5844:0x544634)
  }else if(kind==='liberty'){
    skeleton(b,a,z,-3.86,0,ash)
    skeleton(b,a,-196.85,0,3.86,ash)
    guard(b,a,-177.38,-3.798,post)
    bent(b,-212.52,-3.347,3.216,ground,ash)
    bent(b,-197.28,-3.347,3.216,ground,ash)
  }else{
    // Lexington Avenue only has the diagonal girders in the Broadway
    // structure itself. There is no surviving deck down the side street.
    skeleton(b,a,z,-1.93,1.93,0x633e2b)
    for(let j=0;j<4;j++)across(b,z-j*3.048,-2.034,4.33,-1.134,.449,.489,oxide)
  }
}

export function oldElevated(b:Batch,start:number,end:number){
  formerIrt(b,start,end)
  // Own an entire cut-off span in one streaming batch so a tile seam
  // cannot duplicate the tower, terminal bent or riveted end plates.
  for(const s of oldEls(b.course))if(s.d>=start&&s.d<end)
    b.onRail(s.frame,()=>branch(b,s))
}
