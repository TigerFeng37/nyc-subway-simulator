import {atlasStops} from '../nyc-atlas.ts'
import type {Connection,Passage} from '../nyc-selection.ts'

// Printed destinations at the ends of the purpose-built corridors. Several
// lead to a subset of trains sharing an MTA stop ID on different levels.
const direct:Record<Passage,[string,string]>={
  '635':['456','Lexington Avenue'],R20:['NQRW','Broadway'],L03:['L','8 Avenue & Brooklyn'],
  '629-4':['45','Lexington Av Express'],'629-6':['6','Lexington Av Local'],R11:['NRW','Broadway'],
  '639':['6','Lexington Avenue'],Q01:['NQ','Via Bridge'],R23:['RW','Via Lower Manhattan'],
  'times-east':['S123','7 Av & Shuttle'],'times-west':['ACE7','8 Av & Port Authority']
}

// The atlas line field can cover an entire trunk and its branches. At a
// transfer use the street, line or local station name on the far side.
const names:Record<string,string>={
  '112':'Broadway','125':'Broadway','127':'7 Avenue','132':'7 Avenue',
  '142':'South Ferry','222':'White Plains Road','228':'Park Place','229':'William Street',
  '232':'Borough Hall','235':'Eastern Parkway','239':'Franklin Avenue',
  '414':'Jerome Avenue','415':'Jerome Avenue','418':'Broadway','423':'Borough Hall',
  '629':'Lexington Avenue','630':'51 Street','631':'Lexington Avenue','635':'Lexington Avenue',
  '637':'Bleecker Street','639':'Lexington Avenue','640':'Brooklyn Bridge',
  '710':'74 Street','718':'Flushing Line','719':'Flushing Line','723':'Flushing Line',
  '724':'5 Avenue','725':'Flushing Line','901':'42 Street Shuttle','902':'42 Street Shuttle',
  R09:'Astoria Line',R11:'Broadway',R16:'Broadway',R17:'Broadway',R20:'Broadway',
  R23:'Via Lower Manhattan',R25:'Cortlandt Street',R27:'Whitehall Street',R28:'Court Street',
  R29:'Broadway',R31:'4 Avenue',R33:'4 Avenue',Q01:'Via Bridge',
  A09:'8 Avenue',A12:'8 Avenue',A24:'8 Avenue',A27:'8 Av & Port Authority',
  A31:'8 Avenue',A32:'8 Avenue',A36:'Chambers Street',A38:'Fulton Street',
  A41:'Jay Street',A45:'Fulton Street',A51:'Fulton Street',
  B16:'62 Street',D11:'Grand Concourse',D13:'Grand Concourse',D16:'6 Avenue',
  D17:'6 Avenue',D19:'6 Avenue',D20:'6 Avenue',D21:'Broadway–Lafayette',D24:'Brighton Line',
  E01:'World Trade Center',F09:'Court Sq–23 St',F11:'53 Street',F15:'Delancey Street',F23:'9 Street',
  G14:'Queens Boulevard',G22:'Crosstown Line',G29:'Metropolitan Avenue',
  J27:'Jamaica Line',M08:'Myrtle Avenue',M18:'Essex Street',M20:'Nassau Street',
  M21:'Chambers Street',M22:'Nassau Street',N04:'New Utrecht Avenue',
  L01:'14 Street',L02:'14 Street',L03:'8 Avenue & Brooklyn',L10:'Lorimer Street',
  L17:'Canarsie Line',L22:'Canarsie Line',S01:'Franklin Av Shuttle',S04:'Franklin Av Shuttle'
}

export function passageBoard(link:Connection){
  if(!link.startsWith('to-')){
    const [routes,name]=direct[link as Passage]
    return {routes,name}
  }
  const id=link.slice(3),stop=atlasStops[id]
  return {routes:stop.routes.join(''),name:names[id]??stop.name.replaceAll('-','–')}
}

// Nominal targets encode the relative location in the station account,
// in metres north of the middle of the platform. The measured flights
// determine the actual stair locations. The same link labels the approach,
// door header and landing. Each destination gets exactly one opening.
type Targets=Record<string,number>
const transferEnds:Record<string,Targets>={
  '127':{'902':66,R16:39,A27:15,'725':-19},
  A27:{'902':27,'127':7,R16:-14,'725':-34},
  '725':{A27:-73,'127':-16,R16:36,'902':61},
  D17:{R17:34},
  M20:{Q01:-4,'639':25,R23:49},
  R25:{E01:83,A36:55,'228':31},
  A36:{E01:-90,'228':-62,R25:-40},
  E01:{A36:82,'228':44,R25:-70},
  '228':{A36:71,E01:46,R25:23},
  R27:{'142':-73},'142':{R27:-73},
  R28:{'232':-72,'423':-40},'232':{R28:49,'423':-68},'423':{R28:65,'232':-48},
  R29:{A41:75},A41:{R29:-38},
  R31:{'235':65,D24:41},D24:{'235':-78,R31:-15},'235':{R31:3,D24:-67},
  R33:{F23:-82.657},F23:{R33:-4.317},
  B16:{N04:-81},N04:{B16:81},
  J27:{L22:68,A51:39},L22:{J27:14,A51:-12},A51:{J27:-60,L22:-78},
  M18:{F15:-42},F15:{M18:38},
  M21:{'640':-64},M22:{'418':55,A38:0,'229':-54},
  A38:{'418':68,'229':-76,M22:0},'229':{A38:55,M22:23,'418':4},'418':{A38:61,M22:33,'229':4},
  M08:{L17:0},L17:{M08:-39},
  A31:{L01:-79},D19:{L02:-89,'132':-38},'132':{L02:76,D19:56},G29:{L10:66},
  S01:{A45:-6},A45:{S01:-64},S04:{'239':21},'239':{S04:69},
  A09:{'112':17},'112':{A09:29},
  A12:{D13:52},D13:{A12:46},A24:{'125':14},'125':{A24:18},
  A32:{D20:17},D20:{A32:19},
  D11:{'414':-64},'414':{D11:-16.781},
  D16:{'902':68,'724':24},'724':{D16:-72},
  D21:{'637':-63},G14:{'710':-76},'710':{G14:-77},
  F09:{G22:85,'719':49},G22:{F09:-28,'719':-88},'719':{G22:-60,F09:-77},
  F11:{'630':-72},'415':{'222':-36},'222':{'415':-69},
  '723':{'631':14,'901':-59},'901':{'631':41,'723':13}
}

export function assignedPassages(id:string,offsets:number[],links:Connection[],route:string,uptown:boolean){
  const targets=transferEnds[id]
  if(!targets||!links.length)return links
  const ordered=links.map(link=>{
    const to=link.slice(3)
    const base=targets[to]??0
    // The passage to Times Square is near 41 Street, at the south end
    // of the staggered uptown island and near mid-platform downtown.
    const target=id==='125'||id==='A24'?uptown?54:-54:id==='A27'&&uptown?base-54:base
    return {link,target:id==='M18'&&route==='M'?-target:target}
  }).sort((a,b)=>b.target-a.target)
  // For one-dimensional distances there is a noncrossing assignment.
  // Check at most C(8,4) subsets and preserve the original geometry order.
  const flights=offsets.map((at,i)=>({at,i})).sort((a,b)=>b.at-a.at)
  const picked:number[]=[]
  let best=Infinity,indices:number[]=[]
  function fit(start:number,distance:number){
    const i=picked.length
    if(distance>=best)return
    if(i===ordered.length){best=distance;indices=[...picked];return}
    for(let j=start;j<=flights.length-(ordered.length-i);j++){
      picked.push(flights[j].i)
      fit(j+1,distance+(ordered[i].target-flights[j].at)**2)
      picked.pop()
    }
  }
  fit(0,0)
  const result=Array<Connection|undefined>(offsets.length)
  ordered.forEach(({link},i)=>result[indices[i]]=link)
  return result
}

// Direct changes descend through the floor rather than first ascending
// to a street mezzanine. Other links use the regular staircase profile.
export function lowerPassage(id:string,link?:Connection){
  return id==='M22'&&link==='to-A38'||id==='M20'&&link==='to-Q01'||id==='M18'&&link==='to-F15'||
    id==='D19'&&link==='to-L02'||id==='415'&&link==='to-222'||
    id==='125'&&link==='to-A24'||id==='A32'&&link==='to-D20'
}
