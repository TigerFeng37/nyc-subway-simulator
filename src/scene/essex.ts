import type {Batch} from './geometry.ts'
import type {District} from './downtown.ts'
import {avenue,street,type Layout,type Room} from './hub-plan.ts'
import {blade,box,run,side,strip} from './hub-room.ts'
import {fareControl} from './fare-control.ts'
import {connector} from './union-gallery-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {crossing,landing,roof} from './downtown-access.ts'
import {bents} from './chambers-ceramic.ts'
import {trolleyWall} from './essex-trolley.ts'
import {essexAccess} from './essex-access.ts'
import {landingH,services,transit} from './essex-plan.ts'

function endGate(state:Layout,b:Batch,q:Room,k:number){
  const ctx=state.lines.get('F15')!.ctx[0]
  for(const s of [1,-1,-2*k])side(state,b,q,s,roof,[],0x705575)
  run(state,b,street(landingH),()=>{
    fareControl({...ctx,b,f:0,y:roof},{a:q.l,z:q.r,x:-(k>0?q.z:q.a),s:k,
      street:'Delancey St & Essex St',upper:true,lanes:5})
  })
  run(state,b,q.axis,()=>{
    for(const x of [q.l+1.257,(q.l+q.r)*.5,q.r-1.168])strip(b,q.a,q.z,x,roof)
  })
}

function comparisons(state:Layout,b:Batch){
  // At the fork one can check the two Sixth Avenue approaches without
  // leaving the landing. Reuse each physical platform's live clock.
  const lower=state.lines.get('F15')!.ctx.find(q=>q.deck.uptown)!
  const upper=state.lines.get('M18')!.ctx.find(q=>!q.deck.island)!
  run(state,b,avenue(0),()=>{
    const d=8.166
    for(const [ctx,x,label] of [[lower,-51.71,'Uptown'],[upper,-48.682,'Uptown & Downtown']] as const){
      b.box('rubber',d,x,2.452,2.834,.613,.172,0x1e1e1e)
      for(const k of [-1,1]){
        b.face(k>0?ctx.deck.panels.clock:ctx.deck.panels.clockReverse,d+k*.089,x,2.452,2.704,.508,k>0?Math.PI:0)
        b.box('steel',d,x+k*.944,2.949,.049,.976,.044,0xa99987)
      }
      const tag=wayfinding(b,label,ctx===lower?'F':'JMZ','',ctx===lower)
      b.box('column',d,x,2.982,2.822,.436,.13,0x202223)
      for(const k of [-1,1])b.face(tag,d+k*.066,x,2.982,2.737,.389,k>0?Math.PI:0)
    }
  })
}

function transfer(state:Layout,b:Batch){
  const line=state.lines.get('F15')!
  crossing(state,b,line,avenue(0),29.403,-51.374,1,landingH,{motor:'ES327',
    street:'Delancey St & Essex St',returnName:'Essex Street',returnRoutes:'FJMZ'})
  crossing(state,b,line,avenue(0),29.403,-54.061,1,landingH,{width:2.295,
    street:'Delancey St & Essex St',returnName:'Essex Street',returnRoutes:'FJMZ'})
  crossing(state,b,line,avenue(0),-29.964,-65.111,-1,landingH,{width:2.64,
    street:'Delancey St & Essex St',returnName:'Delancey Street',returnRoutes:'F'})
  const q=box(avenue(0),-24.961,59.877,-84.771,-21.426)
  const wing=box(q.axis,-49.595,q.a,-72.199,-60.482)
  const ne=box(avenue(landingH),25.194,53.778,-59.189,-45.338)
  const se=box(ne.axis,-62.049,-25.114,-69.477,-52.681)
  for(const r of [q,wing,ne,se])landing(state,b,r)
  endGate(state,b,ne,1)
  endGate(state,b,se,-1)
  for(const k of [1,-1,2])side(state,b,q,k,roof,[],0x61476c)
  side(state,b,q,-2,roof,[[wing.l,wing.r]],0x61476c)
  for(const k of [1,-1,-2])side(state,b,wing,k,roof,[],0x61476c)
  state.rooms.push(box(q.axis,q.a-.68,q.a+.68,wing.l,wing.r))
  bents(state,b,q,[-21.448,-12.306,-3.162,5.982,15.126,24.27,33.414,42.558,51.702],
    [-79.895,-72.043,-60.383,-47.212,-26.674],false)
  run(state,b,q.axis,()=>{
    for(const x of [-81.534,-75.171,-65.471,-61.168,-49.227,-44.158,-33.724,-24.839])strip(b,q.a,q.z,x,roof)
    for(const x of [-70.543,-61.31])strip(b,wing.a,wing.z,x,roof)
    for(const d of [3.43,33.214,54.601])blade(b,d,-63.107,roof,3.215,
      wayfinding(b,'Exit Delancey St & Essex St'),connector(b,'to-M18'))
  })
  run(state,b,street(0),()=>{
    for(const u of [-72.925,-59.774,-44.976])blade(b,u,-8.278,roof,3.175,
      connector(b,'to-M18'),connector(b,'to-F15',0,true))
    for(const u of [-75.912,-62.244])blade(b,u,18.041,roof,3.295,
      wayfinding(b,'Uptown & Queens','F','',true),wayfinding(b,'Downtown & Brooklyn','F','',true))
  })
  comparisons(state,b)
}

export const essex:District={
  name:'Delancey–Essex',services,axis:transit,access:essexAccess,wall:trolleyWall,
  keepClear:(_,{deck,north,openings},offset)=>openings.some(q=>{
    const d=deck.d+north*offset
    return q.l<deck.right&&q.r>deck.left&&d>q.a-3.312&&d<q.z+3.312
  }),
  layers:[{label:'Sixth Avenue mezzanine',build:transfer,motor:true}],
  aisles:(_,parts)=>[
    {b:parts[0],axis:avenue(0),a:-20.667,z:55.945,lanes:[-75.891,-64.134,-50.062],spacing:14.71},
    {b:parts[0],axis:street(0),a:-79.716,z:-24.732,lanes:[-9.498,-6.224],spacing:12.225}
  ]
}
