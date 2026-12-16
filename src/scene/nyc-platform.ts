import {platformHelpPoint} from './nyc-help-points.ts'
import {hDoorCenter} from '../nyc-avenue-h.ts'
import {hillside,jackArches} from './hillside-tile.ts'
import {upperExit,sixtiethBed} from './sixtieth-plan.ts'
import {interchange,interchangeAccess,type Interchange} from './interchanges.ts'
import {forkStart} from '../nyc-canarsie-fork.ts'
import {emptyAisle} from '../nyc-unlaid.ts'
import {culverStair,lowerCulver} from './culver-lower.ts'
import {cityHallGate,cityHallStorage} from './bmt-city-hall.ts'
import {tailGate} from './ind-tails.ts'
import {whitehallPosts} from './ferry-whitehall.ts'
import {williamDeck} from './wall-street-end.ts'
import {parkStructure} from './park-place-steel.ts'
import {cortlandtRoof,cortlandtFittings} from './oculus-platform.ts'
import {chambersStructure} from './chambers-irt-platform.ts'
import {williamStructure} from './wall-street-steel.ts'
import {ferryColumns,ferryVault} from './ferry-platform.ts'
import {grandLighting,grandVault,grandWall} from './grand-vault.ts'
import {hudsonCeiling} from './hudson-yard-platform.ts'
import {sasStation} from './atlas-sas.ts'
import {shuttleTasks} from './shuttle-station.ts'
import {deepStation} from './atlas-deep.ts'
import {vanWyckJobs} from './jamaica-van-wyck.ts'
import {bindLevels,walkLevels,type Levels} from './atlas-levels.ts'
import {stackedService,type Stacked} from './atlas-stacked.ts'
import {archer,archerLights,archerRoof} from './archer-finish.ts'
import type {PlatformTrains} from './nyc-adjacent.ts'
import {exposedWell} from './atlas-service-stairs.ts'
import {chambersWall,closedPlatforms} from './nyc-remnants.ts'
import {fence} from './outdoor-walls.ts'
import {platformChoice} from '../nyc-platform-choice.ts'
import {physicalNorth,nostrandPitch} from '../nyc-decks.ts'
import {routeLabel} from '../nyc-services.ts'
import {terminalConcourse,terminalDetails} from './nyc-terminal.ts'
import {omitCenterPosts,omitInnerConduits} from './atlas-vault.ts'
import {atlasAccess} from './atlas-access.ts'
import {plaster} from './broadway-local-sky.ts'
import {lincolnSlot} from './lincoln-plan.ts'
import {panels as jeromePanels,vestibule as liftBay,mouth as liftDoor} from './jerome-plan.ts'
import {keepClear as jeromeDoor} from './jerome-local-plan.ts'
import {houses as culverHouses,islands as culverIslands} from './mcdonald-plan.ts'
import {islandPieces} from './mcdonald-island.ts'
import {liberty} from './liberty-plan.ts'
import {libertyFurniture} from './liberty-avenue.ts'
import {northOpening} from './jerome-north-plan.ts'
import {reservePanel} from './pelham-el-plan.ts'
import {wprWindow} from './wpr-windows.ts'
import {wprDoor} from './wpr-ports.ts'
import {islandReserve} from './wpr-island.ts'
import {thirdAtrium} from './pelham-third.ts'
import {atlasColumn,atlasDetails,atlasFloor,atlasSoffit,atlasWall} from './atlas-interior.ts'
import {outdoorRoof,outdoorWall,outdoorDetails} from './outdoor-station.ts'
import {canarsieAccess,canarsieColumn,canarsieDetails,canarsieWall} from './canarsie.ts'
import {woodBench,litterBin} from './nyc-furniture.ts'
import {regoRise} from '../nyc-rego-site.ts'
import {regoPitch} from '../nyc-rego.ts'
import {newtownScreen} from './rego-tile.ts'
import {queensTrackPlate} from './queens-finish.ts'
import {warningPanels} from './tactile.ts'
import {bergenDoor,bergenFloor} from './bergen-local.ts'
import {fultonLocal,localFurniture} from './fulton-local.ts'
import {expressFurniture} from './fulton-islands.ts'
import {carrollFloor} from './carroll-tile.ts'
import {carrollTracks} from './carroll-track.ts'
import {unionBmtDetails} from './union-bmt.ts'
import {canalStops,eighthAvenueStops} from './nyc-tunnel.ts'
import {gradeBase} from '../nyc-trackwork.ts'
import * as T from 'three'
import {clamp} from '../lines.ts'
import {platformStart,section,type Island} from '../union.ts'
import {HALF,PI,tint} from './geometry.ts'
import type {Station} from './station.ts'
import {fultonLines} from './fulton-plan.ts'
import {downtownWall,downtownDoor,downtownOpen} from './downtown.ts'
import {fultonWall,nearFultonDoor} from './fulton-wall.ts'
import {unionWall} from './union-walls.ts'
import {unionSigns,updateClock} from './union-signs.ts'
import {makeClocks} from './nyc-sign-clocks.ts'
import {unionStairs,updateEscalator} from './union-stairs.ts'
import {bmtAccess,bmtSoffit,bmtColumn,bmtWall,bmtDetails,bmtFloor} from './bmt.ts'
import {edgeBarriers} from './nyc-barriers.ts'
import {irtFloor,trackChevrons,ceramic} from './irt-surfaces.ts'
import {irtAccess,irtColumn,irtWall,irtDetails} from './irt.ts'
import {fareControl,type FareHall} from './fare-control.ts'
import {placeSigns,postNotices} from './nyc-sign-placement.ts'
import {beachWalk} from './outdoor-ocean-walk.ts'
import {unionGallery,galleryWalk,galleryTransfer} from './union-gallery.ts'
import type {BayContext,Deck,Opening,Rect} from './nyc-bay.ts'
import {UnionFillers} from './union-fillers.ts'
import {registerPlatform,registerSeats} from './commuter-platform.ts'

const canarsie=(id:string)=>['L01','L06','L08','L10'].includes(id)
const bay=4.572,steel=0x393939,cast=0x303635
const ring=new T.TorusGeometry(.32,.013,5,32)
type Draw=(a:number,z:number,l:number,r:number)=>void

// Partition a slab along the exact shaft boundaries. Multiple adjacent
// openings can share the same longitudinal interval at the L escalator.
function slab(a:number,z:number,l:number,r:number,holes:Rect[],draw:Draw){
  const cuts=[a,z,...holes.flatMap(h=>[h.a,h.z]).filter(d=>d>a&&d<z)].sort((a,b)=>a-b)
  for(let i=1;i<cuts.length;i++){
    const start=cuts[i-1],end=cuts[i]
    if(end-start<.0001)continue
    let x=l
    for(const h of holes.filter(h=>h.a<end&&h.z>start&&h.l<r&&h.r>l).sort((a,b)=>a.l-b.l)){
      if(h.l>x)draw(start,end,x,h.l)
      x=Math.max(h.r,x)
    }
    if(x<r)draw(start,end,x,r)
  }
}

/** Fixed NYCT cross sections, independent of service and consist length.
 * Every d is a chainage along the player's rail, every x a lateral offset.
 * Partition work to preserve the station streamer's per-frame job queue. */
export class NYCPlatform {
  private station:Station
  private b
  private plan
  private f:number
  private y:number
  private halls:FareHall[]=[]
  private openings:Opening[]=[]
  private blocks:Rect[]=[]
  private decks:Deck[]=[]
  jobs:(()=>void)[]=[]
  fillers?:UnionFillers
  private stacked?:Stacked
  private floors?:Levels
  readonly times?:Interchange
  constructor(station:Station,y:number,second=false){
    this.station=station
    this.b=station.batch
    const plan=this.plan=section(station.st)
    this.f=plan.site.floor
    // The underside of the Newkirk walks also carries the suspended signs.
    const id=station.st.nyc!.id
    this.y=id==='D27'?this.f+2.991:id==='D28'?this.f+3.528:id==='D31'?this.f+3.302:id==='D29'||id==='D30'?this.f+2.849:y
    for(const island of plan.decks)this.jobs.push(()=>this.access(island))
    const finish=()=>{
      for(const [i,deck] of this.decks.entries()){
        registerPlatform(this.context(deck),second||i?undefined:this.spawn())
      }
    }
    const build=(s:Station,h:number)=>new NYCPlatform(s,h,true)
    const connect=()=>interchange(station,this.jobs,build)
    if(id==='G07'){
      this.floors=bindLevels(station.batch,station.steps,0)
      this.jobs.push(...vanWyckJobs(()=>this.context(this.decks[0])),
        ()=>this.platform(this.decks[0]),()=>this.ends(),finish)
      return
    }
    const shuttle=shuttleTasks(station.st.nyc!.id,()=>this.context(this.decks[0]))
    if(shuttle){
      this.jobs.push(...shuttle,finish)
      if(!second)this.times=connect()
      return
    }
    this.jobs.push(()=>this.walls(1),()=>this.walls(-1),()=>this.soffit())
    if('remnants' in plan&&plan.remnants.length)this.jobs.push(()=>closedPlatforms(this.context(this.decks[0])))
    for(let i=0;i<plan.decks.length;i++){
      this.jobs.push(()=>this.platform(this.decks[i]),()=>this.structure(this.decks[i]),
        ()=>this.furniture(this.decks[i]))
    }
    this.jobs.push(()=>this.ends(),finish)
    if(!second)this.times=connect()
    if(!second&&!(this.times&&['629','232'].includes(station.st.nyc!.id)))
      this.stacked=stackedService(station,y,this.jobs,alternate=>new NYCPlatform(alternate,y,true))
  }
  private context(deck:Deck):BayContext{
    const {station,b,f,y,plan,blocks,openings}=this,north=physicalNorth(b.course,station.st.nyc!.id)
    const {inward,d,left,right}=deck
    const id=station.st.nyc!.id
    const fare=(offset:number,street:string,width=12,lift?:string,passage=false)=>{
      const x=inward>0?right:left,mid=d+north*offset
      const a=mid-width/2,z=mid+width/2
      this.halls.push({a,z,x,s:-inward,street,lift,passage})
    }
    return {station,b,id,plan,deck,f,y,north,labels:{...station.labels,...deck.panels},blocks,openings,fare}
  }
  private access(island:Island){
    const {station,b,plan:{site},f,y}=this,{st,labels}=station
    const {opposite,d,left,right}=island
    const uptown=island.direction?island.direction===-1:opposite!==st.nyc!.uptown
    const center=(left+right)/2,north=physicalNorth(b.course,station.st.nyc!.id)
    const id=st.nyc!.id,panels=unionSigns(b,id,uptown,undefined,st.nyc!.level,
      island.boards,island.platform,island.firstRight??(island.platform?undefined:!opposite))
    // Terminal platforms can share the same printed departure board.
    // Keep arrivals on the player's platform independent of the others.
    if(panels.plan&&this.decks[0]?.panels.clock===panels.clock){
      const plan={...panels.plan,key:panels.plan.key+'-other'}
      Object.assign(panels,makeClocks(b,id,uptown,undefined,undefined,plan))
    }
    // The offset express track is shorter on the concave end. Allow room
    // for the final paired hatches without moving the train stopping mark.
    const extension=id==='635'&&!uptown?1.4:0
    const deck={...island,uptown,panels,
      a:d-st.half-(north<0?extension:0),z:d+st.half+(north>0?extension:0)}
    // The rest of this island is a pair of tapered arms. End the
    // rectangular part at the throat, before the tracks diverge.
    if(id==='L22'){
      if(b.course.dir>0)deck.z=d+forkStart
      else deck.a=d-forkStart
    }
    this.decks.push(deck)
    if(id==='G07')return
    if(site.union){
      if(!interchangeAccess(this.context(deck)))this.openings.push(...unionStairs(b,site.union,d,center,f,y,north,{...labels,...panels},uptown))
      if(site.union==='635'&&!uptown){
        this.fillers=new UnionFillers(b.course,b.kit,d,left,right,f,opposite,site.edge)
      }
    }else{
      const ctx=this.context(deck)
      if(interchangeAccess(ctx))return
      if(id==='B12')culverStair(ctx)
      if(id==='R24')cityHallGate(ctx)
      if(site.generated)atlasAccess(ctx)
      else if(id.startsWith('6'))irtAccess(ctx)
      else if(canarsie(id))canarsieAccess(ctx)
      else bmtAccess(ctx)
    }
  }
  private walls(s:number){
    const {b,plan:{site,a,z,left,right},f,y}=this
    const x=s>0?left:right
    const deck=this.decks.reduce((a,b)=>(s>0?a.left<b.left:a.right>b.right)?a:b)
    const ctx=this.context(deck)
    if(ctx.id==='D25')return // The mosaic walls include a sightline into the adjacent IRT bore.
    if(downtownWall(ctx,x,s,a,z))return
    if(fultonWall(ctx,x,s,a,z))return
    if(ctx.id==='723')return grandWall(ctx,x,s,a,z)
    if(chambersWall(ctx,x,s,a,z))return
    if(ctx.id==='420'&&s===ctx.north)return // The shuttle pocket has its own recessed west wall.
    if(this.station.st.outside&&'remnants' in this.plan&&this.plan.remnants.length)return
    if(site.union){
      unionWall(b,site.union,a,z,x,s,f,y,ctx.labels,s===b.course.dir)
    }else{
      const wall=site.generated?this.station.st.outside?outdoorWall:atlasWall:
        ctx.id.startsWith('6')?irtWall:canarsie(ctx.id)?canarsieWall:bmtWall
      let start=deck.a
      for(const hall of this.halls.filter(h=>h.x===x).sort((a,b)=>a.a-b.a)){
        if(hall.a>start)wall(ctx,x,s,start,hall.a)
        if(!hall.passage&&!upperExit(ctx,x,(hall.a+hall.z)/2))fareControl(ctx,hall)
        start=hall.z
      }
      if(start<deck.z)wall(ctx,x,s,start,deck.z)
      // Continue the cut or viaduct past the end of a staggered platform.
      // Inside a subway, close the full station box behind a shorter island.
      for(const [lo,hi] of [[a,deck.a],[deck.z,z]]){
        if(hi-lo<.05)continue
        if(this.station.st.outside){
          const side=deck.island?x:x+s*(deck.right-deck.left-.8)
          outdoorWall(ctx,side,s,lo,hi)
          continue
        }
        const side=deck.island?x:x+s*(deck.right-deck.left-.78)
        b.sweep('liner',lo,hi,[[side,-.43,.4],[side,y+.12]],0x58524a,2,1)
        if(!deck.island){
          const d=lo===a?hi:lo
          b.box('cement',d,(x+side)/2,(y+f)/2,Math.abs(side-x),y-f,.105,0x645d53)
        }
        for(const h of [.5,.68,.86,1.1,1.77,1.9])
          b.sweep('rubber',lo,hi,[[side,h-.054],[side+s*.09,h],[side,h+.054]],0x383431,1,1)
        for(let d=lo+.71;d<hi;d+=bay)b.box('column',d,side+s*.14,y/2,.16,y,.28,cast)
      }
    }
    if(!this.station.st.outside&&deck.island&&!['635','640','L01','L17','137','231','234','F12','A32','D20','A40','F18','A42','701','726','F24','G22'].includes(ctx.id))
      trackChevrons(ctx,deck.a,deck.z,x,s)
  }
  private soffit(){
    const {b,plan:{rails,site,a,z,left,right},y}=this
    const {id}=this.station.st.nyc!
    const boulevard=regoPitch[id]||id==='G08'||id==='F06'||id==='F07'||hillside[id]
    const skylights=id==='117'||id==='118',arched=skylights||id==='119'||id==='115'||id==='114'||id==='113'
    const top=this.openings.filter(o=>o.opening!=='down')
    if(id==='619')thirdAtrium(this.context(this.decks[0]),top)
    const bottom=this.openings.filter(o=>o.opening!=='up').map(exposedWell)
    if(this.station.st.nyc!.id==='629')sixtiethBed(this.context(this.decks[0]),bottom)
    const bed=-.41-gradeBase(this.station.st)
    if(this.station.st.outside){
      if(id==='B12')lowerCulver(this.context(this.decks[0]))
      for(const deck of this.decks)outdoorRoof(this.context(deck))
      return
    }
    if(id==='R24')cityHallStorage(this.context(this.decks[0]))
    if(id==='F21'){
      slab(a,z,left,right,top,(a,z,l,r)=>b.sweep('cement',a,z,[[l,y],[r,y]],0xc4beb1,1.83))
      return carrollTracks(this.context(this.decks[0]))
    }
    slab(a,z,left,right,bottom,(a,z,l,r)=>b.sweep('bed',a,z,[[l,bed],[r,bed]],0x44413d,2.3))
    if(archer(this.station.st.nyc!.id))return archerRoof(this.context(this.decks[0]),top)
    if(this.station.st.nyc!.id==='142')return ferryVault(this.context(this.decks[0]))
    if(id==='138')return cortlandtRoof(this.context(this.decks[0]))
    if(this.station.st.nyc!.id==='723')return grandVault(this.context(this.decks[0]))
    if(this.station.st.nyc!.id==='726')return hudsonCeiling(this.context(this.decks[0]))
    if(site.union==='635')unionGallery(b,this.plan,y,top,this.context(this.decks[0]))
    else if(!(site.generated?atlasSoffit:bmtSoffit)(this.context(this.decks[0]))){
      slab(a,z,left,right,top,(a,z,l,r)=>{
        if(arched)return plaster(b,y,this.plan.a+.65,a,z,l,r)
        if(boulevard)return jackArches(b,y,this.plan.a+.65,a,z,l,r)
        b.sweep('cement',a,z,[[l,y],[r,y]],0x706e66,2.4,1.1,undefined,d=>.67+.38*Math.sin(d*PI/bay)**2)
      })
      for(let d=a+.65;d<z;d+=bay){
        slab(d-.01,d+.01,left,right,top,(a,z,l,r)=>{
          const u=(a+z)*.5,x=(l+r)/2,w=r-l
          if(boulevard){
            b.box('base',u,x,y-.131,w,.257,.278,0xd7d2c3)
            b.box('cement',u,x,y-.249,w,.042,.334,0xbebbac)
            return
          }
          if(arched){
            b.box('stone',u,x,y-.141,w,.159,.302,0xcbc3b4)
            b.box('base',u,x,y-.218,w,.064,.213,0xe0dbca)
            for(const s of [-1,1])b.box('base',u+s*.157,x,y-.182,w,.038,.042,0xf1e5dc)
            return
          }
          b.box('column',u,x,y-.121,w,.235,.069,0x3e3c39)
          b.box('column',u,x,y-.243,w,.043,.265,0x484642)
          b.box('column',u,x,y-.026,w,.04,.22,0x48453f)
        })
      }
    }
    // The Hudson Tubes run between the local subway tracks. At 23 St
    // the return wall is behind the rails. At 14 St it is the platform
    // back wall and the two boarding edges face outwards.
    if(id==='D18'||id==='D19'){
      const edges:number[]=[]
      for(const deck of this.decks){
        const k=deck.inward
        const x=id==='D18'?(k>0?rails[0]-2.347:rails.at(-1)!+2.347):k>0?deck.right:deck.left
        atlasWall(this.context(deck),x,id==='D18'?k:-k,a,z)
        edges.push(x)
      }
      for(const d of [a+.059,z-.059])
        b.box('liner',d,(edges[0]+edges[1])/2,(y+bed)/2,Math.abs(edges[0]-edges[1]),y-bed,.117,0x48433d)
    }
    if(id==='111'||id==='112'||id==='L20')return
    // Power and communications runs sit above the rolling envelope. Split
    // cable bundles, brackets, junction boxes and the drain have own pitches.
    if(!sasStation(id))for(const road of rails){
      if(skylights&&road===rails[1])continue
      const track=skylights?road+Math.sign(road-rails[1])*.713:road
      for(let j=-2;j<=2;j++){
        const x=track+.164*j
        b.sweep('base',a,z,[[x-.066,y-.27],[x-.066,y-.356],[x,y-.393],[x+.066,y-.356],[x+.066,y-.27]],
          j===1?0x4e4138:0x292a2b)
      }
      for(let d=a+1.2;d<z;d+=bay)b.box('steel',d,track,y-.376,.93,.036,.092,0x676059)
    }
    const dividers:number[]=[]
    if(!omitCenterPosts(id))for(let j=1;j<rails.length;j++){
      const x=(rails[j-1]+rails[j])/2
      if(id==='G12'&&j!==2)newtownScreen(b,a,z,x,bed,this.f,y)
      if(emptyAisle(id,j)){
        // Two rows of steel frame each empty road. There is no running
        // surface between them, including above the old IRT sidings.
        dividers.push(x-1.93,x+1.93)
        b.sweep('cement',a,z,[[x-1.698,bed+.074],[x-1.617,bed+.129],[x-1.421,bed+.061],
          [x+1.421,bed+.061],[x+1.617,bed+.129],[x+1.698,bed+.074]],0x645a51,2.14)
        for(const s of [-1,1]){
          const u=x+s*1.387
          b.sweep('rubber',a,z,[[u-.061,bed+.073],[u-.051,bed+.143],[u+.054,bed+.143],[u+.069,bed+.073]],0x372c21,1.63)
        }
      }else if(rails[j-1]-rails[j]<=4||regoPitch[id]||nostrandPitch[id]||(id==='G08'||id==='F07'||id==='F06'||id==='F05'||id==='F04'||id==='F03')&&rails[j-1]-rails[j]<4.2)dividers.push(x)
    }
    for(const x of dividers){
      if(id==='B06'){
        b.sweep('cement',a,z,[[x-.2,bed],[x-.2,.78],[x+.2,.78],[x+.2,bed]],0x6e6b63,1.79)
        continue
      }
      b.sweep('column',a,z,[[x-.163,y-.24],[x-.163,y-.44],[x+.163,y-.44],[x+.163,y-.24]],steel)
      for(let i=0,d=a+.43;d<z;d+=1.524,i++){
        const color=i%9===1?0x4b423a:cast
        b.box('column',d,x,(y-.78)/2,.216,y-.07,.058,color)
        for(const s of [-1,1])b.box('column',d,x+s*.114,(y-.78)/2,.038,y-.07,.272,color)
        b.box('steel',d,x,y-.512,.327,.167,.402,steel)
        b.box('cement',d,x,bed/2+.042,.435,.108-bed,.45,0x746958)
        if((id==='G08'||id==='F07'||id==='G09'||id==='F06'&&i%16===3)&&i%8===3&&d<z-1)queensTrackPlate(b,id,d,x,this.f)
        if(i%10===1)b.box('paint',d,x,1.13,.295,.106,.308,0xc08626)
      }
    }
    if(site.union==='635'||site.generated&&site.stagger){
      // The non-boarding part of each bay continues as a maintenance
      // space beyond the end of the short island.
      for(const deck of this.decks){
        if(!deck.island)continue
        const l=deck.left+.05,r=deck.right-.05
        for(const [start,end] of [[a,deck.a],[deck.z,z]])if(end>start+.3){
          b.sweep('liner',start,end,[[l,-.4],[l,y-.24],[r,y-.24],[r,-.4]],0x514d46,2)
          for(const x of [l,r])for(let d=start+1;d<end;d+=bay){
            b.box('column',d,x,y/2,.207,y,.254,0x333233)
            b.box('steel',d,x,1.1,.246,.41,.315,0x615952)
          }
        }
      }
    }
  }
  private platform(deck:Deck){
    const {b,f,plan:{site}}=this,{left:l,right:r,a,z,island,inward}=deck
    const ctx=this.context(deck)
    if(ctx.id==='230')return williamDeck(ctx)
    const holes=this.openings.filter(h=>!h.ramp&&h.opening!=='up'&&h.l<r&&h.r>l).map(exposedWell)
    const light=(d:number)=>.92+.25*Math.sin(PI*(d-deck.d)/bay)**2+.045*Math.cos(d*.73)
    slab(a,z,l,r,holes,(start,end,x,u)=>{
      if(ctx.id==='G07')b.sweep(ceramic(b,'square'),start,end,[[x,f],[u,f]],0xd8ccb5,1.218,.9144,undefined,light)
      else if(ctx.id==='F20')bergenFloor(ctx,light)
      else if(ctx.id==='F21'||ctx.id==='F26')carrollFloor(ctx,light)
      else if(ctx.id==='723')b.sweep(ceramic(b,'granite'),start,end,[[x,f],[u,f]],0xb5b2ac,1.2192,.9144,undefined,light)
      else if(site.generated)atlasFloor(ctx,start,end,x,u,light)
      else if(ctx.id.startsWith('6'))irtFloor(ctx,start,end,x,u,light)
      else bmtFloor(ctx,start,end,x,u,light)
      b.sweep('cement',start,end,[[x,f-.16],[u,f-.16]],0x8b8982,1.9)
    })
    for(const h of holes)for(const x of [h.l,h.r])b.sweep('cement',h.a,h.z,[[x,-.41],[x,f]],0x888681)
    for(const x of [l,r]){
      const s=x===l?1:-1
      b.sweep('cement',a,z,[[x+s*.17,-.4,.26],[x+s*.17,f-.16,.48],[x,f-.16],[x,f]],0x948b7b,2,1)
      if(!island&&inward!==s||ctx.id==='F20'||ctx.id==='F21'||ctx.id==='F26')continue
      if(ctx.id==='420'&&island&&(s>0)===deck.firstRight){
        // The original island stopped serving northbound trains after
        // the separate east platform opened. Its fence faces that track.
        fence(b,a,z,x+s*.165,f,1.127,0x353437)
        continue
      }
      warningPanels(b,a,z,x,s,f+.009,a+.51)
      b.sweep('paint',a,z,[[x,f-.026],[x,f+.009],[x+s*.028,f+.009]],0xe6a122,1,1)
      b.sweep('steel',a,z,[[x-s*.004,f-.138],[x-s*.004,f-.045]],0x625f57,1,1)
      b.sweep('rubber',a,z,[[x+s*.64,f+.004],[x+s*.659,f+.004]],0x3c3b35)
      for(let d=a+.51;d<z;d+=1.524){
        b.box('steel',d,x,f-.083,.02,.115,.036,0x3b3835)
        if(site.union!=='635')b.box('rubber',d,x+s*.333,f+.01,.604,.003,.011,0x95671f)
      }
    }
  }
  private structure(deck:Deck){
    const {b,station,f,y,plan:{site}}=this,{left:l,right:r,a,z,d:origin}=deck
    const first=origin-Math.floor((origin-a-.48)/bay)*bay
    const middleBay=Math.round((origin-first)/bay)
    const ctx=this.context(deck)
    const paint=ctx.id==='619'?0xb8884e:ctx.id==='F26'?0xe9e1d5:ctx.id==='M22'?deck.uptown?0x8c403d:0xc5ab67:ctx.id==='229'?0x31435b:
      ctx.id==='A38'?0x536679:ctx.id==='418'?0x243c51:ctx.id==='221'?0x78282f:site.post
    if(ctx.id==='228'||ctx.id==='229')return parkStructure(ctx)
    if(ctx.id==='137')return chambersStructure(ctx)
    if(ctx.id==='138')return cortlandtFittings(ctx)
    if(ctx.id==='230')return williamStructure(ctx)
    if(ctx.id==='142')return ferryColumns(ctx)
    if(ctx.id==='R27')return whitehallPosts(ctx)
    if(ctx.id==='723')return grandLighting(ctx)
    if(archer(ctx.id)){
      archerLights(ctx)
      edgeBarriers(ctx)
      return
    }
    if(station.st.outside){
      outdoorDetails(ctx)
      edgeBarriers(ctx)
      return
    }
    for(const s of ctx.id==='R15'||ctx.id==='F11'||ctx.id==='F12'||ctx.id==='L20'||ctx.id==='726'||sasStation(ctx.id)||deepStation(ctx.id)?[]:deck.island?[1,-1]:[deck.inward]){
      const edge=s>0?l:r,x=edge+s*site.inset
      const light=edge+s*.57
      b.sweep('column',a,z,[[x-.18,y-.25],[x-.18,y-.34],[x+.18,y-.34],[x+.18,y-.25]],paint)
      b.sweep('steel',a,z,[[light-.135,y-.53],[light-.135,y-.332],[light+.135,y-.332],[light+.135,y-.53]],0x423f39)
      // Two prismatic diffusers under a blackened channel with clips,
      // cooler and warmer lamp replacements and gaps at every coupling.
      for(let d=a;d<z-.09;d+=1.524){
        const length=Math.min(1.524,z-d),mid=d+length*.5
        const shade=Math.sin(d*1.73)>.73?0xffeed1:site.union==='635'?0xe7f3ff:0xfffbec
        for(const k of [-1,1])b.box('lamp',mid,light+k*.053,y-.528,.089,.048,length-.064,shade)
        b.box('column',d+.01,light,y-.469,.298,.191,.055,0x3a3935)
        b.face('reflection',mid,light,y-.557,.64,length,0,shade,HALF)
      }
      // Conduit and hangers run inside the column line.
      if(!omitInnerConduits(ctx.id))for(const [offset,rad] of [[.28,.041],[.395,.052],[.538,.064]]){
        const u=x+s*offset
        slab(a,z,u-rad,u+rad,this.openings, (a,z,l,r)=>{
          if(r-l<rad)return
          b.sweep('column',a,z,[[l,y-.31],[l,y-.39],[u,y-.39-rad],[r,y-.39],[r,y-.31]],0x5a544c)
        })
      }
      // At West Fourth the two rows of green I-beams continue beside
      // the narrow railings around the inter-level stairs.
      const margin=ctx.id==='A32'||ctx.id==='D20'?.302:.49
      for(let d=first,i=0;d<z-.42;d+=bay,i++){
        // Keep a continuous aisle between the 75 Av stairs and the railings.
        const free=!this.openings.some(h=>d>h.a-.48&&d<h.z+.48&&
          (regoPitch[ctx.id]||ctx.id==='F07'||hillside[ctx.id]?.name?x>h.l-1.35&&x<h.r+1.35:x>h.l-margin&&x<h.r+margin))
        if(!free||site.noPosts)continue
        const color=site.union==='635'&&deck.uptown&&i%9>5?0x295e5e:paint
        // Keep the street and neighbourhood plates in the same physical
        // bays on the return trip. At Port Authority the second bay is
        // the first signed one on the approach to the stair group.
        const phase=ctx.id==='A27'?1:0
        const signedBay=Math.abs(middleBay+ctx.north*(i-middleBay)+phase)
        if(!site.union&&(site.generated?atlasColumn:ctx.id.startsWith('6')?irtColumn:canarsie(ctx.id)?canarsieColumn:bmtColumn)(ctx,d,x,s,i,signedBay))continue
        station.column(d,x,-s,color)
        // NYCT §1.13. Every second post carries an ID. For a compound
        // name, the street and landmark each repeat every fourth post.
        if(signedBay%2===0)postNotices(b,deck,d,x,f,signedBay/2,ctx.id>='R11'&&ctx.id<='R16'?.34:.325)
        this.blocks.push({a:d-.25,z:d+.25,l:x-.21,r:x+.21})
        for(const sign of [-1,1]){
          // Rivet lines and channel stiffeners on both faces of the web.
          b.box('column',d+sign*.042,x,f+(y-.35-f)/2,.12,y-.38-f,.04,tint(color,.79))
          for(let h=.38;h<y-f-.51;h+=.318){
            b.rivet(d+sign*.062,x,f+h,tint(color,1.43),sign*HALF,.021,.016)
          }
        }
        b.box('steel',d,x+s*.407,y-.474,.527,.043,.069,steel)
        b.box('steel',d,x+s*.65,y-.356,.037,.247,.051,steel)
      }
    }
    edgeBarriers(ctx)
    if(!site.union)(site.generated?atlasDetails:ctx.id.startsWith('6')?irtDetails:canarsie(ctx.id)?canarsieDetails:bmtDetails)(ctx)
    else if(site.union==='R20'||site.union==='L03')unionBmtDetails(ctx)
  }
  private fan(d:number,x:number){
    const {b,y}=this,h=y-.92
    b.box('steel',d,x,y-.33,.092,.59,.1,steel)
    b.box('column',d,x,h+.34,.406,.063,.18,cast)
    for(const s of [-1,1]){
      b.place(ring,'column',d+s*.088,x,h,1,1,1,cast)
      b.place(ring,'steel',d+s*.091,x,h,.61,.61,.61,steel)
    }
    b.pipe('column',d-.12,d+.14,x,h,.086,cast)
    const radius=(a:number,r:number,shift:number)=>b.coord(d+shift,x+r*Math.sin(a),h+r*Math.cos(a))
    for(let i=0;i<12;i++){
      const theta=i*PI/6
      b.rod('steel',radius(theta,.065,-.105),radius(theta,.323,-.105),.006,0x686960)
      if(i%3===1)b.rod('column',radius(theta,.075,0),radius(theta+.36,.278,0),.024,0x4d504c,.083)
    }
  }
  private furniture(deck:Deck){
    const {station,b,f,plan:{site}}=this
    const {left:l,right:r,a,z,d:origin,island,inward}=deck
    const x=island?(l+r)/2:inward>0?r-1:l+1
    const first=origin-Math.floor((origin-a)/bay)*bay
    const landing=this.context(deck)
    // Union Square has 32 caged fans. Hang pairs above the two edge
    // aisles, between bends of the steelwork and clear of the stair cuts.
    if(site.union==='635')for(let i=0;i<8;i++){
      const d=origin+landing.north*((i-3.5)*4+.5)*bay
      for(const x of [l+1.32,r-1.32])this.fan(d,x)
    }
    const culver=culverHouses[landing.id]||['F20','F21','F22','F24','F25','F26','F27'].includes(landing.id)
    if(landing.id==='142')return
    if(liberty[landing.id]){
      libertyFurniture(landing)
      return placeSigns(b,station.st,deck,this.openings,f,this.y,this.halls,this.blocks)
    }
    if(landing.id==='A48'||landing.id==='A55'||landing.id==='A57'){
      expressFurniture(landing)
      return placeSigns(b,station.st,deck,this.openings,f,this.y,this.halls,this.blocks)
    }
    if(fultonLocal(landing.id)||landing.id==='A46'){
      localFurniture(landing)
      return placeSigns(b,station.st,deck,this.openings,f,this.y,this.halls,this.blocks)
    }
    if(landing.id==='137'||landing.id==='138'||landing.id==='228'||landing.id==='229'||landing.id==='230')return placeSigns(b,station.st,deck,this.openings,f,this.y,this.halls,this.blocks)
    if(culverIslands(landing.id)||landing.id==='F39'){
      islandPieces(landing)
      return placeSigns(b,station.st,deck,this.openings,f,this.y,this.halls,this.blocks)
    }
    // Use the same gaps in the art glass from either direction. Here the
    // regular furniture bays can all land in windows or stair openings.
    const wallBays=landing.id==='212'?[-32,43]:landing.id==='214'?[-23.7,26.75]:undefined
    const near=(d:number,radius:number)=>this.openings.some(h=>d+radius>h.a&&d-radius<h.z&&x>h.l-1&&x<h.r+1)
    for(let i=0,d=first+bay/2;d<z-2;i++,d+=bay){
      if(near(d,site.union==='635'||landing.id==='109'?3.15:1.6)||nearFultonDoor(landing,d)||downtownDoor(landing,d))continue
      const id=station.st.nyc!.id,offset=(d-origin)*(-b.course.dir)
      if(id==='702'&&(deck.slot===0&&Math.abs(Math.abs(offset)-51)<5||
        deck.slot===2&&offset> -17&&offset<10))continue
      if(id==='F20'&&bergenDoor(offset))continue
      if(id==='619'&&(Math.abs(offset)<4.683||deck.uptown&&offset< -71.43))continue
      if(id==='221'&&Math.abs(offset)<37.217)continue
      if(jeromeDoor(id,(d-(this.plan.a+this.plan.z)/2)*landing.north))continue
      if(id>='602'&&id<='612'&&reservePanel(id,(d-(this.plan.a+this.plan.z)/2)*landing.north,deck.uptown))continue
      if(id>='204'&&id<='220'&&wprWindow(id,(d-(this.plan.a+this.plan.z)/2)*landing.north,deck.uptown))continue
      if(id>='215'&&id<='220'&&wprDoor(id,(d-(this.plan.a+this.plan.z)/2)*landing.north,deck.uptown))continue
      if(islandReserve(id,(d-(this.plan.a+this.plan.z)/2)*landing.north))continue
      if(culverHouses[id]&&near(d,4.434))continue
      if(northOpening(id,(d-(this.plan.a+this.plan.z)/2)*landing.north))continue
      if(id==='412'){
        const u=(d-(this.plan.a+this.plan.z)/2)*landing.north
        if(u>liftBay-1.64&&u<liftDoor+1.64||Math.abs(u-jeromePanels)<3.23)continue
      }
      // Leave the full width of President's island free in front of
      // the ES304 comb. Passengers turn into it from both edges.
      if(id==='241'&&offset>34&&offset<41.5)continue
      if(id==='F21'&&(offset< -59||offset>73))continue
      if((id==='F24'||id==='F25'||id==='F26'||id==='F27')&&near(d,4.879))continue
      if(id==='F27'&&offset< -81&&!deck.uptown)continue
      if((id==='D26'||id==='S03')&&offset>24)continue
      if(id==='D27'&&(d-(this.plan.a+this.plan.z)/2)*landing.north< -81.876)continue
      if(id==='D28'&&near(d,6.257))continue
      if(id==='D32'&&Math.abs((d-(this.plan.a+this.plan.z)/2)*landing.north-hDoorCenter(deck.uptown))<3.894)continue
      if(id==='B16'&&offset< -67||id==='N04'&&Math.abs(offset)>65)continue
      if((id==='G08'||id==='F06'||id==='F01'||id==='707'||id==='712'||id==='D34'||id==='D37')&&
        this.blocks.some(q=>q.a<d+1.76&&q.z>d-1.76&&q.l<x+1&&q.r>x-1))continue
      if(archer(id)&&this.blocks.some(q=>q.a<d+2.17&&q.z>d-2.17&&q.l<x+1&&q.r>x-1))continue
      // Leave the Pacific St and arena ramp mouths open on both locals.
      if(id==='235'&&!island&&Math.abs(offset-(deck.uptown?-69.48:10.165))<7.81)continue
      // Tower at 57 St, the Lexington escalators and the Times Square
      // sightline between levels need the full width of the centre aisle.
      if(id==='R14'&&!deck.uptown&&offset< -82||id==='R11'&&Math.abs(offset-63)<10||
        id==='R16'&&Math.abs(offset-74.51)<7.8)continue
      // Number the bays from the same end on both directions of the
      // Culver run. The intermediate landings interrupt that pattern.
      const index=culver&&landing.north>0?2*Math.floor((origin-a)/bay)-1-i:i
      const slot=id==='124'||id==='126'?lincolnSlot(id,offset):
        id==='F25'&&Math.abs(offset-80.01)<1||id==='F27'&&Math.abs(offset-29.718)<1?4:index%11
      if(id==='F11'&&slot===4&&near(d,5.3))continue
      if(id==='F09'&&offset>(deck.uptown?27:79))continue
      if(id==='F12'||id==='L20'||id==='723'&&Math.abs(offset-79)<4.264)continue
      if(['A18','A19','A20','A21','A22','232','248','249'].includes(id)&&
        this.openings.some(h=>Math.abs((h.a+h.z)*.5-d)<14))continue
      if(deepStation(id)&&(['110','111','112'].includes(id)&&Math.abs(offset)<43||
        id==='A05'&&offset>12||id==='A06'&&Math.abs(offset)>48||id==='231'&&Math.abs(offset)<20))continue
      if(id==='B08'&&offset< -39&&(slot===2||slot===8))continue
      // Junction Boulevard seats are built into the bent-pipe name frames.
      if(id==='707'&&(slot===2||slot===8))continue
      if(!island&&this.halls.some(h=>Math.abs(h.x-x)<2&&d+1.7>h.a&&d-1.7<h.z))continue
      if(slot===2||slot===8){
        // Leave enough room to turn off the E 180 St stairs before
        // reaching the end of a 2.56 m bench on the island centerline.
        if(id==='D30'||id==='R15'||['Q03','Q04','Q05'].includes(id)||near(d,id==='213'?3.05:2.65))continue
        const back=island&&r-l>6
        const bench=(v:number,s:number)=>{
          woodBench(b,d,v,f,s)
          registerSeats(b,d,v,s)
        }
        bench(back?x-.34*inward:x,inward)
        if(back)bench(x+.34*inward,-inward)
        this.blocks.push({a:d-1.28,z:d+1.28,l:x-(back?.7:.36),r:x+(back?.7:.36)})
      }else if(slot===4){
        if(wallBays)continue
        if(id==='F22'&&Math.abs(offset)>55)continue
        // The single mid-platform control house at Avenue P keeps
        // the two call boxes toward the ends. Bay Parkway is skewed.
        if(culverHouses[id]&&(id==='F34'?Math.abs(offset)<55:
          id==='F32'?offset< -55:Math.abs(offset)>55))continue
        const call=id==='G09'&&Math.abs(offset-29.718)<.1?d-landing.north*2.073:d
        platformHelpPoint(landing,call,this.halls)
      }else if(slot===9){
        litterBin(b,d,x,f)
        this.blocks.push({a:d-.29,z:d+.29,l:x-.29,r:x+.29})
      }
    }
    if(wallBays)for(const v of wallBays)platformHelpPoint(landing,(this.plan.a+this.plan.z)/2+v*landing.north,this.halls)
    if(station.st.nyc!.id!=='723')placeSigns(b,station.st,deck,this.openings,f,this.y,this.halls,this.blocks)
  }
  private ends(){
    const {b,plan:{left,right,a,z,rails},f,y,station}=this
    const enclosed=!station.st.outside&&!(station.st.nyc!.id==='L20'&&station.st.nyc!.level==='upper')
    if(enclosed)for(const d of [a,z]){
      // Court Square's two crossovers pass over the 53 Street Line end
      // beams. Keep the concrete below their finished floor.
      const id=station.st.nyc!.id
      const floor=id==='F09'?3.895:regoPitch[id]?regoRise:Infinity
      const depth=Math.min(.93,f+floor-y+.035)
      b.box('cement',d,(left+right)/2,y-.075+depth/2,right-left+.45,depth,.37,0x65625c)
      b.box('steel',d,(left+right)/2,y-.148,right-left,.189,.403,0x353737)
      for(const x of [left+.12,right-.12])b.box('column',d,x,y/2,.23,y,.25,cast)
      for(const x of rails)for(const k of [-1,1]){
        if(station.st.nyc!.id==='230'&&(d-station.st.d)*b.course.dir<0&&
          (x-(left+right)/2)*k<0)continue
        b.box('steel',d,x+k*1.81,y/2,.16,y,.24,steel)
        b.box('paint',d,x+k*1.81,1.38,.171,.325,.257,0xf1b332)
      }
    }
    if(station.st.nyc!.id==='R23')canalStops(b,rails,a,z,f,y)
    if(station.st.nyc!.id==='L01')eighthAvenueStops(b,rails,f,y)
    if(enclosed&&station.st.nyc!.id!=='635'&&station.st.nyc!.id!=='A32')for(const deck of this.decks)for(const d of [deck.a,deck.z]){
      if(station.st.nyc!.id==='230'&&(d-deck.d)*b.course.dir<0)continue
      if(b.course.line.nyc&&terminalConcourse(b.course,d))continue
      if(station.st.nyc!.id==='G07'||downtownOpen(this.context(deck),d))continue
      if((station.st.nyc!.id==='F14'||station.st.nyc!.id==='G33'||station.st.nyc!.id==='F01')&&tailGate(this.context(deck),d))continue
      if(station.st.nyc!.id==='M22'&&!deck.uptown&&d===deck.z&&fultonLines.has(b))continue
      if(station.st.nyc!.id==='A46'&&!deck.level&&d===(b.course.dir>0?deck.a:deck.z))continue
      const {left:l,right:r}=deck,x=(l+r)/2,k=d===deck.a?1:-1
      // Small equipment room at the headwall, two short guardrails at
      // the ends of the yellow strips and a locked maintenance gate.
      const w=r-l-1.26
      b.box('cement',d,x,y/2,w,y,.214,0x99968d)
      b.box('column',d+k*.128,x,f+1.03,1.14,2.09,.087,cast)
      b.box('paint',d+k*.181,x,f+1.025,1.017,2.021,.046,0x546561)
      b.box('steel',d+k*.224,x+.384,f+1,.055,.15,.042,0xbcb9aa)
      for(let i=0;i<9;i++)b.box('rubber',d+k*.211,x,f+.24+i*.038,.73,.025,.025,steel)
      b.box('lamp',d+k*.23,x,f+2.28,.8,.059,.16,0xffddae)
      for(const s of [-1,1]){
        const end=x+s*(w/2+.297)
        for(const h of [.11,.6,1.16])b.box('paint',d,end,f+h,.6,.049,.054,0xe9b13e)
        for(const dx of [-.273,0,.273])b.pole('column',d,end+dx,f+.57,.026,1.18,steel)
      }
    }
    const {st,labels}=station
    if(st.nyc!.passing)return
    if(b.course.line.nyc)terminalDetails(this.context(this.decks[0]))
    const marker=st.d+st.half-1.15
    const deck=this.decks[0],edge=st.side>0?deck.left:deck.right
    const x=edge+st.side*.56
    b.box('column',marker,x,f+.8,.067,1.6,.079,steel)
    b.box('rubber',marker,x,f+1.46,.45,.45,.094,cast)
    b.face(labels.stop,marker-.05,x,f+1.46,.422,.422,0)
    for(const k of [-1,1])b.box('light',st.d+b.course.halfTrain+k*.13,0,.008,1,.01,.065,0xffbd36)
  }
  // Walk on the boarding side. Keep the camera clear of edges, stairs,
  // columns and furnishings even if the user holds a key across a hitch.
  spawn(){
    const st=this.station.st,eye=platformStart(st)
    if(!st.nyc!.decks&&st.nyc!.id!=='629')return eye
    const deck=this.decks[0],objects=[...this.blocks,...this.openings]
    const inside=(d:number,x:number,p:number)=>objects.some(q=>d>=q.a-p&&d<=q.z+p&&x>=q.l-p&&x<=q.r+p)
    // Start near a door, clear of the column and the opening behind it.
    // Reject a clear eye point that would still look straight into a post.
    const width=deck.right-deck.left
    // Along the fenced edges at the deep IRT stations a sightline aimed
    // at the train can cross a railing. Search the clear aisle between
    // the railing and the shaft before falling back to a tight view.
    const aisle=Array.from({length:Math.ceil(width/.18)},(_,i)=>.87+i*.18)
    for(const [pad,angle,reach] of [[.65,.38,6],[.42,.38,6],[.31,.38,6],[.31,.07,4],[.26,0,1.45]]){
      const yaw=st.side*angle,slope=Math.tan(yaw)
      const insets=reach<6?aisle:[Math.min(2.27,width*.42),1.91,1.46,2.57,1.14,.98]
      for(let i=0;i<=(reach<6?156:52);i++){
        const d=eye.d+(i%2?1:-1)*Math.ceil(i/2)*1.143
        if(d<deck.a+3||d>deck.z-3)continue
        for(const inset of insets){
          const x=st.side*(st.edge+inset)
          if(x<deck.left+.81||x>deck.right-.81||inside(d,x,pad+.34))continue
          let blocked=false
          for(let t=.25;t<reach;t+=.32){
            // Keep the immediate view broad enough to read the line of
            // columns. A single ray misses the side of a large tiled pier.
            if(inside(d+t,x-slope*t,pad*(.66+.39*Math.min(t,3.4)))){blocked=true;break}
          }
          if(!blocked)return {...eye,d,x,yaw}
        }
      }
    }
    return eye
  }
  choice(d:number,x:number,height:number){
    if(this.times)return this.times.choice(d,x,height)
    if(this.stacked?.onDeck(height))return this.stacked.choice(d,x)
    const id=this.station.st.nyc?.id
    const stairs=this.stacked&&id&&['626','D42','A25','A46','G05','G06'].includes(id)?[]:this.openings
    return platformChoice(this.b.course,this.station.st,this.decks,stairs,d,x,height)
  }
  transfer(d:number,x:number,height:number){
    if(this.times)return this.times.transfer(d,x,height)
    return galleryTransfer(this.b,d,x,height)
  }
  walk(d:number,x:number,forward:number,across:number,height=0,dt=0){
    if(this.times)return this.times.walk(d,x,height,forward,across,dt)
    if(this.stacked)return this.stacked.walk(d,x,height,forward,across,dt)
    if(this.floors)return walkLevels(this.floors,d,x,height,forward,across,dt)
    if(this.station.st.nyc?.id==='D40'||this.station.st.nyc?.id==='D41'){
      const q=beachWalk(this.b,d,x,height,forward,across,dt)
      if(q)return q
    }
    const moved=galleryWalk(this.b,d,x,height,forward,across,this.openings,this.blocks,this.decks,dt)
    if(moved)return moved
    const deck=this.decks[0]
    const count=Math.max(1,Math.ceil(Math.hypot(forward,across)/.1))
    const clear=(d:number,x:number)=>{
      const inside=(v:Rect)=>d>v.a-.25&&d<v.z+.25&&x>v.l-.25&&x<v.r+.25
      return !this.openings.some(inside)&&!this.blocks.some(inside)
    }
    for(let i=0;i<count;i++){
      const u=clamp(d+forward/count,deck.a+1.8,deck.z-1.8)
      const w=clamp(x+across/count,deck.left+.41,deck.right-.41)
      if(clear(u,x))d=u
      if(clear(d,w))x=w
    }
    return {d,x,height:0}
  }
  update(open:number,opposite:number,elapsed:number,present:boolean,parallel:number,returning=0,trains?:PlatformTrains){
    this.times?.update(elapsed)
    this.stacked?.update(elapsed,opposite,returning,trains?.alternate)
    const id=this.station.st.nyc!.id
    const [current,other]=this.decks
    const terminal=id==='D43'&&trains?[...new Set([...trains.uptown,...trains.downtown])]:undefined
    const arrivals=(deck:Deck)=>terminal??(!other&&deck.island?trains:
      deck.uptown?trains?.uptown:trains?.downtown)
    if(id==='S31'){
      // Both simulated tracks flank one island at St George. The other
      // five islands share a separate pair of timetable-only faces.
      const stopped=(north:boolean)=>(north?trains?.uptown:trains?.downtown)?.some(code=>routeLabel(code)==='SIR')
      updateClock(this.b,id,current.uptown,current.panels.clock,stopped(current.uptown)??present,
        false,elapsed,stopped(!current.uptown)??(opposite>0))
      updateClock(this.b,id,other.uptown,other.panels.clock,false,false,elapsed)
    }else{
      updateClock(this.b,id,current.uptown,current.panels.clock,present,parallel>0,elapsed,!other&&opposite>0,arrivals(current))
      for(let i=1;i<this.decks.length;i++){
        const deck=this.decks[i]
        updateClock(this.b,id,deck.uptown,deck.panels.clock,deck.opposite&&opposite>0,false,elapsed,false,arrivals(deck))
      }
    }
    if(this.fillers){
      const door=this.b.course.dir>0?open:opposite
      const local=this.station.st.side<0
      const neighbor=this.b.course.dir>0?parallel:0
      this.fillers.update(local?door:neighbor,local?neighbor:door)
    }
    updateEscalator(this.b,elapsed)
  }
}
