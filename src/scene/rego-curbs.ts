// Local street details on the station tangent, independent of the
// running line. Coordinates follow the curb returns and crossings in
// the OSM extract. The Queens Boulevard cycle lanes run beside the two
// outer medians, between the through traffic and the service roads.
import {regoStreet as street,regoHeads,regoRise} from '../nyc-rego-site.ts'
import {HALF,PI,random,type Batch} from './geometry.ts'
import {avenue,roomFrame,type Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {trafficMast} from './street-signals.ts'
import {streetBlade} from './street-signs.ts'
import {tree} from './streetscape.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {headAxis} from './ind-west-street.ts'
import {label,plate} from './union-signs.ts'
import {queensCenter} from './queens-center.ts'

type Span=[number,number,number,number]
type Avenue={
  cross:Span[]
  refuge?:Span[]
  lane?:Span[]
  signals:[number,number,number,string][]
  beds?:[number,number][]
}
const grid:Record<string,Avenue>={
  G09:{
    cross:[[-86.1,-19,-91.5,32],[-112,-15.3,-113,35],[15.874,-31.7,5.32,26.4],[97.7,-31.7,91.3,28.1]],
    refuge:[[-81.614,4.35,-9.324,-1.223],[15,-4.123,54.782,-5.483],[54.782,-5.483,88.322,-3.27]],
    lane:[[-81.18,-7.52,-5.84,-18.01],[-83.18,24.397,-11.26,12.018],
      [18.7,-20.424,87.545,-21.807],[15.96,8.522,88.196,11.978]],
    signals:[[-83.512,26.201,1,'67 Av'],[-82.294,-5.871,-1,'67 Av'],
      [10.56,-21.47,-1,'67 Rd'],[8.682,13.256,1,'67 Rd'],[85.456,11.773,1,'67 Dr']],
    beds:[[-76.25,23.115],[-60.173,20.287],[-37.99,16.912],[-16.826,-16.32],[68.292,11.46]]
  },
  G10:{
    cross:[[-81.3,-27.269,-84.212,26.518],[-56.78,-27.448,-62.18,26.721],
      [110.6,-27.137,112.5,26.324]],
    refuge:[[-53.446,-.434,101.063,-.851],[-130.102,-.391,-87.3,-.389]],
    lane:[[-50.3,-15.612,105.084,-15.827],[-54.764,14.639,106.214,14.812],
      [-135.425,-15.742,-86.476,-15.612],[-135.612,14.153,-88.737,14.612]],
    signals:[[-86.918,15.29,1,'63 Rd'],[-85.622,-16.572,-1,'63 Rd'],[-54.711,-17.12,-1,'63 Rd'],
      [-55.468,15.326,1,'63 Rd'],[102.743,-16.946,-1,'64 Av'],[105.199,15.62,1,'64 Rd']],
    beds:[[-96.61,15.28],[-27.111,13.95],[19.066,14.61],[47.346,-15.761],[74.226,14.786]]
  },
  G11:{
    cross:[[-74.9,-26.15,-73.9,32.243],[-32.092,-30.5,-28.172,30.838],
      [-71.946,34,-31.669,32.5],[-69.417,-31.55,-32.452,-33.87]],
    refuge:[[-183.281,10.856,-80.127,2.636],[-25.363,-.656,66.748,-2.318]],
    lane:[[-182.018,-5.918,-79.712,-12.853],[-177.619,27.073,-79.721,20.846],
      [-25.22,-16.514,81.152,-13.941],[-22.84,16.523,55.193,10.948]],
    signals:[[-78.383,-28.212,-1,'Woodhaven Blvd'],[-78.278,21.819,1,'Woodhaven Blvd'],
      [-27.402,-15.831,-1,'59 Av'],[-24.01,17.827,1,'Woodhaven Blvd']],
    beds:[[-151.024,-8.249],[-133.312,-9.86],[-97.119,-11.722],[-64.347,49.691],
      [-109.298,45.464],[-78.497,45.769],[-27.083,54.92],[15.684,-15.344],[38.341,12.846]]
  },
  G12:{
    cross:[[-53.283,-26.891,-45.327,-39.546],[22.085,32.964,32.28,19.679],
      [39.822,32.288,49.373,18.74],[32.301,29.167,59.883,46.949]],
    refuge:[[61.705,39.391,153.463,-4.437]],
    lane:[[47.882,29.924,130.038,-11.829],[72.73,50.213,133.571,21.028]],
    signals:[[-45.33,-24.762,1,'Justice Av'],[22.313,35.626,1,'Queens Blvd'],
      [31.41,16.343,-1,'Queens Blvd'],[68.645,47.235,1,'54 Av']],
    beds:[[-30.675,4.277],[-10.132,8.041],[.727,15.624],[23.944,36.916],[112.433,8.635]]
  },
  G13:{
    cross:[[-77.114,1.289,-71.371,22.911],[-55.218,1.324,-54.24,21.776],
      [95.104,1.218,99.414,21.274],[113.282,2.413,119.024,23.622]],
    signals:[[-78.294,.153,-1,'82 St'],[-75.472,23.48,1,'Britton Av'],[-52.653,21.367,1,'Britton Av'],
      [91.911,.615,-1,'Elmhurst Av'],[92.623,22.865,1,'45 Av']],
    beds:[[-97.463,22.117],[-67.213,-4.942],[-34.152,-1.754],[25.146,22.525],[53.624,23.565],[82.354,-2.413]]
  }
}

const stripe=0xf3efdf
function crosswalk(b:Batch,[d,x,v,u]:Span){
  const length=Math.hypot(v-d,u-x),yaw=-Math.atan2(u-x,v-d)
  const n=Math.round(length/1.197)
  for(let i=0;i<n;i++){
    const t=(i+.5)/n
    b.box('paint',d+(v-d)*t,x+(u-x)*t,-.148,3.375,.013,.553,stripe,yaw)
  }
}
function median(state:Layout,b:Batch,[a,x,z,u]:Span,bike:boolean){
  const len=Math.hypot(z-a,u-x),k=Math.sign(x),w=bike?1.685:1.233
  run(state,b,roomFrame((x+u)/2,(a+z)/2,street,Math.atan2(u-x,z-a)),()=>{
    b.box('cement',0,0,-.103,w,.253,len,0xb8b4a7)
    b.box('base',0,0,.031,w-.231,.057,len-.379,0x7f7d69)
    for(const s of [-1,1])b.box('paint',0,(w/2+.145)*s,-.151,.131,.008,len,bike?stripe:0xf3b836)
    if(!bike)return
    b.box('paint',0,1.925*k,-.149,1.845,.013,len,0x578977)
    b.box('paint',0,2.911*k,-.136,.126,.013,len,stripe)
    b.box('paint',0,3.744*k,-.136,.126,.013,len,stripe)
    for(let t=2;t<len-1;t+=3.741){
      b.box('paint',t-len/2,3.301*k,-.134,.896,.014,.126,stripe,k*-.572)
      if(t%11.223>3.8)continue
      b.pole('base',t-len/2,3.328*k,.333,.051,.967,stripe)
      for(const y of [.478,.666])b.pole('rubber',t-len/2,3.328*k,y,.053,.058,0x585a55)
    }
  })
}

// Green cast iron frames with a separate upper poster. The signs are
// drawn here, so no source photograph is required when playing.
function panel(state:Layout,b:Batch){
  const axis=avenue(regoRise),v=-stairRun(street-regoRise)
  const sign=plate(b,'woodhaven-community',453,165,(p,w,h)=>{
    p.fillStyle='#e9dfc2';p.fillRect(0,0,w,h)
    p.fillStyle='#bb4e34';p.beginPath();p.arc(57,64,41,0,2*PI);p.fill()
    p.fillStyle='#1c584b'
    for(let j=0;j<6;j++)p.fillRect(13+j*18,90-j%2*14,16,78)
    label(p,'QUEENS',142,57,58,282,'#29594d')
    label(p,'GREENMARKET',142,117,36,278,'#355767')
  })
  for(const s of regoHeads.G11){
    run(state,b,{...headAxis(axis,s),h:street},()=>{
      b.box('column',v,0,1.895,s.width-.074,.962,.158,0x214739)
      for(const k of [-1,1])b.face(sign,v+k*.087,0,1.897,s.width-.232,.811,k>0?PI:0)
      for(const k of [-1,1])b.box('cement',-.027,k*s.width/2,.113,.28,.282,.446,0xe4b33e)
    })
  }
}
export function regoCurbs(state:Layout,b:Batch){
  const id=state.main.id,spec=grid[id],axis=avenue(street)
  if(id==='G11'){queensCenter(state,b);panel(state,b)}
  run(state,b,axis,()=>{
    for(const line of spec.cross)crosswalk(b,line)
    const rng=random(Number(id.slice(1))*3018)
    for(const [d,x,k,name] of spec.signals){
      trafficMast(b,d,x,k,k*HALF,Math.round(d/53)*80,true)
      streetBlade(b,d,x,3.876,k>0?0:PI,name,.099)
      streetBlade(b,d,x,4.235,k*HALF,id==='G13'||id==='G12'?'Broadway':'Queens Blvd',.099)
    }
    for(const [d,x] of spec.beds??[]){
      if(!b.kit.has('cityTree'))continue
      const p=b.coord(d,x,.014)
      b.box('base',d,x,-.044,1.415,.146,1.433,0x4a4536)
      tree(b,p.x,p.y,p.z,6.226+rng()*3.412,rng,true,5.319)
      if(id==='G11')state.blocks.push(box(axis,d-.303,d+.303,x-.298,x+.298))
    }
  })
  for(const line of spec.refuge??[])median(state,b,line,false)
  for(const line of spec.lane??[])median(state,b,line,true)
}
