import test from 'node:test'
import assert from 'node:assert/strict'
import {Course} from '../src/course.ts'
import {nycNetwork} from '../src/trip-planner.ts'
import {unionTracks,section,trackOffsets} from '../src/union.ts'
import {tubeTransition} from '../src/nyc-tubes.ts'
import {railElevation} from '../src/nyc-trackwork.ts'
import {branchLevel,branchOffset,junctionAt} from '../src/nyc-junctions.ts'
import {crossovers} from '../src/nyc-crossovers.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {parkAt,parkChain,parkRoads,parkX,parkY} from '../src/nyc-central-park.ts'
import {lex125At,lexChain,lexFork,lexFly,lexRoads,lexX,lexY,southFork,localJoin,spur} from '../src/nyc-lex125.ts'
import {alley,chain,within,occupant,railX,railY} from '../src/nyc-ind-harlem-rails.ts'
import {rogersAt,roadX,roadY,presidentX,presidentY,nostrandFork} from '../src/nyc-rogers.ts'

// A passing platform is as much a part of the layout as a scheduled stop.
// Compare the same floor, facing the same way, from every service's cab.
const platforms=new Map(),links=new Map()
function add(map,key,value){
  if(!map.has(key))map.set(key,[])
  map.get(key).push(value)
}
const center=st=>(section(st).a+section(st).z)/2
for(const line of Object.values(nycNetwork())){
  const tracks=unionTracks(line),route=line.code.slice(3)
  for(const dir of [1,-1]){
    const c=new Course(line,dir,tracks)
    for(const [i,st] of c.scenery.entries()){
      const {id,level}=st.nyc
      const reverseM=route==='M'&&['M11','M12','M13','M14','M16','M18'].includes(id)
      // Both Queensboro Plaza IDs refer to the same two islands.
      const key=[id==='718'?'R09':id,level,reverseM?-dir:dir].filter(Boolean).join('/')
      add(platforms,key,{c,st,route})
      const next=c.scenery[i+1]
      if(!next)continue
      const a=center(st),z=center(next)
      add(links,[id,level,next.nyc.id,next.nyc.level].filter(Boolean).join('/'),{c,route,a,z,length:z-a})
    }
  }
}

// Avoid treating -0 and 0 as different track positions.
const mm=x=>Math.round(x*1000)+0
function footprint({c,st,route}){
  // Hoyt, Seventh Avenue and Stillwell have trains approaching the same
  // floor from opposite ends in the timetable's nominal forward direction.
  const {id}=st.nyc
  const flip=id==='A42'&&route==='G'||id==='D14'&&route==='E'||id==='D43'&&['F','FX','Q'].includes(route)
  const k=flip?-1:1,{rails,decks,a,z,left,right}=section(st),zero=rails.at(flip?-1:0)
  const x=u=>mm(k*(u-zero))
  const roads=trackOffsets(c,st.d).map((u,i)=>[x(u),mm(c.frame(st.d).y+railElevation(c,st.d,i))])
  const faces=decks.map(q=>{
    const boards=q.boards?.[1]&&flip===q.firstRight?q.boards.toReversed():q.boards
    return [x((q.left+q.right)/2),mm(q.right-q.left),mm((q.d-center(st))*k),q.platform,boards]
  })
  const bounds=flip?[x(right),x(left)]:[x(left),x(right)]
  return {length:mm(z-a),bounds,roads:flip?roads.reverse():roads,faces:faces.sort((p,q)=>p[0]-q[0])}
}

test('shared platforms have the same tracks, heights, boarding edges and stagger',()=>{
  assert.ok([...platforms.values()].filter(group=>group.length>1).length>=630,'shared station levels lost')
  for(const [key,[base,...others]] of platforms)for(const q of others){
    assert.deepEqual(footprint(q),footprint(base),key+' '+base.route+' vs '+q.route)
  }
})

// These junctions draw independent 3D roads. trackOffsets alone only
// returns the tracks in the occupied chamber, which changes as trains dive.
function physicalTracks(c,d){
  const harlem=lex125At(c,d)
  if(harlem){
    const u=lexChain(harlem,d),roads=[...lexRoads]
    if(u>lexFork.a&&u<lexFly.z)roads.push('L3')
    if(-u>southFork.a&&-u<localJoin.z)roads.push('L1S')
    if(-u>spur.a&&-u<spur.z)roads.push('L4B')
    return roads.map(r=>[lexX(harlem,u,r),lexY(harlem,u,r)])
  }
  const park=parkAt(c,d)
  if(park){
    const u=parkChain(park,d)
    return parkRoads.map(r=>[parkX(park,u,r),parkY(park,u,r)])
  }
  const h=alley(c)
  if(h&&within(h,chain(h,d))){
    const v=chain(h,d),roads=['A1','A3','A4','A2']
    if(v>=h.south+244.19&&v<=199.956)roads.push('A5','A6')
    if(v>201.42)roads.push('C34')
    if(v>280.3)roads.push('C2')
    if(v>421.196)roads.push('C1')
    const y=c.frame(d).y-occupant(h,v).y
    return roads.map(i=>[railX(h,v,i),y+railY(v,i)])
  }
  const q=rogersAt(c,d)
  if(q){
    const s=(d-q.d)*q.dir
    const roads=[1,2,3,4].map(i=>[roadX(q,s,i),roadY(q,s,i)])
    if(s>nostrandFork)for(const upper of [true,false])roads.push([presidentX(q,s,upper),presidentY(q,s,upper)])
    return roads
  }
  const x=trackOffsets(c,d),arms=junctionAt(c,d),y=c.frame(d).y
  const row=x.map((u,i)=>{
    const arm=arms.find(p=>p.index===i)
    return arm?[branchOffset(arm,d,x),y+branchLevel(arm,d)]:[u,y+railElevation(c,d,i)]
  })
  return row.sort((a,b)=>b[0]-a[0])
}

// Compare the two legs of a scissors regardless of which one the cab
// takes. A running crossover replaces the corresponding scenic diagonal.
function switches({c,a,z}){
  const list=[]
  function add(p,i,j){
    if(i!==j&&p.a>a&&p.z<z)list.push([i,j,p.a-a,p.z-a])
  }
  for(const p of stationPoints(c)){
    add(p,p.i,p.j)
    if(!p.single)add(p,p.j,p.i)
  }
  for(const p of crossovers(c)){
    add(p,p.first,p.last)
    add(p,p.returnIn,p.returnOut)
  }
  return list.sort((a,b)=>a[2]-b[2]||a[0]-b[0]||a[1]-b[1])
}

test('a running crossover is also present from the adjoining tracks',()=>{
  for(const [key,group] of links)for(const [n,p] of group.entries())for(const q of group.slice(n+1)){
    const a=switches(p),b=switches(q),name=key+' '+p.route+' vs '+q.route
    assert.equal(a.length,b.length,name)
    for(const [i,[from,to,start,end]] of a.entries()){
      assert.deepEqual([from,to],b[i].slice(0,2),name)
      const delta=Math.abs(p.length-q.length)
      assert.ok(Math.abs(start-b[i][2])<=delta+.001&&Math.abs(end-b[i][3])<=delta+.001,name)
    }
  }
})

function shape(link,d){
  const row=physicalTracks(link.c,d)
  const axes=row.flatMap(([x,y])=>[x-row[0][0],y-row[0][1]])
  return [...axes,row[0][1]]
}

const [start,spacing]=process.env.ATLAS_RAYS?[.375,.5]:[3.75,8]
function compare(p,q){
  // Different routes round their absolute station marks to a 2 m grid.
  // Bracket each sample from both platform centres instead of allowing
  // extra lateral error for a turnout moving along that grid.
  const delta=q.length-p.length
  assert.ok(Math.abs(delta)<=2,'station spacing '+p.length+' vs '+q.length)
  // Sample inside each 8 m interval, off the 2 m course grid and the
  // midpoint where a change in track count can occur.
  for(let u=start;u<p.length;u+=spacing){
    const a=shape(p,p.a+u)
    const from=q.a+u,to=from+delta
    const rows=(delta?[from,to,(from+to)/2]:[from]).map(d=>shape(q,d)).filter(b=>a.length===b.length)
    if(!rows.length||!a.every((v,i)=>{
      const values=rows.map(b=>b[i])
      // The last coordinate is absolute elevation. Allow a half-cell
      // at the 5% maximum grade for independently rounded marks, plus
      // 5 mm for sampling the vertical curve. Keep relative heights tight.
      const low=Math.min(...values),high=Math.max(...values)
      const error=Math.max(low-v,v-high)
      if(i===a.length-1)return error<=.005+.025*Math.abs(delta)
      // A tube entrance blends independent fits from the bore and the
      // platform. Their origins can be one grid cell apart.
      const tolerance=delta&&i%2===0&&tubeTransition(p.c,p.a+u) ? .02 : .001
      return error<=tolerance
    }))return [u,a,rows]
  }
}

test('shared directed links retain their physical rail rows and switchwork across services',()=>{
  assert.ok([...links.values()].filter(group=>group.length>1).length>=626,'shared interstation links lost')
  const issues=[]
  // Both reference frames matter at a change in track count. A longer
  // link can expose part of a ramp outside the shorter link's samples.
  for(const [key,group] of links)for(const base of group)for(const q of group){
    if(base===q)continue
    const error=compare(base,q)
    if(error){
      const [u,a,rows]=error
      issues.push(key+' '+base.route+' vs '+q.route+' at '+u+' m (mm): '+JSON.stringify([a,...rows].map(r=>r.map(mm))))
    }
  }
  assert.equal(issues.length,0,issues.join('\n'))
})
