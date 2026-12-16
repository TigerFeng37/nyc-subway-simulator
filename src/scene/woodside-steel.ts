import type {Layout} from './hub-plan.ts'
import type {Batch} from './geometry.ts'
import {run,box} from './hub-room.ts'
import {girder,across} from './outdoor-members.ts'
import {tubes,column,brace} from './willets-point-steel.ts'
import {green,teal,steel} from './corona-plan.ts'
import {lirr,curb,hall,west,east,north,south,tracks} from './woodside-plan.ts'

// Clip the floor beams in the LIRR frame against the four sides of the
// skew bridge. Leave the wells over A, B and C open for the upper stairs.
function limits(x:number){
  const a=Math.max((west-lirr.v+x*lirr.s)/lirr.c,(north-x*lirr.c)/lirr.s)
  const z=Math.min((east-lirr.v+x*lirr.s)/lirr.c,(south-x*lirr.c)/lirr.s)
  return [a+.084,z-.084]
}
function supports(state:Layout,b:Batch){
  const top=hall.h-lirr.h-.327,base=curb.h-lirr.h
  for(const x of [-6.113,6.017,14.547]){
    const [a,z]=limits(x)
    girder(b,a,z,x,top-.309,.412,.582,green)
    for(let i=0;i<=3;i++){
      const d=a+1.543+i*(z-a-3.086)/3
      column(b,d,x,-1.694,top+1.105,true,.326)
      for(const k of [-1,1]){
        b.box('column',d,x,top-.457,.563,.14,.537,teal)
        b.rod('paint',b.coord(d,x,top-1.404),b.coord(d+k*1.305,x,top-.478),.09,green,.128)
        b.box('column',d+k*.123,x,top-.247,.356,.469,.041,teal)
      }
    }
  }
  for(const x of [-13.619,.094,22.38]){
    const [a,z]=limits(x)
    for(let d=x<0?-5.13:x>5?-25.919:-10.81;d<z-.531;d+=9.144){
      if(d<a||d<-2.35&&Math.abs(x)<5)continue
      column(b,d,x,0,top,true,.232)
      for(const k of [-1,1])brace(b,d,x,top,k*.971,green)
      state.blocks.push(box(lirr,d-.152,d+.152,x-.152,x+.152))
    }
  }
  for(const x of [-10.737,-8.261,-3.916,-1.714,1.742,3.912,8.208,10.269,12.46,16.766,19.083]){
    const [a,z]=limits(x)
    if(z<=a)continue
    girder(b,a,z,x,top-.138,.174,.276,teal)
    if(Math.abs(x)<3||x>18||x<-9)tubes(b,a,z,x,top-.328)
    for(let d=a+.469;d<z-.063;d+=1.529)b.box('column',d,x,top-.137,.221,.294,.048,green)
    b.pipe('steel',a,z,x+.195,top-.078,.044,steel)
  }
  // The outside steel descends all the way to the Roosevelt sidewalk.
  for(const [d,x] of [[-40.34,24.228],[-25.113,24.232],[-13,-17.263],[.432,-16.863]]){
    column(b,d,x,base,top-base,true,.409)
    for(const k of [-1,1])brace(b,d,x,top,k*1.593,teal)
  }
}

function gantry(b:Batch,d:number){
  const zinc=0x8f9489,iron=0x493e34
  const left=-13.773,right=22.672,y=5.473
  for(const x of [left,right])for(const k of [-1,1]){
    b.box('column',d+k*.36,x,y*.5,.129,y,.14,iron)
    for(let j=0;j<8;j++){
      const a=b.coord(d+k*.36,x,y*j/8),z=b.coord(d-k*.36,x,y*(j+1)/8)
      b.rod('steel',a,z,.027,zinc,.044)
    }
  }
  for(const k of [-1,1]){
    for(const h of [y-.961,y])across(b,d+k*.338,left,right,h,.158,.171,zinc)
    const count=38
    for(let j=0;j<count;j++){
      const a=left+j*(right-left)/count,z=a+(right-left)/count
      b.rod('steel',b.coord(d+k*.334,a,y-(j%2?.91:0)),
        b.coord(d+k*.334,z,y-(j%2?0:.91)),.038,zinc,.061)
    }
  }
  for(const [i,x] of tracks.entries()){
    b.box('column',d,x,y-.873,.731,1.627,.468,iron)
    for(const k of [-1,1]){
      b.box('rubber',d+k*.238,x,y-.889,.643,1.591,.123,0x141819)
      for(let j=0;j<3;j++){
        const h=y-.366-j*.554,on=(j===2&&i!==2)||(j===0&&i===2)
        b.box('column',d+k*.435,x,h+.159,.459,.101,.414,0x343a36)
        b.rod(on?'light':'rubber',b.coord(d+k*.237,x,h-.036),b.coord(d+k*.391,x,h-.035),
          .144,on?(j===0?0x76d499:0xe84942):0x211e19)
      }
    }
  }
}

export function woodsideSteel(state:Layout,b:Batch){
  run(state,b,lirr,()=>{
    supports(state,b)
    gantry(b,-107.423)
    gantry(b,148.319)
  })
}
