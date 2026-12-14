import {hall} from '../nyc-city-hall.ts'
import {floor,spring,wall,trackWall} from './city-hall-shapes.ts'
import {PI,type Batch} from './geometry.ts'
import {mid,span,rise} from './city-hall-ceiling.ts'
import {reliefTile} from './city-hall-ceramic.ts'
import type {CityHallTiles} from './nyc-terminal-faience.ts'

const base=2.2,half=2.49,height=2.12
const green=[0x45613c,0x395c39,0x426140,0x496744,0x355834]

// The ceiling is centred over the platform edge, the much smaller
// tunnel opening over the running rail axis. Return the green border
// into the bore so the ring also reads from the approaching cab.
export function endWall(b:Batch,tiles:CityHallTiles,d:number,side:number){
  const at=(s:number)=>d+side*s
  const roof=(x:number)=>spring+rise*Math.sqrt(Math.max(0,1-((x-mid)/span)**2))
  const arch=(x:number)=>base+height*Math.sqrt(Math.max(0,1-(x/half)**2))
  for(const [a,z] of [[trackWall,-half],[-half,half],[half,wall]]){
    b.ribbon(tiles.white,0xf4e1c5,56,(t,k)=>{
      const x=a+(z-a)*(.5-.5*Math.cos(t*PI))
      const y=k?roof(x)+.15:a===-half?arch(x):a===half?base:-.37
      return [b.coord(d,x,y),x/2.05,(y-base)/1.83,k?.59:.92]
    })
  }
  const arc=(u:number,r:number,s:number)=>
    b.coord(at(s),-(half+r)*Math.cos(PI*u),base+(height+r)*Math.sin(PI*u))
  b.ribbon('column',0x372f24,72,(u,k)=>[arc(u,-.011+k*.236,.016),u,k])
  b.ribbon(tiles.border,0x415636,72,(u,k)=>[arc(u,-.012,.037-.57*k),u*2.94,k*.87,k?.29:.85])
  b.ribbon('paint',0x4f392a,72,(u,k)=>[arc(u,.22,.04-.055*k),u,k])
  const n=49
  for(let i=0;i<n;i++)reliefTile(b,tiles,green[(i*2+(i%3))%5],
    (u,v,h)=>arc((i+u)/n,-.013+v*.235,.022+h),.013+(i%3)*.002,2)

  // A thin green band continues across the glazed end wall. Project
  // the marble cap over the brick wainscot and finish the bottom jamb.
  const width=wall-half
  b.ribbon(tiles.wall,0xeacbb0,5,(t,k)=>{
    const y=floor-.02+(base-floor+.02)*k
    return [b.coord(d,half+t*width,y),t*width/3.1,y/2.06,k?.9:.37]
  })
  b.box(tiles.stone,at(.021),half+width/2,base-.089,width,.173,.116,0xf8e5c6)
  b.box('column',at(.035),half+width/2,base-.18,width,.018,.103,0x412e25)
  b.box(tiles.stone,at(.027),half+width/2,floor+.04,width,.08,.062,0xb6a68c)
  b.box('column',at(.011),half+width/2,base+.094,width,.193,.014,0x423b25)
  for(let i=0;i<17;i++)reliefTile(b,tiles,green[i%5],(u,v,h)=>
    b.coord(at(.022+h),half+.223+(width-.223)*(i+u)/17,base+v*.185))
  b.box('column',at(-.077),half+width/2,base/2,width,base,.147,0x554737)
  b.box('cement',d,(hall.edge+half)/2,floor/2-.013,half-hall.edge,floor-.027,.083,0x685748)

  // Short service steps down to the raised bench in the running
  // tunnel. Keep the handrail and the footings clear of the car ends.
  for(let i=0;i<4;i++){
    const y=floor-(i+1)*(floor-.225)/5
    b.box('cement',at(-.13-.25*i),2.225,y-.108,.507,.216,.255,0x806c55)
    b.box('steel',at(-.241-.25*i),2.225,y,.512,.01,.037,0x57473d)
  }
  for(const sign of [-1,1]){
    b.box('steel',at(-.209),sign*(half-.014),1.08,.038,2.235,.475,0x39352e)
  }
  for(const i of [0,1]){
    const q=at(.087-1.31*i),h=floor-(floor-.225)*i
    b.pole('steel',q,2.08,h+.513,.024,1.026,0x4b433b)
    b.pole('steel',q,2.08,h+.02,.057,.045,0x372b21)
  }
  for(const y of [.54,1.018])b.rod('steel',b.coord(at(.11),2.08,floor+y),
    b.coord(at(-1.25),2.08,.225+y),.023,0x5e5140)
  if(side>0)serviceFrame(b,d)
  else{
    b.box('steel',at(.059),3.42,2.51,.3,.41,.09,0x42372c)
    b.box('paint',at(.111),3.42,2.51,.248,.34,.024,0x706658)
    for(let j=0;j<4;j++)b.box('rubber',at(.126),3.42,2.56+j*.025,.16,.01,.008)
    b.rod('rubber',b.coord(at(.038),3.43,2.71),b.coord(at(.042),4.85,5.15),.015,0x34271d)
  }
}

// Galvanized frame, conduit and a small dark junction box visible
// against the entrance wall above the old handrail.
function serviceFrame(b:Batch,d:number){
  const p=d+.295
  for(const x of [3.35,4.38,5.41]){
    b.box('steel',p,x,floor+.837,.039,1.67,.043,0x827560)
    b.box('steel',p,x,floor+.019,.174,.038,.208,0x594334)
    for(const s of [-1,1])b.pole('steel',p+s*.073,x,floor+.045,.017,.017,0x352919)
  }
  b.box('steel',p,4.38,floor+1.665,2.1,.037,.043,0x817862)
  b.box('steel',p,5.41,2.54,.329,.495,.202,0x35332e)
  b.box('paint',p+.109,5.41,2.54,.269,.429,.028,0x6b665b)
  b.box('rubber',p+.124,5.41,2.65,.197,.138,.011,0x2a2723)
  b.box('steel',p+.141,5.41,2.423,.14,.025,.027,0x988976)
  b.pole('rubber',p+.068,5.46,floor+.59,.019,1.18,0x393025)
  b.box('column',p,3.995,floor+.224,1.017,.446,.325,0x282320)
  b.box('steel',p,3.995,floor+.454,1.04,.023,.34,0x4d4032)
  for(const x of [3.62,4.37])b.box('steel',p+.173,x,floor+.388,.061,.11,.022,0x706355)
}
