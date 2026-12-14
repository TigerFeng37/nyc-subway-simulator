import {routes,services} from '../../src/nyc-services.ts'
import {atlasComplexes,atlasStops,atlasRoutes,routeLabel} from '../../src/nyc-atlas.ts'
import {callsByStation} from '../../src/nyc-selection.ts'
import {bulletSvg} from '../../src/nyc-brand.ts'

const el=id=>document.getElementById(id)
const boroughs={M:'Manhattan',Bk:'Brooklyn',Bx:'Bronx',Q:'Queens',SI:'Staten Island'}
const name=id=>atlasStops[id].name.replaceAll('-','–')
const label=id=>routeLabel(id).replace(/X$/,' express')
const clean=s=>s.toLowerCase().replace(/(\d+)(?:st|nd|rd|th)\b/g,'$1').replace(/\bstreet\b/g,'st')
  .replace(/\bavenue\b/g,'av').replace(/\bsquare\b/g,'sq').replace(/[^a-z0-9]+/g,' ').trim()
const stations=Object.entries(atlasStops).map(([id,s])=>({
  id,name:name(id),borough:boroughs[s.borough],line:s.line,
  field:clean([s.name,s.line,boroughs[s.borough],id].join(' '))
})).sort((a,b)=>a.name.localeCompare(b.name,'en',{numeric:true}))

// Keep a route change at the same complex where possible, including its
// distinct platform groups. A new service elsewhere opens at its focus.
export function startingPoint(route,id){
  const list=atlasRoutes[route]
  if(list.includes(id))return id
  const complex=atlasComplexes[atlasStops[id].complexId]
  return complex.stops.find(s=>list.includes(s))??services[route][3]
}
function button(title,detail){
  const b=document.createElement('button'),copy=document.createElement('span')
  const name=document.createElement('strong'),sub=document.createElement('small')
  name.textContent=title
  sub.textContent=detail
  copy.append(name,sub)
  b.append(copy)
  return b
}
export function networkPicker(current,select){
  const modal=el('network'),search=el('search'),list=el('results')
  const items=new Map()
  function choose(route,id){
    modal.close()
    const selected=current()
    if(selected.id!==id||selected.route!==route)select(route,id)
  }
  for(const code of routes){
    const b=button(services[code][0],'')
    b.dataset.route=code
    b.insertAdjacentHTML('afterbegin',bulletSvg(routeLabel(code)))
    b.onclick=()=>choose(code,startingPoint(code,current().id))
    el('services').append(b)
    items.set(code,b)
  }
  function refresh(){
    const {route,id}=current()
    for(const [code,b] of items){
      const first=startingPoint(code,id)
      b.setAttribute('aria-pressed',String(route===code))
      b.querySelector('small').textContent=name(first)+' · '+boroughs[atlasStops[first].borough]
      b.title=label(code)+' · '+services[code][0]
    }
  }
  function find(){
    const query=clean(search.value),words=query.split(' '),filtered=!!query
    el('services').hidden=filtered
    list.hidden=!filtered
    list.replaceChildren()
    if(!filtered){el('count').textContent='All lines';return}
    const {route}=current()
    const matches=[]
    for(const s of stations){
      const calls=callsByStation[s.id],onLine=calls.includes(route)
      const code=calls.some(r=>r.toLowerCase()===query)
      if(!code&&!words.every(word=>s.field.includes(word)))continue
      const rank=Number(!s.field.startsWith(query))*4+Number(!onLine)*2+Number(s.id.toLowerCase()!==query)
      matches.push({...s,calls,rank})
    }
    matches.sort((a,b)=>a.rank-b.rank)
    el('count').textContent=matches.length===0?'No stations found':matches.length+' station'+(matches.length===1?'':'s')
    const entries=matches.map(s=>{
      const b=button(s.name,s.borough+' · '+s.line)
      b.dataset.stop=s.id
      const icons=document.createElement('i')
      icons.innerHTML=[...new Set(s.calls.map(routeLabel))].map(bulletSvg).join('')
      b.append(icons)
      b.onclick=()=>choose(s.calls.includes(route)?route:s.calls[0],s.id)
      return b
    })
    list.replaceChildren(...entries)
    el('network-scroll').scrollTop=0
  }
  search.oninput=find
  search.onkeydown=e=>{
    if(e.key==='Enter'||e.key==='ArrowDown'){
      const b=modal.querySelector('#results:not([hidden]) button, #services:not([hidden]) button')
      if(!b)return
      e.preventDefault()
      if(e.key==='Enter')b.click()
      else b.focus()
    }
  }
  el('done').onclick=()=>modal.close()
  function open(){
    search.value=''
    find()
    refresh()
    modal.showModal()
    el('network-scroll').scrollTop=0
    if(matchMedia('(pointer:fine)').matches)search.focus()
  }
  return {open,refresh}
}
