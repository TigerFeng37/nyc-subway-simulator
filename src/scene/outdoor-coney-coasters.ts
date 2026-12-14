// The plan views follow the mapped ride tracks. Their vertical profiles
// are scenic approximations constrained by the real lift and loop heights.
import {Vector3} from 'three'
import {smoothstep,mix} from '../lines.ts'
import type {Batch} from './geometry.ts'
import {billboard,member} from './outdoor-frame.ts'
import {Alignment,coastData,unpack} from './outdoor-coney-data.ts'
import {ground,tubes,marquee,bulb,tau} from './outdoor-coney-lattice.ts'

const sides=[-1,1],red=0xc4392c,orange=0xf36723,white=0xe9e3d2
const v=(x:number,h:number,z:number)=>new Vector3(x,ground+h,z)
const profile=(points:number[][],d:number)=>{
  let i=1
  while(i+1<points.length&&points[i][0]<d)i++
  const [a,x]=points[i-1],[z,y]=points[i]
  return mix(x,y,smoothstep(a,z,d))
}
const hills=[
  [0,24.728],[6,25.908],[29,2.618],[58,21.328],[81,18.35],
  [115,3.276],[153,16.682],[185,19.738],[208,17.971],[238,2.748],
  [264,13.59],[294,3.173],[329,15.876],[365,12.758],[391,3.31],
  [413,10.55],[435,4.53],[455,7.912],[476,3.48],[501,4.11],
  [514,4.32],[560.18,24.728]
]
const cyclone=new Alignment(unpack(coastData.cyclone),(_x,_z,d)=>ground+profile(hills,d))
export function woodenCoaster(b:Batch){
  const bridge=tubes(b),lit=tubes(b,bulb)
  const n=194,run=cyclone.length/n
  for(let i=0;i<n;i++){
    const d=i*run
    const at=(u:number,x:number,y:number)=>cyclone.at((d+u)%cyclone.length,x,y)
    const h=at(0,0,0).y-ground-.548
    const base=(u:number,x:number,y:number)=>{
      const p=at(u,x,0)
      p.y=ground+y
      return p
    }
    member(b,'base',at(0,0,-.26),at(run,0,-.26),2.772,.698,0x704436)
    bridge.add(at(0,-1.638,-.46),at(0,1.638,-.46),.247,white)
    for(const s of sides){
      const x=1.357*s
      const support=(y:number)=>x+s*(h-y)*.053
      bridge.add(at(0,x,-.395),base(0,support(0),-.286),.226,white)
      bridge.add(at(0,x,-.406),at(0,x,1.141),.135,red)
      for(const y of [.739,1.078])bridge.add(at(0,x,y),at(run,x,y),.146,red)
      if(s<0)lit.add(at(0,x,.497),at(run,x,.497),.137,0xffc98d)
      for(let y=.64,j=0;y<h-1.32;y+=3.42,j++){
        if(at(run,0,0).y-ground<y+.71)continue
        const top=Math.min(y+3.42,h,at(run,0,0).y-ground-.711)
        const a=base(0,support(y),y),z=base(run,support(y),y)
        bridge.add(a,z,.137,white)
        bridge.add((i+j)%2?a:z,base((i+j)%2?run:0,support(top),top),.122,white)
        if(s>0&&i%2===0)bridge.add(a,base(0,-support(top),top),.137,white)
      }
    }
  }
  // North vertical incandescent sign faces Surf Avenue. The two large
  // sets of freestanding letters flank the lift, facing east and west.
  const vertical=marquee(b,'CYCLONE','#fff4cf',true)
  b.block('base',1036.42,ground+10.278,17761.69,2.414,13.716,.722,red,.131)
  billboard(b,vertical,v(1036.31,10.278,17761.193),new Vector3(-.131,0,-1),2.233,13.637)
  const text=marquee(b,'CYCLONE','#ff4836')
  for(const s of sides){
    const x=1041.77+2.32*s
    billboard(b,text,v(x,24.136,17814.26),new Vector3(s,0,s*.121),16.921,3.581)
    for(const y of [22.768,25.416])
      bridge.add(v(x+.993-.26*s,y,17806.17),v(x-.993-.26*s,y,17822.597),.116,white)
  }
  b.block('base',1035.37,ground+2.537,17795.24,8.699,4.985,29.76,0xba9f79,.043)
  b.block('base',1035.15,ground+7.917,17795.28,9.399,.462,30.541,0xe7e2cb,.043)
  for(let i=0;i<10;i++)for(const s of sides){
    const p=v(1035.37+s*4.075+i*.128,4.849,17781.68+i*3)
    bridge.add(p,p.clone().add(new Vector3(0,3.11,0)),.243,white)
  }
  bridge.finish();lit.finish()
}

const steelHills=[
  [0,13.016],[13,14.778],[32,13.16],[47,4.429],[69,14.384],[89,4.314],
  [120,18.765],[159,5.295],[179,11.933],[206,2.428],[221,2.158],
  [244,2.158],[255,8.052],[256,19.618],[259,31.721],[266,34.991],
  [271,32.881],[274,28.317],[274.46,9.273],[281,2.387],
  [318,2.244],[386,2.39],[420,4.277],[451,10.917],[481,3.66],[523,12.132],
  [537,4.382],[553,13.016]
]
const thunder=new Alignment(unpack(coastData.thunderbolt),(_x,_z,d)=>ground+profile(steelHills,d))
function steelLine(){
  const raw:Vector3[]=[]
  for(let i=0;i<206;i+=2)raw.push(thunder.point(i))
  // The loop's projection reverses on itself. Use the two ends and
  // the crown explicitly so its tangent remains continuous at the top.
  for(let i=0;i<=44;i++){
    const u=i/44,t=tau*u
    raw.push(v(659.397+3.349*u+.419*Math.sin(t),
      2.158+14.993*(1-Math.cos(t)),17938.417+6.326*u+13.006*Math.sin(t)))
  }
  for(const [d] of steelHills)if(d>244&&d<282)raw.push(thunder.point(d))
  for(let i=282;i<thunder.length;i+=2)raw.push(thunder.point(i))
  raw.push(raw[0])
  return raw
}

export function steelCoaster(b:Batch){
  const bars=tubes(b),neon=tubes(b,bulb),path=steelLine()
  const axis=new Vector3()
  let prev=new Vector3(1,0,0)
  for(let i=1;i<path.length;i++){
    const a=path[i-1],q=path[i]
    axis.set(-(q.z-a.z),0,q.x-a.x).normalize()
    if(axis.dot(prev)<0)axis.negate()
    const loop=i>=103&&i<=150
    if(loop)axis.set(-1,0,.051)
    for(const s of sides)bars.add(a.clone().addScaledVector(prev,.528*s),q.clone().addScaledVector(axis,.528*s),.211,orange)
    bars.add(a,q,.389,orange)
    bars.add(a.clone().addScaledVector(prev,-.68),a.clone().addScaledVector(prev,.68),.232,orange)
    prev=axis.clone()
    if(i%4===1&&!loop&&a.y>ground+2.7){
      const foot=a.clone().addScaledVector(axis,i%8===1?1.86:-1.86)
      foot.y=ground-.147
      bars.add(a,foot,.423,white)
      if(a.y>ground+9.724){
        const other=foot.clone().addScaledVector(axis,i%8===1?-4.182:4.182)
        bars.add(a,other,.354,white)
      }
    }
    if(i%5===0)neon.add(a,q,.14,0xff7243)
  }
  const center=thunder.point(266)
  for(const dx of sides){
    for(const dz of sides){
      const bot=v(center.x+dx*1.583,0,center.z+dz*2.673)
      const top=bot.clone();top.y=ground+33.748
      bars.add(bot,top,.464,white)
      for(let j=0;j<9;j++){
        const a=bot.clone().lerp(top,j/9)
        const d=bot.clone().lerp(top,(j+1)/9)
        d.x-=3.166*dx
        bars.add(a,d,.216,white)
      }
    }
    const bank=v(660.684+dx*2.861,0,17941.87)
    bars.add(bank,path[125],.38,white)
    bars.add(bank,path[114],.316,white)
  }
  b.block('base',center.x,ground+18.979,center.z,2.839,26.08,1.943,0xf6edd9,.105)
  billboard(b,marquee(b,'THUNDERBOLT','#de4223',true),
    v(center.x-.138,18.979,center.z-1.214),new Vector3(-.103,0,-1),2.554,25.52)
  bars.finish();neon.finish()
}
