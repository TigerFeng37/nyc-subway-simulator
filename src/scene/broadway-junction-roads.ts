import {weatheredRail} from './rail-oxide.ts'
import {platformRailUse} from '../nyc-rail-use.ts'
import {forkRail} from '../nyc-canarsie-fork.ts'
import {section,trackOffsets} from '../union.ts'
import type {JLine} from './broadway-junction-plan.ts'
import {interval} from './tunnels.ts'
import {approaches} from './atlas-stacked.ts'
import {railsAt} from './way.ts'
import {forkViaduct} from './canarsie-viaduct.ts'

// Extend the satellite roads to the same marks as the moving trains.
// Float every rail on its own stringers. Keep the distant trackage
// inexpensive and retain detailed running faces at the platforms.
export function satelliteRoads(line:JLine){
  const {st,id,batch:b}=line
  if(id==='A51')return approaches(line.ctx[0])
  const c=b.course,{a,z,rails}=section(st)
  const ab=a-220,ze=z+220
  const support=0x41584f
  for(const [i,x] of rails.entries()){
    const power=i===0?1:-1
    const offset=(d:number)=>trackOffsets(c,d,st)[i]
    const use=platformRailUse(id,i,rails.length,c.dir)
    const platform=()=>railsAt(b,a,z,false,true,true,()=>x,power,false,use)
    if(id==='L22'&&i===1)b.onRail(d=>forkRail(c,d,c.dir>0),()=>railsAt(b,a,z,false,true,true,()=>0,power))
    else platform()
    for(const [lo,hi] of [[ab,a],[z,ze]]){
      const split=id==='L22'&&lo===z
      const build=()=>{
        const pos=split?()=>0:offset
        for(const s of [-1,1]){
          const r=s*.7515
          b.sweep(use==='running'?'steel':weatheredRail(b.kit),lo,hi,[[r-.052,-.161],[r-.036,0],[r+.036,0],[r+.052,-.161]],
            use==='running'?0xb1997e:0xffffff,1,2.759,pos)
          if(!split)b.sweep('column',lo,hi,[[r-.146,-.342],[r+.146,-.342],
            [r+.146,-1.067],[r-.146,-1.067],[r-.146,-.342]],support,1,3.18,pos)
          if(s===power)b.sweep('steel',lo,hi,[[1.115*s,.115],[1.364*s,.115],[1.364*s,.189],[1.115*s,.189]],0x685a49,1,2.84,pos)
        }
        interval(lo,hi,.61,d=>b.box('sleeper',d,pos(d),-.255,2.75,.171,.215,0x53483d))
        if(i!==1||id!=='L22'||split)return
        interval(lo,hi,13.716,d=>{
          const r=offset(d)
          const w=-r+4.73
          b.box('column',d,r/2,-1.072,w,.548,.467,support)
          const h=b.frame(d).y-b.frame(st.d).y+15.83
          for(const s of [-1,1])b.box('column',d,r/2+s*(w*.5-.773),-h/2,.437,h-.72,.415,support)
        })
      }
      if(split&&i===1)b.onRail(d=>forkRail(c,d,c.dir>0),build)
      else build()
    }
  }
  if(id==='L22')forkViaduct(b,z,ze)
  for(const [lo,hi] of id==='L22'?[[ab,a]]:[[ab,a],[z,ze]]){
    const lanes=(d:number)=>trackOffsets(c,d,st)
    for(const k of [-1,1]){
      const edge=(d:number)=>(k>0?0:lanes(d).at(-1)!)+k*2.216
      b.sweep('sleeper',lo,hi,[[0,-.088],[-k*.784,-.088],[-k*.784,-.188],[0,-.188]],0x695d4f,1,2.639,edge)
      for(const h of [.531,1.089])b.sweep('column',lo,hi,[[0,h],[.065,h],[.065,h+.056],[0,h+.056]],support,1,2.971,edge)
      interval(lo,hi,1.829,d=>b.box('column',d,edge(d),.432,.052,1.317,.054,support))
    }
    if(id==='J27')interval(lo,hi,13.716,d=>{
      const r=lanes(d).at(-1)!
      b.box('column',d,r/2,-1.115,-r+4.765,.529,.446,support)
      for(const x of [1.403,r-1.403])b.box('column',d,x,-5.716,.426,9.583,.414,support)
    })
  }
}
