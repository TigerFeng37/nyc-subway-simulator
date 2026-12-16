import {MeshStandardMaterial} from 'three'
import {HALF,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {label,plate} from './union-signs.ts'
import {stationing} from './union-fillers.ts'
import type {BayContext} from './nyc-bay.ts'
import {doorCentres,getTrainSpec} from '../train/fleet.ts'

const yellow=0xffda32
const stock=['Mb','Y','N'].map(code=>({...getTrainSpec(code),count:10}))
const roosevelt=['M','F'].map(getTrainSpec)
const puritan=['F','R160B'].map(getTrainSpec)
function mesh(b:Batch,key:string,dark:boolean){
  if(!b.kit.has(key)){
    const map=b.kit.keep(canvasMap(640,320,(p,w,h)=>{
      const step=16
      p.strokeStyle=dark?'#34363b':'#ffda36';p.lineWidth=2.76
      p.beginPath()
      for(let i=-h;i<=w+h;i+=step){
        p.moveTo(i,0);p.lineTo(i+h,h)
        p.moveTo(i,h);p.lineTo(i+h,0)
      }
      p.stroke()
    }))
    b.kit.set(key,new MeshStandardMaterial({map,roughness:.54,metalness:.12,alphaTest:.37}))
  }
  // The yellow pilot railings at 191 St and 5 Av carry a small notice
  // directly below the top rail. Its two instructions share one panel.
  return plate(b,'nyc-railing-notice',768,310,(p,w,h)=>{
    p.fillStyle='#171719';p.fillRect(0,0,w,h)
    p.fillStyle='#797567'
    for(const x of [12,w-12])for(const y of [13,h-13])p.fillRect(x-3,y-3,6,6)
    p.save();p.translate(w/2,0);p.scale(.63,1)
    const line=(value:string,y:number)=>label(p,value,0,y,66,1156,'#ffe05a','center')
    line('DO NOT LEAN ON, SIT ON, OR',44)
    line('PLACE OBJECTS ON THIS RAILING',108)
    line('DO NOT STAND ON THE',201)
    line('OPPOSITE SIDE OF THIS RAILING',265)
    p.restore()
  })
}

// A straight length of fence between adjacent boarding zones. Compute
// limits in physical metres on that particular track, then map both ends
// back to the scene. The two door patterns do not share all their jambs.
export function intervals(ctx:BayContext,s=ctx.deck.inward){
  const {deck,plan,b}=ctx
  const shared=ctx.deck.island
  const paired=ctx.id==='621'||ctx.id==='L20'
  const travel=paired?(deck.uptown?-1:1)*b.course.dir:shared?-s:deck.opposite?-1:1
  const edge=s>0?deck.left:deck.right
  const rail=plan.rails.reduce((u,v)=>Math.abs(u-edge)<Math.abs(v-edge)?u:v)
  const formations=ctx.id==='F07'?puritan:['B06','G09','G11'].includes(ctx.id)?roosevelt:ctx.id.startsWith('L')||ctx.id==='M22'||ctx.id==='701'?[b.course.line.train]:stock
  const at=stationing(b.course,deck.d,rail)
  const doors=formations.flatMap(fleet=>{
    const {count,length,doorWidth}=fleet
    return Array.from({length:count},(_,i)=>{
      const center=length*((count-1)*.5-i)
      return doorCentres(fleet,i,paired?s*travel:shared?-1:1,travel*b.course.dir).map(offset=>{
        const d=travel*(center-offset)
        return [d-doorWidth*.5-.459,d+doorWidth*.5+.459]
      })
    }).flat()
  }).sort(([a],[b])=>a-b)
  let end=-Infinity
  const spans:{a:number;z:number}[]=[]
  for(const [a,z] of doors){
    if(isFinite(end)&&a-end>1.33){
      const u=(a+end)/2,half=Math.min(1.416,(a-end)/2)
      const first=at(u-half),last=at(u+half)
      if(first>deck.a+1&&last<deck.z-1)spans.push({a:first,z:last})
    }
    end=Math.max(end,z)
  }
  return spans
}

export function edgeBarriers(ctx:BayContext){
  // NY State's July 2025 installation list. One platform at 6 Av
  // fronts both tracks, so reverse train and panel orientation together.
  if(['L01','L02','L08','228','229','230','231','237','241','621','701'].includes(ctx.id)){
    barrierRow(ctx,1);barrierRow(ctx,-1)
  }else if(['110','233','236','238','B06','F07','G09','G11','L06','L10','L20','M22','632','633','634','636','637','638'].includes(ctx.id)){
    barrierRow(ctx,ctx.deck.inward)
  }
}

function barrierRow(ctx:BayContext,s:number){
  const {deck,b,f,blocks}=ctx
  const tube=ctx.id==='228'||ctx.id==='229'||ctx.id==='230'
  const x=(s>0?deck.left:deck.right)+s*(ctx.id==='230'?.689:.709)
  // Stainless mesh appeared in August 2025 at Roosevelt Island. Reserve
  // doors for both the eight-car weekday M and the longer overnight F.
  const dark=ctx.id==='231'
  const silver=tube||['B06','236','237','238','241'].includes(ctx.id),ink=silver?0xb2b1a9:dark?0x34363b:yellow
  const material=silver?'steel':'paint'
  const grid=silver?steelMesh(b):dark?'nyc-clark-steel':'nyc-expanded-steel'
  const warning=silver?'':mesh(b,grid,dark)
  for(const {a,z} of intervals(ctx,s)){
    // Lower Manhattan has woven steel panels in the wider bays. The
    // platform edge opposite the stair and escalator walls stays open.
    if(tube&&ctx.openings.some(q=>z>q.a-.49&&a<q.z+.49))continue
    const d=(a+z)/2
    const length=b.coord(a,x,f).distanceTo(b.coord(z,x,f))
    const w=length/2
    const crown=tube?1.016:1.122
    for(const t of [a,d,z]){
      b.box(material,t,x,f+(crown+.034)/2,.055,crown-.013,.059,ink)
      b.box(material,t,x,f+.032,.144,.058,.149,ink)
      for(const k of [-1,1])b.box('steel',t+.042*k,x+.047*s,f+.066,.02,.016,.019,0x929288)
      if(tube)b.box('steel',t,x,f+crown+.036,.052,.153,.083,ink)
    }
    if(tube)b.pipe('chrome',a-.023,z+.023,x,f+1.139,.035,0xcdc9bb)
    for(const v of [.128,crown])b.box(material,d,x,f+v,.058,.054,length+.056,ink)
    for(const k of [-1,1]){
      const mid=d+k*(z-a)*.25
      b.face(grid,mid,x,f+(crown+.142)/2,w-.04,crown-.17,s*HALF)
      // Right-hand half as seen from the platform, with a blank back
      // toward the train. Keep short spans clear of the frame uprights.
      if(silver||k!==s)continue
      const width=Math.min(.7112,w-.109),height=width*310/768,y=f+1.089-height/2
      b.box('base',mid,x+s*.008,y,.009,height,width,0x202021)
      b.face(warning,mid,x+s*.014,y,width,height,s*HALF)
    }
    b.face('shadow',d,x,f+.018,.528,length+.129,0,0xffffff,-HALF)
    blocks.push({a:a-.051,z:z+.051,l:x-.045,r:x+.045})
  }
}

export function steelMesh(b:Batch,riser=false){
  const grid=riser?'irt-grate-riser':'atlas-roosevelt-mesh'
  b.ownSign(grid)
  if(!b.kit.has(grid)){
    const map=b.kit.keep(canvasMap(riser?1024:448,riser?80:448,(p,w,h)=>{
      p.fillStyle=riser?'#484a4a':'#b7b8b2'
      for(let i=0;i<w;i+=16){
        p.fillRect(i,0,3.2,h);p.fillRect(0,i,w,3.2)
      }
    }))
    b.kit.set(grid,new MeshStandardMaterial({map,roughness:.45,metalness:.48,alphaTest:.25}))
  }
  return grid
}
