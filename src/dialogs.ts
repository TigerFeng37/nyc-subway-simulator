import {icon,$,action,prefs,type Preferences} from './ui.ts'

const d=$<HTMLDialogElement>
export function modal(title:string,body:string,kind='',focus=true){
  const el=d('#modal')
  $('#dialog-title').textContent=title
  $('#dialog-content').onkeydown=null
  $('#dialog-content').innerHTML=body
  $('#dialog-content').scrollTop=0
  el.dataset.kind=kind
  if(!el.open)el.showModal()
  if(focus) $('button',el)?.focus({preventScroll:true})
}
export function settings(){
  const pills=(key:keyof Preferences,opts:[string,string][])=>`<div class="pills">${opts.map(([v,k])=>`<button data-pref="${key}" data-val="${v}" aria-pressed="${String(prefs[key])===v}">${k}</button>`).join('')}</div>`
  const toggle:[string,string][]=[['true','On'],['false','Off']]
  const volume='Volume'
  modal('Settings',`
    <h3>${volume}</h3><div class="slider">${action('sound','Volume2','Sound',20,'sound')}<input type="range" aria-label="${volume}" data-range="volume" min="0" max="100" value="${Math.round(prefs.volume*100)}"><span id="vol-val">${Math.round(prefs.volume*100)}%</span></div>
    <h3>Train announcements</h3>${pills('announcements',toggle)}
    <p class="note">English announcements play on equipped trains. SMEE cars use door chimes only.</p>
    <h3>Graphics</h3>${pills('quality',[['auto','Auto'],['high','High'],['low','Low']])}
    <h3>Ambient occlusion</h3>${pills('ambientOcclusion',[['auto','Auto'],['on','On'],['off','Off']])}
    <p class="note">Adds soft shadows around seats and column bases. Auto skips this effect on Low or when the game reduces resolution to its minimum.</p>
    <h3>Outdoor lighting</h3>${pills('light',[['real','NYC time'],['dawn','Dawn'],['day','Day'],['golden','Golden hour'],['dusk','Dusk'],['night','Night']])}
    <h3>Camera shake</h3>${pills('shake',toggle)}
    <h3>Brake assist in Drive mode</h3>${pills('assist',toggle)}
    <p class="note">Brake assist slows the train before curves and stations. You still control departures, power and doors.</p>
    <button class="link-row" data-do="help">${icon('CircleHelp',17)}How to play</button>
    <button class="link-row" data-do="credits">${icon('Info',17)}Data sources and licenses</button>`,'settings')
}
export function help(){
  modal('How to play',`<div class="guide">
    <h3>Plan a trip</h3><p>Pick a featured station, tap the map, search by name or choose a line. Check your starting station and direction before you ride. View stops shows stops and transfers. All stations returns to the full map.</p>
    <h3>Ride</h3><p>Walk with WASD or the touch pad and drag to look around. Walk up to an open door, check the destination and tap Board or press E. You enter the car beside you. Press E again to step off, or request the next stop while the train is moving.</p>
    <h3>Change trains</h3><p>Trains keep moving while you explore. Follow the platform signs, take the stairs or use a marked transfer. Wait at the edge to watch the next train arrive. Space skips to its approach. Use X or Wait for next to choose a service when several share the track.</p>
    <h3>Old City Hall</h3><p>Search for Old City Hall or stay aboard a downtown 6 at Brooklyn Bridge. The train passes the closed platform on the right. Use Swap sides in Window to see the bronze plaques. Choose Platform and open Views to see the glass dome.</p>
    <h3>Drive</h3><p>Press Space to close the doors. Once the train is ready, use ↑ to apply power, N to coast and ↓ to brake. Match the target speed as you approach the next station. Stop within 1.25 m of the marker and open the doors. Brake assist is available in Settings.</p>
    <div class="keys">${[
      ['Open or close doors while driving','Space'],['More power','↑ / W'],['More braking','↓ / S'],
      ['Coast','N'],['Emergency brake','B'],['Change view','V / 1–6'],
      ['Get off or view platform','6'],['Walk / move faster','WASD / Shift'],['Board, get off or transfer','E'],
      ['Wait for the next train','Space'],['Choose a train or platform','X'],['Station views or swap window sides','O'],
      ['Look around or zoom','Drag / scroll'],['Reset view','R'],
      ['Switch between Ride and Drive','C'],['Change simulation speed','T'],
      ['Stops and elevation profile','L'],['Toggle subway map','G'],
      ['Pause or resume','P'],['Toggle HUD','H'],['Mute or unmute','M'],
      ['Toggle fullscreen','F'],['Menu','Esc']
    ].map(([label,key])=>`<div><span>${label}</span><kbd>${key}</kbd></div>`).join('')}</div>
    <button class="link-row" data-do="credits">${icon('Info',17)}Credits</button></div>`,'help')
}
export function credits(){
  const link=(url:string,label:string)=>`<a target="_blank" rel="noreferrer" href="${url}">${label}</a>`
  const stations=link('https://data.ny.gov/Transportation/MTA-Subway-Stations/39hk-dx4f','MTA Subway Stations')
  const tracks=link('https://catalog.data.gov/dataset/mta-dos-track-linear-referencing-system-lrs','MTA track data')
  const entrances=link('https://data.ny.gov/d/i9wp-a4ja','MTA Subway Entrances and Exits')
  const buildings=link('https://data.cityofnewyork.us/d/5zhs-2jue','NYC Building Footprints')
  const streets=link('https://data.cityofnewyork.us/d/inkn-q76z','NYC Street Centerline')
  const osm=link('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors')
  const odbl=link('https://opendatacommons.org/licenses/odbl/1-0/','ODbL 1.0')
  const tiles=link('https://openfreemap.org/','OpenFreeMap')+' · '+link('https://openmaptiles.org/','© OpenMapTiles')
  const polyHaven=link('https://polyhaven.com/','Poly Haven')
  const freesound=link('https://freesound.org/','Freesound')
  const audio=link('/licenses/audio.md','Recordings and audio credits')
  modal('Credits',`<div class="guide">
    <h3>NYC Subway Simulator</h3>
    <p>This independent simulator is unaffiliated with the MTA. Trains and stations use MTA marks and route symbols. Station layouts and running times are approximations. All trips are simulated.</p>
    <h3>Tracks, stations and map</h3>
    <p>${stations} · ${tracks} · ${entrances}<br>${buildings} · ${streets}<br>${osm} (${odbl})<br>${tiles}</p>
    <h3>Art, audio and software</h3>
    <p>${`Materials and HDR environments come from ${polyHaven}. Station ads and building façades use generated imagery. Field recordings come from ${freesound}. The closing warning is Charlie Pellett’s voice, recorded on board at 50th Street by carroll27. Station names are synthesized with Kokoro.`} ${audio}</p>
    <p>Three.js · Lucide · Inter · Barlow Condensed</p>
  </div>`,'credits')
}
