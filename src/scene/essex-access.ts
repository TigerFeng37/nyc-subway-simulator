import type {BayContext} from './nyc-bay.ts'
import type {Line} from './hub-plan.ts'
import {stairs} from './downtown-access.ts'
import {es328,fStairs,fV,jIsland,jSide,jU,landingH} from './essex-plan.ts'

export function essexAccess(line:Line,ctx:BayContext){
  const {deck,id,north}=ctx
  if(id==='M18'){
    const reverse=ctx.b.course.line.code==='NYCM'?-1:1
    const offset=(deck.island?jIsland:jSide)-jU
    if(!deck.island){
      ctx.fare((-5.991-jU)*reverse,'Delancey St & Norfolk St',15.094)
      ctx.fare((-65.31-jU)*reverse,'Delancey St & Essex St',13.432)
    }
    stairs(line,{...ctx,north:north*reverse},offset,-1,0,{link:'to-F15',width:2.031,
      side:deck.island?0:-1.571,exit:deck.island,returnRoutes:'JMZ',
      returnName:deck.island?'Brooklyn & Queens':'Uptown & Downtown'})
    return
  }
  const side=deck.inward*north*((deck.right-deck.left)*.5-1.259)
  const back=deck.uptown?'Uptown & Queens':'Downtown & Brooklyn'
  for(const [i,[offset,k]] of fStairs.entries())stairs(line,ctx,offset,k,0,{
    side,width:1.885,link:'to-M18',returnRoutes:'F',returnName:back,
    exit:true,title:i===1?undefined:'Essex Street',routes:'JMZ'})
  if(deck.uptown)stairs(line,ctx,es328-fV,-1,landingH,{side,motor:'ES328',width:1.666,
    title:'Exit Delancey St & Essex St',returnName:back})
}
