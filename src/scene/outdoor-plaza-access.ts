// Queensboro Plaza has one transfer island per direction, shared across
// two divisions. Use the same longitudinal references in all four cases.
import type {BayContext,Opening} from './nyc-bay.ts'
import {atlasGround,outdoorLevelRise} from '../nyc-atlas.ts'
import {accessBay} from './union-stairs.ts'
import {registerFlight,registerLevel,stackLift} from './atlas-levels.ts'
import {roomFrame} from './hub-plan.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {plate} from './union-signs.ts'
import {plazaSides,plazaStair} from './nyc-sign-plaza.ts'
import {center,directions} from './outdoor-members.ts'

export const upperRise=outdoorLevelRise('718'),plazaGround=atlasGround('718')
export const lowerDrop=4.624,EL479=64.54,liftWidth=2.231,liftDepth=2.576
// Silvercup West FEIS fig. 10-2, P7/8, P5/6, P3/4 and P1/2 west to
// east. The end PL flights share a footprint with a flight to Queens.
// The 2022 MTA elevator layout fixes the PL doors relative to the two
// bridge centerlines. Preserve the walk below the high end of P5 and P1.
const eastWest=[[-37.444,-1],[.209,-1],[18.792,-1],[46.645,1]]
const mezzanine=[[2.636,-1],[13.217,-1],[31.362,-1],[44.067,1]]
export const plazaStairWidth=1.96
const metal=0x4c6058,brushed=0xb9bcb4,ink=0x1b1b1a
export const plaza=(id:string)=>id==='718'||id==='R09'
export function plazaLayout(ctx:BayContext){
  const {deck,north,b,f}=ctx,mid=center(deck.left,deck.right)
  const at=(u:number)=>deck.d+north*u,x=(v:number)=>mid+north*v
  const point=(u:number,v:number,h:number)=>b.coord(at(u),x(v),h)
  const rect=(a:number,z:number,l:number,r:number)=>({
    a:at(north>0?a:z),z:at(north>0?z:a),l:x(north>0?l:r),r:x(north>0?r:l)
  })
  return {at,x,point,rect,mid,h:f-lowerDrop}
}

// The shaft continues through the deck and the void above each room's
// ceiling. All three landings face west. Their common datum is the
// lower platform, including when riding on the upper one.
function elevator(ctx:BayContext){
  const {b,f,y,north}=ctx,{at,mid,h}=plazaLayout(ctx)
  const axis=roomFrame(mid,at(EL479-liftDepth/2),-lowerDrop,north>0?0:Math.PI)
  stackLift(ctx,{axis,code:'EL479',rise:lowerDrop+upperRise,intermediate:[{height:lowerDrop}],
    labels:['Mezzanine','Manhattan','Astoria & Flushing'],startLevel:b===ctx.station.steps?2:1,
    door:1.208,width:liftWidth-.366,depth:liftDepth,glazed:true})
  for(const [sill,roof] of [[h+2.764,f],[y,f+upperRise]]){
    if(roof<=sill)continue
    const height=roof-sill,cy=center(sill,roof)
    for(const k of directions){
      b.box('steel',at(EL479),mid+k*liftWidth/2,cy,.098,height,liftDepth,metal)
      b.box('steel',at(EL479+k*liftDepth/2),mid,cy,liftWidth,height,.052,metal)
    }
  }
}

function divided(ctx:BayContext,dir:number,upper:boolean){
  const east=dir===ctx.north
  return plate(ctx.b,'outdoor-qbp-edges-'+[east,upper].join('-'),1440,218,plazaSides(upper,east))
}

// The upper stairwell is open on the platform side only. Three horizontal
// rails leave the flight and the lower ceiling visible between the posts.
export function upperLanding(ctx:BayContext,q:Opening){
  const {b,f}=ctx,dir=q.ascent!,w=q.r-q.l
  const d=dir>0?q.a:q.z,l=q.z-q.a
  for(const k of [-1,0,1]){
    const x=k===0?center(q.l,q.r):k<0?q.l+.049:q.r-.049
    const pos=(u:number,y:number)=>b.coord(k?d+dir*l*u:d,k?x:x+(u-.5)*(w-.092),f+y)
    for(const y of [.09,.456,.924,1.069])b.rod('steel',pos(0,y),pos(1,y),y<.91?.021:.03,brushed)
    const count=Math.ceil((k?l:w)/1.38)
    for(let i=0;i<=count;i++)b.rod('steel',pos(i/count,0),pos(i/count,1.071),.037,brushed)
    if(k)b.box('base',d+dir*l*.5,x,f+.061,.104,.117,l,0x78796f)
  }
  b.box('base',d,center(q.l,q.r),f+.066,w,.131,.106,0x777869)
  b.box('paint',d+dir*(l+.033),center(q.l,q.r),f+.009,w-.113,.014,.091,0xe8a820)
}
function stairBoard(ctx:BayContext,q:Opening,street:boolean){
  const {b,f,y,deck}=ctx
  const down=q.opening==='down',s=q.ascent!*(down?-1:1)
  const d=(s>0?q.a:q.z)-s*.316,x=center(q.l,q.r)
  const east=s===ctx.north
  const key=plate(b,'outdoor-qbp-'+(street?'exit':down?'down':'up')+'-'+east,1440,218,
    plazaStair(street,down,east))
  const width=2.286,height=width*218/1440,h=f+2.511
  b.box('rubber',d,x,h,width+.053,height+.047,.125,ink)
  flushPanel(b,key,d,x,h,width,height,-s*.068)
  const back=divided(ctx,-s,deck.level===0)
  flushPanel(b,back,d,x,h,width,height,s*.068)
  // PL6 and PL2 sit under the high ends of the stairs to Queens.
  const offset=(center(q.a,q.z)-deck.d)*ctx.north
  const soffit=street&&(offset<6||offset>40)?f+2.84:y
  for(const k of directions)b.box('steel',d,x+k*width*.413,center(h,soffit),.033,soffit-h,.036,metal)
}

export function plazaAccess(ctx:BayContext){
  const {b,f,y,north,deck,openings,labels}=ctx
  const {mid,rect}=plazaLayout(ctx),low=deck.level===1
  const width=plazaStairWidth
  const bay=accessBay(b,deck.d,mid,f,y,north,labels,metal,false,deck.uptown,true,true)
  if(low){
    for(const [i,[offset,sign]] of eastWest.entries()){
      bay.stair(offset,sign,width,deck.panels.name,upperRise,0,false,undefined,i===1||i===3?'openBelow':undefined)
      const o=bay.openings.at(-1)!
      if(i===1||i===3)o.exposed=5.729
      registerFlight(ctx,o,0,upperRise)
      stairBoard(ctx,o,false)
    }
    for(const [offset,sign] of mezzanine){
      bay.stair(offset,sign,width,deck.panels.name,lowerDrop,0,true,undefined,'halfWell')
      const o=bay.openings.at(-1)!
      registerFlight(ctx,o,0,-lowerDrop)
      stairBoard(ctx,o,true)
    }
    registerLevel(ctx,-lowerDrop,[
      rect(7.129,21.872,-5.043,.954),rect(7.969,45.913,-2.163,.923),
      rect(32.338,46.435,-2.297,1.756),rect(32.338,37.148,.921,5.36),
      rect(35.928,41.733,-2.893,1.936),rect(47.168,62.885,-2.232,1.027),
      rect(45.216,48.271,-2.207,1.091)
    ],[rect(26.711,29.399,-1.09,1.673)])
    elevator(ctx)
  }else{
    const run=2*Math.round(upperRise/.33)*.284+1.16
    for(const [offset,sign] of eastWest){
      const o:Opening={...rect(offset-run/2,offset+run/2,-width/2,width/2),
        opening:'down',ascent:north*sign,rise:upperRise}
      upperLanding(ctx,o)
      stairBoard(ctx,o,false)
      bay.openings.push(o)
    }
  }
  bay.elevator(EL479,1,'EL479',0,liftWidth,liftDepth,low?'To Astoria, Flushing & exit':'To Manhattan trains & exit',true)
  if(!low){
    const d=deck.d+north*EL479
    b.box('steel',d,mid,y+.118,liftWidth+.231,.258,liftDepth+.237,metal)
    b.box('paint',d,mid,y+.269,liftWidth+.154,.058,liftDepth+.153,brushed)
  }
  Object.assign(bay.openings.at(-1)!,{opening:'both',entry:false})
  openings.push(...bay.openings)
}
