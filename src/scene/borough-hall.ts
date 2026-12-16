// The IRT side platforms share precisely one paid connection at
// platform level. All routes to Court Street pass through the mezzanine.
import type {Crossing} from './paid-station.ts'
import {avenue,local} from './hub-plan.ts'
import {bmt,joralemon,lower,montague,upper} from './borough-plan.ts'
import {crossovers,expressAccess} from './borough-joralemon.ts'
import {clark,clarkAccess} from './borough-clark.ts'
import {courtAccess,montagueHalls} from './borough-court.ts'
import {mural,muralAxis} from './borough-passage.ts'

export const boroughHall:Crossing={
  tracks:{
    '232':{service:'2',dir:-1,grid:upper},
    '232-lower':{id:'232',service:'2',dir:1,grid:avenue(lower)},
    '423':{service:'4',grid:joralemon(0)},
    R28:{service:'R',grid:montague(bmt)}
  },
  level:st=>st.nyc!.id==='232'&&st.nyc!.level==='lower'?'232-lower':st.nyc!.id,
  access(ctx,line){
    if(ctx.id==='232')clarkAccess(ctx,line)
    else if(ctx.id==='423')expressAccess(ctx,line)
    else courtAccess(ctx,line)
  },
  parts:[
    {name:'Joralemon Street crossovers',make:crossovers,show:p=>p.v<0&&p.u<-26},
    {name:'IRT mosaic passage',make:mural,show:p=>p.v<-29&&p.h>-5.3},
    {name:'Cadman Plaza and Court Street',make:clark,show:p=>p.u>-52&&p.v>-37},
    {name:'Montague Street and Clinton Street',make:montagueHalls,show:p=>p.v>12}
  ],
  exposed(line,p){
    if(line.id!=='232'&&line.id!=='423')return
    const q=local(muralAxis,p)
    if(Math.abs(q.height)<1.5&&q.d>-6&&q.d<41&&Math.abs(q.x)<9)return true
  }
}
