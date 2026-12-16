import {$,action,icon} from './ui.ts'
import {arrow} from './wayfinding.ts'

// Keep the map and game canvases mounted when switching views.
export const shell=`
  <section id="hub">
    <header id="topbar"></header>
    <aside id="planner">
      <article id="card"></article>
    </aside>
    <div id="geography">
      <canvas id="markers"></canvas>
      <div id="selected-marker" hidden><button></button></div>
      <div id="map-tools"></div>
      <div id="map-flags">
        <button class="map-button" data-do="layers" aria-controls="layers" aria-expanded="false">${icon('Layers',21,2)}</button>
        <div id="layers" hidden></div>
      </div>
      <div id="map-zoom"></div>
      <div id="scale"></div>
      <div id="map-footer"><a target="_blank" rel="noreferrer" href="https://openfreemap.org/">OpenFreeMap</a> · <a target="_blank" rel="noreferrer" href="https://openmaptiles.org/">© OpenMapTiles</a> · <a target="_blank" rel="noreferrer" href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a> <button data-do="credits"></button></div>
    </div>
  </section>
  <section id="game" hidden></section>
  <div id="loading" hidden><div class="loader">
    <div id="loading-sign"></div>
    <div role="status" aria-live="polite"><strong id="preparing"></strong><span id="loading-message"></span></div>
    <div class="progress"><i></i></div><button data-do="cancel-load"></button>
  </div></div>
  <dialog id="modal" aria-labelledby="dialog-title">
    <div class="dialog-head"><h2 id="dialog-title"></h2></div>
    <div id="dialog-content"></div>
  </dialog>
  <div id="toast" role="status" hidden></div>`

export function renderChrome(){
  $('#hub').setAttribute('aria-label','New York City Subway')
  $('#planner').setAttribute('aria-label','Plan a trip')
  $('#markers').setAttribute('aria-label','New York City subway map. Select a station or use station search.')
  $('#topbar').innerHTML=`
    <h1><img src="/mark.svg" width="40" height="40" alt="">NYC Subway Simulator</h1>
    <div class="tools">
      <button id="continue" data-do="continue" hidden>${arrow('left',17)}Resume</button>
      <div class="nyc-time" title="New York time"><time id="ny-clock"></time> ET</div>
      <div class="toolset">
        ${action('sound','Volume2','Toggle sound (M)',21,'sound')}
        ${action('full','Fullscreen','Full screen (F)',21,'full')}
        <button data-do="settings" aria-haspopup="dialog" aria-label="Settings">${icon('Settings',21,2)}<span>Settings</span></button>
        <button data-do="help" aria-haspopup="dialog" aria-label="How to play">${icon('CircleHelp',21,2)}<span>How to play</span></button>
      </div>
    </div>`
  $('#map-tools').innerHTML=`
    ${action('collapse','PanelLeftClose','Hide trip planner',20,'map-button')}
    <button class="map-button" data-do="expand" aria-controls="planner" aria-label="Show trip planner">${arrow('right',20)}<span>Plan trip</span></button>
    <button id="search" class="map-button" data-do="search" aria-haspopup="dialog" aria-keyshortcuts="/" aria-label="Search stations or lines">${icon('Search',21,2.3)}<span>Search stations or lines</span><span class="short-label">Search</span><kbd>/</kbd></button>`
  const layers=$('[data-do=layers]')
  layers.title='Map layers'
  layers.setAttribute('aria-label',layers.title)
  $('#map-zoom').innerHTML=`
    ${action('locate','LocateFixed','Center on selection',21,'map-button')}
    ${action('fit','Scan','Fit map',20,'map-button')}
    <div class="map-button">${action('in','Plus','Zoom in',23)}${action('out','Minus','Zoom out',23)}</div>`
  $('#map-footer [data-do=credits]').textContent='Credits'
  $('[data-do=cancel-load]').innerHTML=arrow('left',15)+'Cancel'
  $('.dialog-head [data-do=dismiss]')?.remove()
  $('.dialog-head').insertAdjacentHTML('beforeend',action('dismiss','X','Close',23))
}
