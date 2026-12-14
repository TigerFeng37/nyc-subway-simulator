import type {Line} from './hub-plan.ts'
import type {BayContext} from './nyc-bay.ts'
import {stairs} from './downtown-access.ts'
import {bmtEast,bmtLexE,bmtLexW,bmtWest,lexNorth,lexSouth,centreGates,jNorth,jExit,jSouth} from './canal-plan.ts'

// All four groups keep their original transfer selectors. Walking
// between Lexington, Broadway and Centre continues via a bridge platform.
export function canalAccess(line:Line,ctx:BayContext){
  const {id,deck,north,fare}=ctx,up=deck.uptown
  const side=north*deck.inward*((deck.right-deck.left)*.5-1.269)
  const way=up?'Uptown & Queens':'Downtown & Brooklyn'
  if(id==='Q01'){
    const q={side,width:2.12,returnName:way,returnRoutes:'NQ',exit:true}
    stairs(line,ctx,bmtWest,1,0,{...q,title:'Broadway',routes:'RW',link:'R23'})
    stairs(line,ctx,bmtLexW,1,0,{...q,title:'Downtown',routes:'6',link:'639'})
    stairs(line,ctx,bmtLexE,-1,0,{...q,title:'Uptown & The Bronx',routes:'6',link:'639'})
    stairs(line,ctx,bmtEast,-1,0,{...q,title:'Centre Street',routes:'JZ',link:'to-M20'})
  }else if(id==='R23'){
    fare(-33,'Canal St & Broadway',18)
    stairs(line,ctx,-53,1,0,{side,width:2.08,link:'Q01',title:'To Bridge trains',routes:'NQ6JZ',
      returnName:way,returnRoutes:'RW'})
  }else if(id==='639'){
    fare(-4.139,'Canal St',16.18,up?'EL324':'EL325')
    fare(-39.784,'Canal St & Lafayette St',12.32)
    const q={side,width:2.086,returnName:up?'Uptown & The Bronx':'Downtown',returnRoutes:'6'}
    stairs(line,ctx,lexNorth,1,0,{...q,title:'Canal St & Broadway',routes:'NQRW',link:'R23'})
    stairs(line,ctx,lexSouth,-1,0,{...q,title:'Bridge trains & Centre St',routes:'NQJZ',link:'Q01'})
  }else{
    for(const [d,s] of [[jNorth,1],[jSouth,-1]])
      stairs(line,ctx,d,s,0,{width:1.886,link:'to-Q01',returnName:'Centre Street',returnRoutes:'JZ'})
    stairs(line,ctx,jExit,1,centreGates,{width:2.032,street:'Canal St & Centre St',
      returnName:'Centre Street',returnRoutes:'JZ'})
  }
}
