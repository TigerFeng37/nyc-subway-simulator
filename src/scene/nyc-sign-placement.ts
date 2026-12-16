import {atlasStops,outdoorLevelRise} from '../nyc-atlas.ts'
import {physicalNorth} from '../nyc-decks.ts'
import {stairLinks,isMatrix} from './nyc-sign-atlas.ts'
import {parkBlades} from './wtc-plan.ts'
import {stairs as williamStairs} from './wall-street-plan.ts'
import {passageBoard} from './nyc-sign-passages.ts'
import {landingConnection} from './union-gallery-layout.ts'
import {exitGuide,streetAt} from './nyc-sign-exits.ts'
import {finish,hasCenterPosts,sheltered,slope} from './outdoor-profile.ts'
import {terminalConcourse} from './nyc-terminal-plan.ts'
import {deepPlan} from './atlas-deep-layout.ts'
import {vaultHeight,vaultRise} from './atlas-vault.ts'
import {Matrix4,PlaneGeometry,Vector3} from 'three'
import type {Platform} from '../course.ts'
import {section} from '../union.ts'
import {type Batch,fitPanel,PI,HALF} from './geometry.ts'
import type {Deck,Opening,Rect} from './nyc-bay.ts'
import type {FareHall} from './fare-control.ts'
import {lorimerEntries} from './canarsie-layout.ts'
import {sharedIsland,signData,stepFree} from './nyc-sign-content.ts'
import {rise as galleryRise,secondAvenue,sharedPlan} from './atlas-sas-layout.ts'
import {clockRows} from './nyc-sign-clocks.ts'
import {atPlaza,plazaBoarding,plazaLift,plazaSides} from './nyc-sign-plaza.ts'
import {lexingtonWalk,rooseveltExit,sasDirections,sasExit,sasStairs} from './nyc-sign-sas.ts'
import {informationPair} from './nyc-sign-information.ts'
import {boardingArea,chooseTrack,clearance,doNotEnter,gateArrow,heraldApproach,heraldSquare,movingCard,movingWarning,noExit,plate,
  serviceWidth,suspendedName,timesSquare,towardExit,towardTransfer,zebra} from './union-signs.ts'

const bay=4.572
const frame=0x212324,cast=0x3c4040,rubber=0x131619
const panel=new PlaneGeometry()

// Keep the face and housing on a single tangent. An offset in chainage
// shifts less than the cabinet depth on the concave side of a tight curve.
export function flushPanel(b:Batch,key:string,d:number,x:number,y:number,w:number,h:number,offset:number){
  const p=b.frame(d),center=b.coord(d,x,y)
  const matrix=new Matrix4().makeRotationY(p.yaw+(offset<0?0:PI))
  matrix.scale(new Vector3(w,h,1))
  matrix.setPosition(center.x+p.dx*offset,center.y,center.z+p.dz*offset)
  b.add(panel,fitPanel(b,key,w,h),matrix,0xffffff)
}

// A station ID is read by a rider walking along the platform. Mount
// both pans on the ends of the post, normal to the local track tangent.
// Offset from one frame so the back of a curved-platform plate stays
// parallel to its opposite face, even on the inside of the Lexington curve.
export function postPair(b:Batch,key:string|((end:number)=>string),d:number,x:number,y:number,
                         depth:number,width=.324,h=width){
  const at=b.coord(d,x,y),p=b.frame(d)
  for(const k of [-1,1]){
    const back=k*(depth/2+.009)
    b.block('rubber',at.x+p.dx*back,at.y,at.z+p.dz*back,width+.009,h+.009,.024,rubber,p.yaw)
    flushPanel(b,typeof key==='string'?key:key(k),d,x,y,width,h,k*(depth/2+.026))
  }
}

// The caller passes the signed-bay index so the names alternate even
// when every other structural post is bare.
export function postNotices(b:Batch,deck:Deck,d:number,x:number,f:number,i:number,depth=.325){
  const {panels,uptown,left,right,opposite}=deck
  const id=i%2&&panels.alternatePole?panels.alternatePole:panels.pole
  postPair(b,id,d,x,f+1.65,depth)
  if(uptown||b.course.nearestScenery?.(deck.d)?.nyc?.id!=='635')return
  const track=x>(left+right)/2?1:-1
  const local=(track>0)!==opposite
  if(i%4!==(local?1:2))postPair(b,k=>movingCard(b,-k*track),d,x,f+1.30,depth)
}

type Location={
  d:number;x:number;width:number;height:number;roof:number;floor:number;span?:number;stem?:number
  lift?:(d:number,x:number)=>number
  clearance?:number
}

// NYCT Sign Manual §§4.8, 4.15–17. The 1½″ rail and ⅛″ rule are part
// of the face. The black pan returns at the edges without a raised lip.
const inch=.0254,foot=12*inch,blade=13.625*inch
// Preserve a small stand-off after Float32 matrix rounding, even on
// the far end of a 40 km alignment.
const pan=1.625*inch,skin=pan/2+.005,setback=16*inch
const wayfinding=7*foot,primary=8*foot
function hangerOffsets(w:number,stem?:number){
  if(stem!==undefined)return [-stem,stem]
  // Two hangers, 5′ on center, up to a 10′ sign. Add a hanger for
  // each additional 5′, keeping ≥ 6″ between the ends and the tubes.
  const intervals=Math.max(1,Math.ceil(w/(5*foot)-1-1e-6))
  const step=Math.min(5*foot,(w-foot)/intervals)
  return Array.from({length:intervals+1},(_,i)=>(i-intervals/2)*step)
}

function suspended(b:Batch,at:Location,parallel:boolean){
  const {d,x,width:w,height:h,roof,floor,lift,span}=at
  const top=floor+(at.clearance??(parallel?2.28:2.22))+h
  const level=top-h/2
  b.box('rubber',d,x,level,parallel?pan:w,h,parallel?w:pan,frame)
  if(span&&!parallel)b.box('column',d,x,roof,span,.081,.099,cast)
  const p=b.frame(d)
  for(const v of hangerOffsets(w,at.stem)){
    // Sample the soffit at each support, but build on a single tangent.
    // Resampling the panel itself would bend longer signs at Union Sq.
    const u=parallel?x:x+v,t=parallel?v:0
    const block=(key:string,x:number,y:number,w:number,h:number,length:number,color:number)=>{
      const pt=b.coord(d,x,y)
      b.block(key,pt.x+p.dx*t,pt.y,pt.z+p.dz*t,w,h,length,color,p.yaw)
    }
    const crown=roof+(lift?.(d+t,u)??0)
    if(span&&parallel){
      // A short arm reaches the edge light channel. Longer crossbeams
      // tie into both rows of steel below the Union Square gallery.
      const offset=Math.abs(span)<1?span/2:0
      block('column',x+offset,crown,Math.abs(span)+.042,.061,.067,cast)
    }
    const cap=crown-(span?(parallel?.0305:.0405):0)
    if(cap<=top)continue
    block('column',u,(cap+top)/2,inch,cap-top,inch,frame)
    block('steel',u,cap-.15625*inch,(parallel?6:3)*inch,.3125*inch,(parallel?3:6)*inch,frame)
  }
  return level
}

// Read the two faces of a transverse sign from opposite ends of the aisle.
// Only the recessed countdown cabinets have bezels, a yoke and wiring.
export function across(b:Batch,at:Location,front:string|undefined,back:string|undefined,clock=false){
  const {d,x,width:w,height:h,roof:y,floor:f}=at
  if(!clock){
    const mid=suspended(b,at,false)
    if(front)flushPanel(b,front,d,x,mid,w,h,-skin)
    if(back)flushPanel(b,back,d,x,mid,w,h,skin)
    return
  }
  const level=f+2.30+h/2,depth=.177,rim=.063
  b.box('rubber',d,x,level,w+rim*2,h+rim*2,depth,rubber)
  if(at.span)b.box('column',d,x,y,at.span,.081,.099,cast)
  const tops:number[]=[]
  for(const k of [-1,1]){
    const edge=x+k*(w*.5+rim*.54)
    const face=k<0?front:back
    if(face)flushPanel(b,face,d,x,level,w,h,k*(depth*.5+.004))
    b.box('steel',d,edge,level,rim*.85,h+2*rim,depth+.021,frame)
    b.box('steel',d,x,level+k*(h*.5+rim*.55),w+rim*2,rim*.9,depth+.015,frame)
    const u=x+k*(at.stem??w*.295),top=level+h/2+rim
    const crown=y+(at.lift?.(d,u)??0)
    tops.push(crown)
    b.box('column',d,u,(crown+top)/2,.045,crown-top,.048,cast)
    b.box('steel',d,u,crown-.035,.143,.07,.125,frame)
    b.box('column',d,edge,level,.09,.17,.219,cast)
    b.pole('steel',d,u,top+.036,.045,.068,frame)
  }
  const yoke=Math.min(...tops)-.16
  b.box('column',d,x,yoke,w*.6,.041,.051,frame)
  const start=level+h*.5
  b.rod('rubber',b.coord(d,x-w*.12,yoke),b.coord(d-.04,x-w*.24,start+.062),.014,rubber)
  for(const k of [-1,1])b.box('light',d+k*.101,x,level+h*.5+rim*.51,.015,.009,.013,0x4ec782)
}

// Boarding information faces the waiting passenger. Station names
// read from both tracks. The conductor's marker faces the train only.
export function along(b:Batch,at:Location,key:string,facing:number,reverse=false){
  const {d,x,width:w,height:h}=at
  const mid=suspended(b,at,true)
  b.face(key,d,x+facing*skin,mid,w,h,facing*HALF)
  if(reverse)b.face(key,d,x-facing*skin,mid,w,h,-facing*HALF)
}

function outdoor(id:string){
  return atlasStops[id].structure!=='Subway'
}

function underCover(b:Batch,id:string,deck:Deck,d:number,pad=0){
  if(!outdoor(id))return true
  const ctx={id,deck,north:physicalNorth(b.course,id)}
  return sheltered(ctx,d-pad)&&sheltered(ctx,d+pad)
}

type Run={at:number;width:number}

// The light channels follow the top of the edge strip. Attach to the
// actual rail in each section, or directly to the slab where there is none.
function edgeMount(b:Batch,id:string,deck:Deck,y:number,s:number,bounds:ReturnType<typeof section>){
  const arm=(height:number,rail:number)=>({roof:y+height,span:s*(rail-setback)})
  if(id==='111'||id==='112')return (at:number)=>
    Math.abs(at-deck.d)<47.3?arm(1.105,.457):arm(-.466,.457)
  if(id==='110'||id==='231')return ()=>arm(-.436,.457)
  if(id==='A05'||id==='A06')return ()=>arm(-.688,.314)
  if(id==='B06')return ()=>arm(-.26,.252)
  if(id==='B08')return ()=>({roof:y-.297})
  if(secondAvenue(id))return ()=>({roof:y-.344})
  if(id==='F12'){
    const x=s>0?deck.left+.193:deck.right-.193
    return (at:number)=>arm(deck.level===1?-.385:vaultHeight(id,bounds,at,x)-.095,.193)
  }
  if(id==='R15')return ()=>({roof:y-.28})
  if(outdoor(id)){
    if(id==='H03'){
      const style=finish({id,deck,north:physicalNorth(b.course,id)})
      const x=s>0?deck.left+.569:deck.right-.569
      return ()=>arm(slope({deck,y},style,x)-y-.09,.569)
    }
    if((id==='718'||id==='R09')&&deck.level===1)return ()=>arm(-.227,.504)
    return ()=>arm(-.344,.59)
  }
  return ()=>arm(-.382,.57)
}

// At Queensboro Plaza the elevator approach plates hang 2½ bays to
// either side of the car. Keep them clear of the parallel service signs.
function liftBay(shafts:Opening[],d:number,north:number){
  const car=shafts.find(q=>q.opening==='both')
  return car?Math.round(((car.a+car.z)/2-d)*north/bay):undefined
}

// Both Queensboro lines share the same cabinets. Below the elevated
// platform, the second set of wells takes the east clock's usual bay.
const plazaClocks=(deck:Deck)=>[-5.5*bay,(deck.level===1?12.5:7.5)*bay]

function edgeBoards(b:Batch,deck:Deck,id:string,f:number,y:number,shafts:Opening[],gates:FareHall[],
                    bounds:ReturnType<typeof section>,uprights:Rect[]){
  const {a,z,d,panels,uptown,opposite,left,right,island,inward}=deck
  const paired=id==='635'&&!uptown
  const north=physicalNorth(b.course,id)
  const localRight=panels.plan?.firstRight??(sharedIsland(id)?b.course.dir>0:!opposite)
  // On a single-sided island there is no train on the unused edge.
  const sides=!island?[inward]:panels.plan?.kind==='single'?[localRight?-1:1]:[1,-1]
  const faces=sides.map(s=>{
    const key=!island||(s<0)===localRight?panels.local:panels.express
    return {s,key,width:serviceWidth(b,key)}
  })
  const specials:(Run&{height:number})[]=[]
  const extra=(offsets:number[],width:number,height:number)=>{
    for(const offset of offsets)specials.push({at:d+north*offset,width,height})
  }
  // Long exit signs span a clear bay on the passenger side of the
  // header. Centering on a post hides the transfer bullets from the aisle.
  if(id==='R17')extra([-10.5,1.5,8.5].map(v=>v*bay),13*foot,blade)
  if(id==='R16')extra([-3.5,3.5,10.5].map(v=>v*bay),13.5*foot,blade)
  // Warnings face both moving edges in the open spans between posts.
  if(paired)extra([-16.5,-11.5,-8.5,-4.5,1.5,3.5,7.5,11.5,15.5].map(v=>v*bay),1.984,.397)

  // NYCT §1.12 puts track information parallel to each boarding edge
  // at the foot of an up stair, head of a down stair and direct entry.
  // Cluster adjoining escalators; an elevator can share the same sign.
  const wanted=gates.map(q=>(q.a+q.z)/2)
  for(const q of shafts){
    const path=(q.ascent??0)*(q.opening==='down'?-1:1)
    if(!path||q.ramp||q.z-q.a<3.1)wanted.push((q.a+q.z)/2)
    else wanted.push((path>0?q.a:q.z)-path*bay/2)
  }
  const width=Math.max(...faces.map(q=>q.width)),pad=width/2+.35
  const fixed:Run[]=[...specials,{at:d,width:1.525}]
  if(atPlaza(id))for(const offset of plazaClocks(deck))fixed.push({at:d+north*offset,width:1.49})
  const available:number[]=[]
  const bridge=id==='111'||id==='112'
  const breaks=bridge?deepPlan(b)?.landings:undefined
  const elevator=atPlaza(id)?liftBay(shafts,d,north):undefined
  // Center signs in the same structural bays on either run. Reserve
  // the marker, the moving-platform warnings and major transfers first.
  const count=Math.ceil((z-a)/(2*bay))
  for(let i=-count;i<count;i++){
    const at=d+north*(i+.5)*bay
    if(at<a+pad||at>z-pad||!underCover(b,id,deck,at,pad))continue
    if(fixed.some(q=>Math.abs(q.at-at)<q.width/2+pad))continue
    // Queensboro Plaza has separate blue aisle signs for each edge.
    if(atPlaza(id)&&Math.abs(Math.abs(at-d)-2.5*bay)<pad)continue
    if(elevator!==undefined&&Math.abs(Math.abs(i+.5-elevator)-2.5)*bay<pad)continue
    if(bridge&&(Math.abs(Math.abs(at-d)-47.3)<pad||
      id==='111'&&Math.abs(at-d+39.32*north)<pad+1.18||
      breaks?.some(q=>at>q.a-pad&&at<q.z+pad)))continue
    available.push(at)
  }
  // The escalator banks at Lexington / 63 St leave a short landing
  // between the final half-bay and the end wall.
  if(id==='B08')for(const end of [a+pad,z-pad]){
    if(shafts.some(q=>Math.min(Math.abs(q.a-end),Math.abs(q.z-end))<3.3))
      available.push(end)
  }
  // The closest bay can coincide with the post holding up a stair
  // header or with a lift enclosure. Prefer the adjoining clear bay.
  // At Stillwell the steel ribs sit on half-bays, unlike the I-beams
  // at most underground stations.
  // On side platforms only posts between the boarding edge and the
  // standing passenger obscure the legend. A Help Point against the
  // back wall is behind the reader.
  const posts=island?uprights:uprights.filter(q=>(inward>0?q.l-left:right-q.r)<2.48)
  const clearsPosts=(v:number,w:number)=>posts.every(q=>v<q.a-w/2||v>q.z+w/2)
  const free=available.filter(v=>clearsPosts(v,width))
  const choices=free.length?free:available
  const clear=new Set(choices.filter(v=>shafts.every(q=>v<q.a-.8||v>q.z+.8)))
  const positions:number[]=[]
  function near(target:number,spacing:number){
    const score=(v:number)=>Math.abs(v-target)+(clear.has(v)?0:bay*(island?2.1:3.25))
    const at=choices.reduce<number|undefined>((best,v)=>
      best===undefined||score(v)<score(best)-.0001?v:best,undefined)
    if(at!==undefined&&positions.every(u=>Math.abs(u-at)>spacing))positions.push(at)
  }
  for(const target of wanted.sort((a,b)=>(a-b)*north))near(target,bay*2.1)
  // Sign the far sheltered end of a long, single-entry platform and
  // both canopies where the centre has no cover (e.g. Broad Channel).
  for(const end of [d-north*(z-a)*.35,d+north*(z-a)*.35])near(end,14*bay)
  if(panels.plan?.kind==='single'&&positions.length===1){
    near(d+Math.sign(d-positions[0])*(z-a)*.3,2*bay)
  }
  // A narrow aisle leaves little room to step back from a stair post
  // or lift jamb. With no spare bay, slide the hangers up to two feet along
  // the rail. Allow a foot at each post and reflow a long sign to fit.
  const runs=positions.map(v=>{
    const centered={at:v,width}
    if(!island||clear.has(v))return centered
    const end=shafts.filter(q=>Math.min(q.l-left,right-q.r)<5*foot)
      .flatMap(q=>[q.a,q.z]).find(u=>Math.abs(v-u)<.8)
    if(end===undefined)return centered
    const slide=Math.abs(v-end)<.4?2*foot:1.5*foot
    const at=v+Math.sign(v-end)*slide
    const w=Math.min(width,bay-2*(foot+slide)),margin=w/2+.35
    if(at<a+margin||at>z-margin||!underCover(b,id,deck,at,margin)||!clearsPosts(at,w))return centered
    if(fixed.some(q=>Math.abs(q.at-at)<q.width/2+margin))return centered
    return {at,width:w}
  })
  for(const {s,key,width} of faces){
    const edge=s>0?left:right
    const x=edge+s*setback
    const mount=edgeMount(b,id,deck,y,s,bounds)
    const point=(at:number,width:number,height:number)=>({
      d:at,x,width,height,floor:f,clearance:7.5*foot,...mount(at)
    })
    for(const q of runs)along(b,point(q.at,Math.min(q.width,width),blade),key,s)
    for(const q of specials){
      const face=paired?movingWarning(b):id==='R17'?heraldSquare(b,s===-b.course.dir):timesSquare(b,s===-b.course.dir)
      const fixture:Location=point(q.at,q.width,q.height)
      if(!paired){
        fixture.x=edge+s*(bounds.site.inset+.12)
        fixture.span=edge+s*.57-fixture.x
      }
      along(b,fixture,face,s)
    }
    // Centre-car conductor's position. The striped side faces the train.
    const stripe=point(d,1.525,.19)
    if(underCover(b,id,deck,d,.77))along(b,stripe,zebra(b),-s)
    else{
      // A freestanding marker sits on a short pair of independent posts.
      const mid=edge+s*.78
      for(const k of [-1,1]){
        b.pole('column',d+k*.59,mid,f+1.17,.029,2.34,cast)
        b.pole('steel',d+k*.59,mid,f+.049,.084,.098,frame)
      }
      b.box('column',d,mid,f+2.3,.063,.215,1.55,frame)
      b.face(zebra(b),d,mid-s*.036,f+2.3,1.525,.19,-s*HALF)
    }
    // Mirror the end railings built by NYCPlatform.ends(). The outdoor
    // and Union Square railings carry their own warnings.
    if(id!=='635'&&!outdoor(id)&&!(id==='L20'&&deck.level===0)){
      for(const end of [a,z]){
        if(b.course.line.nyc&&terminalConcourse(b.course,end))continue
        if(id==='230'&&(d-end)*b.course.dir>0)continue
        const k=end===a?1:-1,stub=id==='L01'&&k===b.course.dir
        const u=edge+s*(stub?.983:.333),at=end+k*.172
        // Stand a 15″ × 17⅝″ placard clear of the tunnel bent.
        for(const h of [.715,.937])b.box('steel',end+k*.088,u,f+h,.042,.032,.174,cast)
        b.box('paint',at,u,f+.826,.386,.453,.025,cast)
        flushPanel(b,doNotEnter(b),at,u,f+.826,15*inch,17.625*inch,k*.018)
      }
    }
  }
  return [...specials,...runs]
}

function betweenTracks(b:Batch,st:Platform){
  const {a,z,rails}=section(st),mid=(rails[1]+rails[2])/2
  const key=clearance(b)
  // Align with the 5-foot intermediate columns in NYCPlatform.soffit().
  for(let d=a+.43;d<z;d+=1.524){
    for(const k of [-1,1])b.face(key,d,mid+k*.137,.721,.216,1.437,k*HALF)
  }
}

// Keep the clear space over shafts and across the 635 fans. Prioritise
// actual transfer and gate positions over the approximate clock spacing.
// No layout choices depend on consist length or the active camera.
export function placeSigns(b:Batch,st:Platform,deck:Deck,openings:Opening[],f:number,y:number,halls:FareHall[]=[],blocks:Rect[]=[]){
  const {d,left,right,a,z,inward,island,panels,uptown,opposite}=deck
  const id=st.nyc!.id,dir=-physicalNorth(b.course,id)
  const center=(left+right)/2
  const bounds=section(st),{inset,noPosts}=bounds.site
  const space=island?right-left-2*inset-.5:right-left-(noPosts?.6:inset+.56)
  const x=island||noPosts?center:center+inward*inset/2
  const shafts=openings.filter(q=>q.l<right&&q.r>left)
  const secondAv=secondAvenue(id)
  const bridge=id==='111'||id==='112'
  const clearance=secondAv||id==='B06'?8:1.63
  const rear=inward>0?right:left
  // Fort Hamilton's former Manhattan platform control is gated shut.
  const gates:(FareHall&{routes?:string})[]=id==='F26'&&uptown?[]:halls.filter(q=>q.x===rear&&!(id==='104'&&q.street==='231 St'))
  // At Lorimer the ramp, stair and lift occupy rooms behind the platform
  // wall. Sign the two openings into those rooms, not the shafts within.
  if(id==='L10')for(const west of [false,true]){
    const portal=d-dir*(west?lorimerEntries.west:lorimerEntries.east)
    const half=lorimerEntries.width/2
    gates.push({a:portal-half,z:portal+half,x:rear,s:-inward,
      street:west?'Union Av & Metropolitan Av':'Lorimer St & Metropolitan Av',
      lift:west?undefined:uptown?'EL777':'EL778',routes:west?'G':undefined})
  }
  const uprights=blocks.filter(q=>q.l<right&&q.r>left&&q.z-q.a<.55&&q.r-q.l<.55)
  const edgeSigns=edgeBoards(b,deck,id,f,y,shafts,gates,bounds,uprights)
  const clearEdge=(v:number)=>edgeSigns.every(q=>Math.abs(v-q.at)>q.width/2+.5)
  const first=d-Math.floor((d-a)/bay)*bay
  const slots:number[]=[]
  // Keep signs clear of central windbreaks, rooms and narrow uprights.
  // Benches and bins can sit beneath a suspended station name.
  const enclosures=blocks.filter(q=>q.l<center+.12&&q.r>center-.12&&
    (q.z-q.a>primary+.25||q.z-q.a<.42&&q.r-q.l<.42))
  const overlook=id==='R16'?74.51:id==='R11'?63:undefined
  for(let i=0,u=first+bay/2;u<z-2;i++,u+=bay){
    if(!underCover(b,id,deck,u,1.25)||enclosures.some(q=>u>q.a-primary/2&&u<q.z+primary/2))continue
    if(id==='635'&&i%5===3)continue
    const offset=(d-u)*dir
    if(id==='A05'&&Math.abs(offset-32)<16||id==='A06'&&Math.abs(Math.abs(offset)-72)<12)continue
    // Leave an extra half a longitudinal plate beyond the balcony rim.
    if(overlook&&Math.abs((d-u)*dir-overlook)<8.2)continue
    if(id==='R14'&&!uptown&&(d-u)*dir< -79.6)continue
    if(id==='L10'&&gates.some(q=>u>q.a-3&&u<q.z+3))continue
    if(!shafts.some(q=>u>q.a-clearance&&u<q.z+clearance))slots.push(u)
  }
  const occupied:number[]=id==='228'?parkBlades.map(offset=>d-dir*offset):[]
  function reserve(wanted:number,within=15,choices=slots,gap=bay*1.1){
    const candidates=choices.filter(v=>Math.abs(v-wanted)<=within&&occupied.every(u=>Math.abs(v-u)>gap))
    // When two bays serve the same approach, keep the aisle sign out
    // of the sightline to the parallel service sign across the platform.
    const score=(v:number)=>Math.abs(v-wanted)+(clearEdge(v)?0:bay*1.1)
    const best=candidates.sort((a,b)=>{
      const difference=score(a)-score(b)
      return Math.abs(difference)>.0001?difference:(a-b)*dir
    })[0]
    if(best!==undefined)occupied.push(best)
    return best
  }
  const site={id,deck,north:-dir}
  const shelter=outdoor(id)?finish(site):undefined
  const centerPosts=hasCenterPosts(site)||['R27','R29','L17','A07','A15','A31'].includes(id)
  const plaza=(id==='718'||id==='R09')&&deck.level===1
  const lift=plaza?()=>.089:shelter&&shelter.roof!=='shed'?(_d:number,u:number)=>{
    const glass=id==='M08'||id==='H11'?.8:shelter.roof==='glass'?.431:0
    return slope({deck,y},shelter,u)-y+(Math.abs(u-center)<glass?.136:0)
  }:vaultRise(id)?(at:number,u:number)=>vaultHeight(id,bounds,at,u,physicalNorth(b.course,id)):undefined
  const ceiling=id==='R11'?.582:id==='R16'?1.088:id==='R15'?-.28:id==='L20'&&deck.level===0?.116:0
  const mount=id==='635'?{floor:f,roof:y-.258,span:right-left-2*inset}:
    id==='D43'?{floor:f,roof:y+.05,span:3.65}:
    {floor:f,roof:y+ceiling,lift}
  const location=(at:number,w:number,aspect:number)=>{
    // Place transverse lettering over the aisle rather than directly
    // behind a single row of columns. Two vaulted ends use that row only
    // for the last few bays, leaving the main chamber open.
    const inEnd=Math.min(at-a,z-at)<(id==='613'?26:id==='A55'?24:0)
    const shift=centerPosts||inEnd
    const aisle=(right-left)*.5
    const width=Math.min(w,space,shift?aisle-(island?.97:.56):Infinity)
    const atX=shift?center+(island?dir:inward)*(aisle*.5-(island?.17:0)):x
    return {...mount,d:at,x:atX,width,height:width/aspect,clearance:7*foot}
  }
  const way=(at:number)=>location(at,wayfinding,wayfinding/blade)
  // A single stair can serve both a transfer and fare control. Only use a
  // transfer-only approach where another stair already has an exit header.
  const hasExit=shafts.some(q=>q.entry!==false&&!!q.rise&&!landingConnection(b,q))
  const streetAhead=(mouth:Opening)=>{
    if(!panels.plan)return panels.exit
    const offset=(d-(mouth.a+mouth.z)/2)*dir
    if(id==='228')return offset>0?gateArrow(b,'Church St & Park Place',0,false,'ACERW'):
      gateArrow(b,'Broadway & Park Place',0,false)
    if(id==='229')return offset< -37?gateArrow(b,'John St & William St',0,false):
      gateArrow(b,'Fulton St & William St',0,false,'ACJZ45')
    if(id==='230'){
      const q=williamStairs.find(q=>Math.abs(q.v-offset)<.1)
      if(q)return gateArrow(b,q.sign,0,false,'',q.detail)
    }
    if(id==='128'){
      const street=offset< -25?'32 St • Penn Station':offset>47?'34 St & 7 Av':'33 St • LIRR'
      return gateArrow(b,street,0,offset>=-25&&offset<=47,island?'1':'23')
    }
    if(id==='A28'){
      if(offset< -47)return gateArrow(b,'33 St • Penn Station',0,false)
      const north=offset>46
      return north?towardTransfer(b,'35 St',island?'CE':'A'):
        gateArrow(b,'34 St & 8 Av',0,true,island?'CE':'A')
    }
    if(id==='B06')return rooseveltExit(b)
    if(id==='B16')return offset<0?gateArrow(b,'New Utrecht Av & 62 St',0,true,'N'):
      gateArrow(b,'New Utrecht Av & 60 St',0,false)
    if(id==='N04')return offset>0?gateArrow(b,'New Utrecht Av & 62 St',0,true,'D'):
      gateArrow(b,'15 Av & 63 St',0,false)
    // Court Square's two eastern 53 Street Line stairs join the same
    // transfer hall. The far western stair serves 21 Street only.
    if(id==='F09')return offset>0?gateArrow(b,'44 Dr & 23 St',0,false,'G7'):
      gateArrow(b,'44 Dr & 21 St',0,false)
    if(id==='719')return gateArrow(b,'23 St & Jackson Av',0,false,'EFG')
    if(id==='G22')return offset< -56?gateArrow(b,'23 St & Jackson Av',0,false,'7'):
      offset< -6?towardTransfer(b,'Court Sq–23 St','EF'):gateArrow(b,'Jackson Av & Thomson Av',0,false,'EF7')
    // A continuous paid mezzanine connects both ends of the Jackson
    // Heights platforms. The Q70 stops by the central bus terminal.
    if(id==='G14'||id==='710')return gateArrow(b,streetAt(id,offset),0,false,
      id==='710'?'EFMR':'7',exitGuide(id,offset))
    if(id==='D11')return offset>15?gateArrow(b,'E 161 St & Walton Av',0,false):
      gateArrow(b,'E 161 St & River Av',0,false,'4',exitGuide(id,offset))
    if(id==='236')return gateArrow(b,'Bergen St & Flatbush Av',0,false)
    if(id==='241')return gateArrow(b,'President St & Nostrand Av',0,false)
    if(id==='237')return gateArrow(b,'Grand Army Plaza & Flatbush Av',0,false)
    if(id==='238')return gateArrow(b,'Eastern Pkwy & Brooklyn Museum',0,false)
    if(id==='239')return offset>45?towardTransfer(b,'Franklin Av Shuttle','S'):
      gateArrow(b,'Franklin Av & Eastern Pkwy',0,false)
    if(id==='D26')return gateArrow(b,offset<0?'Lincoln Rd':'Flatbush Av & Ocean Av',0,false,uptown?'':'S')
    if(id==='S03')return gateArrow(b,'Park Pl & Prospect Pl',0,false)
    if(id==='S04')return gateArrow(b,'Eastern Pkwy',0,false,uptown?'':'2345')
    if(id==='412')return offset>26?gateArrow(b,'Macombs Rd & Jerome Av',0,false):
      gateArrow(b,'E 170 St & Jerome Av',0,true)
    if(id==='413')return gateArrow(b,'E 167 St & River Av',0,false)
    if(id==='414')return offset< -39?gateArrow(b,'Yankee Stadium',0,false,'',['Event exit only']):
      gateArrow(b,'E 161 St & River Av',0,false,'BD',exitGuide(id,offset))
    // On the Culver platforms the eastern descent reaches only the
    // Manhattan-bound R. The west stairs serve the Bay Ridge platform.
    if(id==='F23')return gateArrow(b,'10 St & 4 Av',0,false,'R',
      offset< -67?['Manhattan']:['Bay Ridge'])
    if(id==='R33')return offset< -64?gateArrow(b,'10 St & 4 Av',0,false,'FG'):
      gateArrow(b,'9 St & 4 Av',0,false)
    if(id==='R27')return offset<0?gateArrow(b,'Whitehall St & Water St',0,false,'1',exitGuide(id,offset)):
      gateArrow(b,'Whitehall St & Stone St',0,false)
    // At West 8 Street the exit back to the aquarium runs via the
    // lower Culver deck. Only its Manhattan side has an east entrance.
    if(id==='D42'&&mouth.rise===outdoorLevelRise(id)){
      if(deck.level===1)return towardTransfer(b,uptown?'Manhattan':'Coney Island','Q')
      const end=uptown&&offset>15?85:-69
      return gateArrow(b,streetAt(id,end),0,false,'F',exitGuide(id,end))
    }
    // West 4 St's exit gates are on the A/C/E level. Both the direct
    // escalator and the flights via the intermediate hall reach it.
    if(id==='A32'&&(mouth.rise===5.15||mouth.rise===9.5))
      return towardTransfer(b,'6 Avenue','BDFM')
    if(id==='D20'&&(mouth.rise===4.35||mouth.rise===9.5))
      return gateArrow(b,streetAt(id,offset),0,false,'ACE')
    // These stairs join the stacked islands, including when we are on
    // the other landing of a trip started on the opposite floor.
    if(mouth.rise===5.7||id==='232'&&mouth.rise===5.24){
      const toUpper=deck.level===1
      if(id==='B08')return towardTransfer(b,deck.level===1?'Downtown &|Brooklyn':'Uptown &|Queens','MQ')
      if(id==='D14')return towardTransfer(b,deck.level===1?'Downtown':'Uptown, The Bronx|& Queens','BDE')
      if(id==='F12')return towardTransfer(b,deck.level===1?'Downtown':'Queens','EF')
      if(id==='621')return towardTransfer(b,toUpper?'The Bronx':'Downtown &|Brooklyn','456')
      // At 86 St the two directions have separate paid areas. Passengers
      // above the express platforms reach the street beside the local.
      if(id==='626')return toUpper?gateArrow(b,streetAt(id,offset),0,false,'6'):
        towardTransfer(b,'Lexington Av|Express','45')
      if(['A18','A19','A20','A21','A22'].includes(id))
        return towardTransfer(b,toUpper?'Uptown &|The Bronx':'Downtown &|Brooklyn','BC')
      if(id==='248'||id==='249'||id==='250')
        return towardTransfer(b,toUpper?'New Lots Av':'Manhattan',!toUpper&&id==='250'?'34':'3')
      if(id==='232')return towardTransfer(b,toUpper?'Manhattan':'Brooklyn',toUpper?'2345':'23')
      if(id==='L20')return towardTransfer(b,toUpper?'Canarsie':'Manhattan','L')
    }
    const destination=landingConnection(b,mouth)
    const guide=exitGuide(id,offset,uptown)
    const street=streetAt(id,offset,b.course.line.code.slice(3),uptown,mouth.z-mouth.a<3.1)
    const lift=stepFree(id,uptown)&&shafts.some(q=>(q.ramp||q.z-q.a<3.1)&&Math.abs(q.a-mouth.a)<19)
    if(destination){
      const {name,routes}=passageBoard(destination)
      if(!hasExit||guide)return gateArrow(b,street,0,lift,routes,guide)
      return towardTransfer(b,name,routes)
    }
    return gateArrow(b,street,0,lift,stairLinks(panels.plan),guide)
  }

  if(id==='635'&&!opposite)betweenTracks(b,st)
  if(id==='B08'){
    const elevator=shafts.find(q=>q.z-q.a<3.1)
    if(elevator)for(const side of [-1,1]){
      const at=(elevator.a+elevator.z)/2
      const edge=side>0?elevator.r:elevator.l
      const mid=f+1.57
      for(const h of [-.28,.28])b.box('steel',at,edge+side*.036,mid+h,.094,.068,.091,cast)
      b.box('rubber',at,edge+side*.083,mid,.023,.805,.724,rubber)
      b.face(lexingtonWalk(b),at,edge+side*.099,mid,.71,.79,side*HALF)
    }
  }
  if(secondAv||id==='B06')for(const {lip:at,dir:up,head,l,r} of sharedPlan(b).wells){
    if(r<left||l>right)continue
    if(id==='B06'){
      const exit=rooseveltExit(b),width=2.56
      across(b,{d:at,x:(l+r)/2,width,height:width*264/1008,roof:y,floor:f+.19},
        up>0?exit:panels.stairReturn(true),up>0?panels.stairReturn(false):exit)
      continue
    }
    const offset=dir*(d-head)
    const width=4.83,height=width*212/1872
    const title=sasExit(b,id,offset),reverse=sasDirections(b,id,up===dir,true)
    across(b,{d:at,x:center,width,height,roof:y,floor:f+.21},up>0?title:reverse,up>0?reverse:title)
    const level=f+2.43+height/2
    const sx=center+up*width*.022
    b.box('rubber',at,sx,level,1.59,.496,.201,rubber)
    for(const face of [-1,1]){
      const clock=face<0?panels.clock:panels.clockReverse
      flushPanel(b,clock+'-led',at,sx,level,1.517,.379,face*.103)
      for(const i of [-1,1])b.box('steel',at+face*.1,sx+i*.777,level,.033,.477,.012,cast)
    }
    const down=sasStairs(b,id),out=gateArrow(b,streetAt(id,offset),0,false)
    across(b,{d:head-up*1.21,x:center,width:3.59,height:.514,roof:f+(id==='Q05'?8.55:10.4),
      floor:f+galleryRise,stem:.86},up>0?out:down,up>0?down:out)
  }
  for(const gate of gates){
    if(id==='L10'||bridge||gate.passage&&['103','104','106','107','108','423','128','A28'].includes(id))continue // dedicated signs at the opening
    if(id==='124'&&gate.passage&&(gate.a+gate.z-2*d)*dir>0)continue // signed underpass, 65 Street
    const middle=(gate.a+gate.z)/2
    // Keep the perpendicular blade clear of Bergen Street's exit
    // header over the middle of each tripod bank.
    const places=id==='236'?slots.filter(s=>Math.abs(s-middle)>1.78):slots
    const v=reserve(middle,(gate.z-gate.a)/2-.3,places)
    if(v===undefined)continue
    const guide=exitGuide(id,(d-(gate.a+gate.z)/2)*dir)
    const side=(s:number)=>gateArrow(b,gate.street,s,!!gate.lift,gate.routes,guide)
    across(b,way(v),side(inward),side(-inward))
  }
  // A transverse cabinet can hide part of a service panel on a narrow
  // deck. Prefer a separate bay, falling back only on short shelters.
  const clearSlots=slots.filter(clearEdge)
  const clocks=atPlaza(id)?plazaClocks(deck):
    id==='635'&&uptown?[-48,-2,69]:signData[id].clocks
  for(const offset of clocks){
    const target=d-dir*offset
    // At 59 St the paired Broadway stairs, underpass and express
    // escalators consume the usual clock bays on the local platforms.
    const v=reserve(target,22,clearSlots)??reserve(target,panels.plan||id==='629'?z-a:22)
    if(v===undefined)continue
    const led=isMatrix(id)
    const clock=location(v,led?1.93:1.49,1152/(led?228:276))
    if(secondAv)clock.x=center+Math.sign(v-d)*((right-left)*.5-1.58)
    across(b,clock,panels.clock,panels.clockReverse,true)
  }
  if(id==='R15'){
    informationPair(b,d-dir*32,rear,f,-inward,panels.clock,clockRows(id,uptown,0))
  }
  if(bridge)return
  // Keep sight lines to the combined exit / NEXT TRAIN signs clear.
  // Separate service direction blades belong at the ends of the cavern.
  if(secondAv){
    for(const target of [a+8,z-8]){
      const v=reserve(target,5)
      if(v!==undefined)across(b,location(v,3.86,1872/212),sasDirections(b,id,dir<0),sasDirections(b,id,dir>0))
    }
    return
  }
  if(island){
    const localRight=panels.plan?.firstRight??(sharedIsland(id)?dir>0:!opposite)
    if(id==='L01'){
      // The east stair joins the ramp. The shorter legacy service has
      // only the western bank, so check actual shafts on each side.
      const v=reserve(d+dir*22,12)
      if(v!==undefined){
        const east=shafts.some(q=>q.rise&&((q.a+q.z)/2-v)*dir>0)
        const other=east?panels.exit:noExit(b)
        across(b,way(v),dir>0?other:panels.exit,dir>0?panels.exit:other)
      }
    }
    // In the open part of the Bedford and Lex islands, through riders
    // see distinct cross streets and transfer groups in each direction.
    if(id==='L08'||id==='R11'||id==='R14'){
      const v=reserve(d,18)
      if(v!==undefined){
        const north=id==='L08'?gateArrow(b,'Bedford Avenue & North 7 Street',0,true):
          id==='R11'?gateArrow(b,'3 Avenue & 60 Street',0,false):panels.exit
        const south=id==='L08'?gateArrow(b,'Driggs Avenue & North 7 Street',0,false):
          id==='R11'?panels.exit:gateArrow(b,'55 Street & 7 Avenue',0,true)
        across(b,way(v),dir>0?south:north,dir>0?north:south)
      }
    }
    if(id==='R17'){
      // The elevator and both 34 St stair banks are north of this bay.
      const v=reserve(d+dir*11,14)
      if(v!==undefined){
        const north=heraldApproach(b),south=gateArrow(b,'32 St & Broadway',0,false,'BDFM',['PATH'])
        across(b,location(v,9*foot,9*foot/blade),dir>0?south:north,dir>0?north:south)
      }
    }
    if(id==='231'){
      const exit=gateArrow(b,'Clark Street & Henry Street',0,false,'',['St George Hotel'])
      for(const q of shafts){
        const k=q.ascent
        if(!k)continue
        const target=(k>0?q.a:q.z)-k*.945
        const v=reserve(target,.1,[target])
        if(v===undefined)continue
        const back=chooseTrack(b,id,uptown,k<0?localRight:!localRight,panels.plan)
        across(b,location(v,2.195,6.79),k>0?exit:back,k>0?back:exit)
      }
    }else if(panels.plan&&shafts.length&&!atPlaza(id)){
      const mouths=shafts.filter(q=>q.ramp||q.entry!==false)
      const v=mouths.length?reserve(d,(z-a)*.5,clearSlots):undefined
      if(v!==undefined){
        const front=mouths.filter(q=>q.a>v).sort((a,b)=>a.a-b.a)[0]
        const back=mouths.filter(q=>q.z<v).sort((a,b)=>b.z-a.z)[0]
        across(b,way(v),front?streetAhead(front):noExit(b),back?streetAhead(back):noExit(b))
      }
    }
    // Stair backs repeat the track choice. Keep standalone blades over
    // the open portions of an island, away from those same stair mouths.
    const targets=z-a<32*bay?[d]:[d-dir*(z-a)*.24,d+dir*(z-a)*.24]
    const open=clearSlots.filter(v=>shafts.every(q=>v<q.a-1.6*bay||v>q.z+1.6*bay))
    for(const target of targets){
      const v=reserve(target,6*bay,open)??reserve(target,5*bay,clearSlots)
      if(v===undefined)continue
      if(atPlaza(id)){
        const face=(east:boolean)=>plate(b,'outdoor-qbp-edges-'+[east,uptown].join('-'),
          1440,218,plazaSides(uptown,east))
        across(b,location(v,2.286,2.286/blade),face(dir<0),face(dir>0))
      }else across(b,location(v,primary,primary/blade),chooseTrack(b,id,uptown,localRight,panels.plan),chooseTrack(b,id,uptown,!localRight,panels.plan))
    }
    if(atPlaza(id)){
      // At Queensboro the blue boarding signs hang over their individual
      // aisles. Keep the red exit field over the street stair unobstructed.
      const north=-dir
      const carBay=liftBay(shafts,d,north)
      for(const side of [1,-1]){
        const seven=side===1
        const key=plate(b,'outdoor-qbp-boarding-'+(seven?'7':'NW'),1440,218,plazaBoarding(seven))
        const at={...mount,d:d-north*side*2.5*bay,x:center+north*side*1.567,
          width:1.193,height:.183,clearance:2.295}
        across(b,at,key,key)
        // EL479 links both islands and the mezzanine. Each approach
        // points to that lift from its own side of the car enclosure.
        if(carBay===undefined)continue
        const toward=north*side
        const liftSite={...mount,d:d+north*(carBay-side*2.5)*bay,x:center+toward*1.625,
          width:.691,height:.263,clearance:2.274}
        const h=suspended(b,liftSite,false)
        flushPanel(b,plate(b,'outdoor-qbp-lift',576,218,plazaLift),
          liftSite.d,liftSite.x,h,liftSite.width,liftSite.height,-toward*skin)
      }
    }else if(stepFree(id,uptown)){
      const v=reserve(d,25)
      if(v!==undefined){
        const key=boardingArea(b)
        across(b,location(v,1.53,864/168),key,key)
      }
    }
  }else{
    // Give the closest exit ahead on each face. A second street may be
    // at the other end (e.g. Waverly Pl and 8 St, or 22 St and 23 St).
    const access=[...gates,...shafts.filter(q=>q.ramp||q.entry!==false)]
    const ahead=(v:number,facing:number)=>{
      const distance=(q:typeof access[number])=>((q.a+q.z)/2-v)*facing
      const next=access.filter(q=>distance(q)>0).sort((a,b)=>distance(a)-distance(b))[0]
      if(!next)return noExit(b,id==='113'||id==='115')
      const offset=(d-(next.a+next.z)/2)*dir
      if('street' in next){
        if(panels.plan)return gateArrow(b,next.street,0,!!next.lift,next.routes,exitGuide(id,offset))
        if(id==='R23')return panels.exit
        if(id==='L06')return gateArrow(b,'14 Street & Avenue A',0,true)
        if(id==='L10')return next.routes?towardTransfer(b,'Metropolitan Av|Crosstown',next.routes):
          gateArrow(b,next.street,0,!!next.lift)
        if(id[0]==='6')return gateArrow(b,next.street,0,!!next.lift)
        return towardExit(b,next.street,'',!!next.lift)
      }
      if(id==='629'){
        if(st.nyc?.level==='lower')return offset>18?towardTransfer(b,'Broadway Line','NRW'):
          gateArrow(b,'59 Street & Lexington Av',0,false,'6')
        if(offset< -57)return towardTransfer(b,uptown?'Downtown':'Uptown','6')
        return offset>0?towardTransfer(b,'Broadway Line','NRW'):towardTransfer(b,'Lexington Av|Express','45')
      }
      if(id==='630')return offset>61?gateArrow(b,'52 Street & Lexington Av',0,false):
        towardTransfer(b,'Lexington Av|53 Street','EF',true)
      if(id==='R13')return towardExit(b,offset>0?'5 Avenue & 60 Street':'Grand Army Plaza|Central Park South')
      if(id==='L06')return gateArrow(b,'14 Street & 1 Avenue',0,false)
      if(id==='R21')return towardExit(b,'Waverly Pl')
      if(id==='Q01'){
        if(offset>56)return towardExit(b,'Canal St & Broadway','RW')
        if(offset<-20)return towardExit(b,'Canal St & Centre St','JZ')
        return towardExit(b,'Canal St & Lafayette St','6')
      }
      return streetAhead(next)
    }
    // Single-ended stations need reassurance well before the gates.
    const targets=id==='L10'?gates.map(q=>(q.a+q.z)/2+Math.sign(d-q.a)*bay*2):[a+16,z-16]
    if(access.length&&access.every(q=>q.a>d+27||q.z<d-27))targets.push(d)
    for(const target of targets){
      if(!access.length||gates.some(g=>target>g.a-5&&target<g.z+5))continue
      const v=reserve(target,id==='L10'?4:11)
      if(v===undefined)continue
      across(b,way(v),ahead(v,1),ahead(v,-1))
    }
  }
  // §1.13. From the centre of an island, allow a double-faced station
  // name every four bays (60′). Stagger it behind the edge information;
  // give precedence to clocks, stairs, and actual decision points.
  if(!island)return
  const approach=id==='635'?2*bay:id==='R20'?5:panels.plan?3.65:2.5
  const names=slots.filter(v=>shafts.every(q=>v<q.a-approach||v>q.z+approach)&&
    uprights.every(q=>v<q.a-primary/2||v>q.z+primary/2)&&
    edgeSigns.every(q=>Math.abs(q.at-v)>(q.width+primary)/2+.25))
  const used:number[]=[]
  for(let i=0;i*4*bay<(z-a)/2+bay;i++)for(const sign of i?[1,-1]:[1]){
    const wanted=d-dir*(.5+sign*i*4)*bay
    const options=names.filter(v=>used.every(u=>Math.abs(u-v)>2.5*bay))
    const v=reserve(wanted,2*bay+.01,options,.9*bay)
    if(v===undefined)continue
    used.push(v)
    along(b,{...mount,x:center,d:v,width:primary,height:blade,clearance:7*foot},suspendedName(b,id),1,true)
  }
}
