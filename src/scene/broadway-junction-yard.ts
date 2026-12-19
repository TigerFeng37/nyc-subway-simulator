// East New York Yard seen from the upper Canarsie island. Grade samples
// are NAVD88 metres on the 2013–14 survey. The six stabling tracks on
// the roof of the depot are distinctly higher than the main storage fan.
import {weatheredRail} from './rail-oxide.ts'
import * as T from 'three'
import data from '../data/nyc-broadway-junction.json' with {type:'json'}
import {junctionStreet as datum} from '../nyc-broadway-junction.ts'
import {forkRail} from '../nyc-canarsie-fork.ts'
import {clamp,mix,smoothstep} from '../lines.ts'
import {trackOffsets} from '../union.ts'
import type {Frame} from '../course.ts'
import {getTrainSpec} from '../train/fleet.ts'
import {random,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {run} from './hub-room.ts'
import {avenue} from './hub-plan.ts'
import {Alignment,unpack} from './outdoor-coney-data.ts'
import {coneySurface} from './outdoor-coney-yard.ts'
import {stabledSets} from './outdoor-coney-stock.ts'
import type {Plan} from './broadway-junction-plan.ts'

const iron=0x3f554f,floor=0x685a4e
const stock=['R160A','I','R179'].map(getTrainSpec)
const fan=(u:number,v:number)=>28.837+.0086*v+.00156*(320-u)
const deck=(u:number)=>36.593-1.57*smoothstep(-16,87,u)-1.735*smoothstep(74,161,u)-.00878*Math.max(0,u-161)

function level(id:number,k:number,u:number,v:number){
  if(k===0||k===7)return fan(u,v)
  if(k===1)return deck(u)
  if(k===8)return mix(deck(165),fan(u,v),clamp((u-165)/141,0,1))
  // The branches over the three Jamaica roads climb much faster
  // than the approach to the eight inspection bays on Jamaica Av.
  if(k===5)return 35.299+3.647*smoothstep(177,235,u)
  if(k===3)return 38.946-3.51*smoothstep(12,127,-v)
  if(k===6)return 35.2+.976*smoothstep(150,197,u)
  if(k===4)return 36.176+1.18*smoothstep(2,54,-v)-1.91*smoothstep(55,124,-v)
  if(id===180053086)return 35.246-6.81*smoothstep(164,316,u)
  if(id===108848238)return 30.528-2.08*smoothstep(194,306,u)
  return 28.439+.364*smoothstep(-77,-20,v)
}

const joins:Record<number,[boolean,boolean,boolean]>={
  // [start of polyline, Canarsie, north/east side]
  108848243:[false,false,true],108848269:[false,false,true],
  813230946:[true,false,false],108848231:[true,true,true],
  108848261:[false,true,false],180053086:[false,false,false]
}
// In the route data the Jamaica roads start spreading apart farther
// north than the OSM centrelines. Follow the outside running face
// through each switch, then return to the survey off the viaduct.
function projected(state:Plan,canarsie:boolean,east:boolean){
  const {st,batch:{course:c}}=state.lines.get(canarsie?'L22':'J27')!
  const origin=c.frame(st.d),s=(east?1:-1)*c.dir*(canarsie?-1:1)
  function at(d:number){
    if(canarsie)return forkRail(c,d,east)
    const offsets=trackOffsets(c,d,st)
    return c.place(d,s>0?offsets[0]:offsets.at(-1)!)
  }
  return (x:number,z:number)=>{
    let d=st.d+(x-origin.x)*origin.dx+(z-origin.z)*origin.dz
    for(let i=0;i<6;i++){
      const p=at(d),v=(x-p.x)*p.dx+(z-p.z)*p.dz
      if(Math.abs(v)<.003)break
      d+=v
    }
    const p=at(d)
    return {p,d,w:s*((x-p.x)*(-p.dz)+(z-p.z)*p.dx),s}
  }
}
function turnout(state:Plan,source:Alignment,id:number){
  const [first,canarsie,east]=joins[id]
  const fit=projected(state,canarsie,east)
  const crossover=id===108848231||id===108848269
  const far=crossover?projected(state,false,true):null
  const count=Math.ceil(source.length/1.952)
  const points:[number,number][]=[],heights:number[]=[]
  for(let i=0;i<=count;i++){
    const d=source.length*i/count,q=source.point(d),run=first?d:source.length-d
    if(!canarsie||run<41.12){
      const {p,w,s}=fit(q.x,q.z)
      const order=id===813230946?2:1
      const split=canarsie?3.66:4.291*order
      const along=smoothstep(0,canarsie?31.9:37.8,run)
      const target=split*along
      const extent=id===180053086?1-smoothstep(221,262,run):canarsie?1-smoothstep(27,41,run):1
      const shift=(Math.max(target,w*along)-w)*s*extent
      q.x-=shift*p.dz;q.z+=shift*p.dx
      const attach=1-smoothstep(2.97,4.09,Math.max(target,w))
      q.y=mix(q.y,p.y,attach*extent)
    }
    // Hold the upper turn above the third rail until it has crossed
    // all three Jamaica tracks. Both halves meet on the same pier.
    if(far&&Math.abs(first?source.length-d:d)<47){
      const {p,w,s}=far(q.x,q.z)
      const t=first?source.length-d:d
      if(first){
        const shift=(4.291-w)*s*(1-smoothstep(0,20,t))
        q.x-=shift*p.dz;q.z+=shift*p.dx
      }
      q.y=mix(q.y,p.y+5.793,1-smoothstep(first?31:0,47,t))
    }
    points.push([q.x,q.z]);heights.push(q.y)
  }
  const line:Alignment=new Alignment(points,(_x,_z,d)=>{
    let a=0,z=count
    while(z-a>1){
      const mid=(a+z)>>1
      if(line.dist[mid]>d)z=mid
      else a=mid
    }
    return mix(heights[a],heights[z],(d-line.dist[a])/(line.dist[z]-line.dist[a]))
  })
  return line
}
export function yardProfile(state:Plan){
  const yard=state.frame(avenue(0),0)
  const x0=yard.x,z0=yard.z,h0=yard.y
  return data.rails.map(([id,k,...path])=>{
    const points=unpack(path).map(([x,y]):[number,number]=>[x0+x,z0-y])
    const join=joins[id]
    let shift=0,modified=false
    if(join){
      const [first,canarsie,east]=join
      const [x,z]=points[first?0:points.length-1]
      const at=projected(state,canarsie,east)(x,z).p
      // Keep the mapped intermediate nodes. Ease the turnout onto the
      // actual running face at either end, including a local grade fit.
      for(const p of points){
        const t=1-smoothstep(0,61,Math.hypot(x-p[0],z-p[1]))
        p[0]+=(at.x-x)*t;p[1]+=(at.z-z)*t
      }
      shift=at.y-h0-level(id,k,at.x-x0,z0-at.z)+datum
      modified=true
    }
    const line=new Alignment(points,(x,z,d,len)=>h0-datum+level(id,k,x-x0,z0-z)+
      (modified?shift*(1-smoothstep(0,62,join[0]?d:len-d)):0))
    return {id,k,line:modified?turnout(state,line,id):line}
  })
}

// Avoid dropping intermediate piers through the Jamaica or Canarsie
// running tracks. Closely spaced portal frames support the long spans.
function pierClear(state:Plan){
  const frames:Frame[]=[]
  for(const key of ['J27','L22'] as const){
    const {st,batch:{course:c}}=state.lines.get(key)!
    for(let d=st.d-285;d<=st.d+311;d+=1.542){
      if(key==='L22'&&(d-st.d)*c.dir>=0)frames.push(forkRail(c,d,true),forkRail(c,d,false))
      else for(const x of trackOffsets(c,d,st))frames.push(c.place(d,x))
    }
  }
  return (p:Frame)=>!frames.some(f=>f.y<p.y-.57&&Math.abs(f.x-p.x)<2.88&&Math.hypot(f.x-p.x,f.z-p.z)<2.81)
}

export function tieSheet(b:Batch){
  const name='east-new-york-yard-ties'
  if(!b.kit.has(name)){
    const map=b.kit.keep(canvasMap(128,128,p=>{
      const r=random(6309)
      for(let j=0;j<4;j++){
        const y=j*32+10
        p.fillStyle=j%2?'#533f35':'#624d40'
        p.fillRect(0,y,128,11)
        p.fillStyle='#3f312b';p.fillRect(0,y+8,128,3)
        for(let k=0;k<65;k++){
          p.fillStyle=r()>.5?'#c698622f':'#0e0e0921'
          p.fillRect(128*r(),y+8*r(),16*r(),1)
        }
      }
    }))
    map.wrapS=map.wrapT=T.RepeatWrapping
    b.kit.set(name,new T.MeshStandardMaterial({map,alphaTest:.345,roughness:.93,side:T.DoubleSide}))
  }
  b.ownSign(name)
  return name
}

function shops(state:Plan,b:Batch){
  run(state,b,avenue(0),()=>{
    // Rectangular eight-track shed, roof monitors and the shop wing.
    const angle=-.024
    b.box('cement',-16,467.7,4.824,82.37,12.036,189.126,0x926550,angle)
    b.box('cement',-16,467.7,10.996,83,.425,190.026,0x655d53,angle)
    for(let j=0;j<8;j++)b.box('column',-11.22,401.66+j*3.987,9.407,2.184,1.223,166,0x726e62,angle)
    for(const s of [-1,1]){
      const x=s>0?426.847:393.661,d=s>0?-97.67:69.81
      b.box('cement',-14.17,x,3.695,.567,10.338,168.223,0x804635,angle)
      b.box('column',-14.17,x,8.961,.887,.366,168.353,0x786257,angle)
      b.box('cement',d,410.37-d*.024,8.091,33.421,1.71,.435,0x8f503d,angle)
      for(let j=0;j<=8;j++){
        const v=410.37-d*.024+(j-4)*4.116
        b.box('cement',d,v,4.379,.723,8.518,.712,0x8b523d,angle)
        if(j<8)b.box('rubber',d+s*.351,v+2.047,4.717,3.536,4.93,.227,0x2c302e,angle)
      }
      for(let j=0;j<23;j++){
        const v=-93.1+j*7.32,u=x-.024*(v+14.17)
        b.box('cement',v,u,4.074,1.059,9.918,.891,0x77452e,angle)
        for(const h of [4.604,6.771])
          b.box('column',v+3.407,u+s*.312,h,.129,1.314,5.731,0x455254,angle)
      }
    }
    // Six parallel stabling tracks sit over a separate narrow building.
    const pitch=Math.atan2(176,-136)
    const x=253.289,d=56.78
    b.box('cement',d,x,2.082,22.697,5.111,222.44,0x975942,-pitch)
    for(const s of [-1,1]){
      for(let j=0;j<36;j++){
        const u=(j-17.5)*6.087,a=x+Math.sin(pitch)*u+s*Math.cos(pitch)*11.369
        const v=d+Math.cos(pitch)*u-s*Math.sin(pitch)*11.369
        b.box('cement',v,a,2.04,.619,5.139,.694,0x80513d,-pitch)
        b.box('column',v,a,3.051,.314,1.495,5.372,0x384344,-pitch)
      }
    }
    // Rows of freestanding yard floodlights and isolated end walkways.
    for(const [u,v] of [[204,141],[219,137],[264,144],[301,149],[352,148],[379,133],[365,11],[383,-2]]){
      const h=fan(u,v)-datum-.347
      b.box('column',v,u,h+5.438,.128,10.881,.128,0x6d6960)
      b.box('steel',v,u,h+10.816,2.283,.126,.35,0x727473)
      for(const s of [-1,1])b.box('lamp',v,u+s*.787,h+10.692,.619,.091,.483,0xffedc4)
    }
  })
}

export function eastNewYorkYard(state:Plan,b:Batch){
  const {x,y,z}=state.frame(avenue(0),0)
  const apron=[[179,134],[189,127],[337,7],[364,-7],[376,-31],[395,-34],
    [416,69],[411,117],[379,144],[342,151],[230,145]]
  const surface=(a:number,c:number)=>fan(a-x,z-c)+y-datum-.349
  coneySurface(b,apron.map(([u,v])=>[x+u,z-v]),surface,'bed',0x685847,2.55)
  for(let i=0;i<apron.length;i++){
    const [u,v]=apron[i],[a,c]=apron[(i+1)%apron.length]
    const top=surface(x+(u+a)/2,z-(v+c)/2)
    b.block('cement',x+(u+a)/2,(top+y-2.2)/2,z-(c+v)/2,.366,top-y+2.161,Math.hypot(u-a,c-v),0x857663,-Math.atan2(a-u,c-v))
  }
  const ties=tieSheet(b),roads=yardProfile(state),clear=pierClear(state)
  for(const {k,line} of roads){
    const l=line.length
    if(k===7)continue // behind the masonry shop doors
    b.onRail(d=>line.frame(d),()=>{
      const over=k>0
      b.sweep(over?'column':'bed',0,l,[[-1.871,-.371],[1.871,-.371]],over?0x534d46:floor,2.665,3.32)
      b.sweep(ties,0,l,[[-1.342,-.157],[1.342,-.157]],0xffffff,2.684,3.18)
      for(const s of [-1,1]){
        const x=.7515*s
        b.sweep(weatheredRail(b.kit),0,l,[[x-.068,-.143],[x-.034,0],[x+.034,0],[x+.068,-.143]],
          0xffffff,1,2.874)
        if(over)b.sweep('column',0,l,[[x-.138,-.354],[x-.138,-.934],[x+.138,-.934],[x+.138,-.354]],iron,1,3.774)
      }
      if(over&&k!==1){
        if(k===3||k===5){
          const a=k===3?38:0,z=k===5?l-41:l
          b.sweep('sleeper',a,z,[[1.442,-.154],[2.184,-.154],[2.184,-.265],[1.442,-.265]],0x796451,1,1.929)
          for(const h of [.44,.929])
            b.sweep('column',a,z,[[2.122,h],[2.174,h],[2.174,h+.056],[2.122,h+.056]],iron,1,1.929)
          for(let d=a;d<z;d+=1.829)b.box('column',d,2.138,.347,.067,1.357,.069,iron)
        }
        for(let u=5.573;u<l;u+=13.716){
          b.box('column',u,0,-.801,3.851,.225,.193,iron)
          const p=line.frame(u),h=p.y-y
          if(h<2.3||!clear(p))continue
          b.box('column',u,0,-h*.5,.489,h-.47,.464,iron)
          if(k>=3&&k<=6){
            b.box('column',u,0,-1.082,4.353,.438,.533,iron)
            for(const s of [-1,1])
              b.rod('column',b.coord(u,0,-2.965),b.coord(u,s*1.811,-1.176),.143,iron)
          }
        }
      }
    })
  }
  for(const [i,d,stop] of data.nodes){
    const {line,k}=roads[i]
    if(k===7)continue
    const p=line.frame(d)
    if(stop)b.block('column',p.x,p.y+.371,p.z,2.129,.351,.248,0xa45330,p.yaw)
    else b.block('steel',p.x+p.dz*1.348,p.y+.174,p.z-p.dx*1.348,.318,.281,.665,0x948675,p.yaw)
  }
  const sets=data.berths.flatMap(([i,a,len])=>{
    if(i%4===2&&roads[i].k!==1)return []
    const spec=stock[i%3],count=len>spec.length*8+5?8:4
    const start=a+2+(len-count*spec.length-4)*((i*37)%13)/13
    return [{line:roads[i].line,spec,start,count,type:3}]
  })
  stabledSets(b,sets)
  shops(state,b)
}
