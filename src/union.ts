// The short runs have their own stationing and track IDs. No mapping from
// an existing timetable index to a New York station. See docs/nyc-stations.
import type {Course,Platform,Track,Tracks} from './course.ts'
import {forkOffsets} from './nyc-canarsie-fork.ts'
import {type Dir,type Journey,type Line,mix,smoothstep} from './lines.ts'
import {getTrainSpec} from './train/fleet.ts'
import {routeColor} from './nyc-brand.ts'
import {murrayOffsets,hump,ramp,paired,trunk,expressDrop,switching,switchProgress} from './nyc-trackwork.ts'
import {tubeTransition,tubeOffsets} from './nyc-tubes.ts'
import {crossApproach,crossingTracks,crossingReturn,trackPitch as centers} from './nyc-crossovers.ts'
import {bridgeOffsets,citySpans} from './nyc-land.ts'
import {cityJourney,cityTracks} from './nyc-journey.ts'
import {citySites} from './nyc-decks.ts'
import {coneyOffsets,coneyReturn,coneyRunning,oceanOffsets} from './nyc-coney.ts'
import {isPlaza,plazaSeparation,plazaRunning,type Division} from './nyc-plaza.ts'
import type {Service} from './nyc-services.ts'
import {alignment,runs,type Service as Corridor} from './nyc-alignment.ts'

export type UnionId='635'|'R20'|'L03'
export type {Service} from './nyc-services.ts'
export type Site={
  generated?:boolean
  name:string;section:string;span:number;width:number;edge:number
  floor:number;post:number;band:number;border:number;inset:number
  seams?:number;union?:UnionId;stagger?:number;upWidth?:number;upEdge?:number;noPosts?:boolean
}

// Physical dimensions in metres. The handoff gives historical spans for
// the IRT and Broadway. Other spans, edge offsets, floors and RGB values
// are art / clearance choices and never written into the atlas as surveys.
const irt={span:160,width:4.22,edge:1.441,floor:1.097,inset:1.25,post:0xe3e1d8,band:0x296184,border:0x203b49}
const bmt={span:188,width:5.69,edge:1.615,floor:1.134,inset:1.067,post:0x275947,band:0x327260,border:0x143c35}
const canarsie={...bmt,span:160,inset:1,post:0xc8a756,band:0x57795e,border:0x274836}
export const sites:Record<string,Site>={
  '629':{...irt,name:'59 St',section:'STTS',width:4.57,post:0x164e82,edge:1.461},
  '630':{...irt,name:'51 St',section:'STBBTS',width:4.45,post:0x335960,edge:1.458},
  '632':{...irt,name:'33 St',section:'STTTTS',post:0x484d37,band:0x8f8864},
  '633':{...irt,name:'28 St',section:'STTTTS',band:0x385888},
  '637':{...irt,name:'Bleecker St',section:'STBBTS',width:5.24,edge:1.452,post:0x20445e,band:0x1e4d88},
  '638':{...irt,name:'Spring St',section:'STTTTS',post:0x1a514c,stagger:-90,edge:1.49,band:0x7e9cb1},
  '639':{...irt,name:'Canal St',section:'STBBTS',post:0x2b6244,band:0x3e6046},
  '634':{...irt,name:'23 St–Baruch College',section:'STTTTS',band:0x764787,border:0x52315c},
  '635':{...irt,name:'14 St–Union Sq',section:'XTITTITX',union:'635',width:8,edge:1.571,upWidth:6.2,upEdge:1.476,
    post:0x235282,stagger:96,inset:1.35,seams:.61},
  '636':{...irt,name:'Astor Pl',section:'STTTTS',stagger:-92,edge:1.49,post:0x175649,width:4.25,border:0x325746},
  '631':{...irt,name:'Grand Central–42 St',section:'TITTIT',width:8.25,edge:1.5,post:0xe5e4dc},
  '640':{...irt,name:'Brooklyn Bridge–City Hall',section:'XTITTITX',width:7.4,edge:1.48,post:0x882e30,band:0x992f32,border:0x482625},
  R11:{...bmt,name:'Lexington Av/59 St',section:'TIT',width:7.2,inset:1.06,post:0x386451},
  R13:{...bmt,edge:1.635,name:'5 Av/59 St',section:'STTS',width:4.62,inset:1.04,post:0xbb8339},
  R14:{...bmt,edge:1.635,name:'57 St–7 Av',section:'TITTIT',width:6.4,inset:1.07,post:0xccc3aa},
  R15:{...bmt,name:'49 St',section:'STTTTS',width:3.63,inset:.72,noPosts:true,post:0x373634},
  R16:{...bmt,edge:1.635,name:'Times Sq–42 St',section:'TITTIT',width:6.7,inset:1.09,post:0x27485a,span:206},
  R17:{...bmt,edge:1.635,name:'34 St–Herald Sq',section:'TITTIT',width:7.2,inset:1.21,post:0x973f30,seams:.3048},
  R20:{...bmt,name:'14 St–Union Sq',section:'TITTIT',union:'R20',span:187.5},
  R18:{...bmt,name:'28 St',section:'STTTTS',width:3.8,seams:.305,post:0x1a4a80},
  R19:{...bmt,name:'23 St',section:'STTTTS',width:3.8,seams:.305,post:0x1b426c},
  R21:{...bmt,name:'8 St–NYU',section:'STTTTS',width:3.8,seams:.305,post:0x293547},
  R22:{...bmt,name:'Prince St',section:'STTTTS',width:3.8,seams:.305,noPosts:true},
  R23:{...bmt,name:'Canal St',section:'STBBTS',width:4.7,seams:.305,post:0x8b3226,inset:1.18},
  Q01:{...bmt,name:'Canal St',section:'STTS',edge:1.665,noPosts:true,width:4.3,seams:.305,post:0x4a584a,band:0x984632,border:0x542b26},
  L01:{...canarsie,name:'8 Av',section:'TIT',span:166,width:8.2,post:0x8c2633},
  L06:{...canarsie,name:'1 Av',section:'STTS',noPosts:true,width:3.98,post:0xa6a393},
  L08:{...canarsie,name:'Bedford Av',section:'TIT',width:6.4,post:0x1e5346},
  L10:{...canarsie,name:'Lorimer St',section:'STTS',width:4.35,edge:1.716,post:0x385247},
  L02:{...canarsie,name:'6 Av',section:'TIT',width:6.4,inset:1.15,post:0xc2803c,seams:.61,band:0xa57434,border:0x4e4622},
  L03:{...canarsie,name:'14 St–Union Sq',section:'TIT',union:'L03',width:7.8,span:164},
  L05:{...canarsie,name:'3 Av',section:'STTS',width:3.75,span:152.4,seams:1.22,noPosts:true,band:0x2c7d88}
}
const staggerOf=(id:string)=>sites[id].stagger??0

export function unionJourney(service:Service,dir:Dir,startAtUnion:boolean,full=false):Journey{
  if(full||!Object.hasOwn(runs,service))return cityJourney(sites,service,dir,startAtUnion)
  const route=service as Corridor
  const run=runs[route],train=getTrainSpec(run.stock)
  if(route==='6')train.count=10
  const {path,sites:points,total,union}=alignment(route,1,full,staggerOf)
  const stops=points.filter(p=>!p.passing).map(({id,d})=>{
    const [x,y]=path[d/2],name=sites[id].name
    return {name,en:name,code:id,id,d,x,y}
  })
  const home=stops.findIndex(s=>s.code===union.id)
  const line:Line={code:'NYC'+route,operator:'MTA New York City Transit',color:routeColor(route),
    ink:route==='N'||route==='R'?'#111':'#fff',name:run.title,en:run.title,train,model:train.series,home,
    stops,path,length:total,max:64,accel:3.8,brake:4.1}
  return {line,start:startAtUnion?home:dir>0?0:stops.length-1,dir}
}

export function unionTracks(line:Line):Tracks{
  if(line.nyc)return cityTracks(sites,line)
  const route=line.code.slice(3) as Corridor
  const build=(dir:Dir):Track=>{
    const extended=['R11','L01','629'].includes(line.stops[0].code)
    const {path,trackPath,sites:points,union}=alignment(route,dir,extended,staggerOf)
    const stops:Track['stops']=[],passing:NonNullable<Track['passing']>=[]
    const profile:Track['profile']=[]
    for(const {id,d,level,passing:skip} of points){
      const site=sites[id],{section,width,span,edge,upWidth,upEdge}=site
      const island=section.includes('I')
      const local=route==='6'||route==='L'||route==='R'||route==='N'&&['R11','R14','R16'].includes(id)
      const side:Dir=island&&local?-1:1
      const platformLevel=id==='629'?(route==='4'?'lower' as const:'upper' as const):undefined
      const i=line.stops.findIndex(s=>s.code===id),name=site.name
      const st={d,i,side,src:i,span,width:dir<0?upWidth??width:width,
        nyc:{id,level:platformLevel,edge:dir<0?upEdge??edge:edge,uptown:dir<0,passing:skip},
        layout:island?'island' as const:'side' as const}
      if(skip){
        const [x,y]=path[d/2]
        passing.push({...st,stop:{id,code:id,name,en:name,d,x,y}})
      }else stops.push(st)
      // Hold both staggered decks level. Model grades only between sites.
      const base=id==='Q01'?level+5.52:platformLevel==='lower'?level+expressDrop(-1430):level
      profile.push([d+staggerOf(id)/2,base,(span+Math.abs(staggerOf(id)))/2+4])
    }
    const start=points[0].metres
    if(extended&&route==='L'){
      // The tubes dip under the East River between Avenue A and Bedford.
      for(const [u,h,r] of [[1800,-5,12],[2650,-27.2,48],[3150,-26.9,33],[3762,-10,14]])
        profile.push([dir*(u-start),h,r])
    }
    if(extended&&route==='4'){
      profile.push([dir*(-742-start),-17.32+expressDrop(-742),22],[dir*(-415-start),-7.8,14])
    }
    profile.sort(([a],[b])=>a-b)
    const zones:Track['zones']=[[0,1,56],[union.d-280,1,union.id==='635'?32:47],[union.d+240,1,56]]
    const adjust=route==='4'?(u:number)=>hump(u)+expressDrop(u):route==='N'?ramp:undefined
    const railLevel=adjust?(d:number)=>-adjust(start+dir*d):undefined
    return {path:trackPath,stops,passing,profile,zones,railLevel}
  }
  return {[line.code]:[build(1),build(-1)]}
}

export type Island={left:number;right:number;island:boolean;inward:number;d:number;opposite:boolean
  level?:number;slot?:number;boards?:[string,string?];platform?:'side'|'single'|'paired'|'shared';firstRight?:boolean;direction?:Dir
}

// Frame the doorway between two columns and keep the approach in sight.
export function platformStart(st:Platform){
  // Put the first stair flight against the opening above the tracks.
  if(st.nyc?.id==='635'){
    const {left}=section(st).decks[0]
    const pos=st.nyc.uptown?{d:st.d-1.42,x:left+2.25,yaw:-.15,pitch:.18}:
      {d:st.d+21.2,x:left+1.97,yaw:-.52,pitch:.21}
    return {index:st.index,height:0,...pos}
  }
  if(st.nyc?.id==='629'){
    const pos=st.nyc.uptown?{d:st.d-16,x:st.edge+2.46,yaw:.255,pitch:-.034}:
      {d:st.d-21.55,x:st.edge+2.64,yaw:.306,pitch:-.057}
    return {index:st.index,height:0,...pos}
  }
  if(st.nyc?.id==='L02'){
    const pos=st.nyc.uptown?{d:st.d-74,x:-st.edge-2.95,yaw:-.17,pitch:-.065}:
      {d:st.d+23,x:-st.edge-2.9,yaw:-.27,pitch:-.075}
    return {index:st.index,height:0,...pos}
  }
  const side=st.layout==='side'
  const herald=st.nyc?.id==='R17'
  const d=herald?st.d+(st.nyc?.uptown?42.4:-42.4):st.d-4*4.572-(side?2.286:.63)
  const inset=side?st.width!*.56:Math.min(2.34,st.width!*.32)
  return {index:st.index,height:0,d,x:st.side*(st.edge+inset),
    yaw:st.side*.34,pitch:-.098}
}

const sections=new WeakMap<Platform,ReturnType<typeof buildSection>>()
export function section(st:Platform){
  let result=sections.get(st)
  if(!result){result=buildSection(st);sections.set(st,result)}
  return result
}
function buildSection(st:Platform){
  const {id,uptown,decks:built}=st.nyc!
  if(built){
    const {stagger}=built
    return {...built,site:citySites[id],
      decks:built.decks.map(deck=>({...deck,d:st.d+(deck.opposite?stagger:0)})),
      a:st.d-st.half+Math.min(0,stagger),z:st.d+st.half+Math.max(0,stagger)}
  }
  const site=sites[id],{stagger=0}=site
  const edge=st.edge,width=st.width!
  const farEdge=(!uptown&&site.upEdge)||site.edge
  const farWidth=(!uptown&&site.upWidth)||site.width
  const twin=site.section==='XTITTITX'||site.section==='TITTIT',side=site.section[0]==='S'
  const pitch=2*edge+width,farPitch=2*farEdge+farWidth
  // X points right when looking ahead. The opposing train is to
  // the left in both directions. Separate the two local/express pairs.
  const local=st.side<0,passing=st.nyc!.passing
  const rails=twin?local?[0,-pitch,-pitch-centers,-pitch-farPitch-centers]:[pitch,0,-centers,-farPitch-centers]
    :passing?[centers,0,-centers,-2*centers]
    :side&&site.section!=='STTS'&&id!=='630'?[0,-centers,-2*centers,-3*centers]:[0,side?-centers:-pitch]
  const other=passing||twin&&!local?-centers:rails.at(-1)!
  const decks:Island[]=[]
  const add=(left:number,right:number,opposite=false)=>{
    decks.push({left,right,opposite,d:st.d+(opposite?stagger:0),island:!side,inward:opposite?-1:1})
  }
  if(side){
    add(rails[0]+edge,rails[0]+edge+width)
    add(rails.at(-1)!-farEdge-farWidth,rails.at(-1)!-farEdge,true)
  }else{
    add(rails[1]+edge,rails[0]-edge)
    if(twin)add(rails[3]+farEdge,rails[2]-farEdge,true)
  }
  return {site,decks,rails,other,stagger,
    a:st.d-st.half+Math.min(0,stagger)-(id==='635'&&!uptown?1.4:0),
    z:st.d+st.half+Math.max(0,stagger)+(id==='635'&&uptown?1.4:0),
    left:side?decks[1].left:rails.at(-1)!-2.48,right:side?decks[0].right:rails[0]+2.48}
}

// On land the pair can have several independent tracks between it. End
// those at a junction before easing the return track into its bridge slot.
// An explicit cut keeps the number of rails constant over each swept mesh.
type BridgeApproach={stop:Platform;edge:number;cut:number;end:number;direction:number;pitch:number}
const approaches=new WeakMap<Course,BridgeApproach[]>()
export function bridgeApproaches(c:Course){
  const known=approaches.get(c)
  if(known)return known
  const list:BridgeApproach[]=[]
  for(const span of citySpans(c)){
    if(span.kind==='broadway'||span.kind==='gowanus')continue
    for(const direction of [1,-1]){
      const end=direction>0?span.from:span.to
      const stop=c.nearestScenery(end)
      const {a,z,rails,other}=section(stop)
      const edge=direction>0?z:a
      const length=direction*(end-edge)
      if(length<=0)continue
      const cut=edge+direction*Math.min(155,length*.48)
      const pitch=centers*Math.max(1,rails.indexOf(other)-rails.indexOf(0))
      list.push({stop,edge,cut,end,direction,pitch})
    }
  }
  approaches.set(c,list)
  return list
}

// Return the physical tracks in right-to-left order through both bellmouths.
// Keep the full width through the far end of the staggered opposite island.
export function trackOffsets(c:Course,d:number,st=c.nearestScenery(d),branch=d){
  const tracks=nativeTracks(c,d,st,branch)
  const bore=tubeTransition(c,branch)
  return bore?tubeOffsets(c,bore,d,nativeOpposite(c,d,st,tracks),branch):tracks
}
function nativeTracks(c:Course,d:number,st:Platform,branch:number){
  const fork=forkOffsets(c,d,branch)
  if(fork)return fork
  const coney=coneyRunning(c,branch)
  if(coney)return coneyOffsets(c,coney,d,branch)
  const ocean=oceanOffsets(c,d,branch)
  if(ocean)return ocean
  if(isPlaza(st.nyc?.id)){
    const u=(st.d-branch)*c.dir
    // Away from the ends, list the running pair on the player's own
    // viaduct. The adjacent division has independent 3D rail frames.
    if(u< -st.half-.01)return [0,-centers]
    if(u>st.half+.01)return [0,-centers,-2*centers]
    return section(st).rails
  }
  // The 42 St shuttle uses the OUTER two tracks of the original four.
  // Keep the former express beds clear for the Bryant Park passage, then
  // spread the rails approaching the wider island at Grand Central.
  if(c.line.code==='NYCS'){
    const first=c.scenery[0],last=c.scenery.at(-1)!
    const t=smoothstep(first.d+184,last.d-184,d)
    return [0,mix(section(first).rails[1],section(last).rails[1],t)]
  }
  const pair=bridgeOffsets(c,branch)??paired(c,d,branch)
  if(pair)return pair
  const cross=crossApproach(c,st,branch)
  if(cross)return crossingTracks(cross,d)
  const {rails,a,z,other}=section(st)
  const player=rails.indexOf(0)
  const separated=murrayOffsets(c,d,player)
  if(separated)return separated
  // Hold a constant-width four-track box past the old 18 Street
  // platforms. All four running lines then part for Union Square.
  const u=trunk(c,d)
  if(st.nyc?.id==='635'&&u<2130){
    const end=trunk(c,c.dir>0?a:z)
    return rails.map((x,i)=>mix((player-i)*centers,x,smoothstep(1996,end,u)))
  }
  const adjacent=c.scenery[c.scenery.indexOf(st)+(d<st.d?-1:1)]
  // The Sixth Avenue locals bracket the Hudson Tubes for this whole
  // block. Only the platform side changes. Neither track crosses PATH.
  if(adjacent&&(st.nyc?.id==='D18'&&adjacent.nyc?.id==='D19'||
                st.nyc?.id==='D19'&&adjacent.nyc?.id==='D18')){
    const next=section(adjacent)
    const start=d<st.d?a:z,finish=d<st.d?next.z:next.a
    const k=Math.sign(finish-start)
    return [0,mix(other,next.other,smoothstep(0,(finish-start)*k,(d-start)*k))]
  }
  const room=adjacent?(d<st.d?a-c.sceneryBoundary(adjacent,st):c.sceneryBoundary(st,adjacent)-z):Infinity
  const t=smoothstep(0,Math.max(1,Math.min(st.nyc?.decks?199:155,room)),Math.max(a-d,d-z))
  if(c.line.nyc&&adjacent&&(branch<a||branch>z)){
    const join=bridgeApproaches(c).find(j=>j.stop===st&&j.direction*(branch-j.edge)>=0&&j.direction*(j.end-branch)>=0)
    if(join){
      const {edge,cut,end,direction,pitch}=join
      if(direction*(branch-cut)>=0){
        const u=smoothstep(0,Math.abs(end-cut),direction*(d-cut))
        return [0,-mix(pitch,centers,u)]
      }
      const u=smoothstep(0,Math.abs(cut-edge),direction*(d-edge))
      return rails.map((x,i)=>mix(x,centers*(player-i),u))
    }
  }
  // At a junction the outside running rails continue through the
  // bellmouth. Inner tracks can terminate there or arrive on another level.
  // Both approaches share a single pitch for the opposing through train.
  if(adjacent&&(st.nyc?.decks||adjacent.nyc?.decks)){
    const next=section(adjacent)
    const count=rails.indexOf(other)-player
    const their=next.rails.indexOf(next.other)-next.rails.indexOf(0)
    const span=Math.max(1,count,their)
    if(count>=1&&span>count){
      return rails.map((x,i)=>{
        const j=i-player
        return mix(x,-centers*(j<=0?j:j<=count?Math.round(j*span/count):j+span-count),t)
      })
    }
  }
  return rails.map((x,i)=>mix(x,(player-i)*centers,t))
}
export function oppositeOffset(c:Course,d:number){
  const st=c.nearestScenery(d)
  const bore=tubeTransition(c,d)
  const native=nativeOpposite(c,d,st,nativeTracks(c,d,st,d))
  if(!bore)return native
  const tracks=tubeOffsets(c,bore,d,native)
  return bore.tracks===3?tracks[2]:tracks[tracks.indexOf(0)+1]
}
function nativeOpposite(c:Course,d:number,st:Platform,tracks:number[]){
  const coney=coneyRunning(c,d)
  if(coney)return coneyReturn(c,coney,d)
  const plaza=plazaRunning(c,d)
  if(plaza)return -plazaSeparation(plaza.line,(d-plaza.st.d)*plaza.k)
  if(isPlaza(st.nyc?.id))return -plazaSeparation(st.nyc!.id as Division,(st.d-d)*c.dir)
  const bridge=bridgeOffsets(c,d)
  if(bridge)return bridge[1]
  const cross=crossApproach(c,st,d)
  if(cross)return d<cross.a?tracks[cross.returnIn]:d>cross.z?tracks[cross.returnOut]:crossingReturn(cross,d)
  const {rails,other}=section(st)
  if(switching(c,d))return -3*centers+2*centers*switchProgress(trunk(c,d))
  if(st.nyc?.decks?.separated){
    // The counter-service passes out of sight on a separate floor. Keep
    // its arc-length integrator smooth as it re-enters the visible track.
    const prev=c.scenery.indexOf(st)
    const left=c.scenery[prev-1],right=c.scenery[prev+1]
    const pitch=(at?:Platform)=>{
      if(!at)return centers
      const {rails,other}=section(at)
      return centers*Math.max(1,rails.indexOf(other)-rails.indexOf(0))
    }
    const own=pitch(st),from=left?c.sceneryBoundary(left,st):st.d-240,to=right?c.sceneryBoundary(st,right):st.d+240
    return -mix(Math.max(own,pitch(left)),Math.max(own,pitch(right)),smoothstep(from,to,d))
  }
  return tracks.length===2&&tracks[0]===0?tracks[1]:tracks[rails.indexOf(other)]
}
