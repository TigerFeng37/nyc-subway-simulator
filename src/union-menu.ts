import {modal} from './dialogs.ts'
import {lineName,stationName} from './i18n.ts'
import {hasCityHallLoop,terminal,type Journey,type Line,type Network,type Dir} from './lines.ts'
import {displayCode} from './identity.ts'
import {borough,callsAt,canBoard,cityHallSearch,directionName,family,findTrips,itinerary,lineGrid,uniqueLines,variants,type Call,type FeaturedStation} from './trip-planner.ts'
import {$,badge,escape,icon} from './ui.ts'
import {arrow,directionArrow} from './wayfinding.ts'
import {frontFile} from './train-front.ts'
import {canChangeStock,stockOptions} from './rolling-stock.ts'

const names=(line:Line)=>escape(lineName(line.code))
const serviceName=(line:Line)=>displayCode(line.code)+' · '+names(line)
const lineButton=(line:Line,selected?:Line)=>{
  const label=serviceName(line)
  return `<button data-line="${line.code}" title="${label}" aria-label="${label}" aria-pressed="${line===selected}">${badge(line)}</button>`
}
function grid(net:Network,selected?:Line){
  return lineGrid.map(key=>lineButton(selected&&family(selected)===key?selected:net['NYC'+key],selected)).join('')
}
function linePicker(net:Network,line?:Line){
  const title=line?`<button data-do="overview">${arrow('left',15)}All stations</button>`:'<span>Choose a line</span>'
  return `<div class="pick-line">
    <div class="section-title">${title}
      <button data-do="services" aria-haspopup="dialog">All services${arrow('right',15)}</button>
    </div>
    <div id="railbar" role="group" aria-label="Choose a line">${grid(net,line)}</div>
  </div>`
}

function stationCards(picks:FeaturedStation[]){
  return picks.map(({trip:{line,start,dir,cityHall},caption},i)=>{
    const stop=line.stops[start],origin=escape(stationName(stop))
    const title=cityHall?'Old City Hall loop':origin
    const trip=cityHall?'Old City Hall loop from '+origin+' without stopping':origin+' toward '+escape(stationName(line.stops[terminal(line,dir)]))
    return `<button class="station-card" data-featured="${i}" aria-label="${trip} · ${displayCode(line.code)} train">
      <img src="/art/stations/${stop.code}.webp" width="832" height="468" alt="" draggable="false" decoding="async" loading="lazy">
      <span class="station-info">${badge(line)}
        <span><strong>${title}</strong><small>${escape(caption)}</small></span>
        ${arrow('right',18)}
      </span>
    </button>`
  }).join('')
}

export function browseCard(net:Network,picks:FeaturedStation[]){
  return `${linePicker(net)}
    <section class="featured" aria-labelledby="featured-title">
      <div class="section-title">
        <h2 id="featured-title">Featured stations</h2>
        <button data-do="featured" aria-haspopup="dialog">View all ${picks.length}${arrow('right',15)}</button>
      </div>
      <div class="station-picks">${stationCards(picks)}</div>
    </section>`
}

export function stationGallery(picks:FeaturedStation[]){
  modal('Featured stations',`<div class="station-picks">${stationCards(picks)}</div>`,'featured')
}
function direction({line,start,dir,cityHall}:Journey,d:Dir){
  if(d===1&&hasCityHallLoop(line)&&start===line.stops.length-1)
    return `<button data-do="city-hall" aria-pressed="${!!cityHall}">
      <b>${icon('RotateCcw',17)}Old City Hall</b><span>Loop to uptown track</span></button>`
  const available=canBoard(line,start,d)
  const title=available?directionName(line,start,d):'No boarding'
  const end=stationName(line.stops[terminal(line,d)])
  return `<button data-dir="${d}" aria-pressed="${d===dir}" ${available?'':'disabled'}>
    <b>${directionArrow(line,d)}${escape(title)}</b>
    <span>${escape(end)}</span></button>`
}

export function tripCard(net:Network,plan:Journey){
  const {line,start,dir}=plan,{stops,train}=line
  const station=stops[start],end=terminal(line,dir)
  const count=itinerary(plan).length-1
  const miles=(Math.abs(stops[end].d-station.d)/1609.344).toFixed(1)
  const choose='Change line'
  const stock=canChangeStock(line)
  const details=stock?'Change rolling stock':'Train details'
  const model=train.series+' · '+train.count+' cars'
  const destination=escape(stationName(stops[end]))
  return `${linePicker(net,line)}
    <div class="equipment">
      <div class="service-title">
        <span class="service-head">${badge(line)}
          <button class="model" data-do="stock" aria-haspopup="dialog" title="${details}" aria-label="${details} · ${model}">
            ${model}${icon(stock?'ChevronDown':'Info',15,2.4)}
          </button>
        </span>
        <strong>${dir===1&&family(line)==='A'?names(line).split(' · ')[0]:names(line)}</strong>
        <span class="destination">${plan.cityHall?'via the Old City Hall loop':'to '+destination}</span>
        <button class="change" data-do="services" aria-haspopup="dialog" aria-label="${choose} · ${serviceName(line)}">${choose}${icon('ChevronDown',16,2.5)}</button>
      </div>
      <button class="art" data-do="train" aria-haspopup="dialog" title="${details}" aria-label="${train.series} · Train details">
        ${portrait(plan)}${icon('Maximize',15,2)}
      </button>
    </div>
    <div class="trip-plan">
      <div class="section-title"><label for="union-station">Starting station</label><span class="borough">${borough(station)}</span></div>
      <div class="origin">
        <select id="union-station">${stops.map((s,i)=>
          `<option value="${s.code}" ${i===start?'selected':''}>${escape(stationName(s))}</option>`).join('')}</select>
        ${icon('ChevronDown',20,2.7)}
      </div>
      <div class="section-title" id="dir-label">Direction</div>
      <div class="directions" role="group" aria-labelledby="dir-label">${direction(plan,1)}${direction(plan,-1)}</div>
      <button data-do="stops" class="run" aria-haspopup="dialog">
        <span aria-live="polite">${plan.cityHall?'Ride through · No stop':count+(count===1?' stop':' stops')+' · '+miles+' mi'}</span>
        <b>${plan.cityHall?'View loop':'View stops'}${arrow('right',15)}</b>
      </button>
    </div>
    <div class="actions">
      <button class="btn light" data-do="ride">Ride${arrow('right',24)}</button>
      <button class="btn amber" data-do="drive">Drive${arrow('right',24)}</button>
    </div>`
}

function portrait({line,dir}:Journey){
  const dest=escape(stationName(line.stops[terminal(line,dir)]))
  return `<img class="train-photo" src="/art/front/${frontFile(line,dir)}" width="640" height="768"
    alt="${line.train.series} · ${serviceName(line)} ${('to '+dest)}" fetchpriority="high" draggable="false">`
}

export function trainDetails(plan:Journey){
  const {line,start,dir}=plan,{train}=line
  const dest=escape(stationName(line.stops[terminal(line,dir)]))
  const options=stockOptions(line)
  const choose=options.length>1
  const title=choose?'Rolling stock':train.series
  const picker=choose?`<div class="stock-picker" role="group" aria-label="${title}">
    ${options.map(t=>`<button data-stock="${t.series}" aria-pressed="${t.series===train.series}">
      <strong>${t.series}</strong><small>${t.count} cars</small>
    </button>`).join('')}
  </div>`:''
  const details=[
    ...(choose?[['Model',train.series+(train.series===options[0].series?' (default)':'')]]:[]),
    ['From',escape(stationName(line.stops[start]))],
    ['To',plan.cityHall?'Brooklyn Bridge · Uptown':dest],
    ['Lead car','#'+train.number],
    ['Train length',train.count+' cars · '+Math.round(train.length*train.count/.3048)+' ft'],
    ['Gangways',train.series==='R211T'?'Open within 5-car units':'End doors'],
    ['Doors per side',train.doors.length]
  ]
  modal(title,`${picker}<div class="stock">
    ${portrait(plan)}
    <div><div class="trip-heading">${badge(line)}<strong>${names(line)}</strong></div>
    <dl>${details.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    </div></div>${choose?`<button class="btn amber done" data-do="dismiss">Done${arrow('right',18)}</button>`:''}`,'train',!choose)
  if(choose)$('#modal [data-stock][aria-pressed=true]').focus({preventScroll:true})
}

function lineRow(line:Line,current?:Line,index?:number){
  const which=index==null?`data-line="${line.code}"`:`data-stop="${line.code},${index}"`
  const end=stationName(line.stops.at(-1)!),start=stationName(line.stops[0])
  return `<button class="list-row" ${which}>${badge(line)}
    <span class="value"><strong>${names(line)}</strong><small>${escape(start)} ↔ ${escape(end)}</small></span>
    ${line===current?icon('Check',19,2.5):icon('ChevronRight',17,2)}</button>`
}

export function services(net:Network,line?:Line,related?:Line){
  const options=related&&variants(related)
  if(options){
    const rows=options.map(code=>lineRow(net['NYC'+code],line)).join('')
    modal('Choose a service',rows+`<button class="link-row" data-do="lines">All services${arrow('right',16)}</button>`,'services')
    return
  }
  const groups=lineGrid.map(key=>{
    const base=net['NYC'+key]
    return (variants(base)??[key]).map(k=>lineRow(net['NYC'+k],line)).join('')
  })
  modal('All services',`
    <div class="line-directory" role="group" aria-label="Choose a line">${grid(net,line)}</div>
    <div class="all-services">${groups.join('')}</div>`,'lines')
}

export function transfer(calls:Call[],current?:Line){
  const {line,index}=calls.find(c=>c.line===current)??calls[0]
  modal(stationName(line.stops[index]),`<h3>Board a train here</h3>${calls.map(c=>lineRow(c.line,current,c.index)).join('')}`,'transfer')
}

export function stopsDialog(net:Network,plan:Journey){
  const {line,start,dir}=plan
  if(plan.cityHall){
    modal('Old City Hall loop',`<div class="trip-heading">${badge(line)}
      <div><strong>Brooklyn Bridge to Brooklyn Bridge</strong>
      <small>Leave the downtown platform and return on the uptown track.</small></div></div>
      <p>Look out the right window for the tiled vaults, chandeliers and leaded glass. The train passes without stopping.</p>
      <p>The curved 240-foot platform was too short for longer trains. Old City Hall closed in 1945.</p>
      <p>Use <b>Swap sides</b> in Window for the bronze plaques. In Platform, open <b>Views</b> and choose <b>Glass dome</b> or <b>Platform skylights</b>. Press <kbd>O</kbd> to cycle views.</p>
      <p>For midday shadows on the platform and train, set <b>Outdoor lighting</b> to <b>Day</b> in Settings.</p>
      <button class="btn amber done" data-do="dismiss">Done${arrow('right',16)}</button>`,'stops')
    return
  }
  const stopList=itinerary(plan).map(({index})=>{
    const s=line.stops[index],title=escape(stationName(s))
    const transfers=uniqueLines(callsAt(net,s)).filter(t=>displayCode(t.line.code)!==displayCode(line.code))
    return `<li>
      <span></span>
      <button data-stop="${line.code},${index}" aria-label="${('Start at '+title)}">${title}</button>
      ${transfers.length?`<button class="transfers" data-transfer="${index}" aria-label="${('Transfers at '+title)}">${transfers.map(t=>badge(t.line)).join('')}</button>`:''}
    </li>`
  })
  modal(lineName(line.code),`<div class="trip-heading">${badge(line)}<div><strong>${escape(directionName(line,start,dir))}</strong>
    <small>Select a stop to start there or a route symbol for transfers.</small></div></div>
    <ol class="trip-stops" style="--route:${line.color}">${stopList.join('')}</ol>
    ${dir===1&&hasCityHallLoop(line)?'<p>At Brooklyn Bridge, stay aboard to ride through Old City Hall.</p>':''}`,'stops')
}

function stationRow(net:Network,{line,index}:Call){
  const stop=line.stops[index]
  const codes=uniqueLines(callsAt(net,stop)).map(c=>badge(c.line)).join('')
  return `<button class="list-row" data-stop="${line.code},${index}">${icon('MapPin',19)}
    <span class="value"><strong>${escape(stationName(stop))}</strong><small>${borough(stop)}</small></span>
    <span class="transfers">${codes}</span>${icon('ChevronRight',16)}</button>`
}
export function search(net:Network,plan?:Journey){
  const title='Search stations or lines'
  modal(title,`<div class="searchbox">${icon('Search',21,2.2)}<input id="query" type="search" autocomplete="off" spellcheck="false"
    placeholder="Union Square, Times Sq, 7…" aria-label="${title}" aria-controls="matches"></div><div id="matches"></div>`,'search',false)
  const field=$<HTMLInputElement>('#query'),list=$('#matches')
  let limit=12
  function results(){
    const query=field.value.trim()
    if(!query){
      list.innerHTML=`<h3>Choose a line</h3>
        <div class="line-directory">${grid(net,plan?.line)}</div>
        <button class="link-row" data-do="lines">All services and branches${arrow('right',16)}</button>`
      return
    }
    const {stations,lines,linesFirst}=findTrips(net,plan?.line,query)
    const lineList=lines.length?`<h3>Lines</h3>`+lines.slice(0,limit).map(l=>lineRow(l,plan?.line)).join(''):''
    const stationList=stations.length?`<h3>Stations</h3>`+stations.slice(0,limit).map(c=>stationRow(net,c)).join(''):''
    const special=cityHallSearch(query)
    const loop=special?
      `<h3>Special ride</h3><button class="list-row" data-do="city-hall">${badge(plan&&hasCityHallLoop(plan.line)?plan.line:net.NYC6)}
       <span class="value"><strong>Old City Hall</strong><small>Ride through from Brooklyn Bridge</small></span>${icon('ChevronRight',17)}</button>`:''
    const normal=linesFirst?lineList+stationList:stationList+lineList
    list.innerHTML=(special==='first'?loop+normal:normal+loop)||
      `<p class="empty">No matching stations or lines.</p>`
    if(Math.max(lines.length,stations.length)>limit){
      list.insertAdjacentHTML('beforeend',`<button class="link-row more">More results${arrow('down',15)}</button>`)
      $('.more',list).onclick=()=>{limit+=24;results()}
    }
  }
  field.oninput=()=>{limit=12;results();$('#dialog-content').scrollTop=0}
  $('#dialog-content').onkeydown=e=>{
    if(e.isComposing||!field.isConnected)return
    if(e.key==='Escape'){
      // Leave search in one keystroke, even when type=search has text.
      e.preventDefault();e.stopPropagation()
      $<HTMLDialogElement>('#modal').close()
      return
    }
    if(e.key==='Enter'&&e.target===field){
      e.preventDefault()
      if(field.value.trim())$('button',list)?.click()
    }
    if((e.key!=='ArrowUp'&&e.key!=='ArrowDown')||!field.value.trim())return
    const buttons=[...list.querySelectorAll('button')]
    const from=buttons.indexOf(document.activeElement as HTMLButtonElement)
    const next=from+(e.key==='ArrowUp'?-1:1)
    e.preventDefault()
    const target=buttons[next]??field
    target.focus({preventScroll:true})
    target.scrollIntoView({block:'nearest'})
  }
  results();field.focus({preventScroll:true})
}
