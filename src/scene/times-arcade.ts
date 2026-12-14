// 41st Street paid passage. Distance follows grid east even for a
// northbound player or a player standing on the Broadway alignment.
import {HALF,type Batch} from './geometry.ts'
import {porcelain} from './bmt-ceramic.ts'
import {east,passageHeight,passageWidth,street,west,type Layout} from './times-plan.ts'
import {passageSigns} from './times-signs.ts'

const cream=0xd7d2bc,age=0xa5a089,brass=0x635d4e
export function arcade(state:Layout,b:Batch){
  const tile=porcelain(b),axis=street(0),w=passageWidth*.5
  b.onRail(u=>state.frame(axis,u),()=>{
    const level=passageHeight
    const corners=[west,-218,-143,east]
    // Cast concrete trough, painted I-beams, striated non-slip paving,
    // two continuous ribbons of light and the dark pipe run along the
    // south wall. All share the same crest and landing coordinates.
    b.grade(level,()=>{
      for(let i=1;i<corners.length;i++){
        const a=corners[i-1],z=corners[i],pitch=Math.atan2(level(z)-level(a),z-a)
        b.sweep(tile,a,z,[[-w,0],[w,0]],0xb2ac9e,3.6576)
        b.sweep('cement',a,z,[[-w,2.96],[w,2.96]],0xb7b398,1.829)
        for(const k of [-1,1]){
          const x=w*k
          b.sweep(tile,a,z,[[x,0,.53],[x,1.333,1.15],[x,2.96,.61]],0xfffaef,1.8288)
          b.sweep('base',a,z,[[x-k*.023,.009],[x-k*.023,.226],[x,.246]],brass)
          b.sweep('paint',a,z,[[x-k*.025,2.442],[x-k*.025,2.527]],0x958b64)
          b.sweep('paint',a,z,[[x-k*.024,2.528],[x-k*.024,2.552]],0x555046)
          for(const u of [.12,.312,.351]){
            const p=x-k*u
            b.sweep('paint',a,z,[[p,.004],[p-k*(u===.12?.162:.023),.004]],0x696257)
          }
          if(i!==2){
            const rail=x-k*.149
            for(const h of [.695,.926])b.pipe('steel',a,z,rail,h,.027,0xb4b3a8)
            for(let d=a+.35;d<z;d+=1.524){
              b.box('steel',d,x-k*.081,.699,.163,.044,.039,age)
              b.box('steel',d,rail,.789,.043,.266,.048,0x9e9f97)
            }
          }
          const tx=k*1.688
          b.sweep('column',a,z,[[tx-.148,2.657],[tx-.148,2.528],[tx+.148,2.528],[tx+.148,2.657]],0x5a584f)
          for(let d=a;d<z-.09;d+=1.524){
            const len=Math.min(1.524,z-d),u=d+len/2
            for(const s of [-1,1])b.box('lamp',u,tx+.061*s,2.515,.093,.046,
              (len-.038)/Math.cos(pitch),Math.sin(d)>.815?0xffe8bc:0xfff8e4,0,pitch)
            b.face('reflection',u,tx,2.478,.578,len,0,0xfff4cf,HALF+pitch)
          }
          for(const j of [0,1,2]){
            const t=x-k*(.142+j*.139)
            b.pipe('column',a,z,t,2.558,.044,j===1?0x5b594e:0x3d3c39)
          }
        }
      }
      for(let i=0;;i++){
        const u=-245.573+i*1.524
        if(u>east-.078)break
        const paint=i%11===5?0xcac4a9:cream
        b.box('column',u,0,2.819,passageWidth,.281,.045,paint)
        for(const h of [2.696,2.932])b.box('column',u,0,h,passageWidth,.054,.188,paint)
        for(const k of [-1,1]){
          const end=k*(w-.35)
          b.box('column',u,end,2.489,.657,.067,.117,brass)
          b.box('steel',u,end-k*.219,2.674,.054,.344,.066,age)
          b.box('steel',u,k*1.688,2.588,.341,.149,.066,0x49473e)
          if(i%5===0){
            b.box('column',u,k*(w-.032),1.327,.055,2.244,.067,0xc2beae)
            b.box('paint',u+.11,k*(w-.037),2.17,.011,.072,.179,0x787266)
          }
        }
      }
    })
    const same=(u:number)=>u
    passageSigns(b,same,v=>-v,level,1,state.main.id)
  })
}
