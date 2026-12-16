// Empty roadways leave the two active rails a full track farther apart.
// Junius Street and 111 Street have real center tracks, unlike the stations
// either side. A track reserve must not insert an index into a train path.
import type {Course} from './course.ts'
import {smoothstep} from './lines.ts'
import {jackson} from './nyc-white-plains.ts'

const livonia=new Set(['251','252','253','255','256'])
const jamaica=new Set(['J12','J14','J15','J16','J17','J19'])
// The island stations on Fulton St use this width for boarding. The gap
// continues between them, including the two short cut-off center spans.
const fulton=new Set(['J20','J21','J22','J23','J24'])
export function vacantCenter(id:string){
  return livonia.has(id)?'livonia':jamaica.has(id)?'jamaica':id==='G34'?'classon':undefined
}

export function wideEl(id:string,other:string){
  return (livonia.has(id)||id==='257')&&(livonia.has(other)||other==='257')||
    jamaica.has(id)&&jamaica.has(other)||fulton.has(id)&&fulton.has(other)
}

export function emptyAisle(id:string,pair:number){
  return (id==='638'||id==='234')&&pair===2||id==='G34'&&pair===1
}

// Rows of roof supports interrupted for crossovers. Directions are
// physical: measure from the end of the entire platform box. The two
// single crossovers at Penn still occupy part of a wider reservation.
export function crossoverSpace(id:string,k:number,box:{a:number;z:number},d:number,pair:number){
  switch(id){
    case 'A30':case 'A28':{
      const u=k>0?d-box.z:box.a-d
      if(pair===2)return id==='A30'&&u>=82&&u<=152
      return (pair===1||pair===3)&&u>=5&&u<=78
    }
    case 'A24':case '233':case 'F15':{
      const u=k>0?box.a-d:d-box.z
      if(id==='A24')return pair===2&&u>=68&&u<=149
      if(id==='233')return (pair===1||pair===3)&&u>=7&&u<=66
      return pair===1&&u>=5&&u<=73
    }
    default:return false
  }
}

// The old Ninth Avenue line fit on either side of the Jerome express.
// At Westchester Avenue, the middle road merges before two former el
// tracks rise in the gap between the outside running lines.
type Junction={kind:'polo'|'westchester';mark:number;start:number;end:number}
const gaps=new WeakMap<Course,Junction|null>()
export function elGap(c:Course){
  if(gaps.has(c))return gaps.get(c)!
  const polo=c.line.code==='NYC4',id=polo?'413':'220'
  const stop=(polo||c.line.code==='NYC2'||c.line.code==='NYC5')&&c.scenery.find(s=>s.nyc?.id===id)
  const next=stop&&!polo&&c.scenery.find(s=>s.nyc?.id==='221')
  const end=polo?777:stop&&next?jackson.steel:0
  // The two faces at 167 Street are staggered. Keep the old leads on
  // one survey mark when the starting platform changes with direction.
  const site:Junction|null=stop&&end>342?{kind:polo?'polo':'westchester',
    mark:stop.d+(polo?(stop.nyc?.decks?.stagger??0)/2:0),start:polo?159:jackson.toe,end}:null
  gaps.set(c,site)
  return site
}
export function elGapTracks(c:Course,d:number,branch:number){
  const site=elGap(c)
  if(!site)return
  const {mark,start,end,kind}=site
  const ref=(branch-mark)*c.dir
  if(ref<start||ref>=end)return
  const u=(d-mark)*c.dir
  if(kind==='westchester'){
    // The old Bergen cut-off rises through the opening. By the
    // abutment the outer pair is back to one track spacing.
    const fan=smoothstep(start,386,u),close=smoothstep(490,end,u)
    return [0,-7.72-3.86*fan+7.72*close]
  }
  const pitch=3.86+3.86*smoothstep(start,273,u)*(1-smoothstep(656,end,u))
  return [0,-pitch,-pitch*2]
}

// North of Gun Hill Road the current express stays between the two
// empty Third Avenue trackways. The five-wide frame reaches well past
// the station midpoint towards 219 Street.
const gunHill=new WeakMap<Course,number|null>()
export function gunHillOrigin(c:Course){
  if(c.line.code!=='NYC2')return
  if(!gunHill.has(c))gunHill.set(c,c.scenery.find(s=>s.nyc?.id==='208')?.d??null)
  return gunHill.get(c)??undefined
}
export function gunHillPitch(u:number){
  return 8.028-.308*smoothstep(80.05,205,u)-3.86*smoothstep(353,462,u)
}
