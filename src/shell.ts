import {$,action,icon,identityNotice} from './ui.ts'

// Keep both map canvases, the running game, and any open audio context mounted.
export const shell=`
  <section id="hub">
    <header id="topbar"></header>
    <div id="geography">
      <canvas id="base-map" aria-hidden="true"></canvas>
      <canvas id="markers"></canvas>
      <div id="shade"></div>
      <div id="hover-map" class="glass" hidden></div>
      <div id="selected-marker"><button data-do="stations"></button></div>
      <div id="panel-anchor">
        <button id="search" class="glass" data-do="search"></button>
        <article class="glass" id="card"></article>
        <button id="expand" data-do="expand" class="glass" hidden></button>
      </div>
      <div id="map-flags">
        <button id="positions" class="glass" data-do="trains"></button>
        <button class="glass" data-do="layers">${icon('Layers',18)}</button>
        <div id="layers" class="glass" hidden></div>
      </div>
      <div id="map-zoom"></div>
      <div id="scale"></div>
      <div id="map-footer"><a target="_blank" rel="noreferrer" href="https://openfreemap.org/">OpenFreeMap</a> · <a target="_blank" rel="noreferrer" href="https://openmaptiles.org/">© OpenMapTiles</a> · <a target="_blank" rel="noreferrer" href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a> <button data-do="credits"></button></div>
      <div id="railbar" class="glass"></div>
      <div id="map-key"></div>
    </div>
  </section>
  <section id="game" hidden></section>
  <div id="loading" hidden><div class="loader"><img width="46" src="/mark.svg" alt=""><strong id="preparing"></strong><span id="loading-message"></span><div><i></i></div><button data-do="cancel-load"></button></div></div>
  <dialog id="modal" class="glass" aria-labelledby="dialog-title">
    <div class="dialog-head"><h2 id="dialog-title"></h2></div>
    <div id="dialog-content"></div>
  </dialog>
  <div id="toast" class="glass" role="status" hidden></div>`

export function renderChrome(onMap=false){
  $('#hub').setAttribute('aria-label','New York City subway map')
  $('#markers').setAttribute('aria-label','New York City subway map. Select a station or train.')
  $('#topbar').innerHTML=`
    <div class="brand"><img src="/mark.svg" width="37" height="37" alt=""><div><b>NYC SUBWAY</b><span>SIMULATOR</span></div>
      <div class="identity-notice">${identityNotice()}</div>
    </div>
    <nav aria-label="Main">
      <button id="continue" data-do="continue" aria-label="Return to train" ${onMap?'':'hidden'}>${icon('Play',15)}<b>Resume</b><strong>Back</strong></button>
      <button data-do="map-home" class="current">${icon('MapIcon',17)}<span>Network map</span></button>
      <button data-do="status" aria-label="Service status">${icon('Activity',19)}<span>Service status</span><i id="service-alert" hidden></i></button>
    </nav>
    <div class="tools">
      <button id="online" data-do="status"><i></i><span>Connecting</span></button>
      <div class="tokyo-time" title="New York time"><time id="jst"></time><span>NYC</span></div>
      <div class="toolset">
        ${action('sound','Volume2','Toggle sound (M)',19,'sound')}
        ${action('settings','Settings','Settings',19)}
        ${action('help','CircleHelp','How to play',20)}
        ${action('full','Fullscreen','Full screen (F)',19,'full')}
      </div>
    </div>`
  $('#search').innerHTML=`${icon('Search',18)}<span>Find a station or line</span><kbd>/</kbd>`
  $('#positions').innerHTML=`${icon('TrainFront',17)}<b>Train list</b><span id="live-count"></span>${icon('ChevronRight',15)}`
  const layers=$('[data-do=layers]')
  layers.title='Map layers'
  layers.setAttribute('aria-label',layers.title)
  $('#map-zoom').innerHTML=`
    <div class="glass">${action('locate','LocateFixed','Center on selection',19)}${action('fit','Scan','Show all lines',19)}</div>
    <div class="glass">${action('in','Plus','Zoom in',21)}${action('out','Minus','Zoom out',21)}</div>`
  $('#map-footer [data-do=credits]').textContent='Credits'
  $('#railbar').setAttribute('aria-label','Choose a line')
  $('#map-key').innerHTML=`<span><b class="tri live"></b>Live (interpolated) <em id="number-live"></em></span><span><b class="tri"></b>Estimated <em id="number-model"></em></span>`
  $('#loading-message').textContent='Preparing train'
  $('[data-do=cancel-load]').textContent='Cancel'
  $('.dialog-head [data-do=dismiss]')?.remove()
  $('.dialog-head').insertAdjacentHTML('beforeend',action('dismiss','X','Close',21))
}
