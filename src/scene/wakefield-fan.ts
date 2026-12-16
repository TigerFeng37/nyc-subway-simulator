// 239 St Yard, measured on the tangent of W2 at the 1B turnout.
// u increases toward 241 St. x is east, in metres. The roads numbered
// 57 and 58 pass underneath the three approach tracks at the south end.
import {Vector3} from 'three'
import type {Frame} from '../course.ts'
import {smoothstep} from '../lines.ts'
import {wtDivide,wtEntry,wtElevation,wtX,yardB,type Wakefield} from '../nyc-wakefield.ts'
import type {Batch} from './geometry.ts'
import {yardRail} from './irt-yard-path.ts'
import {through,road,type Knot} from './bronx-180-tracks.ts'
import {stabledR142} from './bronx-180-stock.ts'
import {shop,shopFront,shopDoor,shopPlate} from './broadway-el-yard-shops.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'

type Node=[number,number]
const fourB:Node[]=[
  [wtEntry,yardB],[247,9.73],[257.2,13.47],[266.2,18.8],[274.1,25.5],[279.7,31.5],[285,41.2],
  [289.5,54.6],[301.2,104.4],[307.9,128.7],[312.5,142.8],[367.2,282.6],[378.5,305.1],
  [391.3,321.8],[407.2,335.6],[425.6,345.9],[452.6,355.3],[485.4,362.3],[510.5,364.7],[530.6,365.1],
  [553.7,364.1],[571,361.4],[584.4,356.7],[601.2,347.3],[615.9,335.1],[627.4,321.2],[635.7,305.6],
  [640.8,288.6],[642.5,270.6],[642.2,239.1],[640.3,167.1],[637.6,158.1],[634.7,152.2],[625.6,141.4],[560.5,99.7]
]
const fourA:Node[]=[
  [wtDivide,8.21],[269.7,12.3],[278.6,17.3],[287.7,24.9],[294,32.9],[298.9,42.4],[303.4,58.9],
  [305,83],[317.1,128.5],[321.6,142.5],[360.9,243.5],[370.1,264],[375.3,271],[384.4,280.5],
  [455.8,341.7],[464,346.5],[474.4,350],[490.4,353.8],[506.9,355.5],[549.1,355],[563.1,353.8],
  [577.9,349.6],[589.1,344.4],[597,339.5],[619.6,322.7]
]
const oneB:Node[]=[
  [wtDivide,8.21],[266.2,12.5],[272.6,17],[279.5,23.7],[285.2,31.4],[289.5,40.1],[305.7,104.1],
  [317.3,142.7],[372.7,285.4],[381.3,302],[396,320.1],[411,332.6],[424.3,340.5],[431.4,343.8],
  [458.4,352.6],[485.2,357.8],[512.4,360.3],[546.8,360.7],[564.6,358.2],[578.8,354.3],[594.6,346.5],
  [606.4,337.6],[619.6,322.7],[629,310.8],[635.1,297.9],[638.3,284],[638.7,270.3],[637.2,210.2],
  [636.4,193.3],[633.4,183.7],[628.1,175.7],[617.7,166.9]
]
const oneC:Node[]=[
  [360.9,243.5],[371.3,259.2],[385.2,274.4],[446.9,322.3],[459.3,329.7],[472.4,335.9],[490.6,342],
  [504.7,345],[519.1,346.5],[547,346.3],[561.4,344.7],[573.8,341.4],[586.5,335.3],[599,326.6],
  [615.2,312.8],[620.6,306.3],[624.7,299],[628.2,289.3],[629.6,278.9],[629.1,271.1],[627.1,264.7],
  [623.7,258.9],[618,252.6],[612.1,247.6],[603.9,242.5],[595.4,239.2],[586.6,237.4],[535.5,238.2],
  [482,242.1],[471.1,244.5],[433,259]
]

// The full-width spacing between adjacent stabled cars is especially
// visible on the fan facing the Nereid approach. Preserve each ladder
// knot where the storage tracks fan apart.
const roads:Record<number,Node[]>={
  10:[[431.5,310.5],[445.3,316.5],[456.2,318.1],[608.7,313.9]],
  11:[[417,299],[442,311],[457,314],[613,310]],
  12:[[403.5,288.7],[446,307.7],[458,309.8],[617.3,305.1]],
  13:[[429,300],[449,304],[465,304],[620,299]],
  14:[[402,283],[421,292],[437,299],[444,300],[454,300],[621,295]],
  15:[[421,292],[432,295],[439,295],[623,289]],
  16:[[385.2,274.4],[392,279],[402,283],[410,285],[436,290],[449,291],[622,285]],
  17:[[426,288],[432,288],[459,285],[623,280]],18:[[410,285],[425,286],[449,282],[623,276]],
  19:[[412,275],[435,278],[622,272]],20:[[374,253],[395,269],[403,273],[412,275],[621,268]],
  21:[[354.3,226.6],[366,245],[374,253],[386,259],[400,262],[410,262],[514,248],[562,246],[600,247]],
  33:[[380,228],[520,224],[526,223],[534,220],[568,196],[581,188],[595,185],[608,187],[619,193],[628,201]],
  34:[[359.3,225.5],[517,221],[533,216]],35:[[358,222],[533,216],[540,214],[548,210]],
  36:[[356,217],[524,213],[535,212],[545,208]],37:[[355,214],[538,209],[545,208],[557,204]],
  38:[[354,210],[538,205],[544,204],[558,200]],39:[[352,207],[537,202],[558,200],[568,196]],
  40:[[351,203],[546,198],[564,193]],41:[[350,200],[564,193],[581,188]],
  42:[[348,195],[556,190],[563,189],[574,185]],43:[[347,192],[574,185],[587,182]],
  44:[[345,188],[597,182],[606,183]],45:[[343,186],[589,178],[612,185],[619,189],[624,194],[634,211],[637,224]],
  46:[[343,182],[607,175]],47:[[340,179],[589,171],[607,175],[616,177]],
  48:[[339,175],[588,167],[601,168],[616,177],[625,184],[631,191],[634,198],[637.2,210.2]],
  49:[[338,171],[599,163],[606,164]],50:[[336,168],[588,160],[596,161],[617.7,166.9]],
  51:[[335,162],[593,156],[599,157],[606,160],[617.7,166.9]],52:[[334,159],[607,152]],
  53:[[332,155],[480,152],[586,149],[595,149],[618,156]],
  54:[[331,152],[480,149],[590,145],[604,147],[610,151],[627,163],[633,169],[638,180],[641,190]],
  55:[[330,149],[538,144],[602,141],[610,142]],56:[[328,144],[590,138],[602,139],[620,145]],
  57:[[286.5,143.7],[599,134]],58:[[286,140],[431,135],[579,131],[586,131],[599,134],[610,138],[620,145],[630,153],[635,160],[639,171],[641,183]],
  60:[[306,129],[378,127],[568,122],[582,124],[608,130]],62:[[420,119],[554,115],[569,116],[594,121]],
  64:[[334,114],[561,108],[571,109]],65:[[334,111],[546,105],[557,105]],
  66:[[334,106],[533,101],[541,101],[578,111]],67:[[334,103],[544,97],[552,98]],
  68:[[333,99],[530,94],[539,94],[560.5,99.7]],69:[[333,95],[536,90],[547,92],[560.5,99.7]]
}

const fall=5.981,drop=(x:number)=>-fall*smoothstep(147,244,x)
export function wakefieldGrid(b:Batch,q:Wakefield){
  const {k,mark}=q
  const d=mark-k*wtDivide
  const origin=b.course.place(d,wtX(k,wtDivide,0),wtElevation(b.course,d,1))
  const dx=-k*origin.dx,dz=-k*origin.dz
  const grid=(u:number,x=0,h=0):Frame=>({
    x:origin.x+(u-wtDivide)*dx-x*dz,z:origin.z+(u-wtDivide)*dz+x*dx,
    dx,dz,yaw:Math.atan2(-dx,-dz),pitch:0,y:origin.y-fall+h
  })
  function lift([u,x]:Node){
    let pt:Frame
    if(u===wtEntry){
      const d=mark-k*u
      pt=b.course.place(d,wtX(k,u,x),wtElevation(b.course,d,1))
    }else pt=grid(u,x,fall+drop(x))
    return new Vector3(pt.x,pt.y,pt.z)
  }
  const point=([u,x]:Node)=>{
    const p=grid(u,x)
    return new Vector3(p.x,p.y,p.z)
  }
  const east={...origin,dx:-dz,dz:dx}
  return {east,grid,lift,point}
}

function shed(b:Batch){
  const n=219.5,start=328.1,x=108.4
  // The west wall of the repair shop follows the slight skew of the
  // tracks, with the two through roads clear of the eastern corner.
  const origin=b.frame(start),a=-.0294
  const dx=origin.dx-a*origin.dz,dz=origin.dz+a*origin.dx,v=Math.hypot(dx,dz)
  b.onRail(u=>({...origin,x:origin.x+dx*u/v,z:origin.z+dz*u/v,dx:dx/v,dz:dz/v,
    yaw:Math.atan2(-dx,-dz)}),()=>{
    shop(b,0,n,x-15.583,x+15.11,10.027,false)
    shopFront(b,0,x-15.583,x+15.11,10.027)
    for(const key of [69,68,67,66,65,64]){
      const u=roads[key][0][1]
      shopDoor(b,0,u,key,key===68||key===65)
    }
    b.face(shopPlate(b,'239 Street Yard'),-.252,x,9.485,8.723,.846,0)
  })
}

function storage(b:Batch){
  const rail=0x3f584e,wire=exteriorSkin(b,'wire')
  for(const [a,z,l,r] of [[245,330,39,157],[330,656,35,372],[295,330,157,216]]){
    b.sweep('stone',a,z,[[l,-.325],[r,-.325]],0x928878,2.69)
    b.sweep('cement',a,z,[[l,-5.661],[l,-.339],[r,-.339],[r,-5.661]],0x8f8476,2.44)
    b.box('cement',a,(l+r)/2,-2.847,r-l,5.018,.43,0x837365)
    b.box(wire,(a+z)/2,l,1.012,.092,2.364,z-a,rail)
    for(let d=a;d<z;d+=4.78)b.box('column',d,l,1.005,.097,2.398,.091,rail)
    for(const y of [.179,2.136])b.box('column',(a+z)/2,l,y,.131,.086,z-a,rail)
  }
  for(const [key,pts] of Object.entries(roads)){
    const no=Number(key),path=through(pts.map(([d,x]):Knot=>[d,x,0]))
    const a=pts[0][0],z=pts.at(-1)![0]
    road(b,a,z,path,'far')
    const end=no>=10&&no<=21?z:a
    if(no<=58&&no!==21){
      b.box('column',end,path(end)[0],.371,2.32,.244,.279,0xba4b18)
      b.box('paint',end,path(end)[0],.371,1.636,.125,.283,0xd9ba66)
    }
    if([11,14,17,19,34,36,37,40,41,43,46,49,51,54,56,57,58].includes(no))
      stabledR142(b,path,no<21?z-158:a+(no>=57?68:6.551),z-a>177?10:5)
  }
  shed(b)
  shop(b,397.513,445.771,46.62,64.45,6.36)
  for(const d of [346,430,525,601])for(const x of [78,231]){
    if(d===346&&x>100)continue
    b.box('column',d,x,7.15,.278,14.79,.258,rail)
    b.box('steel',d,x,14.331,3.841,.24,.291,0x82817c)
    for(const s of [-1,0,1])b.box('lamp',d,x+s*1.223,14.178,.678,.197,.573,0xffecc8)
  }
}

export function wakefieldFan(b:Batch,q:Wakefield){
  const {east,grid,lift,point}=wakefieldGrid(b,q)
  const support=(x:number)=>x>119&&x<151||x>236?0:Math.max(0,5.483+drop(x))
  for(const path of [fourA,oneB,fourB])
    yardRail(b,path.map(lift),{origin:east,level:drop,start:25,support})
  const knots:Node[][]=[oneC,[[642.5,270.6],[640.35,254.06],[637.75,239.4]],[[638.7,270.3],[642.2,239.1]],
    [[431,135],[413.4,133.2],[378,127]],[[360.8,254.1],[367.2,282.6]]]
  for(const path of knots)yardRail(b,path.map(point))
  b.onRail(grid,()=>storage(b))
}
