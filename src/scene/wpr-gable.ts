import type {Axis} from './outdoor-frame.ts'
import {member} from './outdoor-frame.ts'
import {depth,porch} from './wpr-ports.ts'
import {spruce,cream} from './wpr-plan.ts'

const cap=0x9c392e,highlight=0xc65d40,bronze=0x4a4736,light=0xd0b784
const base=3.498,rise=1.719,center=depth/2,hip=center+.594,wide=porch+.931

// A canted hip over each short side, with a matching underside. Standing
// seams stop at the hips rather than continuing across the triangular bays.
function roof(a:Axis){
  const {box,b,at}=a,top=base+rise
  const taper=wide-hip
  for(const k of [-1,1]){
    for(const side of [-1,1]){
      b.ribbon(side>0?'paint':'column',side>0?cap:cream,1,(t,i)=>{
        const x=(i?1:-1)*(wide-hip*t)*side*k
        return [at(center+(1-t)*hip*k,x,base+t*rise+(side<0?-.103:0)),x/1.524,t*3]
      })
      b.ribbon(side>0?'paint':'column',side>0?cap:cream,1,(t,i)=>{
        const d=(i?1:-1)*hip*(1-t)*-side*k
        return [at(center+d,k*(wide-hip*t),base+rise*t+(side<0?-.103:0)),d/1.524,t*3]
      })
      member(b,'column',at(center+k*hip,side*wide,base+.048),at(center,side*taper,top+.052),.103,.108,cap)
    }
    for(let i=-15;i<=15;i++){
      const x=i*.446,t=Math.min(1,(wide-Math.abs(x))/hip)
      member(b,'column',at(center+k*hip,x,base+.014),at(center+k*hip*(1-t),x,base+rise*t+.014),.039,.056,highlight)
    }
    for(let j=-9;j<=9;j++){
      const d=j*.449,t=1-Math.abs(d)/hip
      member(b,'column',at(center+d,k*wide,base+.021),at(center+d,k*(wide-hip*t),base+rise*t+.021),.034,.056,cap)
    }
    box('column',center+k*hip,0,base-.052,wide*2+.129,.226,.123,spruce)
    box('column',center,k*wide,base-.052,.132,.226,hip*2,spruce)
    box('paint',center+k*hip,0,base-.107,wide*2+.149,.062,.169,cream)
    box('paint',center,k*wide,base-.107,.188,.062,hip*2,cream)
  }
  box('paint',center,0,top+.087,taper*2+.13,.12,.209,cap)
  for(let j=-7;j<=7;j++){
    const x=j*.307,d=center
    const tall=Math.abs(j)===7
    const y=top+.117,h=tall?.553:.294
    b.rod('column',at(d,x,y),at(d,x,y+h),.031,bronze)
    for(const k of [-1,1])b.rod('column',at(d,x,y+.06),at(d,x+k*.089,y+h*.63),.027,bronze)
    box('column',d,x,y+h+.011,.097,.105,.094,bronze)
  }
}

// The projected bay has a small fan within its triangular gable. Its
// brackets are proud of the siding, with a recessed louver at the heel.
function fan({at,b,box}:Axis){
  const d=depth+.772,h=3.071
  box('paint',d-.43,0,.482,3.386,.966,.809,spruce)
  box('paint',d-.43,0,2.963,3.386,.411,.809,spruce)
  for(const k of [-1,1])box('column',d-.428,k*1.573,1.889,.243,1.898,.866,spruce)
  for(let i=-4;i<=4;i++){
    box('glass',d+.034,i*.328,1.914,.309,1.722,.047,0x8da3a4)
    box('column',d+.092,i*.328+.154,1.914,.056,1.812,.071,bronze)
  }
  for(const y of [.466,.954,2.206,2.892])box('column',d+.126,0,y,3.562,.127,.209,light)
  for(let j=-13;j<=13;j++){
    const x=j*.134,peak=h+1.257-.657*Math.abs(x)
    box('column',d+.093,x,(peak+h)/2,.142,peak-h,.144,spruce)
  }
  for(let j=-7;j<=7;j++){
    const t=j*1.478/7,y=h+1.012*Math.cos(t),x=1.15*Math.sin(t)
    member(b,'paint',at(d+.196,0,h),at(d+.196,x,y),.061,.068,light)
  }
  for(const k of [-1,1]){
    box('column',d-.227,k*1.531,1.563,.223,3.199,.621,spruce)
    member(b,'column',at(d-.75,k*1.355,-.916),at(d+.104,k*1.355,.076),.21,.23,spruce)
    member(b,'paint',at(d+.236,k*1.978,h-.047),at(d+.236,0,h+1.319),.148,.173,light)
    member(b,'paint',at(d-.403,k*1.978,h+.044),at(d-.403,0,h+1.424),1.272,.176,cap)
  }
  box('column',d+.153,0,h-.027,3.915,.14,.29,spruce)
  b.rod('column',at(d+.04,0,h+1.334),at(d+.04,0,h+1.827),.052,bronze)
}

export function queenAnne(a:Axis){
  const {box,at,b}=a
  roof(a)
  fan(a)
  for(const k of [-1,1]){
    const v=2.57*k
    for(let i=0;i<16;i++){
      const curve=(n:number)=>{
        const t=n/16
        return at(t*depth,v,2.852+1.502*Math.sin(t*Math.PI))
      }
      member(b,'column',curve(i),curve(i+1),.169,.191,spruce)
    }
    for(const edge of [0,depth]){
      box('column',edge,v,1.478,.153,2.961,.171,spruce)
      box('column',edge,v,2.894,.269,.182,.281,bronze)
    }
    for(const u of [center-1.961,center+1.961]){
      box('steel',u,v,3.281,2.128,.109,.297,0x727569)
      box('lamp',u,v,3.193,2.028,.074,.169,0xfff6d7)
      for(const r of [-1,1])box('column',u,v+r*.793,3.591,.033,.609,.037,spruce)
    }
  }
}
