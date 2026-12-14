// Gates open from street level, the western passage crosses the full
// Jamaica station, then kinks toward the L's southbound side platform.
// The two Manhattan stairs land on opposite edges of the red overpass.
import {canarsieLevel} from '../nyc-broadway-junction.ts'
import {type Batch} from './geometry.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {gateArrow,plate,transferFace} from './union-signs.ts'
import {connector} from './union-gallery-signs.ts'
import {at,blade,box,corners,line as onLine,room,run,skin,strip,type XY} from './hub-room.ts'
import {convex,corridor} from './hub-corridor.ts'
import {mapped,position,roomFrame} from './hub-plan.ts'
import {spans} from './outdoor-members.ts'
import {cap,galleryWall,joists,partition,railWell} from './broadway-junction-shell.ts'
import {upperMouth} from './broadway-junction-lobby.ts'
import {member} from './outdoor-frame.ts'
import {barnEast,barnWest,barnWidth,bridge,bridgeCenter,canarsie,canopyGreen,flightRun,
  jamaica,portal,red,tower,white,type Plan} from './broadway-junction-plan.ts'

const y=3.317,door=3.571,porch=24.061,lip=11.074
const exit='Van Sinderen Av & Fulton St'
const way=(b:Batch,name:string,routes:string,side=0,down=false)=>
  plate(b,'bjt-'+[name,routes,side,down].join('-'),1420,218,transferFace(name,routes,side,down))
const west=bridgeCenter-3.102,east=bridgeCenter+3.102
const wallAt=lip+flightRun(tower),stairsWidth=2.669
const jambA=bridgeCenter-stairsWidth/2,jambB=bridgeCenter+stairsWidth/2

export function jamaicaHall(state:Plan,b:Batch){
  const q=jamaica(),j=state.lines.get('J27')!,a=barnWest,z=barnEast
  const hall=box(q,a,z,-barnWidth,barnWidth)
  const openings=j.flights.map(f=>({...f.o,axis:{...j.axis,h:canarsieLevel}}))
  const holes=openings.map(o=>mapped(o.axis,o,q))
  room(state,b,hall,y,openings,[],.912)
  skin(state,b,corners(hall),canarsieLevel-.476,openings,true,.674)
  cap(state,b,q,a,-barnWidth,barnWidth,y,white)
  for(const s of [-1,1])cap(state,b,q,z,s*door,s*barnWidth,y,red)
  run(state,b,q,()=>{
    galleryWall(b,a,z,-barnWidth,-1,y,red)
    galleryWall(b,a,upperMouth[0].u,barnWidth,1,y,white)
    galleryWall(b,upperMouth[1].u,z,barnWidth,1,y,white)
    joists(b,a,z,2*barnWidth,y,0x504941,true)
    const pitch=(z-a)/19
    for(let i=0;i<19;i++){
      const d=a+(i+.5)*pitch
      spans(d-.18,d+.18,-barnWidth-.119,barnWidth+.119,holes,(a,z,l,r)=>{
        b.box('column',(a+z)/2,(l+r)/2,-.583,r-l,.255,(z-a)*.54,canopyGreen)
        b.box('steel',(a+z)/2,(l+r)/2,-.704,r-l,.044,z-a,canopyGreen)
      })
    }
    b.box('column',(a+z)*.5,0,y+.114,barnWidth*2+.318,.228,z-a+.328,0x958a80)
    for(const s of [-1,1])for(let d=a+1.306;d<z;d+=3.048){
      b.box('steel',d,s*3.704,y+.237,7.352,.083,.037,0x71665b)
    }
    const toL=way(b,'Canarsie Line','L')
    const out=gateArrow(b,exit,0,false,'AC')
    const toJ=way(b,'Jamaica Line','JZ')
    for(const d of [41.538,63.517])blade(b,d,0,y,3.054,out,toJ)
    blade(b,72.322,0,y,3.342,gateArrow(b,exit,1,false,'AC'),toJ)
    blade(b,84.311,0,y,3.491,toL,gateArrow(b,exit,-1,false,'ACJZ'))
  })
  for(const [i,o] of openings.entries()){
    const {a,z,l,r,axis}=o
    const s=o.ascent!,head=s>0?z:a,d=head+s*.441
    railWell(state,b,o,s,canopyGreen)
    run(state,b,axis,()=>{
      const front=way(b,j.flights[i].ctx.deck.uptown?'Jamaica':'Manhattan','JZ',0,true)
      const back=gateArrow(b,exit,0,false,'ACL')
      blade(b,d,(l+r)/2,y,2.355,s>0?back:front,s>0?front:back)
      for(const x of [l,r]){
        b.box('steel',(a+z)/2,x,-.403,.208,.68,z-a,canopyGreen)
        for(let t=a+.193;t<z;t+=1.22)b.box('column',t,x,-.843,.082,1.64,.089,canopyGreen)
      }
    })
  }
}

// The grand stairs have different orientations on opposite sides of the
// bridge. A horizontal soffit across the island would block both flights.
function stairShed(b:Batch,start:number,end:number,x:number,w:number,side:number,top:number){
  const length=end-start,mid=start+side*length/2
  const point=(d:number,s:number,h:number)=>b.coord(start+side*d,x+s*w,h+tower*d/length)
  member(b,'column',point(0,0,top),point(length,0,top),w*2+.31,.153,0x82715e)
  for(const s of [-1,1]){
    member(b,'column',point(0,s,.707),point(length,s,.707),.183,1.675,red)
    member(b,'column',point(0,s,top-.303),point(length,s,top-.303),.179,.831,red)
    member(b,'glass',point(0,s,2.064),point(length,s,2.064),.052,1.033,0xaabdc1)
    member(b,'column',point(0,s,1.542),point(length,s,1.542),.253,.104,white)
    member(b,'column',point(0,s,2.438),point(length,s,2.438),.257,.104,white)
    member(b,'lamp',point(.319,s*.689,top-.133),point(length-.219,s*.689,top-.133),.136,.038,0xfeffe6)
    for(let i=0;i<=9;i++){
      const u=i*length/9
      b.box('column',start+side*u,x+s*w,top/2+tower*i/9,.163,top+.108,.108,white)
    }
  }
  b.box('column',start,x,top-.082,w*2+.212,.189,.174,white)
  b.box('column',mid,x,top+tower/2-.091,w*2+.155,.181,.143,white)
}

function overpass(state:Plan,b:Batch){
  const l=state.lines.get('L22')!,q=canarsie(bridge)
  const hall=box(q,west,east,-1.643,lip)
  room(state,b,hall,y)
  for(const d of [west,east])state.rooms.push(box(q,d-.624,d+.624,-1.17,1.17))
  state.rooms.push(box(q,jambA,jambB,lip-.798,lip+.541))
  skin(state,b,corners(hall),bridge-.384,[],true,.79)
  run(state,b,q,()=>{
    galleryWall(b,west,east,-1.643,-1,y)
    galleryWall(b,west,jambA,lip,1,y,red)
    galleryWall(b,jambB,east,lip,1,y,red)
    b.box('column',bridgeCenter,4.787,y+.121,13.246,.243,6.692,0x746963)
    for(const x of [1.583,5.221,8.413])strip(b,west,east,x,y-.112)
    for(const d of [west,east]){
      b.box('column',d,4.787,-.276,13.36,.513,.274,canopyGreen)
      b.box('column',d,4.787,y-.133,13.36,.284,.196,white)
    }
  })
  for(const d of [west,east]){
    partition(state,b,at(q,d,1.272),at(q,d,lip),y,red,bridge)
    partition(state,b,at(q,d,-1.643),at(q,d,-1.272),y,red,bridge)
  }
  const ref=l.ctx.find(p=>p.deck.island)!
  run(state,b,canarsie(),()=>{
    for(const k of [-1,1]){
      const upper=k>0?east:west
      const start=upper+k*flightRun(tower)
      stairShed(b,start,start+flightRun(tower),0,1.272,-k,y)
    }
  })
  // A broad third stair runs across the tracks from the concourse.
  const p=position(canarsie(),bridgeCenter,wallAt)
  const axis=roomFrame(p.u,p.v,canarsieLevel,1.338438)
  run(state,b,axis,()=>{
    const ctx={...ref,b,f:0,y}
    const n=flightRun(tower)
    const bank=accessBay(b,n/2,0,0,y,1,ctx.labels,canopyGreen,false,false,false,true)
    bank.stair(0,1,stairsWidth,'',tower,0,false,undefined,'openBelow')
    l.flights.push({ctx,o:bank.openings[0],from:canarsieLevel,to:bridge,axis})
    state.blocks.push(box(axis,.239,n-.241,-stairsWidth/2,stairsWidth/2))
    stairShed(b,0,n,0,stairsWidth/2,1,y)
    blade(b,-.316,0,y,2.747,way(b,'Manhattan','L'),gateArrow(b,exit,0,false,'ACJZ'))
  })
  run(state,b,{...axis,h:bridge},()=>{
    blade(b,flightRun(tower)+3.685,0,y,2.965,
      way(b,'Manhattan','L',-1,true),gateArrow(b,exit,0,false,'ACJZL'))
  })
}

export function canarsieBridge(state:Plan,b:Batch){
  const j=jamaica(),l=canarsie()
  const a=portal[0],z=portal[1],mouth=16.398
  const pts:XY[]=[at(j,barnEast,-door),at(j,barnEast,door),at(l,a,porch),at(l,a,mouth)]
  corridor(state,b,pts,canarsieLevel,y)
  for(const [i,k] of [[1,2],[3,0]])partition(state,b,pts[i],pts[k],y,red)
  skin(state,b,pts,canarsieLevel-.312,[],true,.69)
  onLine(state,b,at(j,barnEast,0),at(l,a,(mouth+porch)/2),canarsieLevel,length=>{
    strip(b,0,length,-1.871,y-.133);strip(b,0,length,1.873,y-.133)
    blade(b,length*.359,0,y,3.949,wayfinding(b,'Manhattan & Canarsie','L'),gateArrow(b,exit,0,false,'ACJZ'))
  })
  const lipRoom=box(l,a,z,lip,porch)
  const roof=box(l,jambA,jambB,lip+.045,wallAt)
  const outline=corners(lipRoom)
  skin(state,b,outline,canarsieLevel)
  skin(state,b,outline,canarsieLevel+y,[roof],true)
  skin(state,b,outline,canarsieLevel-.342,[],true,.696)
  convex(state,outline,canarsieLevel,[0,3])
  partition(state,b,at(l,a,lip),at(l,a,mouth),y)
  partition(state,b,at(l,a,porch),at(l,z,porch),y)
  partition(state,b,at(l,z,porch),at(l,z,lip),y)
  run(state,b,l,()=>{
    for(const x of [13.473,18.621,22.254]){
      strip(b,a,jambA,x,y-.073)
      strip(b,jambB,z,x,y-.073)
    }
    const left=way(b,'Canarsie','L',-1)
    const right=connector(b,'to-J27',1,false)
    blade(b,a+2.136,(mouth+porch)/2,y,3.322,left,gateArrow(b,exit,0,false,'ACJZ'))
    blade(b,-13.217,13.66,y,2.895,right,gateArrow(b,exit,0,false,'ACJZ'))
  })
  overpass(state,b)
}
