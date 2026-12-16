import type {Batch} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {blade,box,run} from './hub-room.ts'
import {entranceFace,plate,exitSign} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {column,flight,guard,slab,tubes} from './willets-point-steel.ts'
import {pavement,plaza,mezz,hall,flank,porch,entry,streetStair,outer,green,paint,
  black,citi,steel} from './willets-point-plan.ts'
import {gates} from './willets-point-fares.ts'

export const height=mezz.h-pavement.h,runLength=Math.round(height/.33)*.568+1.16
export const foot=-porch-runLength
const red=0xa64f47

function sign(b:Batch){
  return plate(b,'willets-subway-entrance',1408,218,entranceFace('Mets–Willets Point|Station','7'))
}

// The low, red standing-seam hood over the broad stair is visible down
// the center of the fan plaza from the ballpark's rotunda.
function main(state:Layout,b:Batch){
  const l=entry-streetStair/2,r=entry+streetStair/2
  const low=foot-1.091,high=-porch+.21
  state.rooms.push(box(plaza,foot-13.36,foot+.277,l-5.373,r+6.71))
  state.rooms.push(box(plaza,foot-.492,foot+.468,l,r))
  state.rooms.push(box(hall,-porch-.297,-porch+.624,l,r))
  flight(state,b,plaza,foot,-porch,entry,streetStair,0,height,9,true,0x77746c)
  run(state,b,plaza,()=>{
    const eave=3.538,top=height+3.815,rise=top-eave
    slab(b,low,high,l-.596,r+.596,eave,.143,red,rise,'paint')
    for(let i=0;i<=39;i++){
      const x=l-.543+(streetStair+1.086)*i/39
      slab(b,low,high,x-.024,x+.024,eave+.058,.065,0xb66151,rise,'paint')
    }
    for(const edge of [l,r]){
      slab(b,low,high,edge-.166,edge+.166,eave-.121,.266,green,rise,'column')
      for(const v of [0,.48,.927]){
        const h=eave+rise*v,d=low+(high-low)*v
        column(b,d,edge,0,h-.398,true,.24)
        state.blocks.push(box(plaza,d-.13,d+.13,edge-.144,edge+.144))
      }
    }
    for(const t of [0,.17,.335,.5,.666,.827,.971]){
      const h=eave+rise*t,d=low+(high-low)*t
      b.box('column',d,entry,h-.295,streetStair+1.073,.243,.173,paint)
      for(const v of [-1,0,1])b.box('lamp',d+.029,entry+v*5.81,h-.431,2.39,.041,.131,0xfff4de)
    }
    for(const v of [3,6]){
      const x=l+v*streetStair/9
      column(b,low+.171,x,0,eave-.271,true)
      slab(b,low,high,x-.122,x+.122,eave-.151,.279,paint,rise,'column')
      state.blocks.push(box(plaza,low,low+.307,x-.142,x+.142))
    }
    blade(b,low-.124,entry,eave-.314,3.4,sign(b),exitSign(b,citi))
    for(const d of [foot,foot+runLength/2,-porch]){
      const h=d===foot?0:d===-porch?height:height/2
      b.box('paint',d-.048,entry,h+.007,streetStair,.022,.121,0xd5b84a)
    }
  })
}

// S2, the smaller black barred entrance under the west ramp. Its fan
// plaza and the broad entrance share a continuous paved apron.
function west(state:Layout,b:Batch){
  const south=-13.271,head=-flank,end=head-runLength
  const width=8*.3048
  state.rooms.push(box(mezz,head-.236,head+.443,south-width*.5,south+width*.5))
  state.rooms.push(box(pavement,end-3.53,end+.284,south-2.712,south+1.436))
  state.rooms.push(box(pavement,end-3.53,end+.14,foot-1.053,south-2.13))
  state.rooms.push(box(pavement,end-.59,-5.474,foot-1.88,foot-.07))
  flight(state,b,pavement,end,head,south,width,0,height,1,true)
  run(state,b,pavement,()=>{
    const x=-18.417,d=end-1.682
    slab(b,d-2.41,d+2.41,x-2.577,x+2.577,3.124,.149,red)
    for(const k of [-1,1]){
      slab(b,d+(k<0?-2.404:0),d+(k>0?2.404:0),x-2.568,x+2.568,3.211+(k<0?0:.527),.112,red,-k*.527)
      for(const j of [-1,1])column(b,d+j*2.152,x+k*2.302,0,2.986,false,.175)
    }
    for(const edge of [d-1.912,d+1.909]){
      b.box('column',edge,x,2.806,4.806,.328,.155,black)
      for(let j=0;j<=32;j++)b.box('column',edge,x-2.343+j*.148,1.381,.033,2.762,.04,black)
    }
    guard(b,end-3.463,head,south+width/2,0,0,true,paint)
  })
  run(state,b,plaza,()=>{
    gates(state,b,plaza,-18.716,-end+1.683,3,3.079,1,'Subway')
  })
}

function south(state:Layout,b:Batch){
  const x=16.924,w=12.75*.3048,end=outer+runLength
  state.rooms.push(box(hall,outer-.664,outer+.292,x-w/2,x+w/2))
  state.rooms.push(box(plaza,end-.241,end+4.96,x-w/2-1.471,x+w/2+1.112))
  flight(state,b,plaza,outer,end,x,w,height,-height,2,true)
  run(state,b,plaza,()=>{
    const l=x-w*.5-.119,r=x+w*.5+.119
    for(const edge of [l,r]){
      slab(b,outer,end+.481,edge-.131,edge+.131,height+3.521,.269,green,-height,'column')
      column(b,end,edge,0,3.31)
    }
    slab(b,outer,end+.481,l-.206,r+.206,height+3.636,.155,red,-height,'paint')
    blade(b,end+.277,x,3.396,2.861,wayfinding(b,'Exit Roosevelt Av'),sign(b))
    tubes(b,end,end+.336,x,3.178)
  })
}

export function fanPlaza(state:Layout,b:Batch){
  main(state,b);west(state,b);south(state,b)
  run(state,b,pavement,()=>{
    // A thin surface lets the surrounding trees, paving and survey
    // details of the ballpark remain in the same vertical datum.
    slab(b,-24.282,14.163,foot-13.372,-12.152,.046,.121,0xa89f8d)
    slab(b,-20.441,-13.257,14.87,outer+runLength+5.172,-.004,.098,0x9d9686)
    for(let j=0;j<18;j++){
      const d=-23.417+2.089*j
      b.box('paint',d,-28.571,.047,32.71,.009,.021,0x827b70)
    }
    for(const k of [-1,1]){
      for(let i=0;i<4;i++){
        const x=foot-2.269-i*2.52,d=-entry+(streetStair/2+.97)*k
        b.pole('column',d,x,.491,.114,.983,black)
        b.pole('steel',d,x,.782,.118,.061,steel)
        state.blocks.push(box(pavement,d-.116,d+.116,x-.117,x+.117))
      }
    }
  })
  return [{axis:pavement,a:-17.089,z:11.445,lanes:[foot-3.99,foot-7.873],spacing:9.1}]
}
