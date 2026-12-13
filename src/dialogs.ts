import {lines,branches,stationKey,mainCode,routeName,jp,nyTime,terminal,type Line,type Network,type Journey,type Vehicle,type Feed,type Dir} from './lines.ts'
import {icon,$,action,badge,escape,dataBadge,rowText,jstatus,prefs,type Preferences} from './ui.ts'
import {DISCLAIMER,displayLine,displayCode} from './identity.ts'
import {stationName,place,lineName,modelName,serviceType,statusMessage} from './i18n.ts'

const d=$<HTMLDialogElement>
export function modal(title:string,body:string,kind='',focus=true){
  const el=d('#modal')
  $('#dialog-title').textContent=title
  $('#dialog-content').innerHTML=body
  $('#dialog-content').scrollTop=0
  el.dataset.kind=kind
  if(!el.open)el.showModal()
  if(focus) $('button',el)?.focus({preventScroll:true})
}
// The stations served by the most lines, one row each.
function majorStations(net:Network):[string,number][]{
  const best=new Map<string,[string,number,number]>()
  for(const code of lines)net[code].stops.forEach((st,i)=>{
    const key=stationKey(st),count=lines.filter(k=>net[k].stops.some(s=>stationKey(s)===key)).length
    if(!best.has(key))best.set(key,[code,i,count])
  })
  return [...best.values()].sort((a,b)=>b[2]-a[2]).slice(0,9).map(([code,i])=>[code,i])
}
export function lineList(net:Network,codes=branches,sel='',extra=false){
  const block=(display:string[])=>display.map(code=>{
    const l=net[code],label=displayLine(code)
    const ends=stationName(l.stops[0])+' – '+stationName(l.stops.at(-1)!)
    const subtitle=extra?label.operatorEn+' · '+ends:ends
    return `<button class="list-row" data-line="${code}">${badge(l,l.code)}
    <span class="value"><strong>${routeName(l)}</strong><small>${subtitle}</small></span>
    <span class="sub">${modelName(l)}</span>${code===sel?icon('Check',18):icon('ChevronRight',15)}</button>`
  }).join('')
  return groups.map(([title,test])=>{
    const part=codes.filter(c=>test(net[c])).sort((a,b)=>branches.indexOf(mainCode(a))-branches.indexOf(mainCode(b)))
    return part.length?heading(title)+block(part):''
  }).join('')
}
/** Numbered (A division) lines, lettered (B division) lines, then shuttles and the Staten Island Railway. */
const shuttle=(l:Line)=>l.short==='S'||l.division==='S'
const groups:[string,(l:Line)=>boolean][]=[
  ['Numbered lines',l=>l.division==='A'&&!shuttle(l)],
  ['Lettered lines',l=>l.division==='B'&&!shuttle(l)],
  ['Shuttles and Staten Island Railway',shuttle],
]
const heading=(title:string)=>`<h3 class="operator-heading">${title}</h3>`
export function stationRows(net:Network,code:string,indices:number[],current=-1){
  const l=net[code]
  return indices.map(i=>{
    const st=l.stops[i]
    const links=lines.filter(k=>k!==mainCode(code)&&net[k].stops.some(s=>stationKey(s)===stationKey(st)))
    return `<button class="list-row station ${i===current?'here':''}" data-stop="${code},${i}">
    ${badge(l,st.code,'num')}<span class="value"><strong>${stationName(st)}</strong><small>${escape(st.code)}</small></span>
    <span class="transfers">${links.map(id=>badge(net[id],id,'mini')).join('')}</span>
    ${i===current?icon('Check',18):icon('ChevronRight',15)}</button>`
  }).join('')
}

// Use the same keys in either language. Accept macrons and typographic dashes
// as well as the ASCII spellings used by the station data.
function searchKey(value:string){
  return jp(value).normalize('NFD').replace(/[\u0300-\u036f\u2011-\u2015−'’]/gu,'').normalize('NFC')
}
export function search(net:Network,active:Journey){
  const title='Search stations and lines'
  const hint='Times Sq, 14 St, A, 7'
  modal(title,`<div class="searchbox">${icon('Search',19)}<input id="query" type="search" autocomplete="off" spellcheck="false" placeholder="${hint}" aria-label="${title}"></div><div id="matches"></div>`,'search',false)
  const field=$<HTMLInputElement>('#query')
  const list=$('#matches')
  function results(){
    const q=searchKey(field.value)
    if(!q){
      list.innerHTML=`<h3>Major stations</h3>${majorStations(net).map(([code,i])=>stationRows(net,code,[i])).join('')}<h3>Lines</h3>${lineList(net,branches,active.line.code,true)}`
      return
    }
    const matching=branches.filter(code=>{
      const line=net[code], label=displayLine(code)
      return [line.operator,line.name,line.en,line.model,modelName(line),label.operator,label.operatorEn,label.name,label.en]
        .some(value=>searchKey(value).includes(q)) || searchKey(code)===q || searchKey(label.short)===q
    })
    // Enter picks the first result. Put exact matches (Canal St) ahead of partial ones (Canal St-Broadway).
    const full:string[]=[],partial:string[]=[]
    for(const line of Object.values(net))line.stops.forEach((st,i)=>{
      const keys=[st.name,st.en,st.code,displayCode(st.code)].map(searchKey)
      const exact=keys.includes(q)||keys[1]+'station'===q
      if(exact||keys.some(k=>k.includes(q))){
        const group=exact?full:partial
        group.push(stationRows(net,line.code,[i]))
      }
    })
    const stations=full.join('')+partial.join('')
    const exact = matching.filter(code=>{
      const label=displayLine(code)
      return [code,label.short,label.name,label.en].some(v=>searchKey(v)===q)
    })
    const other = matching.filter(code=>!exact.includes(code))
    list.innerHTML=lineList(net,exact,active.line.code,true)+(stations?`<h3>Stations</h3>`+stations:'')+
      lineList(net,other,active.line.code,true)||`<p class="empty">No matching stations or lines.</p>`
  }
  field.oninput=results
  field.onkeydown=e=>{
    if(e.key==='Enter'&&!e.isComposing){
      e.preventDefault()
      $('button',list)?.click()
    }
  }
  results();field.focus()
}
export function stationDialog(net:Network,plan:Journey){
  const line=plan.line
  modal(routeName(line)+' · Starting station',stationRows(net,line.code,line.stops.map((_,i)=>i),plan.start),'stations')
  $('.here')?.scrollIntoView({block:'center',behavior:'instant'})
}
export function directions(plan:Journey){
  const {line,start}=plan
  const list=([1,-1] as Dir[]).map(dir=>{
    const target=terminal(line,dir)
    if(target===start)return ''
    const name=stationName(line.stops[target]), next=stationName(line.stops[start+dir])
    const km=Math.abs(line.stops[start].d-line.stops[target].d)/1000
    return `<button class="list-row" data-dir="${dir}">${badge(line,line.stops[target].code,'num')}
     <span class="value"><strong>${'Toward '+name}</strong><small>${'Next stop · '+next+' · '+km+' km to destination'}</small></span>
     ${plan.dir===dir?icon('Check',20):icon('ChevronRight',16)}</button>`
  }).join('')
  modal('Choose a direction',`<h3>${'From '+stationName(line.stops[start])}</h3>${list}
  <button class="link-row" data-do="stations">${icon('MapPin',16)}Change starting station</button>`,'directions')
}
export function serviceDialog(net:Network,feed?:Feed){
  const part=(codes:string[])=>codes.map(c=>{
    const line=net[c],status=feed?.lines[c]
    const count=feed?.trains.filter(t=>t.line===c).length
    const time=status?.updatedAt?nyTime(status.updatedAt):''
    const source=!time?'':status?.source==='metro'?' · Checked '+time:' · Updated '+time
    const positions=count?''+trainCount(count)+' tracked':
      status?.closed?'Service ended':'No position data'
    return `<button class="list-row service" data-service="${c}">${badge(line)}<span class="value"><strong>${routeName(line)}</strong>
    <small>${escape(statusMessage(status))}${escape(source)}</small></span>
    <span class="aside">${jstatus(status)}<small>${positions}</small></span>${icon('ChevronRight',14)}</button>`
  }).join('')
  const checked=feed?'Last checked '+nyTime(feed.now)+' New York time':'Checking connection…'
  const refresh='Refresh'
  modal('Service status',`<div class="caption">${icon('Radio',16)}<span>${checked}</span><button data-do="refresh" title="${refresh}" aria-label="${refresh}">${icon('RefreshCw',16)}</button></div>
    ${groups.map(([title,test])=>{const codes=lines.filter(k=>test(net[k]));return codes.length?heading(title)+part(codes):''}).join('')}
    <p class="note">${DISCLAIMER} Service updates and train positions come from separate feeds. Check official notices for delays and suspensions.</p>
    <button class="link-row" data-do="credits">${icon('Info',17)}Data sources and estimates</button>`,'status')
}
function trainCount(n:number){
  return n+(n===1?' train':' trains')
}
export function trainRows(net:Network,ts:Vehicle[],selected?:Vehicle){
  return ts.map(t=>{
    const line=net[t.line]
    if(!line?.stops[t.from])return ''
    const end=t.from===t.destinationIndex
    const late=t.delay&&t.delay>=60?`<em class="late">+${Math.round(t.delay/60)} min</em>`:''
    const destination=escape(place(t.destination))
    return `<button data-vehicle="${escape(t.id)}" class="list-row train-row ${selected?.id===t.id?'here':''}">${badge(line,t.line)}
      <span class="value"><strong>${'To '+destination} <em>${escape(serviceType(t.type))}</em></strong><small>${rowText(t,line)} ${end?'· Final stop':''}${late}</small></span>
      <span class="aside"><small>${escape(t.number)}</small>${dataBadge(t)}</span>${icon('ChevronRight',15)}</button>`
  }).join('')
}
export function trainDialog(net:Network,plan:Journey,ts:Vehicle[],filter?:string){
  const code=filter??plan.line.code
  const list=ts.filter(t=>code==='live'?t.basis==='live':t.line===code)
  const source=list[0]?.basis
  const hasActual=list.some(t=>t.basis==='live')
  const mixed=hasActual&&list.some(t=>t.basis==='timetable')
  const text=!list.length?'No trains are available right now. Choose a starting station to ride or drive.':
    hasActual?'We interpolate train positions from reports at and between stations.'+
      (mixed?' Some positions on the '+lineName(code)+' are timetable estimates.':''):
    source==='timetable'?'Train positions are estimated from published timetables.':
    'Estimates use service frequencies and historical statistics. Train numbers and positions differ from actual services.'
  const live='Live trains only'
  modal('Train list',`<div class="select-line"><select id="train-filter" aria-label="Filter trains by line">
    <option value="live">${live}</option>${branches.map(k=>`<option value="${k}" ${code===k?'selected':''}>${displayCode(k)} · ${routeName(net[k])}</option>`).join('')}
    </select>${icon('ChevronDown',15)}<span>${trainCount(list.length)}</span></div>
    <p class="note">${text}</p>
    ${trainRows(net,list.sort((a,b)=>a.from-b.from||b.dir-a.dir),plan.train)}`,'trains')
  $<HTMLSelectElement>('#train-filter').onchange=e=>trainDialog(net,plan,ts,(e.target as HTMLSelectElement).value)
}
export function settings(){
  const pills=(key:keyof Preferences,opts:[string,string][])=>`<div class="pills">${opts.map(([v,k])=>`<button data-pref="${key}" data-val="${v}" aria-pressed="${String(prefs[key])===v}">${k}</button>`).join('')}</div>`
  const toggle:[string,string][]=[['true','On'],['false','Off']]
  const volume='Volume'
  modal('Settings',`
    <h3>${volume}</h3><div class="slider">${action('sound','Volume2','Sound',20,'sound')}<input type="range" aria-label="${volume}" data-range="volume" min="0" max="100" value="${Math.round(prefs.volume*100)}"><span id="vol-val">${Math.round(prefs.volume*100)}%</span></div>
    <h3>Graphics</h3>${pills('quality',[['auto','Auto'],['high','High'],['low','Low']])}
    <h3>Outdoor lighting</h3>${pills('light',[['real','New York time'],['day','Day'],['dusk','Dusk'],['night','Night']])}
    <h3>Camera shake</h3>${pills('shake',toggle)}
    <h3>Brake assist in Drive mode</h3>${pills('assist',toggle)}
    <p class="note">Brake assist slows the train before curves and stations. You still control departures, power and doors.</p>
    <button class="link-row" data-do="help">${icon('CircleHelp',17)}How to play</button>
    <button class="link-row" data-do="credits">${icon('Info',17)}Data sources and licenses</button>`,'settings')
}
export function help(){
  modal('How to play',`<div class="guide">
    <h3>Plan a trip</h3><p>Choose a line or a station on the map, then set your starting station and direction. To board a train already in service, select an arrow on the map or open the Train list. Once you board, the simulator takes over.</p>
    <h3>Ride</h3><p>The train stops automatically at each scheduled stop. Drag to look around. Switch between Cab, Interior, Window, Exterior and Front views. In Interior view, use the arrows at the top right to change cars. Select Sit to take a seat, or walk with W, A, S and D while standing.</p>
    <h3>Follow a live train</h3><p>When you ride a live train at 1× speed, position reports help the simulator adjust cruising speed and time at stations. If the feed drops out or the two positions drift too far apart, the ride continues independently.</p>
    <h3>Take a screenshot</h3><p>Press H or select the eye icon to hide the controls. Select the notice at the bottom right to bring them back.</p>
    <h3>Drive</h3><p>Close the doors and wait for the cab display to read “Closed”. Apply power, then coast when you reach the target speed. Slow down as the target speed drops. Look for the black STOP sign with a colored stripe. The distance beside the station name counts down to your stopping point. Stop within 1.25 m of it, then open the doors.</p>
    <div class="keys">${[
      ['Open or close doors','Space'],['More power','↑ / W'],['More braking','↓ / S'],
      ['Coast','N'],['Emergency brake','B'],['Change view','V / 1–5'],
      ['Look around or zoom','Drag / scroll'],['Reset view','R'],
      ['Switch between Ride and Drive','C'],['Change simulation speed','T'],
      ['Stops and elevation profile','L'],['Toggle network map','G'],
      ['Pause or resume','P'],['Toggle HUD','H'],['Mute or unmute','M'],
      ['Toggle fullscreen','F'],['Menu','Esc']
    ].map(([en,key])=>`<div><span>${en}</span><kbd>${key}</kbd></div>`).join('')}</div>
    <p>While you learn to drive, try Brake assist in Settings. If you overshoot the marker, choose Adjust stop.</p>
    <button class="link-row" data-do="credits">${icon('Info',17)}About the data</button></div>`,'help')
}
export function credits(){
  const link=(url:string,label:string)=>`<a target="_blank" rel="noreferrer" href="${url}">${label}</a>`
  const gtfs=link('https://new.mta.info/developers','static GTFS subway schedule')
  const osm=link('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors')
  const odbl=link('https://opendatacommons.org/licenses/odbl/1-0/','ODbL 1.0')
  const polyHaven=link('https://polyhaven.com/','Poly Haven')
  const freesound=link('https://freesound.org/','Freesound')
  modal('Data sources and licenses',`<div class="guide">
    <h3>Unofficial fan project</h3>
    <p>${DISCLAIMER} This independent simulator is made by a fan for fun. Route bullets, line colours and station names follow New York City’s subway so riders recognise them. It is not endorsed by any transit operator.</p>
    <h3>Tracks, stations and schedules</h3>
    <p>Lines, stop order, station names and route colours are adapted from the public ${gtfs}. Map data ${osm} (${odbl}). Additional map sources include Geofabrik, OpenFreeMap and OpenMapTiles.</p>
    <p>Track geometry follows the published route shapes. Station depths, platform layouts, grades and curve speeds are estimates. Station interiors, trains and sounds are original recreations based on public photos and descriptions. Cars are numbered from the front in the direction of travel.</p>
    <h3>Train positions</h3>
    <p>Where a live feed is available, the simulator interpolates reported positions between stations. Otherwise it estimates trains from the published schedule and service frequencies. Estimated trains do not match real train numbers or positions.</p>
    <h3>Art, audio and software</h3>
    <p>Materials and HDR environments come from ${polyHaven} (CC0). Station ads and building façades use generated imagery. The simulator uses Inter, Barlow Condensed, Lucide and Three.js.</p>
    <p>Ambient sounds use edited CC0 recordings by manuke, RutgerMuller and LamaMakesMusic on ${freesound}. Synthesized sounds respond to train speed and your controls.</p>
    <p class="note">This simulator is unofficial. For real journeys, check official travel and service information.</p></div>`,'credits')
}
