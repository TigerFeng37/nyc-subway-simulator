// The ADA crossing and uptown escalator are in rooms behind the
// platform edge. Keep the narrow part of each platform free throughout.
import {type Batch,HALF,PI} from './geometry.ts'
import {convex} from './hub-corridor.ts'
import {type Axis,type Layout,type Room,position} from './hub-plan.ts'
import {at,blade,block,box,run,side,skin,wall} from './hub-room.ts'
import {booth} from './atlas-stack-gates.ts'
import {ticketMachine} from './verdi-gates.ts'
import {helpPoint} from './nyc-furniture.ts'
import {gateArrow,label,plate} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {balcony,eastBays,greenwich,lowerRoof,mainFloor,streetLevel,
  turn,upperRoof,westBays,westGate} from './oculus-plan.ts'
import {carHole,display,elevator,lamps,portal,shaft,shaftStep,steel,walls} from './oculus-interior.ts'

const lower=greenwich(mainFloor),platform=greenwich(),ground=greenwich(streetLevel)
const north=box(lower,21.038,49.641,-16.885,17.45)
const south=box(lower,-71.565,-51.237,-16.45,6.917)
const nGate=[26.297,37.942],sGate=[-61.671,-55.484]
const balconyGate=[-13.591,-4.475],lobbyGate=[-72.122,-65.689]
const mallWest=16.44
const nPavilion=box(platform,18.413,77.767,-19.533,-westGate)
const sPavilion=box(platform,-77.77,-51.872,-20.637,-westGate)
const moving=shaft(lower,42.877,9.969,{code:'EL712',levels:[mainFloor,balcony],
  labels:['Oculus concourse','Uptown 1'],glass:true})
const express=shaft(lower,42.877,-9.969,{code:'EL713',levels:[mainFloor,balcony],
  labels:['Oculus concourse','Downtown 1'],glass:true})
const vesey=shaft(platform,69.869,-16.295,{code:'EL736',levels:[balcony,streetLevel],
  labels:['WTC Cortlandt','Greenwich & Vesey St'],glass:true})

function joinDeck(state:Layout,b:Batch,q:Room,east:boolean,i:number,holes:Room[]=[],above:Room[]=[]){
  const track=state.lines.get('138')!
  const s=east?1:-1
  const atEdge=(d:number)=>position(track.axis,track.axis.d+track.ctx[0].north*d,
    track.axis.x+track.ctx[0].north*s*westGate)
  const inner=s>0?q.l:q.r
  const outer=s>0?q.r:q.l
  const [lo,hi]=(east?eastBays:westBays)[i]
  const p=(d:number)=>atEdge(d)
  const start=p(lo),end=p(hi)
  // The bend is strongest at Vesey St, at the north end of the IRT.
  // Overlap just the back ten centimetres of the actual deck outline.
  const n=Math.ceil((hi-lo)/3.045)
  const outline=Array.from({length:n+1},(_,j)=>{
    const d=lo+(hi-lo)*j/n,r=p(d)
    return [r.u-platform.c*s*.104,r.v+platform.s*s*.104] as [number,number]
  })
  const points=[...outline,at(platform,q.z,outer),at(platform,q.a,outer)]
  skin(state,b,points,balcony,holes,false,.849)
  skin(state,b,points,balcony+upperRoof,above,true,1.169)
  // Use the same curved boundary as the visible floor. A single rectangle
  // here would overlap the downtown track at the southern end.
  for(let j=0;j<n;j++){
    const back=(k:number)=>at(platform,q.a+(q.z-q.a)*k/n,outer)
    convex(state,[outline[j],outline[j+1],back(j+1),back(j)],balcony,
      [0,...(j?[3]:[]),...(j+1<n?[1]:[])])
  }
  wall(state,b,[start.u,start.v],at(platform,q.a,outer),balcony,upperRoof,0)
  wall(state,b,[end.u,end.v],at(platform,q.z,outer),balcony,upperRoof,0)
  run(state,b,platform,()=>{
    for(let d=q.a+1.147;d<q.z-1.287;d+=2.981){
      const x=inner+s*1.675
      b.box('column',d,x,upperRoof-.029,2.724,.056,.207,0x434341)
      b.box('lamp',d,x,upperRoof-.066,2.472,.029,.122,0xfff7ee)
    }
  })
}

function help(state:Layout,b:Batch,axis:Axis,d:number,x:number,s:number){
  run(state,b,axis,()=>helpPoint(b,d,x,0,s))
  block(state,box(axis,d-.137,d+.137,x-.179,x+.179))
}

function monitor(state:Layout,b:Batch,q:Room,d:number,x:number){
  const panel=plate(b,'cortlandt-info',281,462,(p,w,h)=>{
    p.fillStyle='#0e1622';p.fillRect(0,0,w,h)
    label(p,'World Trade Center',9,32,26,w-12)
    p.fillStyle='#cbe7f1';p.fillRect(9,61,w-18,h-87)
    for(let j=0;j<10;j++){
      const x=66+j*16
      p.strokeStyle='#7b9eac';p.lineWidth=8
      p.beginPath();p.moveTo(x-65,403);p.bezierCurveTo(x-26,302,x-12,226,x-52,96+j*6)
      p.stroke()
    }
    label(p,'Visit the Memorial',17,354,29,249,'#153e65')
  })
  run(state,b,q.axis,()=>{
    for(let i=-1;i<=1;i++){
      b.box('steel',d+i*.929,x,1.565,.127,1.556,.883,0x323233)
      b.face(panel,d+i*.929,x+.072,1.565,.841,1.507,HALF)
    }
  })
}

// The glazed entrance looks into the public concourse. This is the
// end of the modeled interior, outside of the fare-control line.
function lobby(state:Layout,b:Batch,q:Room,[a,z]:number[]){
  const {axis,r:x}=q
  const h=axis.h===mainFloor?lowerRoof:upperRoof
  const end=box(axis,a,z,x,x+5.215)
  walls(state,b,end,h)
  for(const k of [-2,1,2])side(state,b,end,k,h,[],0)
  state.rooms.push(box(axis,a,z,x-.927,x+1.698))
  block(state,box(axis,a,z,x+1.714,x+5.215))
  run(state,b,axis,()=>{
    const n=Math.ceil((z-a)/1.352),step=(z-a)/n
    for(let i=0;i<=n;i++){
      const d=a+step*i
      b.box('steel',d,x+1.736,h/2,.084,h,.059,steel)
      b.box('base',d,x+4.72,h/2,.536,h,.152,0xeaeae8)
      if(i<n){
        b.box('glass',d+step/2,x+1.738,h/2,.025,h,step-.036,0xb2c6cc)
        b.box('lamp',d+step/2,x+5.112,h/2,.046,h-.37,step-.19,0xfff6ec)
      }
    }
    for(const y of [.066,1.155,2.349])b.box('steel',(a+z)/2,x+1.702,y,.061,.078,z-a,steel)
    b.box('lamp',(a+z)/2,x+.512,h-.05,.147,.045,z-a-.192,0xfff7ee)
    b.face(wayfinding(b,'Oculus • PATH'),(a+z)/2,x+1.675,2.588,3.261,.428,-HALF)
  })
}

function crossing(state:Layout,b:Batch){
  const ride=(d:number,x:number,w:number,motor?:string)=>
    shaftStep(state,b,{axis:lower,d,x,width:w,to:balcony,dir:1,motor})
  const one=ride(24.286,-10.39,2.416)
  const two=ride(24.286,12.422,2.143)
  const belt=ride(24.286,10.32,1.726,'ES353')
  const cuts=[one.low,two.low,belt.low,carHole(moving.car,mainFloor),carHole(express.car,mainFloor)]
  walls(state,b,north,lowerRoof,[],cuts)
  for(const k of [-1,-2,2])side(state,b,north,k,lowerRoof,[],0)
  side(state,b,north,1,lowerRoof,[[nGate[0],nGate[1]]],0)
  joinDeck(state,b,nPavilion,false,1,[one.high,carHole(express.car,balcony)],[carHole(vesey.car,balcony)])
  const east=box(platform,...eastBays[2] as [number,number],westGate,17.447)
  joinDeck(state,b,east,true,2,[two.high,belt.high,carHole(moving.car,balcony)])
  side(state,b,east,1,upperRoof,[],0)
  side(state,b,nPavilion,-1,upperRoof,[],0)
  for(const e of [moving,express,vesey])elevator(state,b,e)
  const shaft=carHole(vesey.car,streetLevel)
  const kiosk=box(ground,64.63,75.749,-19.522,-12.044)
  walls(state,b,kiosk,3.957,[shaft])
  for(const k of [-2,1,2,-1])side(state,b,kiosk,k,3.957,[],0)
  run(state,b,ground,()=>lamps(b,kiosk,3.957))
  // The public entrance lies east of the pair of vertical cores.
  const access=turn(lower,32.116,15.128,HALF)
  portal(state,b,access,0,-5.819,5.826,9,'World Trade Center • PATH','Uptown & Downtown','1',1,true)
  const cross=turn(platform,58.4,-12.345,0)
  portal(state,b,cross,0,-7.188,5.281,7,'Greenwich St & Vesey St','Downtown to South Ferry','1',1,true)
  run(state,b,lower,()=>{
    const p=wayfinding(b,'Uptown & The Bronx','1'),z=wayfinding(b,'Downtown to South Ferry','1')
    blade(b,23.453,-10.391,lowerRoof,2.346,z,gateArrow(b,'Oculus • PATH',0,false))
    blade(b,23.453,11.32,lowerRoof,3.412,p,gateArrow(b,'Oculus • PATH',0,false))
    for(const d of [25.475,32.346,43.473]){
      for(const s of [-1,1]){
        const x=s*5.59
        b.pole('base',d,x,lowerRoof/2,.293,lowerRoof,0xe5e4df)
        block(state,box(lower,d-.262,d+.262,x-.269,x+.269))
      }
    }
    for(let d=north.a+1.048;d<north.z;d+=2.431){
      for(const x of [-14.683,-6.412,0,6.412,15.141])
        b.box('lamp',d,x,lowerRoof-.049,2.626,.059,.109,0xfff9ed)
    }
    booth({...state.lines.get('138')!.ctx[0],b},40.108,15.776,-1,0,'R107D')
    block(state,box(lower,39.134,41.082,14.997,16.547))
    display(state,b,37.578,6.721,true);display(state,b,37.578,-6.721,false)
    display(state,b,23.712,1.907,false)
  })
  run(state,b,platform,()=>{
    const dest=gateArrow(b,'World Trade Center • PATH',0,true)
    for(const x of [-10.394,12.428])blade(b,36.727,x,upperRoof,2.139,dest,wayfinding(b,'Exit • Elevator'))
    for(const x of [-9.946,9.946]){
      blade(b,46.413,x,upperRoof,2.269,wayfinding(b,'Oculus • PATH','','EL71'+(x<0?'3':'2')),
        wayfinding(b,'Exit World Trade Center'))
    }
    for(const x of [-18.168,-13.583,15.172])for(let d=20.821;d<(x<0?77:54);d+=2.48)
      b.box('lamp',d,x,upperRoof-.039,2.211,.058,.131,0xfff8e3)
    display(state,b,62.384,-12.778,false)
    display(state,b,52.313,12.461,true)
    ticketMachine(b,60.864,-18.902,1)
    block(state,box(platform,60.291,61.437,-19.53,-18.402))
    blade(b,64.33,-12.042,upperRoof,3.487,gateArrow(b,'Greenwich St & Vesey St',0,false),
      wayfinding(b,'Downtown to South Ferry','1'))
    // The stair continues beyond the public interior model.
    for(let i=0;i<12;i++){
      const d=74.135+i*.283
      b.box('cement',d,-11.462,i*.084,2.254,.168*(i+1),.285,0x969491)
      b.box('steel',d-.126,-11.462,.168*i+.079,2.233,.017,.046,steel)
    }
    block(state,box(platform,74,77.77,-12.642,-10.281))
  })
  help(state,b,lower,29.387,-16.603,-1);help(state,b,lower,38.778,17.163,1)
  help(state,b,platform,47.366,17.134,1);help(state,b,platform,55.631,-19.211,-1)
  monitor(state,b,north,34.558,-16.793)
}

function southern(state:Layout,b:Batch){
  const one=shaftStep(state,b,{axis:lower,d:-55.469,x:-10.236,width:2.442,to:balcony,dir:-1})
  walls(state,b,south,lowerRoof,[],[one.low])
  for(const k of [-1,-2,2])side(state,b,south,k,lowerRoof,[],0)
  side(state,b,south,1,lowerRoof,[[sGate[0],sGate[1]]],0)
  joinDeck(state,b,sPavilion,false,0,[one.high])
  side(state,b,sPavilion,-1,upperRoof,[],0)
  const up=box(platform,...eastBays[0] as [number,number],westGate,mallWest)
  const center=box(platform,...eastBays[1] as [number,number],westGate,mallWest)
  joinDeck(state,b,up,true,0);joinDeck(state,b,center,true,1)
  side(state,b,up,1,upperRoof,[[lobbyGate[0],lobbyGate[1]]],0)
  side(state,b,center,1,upperRoof,[[balconyGate[0],balconyGate[1]]],0)
  lobby(state,b,up,lobbyGate)
  lobby(state,b,center,balconyGate)
  // The southern cross-passage connects only to the downtown platform.
  portal(state,b,turn(lower,-58.578,4.094,HALF),0,-3.093,3.094,2,
    'World Trade Center • PATH','Downtown to South Ferry','1')
  portal(state,b,turn(platform,-68.903,13.443,HALF),0,-3.214,3.219,3,
    'World Trade Center • 3 WTC','Uptown & The Bronx','1')
  portal(state,b,turn(platform,-9.009,13.443,HALF),0,-4.534,4.582,3,
    'World Trade Center • PATH','Uptown & The Bronx','1',1,true)
  portal(state,b,turn(platform,-69.709,-13.933,PI),0,-6.853,6.704,5,
    'Cortlandt Way & Greenwich St','Downtown to South Ferry','1')
  run(state,b,platform,()=>{
    for(const q of [up,center])lamps(b,q,upperRoof)
    booth({...state.lines.get('138')!.ctx[0],b},-11.976,11.567,-1,0,'R107')
    block(state,box(platform,-12.95,-11.002,10.818,12.336))
    display(state,b,-74.735,-14.213,false)
    display(state,b,-63.883,10.528,true)
    ticketMachine(b,-76.691,-19.991,1)
    block(state,box(platform,-77.295,-76.122,-20.622,-19.405))
    for(let d=-76.37;d< -51.9;d+=2.947){
      for(const x of [-18.211,-14.279])b.box('lamp',d,x,upperRoof-.072,2.75,.093,.122,0xfffaec)
    }
    const exit=gateArrow(b,'Cortlandt Way & Greenwich St',0,false)
    blade(b,-72.416,-11.824,upperRoof,3.152,wayfinding(b,'Downtown','1'),exit)
    blade(b,-63.916,-10.223,upperRoof,2.195,gateArrow(b,'World Trade Center • PATH',0,true),exit)
  })
  run(state,b,lower,()=>{
    display(state,b,-58.568,-3.431,false)
    for(let d=-69.427;d< -51.5;d+=2.38)
      for(const x of [-14.728,-6.539,-2.237,2.276,5.769])
        b.box('lamp',d,x,lowerRoof-.051,2.061,.058,.126,0xfff7e1)
    blade(b,-54.815,-10.232,lowerRoof,2.199,gateArrow(b,'World Trade Center • PATH',0,false),
      wayfinding(b,'Downtown to South Ferry','1'))
  })
  help(state,b,lower,-62.996,6.555,1);help(state,b,platform,-60.926,16.077,1)
  help(state,b,platform,-4.067,15.954,1);help(state,b,platform,-55.279,-20.287,-1)
  monitor(state,b,south,-59.979,-16.351)
}
export function greenwichAccess(state:Layout,b:Batch){
  crossing(state,b)
  southern(state,b)
  lobby(state,b,north,nGate)
  lobby(state,b,south,sGate)
}
