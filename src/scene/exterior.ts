import {clamp,mix,smoothstep} from '../lines.ts'
import type {Course,Frame} from '../course.ts'
import {trackPitch} from '../nyc-crossovers.ts'
import {lex63Site,lex63Width} from '../nyc-lex63.ts'
import {plazaRunning} from '../nyc-plaza.ts'
import type {Train} from '../train/index.ts'
import {gapAt,isTube,proportions} from './tunnels.ts'

// An express or a second local can pass on either side of the player.
// Use the actual car poses, including their yaw on curves, to pull a wide
// shot into the gap. A vacant track costs no camera travel.
export function clearPassingCars(p:Frame,offset:number,height:number,train:Train){
  const side=Math.sign(offset)
  let span=Math.abs(offset)
  if(span<.025)return offset
  const half=train.length*.5,flank=train.width*.5+.39
  for(const car of train.cars){
    if(!car.visible)continue
    const dx=car.position.x-p.x,dz=car.position.z-p.z
    if(dx*dx+dz*dz>52*52)continue
    const y=p.y+height-car.position.y
    if(y< -1||y>train.height+1.06)continue
    const along=dx*p.dx+dz*p.dz,across=dz*p.dx-dx*p.dz
    const angle=car.rotation.y-p.yaw,c=Math.cos(angle),s=Math.sin(angle)
    const reach=half*Math.abs(c)+flank*Math.abs(s)
    const at=Math.abs(c)>.3?clamp(-along/c,-half,half):0
    const center=across-s*at
    if(side*center<=0)continue
    const limit=Math.max(0,Math.abs(center)-flank/Math.max(.35,Math.abs(c)))
    if(limit>=span)continue
    // Begin well before the leading corner. A short overlap at each
    // end keeps the lens still as the gaps between cars pass through.
    const fade=smoothstep(reach+.87,reach+29,Math.abs(along))
    const deck=smoothstep(.21,1.05,Math.max(-y,y-train.height))
    span=Math.min(span,mix(limit,Math.abs(offset),Math.max(fade,deck)))
  }
  return side*span
}

/** Clearance at the lens, which leads the nose by a variable distance.
 * Withdraw before the platform end wall and stay inside the portal until
 * the lens clears its lintel. All distances are in track metres. */
export function exterior(c:Course,front:number,face:number,turn:number,tilt:number,small:number){
  const angle=clamp(-face*.43+turn,-1.19,1.19)
  const length=5.14+small*2.65+Math.max(0,-tilt)*1.6
  // Even at maximum pan the lead car should fit at the default field
  // of view when the camera is squeezed between two trains.
  const lead=c.line.nyc?3.34+.61*small+.31*Math.max(0,-tilt):0
  const d=front+Math.max(Math.cos(angle)*length,lead)
  const station=c.nearest(d),off=Math.abs(d-station.d)-station.half
  const near=1-smoothstep(1,25,off),inside=1-smoothstep(-18,-1,off)
  const tube=isTube(c,d),gap=gapAt(c,d)
  let open=c.tunnel(d)?0:1
  const zones=c.track.zones
  for(let j=1;j<zones.length;j++){
    const [at,under]=zones[j]
    if(under===zones[j-1][1]||Math.abs(d-at)>36)continue
    const distance=(d-at)*(under?-1:1)
    open=smoothstep(1,26,distance)
  }
  // Leaving the lower 7 platform, the return viaduct is overhead and
  // then drops alongside the train. Keep the lens inside its steelwork.
  const plaza=c.line.nyc&&open?plazaRunning(c,d):undefined
  const west=plaza?.line==='718'&&!plaza.upper?d-plaza.st.d:0
  const cover=plaza?smoothstep(plaza.st.half-20,plaza.st.half,west)*
    (1-smoothstep(-plaza.start-50,-plaza.start,west)):0
  const ceiling=mix(mix(tube?2.98:3.85,4.07,inside),mix(5.66,3.3,cover),open*(1-near))
  const height=clamp(mix(1.86,1.72,near)-tilt*2.7,1,ceiling)
  let outdoorSpan=3.55
  if(open){
    const parapet=Math.max(1.1,c.surfaceLevel(d)-c.frame(d).y+.88)
    outdoorSpan=mix(2.06,3.55,smoothstep(0,1.25,height-parapet))
    outdoorSpan=mix(outdoorSpan,1.5,cover)
  }
  // A support can sit half a track pitch away on either side of a
  // running track. Leave room for its flanges and the lamp brackets
  // in a flying junction, even when the next train is on another level.
  let tunnelSpan=tube?1.71:c.line.nyc?trackPitch*.5-.35:proportions(c).side-.78
  // Retract before the single-track walls at Lexington, including the
  // lamp brackets at eye height. Ease back out in the adjoining tunnels.
  const lex=!open&&lex63Site(c)
  if(lex){
    const u=(lex.st.d-d)*c.dir
    const blend=smoothstep(-28,0,Math.min(u-lex.west,lex.east-u))
    tunnelSpan=mix(tunnelSpan,Math.min(tunnelSpan,lex63Width(lex.q,u)-.39),blend)
  }
  const span=mix(tunnelSpan,outdoorSpan,open)
  // Leave room for the bearing posts between tracks and for the opposing car.
  const right=Math.min(span,mix(gap*.5-.28,gap-1.9,open))
  // Pull in early on the platform side. On the wall side, wait until
  // the lens has cleared the last lamp before using station clearance.
  const wall=mix(Math.min(span,1.7),1.7,inside)
  const x=clamp(Math.sin(angle)*length,-mix(span,station.side<0?1.19:wall,near),
    mix(right,station.side>0?1.19:Math.min(1.65,wall),near))
  return {d,x,height}
}
