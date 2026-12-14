import type {Vector3} from 'three'
import type {Batch} from './geometry.ts'
import {trafficPaint} from './nyc-asphalt.ts'

// Original stroke layouts in inches. NYC DOT Typical Pavement Markings
// TAR-1 refers to NYSDOT 685-01, sheet 8 for motor vehicle arrows.
// TWM-1 uses 8 ft letters with equal 8 in spaces for a city street.
const inch=.0254
const metres=(w:number,h:number)=>[w*inch,h*inch] as const
export const symbolSize={
  ONLY:metres(88,96),STOP:metres(88,96),
  left:metres(76,96),right:metres(76,96),through:metres(40,114),
  'through-left':metres(90,141),'through-right':metres(90,141)
}
export type RoadSymbol=keyof typeof symbolSize

// A stroke is a sequence of cross sections, from the driver outwards.
// Split at counters and forks so even the shared shaft is painted once.
type Row=[forward:number,left:number,right:number]
type Stroke=Row[]
const reflect=(s:Stroke):Stroke=>s.map(([z,l,r])=>[z,16-r,16-l])
const invert=(s:Stroke):Stroke=>s.map<Row>(([z,l,r])=>[96-z,l,r]).reverse()
const cap:Stroke=[[0,5,11],[2,2.6,13.4],[7,.74,15.26],[12,.16,15.84],[16,0,16]]
const side:Stroke=[[16,0,5.5],[19,0,4.35],[23,0,4],[73,0,4],[77,0,4.35],[80,0,5.5]]
const fork:Stroke=[[40,6,8],[57,4,8],[96,0,4]]
const letters={
  O:[cap,side,reflect(side),invert(cap)],
  N:[[[0,0,4],[96,0,4]],[[0,12,16],[96,12,16]],[[0,11.6,12],[27,8,12],[69,4,8],[96,4,4.4]]],
  L:[[[0,0,16],[16,0,16]],[[16,0,4],[96,0,4]]],
  Y:[[[0,6,10],[40,6,10]],fork,reflect(fork)],
  S:[cap,[[16,0,5.5],[19,0,4.3],[27,0,4]],
    [[16,10.5,16],[19,11.7,16],[23,12,16],[31,12,16],[36,10.7,15.8],[42,6.7,14.7],
     [48,3.1,12.9],[54,1.3,9.3],[60,.2,5.3],[65,0,4],[73,0,4],[77,0,4.3],[80,0,5.5]],
    [[69,12,16],[77,11.7,16],[80,10.5,16]],invert(cap)],
  T:[[[0,6,10],[80,6,10]],[[80,0,16],[96,0,16]]],
  P:[[[0,0,4],[40,0,4]],[[40,0,10],[42,0,13],[48,0,15.4],[56,0,16]],
    [[56,0,4],[80,0,4]],[[56,10.5,16],[60,12,16],[76,12,16],[80,10.5,16]],
    [[80,0,16],[88,0,15.4],[94,0,13],[96,0,10]]]
} satisfies Record<string,Stroke[]>

function word(...chars:(keyof typeof letters)[]):Stroke[]{
  return chars.flatMap((c,i)=>letters[c].map(s=>s.map<Row>(([z,l,r])=>[z,l+i*24,r+i*24])))
}

function straight(x:number,h:number,w:number):Stroke[]{
  const y=h-48
  return [
    [[0,x-6,x+6],[y+12,x-6,x+6]],
    [[y,x-w,x-w+.5],[y+12,x-.75*w,x-6]],
    [[y,x+w-.5,x+w],[y+12,x+6,x+.75*w]],
    [[y+12,x-.75*w,x+.75*w],[h,x-.4,x+.4]]
  ]
}

// A 12 in shaft bends between 28 and 40 in radii. At a shared lane
// clip the outside curve where it joins the straight shaft. Leave a
// small flat at the tips to keep the end triangles well conditioned.
function turn(shared:boolean):Stroke[]{
  const x=shared?34:36,y=shared?29:32
  const arc=(r:number,d:number)=>x+Math.sqrt(r*r-d*d)
  const outer=(d:number)=>Math.min(x+(shared?28:40),arc(40,d))
  const shaft:Stroke[]=shared?straight(68,141,22):[[[0,64,76],[32,64,76]]]
  return [
    ...shaft,
    [shared?5:0,8,13,18,22,25,27,27.625,28].map<Row>(d=>[y+d,arc(28,d),outer(d)]),
    [28,30,33,36,38,39,39.625,40].map<Row>(d=>[y+d,24,outer(d)]),
    [[y+4,35.5,36],[y+28,7,24],[y+34,0,24],[y+40,7,24],[y+64,35.5,36]]
  ]
}

// Subdivide long legs once. A single ribbon per stroke then shares
// the vertices at each joint and follows changes in pavement grade.
function subdivide(stroke:Stroke){
  const rows:Stroke=[stroke[0]]
  for(let i=1;i<stroke.length;i++){
    const a=stroke[i-1],c=stroke[i],steps=Math.ceil((c[0]-a[0])/24)
    for(let j=1;j<steps;j++){
      const t=j/steps
      rows.push([a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t,a[2]+(c[2]-a[2])*t])
    }
    rows.push(c)
  }
  return rows
}
const left=turn(false).map(subdivide),both=turn(true).map(subdivide)
const strokes:Record<RoadSymbol,Stroke[]>={
  ONLY:word('O','N','L','Y').map(subdivide),STOP:word('S','T','O','P').map(subdivide),
  left,right:left,through:straight(20,114,20).map(subdivide),'through-left':both,'through-right':both
}

/** Map metres from the centre of the paint bounds to a point on the
 * finished pavement. Positive u is driver right and v is forward. */
export function roadSymbol(b:Batch,kind:RoadSymbol,point:(u:number,v:number)=>Vector3,widthScale=1){
  const [width,length]=symbolSize[kind],paint=trafficPaint(b.kit)
  const mirror=kind==='right'||kind==='through-right'
  for(const stroke of strokes[kind]){
    const steps=stroke.length-1
    b.ribbon(paint,0xdcd9c9,steps,(t,bank)=>{
      const row=stroke[Math.round(t*steps)]
      const u=(row[mirror?2-bank:1+bank]*inch-width/2)*(mirror?-widthScale:widthScale)
      const p=point(u,row[0]*inch-length/2)
      return [p,p.x,p.z]
    })
  }
}
