// Both islands connect by stairs and glass elevators to one paid hall.
// The light court occupies the gap between the two elevated structures.
import {type Batch,HALF} from './geometry.ts'
import {type Layout} from './hub-plan.ts'
import {box,room,run,side,strip} from './hub-room.ts'
import {cuts} from './paid-wells.ts'
import {ceramic} from './irt-surfaces.ts'
import {across} from './nyc-sign-placement.ts'
import {controlEntry,gateArrow,label,plate,towardTransfer,transferFace} from './union-signs.ts'
import {inlay} from './bronx-180-mosaic.ts'
import {crossing,edge,hall,iron,ivory,passage,roof,under,west} from './bronx-180-plan.ts'

export const half=4.53,villa=53.53,portal=65.87,branch=50.43,mouth=2.15
const silver=0xb6bab6,graphite=0x223138,trim=0x455f4e

function islands(state:Layout,b:Batch){
  const {above}=cuts(state,hall)
  const q=box(under,-23.41,14.61,-edge,edge)
  room(state,b,q,roof,[],above,1.16)
  for(const k of [-2,-1,1,2])
    side(state,b,q,k,roof,k===1?[[crossing-half,crossing+half]]:[],0)
  state.rooms.push(box(under,crossing-half,crossing+half,edge-.47,edge+.47))
  run(state,b,under,()=>{
    b.box('cement',(q.a+q.z)/2,0,-1.29,edge*2,2.53,q.z-q.a,0x908e83)
    for(const x of [-8.091,-1.63,1.63,8.091])strip(b,q.a,q.z,x,roof)
    // Exposed flanges run along the three elevated trackbeds. Separate
    // end bents restore the supports displaced by the transfer hall.
    for(const k of [-1,1]){
      const x=k*6.972
      b.box('column',-4.4,x,roof-.115,.296,.231,38.02,iron)
      for(const d of [-22.415,-14.73,-1.805,7.267,12.513]){
        state.blocks.push(box(under,d-.209,d+.209,x-.209,x+.209))
        b.box('column',d,x,roof/2,.135,roof,.359,iron)
        for(const s of [-1,1])b.box('column',d+s*.171,x,roof/2,.342,roof,.037,iron)
        for(const h of [.139,roof-.297])b.box('steel',d,x,h,.446,.244,.424,trim)
      }
      for(const d of [-39.28,-27.44,20.913,34.61]){
        b.box('column',d,x,.093,.424,5.244,.411,trim)
        b.box('cement',d,x,-2.17,.872,.698,.911,0xaaa598)
        for(const s of [-1,1])b.rod('column',b.coord(d,x,1.17),b.coord(d,x+s*1.57,2.67),.127,trim,.24)
        if(k>0)b.box('column',d,0,2.607,edge*2,.622,.443,trim)
      }
      const d=crossing+k*2.279,x0=-edge+.064
      inlay(b,k<0?10:11,d,x0,.47,2.223,1.798,1)
      for(const y of [.391,2.336])b.box('steel',d,x0,y,.085,.089,2.432,silver)
      for(const s of [-1,1])b.box('steel',d+s*1.162,x0,1.364,.085,1.929,.086,silver)
      const m=d+k*3.52
      for(let j=0;j<5;j++){
        b.box('sleeper',m,x0+.123+j*.094,.461,.083,.071,1.91,0xaf7c4e)
        b.box('sleeper',m,x0+.079,.592+j*.113,.081,.098,1.91,0xb07b48)
      }
      for(const s of [-1,1])b.box('steel',m+s*.744,x0+.31,.201,.392,.409,.091,graphite)
      state.blocks.push(box(under,m-.968,m+.968,x0,x0+.56))
    }
  })
}

// The broad central lane remains open. The individual gate casings
// and the desk are obstacles, including on the unpaid side of the gates.
function fare(state:Layout,b:Batch,d:number){
  const posts=[.867,1.889,2.911,3.933]
  const screen=plate(b,'e180-omny',153,204,(p,w,h)=>{
    p.fillStyle='#131c26';p.fillRect(0,0,w,h)
    label(p,'OMNY',76,29,31,134,'white','center')
    p.strokeStyle='#60f6b6';p.lineWidth=5
    for(let j=0;j<4;j++){
      p.beginPath();p.arc(23,103,30+13*j,-.62,.62);p.stroke()
    }
    label(p,'Tap here',76,172,23,127,'white','center')
  })
  for(const side of [-1,1])for(const [i,v] of posts.entries()){
    const u=v*side
    b.box('steel',d,u,.546,.281,1.088,1.421,silver)
    b.box('rubber',d,u,1.087,.295,.12,1.451,graphite)
    for(const k of [-1,1]){
      b.box('rubber',d+k*.697,u,.59,.269,.965,.071,graphite)
      b.box('light',d+k*.74,u,.921,.154,.055,.014,0x8cef87)
      const rx=-k*.35
      b.box('rubber',d+k*.555,u,1.255,.219,.281,.093,graphite,0,rx)
      b.face(screen,d+k*.615,u,1.271,.173,.225,k>0?Math.PI:0,0xffffff,rx)
    }
    state.blocks.push(box(passage,d-.746,d+.746,u-.175,u+.175))
    if(i){
      const m=(v+posts[i-1])/2*side,span=v-posts[i-1]
      b.box('glass',d,m,.938,span-.251,1.513,.03,0x88adba)
      for(const h of [.249,1.699])b.box('steel',d,m,h,span-.21,.032,.051,silver)
      state.blocks.push(box(passage,d-.046,d+.046,m-span/2,m+span/2))
    }else{
      b.box('glass',d,u-side*.184,.938,.042,1.51,1.025,0x9ac8c6)
      b.box('steel',d,u-side*.184,1.695,.062,.036,1.035,silver)
    }
  }
}

function counters(state:Layout,b:Batch){
  const gate=40.039,desk=44.119
  fare(state,b,gate)
  const service=plate(b,'e180-customer',960,120,(p,w,h)=>{
    p.fillStyle='#16427a';p.fillRect(0,0,w,h)
    label(p,'Customer Service Center',480,65,66,900,'white','center')
  })
  b.box('column',desk,-3.214,1.46,2.471,2.92,3.644,graphite)
  b.box('steel',desk,-1.847,.539,.129,1.063,3.645,silver)
  b.box('paint',desk,-1.85,1.778,.182,1.343,3.491,0x5b787d)
  for(const j of [-1,0,1])b.box('steel',desk+j*1.727,-1.739,1.761,.104,1.48,.087,silver)
  b.box('steel',desk,-1.657,1.037,.449,.105,3.701,silver)
  b.face(service,desk,-1.723,2.651,3.49,.437,HALF)
  b.box('lamp',desk,-1.688,2.408,.071,.065,3.511,0xfefbe9)
  state.blocks.push(box(passage,desk-1.849,desk+1.849,-4.55,-1.455))
  // Return rails at each end of the wider Morris Park control line.
  for(const k of [-1,1]){
    for(let j=0;j<=4;j++)b.box('steel',gate,k*(4.065+.104*j),1.135,.03,2.271,.036,trim)
    for(const y of [.186,2.19])b.box('steel',gate,k*4.296,y,.439,.061,.053,trim)
    state.blocks.push(box(passage,gate-.052,gate+.052,k*4.016,k*4.53))
    if(k>0)for(const x of [4.57,5.796]){
      const d=63.87
      b.box('steel',d,x,1.046,1.132,2.088,.622,0x858e92)
      b.box('paint',d+.326,x,1.039,1.032,1.883,.082,0x34507a)
      b.box('rubber',d+.385,x,1.342,.738,.452,.046,graphite)
      b.box('light',d+.415,x,1.336,.581,.329,.014,0xb6d8ef)
      b.box('steel',d+.409,x,.619,.492,.112,.101,0xd0d2ce)
    }
  }
  state.blocks.push(box(passage,63.476,64.3,3.957,6.411))
  across(b,{d:gate,x:0,width:3.38,height:.414,floor:0,roof:3.414},
    gateArrow(b,'Morris Park Av & E 180 St',0,true),controlEntry(b,'25'))
}

function lightCourt(b:Batch){
  const a=west,z=24.956,m=(a+z)/2
  for(const k of [-1,1]){
    const x=k*(half-.04)
    b.box('cement',m,x,3.74,.261,1.511,z-a,0xece4d7)
    b.box('column',m,x,4.441,.335,.233,z-a,trim)
    b.box('column',m,x,3.27,.274,.298,z-a,ivory)
    for(let i=0;i<(k>0?3:4);i++){
      const d=m+(i-(k>0?1:1.5))*3.611
      inlay(b,k>0?7+i:3+i,d,x-k*.148,.46,1.755,2.23,-k,.813)
      for(const s of [-1,1])b.box('steel',d+s*.895,x-k*.166,1.174,.078,1.488,.061,silver)
      b.box('steel',d,x-k*.166,.449,.086,.086,1.81,silver)
      b.ribbon('steel',silver,24,(t,j)=>{
        const r=.86+j*.072
        return [b.coord(d+r*Math.cos(t*Math.PI),x-k*.166,1.849+r*Math.sin(t*Math.PI)),t,j]
      })
    }
    strip(b,a,z,x*.754,3.56)
    for(let i=0;i<9;i++){
      const y0=4.421+1.431*Math.sin(i*Math.PI/18),y1=4.421+1.431*Math.sin((i+1)*Math.PI/18)
      const x0=x*Math.cos(i*Math.PI/18),x1=x*Math.cos((1+i)*Math.PI/18)
      b.sweep('glass',a,z,[[x0,y0],[x1,y1]],0xb6d1c8)
      b.pipe('column',a,z,x0,y0,.027,trim)
      for(let j=0;j<=8;j++){
        const d=a+(z-a)*j/8
        b.rod('column',b.coord(d,x0,y0),b.coord(d,x1,y1),.044,trim,.056)
      }
    }
  }
  for(const d of [west,z]){
    b.box('cement',d,0,3.737,half*2,1.521,.166,0xe6e3cf)
    b.ribbon('glass',0xbdd5cf,27,(t,k)=>{
      const x=half*Math.cos(t*Math.PI)
      return [b.coord(d,x,4.426+1.43*k*Math.sin(t*Math.PI)),t,k]
    })
  }
}

export function hallways(state:Layout,b:Batch){
  islands(state,b)
  const road=box(passage,west,villa,-half,half)
  const lobby=box(passage,villa,portal,-6.297,6.297)
  state.rooms.push(road,lobby,box(passage,villa-.51,villa+.51,-half,half))
  for(const k of [-1,1]){
    side(state,b,road,k,3.368,k<0?[]:[[branch-mouth,branch+mouth]],0)
    side(state,b,lobby,k,3.413,[],0)
  }
  side(state,b,lobby,-2,3.413,[[-half,half]],0)
  run(state,b,passage,()=>{
    b.box('cement',(west+portal)/2,0,-1.264,half*2,2.446,portal-west,0x978f80)
    for(const q of [road,lobby]){
      b.sweep(ceramic(b,'granite'),q.a,q.z,[[q.l,0,.81],[0,0,1.03],[q.r,0,.81]],0xc4b9ab,1.829)
      for(const x of [q.l,q.r]){
        b.box('base',(q.a+q.z)/2,x,-.636,.267,1.429,q.z-q.a,0x827e74)
        if(q===lobby)continue
        if(x<0)b.box('cement',(q.a+q.z)/2,x-.117,1.561,.19,4.01,q.z-q.a,0xd8cebc)
      }
    }
    lightCourt(b)
    counters(state,b)
    for(const [a,z,h,w] of [[24.956,villa,3.294,half],[villa,portal,3.413,6.286]]){
      b.box('base',(a+z)/2,0,h+.091,w*2,.182,z-a,0xfffdf8)
      for(let d=a+.45;d<z;d+=3.053){
        b.box('column',d,0,h-.109,w*2,.218,.143,ivory)
        b.box('steel',d,0,h-.221,w*2,.027,.219,0xa1aba2)
      }
      for(const k of [-1,1])strip(b,a,z,k*2.438,h-.235)
    }
    for(let d=26;d<villa-.36;d+=3.053){
      for(const k of [-1,1]){
        if(k>0&&Math.abs(d-branch)<mouth+.21)continue
        b.box('column',d,k*(half-.067),1.655,.217,3.318,.198,ivory)
        b.box('cement',d,k*(half-.076),.121,.268,.247,.253,0xa39d8c)
      }
    }
    const trains=towardTransfer(b,'All trains','25',true)
    const direction=gateArrow(b,'Morris Park Av',0,true)
    for(const d of [25.62,47.373,58.13])
      across(b,{d,x:0,width:3.136,height:.381,floor:0,roof:3.34},
        d>40&&d<50?gateArrow(b,'E 180 St & Boston Rd',1,false):direction,trains)
    for(const [i,x] of [-.864,2.869].entries()){
      const key=plate(b,'e180-island-'+i,1042,203,transferFace(i?'Manhattan & Brooklyn':'Wakefield & Dyre Av','25',0,false,true))
      across(b,{d:west+.73,x,width:3.196,height:.414,floor:0,roof:2.994},direction,key)
    }
  })
  return [{axis:passage,a:west+.44,z:39.041,lanes:[-1.208,1.309],spacing:17.4}]
}
