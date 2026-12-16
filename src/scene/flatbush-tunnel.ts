// Brighton has its own tunnel under St Felix St. The centre pair appears
// inside the IRT here, separated by concrete rather than turnout rails.
import type {Course} from '../course.ts'
import {flatbushSite,flatbushAt,brightonJoin,brightonExit,easternJoin} from '../nyc-flatbush.ts'
import {railElevation} from '../nyc-trackwork.ts'
import type {Batch} from './geometry.ts'
import {irtBore} from './irt-bore.ts'

export function flatbushCuts(c:Course,a:number,z:number,cuts:number[]){
  const q=flatbushSite(c)
  if(!q)return
  for(const s of [brightonJoin,brightonExit,q.plaza+275,easternJoin,q.z-12]){
    const d=q.d+s*q.k
    if(d>a&&d<z)cuts.push(d)
  }
}
export function flatbushBores(b:Batch,a:number,z:number,tracks:(d:number)=>number[]){
  const c=b.course,mid=(a+z)/2,q=flatbushAt(c,mid)
  if(!q)return false
  const s=(mid-q.d)*q.k
  if(s>=q.plaza+275&&s<easternJoin)return false
  const n=tracks(mid).length
  const at=(i:number)=>(d:number)=>tracks(d)[i]
  const tunnel=(i:number,j=i)=>b.grade(d=>railElevation(c,d,i,mid),()=>{
    irtBore(b,a,z,at(i),at(j),i!==j)
  })
  const web=(atD:number,i:number,j:number,shadow=false)=>{
    if(atD<a||atD>=z)return
    const x=tracks(atD)[i],y=tracks(atD)[j],width=x-y-3.79
    if(width>.02)b.box(shadow?'rubber':'liner',atD,(x+y)/2,2.126,width,5.225,.097,shadow?0x1a1510:0x766556)
  }
  if(s<q.bergen){
    // The two IRT pairs fan apart to make space for Brighton's ascent.
    for(const i of [0,n-2])tunnel(i,i+1)
    web(q.d+q.k*(q.a+.068),1,2)
  }else{
    // Under the BMT's 7 Av platforms E2 and E3 still flank the Brighton
    // tunnel. They do not come together until after Grand Army Plaza.
    for(let i=0;i<n;i++)if(n!==6||i!==2&&i!==3)tunnel(i)
    if(s>=easternJoin){
      web(q.d+q.k*(q.z-.062),0,1)
      web(q.d+q.k*(q.z-.062),2,3)
    }else if(n===2){
      if(q.express)web(q.d+q.k*(q.plaza+274.92),0,1)
      else{
        const station=c.nearestScenery(q.d+q.k*q.plaza)
        for(const k of [-1,1])web(station.d+k*(station.half+.07),0,1)
      }
    }
  }
  if(n===6){
    tunnel(2,3)
    for(const u of [brightonJoin+.084,brightonExit-.084]){
      const d=q.d+u*q.k
      if(d>=a&&d<z){
        const row=tracks(d)
        b.box('rubber',d,(row[2]+row[3])/2,railElevation(c,d,2)+2.12,row[2]-row[3]+3.81,5.24,.091,0x110f0c)
      }
    }
  }
  return true
}
