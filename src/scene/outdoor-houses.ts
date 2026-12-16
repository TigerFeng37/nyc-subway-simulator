import {channelHouse} from './channel-station.ts'
import {westHouse} from '../nyc-west-end.ts'
import {brightonSites} from '../nyc-brighton-kings.ts'
import {flushingEl} from './corona-plan.ts'
import {atlasStops,routeLabel} from '../nyc-atlas.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import {dyreTower} from './dyre-platforms.ts'
import {halls as wprMezzanines} from './wpr-plan.ts'
import {wprHouse} from './wpr-mezzanine.ts'
import {houses as queenAnne} from './wpr-ports.ts'
import {gunHouse} from './wpr-gun-house.ts'
import {islandScreens} from './wpr-island.ts'
import {wakefieldRoom} from './wpr-wakefield.ts'
import {HALF,tint} from './geometry.ts'
import {plate,entranceFace,crewDoor} from './union-signs.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {center,directions,spans,across} from './outdoor-members.ts'
import {exteriorSkin,windowLight} from './outdoor-surfaces.ts'
import {finish,ink,green,cream,type Finish} from './outdoor-profile.ts'
import {aquariumHouse} from './outdoor-aquarium.ts'
import {surfEntrance} from './outdoor-stillwell.ts'
import {howardGallery} from './outdoor-howard.ts'
import {yankeeHouse} from './outdoor-yankee.ts'
import {jeromeHouse} from './jerome-house.ts'
import {localHouse} from './jerome-local-house.ts'
import {locals as pelhamLocals} from './pelham-el-plan.ts'
import {woodHouse} from './pelham-el-local.ts'
import {big as pelhamMajor} from './pelham-access.ts'
import {largeHouse} from './pelham-house.ts'
import {houses} from './mcdonald-plan.ts'
import {mcdonaldHouse} from './mcdonald-house.ts'
import {liberty} from './liberty-plan.ts'
import {libertyHouses} from './liberty-avenue.ts'
import {neptuneHouse} from './mcdonald-neptune.ts'
import {bedfordPark} from './jerome-bedford.ts'
import {mosholu} from './jerome-mosholu.ts'
import {woodlawn} from './jerome-woodlawn.ts'
import {localPlans} from './jerome-local-plan.ts'
import {valleyHouse} from './outdoor-manhattanville.ts'
import {brightonHouse} from './outdoor-brighton.ts'
import {oceanHouse} from './outdoor-ocean.ts'
import {plazaHall} from './outdoor-plaza.ts'
import {plaza} from './outdoor-plaza-access.ts'
import {rockawayTerminal} from './outdoor-rockaway.ts'
import {airTrain} from './outdoor-airtrain.ts'
import {howardShell} from './outdoor-howard-shell.ts'
import {smithEntry} from './outdoor-smith-entry.ts'

type Landing={at:number;h:number;direction:number;shaft:Opening}
type Hall={a:number;z:number;l:number;r:number;h:number;flights:Landing[]}
type Building={trim:number;roof:number;infill:number;house:boolean;glass:boolean;brick:boolean;t:number}

function entrance(ctx:BayContext){
  const {b,id}=ctx
  const stop=atlasStops[id]
  const routes=stop.routes.map(routeLabel)
  return plate(b,'outdoor-entrance-'+id,1248,224,entranceFace(stop.name.replaceAll('-','–'),routes.join('')))
}

// Each stair cut bears its own signed direction and rise. A crossover
// can serve several offset staircases without filling in their wells.
function halls(ctx:BayContext){
  const {f,openings,id,plan}=ctx,landing:Landing[]=[]
  for(const shaft of openings){
    if(!shaft.ascent||shaft.entry===false||shaft.z-shaft.a<3.04)continue
    const down=shaft.opening==='down'
    const direction=(shaft.ascent??1)*(down?-1:1)
    const at=direction>0?shaft.z:shaft.a
    const h=f+(down?-1:1)*(shaft.rise??3.98)
    landing.push({at,direction,h,shaft})
  }
  const result:Hall[]=[]
  const deep=id==='D43'?4.33:5.68
  const extra=id==='D43'?.29:id==='S11'?2.16:1.813
  for(const p of landing.sort((l,r)=>l.at-r.at)){
    const u=p.at+p.direction*deep
    const a=Math.min(p.at,u)-.176,z=Math.max(p.at,u)+.176
    const other=result.find(q=>Math.abs(q.h-p.h)<.22&&a<q.z+3.14&&z>q.a-3.14)
    if(other){
      other.a=Math.min(other.a,a);other.z=Math.max(other.z,z);other.flights.push(p)
    }else result.push({a,z,h:p.h,l:plan.left-extra,r:plan.right+extra,flights:[p]})
  }
  if(id==='S09')for(const q of result){
    if(ctx.north<0)q.l=plan.left-14.88
    else q.r=plan.right+14.88
  }
  return result
}

function palette(ctx:BayContext,hall:Hall,style:Finish):Building{
  const {id,f}=ctx,down=hall.h<f
  const aero=id==='H01'||id==='S11'
  const glass=aero||id==='H04'||id==='R03'||id==='D43'||id==='S01'||id==='L22'
  const cottage=id==='D29'||id==='D30'||id==='D32'
  const brick=style.viaduct||style.sir||['401','505','D31','D32','D33','B21'].includes(id)
  const roof=cottage?0x8e4836:id==='L22'?0x8d3133:style.cap
  const trim=id==='D43'?0x34566a:aero?0x8a9799:cottage?0x484e43:style.metal
  const infill=cottage?0xe7ca91:brick?0x985139:style.openCut?0xd8bf93:cream
  const house=!glass&&!down
  const t=down?2.628:id==='D43'?2.543:aero?4.513:cottage?3.72:3.17
  return {trim,roof,infill,house,glass,brick,t}
}

function endWindows(ctx:BayContext,q:Hall,building:Building,d:number,l:number,r:number,s:number){
  if(r-l<.13)return
  const {b,id}=ctx,{trim,t,glass,house,infill,brick}=building,{h}=q
  const base=glass?.224:.876
  const w=r-l,count=Math.max(1,Math.round(w/(house?2.51:1.599)))
  const step=w/count,top=t-.317
  const skin=brick?exteriorSkin(b,'brick'):house?'cement':'column'
  b.box(skin,d,center(l,r),h+base*.5,w,base,.114,infill)
  b.box('column',d,center(l,r),h+top+.155,w,.323,.162,trim)
  for(const y of [base,top])b.box('steel',d,center(l,r),h+y,w,.071,.182,trim)
  for(let i=0;i<count;i++){
    const x=l+(i+.5)*step
    const y=h+center(base,top)
    if(house&&i%3===0){
      b.box(skin,d,x,y,step+.021,top-base,.128,infill)
      if(step>1.032){
        b.box('column',d+s*.091,x,y,step*.822,top-base-.27,.057,trim)
        b.box('paint',d+s*.133,x,y,step*.781,top-base-.369,.025,0x384446)
        for(const k of directions)b.box('column',d+s*.149,x+step*.127*k,y,.049,top-base-.31,.055,trim)
        b.box('cement',d+s*.118,x,h+base+.107,step*.877,.117,.317,cream)
      }
    }else{
      const decorated=!!atlasStops[id].art&&i%7===4&&!glass
      if(decorated)flushPanel(b,windowLight(b,id,i%3),d,x,y,step,top-base,s*.027)
      else b.box('glass',d,x,y,step,top-base,.047,0xaccacd)
    }
    b.box('column',d,l+i*step,y,.094,top-base,.154,trim)
    if(glass||house)b.box('steel',d,x,h+top-.41,step,.052,.109,trim)
  }
  b.box('column',d,r,h+t/2,.14,t,.166,trim)
  if(glass){
    const panels=Math.max(1,Math.round(w/5.6))
    for(let i=0;i<panels;i++){
      const x=l+w*i/panels,u=x+w/panels
      b.rod('column',b.coord(d+s*.105,x,h+base),b.coord(d+s*.105,u,h+top),.045,trim,.102)
      b.rod('column',b.coord(d+s*.106,u,h+base),b.coord(d+s*.106,x,h+top),.045,trim,.102)
    }
  }
}

function doors(ctx:BayContext,q:Hall,building:Building){
  const {b}=ctx,{a,z,l,r,h}=q,{trim,infill,t,brick}=building
  const d=center(a,z),w=Math.min(2.62,(z-a)*.59)
  for(const s of directions){
    const x=s>0?r:l
    for(const k of directions){
      const u=d+k*(z-a+w)*.25
      b.box(brick?exteriorSkin(b,'brick'):'column',u,x,h+t/2,.14,t,(z-a-w)/2,infill)
      b.box('column',d+k*w*.5,x,h+1.197,.228,2.397,.128,trim)
      b.box('column',d+k*w*.25,x,h+1.116,.077,2.232,w*.497,trim)
      b.box('glass',d+k*w*.25,x+s*.053,h+1.378,.049,1.412,w*.395,0xbdcfd2)
      b.box('steel',d+k*.128,x+s*.148,h+1.256,.069,.655,.067,0xbab89f)
    }
    const signW=Math.min(z-a-.21,3.395)
    b.box('column',d,x,h+t-.184,.178,.368,z-a,trim)
    b.box('rubber',d,x+s*.111,h+2.433,.099,signW/5.55+.043,signW+.041,ink)
    b.face(entrance(ctx),d,x+s*.168,h+2.433,signW,signW/5.55,s*HALF)
    b.box('column',d,x+s*.437,h+2.817,.904,.132,signW+.443,trim)
    b.box('strip',d,x+s*.638,h+2.733,.143,.034,1.77,0xfff6e5)
  }
}

function crest(ctx:BayContext,q:Hall,building:Building){
  const {b,id}=ctx,{a,z,l,r,h}=q,{t,roof,trim,house}=building
  const d=center(a,z),x=center(l,r),w=r-l
  const pitch=house?.284:id==='D43'?.047:id==='S11'?.213:.108
  const depth=(z-a)*.5+.571,height=depth*pitch
  for(const k of directions){
    b.box(exteriorSkin(b,'roof'),d+k*depth*.5,x,h+t+height*.5,w+.867,.168,
      Math.hypot(depth,height),roof,0,-k*Math.atan(pitch))
    b.box('column',d+k*depth,x,h+t-.046,w+1.016,.241,.107,trim)
  }
  b.box('steel',d,x,h+t+height+.081,w+.966,.095,.194,trim)
  for(const k of directions)for(const s of directions){
    const p=s>0?r+.385:l-.385
    b.rod('column',b.coord(d,p,h+t+height),b.coord(d+k*depth,p,h+t),.091,trim,.136)
  }
  for(let u=l+.219;u<r;u+=3.048){
    b.box('column',d,u,h+t-.044,.107,.144,z-a,trim)
    b.box('strip',d,u,h+t-.122,.202,.04,1.42,0xfff9db)
  }
}

// Dress the whole flight, including open landings on exposed street stairs.
function streetFlight(ctx:BayContext,x:number,at:number,dir:number,low:number,high:number,c:number){
  if(high-low<.36)return
  const {b}=ctx
  const width=1.982,total=Math.round((high-low)/.175),rise=(high-low)/total
  const sections=Math.ceil(total/14),count=Math.ceil(total/sections)
  let d=at,h=high
  for(let j=0;j<sections;j++){
    const n=Math.min(count,total-j*count)
    if(n<1)break
    const length=.288*n,down=h-n*rise,end=d+dir*length
    const landing=j+1<sections?1.512:.47
    for(let i=0;i<n;i++){
      const u=d+dir*(i+.5)*.288,y=h-rise*(i+1)
      b.box('cement',u,x,y-rise*.5,width,.044+rise,.299,0x8f8b7e)
      b.box('steel',u+dir*.127,x,y+.01,width-.163,.024,.042,0xa9a89f)
    }
    b.box('cement',end+dir*landing/2,x,down-.129,width,.251,landing+.077,0x918d81)
    for(const k of directions){
      const edge=x+k*(width/2-.057)
      for(const y of [-.21,.154,.99]){
        b.rod('column',b.coord(d,edge,h+y),b.coord(end,edge,down+y),y<0?.092:.039,c,y<0?.201:0)
        b.rod('column',b.coord(end,edge,down+y),b.coord(end+dir*landing,edge,down+y),y<0?.097:.037,c,y<0?.189:0)
      }
      for(let i=0;i<=n;i++){
        const u=d+dir*.288*i
        b.box('column',u,edge,h-i*rise+.39,.057,1.182,.053,c)
      }
      if(j+1<sections){
        b.box('column',end,edge,center(low,down),.151,down-low,.152,c)
        b.box('column',end+dir*landing,edge,down+.508,.091,1.116,.099,c)
      }
    }
    d=end+dir*landing;h=down
  }
}

function bridgeDetails(ctx:BayContext,q:Hall,building:Building,ground:number){
  const {b,id,f}=ctx,{l,r,a,z,h}=q
  if(id==='S11'||id==='L28'||id==='S30'||id==='S09'||id==='S01'||id==='H04'){
    for(const k of directions){
      const x=k>0?r+1.368:l-1.368,d=center(a,z),top=h+building.t+1.038
      b.box('glass',d,x,top/2,2.651,top,3.246,0x96b6c3)
      for(const j of directions)for(const s of directions)b.box('column',d+j*1.65,x+s*1.33,
        center(-.51,top),.16,top+.51,.174,building.trim)
      for(let i=0;i<top;i+=1.93)b.box('steel',d,x,i,2.786,.118,3.369,building.trim)
      b.box('column',d,x,top,3.236,.163,3.731,building.roof,0,0,k*.082)
      b.box('paint',d,x+k*1.377,h+1.17,.097,2.343,1.682,0x666965)
    }
  }
  if(id==='D43'&&h<f)surfEntrance(ctx,ctx.north>0?ctx.plan.a:ctx.plan.z,-ctx.north,ground+.01)
}

function hallBuilding(ctx:BayContext,q:Hall,style:Finish){
  const {b,f,id,openings}=ctx,{a,z,l,r,h}=q
  const building=palette(ctx,q,style),{trim,t}=building
  const down=h<f
  const d=center(a,z),m=center(l,r),width=r-l
  const holes=openings.filter(o=>down?o.opening==='down':o.opening!=='down')
  spans(a,z,l,r,holes,(a,z,l,r)=>{
    b.sweep('cement',a,z,[[l,h-.289],[l,h],[r,h],[r,h-.289],[l,h-.289]],0xa89d86,1.413)
  })
  for(const k of directions){
    const here=k>0?z:a
    // Opposite platforms at Broadway Junction reach the same glazed
    // footbridge on staggered flights. The leading wall needs an opening
    // at each crossing, even at a shaft whose landing is further inside.
    const runs=holes.filter(o=>o.a<here+.32&&o.z>here-.32)
    let edge=l
    for(const shaft of runs.sort((x,y)=>x.l-y.l)){
      endWindows(ctx,q,building,here,edge,shaft.l,k)
      b.box('column',here,center(shaft.l,shaft.r),h+t-.122,shaft.r-shaft.l,.243,.187,trim)
      edge=Math.max(edge,shaft.r)
    }
    endWindows(ctx,q,building,here,edge,r,k)
    spans(here-.112,here+.112,l,r,runs,(a,z,l,r)=>{
      if(z-a>.18)across(b,here,l,r,h-.243,.215,.389,trim)
    })
    if(!down||h< -3.88){
      for(const x of [l+.423,r-.423]){
        const ground=style.ground
        if(ground<h-.33)b.box('column',here,x,center(ground,h),.319,h-ground,.337,trim)
      }
    }
  }
  if(down){
    const trim=building.trim
    b.box('column',d,m,h-.303,width,.352,z-a,trim)
    for(const k of directions){
      const x=k>0?r-.871:l+.871
      b.box('column',d,x,h-.212,2.061,.422,z-a+.566,trim)
    }
  }else crest(ctx,q,building)
  doors(ctx,q,building)
  if(id!=='D43'&&style.ground<h-.82){
    for(const k of directions){
      const x=k>0?r+1.23:l-1.23
      b.box('cement',d,x,h-.157,2.516,.301,z-a+.184,0x88857b)
      streetFlight(ctx,x,k>0?z:a,k,style.ground,h,trim)
    }
  }
  bridgeDetails(ctx,q,building,style.ground)
}

// A short passage from the racetrack platform continues across the
// parking area toward the enclosed casino walkway. End-only terminals
// have a street house beyond their buffer stops instead of a bridge.
function levelExit(ctx:BayContext,style:Finish){
  const {id,b,plan,deck,f,north}=ctx
  if(id==='H01'){
    const x=deck.inward>0?deck.right:deck.left,s=deck.inward,d=deck.d
    const l=Math.min(x,x+s*26.42),r=Math.max(x,x+s*26.42)
    const q={a:d-1.991,z:d+1.991,l,r,h:f,flights:[]}
    const building=palette(ctx,q,style)
    b.box('cement',d,center(l,r),f-.24,r-l,.466,4.067,0x928675)
    for(const k of directions)endWindows(ctx,q,building,d+k*1.993,l,r,k)
    for(let v=l;v<r;v+=6.096)b.box('column',d,v,.216,.385,1.639,.498,0x707a78)
    crest(ctx,q,building)
  }else if(id==='H15')rockawayTerminal(ctx)
  else if(['L29','S09','501','S31'].includes(id)){
    const s=id==='501'||id==='S31'?north:-north
    const d=s>0?plan.z:plan.a
    const ramp=s!==north
    const lead=ramp?11:id==='501'?10:2.65,depth=7.496,h=ramp?f-.82:f
    const a=Math.min(d+s*lead,d+s*(lead+depth)),z=Math.max(d+s*lead,d+s*(lead+depth))
    // Dyre has northward tail tracks on both sides of the crew room.
    const crew=id==='501',bay=plan.decks[0]
    const q={a,z,l:crew?bay.left+.48:plan.left,r:crew?bay.right-.48:plan.right,h,flights:[]}
    const t=id==='S31'?3.38:3.472
    const building={...palette(ctx,q,style),house:true,t,trim:id==='S31'?0x445b56:green}
    b.box('cement',center(a,z),center(q.l,q.r),center(Math.min(style.ground,-.59),h),q.r-q.l,
      h-Math.min(style.ground,-.59),z-a,0x938b81)
    for(const k of directions)endWindows(ctx,q,building,k>0?z:a,q.l,q.r,k)
    crest(ctx,q,building)
    for(const q of plan.decks){
      const x=center(q.left,q.right)
      if(!ramp)b.box('cement',d+s*lead*.5,x,h-.145,q.right-q.left,.284,lead+.034,0x948e7d)
      b.box('column',d+s*(lead-.1),x,h+1.469,3.742,2.949,.211,green)
      for(const k of directions)b.box('paint',d+s*(lead-.229),x+k*.791,h+1.156,1.449,2.296,.148,0x293a39)
      if(crew){
        flushPanel(b,crewDoor(b),d+s*(lead-.229),x+.791,h+1.68,.305,.108,-s*.091)
        continue
      }
      flushPanel(b,deck.panels.exit,d+s*(lead-.226),x,h+2.583,2.17,.486,-s*.147)
      if(id!=='S31')streetFlight(ctx,x,d+s*(lead+depth),s,style.ground,h,green)
    }
  }
}

function mouthFrames(ctx:BayContext,style:Finish){
  const {b,id,openings,y,f}=ctx
  for(const q of openings){
    if(!q.ascent||q.opening==='both'||q.z-q.a<3.04)continue
    const down=q.opening==='down'
    const face=(down?1:-1)*q.ascent
    const d=(face===1?q.z:q.a)+face*.186
    const c=id==='D43'?0x34566a:style.metal
    // A hanging exit sign still needs a rail at uncovered stairs.
    for(const x of [q.l,q.r]){
      b.box('column',d,x,center(f,y),.132,y-f,.14,c)
      b.box('steel',d,x,f+.261,.163,.533,.171,tint(c,.76))
    }
    b.box('column',d,center(q.l,q.r),y-.066,q.r-q.l+.171,.139,.194,c)
    if(!down){
      for(const x of [q.l,q.r])b.sweep('column',q.a,q.z,[[x-.054,y-.105],[x-.054,y+.05],[x+.054,y+.05],[x+.054,y-.105]],c)
    }
  }
}

export function stationHouses(ctx:BayContext){
  if(ctx.id==='501'){
    dyreTower(ctx)
    return levelExit(ctx,finish(ctx))
  }
  if(ctx.id>='502'&&ctx.id<='505')return
  if(queenAnne[ctx.id])return
  if(ctx.id==='201'){
    islandScreens(ctx)
    return wakefieldRoom(ctx)
  }
  if(ctx.id==='208'){
    islandScreens(ctx)
    if(ctx.deck.left===ctx.plan.decks[0].left)gunHouse(ctx)
    return
  }
  if(['101','103','104','106','107','108','109'].includes(ctx.id))return
  if(flushingEl(ctx.id))return
  if(['J27','L22','719','710','702','F23','N04','B16','M08','S01','213'].includes(ctx.id))return
  if(ctx.id==='D42')return aquariumHouse(ctx)
  if(ctx.deck.left!==ctx.plan.decks[0].left)return
  const style=finish(ctx)
  if(ctx.id==='H03'){
    howardGallery(ctx)
    howardShell(ctx)
    airTrain(ctx)
    return
  }
  if(ctx.id==='H04')channelHouse(ctx)
  if(ctx.id==='414')return yankeeHouse(ctx)
  if(ctx.id==='412'||ctx.id==='413')return jeromeHouse(ctx)
  if(localPlans[ctx.id])return localHouse(ctx)
  if(pelhamLocals[ctx.id])return woodHouse(ctx)
  if(pelhamMajor[ctx.id])return largeHouse(ctx)
  if(wprMezzanines[ctx.id])return wprHouse(ctx)
  if(houses[ctx.id])return mcdonaldHouse(ctx)
  if(liberty[ctx.id])return libertyHouses(ctx)
  if(ctx.id==='F39')return neptuneHouse(ctx)
  if(ctx.id==='405')return bedfordPark(ctx)
  if(ctx.id==='402')return mosholu(ctx)
  if(ctx.id==='401')return woodlawn(ctx)
  if(ctx.id==='116')return valleyHouse(ctx)
  if(westHouse(ctx.id)||ctx.id==='D43')return
  if(brightonSites[ctx.id])return
  if(ctx.id==='D40')return brightonHouse(ctx)
  if(ctx.id==='D41')return oceanHouse(ctx)
  if(plaza(ctx.id))return plazaHall(ctx)
  mouthFrames(ctx,style)
  if(ctx.id==='F22')return smithEntry(ctx,entrance(ctx),style.ground)
  for(const q of halls(ctx))hallBuilding(ctx,q,style)
  levelExit(ctx,style)
}
