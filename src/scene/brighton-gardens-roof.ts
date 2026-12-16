// Orange clay pantiles, metal hip caps and shed skylights. Both houses
// have a small gabled dormer centered on each of the short elevations.
import {MeshStandardMaterial,RepeatWrapping} from 'three'
import {textureAnisotropy} from '../ios.ts'
import {type Batch,random} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {directions} from './outdoor-members.ts'
import {member} from './outdoor-frame.ts'
import {fanlight} from './brighton-gardens-glass.ts'

const terracotta=0xb65c40,ridge=0xbd6147,ivory=0xeae2c9,gutter=0x3d5950
function pantiles(b:Batch){
  const key='garden-pantiles'
  if(b.kit.has(key))return key
  const rng=random(1907)
  const map=canvasMap(512,512,(c,n)=>{
    const w=n/9,h=n/5
    c.fillStyle='#51443f';c.fillRect(0,0,n,n)
    for(let i=0;i<9;i++)for(let j=0;j<5;j++){
      const x=i*w,y=j*h
      const l=163+rng()*21
      const gradient=c.createLinearGradient(x,y,x+w,y)
      for(const [t,k] of [[0,.65],[.13,1.09],[.21,1.28],[.38,.92],[.49,.66],[.9,1.132],[1,.82]]){
        const v=(l*k).toFixed(0)
        gradient.addColorStop(t,'rgb('+v+','+v+','+v+')')
      }
      c.fillStyle=gradient;c.fillRect(x,y,w,h-2)
      c.fillStyle='rgba(255,248,223,.33)';c.fillRect(x,y+h-5,w,3)
      c.fillStyle='rgba(73,64,55,.29)';c.fillRect(x,y,w,9)
    }
  })
  map.anisotropy=textureAnisotropy(5)
  map.wrapS=map.wrapT=RepeatWrapping
  b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),bumpMap:map,bumpScale:.013,roughness:.75}))
  return key
}

function dormer(b:Batch,d:number,k:number,scale:number){
  const w=1.573,base=3.093,high=4.483
  const m=pantiles(b)
  for(const s of directions){
    const r=(u:number)=>base+(high-base)*(1-u)
    // Keep the glass recessed into the thickness of the gable.
    b.ribbon('paint',ivory,14,(t,j)=>{
      const x=w*t
      const bottom=(x<.702?Math.min(r(t),3.356+Math.sqrt(.493-x*x)):base)
      return [b.coord(d,s*x,j?r(t):bottom),t,j]
    })
    b.box('paint',d,0,base+.127,1.535,.266,.119,ivory)
    const at=(x:number,t:number,y=0)=>b.coord(d+k*(.115-t*2.636*scale),s*x*(w+.115),r(x)+y)
    b.ribbon(m,0xe88963,4,(t,j)=>[at(t,j),j*1.147,1-t])
    member(b,'paint',at(0,0),at(1,0),.166,.148,ivory)
    member(b,'column',at(0,0,.088),at(1,0,.088),.192,.052,gutter)
    b.rod('column',at(0,0,.093),at(0,1,.093),.096,ridge)
  }
  fanlight(b,d,3.352,k)
}

export function hip(b:Batch,back:number,w:number,signal=false){
  const key=pantiles(b)
  const a=back-.523,z=.524,W=w+.572,h=3.145
  const hip=Math.min(W-.883,(z-a)*.357),rise=signal?1.249:1.738
  const mid=(a+z)/2
  b.box('paint',mid,0,h-.141,W*2,.148,z-a,ivory)
  b.box('paint',mid,0,h-.039,(W+.08)*2,.102,z-a+.161,ivory)
  for(const k of directions){
    const v=k<0?a:z
    b.box('column',v,0,h+.059,W*2+.21,.127,.166,gutter)
    b.box('column',mid,k*W,h+.065,.166,.142,z-a+.156,gutter)
    b.box('paint',mid,k*(w+.278),h-.181,.111,.126,z-a,ivory)
    const at=(x:number,t:number)=>b.coord(v-k*hip*t,x*(1-t),h+rise*t+.066)
    b.ribbon(key,0xea8f66,4,(t,j)=>[at((2*j-1)*W,t),W*(2*j-1)*(1-t)/2,2*t])
    if(!signal)dormer(b,v+k*.124,k,1)
    const row=(d:number,t:number,offset=0)=>b.coord(d,k*(W*(1-t)+offset*.377),h+rise*t+.066+offset)
    b.ribbon(key,0xe58360,4,(t,j)=>{
      const d=j?z-hip*t:a+hip*t
      return [row(d,t),d/2.236,t*2.37]
    })
    for(const j of directions){
      const d=j<0?a:z
      b.rod('column',row(d,0,.021),row(d-j*hip,1,.021),.112,terracotta)
    }
    // Rounded exposed ends catch the light just above the copper gutter.
    const n=Math.ceil((z-a)/.264)
    for(let i=0;i<n;i++){
      const d=a+(i+.5)*(z-a)/n
      b.rod('column',row(d,0,.054),row(d,.053,.054),.071,terracotta)
    }
    if(signal)continue
    const l=mid-1.463,r=mid+1.463
    const pt=(d:number,t:number)=>row(d,.383+t*.372,.132)
    b.ribbon('glass',0x9eafae,1,(t,j)=>[pt(l+j*(r-l),t),t,j])
    for(const j of [0,.5,1])
      member(b,'column',pt(l,j),pt(r,j),.078,.063,gutter)
    for(let j=0;j<=7;j++){
      const d=l+j*(r-l)/7
      member(b,'column',pt(d,0),pt(d,1),.062,.062,gutter)
    }
  }
  b.pipe('column',a+hip-.056,z-hip+.056,0,h+rise+.113,.123,terracotta)
}
