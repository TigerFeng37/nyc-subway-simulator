import type {BayContext} from './nyc-bay.ts'
import type {Line} from './hub-plan.ts'
import {stairs,lift} from './downtown-access.ts'
import {irtOver,jNorth,jSouth,lower,municipal,reade,upper} from './chambers-plan.ts'

export function chambersAccess(line:Line,ctx:BayContext){
  const up=ctx.deck.uptown
  if(ctx.id==='640'){
    const back={returnName:up?'Uptown & The Bronx':'Downtown & Brooklyn',returnRoutes:up?'456':'45'}
    stairs(line,ctx,reade,-1,lower,{...back,title:'Reade St & Foley Square',routes:'JZ',link:'to-M21',width:2.31,exit:true})
    for(const [u,s] of irtOver){
      const o=stairs(line,ctx,u,s,upper,{...back,link:'to-M21',width:2.367,exit:true,
        title:u>0?'Chambers St':'Brooklyn Bridge',routes:'JZ'})
      const {b,f}=ctx,high=f+upper
      for(const side of [-1,1]){
        const x=side===1?o.r-.062:o.l+.062
        const count=Math.round((o.z-o.a)/.178)
        for(let i=0;i<=count;i++)b.box('column',o.a+i*(o.z-o.a)/count,x,high+.534,.023,.947,.023,0x353733)
        for(const y of [.192,.909,1.104])b.box('paint',(o.a+o.z)/2,x,high+y,.069,.056,o.z-o.a,0x493e32)
      }
    }
    lift(line,ctx,-7.168,1,upper,up?'EL316':'EL315','City Hall',up?'Uptown':'Downtown')
  }else{
    const back={returnName:up?'Brooklyn & Queens':'Broad Street',returnRoutes:'JZ'}
    for(const [u,s] of jSouth)stairs(line,ctx,u,s,municipal,
      {...back,width:2.177,link:'to-640',exit:true,title:'Brooklyn Bridge',routes:'456'})
    for(const [u,s] of jNorth)stairs(line,ctx,u,s,municipal,
      {...back,width:2.044,street:'Foley Square & Centre St',link:'to-640',routes:'456'})
    lift(line,ctx,-51.475,1,municipal,up?'EL742':'EL743','Centre Street',up?'Jamaica Center':'Broad Street')
  }
}
