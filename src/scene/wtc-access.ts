// Upper gates, paid cross-passage and the Dey Street underpass use
// separate directions. Only the downtown R/W has a level exit to the E.
import type {BayContext} from './nyc-bay.ts'
import type {Line} from './hub-plan.ts'
import type {Connection} from '../nyc-selection.ts'
import {stairs,lift,ramp} from './downtown-access.ts'
import {across} from './nyc-sign-placement.ts'
import {gateArrow} from './union-signs.ts'
import {connector} from './union-gallery-signs.ts'
import {atlasWall} from './atlas-wall.ts'
import {fareControl} from './fare-control.ts'
import {wayfinding} from './union-stairs.ts'
import {HALF} from './geometry.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {gateNorth,gateSouth,mezz,parkU,terminalY,under,underFoot,
  chambersY,expressStairs,localStairs} from './wtc-plan.ts'

export function wtcAccess(line:Line,ctx:BayContext){
  const {b,deck,north,id}=ctx
  if(id==='A36'){
    for(const [i,[v,k]] of expressStairs.entries()){
      const street=v>254?'Chambers St & Church St':v>186?'Warren St & Church St':
        v>134?'Murray St & Church St':'Park Place & Church St'
      if(!i)stairs(line,ctx,v-chambersY,k,mezz,{link:'to-E01',width:1.857,exit:true})
      else stairs(line,ctx,v-chambersY,k,mezz,{street,width:1.827})
    }
  }else if(id==='E01'){
    const links:Connection[]=['to-A36','to-228','to-A36']
    for(const [i,[v,k]] of localStairs.entries()){
      stairs(line,ctx,v-terminalY,k,mezz,{width:1.796,link:links[i],routes:'AC23',
        title:i===0?undefined:'Chambers St & Park Place',exit:i===2})
    }
    ramp(line,ctx,22.213-terminalY,1,47.994,mezz,1.814,wayfinding(b,'Exit Park Pl & Church St'))
    const mid=(deck.left+deck.right)/2
    const exit=gateArrow(b,'Vesey St & Church St',0,false)
    const transfer=connector(b,'to-R25'),local=wayfinding(b,'Uptown & Queens','E')
    for(const [i,face] of [exit,transfer].entries()){
      const d=deck.d-north*(72.512+i*17.978)
      across(b,{d,x:mid,roof:ctx.y,floor:ctx.f,width:2.354,height:.384,clearance:2.22},
        north>0?local:face,north>0?face:local)
    }
    // The barrier ends at the two track pits. The center remains open.
    for(const k of [-1,1])for(const y of [.318,.789,1.083])
      b.box('column',deck.d-north*93.329,mid+k*2.114,ctx.f+y,.841,.052,.079,0x62665e)
  }else if(id==='228'){
    for(const [i,u] of [-41.332,-21.991].entries()){
      stairs(line,ctx,parkU-u,i?1:-1,0,{title:'Chambers St & WTC',routes:'ACE',link:i?'to-E01':'to-A36',width:1.798})
    }
    for(const [i,u] of [29.226,63.893].entries()){
      stairs(line,ctx,parkU-u,-1,mezz,{motor:i?'ES301':'ES302',down:!i,
        street:'Broadway & Park Place',width:1.645,returnName:'Park Place',returnRoutes:'23'})
    }
    stairs(line,ctx,parkU-96.057,-1,0,{street:'Broadway & Park Place',width:1.891})
  }else{
    const up=deck.uptown
    const side=north*deck.inward
    stairs(line,ctx,underFoot+stairRun(-under)/2,1,under,{title:up?'Downtown & Brooklyn':'Uptown & Queens',
      routes:'RW',side:side*.917,width:1.623,link:up?'to-E01':undefined,
      exit:true,returnName:up?'Uptown & Queens':'Downtown & Brooklyn',returnRoutes:'RW'})
    lift(line,ctx,up?-3.547:20.635,1,under,up?'EL727X':'EL726X','Dey Street','R/W',side*.766,1.949,2.515)
    if(!up){
      const x=deck.inward>0?deck.left:deck.right
      for(let i=0;i<7;i++){
        const d=deck.d+north*(85.575+1.151*i)
        b.pole('steel',d,x+deck.inward*.27,ctx.f+.518,.035,1.063,0xa8a69e)
      }
      for(const h of [.087,.513,1.053])b.pipe('steel',deck.d+north*85.575,deck.d+north*92.481,x+deck.inward*.27,ctx.f+h,.037,0xa8a69e)
    }
  }
}

function openings(up:boolean){
  return up?
    [[65.29,75.83,'Church St & Fulton St'],[-24.148,-12.557,'Church St & Dey St'],[-80.212,-66.137,'Cortlandt St & Church St']] as const:
    [[gateSouth,gateNorth,''],[51.082,64.814,'Oculus • World Trade Center'],[-72.921,-59.793,'4 World Trade Center']] as const
}

export function cortlandtWall(_line:Line,ctx:BayContext,x:number,s:number,a:number,z:number){
  if(ctx.id!=='R25')return false
  const {deck,b,north,f,y}=ctx
  const cuts=openings(deck.uptown).map(([lo,hi,street])=>{
    const p=deck.d+north*lo,r=deck.d+north*hi
    return {a:Math.min(p,r),z:Math.max(p,r),street}
  }).sort((x,y)=>x.a-y.a)
  let start=a
  for(const q of cuts){
    if(q.a>start)atlasWall(ctx,x,s,start,q.a)
    if(q.street)fareControl(ctx,{...q,x,s,upper:true,lanes:5})
    else{
      const d=(q.a+q.z)/2
      for(const v of [q.a,q.z])b.box('steel',v,x,(f+y)/2,.182,y-f,.173,0xa7a39b)
      b.box('column',d,x,y-.149,.174,.324,q.z-q.a,0x565956)
      b.box('base',d,x+s*.048,f+2.655,.087,.456,3.625,0x181919)
      b.face(connector(b,'to-E01'),d,x+s*.096,f+2.655,3.596,.428,s*HALF)
      for(const k of [-1,1])b.box('column',d+k*1.57,x+s*.048,f+3.168,.044,.923,.04,0x42423d)
    }
    start=q.z
  }
  if(z>start)atlasWall(ctx,x,s,start,z)
  return true
}

export function wtcClear(_line:Line,ctx:BayContext,offset:number){
  return ctx.id==='R25'?openings(ctx.deck.uptown).some(([a,z])=>offset>a-2&&offset<z+2):
    ctx.id==='E01'&&offset< -78
}
