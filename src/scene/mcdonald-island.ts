// Centre posts, pierced steel windscreens and folded seats at the two
// Culver express stops. Original silhouettes and cut patterns drawn here.
import {platformHelpPoint} from './nyc-help-points.ts'
import {DoubleSide,ExtrudeGeometry,Matrix4,MeshStandardMaterial,Path,Shape} from 'three'
import {type Batch,HALF,PI} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {canvasMap} from './materials.ts'
import {registerSeats} from './commuter-platform.ts'
import {litterBin,woodBench} from './nyc-furniture.ts'
import {windowLight} from './outdoor-surfaces.ts'
import {green,iron} from './mcdonald-plan.ts'

const plateCache=new Map<number,ExtrudeGeometry>()
function figure(i:number){
  const cached=plateCache.get(i)
  if(cached)return cached
  const path=new Shape()
  // An upright sheet between end panels. Each silhouette has its own
  // head profile, height and arm position, cut free above the seat fold.
  const h=1.482+i*.138,reach=i%2?.41:.13
  path.moveTo(-.517,.042)
  path.lineTo(-.517,.458);path.lineTo(-.221,.458)
  path.quadraticCurveTo(-.104,.665,-.106,.812)
  path.lineTo(-.213,h-.428);path.lineTo(-.368,h-.206)
  path.quadraticCurveTo(-.516,h+reach-.24,-.429,h+reach-.213)
  path.lineTo(-.341,h-.128);path.lineTo(-.194,h-.263)
  path.lineTo(-.137,h-.147);path.lineTo(-.022,h-.129)
  path.bezierCurveTo(-.173,h-.048,-.098,h+.147,.035,h+.141)
  path.quadraticCurveTo(.174,h+.129,.163,h+.014)
  path.lineTo(.188,h-.041);path.lineTo(.141,h-.041)
  path.lineTo(.14,h-.116);path.lineTo(.082,h-.121)
  path.lineTo(.091,h-.167);path.lineTo(.244,h-.193)
  path.lineTo(.38,h-.415);path.lineTo(.482,h-.573)
  path.quadraticCurveTo(.494,h-.673,.393,h-.609)
  path.lineTo(.205,h-.363);path.lineTo(.133,.852)
  path.lineTo(.25,.458);path.lineTo(.517,.458)
  path.lineTo(.517,.042);path.closePath()
  for(const [x,y,r] of [[-.268,.26,.122],[.271,.258,.137],[0,.561,.058],
    [.055,h+.015,.027],[.051,h-.328,.046]]){
    const hole=new Path()
    hole.absarc(x,y,r,0,PI*2,false)
    path.holes.push(hole)
  }
  const mesh=new ExtrudeGeometry(path,{depth:.021,curveSegments:6,bevelEnabled:false})
  plateCache.set(i,mesh)
  return mesh
}

function seat(ctx:BayContext,d:number,x:number,i:number){
  const {b,f,y}=ctx,steel=0xc5c3b9
  for(const k of [-1,1]){
    const u=d+k*1.263
    const p=(i+(k<0?1:0))%4
    const m=new Matrix4().makeRotationY(b.frame(u).yaw+(k<0?0:PI))
    b.add(figure(p),'steel',m.setPosition(b.coord(u,x,f)),steel)
    const shoulder=f+1.61+.138*p
    b.pole('steel',u,x,(shoulder+y)/2,.016,y-shoulder,steel)
    b.box('steel',u,x,f+.054,1.058,.047,.064,steel)
    for(const s of [-1,1])b.pole('steel',u,x+s*.462,f+.039,.038,.069,iron)
    const edge=x-k*.293
    b.box('steel',d,edge,f+.445,.508,.037,2.544,steel)
    b.box('steel',d,x-k*.541,f+.423,.038,.069,2.544,steel)
    b.box('steel',d,edge,f+.577,.654,.038,.039,steel)
    b.box('steel',d,x-k*.498,f+.514,.027,.138,.037,steel)
    registerSeats(b,d,edge,k)
  }
  b.box('steel',d,x,f+.583,.073,.308,2.506,0x9da6a2)
  for(let j=-8;j<=8;j++){
    const height=.157+.09*Math.cos(j*.67+i)
    b.box('steel',d+j*.142,x,f+.737+height/2,.054,height,.142,steel)
  }
  ctx.blocks.push({a:d-1.32,z:d+1.32,l:x-.586,r:x+.586})
}

// A scrolling ribbon with forked leaves forms a continuous metal plate.
// Each bay is reversible so the missing areas show the other platform.
function screen(b:Batch,i:number){
  const key='mcdonald-pierced-'+i
  b.ownSign(key)
  if(!b.kit.has(key)){
    const map=b.kit.keep(canvasMap(224,352,c=>{
      c.clearRect(0,0,224,352)
      c.fillStyle=c.strokeStyle='#326154'
      c.lineJoin=c.lineCap='round'
      c.lineWidth=16
      for(let j=0;j<3;j++){
        c.beginPath()
        for(let y=-15;y<372;y+=3){
          const t=y*.051+i*.34+j*2.185
          const x=34+j*78+21*Math.cos(t)
          c.lineTo(x,y)
        }
        c.stroke()
        for(let n=0;n<9;n++){
          const y=16+41*n,x=34+j*78+21*Math.cos(y*.051+i*.34+j*2.185)
          for(const k of [-1,1]){
            c.beginPath()
            c.ellipse(x+k*21,y-6,31,10,k*(i%2?.46:-.46),0,PI*2)
            c.fill()
          }
        }
      }
    }))
    b.kit.set(key,new MeshStandardMaterial({map,roughness:.429,metalness:.298,side:DoubleSide,alphaTest:.46}))
  }
  return key
}

function frame(ctx:BayContext,d:number,x:number,i:number){
  const {b,f,deck}=ctx
  for(const j of [-1,0,1]){
    const u=d+j*.893
    if(ctx.id==='F39'){
      const key=windowLight(b,'F39',3*i+1-j*ctx.north)
      b.face(key,u,x,f+1.049,.864,1.351,HALF)
    }else b.face(screen(b,(i+j+5)%5),u,x,f+1.049,.864,1.351,HALF)
  }
  for(let j=-1.5;j<2;j++){
    const u=d+j*.893
    const h=Math.abs(j)>1?2.295:1.735
    b.box('column',u,x,f+h/2,.104,h,.055,green)
    b.box('column',u,x,f+.018,.188,.04,.17,iron)
  }
  for(const h of [.385,1.728,2.257])b.box('column',d,x,f+h,.093,.066,2.701,green)
  b.box('rubber',d,x,f+1.99,.078,.462,2.617,iron)
  for(const k of [-1,1])b.face(deck.panels.name,d,x+k*.043,f+1.991,2.58,.422,k*HALF)
  ctx.blocks.push({a:d-1.367,z:d+1.367,l:x-.088,r:x+.088})
}

// Positions are between the centre bents, offset on the two islands
// only by the facing of the screens. Keep the local boarding lane free.
export function islandPieces(ctx:BayContext){
  const {deck,north,b,id,f}=ctx
  const x=(deck.left+deck.right)/2
  const d=(bay:number)=>deck.d+north*bay*4.572
  if(id==='F39'){
    // A sequence from tree silhouettes to the trusses of the Cyclone,
    // each windscreen a triptych between the station-name posts.
    for(const [i,p] of [15.5,6.5,-6.5,-15.5].entries())frame(ctx,d(p),x,i)
    for(const k of [-1,1]){
      platformHelpPoint(ctx,d(10.5*k))
      for(const p of [4.5,12.5]){
        const v=d(p*k)
        woodBench(b,v,x,f,k*north)
        registerSeats(b,v,x,k*north)
        ctx.blocks.push({a:v-1.291,z:v+1.291,l:x-.377,r:x+.377})
      }
      const v=d(8.5*k)
      litterBin(b,v,x,f);ctx.blocks.push({a:v-.302,z:v+.302,l:x-.302,r:x+.302})
    }
    return
  }
  const first=id==='F30'
  const clear=(u:number)=>!ctx.openings.some(q=>u+3.202>q.a&&u-3.202<q.z&&x>=q.l&&x<=q.r)
  const panels=first?[-14.5,-8.5,-1.5,8.5]:[-10.5,-1.5,8.5]
  const seed=(deck.uptown?1:0)+(first?0:2)
  for(const [j,pos] of panels.entries())if(clear(d(pos)))frame(ctx,d(pos),x,j+seed)
  for(const [i,pos] of [-4.5,4.5].entries())seat(ctx,d(pos),x,i+seed)
  for(const pos of first?[-11.5,1.5,15.5]:[-13.5,1.5,15.5]){
    const u=d(pos)
    if(clear(u))platformHelpPoint(ctx,u)
  }
  for(const pos of [-6.5,6.5]){
    const u=d(pos)
    litterBin(b,u,x,f);ctx.blocks.push({a:u-.302,z:u+.302,l:x-.302,r:x+.302})
  }
}
