import * as T from 'three'
import type {Course} from '../course.ts'
import {Batch,random} from './geometry.ts'
import {canvasMap,type Surfaces} from './materials.ts'
import {bridgeProfile,cantilever} from './silvercup-cantilever.ts'
import {approachSteel,plazaTower} from './silvercup-tower.ts'
import {traffic} from './silvercup-traffic.ts'

// X up 22nd Street, Z towards Queensboro Plaza, height in metres NAVD88.
// The two curved upper roadway ramps have quite different grades. LiDAR
// gives 8.3 m between their decks at the centre of the studio block.
type SurveyPoint=[x:number,z:number,height:number]
const inbound:SurveyPoint[]=[
  [-96,-366,5.41],[-96,-265,9.95],[-94,-144,14.64],[-93,-72,17.45],[-92,-29,19.11],
  [-91,15,20.46],[-89,36,21.26],[-82,49,21.77],[-69,59,22.31],[-52,63.46,22.8],
  [-20,63.9,23.72],[0,63.9,24.32],[45,63.9,25.91],[62,63.9,26.43],[72,61.9,26.73],
  [79,55.2,26.94],[83.1,43.5,26.89],[82.5,22,26.47],[80,0,25.89],[76,-37,25.1],
  [72.4,-85,25.47],[67.23,-180,28.37],[66.06,-252,30.84],
]
const outbound:SurveyPoint[]=[
  [-70,201,5.4],[-70,122,9.31],[-69.8,88,11.38],[-65,71,12.5],[-55,58,13.2],[-39,52.2,13.87],
  [-20,51.6,14.86],[0,51.6,15.91],[39,51.6,17.98],[52,48.74,18.52],
  [62,41,19.05],[66.8,30,19.65],[66.65,10,20.47],[62,-33,22.5],[58,-78,24.22],
  [54.8,-146,26.83],[56.81,-196,28.65],[59.025,-252,30.84],
]
// The Thomson Avenue inbound ramp threads beneath the 21st Street
// approach before merging on the upper deck. It crosses a level of its
// own between the parked studio trucks and the higher roadway.
const thomson:SurveyPoint[]=[
  [-61.1,201,5.59],[-61,123,9.21],[-60.7,90,11.42],[-55.8,75,12.39],[-44,66.3,13.27],
  [-30,63.88,14.18],[0,63.88,16.03],[22,63.88,17.53],[48,63.88,19.2],[67,63.7,20.24],
  [82,59,20.87],[91.4,50,21.06],[93.74,40,21.14],[92.61,21,21.57],[90,0,22.28],
  [86.17,-41,23.7],[82.16,-91,25.43],[77.2,-155,27.41],[73.7,-193,28.84],[70.75,-252,30.84],
]
const through:SurveyPoint[]=[[96,199,6.18],[93,139,10.45],[90,81,12.95],[88,35,14.21],
  [84,-8,15.81],[78,-83,18.68],[72,-159,21.39],[63.72,-252,24.28]]
const both=[-1,1]

type Section={p:T.Vector3;normal:T.Vector3}
function alignment(points:SurveyPoint[],step:number){
  const curve=new T.CatmullRomCurve3(points.map(([x,z,h])=>new T.Vector3(x,h,z)))
  const length=curve.getLength(),n=Math.ceil(length/step),path=curve.getSpacedPoints(n)
  const rows=path.map((p,i)=>{
    const a=path[Math.max(0,i-1)],b=path[Math.min(n,i+1)]
    return {p,normal:new T.Vector3(a.z-b.z,0,b.x-a.x).normalize()}
  })
  return {rows,length,step:length/n}
}
export type Road=ReturnType<typeof alignment>
function point(frame:Section,lateral:number,height:number){
  const p=frame.p.clone().addScaledVector(frame.normal,lateral)
  p.y+=height
  return p
}

function fadedConcrete(b:Batch){
  const key='silvercup-approach-weathering',kit=b.kit
  if(!kit.has(key)){
    const rng=random(12342)
    const map=canvasMap(512,640,(g,w)=>{
      const h=128
      g.fillStyle='#f7f7f7';g.fillRect(0,0,w,h)
      for(let n=0;n<300;n++){
        g.fillStyle='rgba(68,56,41,'+(.18*rng())+')'
        g.fillRect(w*rng(),0,1+8*rng(),h*rng())
      }
      for(let n=0;n<2100;n++){
        g.fillStyle=rng()<.35?'#4f453442':'#ffffff62'
        g.fillRect(w*rng(),h*rng(),.4+5*rng(),.8+4*rng())
      }
      for(let i=0;i<w;i+=w/2){
        g.fillStyle='#503b2877';g.fillRect(i,0,3.5,h)
        g.fillStyle='#f6f1ea88';g.fillRect(i+3.5,0,2,h)
      }
      // Lane boundaries stay on the pavement through every bend. The
      // three strips use the same 40-foot repeat with ten feet of paint.
      function asphalt(y:number,h:number,lanes:number){
        const inset=5,lane=(h-2*inset)/lanes
        g.fillStyle='#625f5d';g.fillRect(0,y,w,h)
        for(let i=0;i<lanes;i++){
          const mid=y+inset+lane*(i+.5)
          const wear=g.createLinearGradient(0,mid-lane/2,0,mid+lane/2)
          for(const [t,a] of [[0,0],[.16,0],[.27,.19],[.41,.056],[.5,0],[.59,.055],[.73,.21],[.86,.036],[1,0]])
            wear.addColorStop(t,'rgba(24,20,18,'+a+')')
          g.fillStyle=wear;g.fillRect(0,mid-lane/2,w,lane)
          g.fillStyle='rgba(20,18,15,'+(.056*rng())+')'
          g.fillRect(0,mid-lane/2,w,lane)
        }
        for(const side of both){
          const edge=y+(side<0?inset:h-inset)
          const shade=g.createLinearGradient(0,edge,0,edge-side*lane*.4)
          shade.addColorStop(0,'#211d1bbd');shade.addColorStop(.43,'#2c25202c');shade.addColorStop(1,'#19131100')
          g.fillStyle=shade;g.fillRect(0,edge,w,-side*lane*.4)
          g.fillStyle=lanes===4||side>0?'#dfd9c9':'#d7a444'
          g.fillRect(0,edge-side*lane*.128-1.1,w,2.2)
          if(lanes===4){
            g.fillStyle='#cb9c45'
            g.fillRect(0,y+h/2+side*lane*.115-1.2,w,2.4)
          }
        }
        for(let i=1;i<lanes;i++){
          if(lanes===4&&i===2)continue
          const v=y+inset+i*lane
          g.fillStyle='#2e292629';g.fillRect(0,v,w,2)
          g.fillStyle='#e8e4d9';g.fillRect(32,v-1.24,w*.25,2.48)
        }
        for(let i=0;i<h*35;i++){
          g.fillStyle=rng()<.69?'#211b153e':'#e2d8cd2c'
          g.fillRect(w*rng(),y+(h-2)*rng(),.5+rng()*3.3,.4+rng()*1.56)
        }
        g.fillStyle='#231f1c75';g.fillRect(3,y,1.25,h)
        g.fillStyle='#c7bcb52e';g.fillRect(4.25,y,1.5,h)
      }
      asphalt(128,128,1);asphalt(256,128,2);asphalt(384,256,4)
    })
    map.wrapS=T.RepeatWrapping
    kit.set(key,new T.MeshStandardMaterial({map:kit.keep(map),vertexColors:true,roughness:.89}))
  }
  b.ownSign(key)
  return kit.material(key)
}

// A single indexed surface follows the bank of each turn. Profile seams
// are split so the fascia, guard walls and deck retain crisp normals.
class Roadways {
  private vertices:number[]=[]
  private colors:number[]=[]
  private indices:number[]=[]
  private uv:number[]=[]
  private rng=random(2351)
  span(road:Road,width:number,approach:boolean,join=false){
    const edge=width/2,main=width===20.2,exit=width===9.38&&!join
    const paint=width>10?[.392,.008]:exit?[.592,.408]:[.792,.608]
    // Shade the pavement below the transverse bents and stacked decks.
    // Baked falloff follows the roads without a moving shadow-map edge.
    const shade=road.rows.map(({p})=>{
      let v=.96+this.rng()*.075
      const overlap=(d:number,w:number)=>1-T.MathUtils.smoothstep(Math.abs(d),w,w+5)
      if(main){
        v*=1-.53*overlap(p.z-139,11)
        v*=1-.28*overlap(p.z-92,27)
        v*=1-.45*overlap(p.z-47,12)
        v*=1-.44*T.MathUtils.smoothstep(-p.z,-29,91)
      }else if(width===8.9&&p.x<68){
        v*=1-.51*overlap(p.z-63,3.2)
      }else if(exit){
        v*=1-.46*overlap(p.x+54,7.5)*overlap(p.z-64,12)
      }
      return v
    })
    const strip=(x:number,y:number,x2:number,y2:number,color:number,pavement=false)=>{
      const rgb=new T.Color(color)
      for(let i=0;i<road.rows.length;i++){
        const index=this.vertices.length/3
        const light=shade[i]*(pavement?1:.91+this.rng()*.12)
        const row=road.rows[i]
        const scale=join&&row.p.x>0?1-.5*T.MathUtils.smoothstep(-row.p.z,170,252):1
        const a=point(row,x*scale,y),b=point(row,x2*scale,y2)
        this.vertices.push(a.x,a.y,a.z,b.x,b.y,b.z)
        const along=i*road.step/12.192
        if(pavement)this.uv.push(along,paint[0],along,paint[1])
        else this.uv.push(along,.81,along,.99)
        for(let k=0;k<2;k++)this.colors.push(rgb.r*light,rgb.g*light,rgb.b*light)
        if(i)this.indices.push(index-2,index-1,index,index,index-1,index+1)
      }
    }
    strip(-edge,0,edge,0,0xffffff,true)
    strip(edge,-1.43,-edge,-1.43,0x29242a)
    for(const s of both){
      const u=s*edge
      strip(u,-1.45,u,-.38,0x5d4845)
      strip(u,-.38,u,.78,0x999384)
      strip(u,.78,u-s*.34,.78,0xbab2a5)
      strip(u-s*.34,.78,u-s*.51,0,0x827f76)
      if(!approach)continue
      strip(u+s*.13,-1.5,u+s*.13,-1.34,0x422f2b)
      strip(u+s*.1,-.55,u+s*.1,-.35,0x6c5551)
      if(main){
        strip(s*.37,.009,s*.2,.28,0x766f66)
        strip(s*.2,.28,s*.14,.86,0x999483)
      }
    }
    if(main)strip(-.14,.86,.14,.86,0xc2bfb1)
  }
  build(b:Batch){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.vertices,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    g.setIndex(this.indices)
    g.computeVertexNormals()
    const deck=new T.Mesh(g,fadedConcrete(b))
    deck.name='Ed Koch Queensboro Bridge • paired ramps and roadway decks'
    return deck
  }
}

function supports(b:Batch,road:Road,width:number,spacing:number,lamps:boolean){
  const steel=0x69524e,cap=0x493632,light=b.kit.has('cityLamp')?'cityLamp':'light'
  const beam=(a:T.Vector3,p:T.Vector3,r:number,c:number,w=r*2)=>b.rod('base',a,p,r,c,w)
  const n=Math.ceil(road.length/spacing)
  for(let i=1;i<n;i++){
    const row=road.rows[Math.round(i*(road.rows.length-1)/n)],{p,normal}=row
    const yaw=Math.atan2(-normal.z,normal.x),l=width*.5-.54
    const rail=(x:number,y:number,w:number,h:number,d:number,col:number,key='base')=>{
      const q=point(row,x,y)
      b.block(key,q.x,q.y,q.z,w,h,d,col,yaw)
    }
    // The southwest exit passes beneath the Flushing Line.
    const overRail=p.x< -39&&p.x> -80&&p.z>52&&p.z<112
    const shared=p.x>42&&(p.z<49||p.x>59&&p.z<66)
    if(!overRail&&!shared){
      rail(0,-1.69,width+.24,.82,.87,cap)
      const high=p.y-1.43
      if(high>1.6){
        for(const s of both){
          const x=s*l
          rail(x,-1.42-high/2,.61,high,.71,steel)
          rail(x+s*.26,-1.42-high/2,.1,high,.88,0x867164)
          rail(x,-1.42,.93,2.16,.96,cap)
          if(high>5)beam(point(row,x,-4.35),point(row,x-s*2.36,-1.82),.19,steel,.35)
          rail(s*width*.5,.12,.12,1.2,.11,0x696159)
        }
      }
    }
    if(i%2||!lamps||p.y<10||overRail||shared)continue
    const x=width*.5-.12
    rail(x,4.6,.133,8.1,.133,0x777570)
    beam(point(row,x,8.64),point(row,x-1.28,8.64),.076,0x686866)
    rail(x-1.39,8.64,.75,.227,.35,0x646462)
    rail(x-1.42,8.49,.61,.095,.28,0xe5dcad,light)
  }
}

// The two ramps turn over the lower roadway before joining the main
// bridge. Bents span the full carriageway here, with no posts in a lane.
function portals(b:Batch,upper:Road,exit:Road,side:Road,main:Road,broadway:boolean){
  const rowAt=(road:Road,z:number)=>{
    const rows=road.rows
    let i=rows.length-1
    while(i>1&&rows[i-1].p.z<z)i--
    const a=rows[i].p,q=rows[i-1].p
    return a.clone().lerp(q,(z-a.z)/(q.z-a.z))
  }
  for(let z=24;z> -251;z-=23){
    const a=rowAt(upper,z),d=rowAt(exit,z),q=rowAt(main,z),r=rowAt(side,z)
    const west=Math.min(d.x-5.53,q.x-10.78)
    let east=Math.max(r.x+4.92,q.x+10.78)
    if(broadway||z===24){
      const rail=85.26+.0857*z
      east=z< -73?Math.max(east,rail+9.77):Math.min(east,rail-3.8)
    }
    const top=Math.min(a.y,d.y,r.y),upperEast=Math.min(r.x+4.15,east)
    for(const [level,end] of [[q.y,east],[top,upperEast]]){
      const mid=(west+end)*.5
      b.block('base',mid,level-1.67,z,end-west+1.13,.95,1.12,0x493c38)
      b.block('base',mid,level-2.13,z,end-west+1.38,.15,1.35,0x564442)
    }
    for(const x of [east,west]){
      const high=x===east?q.y-1.44:top-1.44
      b.block('base',x,high*.5,z,.76,high,.76,0x705751)
      b.block('base',x,high-.31,z,1.15,1.5,1.22,0x49332c)
    }
    b.rod('base',new T.Vector3(east,q.y-1.67,z),new T.Vector3(upperEast,top-1.67,z),.4,0x705751,.81)
    for(const p of [a,d,r])if(p.y>top+.3)for(const side of both)
      b.block('base',p.x+side*3.78,top-1.54+(p.y-top)*.5,z,.61,p.y-top+.62,.67,0x685045)
  }
}

export function queensboroApproach(c:Course,kit:Surfaces){
  const b=new Batch(c,kit,'Ed Koch Queensboro Bridge'),surface=new Roadways()
  // The simulation integrates a smoothed alignment away from the switch
  // at the end of each deck. Keep steelwork clear of the diverging rails.
  const lower7=c.dir>0&&c.scenery.some(st=>st.nyc?.id==='718')
  const broadway=c.scenery.some(st=>st.nyc?.id==='R09')
  function fit([x,z,h]:SurveyPoint,ramp:'21st'|'exit'|'Thomson'):SurveyPoint{
    const dz=lower7?9.6*T.MathUtils.smoothstep(z,0,41)*(1-T.MathUtils.smoothstep(z,75,134)):0
    const dx=broadway?(ramp==='exit'?7.3:12.3)*T.MathUtils.smoothstep(x,31,57)*T.MathUtils.smoothstep(z,-197,-80):0
    const drop=ramp!=='21st'&&lower7&&x< -16?2.93*T.MathUtils.smoothstep(-x,15,60)*(1-T.MathUtils.smoothstep(z,86,168)):0
    return [x-dx,z-dz,h-drop]
  }
  const entering=alignment(inbound.map(p=>fit(p,'21st')),4.2)
  const leaving=alignment(outbound.map(p=>fit(p,'exit')),4.2)
  const merging=alignment(thomson.map(p=>fit(p,'Thomson')),4.2)
  const arterial=alignment(through.map(([x,z,h]):SurveyPoint=>{
    // Keep the lower roadway under the Flushing line at the crossing
    // and beside the sunken Broadway tracks at the tunnel mouth.
    const slip=broadway?T.MathUtils.clamp(11.5+.068*z,11.5,20.6)*T.MathUtils.smoothstep(z,-247,-137):0
    const drop=lower7?1.61*T.MathUtils.smoothstep(z,29,90)*(1-T.MathUtils.smoothstep(z,129,196)):0
    return [x-slip,z,h-drop]
  }),4.4)
  for(const road of [entering,leaving]){
    surface.span(road,9.38,true,road===entering)
    supports(b,road,9.38,21,true)
  }
  surface.span(merging,8.9,true,true)
  portals(b,entering,leaving,merging,arterial,broadway)
  surface.span(arterial,20.2,true)
  supports(b,arterial,20.2,26,false)
  surface.span(alignment(bridgeProfile(true),21),18.8,false)
  surface.span(alignment(bridgeProfile(false),21),28.5,false)
  cantilever(b)
  const cars=traffic(kit,[entering,leaving,arterial,merging])
  const deck=surface.build(b)
  b.group.add(deck)
  plazaTower(b,broadway)
  approachSteel(b,broadway)
  b.finish()
  b.group.add(cars.group)
  b.group.position.y=-5.8
  return {group:b.group,update:cars.update,dispose(){cars.dispose();deck.geometry.dispose();b.dispose()}}
}
