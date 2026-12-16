import {atlasGround,atlasStops} from '../nyc-atlas.ts'
import {localPlans as jeromeStations} from './jerome-local-plan.ts'
import type {BayContext} from './nyc-bay.ts'
export type OutdoorContext=Pick<BayContext,'id'|'deck'|'north'>

// Roof endpoints are estimates in percent of the physical deck, starting
// at the railroad north end. These are independent of the player's train,
// direction, stopping mark and the length of the opposite platform.
export const canopyLimits:Record<string,[number,number]>={
  '101':[0,83],'103':[16,84],'104':[17,81],'106':[48,98],
  '107':[19,86],'108':[17,83],'109':[12,82],'116':[31,80],
  '201':[0,91],'204':[7,90],'205':[14,86],'206':[20,81],'207':[16,82],
  '208':[17,84],'209':[17,83],'210':[17,83],'211':[4,94],'212':[13,92],
  '213':[9,78],'214':[0,55],'215':[11,82],'216':[17,84],'217':[14,86],
  '218':[21,76],'219':[16,84],'220':[20,84],
  '251':[33,67],'252':[6,77],'253':[5,92],'254':[0,100],
  '255':[13,100],'256':[4,96],'257':[15,100],
  '401':[0,84],'402':[7,89],'405':[13,89],'406':[14,84],'407':[15,88],
  '408':[18,81],'409':[17,84],'410':[13,87],'411':[17,85],'412':[19,81],
  '413':[15,82],'414':[9,91],
  '501':[12,86],'502':[28,99],'503':[0,57],'504':[0,100],'505':[0,52],
  '601':[1,68],'602':[17,90],'603':[17,83],'604':[13,88],'606':[8,86],
  '607':[19,86],'608':[10,84],'609':[16,82],'610':[22,79],'611':[22,81],
  '612':[0,53],
  '702':[12,88],'705':[12,88],'706':[15,84],'707':[20,80],'708':[16,84],
  '709':[18,82],'710':[8,99],'711':[18,82],'712':[8,87],'713':[15,78],
  '714':[17,83],'715':[9,90],'716':[11,89],'718':[0,100],'719':[14,100],
  R01:[13,92],R03:[7,78],R04:[17,83],R05:[17,83],R06:[18,82],R08:[17,83],R09:[0,100],
  D26:[0,100],D27:[19,100],D28:[0,100],D29:[3,87],D30:[0,81],D31:[6,95],
  D32:[13,85],D33:[16,82],D34:[15,82],D35:[9,90],D37:[16,81],D38:[17,84],
  D39:[5,92],D40:[1,85],D41:[19,94],D42:[0,96],D43:[32,100],
  B12:[9,83],B13:[12,86],B14:[18,84],B15:[15,80],B16:[9,97],B17:[15,86],
  B18:[14,86],B19:[16,84],B20:[17,82],B21:[9,89],B22:[17,83],B23:[18,82],
  N02:[15,99],N03:[0,100],N04:[14.47,89.09],N05:[0,100],N06:[0,100],N07:[0,100],
  N08:[0,100],N09:[0,100],N10:[0,100],
  J12:[6,94],J13:[0,93],J14:[15,84],J15:[10,85],J16:[16,81],J17:[18,83],
  J19:[12,90],J20:[0,53],J21:[0,38],J22:[62,100],J23:[32,68],J24:[54,100],
  J27:[7,96],J28:[12,88],J29:[10,92],J30:[6,95],J31:[10,88],
  M11:[5,91],M12:[0,100],M13:[4,95],M14:[2,94],M16:[19,85],M01:[0,100],
  M04:[0,89],M05:[8,85],M06:[19,85],M08:[2,91],M09:[11,89],M10:[16,83],
  L22:[4,91],L24:[12,92],L25:[17,83],L26:[17,83],L27:[15,85],L28:[20,75],L29:[13,100],
  S01:[4,95],S03:[0,100],S04:[0,100],
  A59:[7,93],A60:[9,92],A61:[9,92],A63:[9,94],A64:[9,91],A65:[5,100],
  H01:[36,86],H02:[0,21],H03:[5,95],H04:[3,72],H15:[6,97],H12:[18,82],
  H13:[17,85],H14:[17,83],H06:[14,85],H07:[17,83],H08:[17,84],H09:[17,81],
  H10:[17,86],H11:[10,100],
  F22:[8,92],F23:[8,100],F29:[19,82],F30:[9,91],F31:[11,98],F32:[19,82],
  F33:[15,86],F34:[15,84],F35:[13,98],F36:[16,100],F38:[12,89],F39:[32,69],
  S31:[0,100],S30:[7,52],S29:[58,97],S28:[22,59],S27:[55,98],
  S26:[0,34],S25:[3,36],S24:[1,28],S23:[73,100],S22:[5,34],S21:[4,31],
  S20:[19,54],S19:[4,43],S18:[27,62],S17:[61,99],S16:[2,31],S15:[0,34],
  S14:[66,99],S13:[38,72],S09:[29,91],S11:[18,82]
}

export function portion({deck,north}:OutdoorContext,start:number,end:number){
  const length=deck.z-deck.a
  const a=deck.d+north*(.5-start*.01)*length,z=deck.d+north*(.5-end*.01)*length
  return {a:Math.min(a,z),z:Math.max(a,z)}
}
export function roofSections(ctx:OutdoorContext){
  if(ctx.id==='L22'&&ctx.deck.z-ctx.deck.a<127){
    const {deck,north}=ctx
    const from=deck.d+north*76.19
    return [north>0?{a:deck.a,z:from}:{a:from,z:deck.z}]
  }
  if(ctx.id==='D42')return [ctx.deck.level===1?portion(ctx,0,100):portion(ctx,6,85)]
  const [a,z]=canopyLimits[ctx.id]??[19,78]
  // The two Brighton shelters end at different bays over the west stairs.
  const end=ctx.id==='D40'&&!ctx.deck.uptown?75.22:z
  const runs=[portion(ctx,a,end)]
  if(ctx.id==='H02')runs.push(portion(ctx,80,100))
  return runs.sort((l,r)=>l.a-r.a)
}

export function sheltered(ctx:OutdoorContext,d:number){
  return roofSections(ctx).some(q=>d>=q.a&&d<=q.z)
}

// Treat fascia, supporting steel and cladding as separate finishes. For
// instance many green trusses carry red standing-seam roofs. Windbreaks
// often continue past a shelter, and differ on the opposite platform.
export type Screen='panel'|'ribbed'|'glass'|'wire'|'brick'|'cast'|'ceramic'|'rail'|'window'
export type Roof='pitched'|'gull'|'barrel'|'deck'|'concrete'|'glass'|'shed'|'tunnel'|'hip'
export type Finish={
  metal:number;cap:number;lining:number;screen:number;fence:number
  wall:Screen;end:Screen;roof:Roof;frame:number;ground:number
  glass:boolean;cantilever:boolean;concrete:boolean;openCut:boolean
  viaduct:boolean;resident:boolean;sir:boolean;freestanding:boolean
}

export const ink=0x292f31,green=0x225647,bronze=0x705144,red=0x9e3d35
export const cream=0xe1d5bd,black=0x262d30,galv=0x9fa9a7

export function finish(ctx:OutdoorContext):Finish{
  const {deck,id}=ctx,record=atlasStops[id]
  const {division,line,structure}=record
  const sir=division==='SIR',rock=line==='Rockaway',ground=atlasGround(id)
  const viaduct=structure==='Viaduct'||id==='D41'||id==='S29'
  const openCut=ground>0
  const astoria=['R04','R05','R06','R08'].includes(id)
  const sea=line==='Sea Beach'&&id!=='N02'&&!(id==='N03'&&deck.uptown)
  const modern=astoria||['H01','H03','R03','S11'].includes(id)
  const concrete=sea||id==='211'||id==='D27'||id==='F23'
  const resident=ground<-1&&!viaduct&&structure==='Elevated'
  const source=[record.wall,record.column,record.lighting].join(' ').toLowerCase()
  const glass=id==='709'||!!record.art&&/glass|window|panel|wind|screen|sunlight/.test([record.art,source].join(' ').toLowerCase())||
    /stained glass|faceted|glass panel/.test(source)
  let metal=green,cap=bronze,lining=0xb8ac98,screen=cream,fence=black
  let wall:Screen='panel',end:Screen='rail',roof:Roof=deck.island?'pitched':'gull'
  if(division==='IRT'&&line!=='Flushing'&&line!=='Eastern Pky'||line==='Broadway - Brighton'||rock)cap=red
  if(/brown (?:canop|roof|shelter)|dark (?:canop|roof)/.test(source))cap=bronze
  if(/red (?:canop|roof|shelter)|canopy, red/.test(source))cap=red
  if(/green (?:canop|roof)/.test(source)&&!/red (?:roof|canopy)/.test(source))cap=green
  if(/black (?:roof|canop)/.test(source))cap=0x333737
  if(source.includes('red supports'))metal=0x812f2e
  if(/white (?:windscreen|screen)/.test(source))screen=0xe4e4dc
  if(/white (?:fence|rail)/.test(source))fence=0xd7d9d3
  if(/green (?:fence|rail|steel fenc)/.test(source))fence=green
  if(/mesh end|wire fence|full-height fence|tall mesh|high mesh/.test(source)||rock)end='wire'
  if(/windowed|multipane/.test(source))wall='window'
  if(rock||id.startsWith('A')||line==='6th Av - Culver')lining=0xd7d4c5
  if((line==='6th Av - Culver'&&!viaduct)||['218','401','M12','M13','M14','J28','F38'].includes(id))wall='ribbed'
  if(id==='M10'&&!deck.uptown||id==='M09'&&deck.uptown||id==='H02'&&deck.uptown)wall='rail'
  if(id==='B18'&&!deck.uptown||id==='H01'||id==='M09'&&deck.uptown)end='wire'
  if(id==='220')fence=0x659347
  if(id==='M01')metal=galv
  if(id==='H15'){metal=0x1d5549;cap=metal;lining=0xddd4bf}
  if(id==='D30')metal=0x225d76
  if(['D29','D30','D31','D27','S04'].includes(id))wall='ceramic'
  if(['101','401','201','257'].includes(id)){roof='hip';lining=0xc7bfb0}
  if(['101','201'].includes(id)){metal=0xb7bfb9;cap=0x864939}
  if(['J20','J22','H11','M08'].includes(id))roof='barrel'
  if(id==='M08'){metal=0x203832;lining=0x9a9a88;cap=0x343937}
  if(id==='705'){metal=0x285655;wall='ribbed';screen=0xd0c5b3;lining=0xc1bdb3;cap=0x696e69;fence=0x8d9086}
  if(['H15','J23','J24','710','718','R09','D42'].includes(id))roof='deck'
  if(id==='710'){cap=0x8b3934;lining=0x646562;metal=0x1e433b}
  if(['J20','J21','J22','J24','D34','D35','D37','D38','L22','L25','L26','L27'].includes(id))cap=red
  if(['F35','M06','L22','D41'].includes(id))metal=ink
  if(id==='F35')cap=ink
  if(id==='F36'||id==='F31')cap=green
  if(id==='F29'){metal=0x21483e;cap=0x80382e;wall='panel';end='window'}
  if(id==='F30'||id==='F35'){metal=0x254d45;roof='pitched'}
  if(id==='D42'){screen=0x929366;metal=0x24534f;cap=0x23504f;if(deck.level===0)roof='pitched'}
  if(id==='414'){roof='hip';metal=0x225959;cap=0x23615f;wall='window';lining=0xc4bfae;screen=metal}
  if(id==='F22'){wall='window';metal=0x395a58;cap=0x6a7373;lining=0xd0cabe}
  if(id==='F23'){wall='brick';metal=0x49544f;lining=0x979384}
  if(['714','715','716','H02'].includes(id)&&wall!=='rail')wall='window'
  if(id==='D43'){metal=0x32556d;lining=0xdce1e4;roof='shed';cap=0x566e7e}
  if(id==='S01'){metal=0x47615a;cap=0x923e37;lining=0x85382f;wall='rail';fence=0x272f2d}
  if(id==='S03'){wall='wire';fence=green}
  if(concrete){
    metal=sea?0xc2ad8b:0x5d645f;cap=0xb49b7c;lining=0xd9ccae
    roof='concrete'
    if(sea||id==='211')wall='cast'
  }
  if(['S31','504','S04'].includes(id))roof='tunnel'
  if(id==='718'||id==='R09'){
    metal=deck.level===1?0x5d695f:0x526b5d
    lining=deck.level===1?0xc3c0b1:0xb3a58d
    if(deck.level===0)roof='pitched'
  }
  if(id==='S31')metal=0x80755c
  if(id==='H02'&&!deck.uptown)wall='cast'
  if(['H07','H08','H09'].includes(id))wall='window'
  if(sir&&id!=='S31'){
    metal=0x41585a;cap=0x5e716e;end='wire';wall='window';roof='pitched'
    if(['S09','S29','S18','S19'].includes(id)){cap=0x685744;metal=0x8c4331;screen=0xaf6144}
    if(id==='S15'||id==='S14'){metal=0x6b9487;fence=0x8eb6b1}
  }
  if(modern){
    wall='glass';end='wire';roof='glass';metal=black;cap=0x343b3c
    fence=astoria?0x959591:0x566866;lining=0x86827b
  }
  if(id==='H04'){
    metal=0x244665;cap=0x85837d;lining=0xd2cdbc;screen=0xdad7c6;fence=0x263e58
    roof='deck';wall='ribbed';end='ribbed'
  }
  const jerome=id==='412'||id==='413'||id==='402'||id==='405'||id==='401'||!!jeromeStations[id]
  if(jerome){
    roof='pitched';metal=0x214e45;cap=0x8a3532;lining=0x42483f;fence=0x364342
    wall=id==='413'?'window':'panel';screen=0xe5dcc8;end='rail'
    if(id==='401'){metal=0x264d4b;lining=0x604439;wall='ribbed'}
  }
  // The Brighton local mosaics are inside the stair enclosures. The
  // platform windscreens themselves have ordinary cream infill.
  const stairArt=id==='D33'||id==='D34'||id==='D37'||id==='D38'
  const northBroadway=['103','104','106','107','108','109'].includes(id)
  if(northBroadway){
    metal=0x245044;cap=id==='107'||id==='108'?0x383e3c:0x8a3831;screen=0xe2d7bd
    wall='panel';end='rail';fence=id==='104'||id==='109'?metal:0x262a29
    lining=0xc4c0ad;roof='pitched'
  }
  const pelham=id>='601'&&id<='612'
  if(id==='504'){metal=0x466157;lining=0x574e43}
  if(pelham){
    roof='pitched';metal=0x254e46;cap=0x973d38;lining=id==='604'?0x455061:0xd9d0b8
    wall='panel';screen=0xe5d7bf;fence=id==='603'?0xe0dfd2:0x303739;end='rail'
    if(id==='612'){screen=0xd6d6d1;metal=0x20585a}
  }
  const whitePlains=id>='201'&&id<='220'&&id!=='213'
  if(whitePlains&&id!=='211'&&id!=='201'){
    metal=id==='214'?0x4d655e:id==='217'?0x40705d:0x235347
    screen=id==='215'?0xe2e2dc:id==='218'?0xdec9a8:0xe0d4ba
    cap=id==='218'?0x735147:0x983937
    if(id==='214'||id==='215')fence=id==='214'?0x425955:0x292e2e
    if(id==='217'||id==='219')fence=metal
  }
  const frame=metal
  return {metal,cap,lining,screen,fence,wall,end,roof,frame,ground,glass:glass&&id!=='S01'&&!jerome&&!stairArt&&!northBroadway&&!pelham&&!whitePlains,cantilever:id==='211'||id==='F23',
    concrete,openCut,viaduct,resident,sir,freestanding:deck.island||sir}
}

export function windbreak(ctx:OutdoorContext,d:number,style:Finish):Screen{
  const {id,deck}=ctx
  if(sheltered(ctx,d))return style.wall
  if(['F31','F33','F36'].includes(id))return (d-deck.d)*ctx.north>0?'rail':style.wall
  if(['218','254','705','J13','A64','D37','D38'].includes(id)||
     id==='B18'&&deck.uptown||id==='M10'&&deck.uptown)return style.wall
  if(id==='H03')return 'cast'
  if(id==='612')return 'panel'
  return style.end
}

export function slope(ctx:Pick<BayContext,'y'|'deck'>,style:Finish,x:number){
  const {y,deck:{left:l,right:r,inward:s}}=ctx
  const v=(x-((l+r)*.5))*2/(r-l)
  switch(style.roof){
    case 'barrel':return y+.182+Math.sqrt(Math.max(0,1-(v*.916)**2))*.924
    case 'hip':return y+.142+(1-Math.abs(v))*.779
    case 'pitched':return y+.079+(1-Math.abs(v))*.452
    case 'gull':return y+.156-v*s*.16
    case 'glass':return y+.173-v*s*.113
    case 'tunnel':return y+.182
    case 'concrete':return y+.13-Math.abs(v)*.12
    default:return y+.082
  }
}

export function hasCenterPosts({id,deck}:OutdoorContext){
  return atlasStops[id].division==='SIR'||deck.island&&['J20','J21','J22','J23','J24','F30','F35','F39'].includes(id)
}
