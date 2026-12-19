// Swept approach structures share the platform's actual outside rails.
// All side walks, cables, parapets and supports move with a diverging rail.
import type {Course,Frame} from '../course.ts'
import {leadHeel,westLead} from '../nyc-avenue-x.ts'
import {brightonSites} from '../nyc-brighton-kings.ts'
import {neckSpur} from '../nyc-brighton-spur.ts'
import {brightonSpur} from './brighton-spur.ts'
import {manor,manorSpace,ozone} from '../nyc-queens-branch.ts'
import {brooklynManor} from './brooklyn-manor.ts'
import {bay50Window,westHouse} from '../nyc-west-end.ts'
import {east180Junction} from '../nyc-bronx-180.ts'
import {jeromeGap,jeromeJunction} from '../nyc-jerome-yard.ts'
import {yard as westchesterYard,pwLocation} from '../nyc-westchester-yard.ts'
import {westchesterDeck} from './pelham-yard.ts'
import {jackson,jacksonDistance} from '../nyc-white-plains.ts'
import {raised as wakefieldSpan} from '../nyc-wakefield.ts'
import {wakefieldDeck} from './wakefield-el.ts'
import {flyover} from '../nyc-dyre.ts'
import {unionDeck} from './dyre-junction.ts'
import {openYardSide} from '../nyc-inwood-yard.ts'
import {riverShaft} from '../nyc-mixed-stations.ts'
import {minePortal} from './broadway-el-portal.ts'
import {huntersBridge,huntersReach} from '../nyc-hunters-point.ts'
import {huntersCut,huntersPortal} from './hunters-cut.ts'
import {archStreet,archSupports} from './hunters-railroad.ts'
import {culverBed} from './culver-cut.ts'
import {atlasStops} from '../nyc-atlas.ts'
import {clamp,pointAt} from '../lines.ts'
import {citySpans,streetHeight,spanAt,stationFront} from '../nyc-land.ts'
import {trackOffsets,section} from '../union.ts'
import {type Batch,random} from './geometry.ts'
import {interval,proportions} from './tunnels.ts'
import {slab} from './nyc-cut-cover.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {cutWall} from './cut-wall.ts'
import {armPitch,walkway} from './el-walk.ts'
import {openSignal} from './open-signal.ts'
import {mouths,paving,sidewalk} from './curbs.ts'
import {crossStreet} from './nyc-side-streets.ts'
import {avenueMarkings} from './road-markings.ts'
import {curbFixtures,streetCorner,type Control,type Road} from './street-corners.ts'
import {streetBlade} from './street-signs.ts'
import {underdeckLights} from './underdeck-lights.ts'
import {districtApron} from './hub-ground.ts'
import {parkedLots,streetParcels} from './city-parcels.ts'
import {parkedCar} from './parked-car.ts'
import {roadCar,streetSeed} from './road-fleet.ts'
import {avenueSurface} from './avenue-traffic.ts'
import {culverWalk} from './culver-walk.ts'
import {willetsDistance} from '../nyc-flushing.ts'
import {bascule,rooseveltDeck} from './willets-bridge.ts'
import {yardInset,avenueBridge} from './sunnyside-ground.ts'
import {boulevardLimits,queensCurb,parking} from './queens-lanes.ts'
import {tree} from './streetscape.ts'
import {forkViaduct} from './canarsie-viaduct.ts'
import {fultonReach} from '../nyc-canarsie-fork.ts'
import {forkInterval,rockaway,towardsBay} from '../nyc-rockaway-junction.ts'
import {yardReach} from '../nyc-canarsie-yard.ts'
import {fultonWeb} from './unlaid-elevated.ts'
import {formerFranklin} from '../nyc-franklin.ts'
import {franklinTrackbed} from './franklin-trackbed.ts'
import {treeClearance} from './nyc-canopy.ts'
import {shoulderPlants,treePit} from './understory.ts'
import roads from '../data/nyc-streets.json' with {type:'json'}

const iron=0x32544c,dark=0x212c2c,redLead=0x9d4e37
type Crossing=Road&{angle:number}
const roadData=roads as unknown as Record<string,[number,string,number,number,number,number,Control][]>
const cached=new WeakMap<Course,Crossing[]>()
export function roadsAt(c:Course){
  let cachedRoads=cached.get(c)
  if(cachedRoads)return cachedRoads
  cachedRoads=(roadData[c.line.code.slice(3)]??[]).map(([s,name,width,lanes,angle,flow,control])=>({
    d:c.dir>0?s:c.length-s,name:name.replace(/ +/g,' '),width,lanes,angle,flow:flow*c.dir,control
  })).sort((a,b)=>a.d-b.d)
  cached.set(c,cachedRoads)
  return cachedRoads
}
function onOldBranch(c:Course,d:number,from:number){
  const q=rockaway(c)
  if(!q||q.lefferts)return false
  const v=towardsBay(q,d)
  return v>=from&&v<ozone.lead+ozone.end
}
export function elevatedTrack(c:Course,d:number){
  if(onOldBranch(c,d,ozone.lead+ozone.bank))return false
  const reach=huntersReach(c,d)
  if(reach!==undefined)return reach>=huntersBridge
  if(c.line.code==='NYC5'&&c.nearestScenery(d).nyc?.id==='501')return true
  const u=jacksonDistance(c,d)
  if(u>0&&u<jackson.steel)return true
  if(wakefieldSpan(c,d))return true
  if(pwLocation(c,d)!==undefined)return true
  const shuttle=formerFranklin(c,d)
  return shuttle?shuttle==='bridge':streetHeight(c,d)< -5.91||!!spanAt(c,d)
}
type Shift=(d:number)=>number
export function railing(b:Batch,a:number,z:number,edge:Shift,h:number,k:number,ink:number){
  for(const [v,r] of [[.121,.032],[.614,.021],[1.123,.028]]){
    const y=h+v,x=.021*k
    b.sweep('column',a,z,[[x,y-r,.56],[x-r*.87,y-r*.5,.74],[x-r*.87,y+r*.5],
      [x,y+r],[x+r*.87,y+r*.5],[x+r*.87,y-r*.5,.74],[x,y-r,.56]],ink,1,1.88,edge)
  }
  interval(a,z,1.829,(d,i)=>{
    const x=edge(d)+.021*k
    const trim=i%9?ink:0x9b8d76
    b.box('column',d,x,h+.554,.051,1.176,.058,ink)
    b.box('steel',d,x,h+.053,.128,.12,.127,trim)
    b.box('column',d,x-k*.043,h+.023,.209,.029,.228,trim)
    b.box('column',d,x,h+1.119,.079,.078,.139,i%7?ink:0x69574a)
    if(i%3===1)b.box('steel',d,x,h+.614,.069,.058,.116,trim)
    for(const side of [-1,1])
      b.box('steel',d+side*.074,x-k*.115,h+.045,.026,.026,.029,0x8e7d68)
  })
}
export function plateGirder(b:Batch,a:number,z:number,x:Shift,height:number,color:number){
  const bottom=-.356-height
  b.sweep('column',a,z,[[-.219,-.34],[.219,-.34],[.219,-.401],[.043,-.401,.58],
    [.043,bottom+.047,.78],[.202,bottom+.047],[.202,bottom],[-.202,bottom],[-.202,bottom+.047],
    [-.043,bottom+.047,.74],[-.043,-.401,.53],[-.219,-.401],[-.219,-.34]],color,1,2,x)
  interval(a,z,3.048,d=>b.box('column',d,x(d),bottom+height*.5,.391,height,.066,color))
}
function concreteArch(b:Batch,a:number,z:number,x:Shift,k:number,color:number){
  const pitch=13.716
  for(let i=Math.floor(a/pitch);i*pitch<z;i++){
    const base=i*pitch
    const lift=(d:number)=>-1.47-3.81*(1-Math.sqrt(Math.max(0,1-(2*(d-base)/pitch-1)**2)))
    const lo=Math.max(a,base),hi=Math.min(z,base+pitch)
    for(let d=lo;d<hi-.01;d+=.54){
      const end=Math.min(hi,d+.54),u=(end+d)*.5
      const top=-1.12,bot=lift(u)
      b.box('cement',u,x(u),.5*(bot+top),.68,top-bot,end-d+.037,color)
      b.rod('cement',b.coord(d,x(d),lift(d)),b.coord(end,x(end),lift(end)),.14,0x867d70,.779)
    }
    if(base>=a){
      b.box('cement',base,x(base),-3.58,1.06,4.72,1.39,color)
      b.box('cement',base,x(base)+k*.082,-2.07,1.014,1.29,1.79,0xb7b2a8)
    }
  }
}

function aboveAvenue(id:string){
  return atlasStops[id].division!=='SIR'&&atlasStops[id].line!=='Dyre Av'&&!['F21','F22','F23'].includes(id)
}

function concreteDeck(id:string,platform=false){
  const s=atlasStops[id]
  return ['714','715','716'].includes(id)||s.structure==='Viaduct'||
    (platform?id==='D41'||id==='S29':s.division==='SIR'||id==='J12')
}

function el(b:Batch,a:number,z:number,rails:(d:number)=>number[],id:string,yard:boolean){
  const c=b.course
  const roadway=aboveAvenue(id)&&b.kit.has('avenueAsphalt')
  const grade=(d:number)=>b.frame(d).y+streetHeight(c,d)
  const record=atlasStops[id],arch=['714','715','716'].includes(id)
  const concrete=concreteDeck(id)
  const color=record.division==='IRT'?0x38665c:0x3a534f
  const support=concrete?0x958b7c:color,tracks=rails((a+z)*.5)
  const avenueX=id==='F38'?((a+z)*.5-c.nearestScenery((a+z)*.5).d)*c.dir:0
  const jerome=jeromeJunction(c)
  for(const i of tracks.keys()){
    const at=(d:number)=>rails(d)[i]
    if(concrete){
      b.sweep('cement',a,z,[[-1.98,-.363],[1.98,-.363],[1.98,-1.14],[-1.98,-1.14],[-1.98,-.363]],0x89857a,2.44,1.82,at)
    }
    for(const k of [-1,1])plateGirder(b,a,z,d=>at(d)+k*.777,concrete?.92:.765,concrete?0x69544b:color)
  }
  for(const k of [-1,1]){
    const outer=(d:number)=>rails(d).at(k>0?0:-1)!
    const edge=(d:number)=>outer(d)+k*2.427
    // Narrow plank walk and open pipe railing along the outside girders.
    const shared=yard||k===-c.dir&&bay50Window(c,(a+z)*.5)||openYardSide(c,(a+z)*.5,k)||k===c.dir&&(jerome&&jeromeGap(jerome,(a+z)*.5,true)||
      avenueX>westLead&&avenueX<leadHeel)
    if(!shared)walkway(b,a,z,k,outer)
    if(concrete){
      b.sweep('cement',a,z,[[-k*.491,-1.16],[k*.16,-1.16],[k*.16,.027],[-k*.13,.027],[-k*.13,-.4],[-k*.65,-.4]],
        0xb9b3a8,2.44,1.83,edge)
      if(arch)concreteArch(b,a,z,d=>edge(d)-k*.26,k,support)
    }else plateGirder(b,a,z,d=>edge(d)-k*.117,.99,support)
    if(shared)continue
    railing(b,a,z,edge,-.079,k,arch?redLead:color)
    for(const h of [-.34,-.453,-.578]){
      b.sweep('rubber',a,z,[[k*.18,h-.053],[k*.255,h-.025],[k*.255,h+.025],[k*.18,h+.053]],dark,1,2,edge)
    }
    interval(a,z,armPitch,d=>{
      const x=edge(d)
      b.box('column',d,x-k*.411,-.227,1.27,.175,.115,support)
      b.box('steel',d,x+k*.278,-.484,.042,.48,.058,0x534d48)
      // The knee bears against the web of the outer girder and the
      // inner end of the walkway arm, clear of the tie ends.
      b.rod('column',b.coord(d,x-k*.856,-.291),b.coord(d,x-k*.117,-1.104),.035,support,.091)
    })
  }
  interval(a,z,4.572,d=>{
    const track=rails(d),mid=(track[0]+track.at(-1)!)/2,w=track[0]-track.at(-1)!+4.17
    b.box('column',d,mid,-1.026,w,.248,.172,support)
    for(let i=1;i<track.length;i++)for(const k of [-1,1])
      b.rod('column',b.coord(d,track[i-1]-.723,-.692),b.coord(d+k*2.286,track[i]+.723,-.692),.05,support,.096)
  })
  interval(a,z,13.716,d=>{
    if(bascule(willetsDistance(c,d)))return
    if(id==='A63'){
      const q=rockaway(c)
      if(q&&Math.abs(towardsBay(q,d)-ozone.crossing)<17.4)return
    }
    if(id==='J14'&&manorSpace(id,(d-c.nearestScenery(d).d)*c.dir,4))return
    const approach=huntersReach(c,d)
    if(approach!==undefined&&approach>=352&&approach<434)return
    if(id==='502'&&(c.nearestScenery(d).d-d)*c.dir<112&&(c.nearestScenery(d).d-d)*c.dir>53)return
    // The Court Square house extends under the approach past the end of
    // both platforms. Its four pairs of columns carry the track here.
    if(id==='719'){
      const end=(d-c.nearestScenery(d).d)*c.dir
      if(end>80&&end<109)return
    }
    if(id==='F22'){
      // The Gowanus crossing has its own long-span truss and abutments.
      const stop=c.scenery.find(st=>st.nyc?.id===id)
      if(stop){const north=(stop.d-d)*c.dir;if(north>=107&&north<=171)return}
    }
    const track=rails(d),mid=(track[0]+track.at(-1)!)/2,w=track[0]-track.at(-1)!+4.79
    const ground=streetHeight(c,d)
    if(ground> -2.73||roadsAt(c).some(row=>Math.abs(d-row.d)<row.width*.45))return
    // Retain the short contact shadow at the foot of the pier after
    // sunset. Pitch the shared soft mask with the street on grades.
    const contact=roadway&&ground< -5.91&&!spanAt(c,d)
    const pitch=contact?Math.atan2(grade(d+1)-grade(d-1),2):0
    b.box('column',d,mid,-1.315,w,.544,.487,support)
    for(const v of [-1.592,-1.058])b.box('column',d,mid,v,w,.075,.681,support)
    for(const k of [-1,1]){
      const x=mid+k*(w/2-(concrete?.74:1.26)),top=-1.53
      const h=top-ground
      const thick=concrete?.906:.419
      if(contact)b.kit.structureLight?.fixtures.column(b.group,b.coord(d,x,ground),thick*.57)
      b.box(concrete?'cement':'column',d,x,(top+ground)/2,thick,h,thick,support)
      b.box('cement',d,x,ground+.28,thick+.62,.58,thick+.62,0x93887d)
      if(contact)b.face('shadow',d,x,ground+.016,thick+2.17,thick+2.34,0,0xffffff,pitch-Math.PI*.5)
      b.box('column',d,x,top-.17,thick+.27,.38,thick+.22,support)
      b.rod('column',b.coord(d,x,top-2.16),b.coord(d,x-k*2.02,top),.159,support,.37)
    }
  })
}
// The Brighton embankment, retaining walls and highway crossings are
// measured along the line. Clip the generic streets at both bridge faces.
function bayRoad(b:Batch,a:number,z:number){
  const c=b.course,st=c.nearestScenery((a+z)/2),id=st.nyc?.id
  if(!id||!brightonSites[id])return
  const {a:start,z:end}=section(st),origin=(start+end)/2
  const south=origin-c.dir*brightonSites[id].lo
  const north=origin-c.dir*brightonSites[id].hi
  const lo=Math.max(a,Math.min(south,north)),hi=Math.min(z,Math.max(south,north))
  if(hi-lo>.0001)return {lo,hi}
}

function cut(b:Batch,a:number,z:number,rails:(d:number)=>number[],id:string){
  const c=b.course,stop=atlasStops[id]
  const floor=streetHeight(c,(a+z)*.5),shade=stop.division==='SIR'?0x8b877a:0xa69a8d
  const left=(d:number)=>rails(d).at(-1)!-2.598,right=(d:number)=>rails(d)[0]+2.598
  const bay=bayRoad(b,a,z)
  if(bay){
    if(a<bay.lo)cut(b,a,bay.lo,rails,id)
    if(z>bay.hi)cut(b,bay.hi,z,rails,id)
    a=bay.lo;z=bay.hi
  }
  const mid=(a+z)/2
  if(id!=='B12'||!culverBed(b,c.nearestScenery(mid),a,z,rails,left,right))
    b.sweep('stone',a,z,[[left(mid)-.46,-.395],[right(mid)+.46,-.395]],0x917f70,2.6,1.81)
  if(bay)return
  if(id==='D38'){
    const origin=c.nearestScenery(mid).d
    if(neckSpur((mid-origin)*c.dir))return brightonSpur(b,origin,a,z,rails)
  }
  for(const k of [-1,1]){
    const edge=k>0?right:left
    if(k===-c.dir&&yardReach(c,mid)>0)continue
    const top=(d:number)=>Math.max(-.37,streetHeight(c,d))
    if(floor>1){
      cutWall(b,a,z,k,edge,top,shade)
    }else{
      b.sweep('stone',a,z,[[0,-.38],[k*3.69,Math.min(-.73,floor)]],0x817967,2.16,1.8,edge)
    }
    const shoulder=(a:number,z:number)=>{
      if(z-a<.01)return
      b.grade(d=>top(d),()=>{
        const fence=(d:number)=>edge(d)+k*.263
        b.sweep(exteriorSkin(b,'wire'),a,z,[[0,.146],[0,1.765]],0x89847d,1.528,1.9,fence)
        b.sweep('column',a,z,[[0,1.75],[.047,1.782],[.057,1.81]],0x51534f,1,1.9,fence)
        interval(a,z,2.74,d=>b.pole('steel',d,fence(d),.878,.033,1.856,0x51534f))
      })
      shoulderPlants(b,a,z,k,edge,floor,roadsAt(c))
    }
    if(id==='N04'){
      // The el mezzanine and New Utrecht bridge own the top of the cut.
      const start=c.nearestScenery(mid).d
      shoulder(a,Math.min(z,start-(c.dir>0?157:93.5)*c.dir))
      shoulder(Math.max(a,start-(c.dir>0?93.5:157)*c.dir),z)
    }else shoulder(a,z)
  }
}

export function openTrack(b:Batch,a:number,z:number,axes?:(d:number)=>number[]){
  if(forkViaduct(b,a,z))return
  const c=b.course,mid=(a+z)*.5,st=c.nearestScenery(mid),id=st.nyc!.id
  const rails=axes??((d:number)=>trackOffsets(c,d,st,mid))
  if(onOldBranch(c,mid,ozone.lead+ozone.bank))return
  const wakefield=wakefieldSpan(c,mid)
  if(wakefield)return wakefieldDeck(b,a,z,wakefield,rails)
  if(id==='720'&&(st.d-mid)*c.dir<huntersBridge){
    const mark=st.d-211*c.dir
    if(a<=mark&&mark<z)archStreet(b,st.d)
    return huntersCut(b,a,z,rails)
  }
  if(huntersReach(c,mid)!==undefined)archSupports(b,a,z)
  const park=flyover(c,mid)
  if(park)return unionDeck(b,a,z,park)
  if(pwLocation(c,mid)!==undefined)return westchesterDeck(b,a,z,westchesterYard(c)!,rails)
  if(id==='F22')culverWalk(b,a,z,st.d,rails)
  if(id==='J14'){
    const d=st.d+c.dir*manor.crossing
    if(a<=d&&d<z)brooklynManor(b,d)
  }
  if(id==='J20'||id==='J23')fultonWeb(b,a,z,st.d,id==='J20',rails)
  const shuttle=formerFranklin(c,mid)
  if(shuttle)franklinTrackbed(b,a,z,shuttle==='bridge')
  else if(elevatedTrack(c,mid))el(b,a,z,rails,id,east180Junction(id,(st.d-mid)*c.dir))
  else cut(b,a,z,rails,id)
  const jerome=jeromeJunction(c)
  interval(a,z,158.4,(d,i)=>{
    if(c.dir>0&&jerome&&jeromeGap(jerome,d,true)||openYardSide(c,d,1)||c.dir<0&&yardReach(c,d)>0)return
    if(id==='F38'&&c.dir>0&&d-st.d>westLead-1&&d-st.d<leadHeel+1)return
    openSignal(b,d,rails(d)[0]+2.032,i%3===0)
  },23.4)
}

export function cityPortal(b:Batch,d:number){
  const c=b.course,{roof,side}=proportions(c)
  const k=c.tunnel(d-.01)?1:-1,day=d+k*.01,night=d-k*.01
  // Select the *daylight* branch, but evaluate its axes at the seam.
  // At West End the underground box is four tracks wide and the cut
  // only three. The nearest stop at d itself depends on travel direction.
  const outside=c.nearestScenery(day),inside=c.nearestScenery(night)
  const rails=trackOffsets(c,d,outside,day)
  const kind=spanAt(c,day)?.kind
  const bridge=kind==='manhattan'||kind==='williamsburg'
  const shuttle=outside.nyc?.id==='D26'
  const gap=bridge?2.09:shuttle?2.14:2.38
  const left=rails.at(-1)!-gap,right=rails[0]+gap
  const width=right-left,x=(left+right)/2
  if(c.nearestScenery(d).nyc?.id==='109')return minePortal(b,d,x,k)
  if(c.nearestScenery(d).nyc?.id==='720')return huntersPortal(b,d,x,roof)
  const face=exteriorSkin(b,'concrete')
  // No broad abutments through the traffic lanes. On the Manhattan
  // Bridge the upper road slab itself bears on the portal head.
  const crown=bridge?5.55:Math.max(roof+.65,streetHeight(c,d)+.35)
  const shoulder=bridge?.41:5.92
  const span=width+2*shoulder
  const head=crown-roof-.12
  b.box('cement',d,x,roof+head*.5-.06,span,head+.12,.87,0x8e8981)
  b.box('column',d+k*.39,x,roof-.114,width,.228,.268,0x484a40)
  b.box('cement',d,x,crown-.09,span+(bridge?0:.26),.18,1.13,0xaea79a)
  // The running tunnel is an interior lining, not a solid exterior.
  // Fold the roof down over both shoulders so oblique daylight views
  // see concrete, not the backs of utility racks or sky through the roof.
  const back=d-k*12.192,a=Math.min(d,back),z=Math.max(d,back)
  const shell=(u:number,s:number)=>{
    const start=x+s*span/2
    if(bridge)return start
    const axis=trackOffsets(c,u,inside,night).at(s>0?0:-1)!
    const t=(u-d)/(back-d)
    return start+(axis+s*(side+.44)-start)*t
  }
  slab(b,a,z,u=>shell(u,-1),u=>shell(u,1),crown-.16,face,0x928d81,2.44,1)
  for(const s of [-1,1]){
    b.sweep(face,a,z,[[0,-.74],[0,crown-.16]],0x928d81,2.44,1,u=>shell(u,s))
    const edge=s>0?right:left
    b.box('cement',d,edge+s*shoulder*.5,(roof-.66)*.5,shoulder,roof+.82,.641,0x82786a)
    const jamb=bridge?.39:.59
    b.box('cement',d,edge+s*jamb*.5,(roof-.46)*.5,jamb,roof+.64,.938,0x958b7f)
    b.box('lamp',d+k*.5,edge-s*.085,roof-.423,.247,.149,.227,0xffdfbc)
    if(bridge)continue
    // The short splayed return follows the outermost running rail,
    // even on the diverging Franklin shuttle. Meet the cut's coping
    // rather than hanging a rectangular wing above a falling slope.
    const wing=(t:number)=>{
      const u=d+k*7.62*t
      const axis=trackOffsets(c,u,outside,day).at(s>0?0:-1)!
      const v=axis+s*(gap+(2.598-gap)*t)
      const h=crown+(Math.max(.44,streetHeight(c,u)+.35)-crown)*t
      return {u,v,h}
    }
    for(const offset of [0,.49])b.ribbon(face,0x968d7e,10,(t,i)=>{
      const {u,v,h}=wing(t),y=i?h:-.56
      return [b.coord(u,v+s*offset,y),y/2.44,t*3.12,i?1:.52]
    })
    b.ribbon('cement',0xb2aca0,10,(t,i)=>{
      const {u,v,h}=wing(t)
      return [b.coord(u,v+s*.49*i,h),i*.2,t*3.12]
    })
  }
  for(let i=1;i<rails.length;i++){
    const u=(rails[i]+rails[i-1])*.5
    b.box('column',d,u,roof*.5,.286,roof+.71,.597,iron)
    for(const s of [-1,1])b.box('column',d+s*.238,u,roof*.5,.403,roof+.39,.091,0x404840)
    b.box('paint',d+k*.307,u,1.755,.41,.524,.031,0xf4bc24)
  }
  if(bridge)return
  const panels=Math.ceil(width/1.83)
  for(let i=0;i<=panels;i++)b.pole('column',d,left+width*i/panels,crown+.615,.039,1.29,iron)
  b.box('steel',d,x,crown+1.222,width,.076,.067,iron)
}

function intersection(b:Batch,row:Crossing,x:number,h:number,elevated:boolean){
  const {d,name,width,angle}=row
  const pavement=0x45413e
  const yaw=-angle
  if(!elevated){
    // A cut carries the street across the railway. Keep the underside
    // above the entire coach, including at the edge of skew spans.
    const st=b.course.nearestScenery(d)
    if(Math.abs(d-st.d)<st.half+width/2+5||h<4.61)return
    h=Math.max(h,5.63)
    b.box('cement',d,x,h-.478,56,.882,width+.6,0x857c72,yaw)
    for(const k of [-1,1]){
      const u=d+k*(width/2+.19)
      b.box('column',u,x,h-.364,42,.51,.282,iron,yaw)
      b.box('cement',u,x,h+.41,42,.92,.413,0x9e9a90,yaw)
      for(let j=-8;j<=8;j++)b.box('cement',u,x+j*2.32,h+.633,.391,1.25,.527,0xb1aca1)
    }
  }
  if(b.kit.has('asphalt'))b.box('asphalt',d,x,h,84,.079,width,0xb2aca1,yaw)
  else b.box('base',d,x,h,84,.079,width,pavement,yaw)
  if(row.lanes>1)b.box('paint',d,x,h+.059,69,.025,.124,0xe3b44a,yaw)
  // No parallel avenue here. Only label the road passing under the tracks.
  if(elevated)for(const k of [-1,1]){
    const u=d+k*((width/2+.75)/Math.cos(angle)-9.17*Math.tan(angle))
    const edge=x+k*9.17,level=streetHeight(b.course,u)
    b.pole('column',u,edge,level+1.82,.055,3.97,0x55615c)
    streetBlade(b,u,edge,level+3.58,yaw+(k>0?Math.PI:0),name,.055)
  }
}

export function streetScene(b:Batch,a:number,z:number,beyond:boolean){
  const c=b.course,mid=(a+z)*.5,st=c.nearestScenery(mid)
  if(huntersReach(c,mid)!==undefined)return
  if((st.nyc?.id==='J27'||st.nyc?.id==='L22')&&Math.abs(st.d-mid)<221)return
  const west=st.nyc&&westHouse(st.nyc.id)
  if(west){
    const {a:lo,z:hi}=section(st)
    if(a<hi&&z>lo){
      if(a<lo)streetScene(b,a,lo,beyond)
      if(z>hi)streetScene(b,hi,z,beyond)
      return
    }
  }
  const bay=bayRoad(b,a,z)
  if(bay){
    if(a<bay.lo)streetScene(b,a,bay.lo,beyond)
    if(z>bay.hi)streetScene(b,bay.hi,z,beyond)
    return
  }
  // Clip at the edge of the district pavement. Dropping a whole batch
  // by its midpoint makes a block of lamps vanish as sections stream.
  // Without the district mesh the street strip owns the entire road.
  let district=false
  if(st.nyc&&['719','710','F23','B16','S01','213'].includes(st.nyc.id)&&b.kit.has('cityGround')){
    const lo=st.d-districtApron,hi=st.d+districtApron
    if(a<hi&&z>lo){
      if(a<lo)streetScene(b,a,lo,beyond)
      if(z>hi)streetScene(b,hi,z,beyond)
      // The district supplies the ground here. The steel above that
      // surface still carries its own underdeck luminaires.
      district=true
      a=Math.max(a,lo);z=Math.min(z,hi)
    }
  }
  if(onOldBranch(c,mid,231)){
    // The live railway is now on its own right-of-way. Only the ground
    // continues around the curve, Liberty Avenue goes straight on.
    b.grade(d=>streetHeight(c,d),()=>b.sweep(b.kit.has('cityGround')?'cityGround':'bed',
      a,z,[[-65,-.151],[65,-.151]],b.kit.has('cityGround')?0xe6e5dd:0x877c6f,5.88,4.48))
    return
  }
  const h=streetHeight(c,mid),plan=section(st),platform=mid>=plan.a&&mid<=plan.z
  const shuttle=formerFranklin(c,mid)
  const s=atlasStops[st.nyc!.id],elevated=shuttle?shuttle==='bridge':h< -5.9||st.nyc!.id==='501'||pwLocation(c,mid)!==undefined||!!wakefieldSpan(c,mid)
  // The Bedford Park station house is built on grade. The through
  // avenue moves outside the elevated line alongside the platforms.
  const inwood=st.nyc!.id==='109'&&((plan.a+plan.z)/2-mid)*c.dir<84
  const avenue=elevated&&aboveAvenue(st.nyc!.id)&&!(st.nyc!.id==='405'&&platform)&&!inwood&&
    !(st.nyc!.id==='213'&&(st.d-mid)*c.dir>228)
  const point=pointAt(c.line.path,c.dir>0?mid:c.length-mid)
  const east=willetsDistance(c,mid),overCreek=east>=291&&east<810
  const overYard=(st.nyc!.id==='716'||st.nyc!.id==='718')&&point.x>4380&&yardInset(point.x,point.y)>-72
  const rural=s.division==='SIR'||s.line==='Rockaway'||s.line==='Dyre Av'
  const track=(d:number)=>trackOffsets(c,d,st,mid)
  const axis=(d:number)=>clamp((track(d)[0]+track(d).at(-1)!)*.5,-12,12)
  const roads=roadsAt(c)
  const limits=s.line==='Flushing'?boulevardLimits(c):undefined
  const boulevard=!!limits&&mid>=limits.a&&mid<limits.z
  const width=boulevard?queensCurb:s.line==='Flushing'?10.67:8.27
  const nearby=avenue&&!overCreek?roads.filter(r=>r.d>a-70&&r.d<z+70).map(row=>({row,arms:mouths(c,row,width)})):[]
  const streets=nearby.flatMap(site=>site.arms)
  const crossing=(d:number,k:number,margin:number)=>avenue?
    streets.some(r=>r.side===k&&Math.abs(r.d-d)<r.half+margin):
    roads.some(r=>Math.abs(r.d-d)<r.width*.5+margin)
  // On this block the parkway owns the frontage roads and traffic.
  const parkway=(d:number)=>st.nyc!.id==='R03'&&(st.d-d)*c.dir>2&&(st.d-d)*c.dir<93
  const willets=overCreek||st.nyc!.id==='702'&&point.x>11754&&point.x<12510||
    east> -604&&east< -527
  // The lower roadway has its own supports and bridge approaches here.
  // Do not run a second line of lamp posts and trees up through its deck.
  const plazaRamp=(d:number)=>(st.nyc!.id==='718'||st.nyc!.id==='R09')&&
    (d-st.d)*c.dir>84&&(d-st.d)*c.dir<254
  // Unionport extends into the next scenery section on the 2.
  // Keep the ground below the layups, but leave the shop tracks clear.
  const unionport=(d:number)=>{
    const north=(st.d-d)*c.dir
    return st.nyc!.id==='213'&&north>=districtApron&&north<=670||
      st.nyc!.id==='212'&&north< -178
  }
  const crossingRail=(d:number)=>{
    if(st.nyc!.id!=='A63')return false
    const q=rockaway(c)
    return q&&Math.abs(towardsBay(q,d)-ozone.crossing)<18.5
  }
  const occupied=(d:number)=>overYard||willets||parkway(d)||plazaRamp(d)||unionport(d)||crossingRail(d)||
    st.nyc!.id==='208'&&(st.d-d)*c.dir> -56&&(st.d-d)*c.dir<11||
    manorSpace(st.nyc!.id,(d-st.d)*c.dir)||
    st.nyc!.id==='608'&&Math.abs(d-st.d)<85||
    inwood||
    st.nyc!.id==='H03'&&Math.abs(d-(plan.a+plan.z)/2)<117||
    st.nyc!.id==='H15'&&(d-st.d)*c.dir>109&&(d-st.d)*c.dir<159
  const reserved=(d:number,k:number)=>occupied(d)||k*c.dir<0&&fultonReach(c,d,4)>0||
    !!forkInterval(c,d)||
    k*c.dir<0&&(st.nyc!.id==='201'||st.nyc!.id==='204'&&(st.d-d)*c.dir>116)||
    stationFront(st.nyc!.id,((plan.a+plan.z)/2-d)*c.dir,-k*c.dir*(width+.65),2.1,2.7)
  if(elevated&&!beyond&&!overYard&&!willets&&!spanAt(c,mid)){
    const sites=avenue?nearby:roads.filter(r=>r.d>a-40&&r.d<z+40).map(row=>({row,arms:[]}))
    const blocked=(d:number)=>{
      if((st.nyc!.id>='204'&&st.nyc!.id<='220'||st.nyc!.id>='401'&&st.nyc!.id<='413'||st.nyc!.id==='501'||st.nyc!.id==='502'||st.nyc!.id>='601'&&st.nyc!.id<='612')&&
        stationFront(st.nyc!.id,((plan.a+plan.z)/2-d)*c.dir,0,1.22,7))return true
      if(st.nyc!.id==='D41'&&Math.abs(d-st.d)<=99)return true
      if(!district)return occupied(d)
      // The two Jackson Heights halls and the Court Square entrance
      // each project below the regular running girders.
      const north=(st.d-d)*c.dir
      return st.nyc!.id==='F23'?north> -117&&north<7:
        st.nyc!.id==='S01'?north>30:
        st.nyc!.id==='213'?Math.abs(north)<45:
        st.nyc!.id==='710'?north> -106&&north< -67||north> -19&&north<38:
        north> -103&&north< -46
    }
    underdeckLights(b,a,z,sites,{track,concrete:concreteDeck(st.nyc!.id,platform),
      plan,avenue,width,blocked})
  }
  if(district)return
  const edge=(k:number,d:number)=>shuttle==='bank'?k*(k===c.dir?6.67:2.39):platform?k>0?plan.right:plan.left:
    k>0?track(d)[0]+2.64:track(d).at(-1)!-2.64
  b.grade(d=>streetHeight(c,d),()=>{
    const ink=rural?0x535f36:0x827c72
    const surface=rural&&b.kit.has('grass')?'grass':b.kit.has('cityGround')?'cityGround':undefined
    const surveyed=(d:number,x:number,p:Frame):[number,number]=>{
      const q=pointAt(c.line.path,c.dir>0?d:c.length-d),offset=x-axis(d)
      return [q.x-p.dz*offset,q.y+p.dx*offset]
    }
    const survey=surface==='cityGround'?surveyed:undefined
    if(overCreek)rooseveltDeck(b,a,z,axis)
    else if(overYard)avenueBridge(b,a,z,axis)
    else if(elevated||beyond&&h<0){
      // The canal crosses diagonally under Smith–9 Sts. Across the 130 m
      // street strip its edge runs up to 19 m beyond the rail crossing.
      // Let the surveyed bank mesh carry the pavement through that overlap.
      const canal=st.nyc!.id==='F22'?citySpans(c).find(p=>p.kind==='gowanus'):undefined
      const start=canal&&mid>canal.shore?Math.max(a,canal.farShore+21):a
      const end=canal&&mid<=canal.shore?Math.min(z,canal.shore-21):z
      b.sweep(surface??'bed',start,end,[[-65,-.15],[65,-.15]],surface?0xffffff:ink,5.88,5.4,axis,undefined,survey)
    }
    else for(const k of [-1,1])
      b.sweep(surface??(rural?'stone':'bed'),a,z,[[k*.14,-.102],[k*53,-.105]],surface?0xffffff:ink,3.54,3.27,d=>edge(k,d),undefined,survey)
    const fixtures=avenue?curbFixtures(b,a,z,width,axis,
      (d,k)=>reserved(d,k)||crossing(d,k,3.8)):[]
    if(avenue){
      // The divided boulevard and the parkway have their own traffic.
      if(!boulevard&&!overYard&&!willets&&!parkway(mid)&&!plazaRamp(mid)){
        // At Gun Hill the central median is the paid station house.
        if(st.nyc!.id==='208'){
          const left=st.d+c.dir*56,right=st.d-c.dir*12
          const start=Math.min(left,right),end=Math.max(left,right)
          if(a<start)avenueSurface(b,a,Math.min(z,start),track)
          if(z>end)avenueSurface(b,Math.max(a,end),z,track)
        }else avenueSurface(b,a,z,track)
      }
      if(!overYard&&!parkway(mid)&&!plazaRamp(mid)&&!willets)parkedLots(b,a,z,width,axis,
        (d,k)=>!unionport(d)&&!crossingRail(d)&&!crossing(d,k,2.3)&&!stationFront(st.nyc!.id,((plan.a+plan.z)/2-d)*c.dir,-k*c.dir*(width+4),3,4))
      if(survey&&b.kit.has('avenueAsphalt'))b.sweep('avenueAsphalt',a,z,[[-width,0],[width,0]],0xc7c3bb,1,3.4,axis,undefined,survey)
      else if(b.kit.has('asphalt'))b.sweep('asphalt',a,z,[[-width,0],[width,0]],0xc7c3bb,1,3.4,axis)
      else b.sweep('bed',a,z,[[-width,0],[width,0]],0x645f5b,4.48,3.4,axis)
      const island=!boulevard&&!occupied(mid)?avenueMarkings(b,a,z,width,axis,nearby):undefined
      // Assign each corner to the batch holding its actual sidewalk, even
      // when the two mouths of a skew street straddle a streaming boundary.
      for(const {row,arms} of nearby)for(const arm of arms){
        if(arm.d>=a&&arm.d<z&&!overYard&&!willets&&!parkway(arm.d)&&!plazaRamp(arm.d)&&!crossingRail(arm.d))
          crossStreet(b,arm,row,width,axis,paving(b.kit),arms.length>1)
        const k=arm.side,d=arm.d+k*(arm.half+1.24)
        if(d<a||d>=z||reserved(d,k)||crossing(d,k,.75))continue
        const center=axis(d)
        streetCorner(b,row,arm,d,center+k*(width+.71))
      }
      for(const k of [-1,1]){
        const shaft=st.nyc!.id==='414'&&k===-c.dir?
          {d:(plan.a+plan.z)/2-c.dir*riverShaft.d,half:riverShaft.half,inset:riverShaft.x+riverShaft.width-width}:
          undefined
        sidewalk(b,a,z,width,k,axis,streets,shaft)
        // Use survey distance for both the spacing and fleet selection.
        // Reversing the train must leave the same van on the same curb.
        const from=c.dir>0?a:c.length-z,to=c.dir>0?z:c.length-a
        interval(from,to,13.83,mark=>{
          const d=c.dir>0?mark:c.length-mark
          if(parkway(d)||plazaRamp(d)||willets||unionport(d))return
          if(stationFront(st.nyc!.id,((plan.a+plan.z)/2-d)*c.dir,-k*c.dir*(width-1.12),3.4,1.25))return
          if(crossing(d,k,boulevard?12.4:4.9)||island?.(d,k))return
          if(fixtures.some(f=>f.side===k&&(f.kind==='hydrant'||f.kind==='no-standing')&&Math.abs(f.d-d)<6.7))return
          const q=pointAt(c.line.path,mark),seed=streetSeed(q.x+k*c.dir*width,q.y)
          if(seed%100<37)return
          const {kind,paint,variation}=roadCar(seed,'curb')
          parkedCar(b,d,axis(d)+k*(boulevard?parking:width-1.16),.009,b.frame(d).yaw+(k>0?0:Math.PI),paint,kind,variation)
        },k*c.dir>0?1.43:5.38)
      }
    }
    const mature=b.kit.has('cityBranch')
    const woodland=mature&&rural&&!avenue&&!platform&&!overYard&&!spanAt(c,mid)
    const from=c.dir>0?a:c.length-z,to=c.dir>0?z:c.length-a
    for(const k of [-1,1]){
      // A second, staggered line of lighter trees on wooded shoulders.
      // Keep the spacing and seed in survey order on the return trip.
      const bank=k*c.dir
      for(let row=0;row<(woodland?2:1);row++)interval(from,to,rural?5.8:mature?11.74:15.7,(mark,i)=>{
        const d=c.dir>0?mark:c.length-mark
        if(parkway(d)||plazaRamp(d)||willets||unionport(d))return
        if(k===-c.dir&&yardReach(c,d,5)>0)return
        if(st.nyc!.id==='D38'&&neckSpur((d-st.d)*c.dir))return
        if(manorSpace(st.nyc!.id,(d-st.d)*c.dir,2))return
        if(crossingRail(d))return
        if(forkInterval(c,d))return
        if(stationFront(st.nyc!.id,((plan.a+plan.z)/2-d)*c.dir,-k*c.dir*11.5,4,7))return
        if(st.nyc!.id==='F22'&&(st.d-d)*c.dir>0&&(st.d-d)*c.dir<191)return
        if(st.nyc!.id==='N04'){
          const north=(st.d-d)*c.dir
          if(north>78&&north<161||north< -81&&north> -117)return
        }
        if(st.nyc!.id==='H03'&&k===-c.dir&&Math.abs(d-(plan.a+plan.z)/2)<117)return
        if(st.nyc!.id==='H15'&&(d-st.d)*c.dir>109&&(d-st.d)*c.dir<159)return
        if(crossing(d,k,avenue?3.4:2))return
        if(fixtures.some(f=>f.side===k&&Math.abs(f.d-d)<(f.kind==='lamp'?3.2:1.65)))return
        const rng=random(i*3169+23*bank+row*314603),u=axis(d)
        const yard=Math.abs(d-st.d)<st.half+61?
          st.nyc!.id==='H15'?12:st.nyc!.id==='S09'&&k===-c.dir?15:0:0
        const verge=row?11.74+rng()*4.2:rural?4.7+rng()*5.3:5.35+rng()*2.7
        let x=avenue?u+k*(width+.92):edge(k,d)+k*(yard+verge)
        if(row&&(yard||Math.abs(x-u)>21.5))return
        const lot=avenue?survey?.(d,u+k*(width+4.5),b.frame(d)):undefined
        const planted=lot&&streetParcels(b.kit)?.lot(...lot)!==undefined
        const chance=row?.74:rural?.91:planted?.85:mature?.68:avenue?.43:.58
        const treeSite=!overYard&&b.kit.has('cityTree')&&rng()<chance
        const setback=()=>treeClearance(b.kit,...surveyed(d,x,b.frame(d)))
        let space=mature&&treeSite?setback():Infinity
        if(!row&&!avenue&&!platform&&!yard&&space<1.3){
          x=edge(k,d)+k*3.19
          space=setback()
        }
        const room=Math.min((x-edge(k,d))*k,space+.36)
        if(treeSite&&room>1.66){
          if(avenue){
            b.box('column',d,x,.183,1.36,.055,2.21,0x8b857a)
            b.box('bed',d,x,.215,1.19,.037,2.06,0x5a462e)
            treePit(b,d,x,i*21801+31*bank)
          }
          const p=b.coord(d,x,avenue?.18:-.13)
          // Keep even the widest species clear of the nearest deck,
          // platform edge or fence. Narrow verges get younger trees.
          const widthLimit=room*1.52
          const height=mature?(rural||planted?7.32:6.15)+rng()*6.7:(rural||planted?5:3.4)+rng()*6.2
          tree(b,p.x,p.y,p.z,Math.min(height,widthLimit*1.86),rng,row?'mid':true,widthLimit)
        }
      },(bank>0?1.62:4.62)+row*2.71)
    }
  })
  if(!avenue)for(const row of roads)if(row.d>=a&&row.d<z){
    if(overYard||overCreek||parkway(row.d)||inwood)continue
    if((st.nyc!.id==='208'||st.nyc!.id==='501'||st.nyc!.id==='502')&&stationFront(st.nyc!.id,(st.d-row.d)*c.dir,0,row.width*.6,9))continue
    if(st.nyc!.id==='F22'&&(st.d-row.d)*c.dir>0&&(st.d-row.d)*c.dir<191)continue
    if(st.nyc!.id==='H03'&&Math.abs(row.d-(plan.a+plan.z)/2)<117)continue
    if(st.nyc!.id==='H15'&&(row.d-st.d)*c.dir>109&&(row.d-st.d)*c.dir<159)continue
    const street=streetHeight(c,row.d)
    if(street< -6.47||street>4.61||formerFranklin(c,row.d)==='bridge')intersection(b,row,axis(row.d),street,street<0)
  }
}
