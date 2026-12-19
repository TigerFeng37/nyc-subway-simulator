// Static yard trackage and interlocking. Horizontal survey coordinates
// are in the estate frame. Meet the moving service on its real railhead,
// including the different lift and spacing of the 2 and 5 approaches.
import {weatheredRail} from './rail-oxide.ts'
import {MeshStandardMaterial,RepeatWrapping} from 'three'
import {smoothstep} from '../lines.ts'
import {trackOffsets} from '../union.ts'
import {yardLimits} from '../nyc-bronx-180.ts'
import {dyre,level,referenceX,southFly,wm,y2} from '../nyc-dyre.ts'
import type {Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {type Layout,local,position} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {estate,irt} from './bronx-180-plan.ts'

export const rail=4.24,westRail=4.139
const green=0x436251,sleeper=0x605447
export type Knot=[d:number,x:number,h?:number]
export type Curve=(d:number)=>[x:number,h:number]
const shift=local(estate,position(irt.grid,0,0)).d

export function through(points:Knot[]):Curve{
  return d=>{
    let i=1
    while(i<points.length-1&&points[i][0]<d)i++
    const p=points[i-1],q=points[i],u=points[Math.max(0,i-2)],v=points[Math.min(i+1,points.length-1)]
    const length=q[0]-p[0],t=Math.max(0,Math.min(1,(d-p[0])/length))
    const a=(q[1]-u[1])/(q[0]-u[0]),z=(v[1]-p[1])/(v[0]-p[0])
    return [p[1]+(q[1]-p[1])*(3-2*t)*t*t+length*t*(1-t)*(a*(1-t)-z*t),
      (p[2]??rail)*(1-t)+(q[2]??rail)*t]
  }
}

function sleeperMap(b:Batch){
  const key='east180-yard-ties'
  b.ownSign(key)
  if(!b.kit.has(key)){
    const map=canvasMap(256,256,p=>{
      p.fillStyle='#645c50';p.fillRect(0,0,256,256)
      for(let j=0;j<8;j++){
        p.fillStyle=j%3?'#4e3e33':'#50402e';p.fillRect(3,j*32,249,11)
        p.fillStyle='#7c6249';p.fillRect(5,j*32,245,3)
        for(const x of [44,185]){p.fillStyle='#332c23';p.fillRect(x,j*32,22,12)}
      }
    })
    map.wrapS=map.wrapT=RepeatWrapping
    b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),roughness:.87}))
  }
  return key
}

// Render nearby individual ties in relief. The more distant fan uses
// the same pitch and gauge with a single repeat across the sleeper bed.
export function road(b:Batch,a:number,z:number,curve:Curve,mode:'lead'|'yard'|'far'|'relic'='yard',running=false){
  const count=Math.ceil((z-a)/(mode==='far'?4.1:mode==='lead'?1.42:2.451))
  const point=(d:number,x:number,y:number)=>{
    const [u,h]=curve(d)
    return b.coord(d,u+x,h+y)
  }
  const rust=running?undefined:weatheredRail(b.kit)
  for(const k of [-1,1]){
    const x=k*.7515
    b.ribbon(rust??'grime',running?0x875333:0xc2a995,count,(t,j)=>
      [point(a+(z-a)*t,x+.066*j*k,-.019-.134*j),.15*j,a+(z-a)*t])
    b.ribbon(rust??'steel',mode==='relic'?0xdab9a0:running?0xb0a492:0xffffff,count,(t,j)=>
      [point(a+(z-a)*t,x+(j-.5)*.069,0),.069*j,a+(z-a)*t])
    if(mode!=='lead'&&mode!=='relic'){
      b.ribbon('column',green,count,(t,j)=>[point(a+(z-a)*t,x,-.356-.524*j),t*count,j])
    }
  }
  if(mode==='far'){
    b.ribbon(sleeperMap(b),0xffffff,count,(t,j)=>[point(a+(z-a)*t,(j-.5)*2.589,-.146),j,(z-a)*t/5])
    return
  }
  if(mode!=='lead')b.ribbon('stone',0x746d62,count,(t,j)=>[point(a+(z-a)*t,(j-.5)*3.61,-.269),j,t*count])
  for(let d=a+.315;d<z;d+=.625){
    const [x,h]=curve(d)
    const angle=Math.atan(curve(d-.5)[0]-curve(d+.5)[0])
    b.box('sleeper',d,x,h-.239,2.653,.162,.202,sleeper,angle)
  }
}

// A turnout meets the active tangent at both ends. Duplicating a fixed
// map line here leaves a lateral step on one of the return runs.
const projections=new WeakMap<Layout,Curve[]>()
export function active(state:Layout,b:Batch,index:number):Curve{
  let projected=projections.get(state)
  if(!projected){projected=[];projections.set(state,projected)}
  if(projected[index])return projected[index]
  const {batch:{course:c},st}=state.main
  const f=b.frame(0),k=-c.dir,q=dyre(c)
  const cache=new Map<number,[number,number]>()
  return projected[index]=d=>{
    const known=cache.get(d)
    if(known)return known
    let s=d-shift,x=0,h=0
    for(let i=0;i<3;i++){
      const t=st.d+k*s,axes=trackOffsets(c,t,c.nearestScenery(t),t)
      // The western headshunts follow W2 even on a 5 trip, where
      // the driver's track is already climbing over the main line.
      const point=q&&s>southFly?
        c.place(t,referenceX(q,s,index===0?0:index===1?wm(s):y2(s)),level(q,s,false)):
        c.place(t,axes[k>0?axes.length-1-index:index])
      const dx=point.x-f.x,dz=point.z-f.z
      x=dz*f.dx-dx*f.dz;h=point.y-f.y
      s+=d-dx*f.dx-dz*f.dz
    }
    const result:[number,number]=[x,h]
    cache.set(d,result)
    return result
  }
}

export function switchRoute(b:Batch,a:number,z:number,from:Curve,to:Curve,running=false){
  const path:Curve=d=>{
    const t=Math.max(0,Math.min(1,(d-a)/(z-a)))
    const w=t*t*(3-2*t)
    const [x,h]=from(d),[u,v]=to(d)
    return [x+(u-x)*w,h+(v-h)*w]
  }
  road(b,a,z,path,'lead',running)
  const check=running?'steel':weatheredRail(b.kit)
  for(const k of [-1,1]){
    const main=k<0?from:to,end=k<0?a:z
    const d=end-k*2.61,[x,h]=main(d)
    const side=Math.sign(path(d)[0]-x)
    b.box('steel',d,x,h-.121,2.711,.088,.154,0x696a63)
    b.box('column',d,x-side*1.384,h+.036,.394,.188,.693,0x333c39)
    b.box('paint',d,x-side*1.384,h+.15,.354,.058,.335,0xc6a149)
    const m=end-k*(z-a)*.281
    for(const c of [main,path]){
      const p=(v:number)=>{
        const [u,y]=c(m+v),off=Math.max(0,Math.abs(v)-1.67)*.18
        return b.coord(m+v,u+(c===path?-side:side)*(.582-off),y-.037)
      }
      for(const [u,v] of [[-2.13,-1.67],[-1.67,1.67],[1.67,2.13]])
        b.rod(check,p(u),p(v),.035,running?0x87928d:0xcab9a5,.065)
    }
  }
  return path
}

// Above the north end of the platforms the two courses climb at
// different rates. Keep the slab, steel and ties on that same profile.
// Six-metre grade samples are shared across the whole fan.
export function yardHeight(main:Curve,base:number){
  const heights:Knot[]=[]
  for(let d=90;d<=540;d+=6){
    const weight=smoothstep(90,153,d)
    heights.push([d,0,base+(main(d)[1]-base)*weight])
  }
  const height=through(heights)
  return (d:number)=>height(d)[1]
}

function oldTracks(b:Batch,up:Curve){
  const height=yardHeight(up,rail)
  const left:Knot[]=[[-119.65,27.981],[-89.59,27.24],[-33.06,27.23],[48.06,27.82],[60.19,27.93],[207.86,28.23],[233.88,25.68]]
  const right:Knot[]=[[-87.02,49.52],[-46.12,50.75],[47.72,51.26],[96,50.4],[124,49.2],[146.12,47.1],
    [175.69,43.83],[191.76,41.83],[227.85,32.7],[258.68,24.53]]
  for(const path of [left,right]){
    const curve=through(path)
    road(b,path[0][0],path.at(-1)![0],d=>[curve(d)[0],height(d)],path===left?'yard':'far')
  }
  // Inactive inner pair. Only the short rusting rails at the south end
  // remain. The two empty alignments stay visible between the old islands.
  for(const x of [36.33,40.49])
    road(b,-137.65,-91.312,through([[-137.65,x+2.655],[-111.23,x+.71],[-91.312,x]]),'relic')
  road(b,-137.412,-87.02,through([[-137.412,51.07],[-107.5,50.051],[-87.02,49.52]]),'relic')
  road(b,-137.269,-119.65,through([[-137.269,30.55],[-119.65,27.981]]),'relic')
  for(const [d,x] of [[-119.65,27.981],[-87.02,49.52]]){
    b.box('column',d,x,rail+.422,1.894,.189,.194,0x923d2c)
    for(const k of [-1,1])b.rod('column',b.coord(d,x+k*.746,rail+.394),b.coord(d+1.04,x+k*.746,rail),.097,0x704839,.137)
  }
  const end=129.41,start=60.19
  const join=through([[start,27.93],[71.93,27.14],[80.47,25.11],[94.06,18.73],[101.87,13.65],
    [109.01,10.44],[115.22,8.99],[end,...up(end)]])
  road(b,start,109.01,join)
  switchRoute(b,109.01,end,join,up)
}

// The inspection shop faces the six northern leads. The open-air
// storage berths end just north of the covered staff footbridge.
export const shopDoors=[-40.27,-44.14,-49.76,-53.92,-59.16,-64.33]
export const berths:Knot[][]=[
  [[-40.66,-12.806],[126.51,-13.73]],
  [[-40.98,-17.15],[158.74,-16.78],[169.81,-18.52],[186.64,-22.29],[197.93,-24.17],[210.11,-23.51]],
  [[-40.76,-20.66],[158.71,-20.44],[186.64,-22.29]],
  [[-40.49,-24.36],[158.82,-24.31],[179.4,-24.3],[197.93,-24.17]],
  [[-40.24,-27.94],[158.79,-27.88],[173.9,-28.2],[194.45,-27.73]],
  [[-40.09,-31.71],[158.99,-31.78],[171.62,-32.13],[181.12,-31.31]],
  [[-40.08,-35.48],[158.92,-34.91],[165.11,-34.88],[177.1,-32.26],[181.12,-31.31],[194.45,-27.73],[210.11,-23.51]]
]
const bays:Knot[][]=[
  [[159.51,-40.27],[254.33,-37.21]],
  [[159.52,-44.14],[216.64,-43.48],[227.89,-41.87]],
  [[159.55,-49.76],[196.31,-49.04],[208.91,-46.73]],
  [[159.58,-53.92],[177.77,-53.87],[185.32,-53.43],[208.91,-46.73],[227.89,-41.87],[239,-39],[254.33,-37.21],[269.8,-34.91]],
  [[159.59,-59.16],[186.07,-58.41]],
  [[159.61,-64.33],[168.1,-63.12],[186.07,-58.41],[219.41,-48.13],[269.8,-34.91],
    [280.91,-31.22],[287.39,-29.5],[292.77,-29.15],[314.12,-31.48],[321.05,-34.03]]
]

function shops(b:Batch,down:Curve){
  const height=yardHeight(down,westRail)
  const yard=(points:Knot[],far=false)=>{
    const path=through(points),curve:Curve=d=>[path(d)[0],height(d)]
    road(b,points[0][0],points.at(-1)![0],curve,far?'far':'yard')
    return curve
  }
  const open=berths.map((p,i)=>yard(p,i>1))
  for(const [[d,x]] of berths){
    b.box('column',d,x,westRail+.478,2.162,.224,.331,0xde702a)
    for(const k of [-1,1])
      b.rod('column',b.coord(d,x+k*.75,westRail+.427),b.coord(d+.92,x+k*.75,westRail),.09,green,.127)
  }
  const turnout=switchRoute(b,126.51,176.91,open[0],down)
  switchRoute(b,126.51,169.81,open[0],open[1])
  for(const points of bays)yard(points,true)
  const throat=yard([[210.11,-23.51],[219.29,-21.3],[252.63,-13.64]])
  // Both facing and trailing switches connect to the Manhattan road.
  // The route-dependent track centres differ by up to two car widths.
  const side:Curve=d=>{
    const [x,h]=down(d)
    return [Math.min(x-3.875,-10.347),h]
  }
  switchRoute(b,151.41,192.01,turnout,side)
  road(b,192.01,231.5,side)
  switchRoute(b,216.38,231.5,down,side)
  const spur=switchRoute(b,231.5,252.63,side,throat)
  switchRoute(b,252.63,284.8,spur,down)
  yard([[219.29,-21.3],[229.5,-20.9],[259.2,-21.5],[277.2,-22.82],[289.19,-24.99],[314.12,-31.48]],true)
  // The second shop lead curves back around the west side of the
  // running tracks into Bronx Park. The outside track is a headshunt.
  const tail=yard([[252.63,-13.64],[270.55,-17.13],[310.23,-26.26],[322.33,-29.77],
    [336.7,-34.61],[353.86,-39.44],[367.7,-44.1]],true)
  yard([[277.2,-22.82],[300.1,-25],[310.23,-26.26]],true)
  const head=yard([[321.05,-34.03],[352.57,-42.49],[367.31,-47.61]],true)
  switchRoute(b,321.05,353.86,head,tail)
  switchRoute(b,322.33,352.57,tail,head)
  for(const [start,curve,offset] of [[367.31,head,8.84],[367.7,tail,4.53]] as const){
    const beyond:Curve=d=>{
      const t=smoothstep(start,start+88,d),[x,h]=down(d)
      const u=curve(start)[0]-(d-start)*.387
      return [Math.min((1-t)*u+t*(x-offset),x-offset),h]
    }
    road(b,start,535,beyond,'far')
  }
}

export function sidings(state:Layout,b:Batch){
  run(state,b,estate,()=>{
    const down=active(state,b,0),middle=active(state,b,1),up=active(state,b,2)
    const lo=shift+yardLimits[0],hi=shift+yardLimits[1]
    const a=Math.max(124.06,lo),z=Math.min(189.92,hi)
    switchRoute(b,a,z,middle,up)
    switchRoute(b,a+8.6,z-3.19,up,middle)
    switchRoute(b,Math.max(99.93,lo),Math.min(151.78,hi),middle,down)
    switchRoute(b,190,233,middle,down)
    switchRoute(b,190.76,257.08,down,up,true)
    oldTracks(b,up)
    shops(b,down)
  })
}
