// Stainless column jackets, clip angles, cross girders and lines of
// chilled water pipes in the paid hall. All are fitted around the wells.
import {avenue,inside,type Layout} from './hub-plan.ts'
import {box,run,type XY} from './hub-room.ts'
import type {Batch} from './geometry.ts'

export function heraldTrim(state:Layout,b:Batch,h:number,lower:XY[],y:number,upper?:XY[]){
  const axis=avenue(h),outline=upper??lower
  const left=(v:number)=>{
    const [[l,z],[u,a]]=outline
    if(upper)return v<z?l+(u-l)*(v-z)/(a-z):l+(outline.at(-1)![0]-l)*(v-z)/(113.201-z)
    return v>z?l:l+(u-l)*(v-z)/(a-z)
  }
  const clear=(u:number,v:number,pad:number)=>!state.blocks.some(q=>inside(q,{u,v,h},pad))
  run(state,b,axis,()=>{
    const base=upper?-10.46:13.919
    for(let d=base;d<110;d+=6.096){
      const l=left(d)+.4,r=d<4?7.63:14.37
      let start=l
      function beam(z:number){
        const w=z-start
        if(w<.747)return
        const x=(z+start)/2
        b.box('column',d,x,y-.083,w,.157,.046,0x4e473c)
        b.box('steel',d,x,y-.158,w,.027,.213,0x493e33)
        for(const u of [start+.34,z-.34])b.box('steel',d,u,y-.196,.121,.081,.256,0x68645c)
      }
      for(let u=l;u<r;u+=.173)if(!clear(u,d,.274)){
        beam(u);start=u+.173
      }
      beam(r)
      for(let x=-32.637;x<r-1.1;x+=6.096){
        if(x<l+.79||!clear(x,d,2.218))continue
        // Keep the ramp switchback and the transverse lift aisle open.
        if(!upper&&Math.abs(x)<4.39&&d>56&&d<66)continue
        if(upper&&Math.abs(x)<8.81&&d>97&&d<101)continue
        if(upper&&x>8&&d<45)continue
        const shiny=!!upper&&x<5
        const pad=shiny?.255:.191
        state.blocks.push(box(axis,d-pad,d+pad,x-pad,x+pad))
        if(shiny){
          b.pole('chrome',d,x,y/2,.254,y,0xcccdc9)
          b.pole('steel',d,x,.153,.269,.306,0x656058)
          for(const v of [.319,1.228,2.454,y-.33])b.pole('steel',d,x,v,.259,.015,0x534e45)
          b.pole('steel',d,x,y-.238,.276,.128,0x9c9a8e)
        }else{
          b.box('column',d,x,y/2,.33,y,.348,0x543f3a)
          for(const k of [-1,1])b.box('column',d+k*.182,x,y/2,.382,y,.023,0x6d4b44)
          b.box('steel',d,x,.082,.416,.164,.426,0x3b3730)
        }
        b.box('steel',d,x,y-.154,.575,.301,.506,0x51473f)
      }
    }
    for(const x of [-13.663,13.628]){
      const a=x<0?63.93:11.509,z=112.23
      for(let i=0;i<4;i++)b.pipe('steel',a,z,x+i*.125,y-.237,i?.041:.074,i===2?0x923a29:0x898478)
      for(let d=a;d<z;d+=3.048)b.box('steel',d,x+.169,y-.327,.729,.039,.076,0x565350)
    }
  })
}
