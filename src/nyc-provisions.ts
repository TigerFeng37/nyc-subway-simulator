// Blind openings in otherwise ordinary running tunnels. The anchor is the
// physical end of the whole station, including any offset opposite island.
// Positive offsets face the route's published direction. start is the
// narrow throat, end the blind end. See docs/nyc-stations/Disused-Infrastructure.md.
import type {Course} from './course.ts'
import {smoothstep,type Dir} from './lines.ts'
import {section} from './union.ts'

type Work='woodhaven'|'rockaway'|'winfield'|'worth-spur'|'jamaica'|'loop'|'ashland'|
  'lafayette'|'atlantic'|'utica'|'fortieth'|'narrows'|'whitehall'|'chrystie'|'nassau'|'queens-63'|'seventh'|
  'central-park'|'essex'|'bay-ridge'|'second-avenue'|'crosstown'
export type Opening={
  work:Work;side:Dir;a:number;z:number;start:number;end:number;width:number;rise:number
  tangent?:(d:number)=>number
}
type Details={openings:Opening[];cuts:number[]}
const cache=new WeakMap<Course,Details>()

export function provisions(c:Course){
  let layout=cache.get(c)
  if(layout)return layout
  const openings:Opening[]=[],cuts:number[]=[]
  layout={openings,cuts}
  cache.set(c,layout)
  if(!c.line.nyc)return layout
  const dir=c.dir,r=c.line.code.slice(3)
  for(const st of c.scenery){
    function add(work:Work,side:number,from:number,to:number,width=3.86,rise=0){
      const {a,z}=section(st),origin=((from+to)*dir>0?z:a)
      const start=origin+from*dir,end=origin+to*dir
      const item:Opening={work,side:side*dir as Dir,a:Math.min(start,end),z:Math.max(start,end),start,end,width,rise}
      if(work==='crosstown'){
        // Keep the old south wall on the tangent of Canal Street. Cut
        // each section along the normal of the curving live track.
        const axis=c.frame(start)
        const offset=c.line.train.width*.5+1.17+(dir<0?3.86:0)
        item.tangent=d=>{
          const f=c.frame(d),cos=f.dx*axis.dx+f.dz*axis.dz
          const x=axis.dx*(f.z-axis.z)-axis.dz*(f.x-axis.x)
          return Math.max(0,(offset-dir*x)/cos-offset)
        }
        item.width=item.tangent(end)
      }
      openings.push(item)
      cuts.push(item.a,item.z)
    }
    switch(st.nyc!.id){
      case 'A19':
        // Only the downtown (lower) level has the unlaid third way.
        // The fourth road on the map belongs to the level overhead.
        if(st.nyc!.level==='lower')add('central-park',-1,-312,-17,3.86)
        break
      case 'M18':{
        // Short fourth-way turnout west of Essex, on the south side.
        const west=r==='M'?-1:1
        add('essex',-west,west*63,0,3.86)
        break
      }
      case 'D22':
        // The north pair now curves into Grand. The old link west
        // to Broadway branches off to the left going into Manhattan.
        add('chrystie',1,225,138,7.41)
        break
      case 'Q01':
        // West of the Bridge platforms the live pair turns north under
        // Broadway. The unbuilt crosstown line would have run straight.
        add('crosstown',1,0,-54)
        // Beyond the switch of alignments the old southern pair headed
        // round to the Nassau Street loop. The two short blind arms
        // are on opposite sides of today's Canal Street alignment.
        add('chrystie',-1,52,123,6.94)
        add('nassau',1,245,161,7.31)
        break
      case 'R14':
        // Outside local trackways before the 60 Street pair swings east.
        for(const s of [-1,1])add('seventh',s,-98,-187,3.859)
        break
      case 'B08':
        // The connection towards Lower Manhattan was left on the
        // south side, before the immersed section. The other pair is
        // part of today's Q. The M is on a different level each way.
        if(r==='M')add('second-avenue',-1,-432,-293,4.03)
        break
      case 'B04':
        // The 63 Street line turns north from the old eastward heading.
        // Fit the exposed bellmouth to the level on the selected trip.
        add('queens-63',-1,-436,-569,dir>0?3.97:4.11,dir>0?-.82:0)
        break
      case 'G11':
        // Each local would have swung OUTSIDE its existing side platform.
        for(const s of [-1,1])for(const k of [-1,1])add('woodhaven',s,k*104,0,4.69)
        break
      case 'G10':
        // Rego Park. Staggered openings. The Manhattan-bound side rises
        // to cross the line before turning towards the LIRR alignment.
        add('rockaway',1,-12,-124,4.21,2.87)
        add('rockaway',-1,-278,-346,3.94)
        break
      case 'G14':
        add('winfield',1,-36,-182,4.19,3.27)
        add('winfield',-1,-237,-317,4.07)
        break
      case 'A34':
        add('worth-spur',1,59,133,4.11,-1.36)
        add('worth-spur',-1,77,149,4.08)
        break
      case 'A51':
        for(const s of [-1,1])add('jamaica',s,54,146,3.97)
        break
      case 'R30':
        if(r!=='R'){
          // Just before the Manhattan Bridge. This pair of flares is
          // separate from the old northbound Myrtle Avenue platform.
          for(const s of [-1,1])add('loop',s,-481,-555,3.73)
        }
        if(r==='B'||r==='Q')add('ashland',-1,394,472,4.35)
        break
      case '234':
        // Opposite the two unlaid ramps in scene/nevins-approach.ts.
        // The flat turnouts would point to the bridge and Lafayette Ave.
        add('lafayette',-1,-54,-119)
        add('lafayette',-1,47,111)
        break
      case '235':
        add('atlantic',-1,-124,-69,3.66)
        add('atlantic',1,-41,-1,3.82)
        break
      case '250':
        // This portion of Eastern Parkway has one direction per level.
        if(r==='3'||r==='4')add('utica',dir,0,53)
        break
      case 'R36':
        // The other two stubs are on the West End approach beyond the
        // split. The visible cut-off here is beside the local road.
        add('fortieth',1,66,164,4.05,-2.69)
        break
      case 'R41':
        for(const s of [-1,1])add('narrows',s,45.72,0,4.07)
        break
      case 'R42':
        // Fourth Avenue over the Bay Ridge Branch. Only the western
        // half of the bridge ever received rails.
        add('bay-ridge',-1,-257.6,-211.88,7.72)
        break
      case 'R27':
        if(r==='R')for(const s of [-1,1])add('whitehall',s,58,139,3.89)
        break
    }
  }
  return layout
}

export function openingAt(c:Course,d:number,side:number){
  return provisions(c).openings.find(p=>p.side===side&&d>=p.a&&d<p.z)
}
export function advance(p:Opening,d:number){return (d-p.start)/(p.end-p.start)}
export function widening(p:Opening,d:number){
  if(p.tangent)return p.tangent(d)
  const t=advance(p,d)
  // South of 59 St the original six-road box continues for 150 ft.
  if(p.work==='narrows'||p.work==='bay-ridge')return p.width
  const end=p.work==='woodhaven'?.77:Math.abs(p.rise)>1.8?.46:.82
  return p.width*smoothstep(0,end,t)
}
export function rampHeight(p:Opening,d:number){
  return p.rise*smoothstep(.23,1.07,advance(p,d))
}
