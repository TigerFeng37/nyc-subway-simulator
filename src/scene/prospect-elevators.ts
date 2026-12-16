// Both lift doors face Lincoln Road on both levels. The upper walk is
// offset to the inside around the double stair below its own gable.
import {HALF,PI,type Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {avenue,roomFrame,type Axis,type Layout,type Line} from './hub-plan.ts'
import {at,box,line as segment,run,strip} from './hub-room.ts'
import {installLift} from './hub-lift.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {plate,label} from './union-signs.ts'

// The equipment inventory gives 213 3/8 and 213 1/2 inches respectively.
// Use a common datum halfway between the landings (within 1.6 mm).
export const lincoln=avenue(213.4375*.0254)
export const lincolnFront=-79.25
const teal=0x275444,iron=0x76848a,claret=0x893f38,cap=0x923e3e
const depth=2.59,width=2.566
const location=(up:boolean)=>({d:up?-63.23:-63.37,x:up?7.257:-7.072,code:up?'EL382':'EL383'})

export function lowerLift(ctx:BayContext,line:Line){
  const {deck,north,b,f,y,labels}=ctx
  const {code,d}=location(deck.uptown)
  const x=(deck.left+deck.right)/2
  const bank=accessBay(b,deck.d,x,f,y,north,labels,teal,false,deck.uptown,true,true)
  bank.elevator(d,1,code,0,width,depth,'To mezzanine',true)
  const o=bank.openings[0]
  ctx.openings.push(o)
  line.flights.push({ctx,o,lift:code,from:0,to:lincoln.h})
  const front=deck.d+north*(d-depth/2),rear=front+north*depth
  for(const k of [-1,1]){
    const u=x+k*width/2
    for(const v of [front,rear]){
      b.box('column',v,u,f+1.77,.145,3.63,.144,teal)
      b.box('column',v,u,f+.238,.192,.476,.191,teal)
    }
    for(const h of [.423,2.365])b.box('column',(front+rear)/2,u,f+h,.082,.124,depth,claret)
    b.box('column',(front+rear)/2,u,f+.182,.102,.368,depth,teal)
  }
  b.box('column',rear+north*.025,x,f+.219,width,.438,.169,teal)
  for(let j=-2;j<=2;j++)
    b.box('column',rear+north*.067,x+j*.55,f+1.405,.073,2.033,.076,claret)
  b.box('glass',rear+north*.038,x,f+1.402,2.25,1.981,.029,0x81948f)
  b.box('rubber',rear+north*.05,x,f+2.576,width,.331,.073,0x151718)
  flushPanel(b,wayfinding(b,'To mezzanine','',code),rear,x,f+2.576,2.026,.298,north*.102)
}

function shaft(state:Layout,b:Batch,up:boolean){
  const {d,x,code}=location(up),axis=roomFrame(x,d-depth/2,0)
  const h=lincoln.h,top=h+3.874
  installLift(state,b,{axis,rise:h,code,through:false,width:width-.282,door:1.213,depth})
  const block=exteriorSkin(b,'glass-block')
  run(state,b,axis,()=>{
    const half=width/2
    for(const k of [-1,1]){
      const side=k*half
      for(const v of [0,depth])
        b.box('column',v,side,(top+3.35)/2,.156,top-3.35,.149,iron)
      for(const y of [3.66,h,h+2.769,top-.226])
        b.box('column',depth/2,side,y,.143,.289,depth,iron)
      b.sweep(block,0,depth,[[side,3.59],[side,top-.15]],0xc0d0cb,1.05,1)
    }
    for(const level of [3.61,h,h+2.732,top-.262])
      b.box('column',depth,0,level,width,.313,.151,iron)
    const n=13
    b.box('glass',depth-.021,0,(top+3.65)/2,width,top-3.65,.041,0xb3c6c3)
    for(let j=1;j<n;j++)b.box('steel',depth+.015,-half+j*width/n,(top+3.65)/2,.014,top-3.65,.026,0xb6b9aa)
    for(let y=3.71;y<top;y+=.198)b.box('steel',depth+.015,0,y,width,.016,.026,0xb6b9aa)
    b.box('column',0,0,(3.62+h)*.5,width,h-3.62,.084,iron)
    for(const k of [-1,1]){
      b.box('steel',.085,k*.905,h+1.135,.59,2.27,.119,0xb2b4aa)
      b.box('column',.018,k*.654,h+1.099,.094,2.198,.058,iron)
    }
    b.box('column',0,0,h+3.031,width,1.67,.127,iron)
    b.box('rubber',-.082,0,h+2.379,2.204,.328,.083,0x141618)
    flushPanel(b,wayfinding(b,up?'Manhattan & Franklin Av':'Brighton Beach & Coney Island','',code),
      0,0,h+2.379,2.163,.307,-.137)
    const number=plate(b,'prospect-'+code,286,107,(p,w,h)=>{
      p.fillStyle='#151718';p.fillRect(0,0,w,h);label(p,code,143,53,61,244,'#ffffff','center')
    })
    flushPanel(b,number,0,-.884,h+1.985,.226,.089,-.023)
    for(const k of [-1,1])b.pole('steel',-.071,-.86,h+1.157+k*.088,.033,.025,0xd8c680)
    b.box('cement',depth/2,0,top-.079,width,.148,depth,0xaeb5b6)
    b.box('column',depth/2,0,top+.012,width+.392,.143,depth+.386,cap)
    for(const k of [-1,1])b.sweep(exteriorSkin(b,'roof'),-.131,depth+.131,[[0,top+.392],[k*(half+.16),top+.083]],cap,.787)
    b.box('column',depth/2,0,top+.401,.146,.073,depth+.297,cap)
  })
  return axis.v
}

// Repeated four-petal iron insets along the walkway. Use a single
// shared drawing for the perforations and separate posts for parallax.
function grille(b:Batch){
  const key=plate(b,'prospect-iron',384,512,(p,w,h)=>{
    p.clearRect(0,0,w,h)
    p.strokeStyle='#6b797b';p.lineWidth=6
    p.fillStyle='#79868a'
    for(let i=0;i<=12;i++)p.fillRect(i*32-2,0,4,h)
    for(const y of [108,247]){
      p.fillStyle='#617179';p.fillRect(0,y,w,9)
    }
    for(let j=0;j<3;j++){
      p.beginPath();p.arc(64+128*j,182,62,0,2*PI);p.stroke()
      for(let k=0;k<4;k++){
        p.beginPath()
        const a=k*HALF
        p.ellipse(64+j*128+29*Math.cos(a),182+29*Math.sin(a),27,12,a,0,2*PI)
        p.stroke()
      }
    }
  })
  b.kit.material(key).alphaTest=.44
  return key
}

function rails(state:Layout,b:Batch,q:Axis,points:number[][]){
  for(let j=1;j<points.length;j++){
    const [a,x]=points[j-1],[z,u]=points[j]
    segment(state,b,at(q,a,x),at(q,z,u),q.h,len=>{
      const n=Math.max(1,Math.round(len/1.866)),span=len/n
      for(const y of [.116,2.54]){
        b.box('column',len/2,0,y,.133,.189,len,iron)
      }
      for(let i=0;i<=n;i++){
        b.box('column',i*span,0,1.132,.104,2.961,.105,iron)
        if(!i)continue
        // The punched screen uses real gaps between the bars. Retain
        // the ornamental band at eye level on both sides of each bay.
        for(let m=1;m<12;m++)b.box('column',(i-1+m/12)*span,0,1.262,.026,2.343,.023,iron)
        for(const side of [-1,1])b.face(grille(b),(i-.5)*span,side*.017,1.292,span,2.337,HALF*side)
      }
    })
  }
}

export function liftBridge(state:Layout,b:Batch,up:boolean){
  const gate=shaft(state,b,up),{x}=location(up)
  const k=up?1:-1,u=x-k*2.993,r=1.019,turn=-75.721,q=lincoln
  const front=lincolnFront
  const paths=[
    box(q,turn,gate,x-r,x+r),box(q,turn-r,turn+r,Math.min(x,u)-r,Math.max(x,u)+r),
    box(q,front,turn,u-r,u+r)
  ]
  for(const p of paths)state.rooms.push({...p,a:p.a-.381,z:p.z+.374})
  state.blocks.push(box(q,gate+.27,gate+depth,x-width/2,x+width/2))
  run(state,b,q,()=>{
    for(const [i,p] of paths.entries()){
      const a=p.a+(i===0?r:0),z=p.z-(i===2?r:0),w=p.r-p.l,m=(p.r+p.l)*.5
      b.box('base',(a+z)/2,m,-.154,w,.308,z-a,0x908e82)
      for(const side of [-1,1]){
        const edge=m+side*w/2
        b.box('column',(a+z)/2,edge,-.193,.113,.329,z-a,iron)
        b.sweep(exteriorSkin(b,'roof'),a,z,[[edge,2.69],[m,3.006]],cap,.58)
        b.box('column',(a+z)/2,edge,2.649,.122,.142,z-a,cap)
      }
      strip(b,a,z,m,2.563)
      for(let d=a+.11;d<z;d+=1.82)b.box('column',d,m,-.354,w+.2,.132,.138,iron)
    }
    for(const d of [turn-r,turn+r]){
      const mid=(x+u)/2
      // The unequal gables meet a continuous raised flashing above
      // the jog. Its bottom edge sits behind the screen header.
      b.box('column',d,mid,2.823,Math.abs(u-x)+r*2,.443,.127,cap)
    }
    b.box('column',gate,x,2.58,width,.188,.207,iron)
  })
  rails(state,b,q,[[gate,x+k*r],[turn-r,x+k*r],[turn-r,u+k*r],[front,u+k*r]])
  rails(state,b,q,[[gate,x-k*r],[turn+r,x-k*r],[turn+r,u-k*r],[front,u-k*r]])
  return [Math.min(u-r,u+r),Math.max(u-r,u+r)] as [number,number]
}
