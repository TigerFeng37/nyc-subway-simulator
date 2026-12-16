import {platformHelpPoint} from './nyc-help-points.ts'
import {PI} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Line} from './hub-plan.ts'
import {boardingArea,gateArrow} from './union-signs.ts'
import {header} from './atlas-stack-stairs.ts'
import {reveal} from './atlas-service-stairs.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {porcelain} from './bmt-ceramic.ts'
import {parkStructure} from './park-place-steel.ts'
import {woodBench,litterBin} from './nyc-furniture.ts'
import {registerSeats} from './commuter-platform.ts'
import {flights,blue,iron,gallery,roof,shaftDepth,shaftWidth,shaftEnd,title,top} from './chambers-irt-plan.ts'

export function chambersAccess(ctx:BayContext,line:Line){
  const {b,deck,f,y,north,labels,openings}=ctx
  const mid=(deck.left+deck.right)/2
  const up=deck.uptown
  const bank=accessBay(b,deck.d,mid,f,y,north,labels,blue,false,up,false,true)
  const direction=wayfinding(b,up?'Uptown & The Bronx':'Downtown & Brooklyn','123','',true)
  const upper={...ctx,f:f+gallery,y:f+gallery+roof}
  for(const [v,k] of flights){
    const mesh=v<0
    bank.stair(v,k,1.965,'',gallery,0,false,undefined,mesh?'grate':undefined)
    const o=bank.openings.at(-1)!
    openings.push(o)
    line.flights.push({ctx,o,from:0,to:gallery})
    header(ctx,o,gateArrow(b,title,0,false))
    header(upper,o,direction,true)
    reveal(ctx,o,y,upper.f)
    const toe=o.ascent!>0?o.a:o.z
    b.box('paint',toe-o.ascent!*.011,mid,f+.077,1.817,.152,.037,0xf1bd21)
  }
  const d=deck.d+north*(shaftEnd-shaftDepth/2)
  const o={a:d-shaftDepth/2,z:d+shaftDepth/2,l:mid-shaftWidth/2,r:mid+shaftWidth/2,
    opening:'up' as const,ascent:-north}
  openings.push(o)
  line.flights.push({ctx,o,from:0,to:top,lift:up?'EL337':'EL338'})
  const u=d+3.068*north
  b.box('column',u,mid,f+2.711,1.767,.361,.113,iron)
  for(const k of [-1,1]){
    b.face(boardingArea(b),u+k*.064,mid,f+2.711,1.718,.334,k>0?PI:0)
    b.box('column',u,mid+k*.669,f+3.097,.038,.714,.036,iron)
  }
}

// The west island has an enclosed room just before the two platforms
// separate toward Park Place and WTC. Preserve the full usable door line.
function tower(ctx:BayContext){
  const {b,deck,blocks,f,y,north}=ctx
  const mid=(deck.left+deck.right)/2
  const at=(v:number)=>deck.d+north*v
  const d=at(-59.436),half=4.069,r=.927
  b.box('base',d,mid,f+.512,2*r,1.024,half*2,0xacaba0)
  for(const k of [-1,1]){
    const x=mid+r*k
    b.sweep(porcelain(b),d-half,d+half,[[x+.013*k,f+.125],[x+.013*k,f+1.081]],0xe6ded6,1.8288)
    b.box('glass',d,x,f+1.755,.037,1.359,half*2,0x667067)
    b.box('column',d,x,(y+f+2.418)/2,.079,y-f-2.418,half*2,iron)
    b.box('column',d,x,f+.088,.067,.176,half*2,iron)
    for(let i=-4;i<=4;i++)b.box('column',d+half*i/4,x,f+1.743,.112,1.42,.061,iron)
    for(const h of [1.095,2.322])b.box('steel',d,x,f+h,.133,.084,half*2,iron)
    b.box('tile',d+k*half,mid,(f+y)/2,2*r,y-f,.092,0xcccbc1)
    b.box('column',d+k*(half+.062),mid,f+1.061,1.037,2.122,.042,iron)
    b.box('paint',d+k*(half+.088),mid,f+1.037,.971,2.074,.026,0x70716c)
    b.box('rubber',d+k*(half+.12),mid,f+1.545,.522,.566,.022,0x272931)
    b.box('steel',d+k*(half+.135),mid+.348,f+.982,.168,.031,.069,0xc2c2bb)
    b.box('strip',d+k*2.041,mid,f+2.477,.253,.047,2.632,0xffe7b7)
    for(let i=0;i<3;i++){
      const v=d+k*(.734+1.182*i)
      b.box('column',v,mid,f+1.372,.097,.391,.703,iron)
      b.box('lamp',v,mid+k*.054,f+1.377,.021,.329,.663,i%2?0x7ca09c:0x91a2b1)
    }
  }
  blocks.push({a:d-half-.145,z:d+half+.145,l:mid-r-.046,r:mid+r+.046})
  const a=Math.min(at(-77.79),at(-64.029)),z=Math.max(at(-77.79),at(-64.029))
  b.box('base',(a+z)/2,mid,f+.014,.112,.029,z-a,0x434549)
  for(const h of [.562,1.03])b.pipe('steel',a,z,mid,f+h,.029,0xa1a299)
  for(let i=0;i<11;i++)b.pole('steel',a+(z-a)*i/10,mid,f+.526,.028,1.052,0xbcbcb5)
  blocks.push({a,z,l:mid-.048,r:mid+.048})
}

export function chambersStructure(ctx:BayContext){
  const {b,deck,north,f,y,blocks}=ctx
  const mid=(deck.left+deck.right)/2,at=(v:number)=>deck.d+north*v
  parkStructure(ctx)
  for(const v of [-44.999,-1.056,31.119,58.153]){
    const d=at(v)
    woodBench(b,d,mid,f,north)
    registerSeats(b,d,mid,north)
    blocks.push({a:d-1.283,z:d+1.283,l:mid-.37,r:mid+.37})
  }
  for(const v of [-50.763,41.191])platformHelpPoint(ctx,at(v))
  for(const v of [-3.419,26.819]){
    const d=at(v)
    litterBin(b,d,mid,f)
    blocks.push({a:d-.267,z:d+.267,l:mid-.267,r:mid+.267})
  }
  if(!deck.uptown)tower(ctx)
  // Diagonal lattice stringers over the exposed ends. The soffit
  // changes to lighter concrete below the central mezzanine.
  for(const s of [-1,1]){
    const x=mid+north*s*1.648
    b.pipe('base',deck.a,deck.z,x,y-.469,.042,s===(deck.uptown?-1:1)?0x9d3529:iron)
    for(let i=-17;i<=17;i++){
      const v=4.572*i,d=at(v)
      if(v>-40&&v<25)continue
      for(const h of [y-.115,y-.402])b.box('column',d,mid+s*.779,h,1.559,.033,.136,iron)
      for(let n=0;n<6;n++){
        const point=(j:number)=>b.coord(d,mid+s*.259*j,y-(j%2?.402:.115))
        b.rod('column',point(n),point(n+1),.033,iron,.069)
      }
    }
  }
}
