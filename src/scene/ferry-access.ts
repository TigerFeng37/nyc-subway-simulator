import type {Line} from './hub-plan.ts'
import type {BayContext} from './nyc-bay.ts'
import {lift,stairs} from './downtown-access.ts'
import {landingH,liftOffset} from './ferry-plan.ts'

export function ferryAccess(line:Line,ctx:BayContext){
  if(ctx.id==='R27'){
    const back={returnName:ctx.deck.uptown?'Uptown & Queens':'Brooklyn',returnRoutes:'RW'}
    // Two ends each have a lower mezzanine. Only the southern pair
    // continues to the 1, reached at the top of the second ascent.
    stairs(line,ctx,-76.917,-1,landingH,{...back,link:'to-142',exit:true,width:2.24})
    stairs(line,ctx,-56.447,1,landingH,{...back,title:'Exit Whitehall St & Water St',routes:'1',width:2.13})
    stairs(line,ctx,67.576,1,landingH,{...back,street:'Whitehall St & Stone St',width:2.49})
    return
  }
  const back={returnName:'Uptown & The Bronx',returnRoutes:'1'}
  // Each portal has its own bank of exits upstairs. The north bank
  // has a downward escalator beside a regular stair. The plaza bank
  // has an opposing pair and an independent accessible shaft.
  stairs(line,ctx,-22.821,-1,0,{...back,width:2.524,link:'to-R27',exit:true})
  stairs(line,ctx,62.686,1,0,{...back,side:.951,width:1.852,street:'State St & Pearl St'})
  stairs(line,ctx,63.809,1,0,{...back,side:-.895,width:1.694,motor:'ES374',down:true})
  stairs(line,ctx,-65.195,-1,0,{...back,side:.899,width:1.69,motor:'ES372',link:'to-R27',
    title:'Exit Staten Island Ferry',routes:'RW'})
  stairs(line,ctx,-65.195,-1,0,{...back,side:-.899,width:1.69,motor:'ES371',down:true})
  lift(line,ctx,liftOffset,1,0,'EL731','Staten Island Ferry','Uptown 1',0,2.514,3.255)
}
