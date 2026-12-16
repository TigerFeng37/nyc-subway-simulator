// Park Pl has separate stair groups for the IND transfer and Broadway.
// Work in the same street grid as the rest of the Church St interchange.
import type {BayContext} from './nyc-bay.ts'
import type {Line} from './hub-plan.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {guard,header} from './atlas-stack-stairs.ts'
import {escalatorCasing,exposedWell,grille,reveal} from './atlas-service-stairs.ts'
import {gateArrow,plate} from './union-signs.ts'
import {panel,arrow,center,bullets,exitModule,lines} from './nyc-sign-graphics.ts'
import {across} from './nyc-sign-placement.ts'
import {roof} from './downtown-access.ts'
import {broadway,parkU,parkMotors,parkBlades,split} from './wtc-plan.ts'

export function parkAccess(line:Line,ctx:BayContext){
  const {deck,b,f,y,north,labels,openings}=ctx
  const mid=(deck.left+deck.right)/2,from=line.axis.h
  const bank=accessBay(b,deck.d,mid,f,y,north,labels,0x284364,false,deck.uptown,false,true)
  const church=gateArrow(b,'Church St & Park Place',0,false,'ACE')
  const east=gateArrow(b,'Broadway & Park Place',0,false)
  const no=wayfinding(b,'No Entry')
  // Both western flights rise toward one another. The eastern stair
  // ends at a half landing, then doubles back around its own head.
  for(const [i,u] of [-41.332,-21.991,72.139].entries()){
    const to=i===2?split:0,rise=to-from
    const link=i===0?'to-A36':i===1?'to-E01':undefined
    bank.stair(parkU-u,i===1?1:-1,1.798,'',rise,0,false,link,'grate')
    const o=bank.openings.at(-1)!
    openings.push(o)
    line.flights.push({ctx,o,from,to,link})
    const top={...ctx,f:f+rise,y:f+rise+roof}
    header(ctx,o,link?church:east)
    header(top,o,deck.panels.stairReturn(o.ascent!>0),true)
    guard(top,o)
    reveal(ctx,o,y,top.f)
  }
  for(const {d,down,code} of parkMotors){
    const rise=broadway-from
    bank.escalator(parkU-d,-1,code,rise,0,1.742,undefined,down,'Broadway & Park Place')
    const o=bank.openings.at(-1)!
    openings.push(o)
    line.flights.push({ctx,o,from,to:broadway})
    const top={...ctx,f:f+rise,y:f+rise+roof}
    header(ctx,o,down?no:east)
    header(top,o,down?wayfinding(b,'Park Place','23','',true):no,true)
    // Only the last part of each 30 ft rise is in an open well.
    // Keep the rest of the gallery continuous above the incline.
    o.exposed=6.876
    grille(top,exposedWell({...o,opening:'down'}))
    escalatorCasing(ctx,{ctx,o,low:0,high:rise,up:['',''],down:['','']},y-f)
  }
  const west=plate(b,'park-place-west',1728,218,panel((p,w)=>{
    arrow(p,6,center,5)
    exitModule(p,12,21)
    lines(p,['Church St &','Park Place','PATH–WTC'],35,31,3.06)
    bullets(p,'ACE',w-23.84,center,3.445)
    bullets(p,'RW',w-6.43,4.5,2.459)
    lines(p,['via E','platform'],w-11.53,11.07,2.18,7.39)
  }))
  const back=plate(b,'park-place-east',1728,218,panel((p,w)=>{
    arrow(p,6,center,5)
    exitModule(p,12,21)
    lines(p,['Broadway &','Park Place'],35,29,3.64)
    bullets(p,'ACERW',w-21,4.15,2.38)
    lines(p,['Use last two stairs','behind you'],w-41,40,2.38,7.07)
  }))
  for(const offset of parkBlades){
    across(b,{d:deck.d+north*offset,x:mid,roof:y,floor:f,width:2.257,height:.312},
      north>0?west:back,north>0?back:west)
  }
}
