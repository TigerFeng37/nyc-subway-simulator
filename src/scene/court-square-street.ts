// Two street stairs on the corners of 45 Road, either side of 23 Street.
// The eastern side adjoins the paid inclined glass connection. EL446
// stops outside the gates and the long car behind it skips this floor.
import {type Layout} from './hub-plan.ts'
import {box,blade,run} from './hub-room.ts'
import {HALF,type Batch} from './geometry.ts'
import {queensBank} from './queens-fares.ts'
import {exitSign} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {flight,slab} from './willets-point-steel.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {glassLift,tower} from './flushing-lift.ts'
import {across,flush,upper,over,railEnd,jade,black,sky,steel,curb,cream} from './court-square-plan.ts'

export const head=-railEnd,foot=head+stairRun(upper-curb.h)
export const streetD=-100.819,streetW=3.212
export const streetLift=tower(across(curb,-103.873,0,-1),-10.947,0,1.169,1.197)
export const gateLine=-98.268

export function upperAccess(state:Layout,b:Batch){
  const hall=flush(),rise=upper-curb.h
  queensBank(state,b,hall,gateLine,-head,head,-1,'45 Rd & 23 St','7',over,4,'Station Agent',0,'Manhattan & Flushing')
  glassLift(state,b,streetLift,'EL446',[
    [curb.h,'Street','To mezzanine','7'],
    [upper,'7 mezzanine','Street','',true]
  ],2.763)
  for(const k of [-1,1]){
    const low=across(curb,streetD,0,-k),high={...low,h:upper}
    const w=streetW,l=-w/2,r=w/2
    const a=-foot,z=-head
    state.rooms.push(box(low,a-4.518,a+.265,l-1.711,r+1.711))
    state.rooms.push(box(high,z-.214,z+.793,l,r))
    flight(state,b,low,a,z,0,w,0,rise,2,true,0x8e8883)
    run(state,b,low,()=>{
      slab(b,a-4.523,a,l-1.734,r+1.734,0,.213,0xafa894)
      const edge=a-1.407
      const cap=2.951
      for(const s of [-1,1]){
        const x=s*(w/2+.164)
        b.box('column',edge,x,cap/2,.157,cap,.172,steel)
        b.box('column',edge,x,.141,.269,.274,.286,jade)
        b.rod('column',b.coord(edge,x,1.187),b.coord(a+1.337,x,cap+.483),.082,steel,.169)
        b.rod('steel',b.coord(edge,x,cap-.098),b.coord(a,x,cap-.098),.074,steel,.14)
        b.rod('steel',b.coord(a,x,cap-.098),b.coord(z,x,cap+rise-.098),.074,steel,.14)
        b.rod('column',b.coord(a,x,-.092),b.coord(z,x,rise-.092),.111,jade,.186)
        for(let j=0;j<6;j++){
          const t=j/6,next=(j+1)/6,p=a+(z-a)*t,h=rise*t
          b.box('column',p,x,h+1.396,.115,3.041,.095,steel)
          b.ribbon('glass',sky,1,(u,i)=>{
            const v=t+(next-t)*u
            return [b.coord(a+(z-a)*v,x,v*rise+.061+i*(cap-.161)),u,i]
          })
          if(j===1||j===4){
            b.box('column',p,x,h/2,.174,h,.25,steel)
            b.box('cement',p,x,.171,.378,.344,.414,black)
          }
        }
      }
      for(let j=0;j<=5;j++){
        const t=j/5,d=a+(z-a)*t,h=t*rise
        b.box('column',d,0,cap+h-.041,w+.647,.143,.119,steel)
      }
      slab(b,a,z,l-.353,r+.353,cap,.091,sky,rise,'glass')
      slab(b,edge,a,l-.353,r+.353,cap,.091,sky,0,'glass')
      for(const x of [-1.156,1.156]){
        slab(b,a,z,x-.069,x+.069,cap-.179,.089,0xffedbc,rise,'lamp')
        slab(b,edge,a,x-.069,x+.069,cap-.179,.089,0xffedbc,0,'lamp')
      }
      b.box('column',edge,0,cap-.028,w+.712,.178,.187,steel)
      const id=wayfinding(b,'Court Square Station','7')
      blade(b,edge+.462,0,cap-.119,w-.337,id,exitSign(b,'45 Rd & 23 St'))
      blade(b,z+.236,0,rise+over,w-.26,wayfinding(b,'Subway','7'),exitSign(b,'45 Rd & 23 St'))
      // Green-and-white globe at the low corner closest to the curb.
      const d=edge-.187,x=k*(w/2+.357)
      for(const [h,radius,size] of [[1.038,.071,2.081],[.462,.109,.939],[1.975,.11,.127],[2.137,.09,.307]])
        b.pole('column',d,x,h,radius,size,jade)
      for(let i=-6;i<7;i++)
        b.pole(i>=0?'paint':'lamp',d,x,2.428+i*.037,.248*Math.cos(i*HALF/7),.041,i>=0?0x208f52:cream)
    })
  }
  const a=streetD-3.316,z=streetD-streetW/2-.191
  state.rooms.push(box(curb,a-1.782,z,11.912,foot+3.815))
  run(state,b,curb,()=>{
    slab(b,a-1.789,z,11.863,foot-.024,0,.194,0xafa894)
    b.box('steel',-103.873,12.642,2.773,1.013,.146,2.628,steel)
    b.box('lamp',-103.873,12.749,2.685,.112,.074,2.316,0xffedc6)
  })
}
