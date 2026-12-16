// 86 St. Two different fare controls open directly off the 6 platforms.
// The paid walk ends at each fence. Street-side arms then fan out to
// the two mapped entrances at each corner of 86th and Lexington.
import {HALF,PI,type Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {porcelain} from './bmt-ceramic.ts'
import {rect} from './atlas-deep-layout.ts'
import {registerLevel} from './atlas-levels.ts'
import {booth} from './atlas-stack-gates.ts'
import {pickets,ticketMachine} from './verdi-gates.ts'
import {plate,exitBoard,transferFace} from './union-signs.ts'
import {accessibility,bullets,dot,label} from './nyc-sign-graphics.ts'
import {helpPoint} from './nyc-furniture.ts'
import {facing,fareBank,streetLift,streetStair} from './lexington-fares.ts'

const south=-7.019,north=10.37,gate=10.737,height=3.066
const tile=0xfffcf1,band=0x84958e,dark=0x293233,steel=0x80837c
const street='86 St & Lexington Av'

// Original two-track diagram in the customer information case. Use
// the entrance's direction to orient the strip towards the next stop.
function diagram(b:Batch,up:boolean,k:number){
  const key=plate(b,'lexington-86-guide-'+up,744,951,(p,w,h)=>{
    const ink='#171e24',green='#087649'
    p.fillStyle='#eeeae1';p.fillRect(0,0,w,h)
    p.fillStyle=ink;p.fillRect(0,0,w,156)
    label(p,'86 Street',29,49,71,366)
    label(p,up?'Uptown & The Bronx':'Downtown & Brooklyn',31,118,41,561)
    bullets(p,'456',591,62,39)
    label(p,'Upper level',182,207,39,265,ink)
    label(p,'Lower level',182,265,39,265,ink)
    bullets(p,'6',533,205,27);bullets(p,'45',564,263,27)
    const stops=up?['86 St','96 St','103 St','110 St','116 St','125 St']:
      ['86 St','77 St','68 St – Hunter College','59 St','51 St','Grand Central – 42 St']
    for(const x of [61,125]){
      const top=x===61?209:267
      p.fillStyle=green;p.fillRect(x-6,top,12,761-top)
      p.fillRect(x,top-6,151-x,12)
    }
    for(const [i,name] of stops.entries()){
      const y=336+85*i
      if(!i||i===5||!up&&i===3){
        p.fillStyle=ink;p.fillRect(61,y-15,64,30)
        dot(p,125,y,15,ink);dot(p,125,y,9,'#fff')
      }
      dot(p,61,y,15,ink);dot(p,61,y,9,'#fff')
      label(p,name,182,y,42,504,i?ink:'#ab392e')
    }
    p.fillStyle='#293967';p.fillRect(0,825,w,126)
    label(p,'Lexington Avenue',26,860,38,w-52)
    label(p,'Weekday daytime service',26,914,34,w-52,'#e4edff',undefined,400)
  })
  const u=k*8.713
  b.box('column',south+.101,u,1.42,1.296,1.689,.079,dark)
  b.box('steel',south+.149,u,1.42,1.261,1.65,.035,steel)
  b.face(key,south+.171,u,1.415,1.196,1.552,PI)
}

// Flat square lights in the storefront vestibules, strips along the
// opening at platform level. U increases outwards on either side.
function vestibule(b:Batch,k:number,a:number,z:number,l:number,r:number){
  const {l:lo,r:hi}=rect(a,z,k*l,k*r)
  b.sweep(porcelain(b),a,z,[[lo,0],[hi,0]],0xc1bdb0,3.6576)
  b.sweep('cement',a,z,[[lo,height],[hi,height]],0xd9d4c7)
  const count=Math.max(1,Math.round((hi-lo)/2.832))
  for(let j=0;j<count;j++){
    const x=lo+(hi-lo)*(j+.5)/count
    for(let v=a+1.382;v<z-.611;v+=2.561){
      b.box('steel',v,x,height-.026,.736,.061,.746,steel)
      b.box('lamp',v,x,height-.067,.663,.032,.663,0xfff6ea)
    }
    b.sweep('base',a,z,[[x-.145,.003],[x+.145,.003]],0x777e78)
  }
}

function side(b:Batch,a:number,z:number,x:number){
  b.sweep(porcelain(b),a,z,[[x,0,.841],[x,1.547],[x,height,.907]],tile,1.829)
  b.box('base',(a+z)/2,x,.108,.076,.216,z-a,0x6c6c63)
  b.box('paint',(a+z)/2,x,2.339,.031,.073,z-a,band)
}

function end(b:Batch,k:number,d:number,l:number,r:number){
  if(r-l<.01)return
  const x=k*(l+r)/2
  b.box(porcelain(b),d,x,height/2,r-l,height,.136,tile)
  b.box('paint',d,x,2.339,r-l,.073,.155,band)
  b.box('base',d,x,.108,r-l,.216,.169,0x70726e)
}

function pier(b:Batch,d:number,x:number){
  b.box(porcelain(b),d,x,height/2,.403,height,.417,0xf9f7eb)
  b.box('cement',d,x,.108,.456,.216,.466,0x76736d)
  b.box('steel',d,x,height-.099,.463,.198,.511,steel)
  for(const k of [-1,1])for(const s of [-1,1])
    b.box('steel',d+k*.202,x+s*.201,height/2,.047,height,.044,0xa7a8a2)
}

// A barrier for the uncommissioned lift works. The paired upper and
// lower footprints line up, but no passenger shortcut is registered.
function enclosure(b:Batch,x:number,k:number,top:number){
  const a=6.953,z=north,w=z-a
  const poster=plate(b,'lexington-86-project',498,658,(p,w,h)=>{
    p.fillStyle='#e2e9f5';p.fillRect(0,0,w,h)
    p.fillStyle='#144194';p.fillRect(0,0,w,198)
    label(p,'86 Street',29,56,75,421)
    label(p,'Accessibility upgrades',29,147,47,439)
    accessibility(p,w/2,345,109)
    p.fillStyle='#232d39';p.fillRect(0,491,w,h-491)
    label(p,'Station improvements',29,537,43,435)
    label(p,'Work in progress',29,611,38,432,'#ffca2f')
  })
  const u=x-k*.096
  b.box('column',(a+z)/2,x,top/2,.154,top,w,0x214871)
  for(let i=0;i<4;i++){
    const d=a+w*i/3
    b.box('column',d,u,top/2,.061,top,.048,0x3b6698)
    for(const y of [.306,1.227,2.239,2.846])b.box('steel',d,u-k*.039,y,.029,.032,.029,steel)
  }
  b.box('paint',(a+z)/2,u,.178,.067,.231,w,0xeabb43)
  b.face(poster,(a+z)/2,u-k*.049,1.623,.934,1.226,-k*HALF)
  b.box('lamp',(a+z)/2,u-k*.207,top-.141,.136,.064,w-.298,0xfff5dc)
}

function entranceSign(b:Batch,d:number,x:number,k:number,up:boolean){
  const text=up?'Uptown & The Bronx':'Downtown & Brooklyn'
  const key=plate(b,'lexington-86-'+up,1184,191,transferFace(text,'456'))
  b.box('rubber',d,x,2.534,2.931,.478,.143,dark)
  b.face(key,d+k*.081,x,2.534,2.874,.443,k<0?0:PI)
  const dest=(k>0?'N':'S')+(up?'E':'W')+' corner'
  const exit=plate(b,'lexington-86-'+dest,1184,191,exitBoard(street+', '+dest))
  b.face(exit,d-k*.081,x,2.534,2.874,.443,k>0?0:PI)
  for(const j of [-1,1])b.box('steel',d,x+j,2.895,.039,.401,.045,steel)
}

function northSide(ctx:BayContext,up:boolean,edge:number){
  const {b}=ctx
  const k=up?1:-1,far=up?22.16:22.67
  const inner=up?9.003:10.681,turn=up?13.203:16.999
  // NE stair in the residential building, NW stair under the store.
  // Both corners also have an arm opening onto 86 Street itself.
  vestibule(b,k,north,turn,inner,far)
  side(b,north,turn,k*inner)
  end(b,k,north,Math.min(edge,inner),Math.max(edge,inner))
  if(up){
    vestibule(b,k,turn,21.8,inner,12.416)
    side(b,turn,21.8,inner);side(b,turn,21.8,12.416)
    end(b,k,turn,12.416,far)
    end(b,k,21.8,inner,9.278)
    end(b,k,21.8,11.522,12.416)
    // EL273 is just inside the curb on East 86 Street.
    for(const x of [17.102,19.978])pier(b,11.633,x)
    streetLift(ctx,10.327,18.54,'EL273')
    side(b,north,10.619,far);side(b,12.861,turn,far)
  }else{
    // The two storefront entries share the same tiled landing and
    // make a right-angle turn behind the work enclosure.
    end(b,k,turn,inner,11.906)
    end(b,k,turn,14.154,far)
    side(b,north,14.588,-far);side(b,16.832,turn,-far)
    pier(b,12.135,-17.483)
  }
}

function publicLobby(ctx:BayContext,k:number,edge:number){
  const {b}=ctx
  const up=k>0,far=up?22.16:22.67
  northSide(ctx,up,edge)
  if(up){
    vestibule(b,1,south,2.511,far,24.667)
    end(b,1,2.511,far,24.667)
    side(b,south,2.511,24.667)
    side(b,2.511,north,far)
    end(b,1,south,12.985,22.108)
    end(b,1,south,24.352,24.667)
  }else{
    vestibule(b,-1,-14.762,south,15.211,18.07)
    side(b,-14.762,south,-15.211)
    end(b,-1,-14.762,15.211,18.07)
    side(b,-14.762,-14.402,-18.07)
    side(b,-12.158,south,-18.07)
    end(b,-1,south,13.842,15.211)
    end(b,-1,south,18.07,far)
    side(b,south,north,-far)
  }
  end(b,k,south,edge,up?10.741:11.598)
  for(const v of [-3.586,3.503]){
    pier(b,v,16.03*k)
    b.box('column',v,(far+gate)*.5*k,height-.114,far-gate,.237,.27,0xb9b5a7)
  }
  for(const i of [-1,1])ticketMachine(b,-6.704,k*((up?17.773:19.572)+i*.425),-1)
  entranceSign(b,6.498,k*14.981,1,up)
  entranceSign(b,-4.322,k*13.557,-1,up)
}

export function yorkvilleFares(ctx:BayContext){
  const {b,deck,north:n,f,y}=ctx
  const s=deck.inward,k=s*n,up=deck.uptown
  const wall=s>0?deck.right:deck.left
  const center=(ctx.plan.rails[0]+ctx.plan.rails.at(-1)!)/2
  const edge=Math.abs(wall-center),width=north-south
  const at=(v:number)=>deck.d+n*v,offset=(u:number)=>center+s*u
  const room=(a:number,z:number,l:number,r:number)=>rect(at(a),at(z),offset(l),offset(r))
  if(deck.level){
    ctx.fare((6.953+north)/2,street,north-6.953,undefined,true)
    facing(b,deck.d,center,f,n,false,()=>enclosure(b,k*edge,k,y-f))
    ctx.blocks.push(room(6.953,north,edge-.177,edge))
    return
  }
  const far=up?22.16:22.67
  ctx.fare((south+north)/2,street,width,up?'EL273':undefined,true)
  facing(b,deck.d,center,f,n,false,()=>{
    vestibule(b,k,south,north,edge,far)
    publicLobby(ctx,k,edge)
    // A lower ceiling, edged in stainless steel, begins above the
    // platform-side threshold and frames the fare control as one bay.
    b.box('column',(south+north)/2,k*edge,(height+y-f)/2,.183,y-f-height+.146,width,0x615f58)
    b.box('steel',(south+north)/2,k*edge,height-.087,.246,.111,width,steel)
    for(let v=south+.608;v<north;v+=1.22)
      b.box('lamp',v,k*(edge+.237),height-.126,.124,.075,1.142,0xfffee8)
    enclosure(b,k*edge,k,height)
    end(b,k,6.953,edge,gate+.527)
    diagram(b,up,k)
    helpPoint(b,up?4.417:-5.716,k*(gate-.202),0,k)
    if(!up)booth(ctx,5.146,-gate,1,0,'Station Agent')
  })
  facing(b,deck.d,offset(gate),f,s,true,()=>{
    const l=up?-6.953:south,r=up?-south:4.225
    fareBank(b,height,l,r,up?4:6,up?.388:-1.561,street,
      up?'Uptown & The Bronx':'Downtown & Brooklyn',false,up)
    if(!up)pickets(b,0,6.031,6.953,0,height-.254)
    const u=up?-4.863:3.064
    b.box('rubber',0,u,2.494,1.804,.47,.154,dark)
    b.face(deck.panels.clock,-.092,u,2.493,1.723,.408,0)
  })
  // The southwest and southeast sidewalk stairs are independent,
  // as are the two easements under the store on the west side.
  for(const [v,u,dir,cross,indoor,corner] of up?[
    [south,11.863,-1,false,false,'SE'],[south,23.23,-1,false,false,'SE'],
    [21.8,10.4,1,false,true,'NE'],[11.74,22.16,1,true,false,'NE']
  ] as const:[
    [south,12.72,-1,false,false,'SW'],[-13.28,18.07,1,true,false,'SW'],
    [16.999,13.03,1,false,true,'NW'],[15.71,22.67,1,true,true,'NW']
  ] as const){
    facing(b,at(v),offset(u),f,cross?s:dir*n,cross,()=>{
      streetStair(b,2.235,street+', '+corner+' corner','86 St '+corner,indoor)
    })
  }
  const blocks=[room(south,6.953,gate-.683,gate),room(6.953,north,edge-.138,gate),
    room(south,south+.179,edge,gate)]
  if(!up)blocks.push(room(4.159,6.132,gate-.819,gate))
  registerLevel(ctx,0,[room(south,6.953,edge-.813,gate)],blocks)
}
