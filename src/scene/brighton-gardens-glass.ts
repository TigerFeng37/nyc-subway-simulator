// An original etched vine and leaf pattern for the Garden Stops
// glazing. Vary the density of the tendrils from one pane to the next.
import {DoubleSide,MeshStandardMaterial} from 'three'
import {PI,type Batch,random} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {directions} from './outdoor-members.ts'
import {member} from './outdoor-frame.ts'

const ivory=0xede6d2,green=0x285645,stone=0xaa9672
export function vine(b:Batch,index=0){
  const key='garden-stop-glass-'+index
  if(b.kit.has(key))return key
  const rng=random(1996+index*19)
  const map=canvasMap(512,512,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h)
    sky.addColorStop(0,'rgba(176,208,205,.57)')
    sky.addColorStop(.58,'rgba(115,157,143,.35)')
    sky.addColorStop(1,'rgba(120,152,139,.67)')
    c.fillStyle=sky;c.fillRect(0,0,w,h)
    const leaf=(n:number,angle:number)=>{
      c.save();c.rotate(angle)
      c.fillStyle=rng()<.23?'rgba(194,220,186,.88)':'rgba(245,244,217,.88)'
      c.beginPath()
      c.moveTo(0,0);c.bezierCurveTo(-n*.32,-n*.28,-n*.21,-n*.69,0,-n)
      c.bezierCurveTo(n*.23,-n*.72,n*.32,-n*.33,0,0)
      c.fill()
      c.strokeStyle='#a5c2aa'
      c.lineWidth=1.8;c.beginPath();c.moveTo(0,-n*.85);c.lineTo(0,0);c.stroke()
      c.restore()
    }
    const stem=(l:number,n:number)=>{
      c.save()
      let s=rng()<.5?-1:1
      for(let i=0;i<n;i++){
        const u=s*(.115+rng()*.431)
        c.rotate(u)
        c.strokeStyle='#e0e5cc'
        c.lineWidth=1.2+l*.057*(n-i)/n;c.lineCap='round';c.beginPath()
        c.moveTo(0,0);c.quadraticCurveTo(-u*l*.443,-l*.412,0,-l);c.stroke()
        c.translate(0,-l)
        if(i%3===1&&n>=5){
          c.save();c.rotate(s*.761)
          stem(l*.517,3);c.restore()
        }else leaf(l*(.766+rng()*.769),s*(.713+rng()*.721))
        s=-s
      }
      leaf(l*1.168,.027)
      c.restore()
    }
    for(let j=0;j<6;j++){
      c.save()
      c.translate(j%2?0:w,j<2?h+22:rng()*h*.881)
      c.rotate((j%2?1:-1)*(.285+rng()*1.142))
      stem(42+rng()*32,j<2?9:5)
      c.restore()
    }
    for(let i=0;i<11;i++){
      c.save();c.translate(rng()*w,rng()*h);leaf(rng()*38+18,rng()*6);c.restore()
    }
  })
  map.anisotropy=4
  b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),transparent:true,depthWrite:false,roughness:.315,
    emissive:0x73796b,emissiveMap:map,side:DoubleSide}))
  return key
}

// The south oriel has canted returns, a central light and a stepped
// stone stool. Its outline is carried up into the roof by the fanlight.
export function bayWindow(b:Batch,d:number,w:number){
  const z=d-.551
  for(const k of directions){
    const l=1.376,r=w-.933
    const pane=(x:number,u:number,h:number,y:number,c:number)=>{
      b.box('paint',d,(x+u)*k/2,h,(u-x),y,.184,c)
    }
    pane(l,r-.441,1.557,3.12,ivory)
    pane(r+.441,w,1.557,3.12,ivory)
    pane(r-.441,r+.441,.685,1.371,ivory)
    pane(r-.441,r+.441,2.698,.842,ivory)
    b.ribbon(vine(b,2),0xffffff,1,(t,j)=>[b.coord(d,k*(r-.45+t*.9),1.353+j*.949),t,j])
    for(const x of [r-.434,r,r+.434])b.box('column',d,k*x,1.819,.071,.997,.124,green)
    for(const y of [1.378,1.815,2.252])pane(r-.47,r+.47,y,.068,green)
    b.box('cement',d-.042,k*r,1.329,1.052,.093,.302,stone)
  }
  const corners=[[d,-1.376],[z,-.811],[z,.811],[d,1.376]]
  for(let i=0;i<3;i++){
    const [a,x]=corners[i],[e,q]=corners[i+1]
    const p=(t:number,h:number)=>b.coord(a+(e-a)*t,x+(q-x)*t,h)
    b.ribbon(vine(b,i),0xffffff,1,(t,j)=>[p(t,.801+j*1.722),t,j])
    for(const [h,t,r,c] of [[.37,.74,.21,ivory],[2.778,.563,.203,ivory],[.048,.087,.34,stone],
      [.709,.091,.371,stone],[.78,.081,.142,green],[2.177,.059,.103,green],[2.521,.089,.154,green]]){
      member(b,'paint',p(0,h),p(1,h),r,t,c)
    }
    const n=i===1?3:1
    for(let j=0;j<n;j++){
      const t=j/n
      member(b,'column',p(t,.738),p(t,2.552),.086,.091,green)
      member(b,'paint',p(t,.092),p(t,.69),.237,.09,ivory)
    }
  }
  b.box('column',d,1.376,1.617,.098,1.891,.202,green)
  b.box('cement',d-.141,0,-.083,2.234,.196,.781,stone)
}

export function fanlight(b:Batch,d:number,y:number,k:number){
  const a=.692
  const pt=(t:number,h:number,off=0)=>b.coord(d+k*off,Math.cos(t*PI)*h,y+Math.sin(t*PI)*h)
  b.ribbon(vine(b,1),0xffffff,24,(t,j)=>[pt(t,a*j,.035),.5+.5*j*Math.cos(PI*t),.5+.5*j*Math.sin(PI*t)])
  for(let i=0;i<24;i++){
    member(b,'paint',pt(i/24,a,.047),pt((i+1)/24,a,.047),.061,.072,green)
    member(b,'paint',pt(i/24,a+.083),pt((i+1)/24,a+.083),.094,.106,ivory)
  }
  for(let i=1;i<6;i++)member(b,'paint',pt(0,0,.054),pt(i/6,a,.054),.044,.052,green)
  b.box('column',d,.01,y,1.468,.089,.199,green)
  b.box('cement',d+k*.019,.01,y-.086,1.614,.093,.272,stone)
}
