import type {BayContext} from './nyc-bay.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
export {bmtFloor} from './bmt-floor.ts'

// Positive offsets run uptown (east at 59 St), west on the L and bridge.
// The estimates and entrance groupings are documented in BMT.md.
export function bmtAccess(ctx:BayContext){
  const {b,id,deck,f,y,north,labels,fare}=ctx
  const {left,right,inward,d,uptown}=deck
  const center=(left+right)/2
  const rear=inward>0?right:left
  const paint=ctx.plan.site.post
  const x=deck.island?center:rear-inward*(id==='R21'?1.07:1.27)
  const {stair,elevator,escalator,openings,upper}=accessBay(b,d,x,f,y,north,labels,paint)
  if(id==='R11'){
    // Under 60 St the BMT is sandwiched between the IRT levels. The
    // intermediate passage leading to the expresses is BELOW the island.
    const lower=wayfinding(b,'Lexington Av Express','45','',true)
    escalator(-82,-1,'ES215',6.82,-1.19,1.67,'629-6',false,'Downtown 6')
    stair(-82,-1,2.04,wayfinding(b,'Downtown','6'),6.82,.93,false,'629-6')
    stair(-68,-1,1.92,lower,4.34,-1.11,true,'629-4')
    stair(-66,-1,1.9,wayfinding(b,'Uptown & The Bronx','6'),6.82,1.1,false,'629-6')
    stair(-48,-1,2.11,lower,4.34,0,true,'629-4')
    stair(-31,1,2.11,lower,4.34,0,true,'629-4')
    // The separate, later Third Avenue entrance has a single stair with
    // an up and a down escalator, each with its own tread chain.
    const rise=5.83
    escalator(81,1,'ES248',rise,-1.66,1.57,undefined,false,'3 Av & 60 St')
    stair(81,1,1.61,wayfinding(b,'Exit 3 Av & 60 St'),rise)
    escalator(81,1,'ES249',rise,1.66,1.57,undefined,true)
  }else if(id==='R13'){
    stair(-83,-1,2.1,wayfinding(b,'Exit 5 Av & 59 St'))
    stair(83,1,2.1,wayfinding(b,'Exit 5 Av & 60 St'))
  }else if(id==='R14'){
    const main=wayfinding(b,'Exit 57 St & 7 Av')
    stair(79,1,2.24,main)
    stair(59,1,2.24,main)
    elevator(-66,-1,uptown?'EL283':'EL282')
    stair(-76,-1,2.22,wayfinding(b,'Exit 55 St & 7 Av'))
  }else if(id==='R15'){
    fare(49,'49 St & 7 Av',16,uptown?'EL268X':undefined)
    fare(-82,'47 St & 7 Av',14)
  }else if(id==='R16'){
    // Positions of the pairs and lift at the north tip follow OSM ways
    // 513706126–132. The stairs to 40 St face each other further south.
    elevator(99.8,1,uptown?'EL230':'EL229')
    stair(uptown?90:86,1,2.23,wayfinding(b,'Exit 42 St & Broadway','S123'),upper,0,false,'times-east')
    stair(uptown?60:63,-1,2.39,wayfinding(b,'Exit 42 St & Broadway','ACE7'),upper,0,false,'times-west')
    if(!uptown)stair(28,1,2.18,wayfinding(b,'41 St & 7 Av','ACE7'),upper,0,false,'times-west')
    const street=wayfinding(b,'Exit 40 St & Broadway')
    stair(-29,1,2.32,street)
    stair(-41,-1,2.32,street)
  }else if(id==='L02'){
    // The western passage to Seventh Avenue and the cross-platform stairs
    // to each face of Sixth Avenue are separate, as are the two new lifts.
    const west=wayfinding(b,'7 Avenue','123')
    stair(61,1,2.28,west,upper,0,false,'to-132')
    stair(47,1,2.32,west,upper,0,false,'to-132')
    elevator(30,-1,'EL609')
    stair(14,1,2.16,wayfinding(b,'Downtown & Brooklyn','FM'),upper,0,false,'to-D19')
    stair(-4,-1,2.16,wayfinding(b,'Uptown & Queens','FM'),upper,0,false,'to-D19')
    elevator(-21,1,'EL610')
    const east=wayfinding(b,'Exit 6 Av & 14 St')
    stair(-36,-1,2.22,east)
    stair(-51,-1,2.22,east)
  }else if(id==='R17'){
    // The Broadway platforms are above PATH and the IND. All of these
    // flights go UP to the two separate mezzanines.
    const main=wayfinding(b,'Exit 34 St & 6 Av','BDFM')
    stair(70,1,2.48,wayfinding(b,'Exit 35 St & 6 Av','BDFM'),upper,0,false,'to-D17')
    elevator(61,1,uptown?'EL212':'EL211')
    stair(30,1,2.48,main,upper,0,false,'to-D17')
    stair(17,1,2.48,main,upper,0,false,'to-D17')
    stair(-86,-1,2.54,wayfinding(b,'Exit 32 St & PATH','BDFM'),upper,0,false,'to-D17')
  }else if(id==='L05'){
    fare(61,'3 Av & 14 St',16)
  }else if(id==='Q01'){
    // The lower Manhattan Bridge platforms link the rest of the Canal
    // complex. There is no separate bank of street gates down here.
    stair(81,1,2.12,wayfinding(b,'Broadway','RW'),upper,0,false,'R23')
    stair(36,1,2.12,wayfinding(b,'Downtown','6'),upper,0,false,'639')
    stair(-3,-1,2.12,wayfinding(b,'Uptown & The Bronx','6'),upper,0,false,'639')
    stair(-38,-1,2.12,wayfinding(b,'Centre St','JZ'),upper,0,false,'to-M20')
  }else if(id==='R23'){
    fare(-33,'Canal St & Broadway',18)
    stair(-53,1,2.08,wayfinding(b,'To bridge trains','NQ6JZ','',true),3.76,0,true,'Q01')
  }else if(id==='R18'){
    fare(uptown?-24:-15,'28 St & Broadway',13)
  }else if(id==='R19'){
    fare(7,'23 St & Broadway',19)
    fare(-73,'22 St & Broadway',9)
  }else if(id==='R21'){
    fare(34,'8 St & Broadway',15)
    stair(-78,-1,1.82,wayfinding(b,'Exit Waverly Pl'))
  }else if(id==='R22')fare(-16,'Prince St & Broadway',10)
  ctx.openings.push(...openings)
}

export {bmtWall} from './bmt-wall.ts'
export {bmtColumn,bmtDetails} from './bmt-structure.ts'

export {bmtSoffit} from './bmt-midtown-ceiling.ts'
