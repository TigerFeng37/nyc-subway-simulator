// Seventh and Eighth Avenue each have four separate street stairs. Both
// ends use conventional waist-high controls. The station agent and the
// street lift are on the Seventh Avenue side of the closed mezzanine.
import {HALF,PI,type Batch} from './geometry.ts'
import {roomFrame,type Layout} from './hub-plan.ts'
import {blade,run,strip} from './hub-room.ts'
import {porcelain} from './bmt-ceramic.ts'
import {ceramic} from './irt-surfaces.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {booth} from './atlas-stack-gates.ts'
import {streetSteps} from './bergen-street.ts'
import {fence,turnstiles,autoGate,ticketMachine} from './bergen-control.ts'
import {helpPoint} from './nyc-furniture.ts'

export const level=4.56,roof=2.896,gate=133.24,other=-96.44
export const ochre=0xbf8c49,ink=0x242724
export const seventh='Exit 7 Av & 9 St',eighth='Exit 8 Av & 9 St'

export function control(state:Layout,b:Batch,sign:number,half:number){
  const north=sign>0
  const v=north?gate:other,rotation=north?0:PI
  const axis=roomFrame(0,v,level,rotation),street=roomFrame(0,v,level,rotation+HALF)
  const width=16.241,depth=north?37.73:9.144,wing=north?0:-28.341
  const corners=north?[12.015,33.196]:[-24.929,-4.753]
  const tile=porcelain(b),base=0x4c4843
  // No public route through the barrier. Tiled returns and the lower
  // portion of each rising street flight stay visible from the paid side.
  run(state,b,axis,()=>{
    function slab(a:number,z:number,l:number,r:number){
      b.sweep(ceramic(b,'granite'),a,z,[[l,0],[r,0]],0xcfccc4,1.829)
      b.sweep('cement',a,z,[[l,roof],[r,roof]],0xecead6,1.829)
      for(let d=a+2.315;d<z;d+=4.572)b.box('base',d,(l+r)/2,roof-.084,r-l,.167,.311,0xe6e3d5)
    }
    slab(0,depth,-width,width)
    for(const k of [-1,1]){
      fence(b,0,.903,k*half,-k)
      if(wing<0){
        slab(wing,0,k*half,k*width)
        b.sweep(tile,wing,0,[[k*half,0],[k*half,roof]],0xf4f2e8,1.829)
      }
      for(const x of [3.173,10.315])strip(b,.119,depth-.037,k*x,roof-.198)
      strip(b,wing+.093,depth-.019,k*13.551,roof-.198)
      if(north)b.box('base',0,k*(width+half)/2,roof/2,width-half,roof,.11,0xe9e5d8)
      for(let d=4.039;d<depth;d+=5.486){
        b.box('column',d,k*5.176,roof/2,.358,roof,.414,ochre)
        b.box('paint',d,k*5.176,.143,.392,.286,.441,0xeac241)
      }
      let start=wing
      for(const end of [...corners.map(d=>d-1.067),depth]){
        if(end>start){
          b.sweep(tile,start,end,[[k*width,0],[k*width,roof]],0xf9f7ef,1.829)
          b.box('base',(start+end)/2,k*width,.109,.105,.218,end-start,base)
        }
        start=end+2.134
      }
    }
    blade(b,2.581,0,roof-.146,3.45,wayfinding(b,north?seventh:eighth),wayfinding(b,'Trains','FG'))
  })
  run(state,b,street,()=>{
    const lanes=north?4:3,edge=lanes*.4485
    turnstiles(b,-edge,-.896,-1,lanes)
    if(north)autoGate(b,-edge-.779,-.896,-1)
    fence(b,-half,-edge-(north?1.422:.136),-.896,-1)
    fence(b,edge+.136,edge+1.404,-.896,-1,true)
    fence(b,edge+1.404,half,-.896,-1)
    for(const k of [-1,1])helpPoint(b,k*(half-.557),-.896-k*.304,0,k)
    ticketMachine(b,width-.396,-(north?7.618:3.151),1)
    if(north){
      const ctx=state.main.ctx[0]
      booth({...ctx,b},-3.427,-3.598,1,0,'Station Agent')
      // EL782 faces down the narrow tiled return to the NW street corner.
      accessBay(b,0,-29.691,0,roof,1,ctx.labels,ochre,false,false,false,true)
        .elevator(14.924,1,'EL782',0,2.439,2.512,'Exit 7 Av & 9 St')
      for(const x of [-31.154,-28.228]){
        b.sweep(tile,7.433,width,[[x,0],[x,roof]],0xeee6d2,1.829)
        b.box('base',(width+7.433)/2,x,.075,.059,.151,width-7.433,base)
      }
      strip(b,7.924,13.257,-29.691,roof-.261)
    }
    b.sweep(tile,-width,width,[[-depth,0],[-depth,roof]],0xdad6c8,1.829)
    for(const k of [-1,1]){
      if(wing<0)b.sweep(tile,k<0?-width:half,k<0?-half:width,[[-wing,0],[-wing,roof]],0xecebe2,1.829)
      for(const d of corners){
        const end=width+5.182
        const a=k<0?-end:width,z=k<0?-width:end
        b.sweep('cement',a,z,[[-d-1.067,0],[-d+1.067,0]],0x938d83,1.829)
        for(const x of [-d-1.067,-d+1.067])
          b.sweep(tile,a,z,[[x,0],[x,5.584]],0xf0ece0,1.829)
        b.box('cement',k*end,-d,2.807,2.135,5.628,.079,0xefe8df)
        b.rod('strip',b.coord(k*width,-d,2.65),b.coord(k*end,-d,5.14),.061,0xfff5df)
        streetSteps(b,k*end,-d,k)
      }
    }
  })
}
