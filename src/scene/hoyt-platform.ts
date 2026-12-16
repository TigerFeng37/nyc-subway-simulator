// The outside islands retain stair remnants and equipment rooms. Their
// bare coping and dim suspended signs run beside the Court Street roads.
// Neither island participates in boarding or the mezzanine walk graph.
import {HALF,random} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Remnant} from './nyc-remnants.ts'
import {postPair} from './nyc-sign-placement.ts'
import {porcelain} from './bmt-ceramic.ts'
import {caption,hatching} from './hoyt-ceramic.ts'
import {formerStair} from './hoyt-stairs.ts'
import {tiledPier,upright} from './hoyt-supports.ts'
import {peeling} from './hoyt-walls.ts'

export {hoytColumn} from './hoyt-supports.ts'
export {hoytWall} from './hoyt-walls.ts'

const bay=4.572,iron=0x343335

// A shallow black retaining wall separates the G roads. The gap above
// the rail lets riders see both service islands across the middle pair.
function crosstown({b,plan,y,north,deck}:BayContext){
  const {rails,a,z}=plan,x=(rails[2]+rails[3])/2
  const key=hatching(b)
  b.sweep('column',a,z,[[x-.186,y-.203],[x-.186,y-.454],[x+.186,y-.454],[x+.186,y-.203]],iron)
  b.sweep('column',a,z,[[x-.185,1.834],[x-.185,2.105],[x+.185,2.105],[x+.185,1.834]],0x393636)
  for(let i=-21;i<=21;i++){
    const d=deck.d+north*i*bay
    b.box('column',d,x,(y-.382)/2,.246,y+.382,.297,iron)
    b.box('column',d,x,y-.516,.347,.256,.621,iron)
    b.box('cement',d,x,.012,.471,.812,.471,0x756d61)
    const length=bay-.287
    if(i%3===1||i%3===-1||i===21)continue
    const u=d+bay*.5*north
    b.box('column',u,x,.747,.222,2.231,length,0x403e3b)
    for(const k of [-1,1]){
      b.face(key,u,x+k*.123,1.516,length-.112,.209,k*HALF,0xbcb4a8)
      b.box('column',u,x+k*.117,.751,.038,2.131,.022,0x272629)
    }
  }
}

// A white enclosure preserves a diagonal scar where the stair met the
// glazed south-side wall. Show the exposed setting bed tile by tile.
function room(ctx:BayContext,d:number,x:number,s:number,tower=false){
  const {b,y,f,north}=ctx,h=y-f,tile=porcelain(b),w=tower?4.676:3.956
  const length=tower?10.058:9.372
  const wall=x-s*w/2
  b.box('liner',d,x,f+h/2,w-.04,h,length-.03,0x7c7565)
  for(const k of [-1,1]){
    const a=d-length/2,z=d+length/2,u=x+k*w/2
    b.sweep(tile,a,z,[[u,f+.147,.742],[u,f+1.853],[u,y,.697]],0xf4f0e5,1.8288)
    b.ribbon(tile,0xf0e9da,1,(t,j)=>[b.coord(d+k*length/2,x+(t-.5)*w,j?y:f),t*w/1.8288,j*h/1.8288])
    const v=d+k*(length/2+.039)
    b.box('steel',v,x,f+1.134,1.787,2.268,.062,0x726f66)
    for(const j of [-1,1]){
      const leaf=x+.411*j
      b.box('base',v+k*.047,leaf,f+1.116,.803,2.216,.062,0x9c998d)
      b.box('steel',v+k*.083,leaf-j*.305,f+1.104,.081,.229,.052,0x706e65)
      for(let i=0;i<9;i++)b.box('column',v+k*.082,leaf,f+.179+i*.048,.526,.022,.016,0x423f39)
    }
  }
  b.box('cement',d,x,f+.079,w+.048,.158,length+.095,0x7e786f)
  if(tower){
    const u=wall-s*.052
    b.box('column',d,u,f+1.964,.104,1.414,length-.78,0x555550)
    for(let i=-3;i<=3;i++){
      const v=d+1.322*i
      b.box('rubber',v,u-s*.07,f+1.972,.064,1.243,1.242,i%3?0x30444b:0x3f5156)
      b.box('glass',v,u-s*.117,f+1.972,.037,1.191,1.193,0x869da0)
      b.box('steel',v,u-s*.14,f+2.269,.038,.061,1.245,0x736f64)
    }
    b.box('steel',d,u-s*.093,f+1.187,.337,.148,length-.603,0x746e64)
  }else{
    const rng=random(468)
    for(let i=0;i<28;i++){
      const v=d+north*(i-14)*.1524
      const high=Math.floor(i*.593+2)
      const low=Math.max(0,Math.floor(i*.448)-Math.floor(3*rng()))
      const lo=y-high*.1524,hi=y-low*.1524
      b.sweep(tile,v-.0762,v+.0762,[[wall-s*.014,lo,.872],[wall-s*.014,hi]],0xb3a08b,1.8288)
    }
  }
}

function brackets(ctx:BayContext,a:number,z:number,x:number,s:number){
  const {b,f,y}=ctx
  b.sweep('column',a,z,[[x-.186,y-.21],[x-.186,y-.451],[x+.186,y-.451],[x+.186,y-.21]],iron)
  for(const v of [.11,.212])b.pipe('column',a,z,x+s*(.229+v),y-.512,.042,0x554b41)
  for(let d=a+.985;d<z-.571;d+=3.048){
    b.box('steel',d,x+s*.248,y-.526,.718,.031,.068,0x5e574d)
    b.box('column',d,x+s*.508,y-.369,.047,.311,.042,0x514941)
  }
  b.sweep('paint',a,z,[[x-s*.579,f+.004],[x-s*.468,f+.004]],0x987350)
}

export function hoytOuter(ctx:BayContext,q:Remnant){
  const {b,y,f,plan,deck,north}=ctx,{a,z,l,r}=q
  const x=(l+r)/2,s=x>(plan.left+plan.right)/2?1:-1
  const tiled=s*north<0,at=(offset:number)=>deck.d+north*offset
  const width=r-l
  const face=x-s*(width/2-1.131),rear=x+s*(width/2-1.057)
  const ceiling=peeling(b),early=caption(b,true)
  if(!tiled)crosstown(ctx)
  const beam=x-s*(width/2+1.642)
  b.sweep(ceiling,a,z,[[beam-1.695,y-.087],[beam+1.695,y-.087]],0xd8d3ce,5.389,1.524)
  b.sweep('cement',a,z,[[l,y-.083,.54],[x,y-.082,.806],[r,y-.083,.611]],0xd5d0c2,1.8288)
  for(const u of [face,rear])brackets(ctx,a,z,u,s)
  const rooms=[-42.672,-13.716,16.764,45.72]
  if(tiled){
    for(const v of rooms)room(ctx,at(v),x,s)
    room(ctx,at(-82.296),x,s,true)
  }else{
    formerStair(ctx,at(75.89),x,-north,true)
    formerStair(ctx,at(37.204),x,-north,false)
    formerStair(ctx,at(14.191),x,-north,false)
    formerStair(ctx,at(-7.124),x,north,false)
  }
  for(let i=-20;i<=20;i++){
    const d=at(i*bay)
    if(tiled&&i<-16)continue
    for(const u of [face,rear]){
      if(tiled){
        tiledPier(b,d,u,f,y-.35,.6096,0x756f64)
        if(i%2===0){
          postPair(b,early,d,u,f+1.721,.61,.376,.235)
          b.face(early,d,u-s*.321,f+1.721,.367,.231,-s*HALF)
        }
      }else{
        upright(b,d,u,f,y-.32,.334,0x31594d)
        if(i%2===0)postPair(b,deck.panels.pole,d,u,f+1.747,.335,.315,.315)
      }
    }
    const start=at(i*bay+bay*.5),light=face+s*.646
    b.box('steel',start,light,y-.437,.178,.079,1.34,iron)
    if(i%3===1||i%4===0)
      b.box('lamp',start,light,y-.493,.114,.041,1.208,0xe0dccd)
    if(i%5!==0||i===20||tiled&&rooms.some(v=>Math.abs(v-(i+.5)*bay)<5.72))continue
    const side=face-s*.264,level=y-.802
    b.box('rubber',start,side,level,.059,.439,3.273,0x202020)
    for(const k of [-1,1]){
      b.box('steel',start+k*1.183,side,y-.387,.051,.757,.048,iron)
      b.face(deck.panels.name,start,side+k*.035,level,3.225,.408,k*HALF)
    }
  }
}
