// Common façade work in local metres, looking inland from the water.
// Increasing u follows the façade. Increasing v goes into the building.
import * as T from 'three'
import {Batch,PI,random,tint,type Shade} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {runningBond} from './nyc-running-bond.ts'

type Draw=Parameters<typeof canvasMap>[2]
const iron=0x363638,bondX=19.1,bondY=14.3
const key=(name:string)=>'DUMBO • '+name
export const lamp=key('shopfronts')

export function finish(b:Batch,name:string,w:number,h:number,draw:Draw,on=false){
  const k=key(name)
  if(!b.kit.has(k)){
    const map=b.kit.keep(canvasMap(w,h,draw))
    b.kit.set(k,new T.MeshStandardMaterial({
      map,alphaTest:.4,roughness:.43,metalness:.081,
      emissive:on?0xffdb97:0,emissiveMap:on?map:null,emissiveIntensity:0
    }))
  }
  b.ownSign(k)
  return k
}

function windows(b:Batch,panes:number,on:boolean){
  return finish(b,panes+' panes '+(on?'lit':'shade'),256,176,(g,w,h)=>{
    const rng=random(1581*panes)
    const glass=g.createLinearGradient(0,0,0,h)
    for(const [l,c] of [[0,'#3d484c'],[.16,'#94abb8'],[.49,'#798f98'],[.55,'#56656b'],[1,'#383c3f']] as const)
      glass.addColorStop(l,c)
    g.fillStyle=glass;g.fillRect(0,0,w,h)
    // Reflections of the opposite bank, roller shades and a few desk lamps.
    for(let i=0;i<29;i++){
      g.fillStyle='rgba(17,24,30,'+(.02+rng()*.28)+')'
      g.fillRect(w*rng(),h*(.33+rng()*.35),w*rng()*.114,h)
    }
    const dx=w/panes
    for(let i=0;i<panes;i++){
      g.fillStyle='rgba(212,214,204,'+(.12+rng()*.23)+')'
      g.fillRect(i*dx,0,dx,h*(.19+.45*rng()))
      if(on&&i%3!==2){
        g.fillStyle='#ffe4b5';g.fillRect(dx*(i+.2),h*.24,dx*.75,4)
        g.fillStyle='#d9b78963';g.fillRect(dx*i,h*.27,dx,h*.47)
      }
      g.fillStyle='#151c20';g.fillRect(i*dx,0,panes===1?2:4,h)
    }
    if(panes>1)g.fillRect(0,h*.45,w,5)
    g.strokeStyle='#13171a';g.lineWidth=12;g.strokeRect(0,0,w,h)
  },on)
}

function roofSurface(b:Batch){
  const k=finish(b,'weathered roof membrane',512,512,(g,w,h)=>{
    const rng=random(1896)
    g.fillStyle='#b4b3ac';g.fillRect(0,0,w,h)
    // Welded seams in the cap sheet and the mottled aggregate along the
    // joints stay at a fixed size on the lofts and the glass additions.
    for(let j=0;j<h;j+=128)for(let i=0;i<w;i+=32){
      const c=224+Math.floor(25*rng())
      g.fillStyle='rgb('+c+','+c+','+(c-2)+')'
      g.fillRect(i,j,31,127)
    }
    for(let j=0;j<54;j++){
      const x=w*rng(),y=h*rng(),r=13+98*rng()
      const stain=g.createRadialGradient(x,y,0,x,y,r)
      stain.addColorStop(0,'#714d3327');stain.addColorStop(1,'#383c3e00')
      g.fillStyle=stain;g.fillRect(x-r,y-r,r*2,r*2)
    }
    g.fillStyle='#1d211a17'
    for(let j=0;j<3200;j++)g.fillRect(w*rng(),h*rng(),1+rng()*4,2)
  })
  const m=b.kit.material(k) as T.MeshStandardMaterial
  m.map!.wrapS=m.map!.wrapT=T.RepeatWrapping
  m.roughness=.92
  return k
}

function shutterSurface(b:Batch){
  return finish(b,'iron fire shutters',128,256,(g,w,h)=>{
    const rng=random(455)
    g.fillStyle='#c4c4c1';g.fillRect(0,0,w,h)
    for(let i=0;i<36;i++){
      g.fillStyle='rgba(32,24,20,'+rng()*.13+')'
      g.fillRect(rng()*w,0,1+rng()*3,h*(.2+rng()*.8))
    }
    for(const y of [6,62,198,245]){
      g.fillStyle='#757473';g.fillRect(0,y,w,7)
      g.fillStyle='#e4ddb9';g.fillRect(0,y,w,2)
      for(let x=7;x<w;x+=21)g.fillRect(x,y+2,3,3)
    }
    g.strokeStyle='#8a857b';g.lineWidth=5
    g.strokeRect(2,2,w-4,h-4)
  })
}

export function frontage(b:Batch){
  const bond=runningBond(b,bondX,bondY),map=b.kit.material(bond).map!
  map.wrapS=map.wrapT=T.RepeatWrapping
  const glass=[1,2,4,5].map(n=>[windows(b,n,false),windows(b,n,true)])
  if(!b.kit.has(lamp))b.kit.set(lamp,new T.MeshStandardMaterial({emissive:0xffb770}))
  b.ownSign(lamp)
  return {b,bond,glass,rng:random(554711),membrane:roofSurface(b),shutter:shutterSurface(b)}
}

export function windowsAtNight(b:Batch){
  const lights:T.MeshStandardMaterial[]=[]
  for(const mesh of b.group.children){
    const m=(mesh as T.Mesh).material
    if(m instanceof T.MeshStandardMaterial&&m.name.startsWith(key(''))&&(m.emissiveMap||m.name===lamp))lights.push(m)
  }
  return (night:number)=>{
    for(const m of lights)m.emissiveIntensity=night*(m.name===lamp?1.24:.92)
  }
}

type Library=ReturnType<typeof frontage>
export class Face{
  private cos:number
  private sin:number
  readonly b:Batch
  readonly rng:()=>number
  private x:number
  private z:number
  private angle:number
  readonly lib:Library
  constructor(lib:Library,x:number,z:number,angle:number){
    this.lib=lib;this.b=lib.b;this.rng=lib.rng
    this.x=x;this.z=z;this.angle=angle
    this.cos=Math.cos(angle);this.sin=Math.sin(angle)
  }
  at(u:number,y:number,v:number){
    return new T.Vector3(this.x+u*this.cos-v*this.sin,y,this.z+u*this.sin+v*this.cos)
  }
  from(u:number,v:number,turn=0){
    const p=this.at(u,0,v)
    return new Face(this.lib,p.x,p.z,this.angle+turn)
  }
  box(k:string,u:number,y:number,v:number,w:number,h:number,d:number,c:Shade){
    const p=this.at(u,y,v)
    this.b.block(k,p.x,p.y,p.z,w,h,d,c,-this.angle)
  }
  panel(k:string,u:number,y:number,v:number,w:number,h:number,c:Shade=0xffffff){
    this.b.ribbon(k,c,1,(t,j)=>[this.at(u+(t-.5)*w,y+(j-.5)*h,v),1-t,j])
  }
  wall(u:number,v:number,w:number,low:number,high:number,c:Shade){
    this.b.ribbon(this.lib.bond,c,1,(t,j)=>{
      const x=u+t*w,y=j?high:low
      return [this.at(x,y,v),x/bondX,y/bondY]
    })
  }
  pane(i:number,rate=.18){
    return this.lib.glass[i][Number(this.rng()<rate)]
  }
  // Actual cut-outs, brick spandrels, splayed reveals and recessed glass.
  // Leave the glass out for the open walls of the Tobacco Warehouse.
  arch(u:number,w:number,low:number,h:number,sill:number,rise:number,span:number,
       color:number,glass?:string,depth=.52){
    const a=u-w/2,r=span/2,y=low+h-rise-.27,y0=low+sill
    const x=(t:number)=>u-r*Math.cos(PI*t),top=(t:number)=>y+rise*Math.sin(PI*t)
    const paint=tint(color,.71+.45*this.rng())
    for(const v of glass?[0]:[0,depth]){
      this.wall(a,v,w/2-r,low,low+h,color)
      this.wall(u+r,v,w/2-r,low,low+h,color)
      if(sill)this.wall(u-r,v,span,low,y0,color)
      this.b.ribbon(this.lib.bond,paint,8,(t,j)=>{
        const q=x(t),p=j?low+h:top(t)
        return [this.at(q,p,v),q/bondX,p/bondY]
      })
    }
    for(const q of [u-r,u+r]){
      this.b.ribbon('base',0x623b2c,1,(t,j)=>[this.at(q,j?y:y0,t*depth),t,j])
    }
    this.b.ribbon('base',0x4b3127,8,(t,j)=>[this.at(x(t),top(t),j*depth),t,j])
    this.box('base',u,y0-.046,depth*.4,span+.17,.117,depth+.22,iron)
    if(glass){
      this.b.ribbon(glass,tint(0xe4e1dc,.35+.69*this.rng()),8,(t,j)=>{
        const q=x(t),p=j?top(t):y0
        return [this.at(q,p,depth),1-(q-a-(w-span)*.5)/span,(p-y0)/(y+rise-y0)]
      })
    }
    if(span>2.13)this.box('base',u,low+h-.19,-.037,.45,.3,.13,0x584c42)
    if(glass&&w>4.43&&span<1.95){
      for(const side of [-1,1])
        this.panel(this.lib.shutter,u+side*r*1.52,(y+y0)*.5,-.093,r*.87,y-y0+.35,0x555457)
    }
  }
  // Storefront glazing divided into structural bays, not a mirrored solid.
  curtain(w:number,low:number,high:number,floors:number,pitch=2.15){
    const n=Math.ceil(w/pitch),dx=w/n,h=(high-low)/floors
    this.box('base',w/2,(low+high)/2,.17,w,high-low,.18,0x1c2427)
    for(let k=0;k<floors;k++){
      const y=low+h*k
      for(let i=0;i<n;i++){
        this.panel(this.pane(0,.49),dx*(i+.5),y+h*.5,-.055,dx-.056,h-.21,tint(0x9fc0c8,.49+this.rng()*.65))
      }
      this.box('base',w/2,y+h-.15,-.07,w+.14,.35,.23,0x343839)
    }
    for(let i=0;i<=n;i+=3)this.box('steel',i*dx,(low+high)/2,-.106,.118,high-low,.19,0x3e484a)
  }
  roof(u:number,v:number,y:number,w:number,d:number,c:number=0xa6a39a){
    this.box('base',u+w/2,y-.161,v+d/2,w,.238,d,c)
    this.b.ribbon(this.lib.membrane,c,1,(t,j)=>{
      const x=u+t*w,z=v+j*d
      return [this.at(x,y,z),x/21.48,z/21.48]
    })
  }
  railing(u:number,v:number,y:number,w:number){
    this.box('base',u+w/2,y+1.07,v,w,.062,.082,iron)
    const n=Math.ceil(w/2.54)
    for(let i=0;i<=n;i++)this.box('base',u+i*w/n,y+.54,v,.057,1.07,.054,iron)
    this.panel('glass',u+w/2,y+.55,v,w,1.05,0xa7c6cb)
  }
  sides(width:number,depth:number){
    return [this,this.from(width,0,PI/2),this.from(width,depth,PI),this.from(0,depth,-PI/2)]
  }
}
