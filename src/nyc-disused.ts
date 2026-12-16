// Scenery only. These are distances along an existing route, never stations,
// scenery stops, walking surfaces, or destinations for the timetable.
import type {Course,Platform,TrackStop} from './course.ts'
import {deanSpans} from './nyc-franklin.ts'
import {neckBegin,neckEnd} from './nyc-brighton-spur.ts'
import {manor} from './nyc-queens-branch.ts'
import {smoothstep,type Dir} from './lines.ts'

const old18=1929
export const shortLocal=67
export const worthLength=510*.3048
export const bridgeLength=180*.3048
// Limits of the separate two-track box relative to Carroll St. The
// express pair remains low after the locals fan out on either side.
export const bergenNorth=-936,bergenSouth=-370
const ramp=193
export function bergenLevel(u:number){
  // Bring the center roads up beside the north half of the station.
  const q=Math.min(u-bergenNorth+ramp,-u)/ramp
  if(q<=0)return 0
  if(q>=1)return -5.4
  const r=.145
  const t=q<r?q*q/(2*r):q>1-r?1-r-(1-q)**2/(2*r):q-r/2
  return -5.4*t/(1-r)
}

// The local platforms crest the hill under Broadway. Fit the 1910
// length between the later extensions of the two surviving stations.
export function westCrest(stops:TrackStop[]){
  const north=stops.find(s=>s.nyc?.id==='120'),south=stops.find(s=>s.nyc?.id==='121')
  if(north&&south)return (north.d+south.d)/2
}
export function localLift(delta:number){
  return .686*(1-smoothstep(shortLocal/2,168,Math.abs(delta)))
}

export type Relic='worth'|'18th'|'91st'|'bleecker'|'myrtle'|'bergen'|'dekalb'|'bridge'
export type Ruin={
  kind:Relic;dir:Dir;first:number;a:number;z:number;length:number
}
export function atSite(site:Ruin,u:number){return site.first+site.dir*u}
export function alongSite(site:Ruin,d:number){return (d-site.first)*site.dir}
export function platformSide(site:Ruin,s:number,u:number){
  // The 1948 extension was for ten cars downtown only. At Bleecker St
  // and Myrtle Av the surviving work is on the northbound side only.
  const north=s*site.dir<0
  if(site.kind==='worth'&&north)return u>=site.length-shortLocal-.00001
  if(site.kind==='bleecker'||site.kind==='myrtle')return north
  return true
}
// The short island at Bowling Green ends flush with the south end of
// the original platform. Its shuttle road has a bumper at the north end.
export function shuttleBuffer(c:Course,st:Platform){
  const {stagger,remnants}=st.nyc!.decks!
  const south=st.d+c.dir*st.half+(c.dir>0?Math.max(0,stagger):Math.min(0,stagger))
  return south-c.dir*remnants[0].outline!.length
}

// The two leads to the original South Ferry loop diverge to the east
// of the new approach. 270 feet of the old tunnel was reconstructed.
// Locate the junction relative to Rector, on both directions of the 1.
export const battery={begin:146,toe:152.4,split:152.4+270*.3048,portal:248,end:346,divider:449}
// Western Steinway trolley loop. The 1916 extension cut straight
// across the 50 ft radius. The surviving outside arc is south of both
// running tracks, with a vent near the eastern opening.
export const loopRadius=50*.3048,loopHalf=2.184
export type LoopMouth={d:number;side:number;west:boolean}
type Glimpse={a:number;z:number;subject:string;side:number;kind:'manor'|'canarsie'|'neck'}
type Layout={sites:Ruin[];cuts:number[];crest?:number;carroll?:number;rector?:number;loop?:LoopMouth[];outside?:Glimpse}
export function trolleyAt(c:Course,d:number){
  return disused(c).loop?.find(p=>Math.abs(p.d-d)<loopHalf)
}
const cache=new WeakMap<Course,Layout>()

export function disused(c:Course){
  const known=cache.get(c)
  if(known)return known
  const sites:Ruin[]=[],cuts:number[]=[]
  const layout:Layout={sites,cuts}
  cache.set(c,layout)
  const dir=c.dir,route=c.line.code.slice(3)
  // 'first' is at the north end, also on a northbound trip. Both views
  // therefore see the same missing bays, doors, wall tiles and debris.
  const add=(kind:Relic,first:number,length:number)=>{
    const end=first+dir*length
    const site={kind,dir,first,length,a:Math.min(first,end),z:Math.max(first,end)}
    sites.push(site);cuts.push(site.a,site.z)
    return site
  }
  if(route==='SF')for(const u of deanSpans)cuts.push(dir>0?u:c.length-u)
  if(route==='B'||route==='Q'){
    const neck=c.scenery.find(st=>st.nyc?.id==='D38')
    if(neck)for(const u of [neckBegin,neckEnd])cuts.push(neck.d+dir*u)
    if(neck&&route==='Q')layout.outside={a:neck.d+(dir>0?143:-361),z:neck.d+(dir>0?361:-143),
      subject:'Racetrack spur',side:1,kind:'neck'}
  }
  if(route==='J'||route==='Z'){
    const st=c.scenery.find(s=>s.nyc?.id==='J14')
    if(st){
      const d=st.d+dir*manor.crossing
      layout.outside={a:d-11,z:d+11,subject:'Brooklyn Manor',side:1,kind:'manor'}
    }
  }
  if(route==='L'){
    const end=c.scenery.find(s=>s.nyc?.id==='L29')
    if(end)layout.outside={a:end.d+(dir>0?-274:190),z:end.d+(dir>0?-190:274),
      subject:'Canarsie Yard',side:-dir,kind:'canarsie'}
  }
  if(route==='7'||route==='7X'){
    const central=c.scenery.find(st=>st.nyc?.id==='723')
    if(central){
      const middle=central.d+dir*(central.half+200*.3048)
      layout.loop=[true,false].map(west=>{
        const d=middle+dir*(west?loopRadius:-loopRadius)
        cuts.push(d-loopHalf,d+loopHalf)
        return {d,side:-dir,west}
      })
    }
  }
  if(route==='1'){
    const rector=c.scenery.find(st=>st.nyc?.id==='139')
    if(rector){
      layout.rector=rector.d
      for(const u of Object.values(battery))cuts.push(rector.d+dir*u)
    }
  }
  if(['1','2','3'].includes(route)){
    const crest=layout.crest=westCrest(c.scenery)
    if(crest!==undefined){
      add('91st',crest-dir*shortLocal/2,shortLocal)
      cuts.push(crest-168,crest+168)
    }
  }
  if(['4','5','6','6X'].includes(route)){
    const bowling=c.scenery.find(s=>s.nyc?.id==='420')
    if(bowling?.nyc?.decks)cuts.push(shuttleBuffer(c,bowling))
    const union=c.scenery.find(s=>s.nyc?.id==='634')
    if(union)add('18th',union.d+dir*(old18-1556),shortLocal)
    const bleecker=c.scenery.find(s=>s.nyc?.id==='637')
    if(bleecker)add('bleecker',bleecker.d-dir*(bleecker.half+76.2),76.2)
    const bridge=c.scenery.find(s=>s.nyc?.id==='640')
    if(bridge){
      // MM9 on the old IRT diagram, about 400 ft north of the new end
      // of Brooklyn Bridge. Leave the gap to the current station intact.
      const worth=add('worth',bridge.d-dir*(bridge.half+121.92+worthLength),worthLength)
      cuts.push(atSite(worth,worthLength-shortLocal))
      if(route==='4'||route==='5')add('bridge',bridge.d+dir*bridge.half,bridgeLength)
    }
  }
  const dekalb=c.scenery.find(s=>s.nyc?.id==='R30')
  if(dekalb){
    if(route!=='R'){
      // A293–A299, relative to the open platforms at A305–A311.
      add('myrtle',dekalb.d-dir*457.2,182.88)
    }
    add('dekalb',dekalb.d+dir*dekalb.half,48.768)
  }
  if(route==='FX'){
    const carroll=layout.carroll=c.scenery.find(s=>s.nyc?.id==='F21')?.d
    if(carroll!==undefined)add('bergen',carroll-dir*(740+94.5),189)
  }
  return layout
}
const subject:Record<Relic,string>={
  worth:'Worth St','18th':'18 St','91st':'91 St',bleecker:'Bleecker St',myrtle:'Myrtle Av',
  bergen:'Bergen St',bridge:'Brooklyn Bridge',dekalb:'DeKalb Av'
}

// Aim once from the rider's own car. The platform does not have to be
// in front of the cab. A rear car can still be passing it after the
// train has begun to brake for the next station.
export function passingView(c:Course,d:number,exterior=false){
  const {sites,loop,outside}=disused(c)
  // At Neck Road the old grade lies below the sill behind the wall
  // of the active railway. Offer its view only to an exterior camera.
  if(outside&&d>=outside.a-86&&d<outside.z&&(outside.kind==='neck')===exterior)return outside
  if(exterior)return
  if(loop){
    const first=c.dir>0?loop[1]:loop[0],last=c.dir>0?loop[0]:loop[1]
    if(d>=first.d-loopHalf-86&&d<last.d+loopHalf)
      return {subject:'Steinway loop',side:first.side,kind:'steinway'}
  }
  const p=sites.find(q=>{
    const tip=q.kind==='worth'&&q.dir<0?q.a+shortLocal:q.z
    return d>=q.a-86&&d<tip
  })
  if(!p)return
  const left=p.kind==='myrtle'||p.kind==='bleecker'?p.dir>0:
    p.kind==='dekalb'&&(c.line.code==='NYCB'||c.line.code==='NYCQ')
  return {subject:subject[p.kind],side:left?-1:1,kind:p.kind}
}

export function ruinAt(c:Course,d:number){
  return disused(c).sites.find(p=>d>=p.a&&d<p.z)
}
