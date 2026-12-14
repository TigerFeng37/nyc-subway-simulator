import {type Coachwork,type Point,alloy,glass,paint,trim,panel as f} from './vehicle-parts.ts'
import {type Profile,mix,sides,span} from './vehicle-profile.ts'

const heights=[0,.046,.091,.204,.435,.681,.81,.874,.919,.963,1]
const stations=[0,.077,.212,.441,.664,.851,.95,1]
const glassWidth=[-1,-.937,-.734,-.406,0,.406,.734,.937,1]

function glazing(g:Coachwork,p:Profile,k:number){
  const {screen,bed,van}=p
  const color=van&&k>0?paint:glass,finish=color===glass?f.glass:f.paint
  const section=(u:number)=>heights.map(v=>screen(k,u,v))
  g.sheet(color,finish,glassWidth.slice(1,-1).map(section))
  for(const s of sides)g.sheet(paint,f.paint,[section(s*.937),section(s)])
  if(van&&k>0)return

  // The bottom frit masks the cowl. The two slightly offset wipers lie
  // against the curved glass, including at the ends of their sweep.
  if(k<0){
    for(const s of sides){
      const start=s<0?-.864:-.061
      g.sheet(0x121618,0,span(5).map(t=>{
        const u=start+.769*t,v=.093+.086*t+.024*s
        return [screen(k,u,v,.01),screen(k,u,v+.022,.01)]
      }))
      g.sheet(trim,0,[0,1].map(t=>{
        const u=start+.207+.236*t,v=.023+.113*t+.024*s
        return [screen(k,u,v,.013),screen(k,u+.022,v,.013)]
      }))
    }
  }else if(bed||p.saloon){
    const v=bed?.872:.095
    g.sheet(0x941618,f.brake,[-.246,0,.246].map(u=>[screen(k,u,v,.009),screen(k,u,v+.07,.009)]))
  }

}

function mirror(g:Coachwork,p:Profile,s:number){
  const {m,heavy}=p
  const z=m.front+(heavy?.358:.418),y=p.sill(z)+(heavy?.131:.103)
  const cx=m.w+.068,width=heavy?.122:.11,h=heavy?.108:.06
  // Triangular sail and short pedestal under the painted mirror cap.
  g.sheet(trim,0,[[p.sideWindow(s,.027,.06,.01),p.sideWindow(s,.043,.267,.009)],
    [[s*(m.w-.01),y-.088,z+.043],[s*(m.w+.054),y-.018,z+.039]]])
  g.box(s*(m.w-.038),y-.037,z,.184,.044,.058,trim)
  const ring=(a:number,scale:number,d:number):Point=>
    [s*(cx+scale*width*Math.cos(a)),y+h*scale*Math.sin(a),z+d+.019*Math.cos(a)]
  const shape=(t:number)=>[ring(t,.17,-.092),ring(t,.834,-.057),ring(t,1,.026),ring(t,.938,.066)]
  for(const k of sides)g.sheet(k<0?trim:paint,k<0?0:f.paint,span(7).map(t=>shape(k*t*Math.PI)))
  g.sheet(trim,0,span(14).map(t=>[ring(2*Math.PI*t,.94,.066),ring(2*Math.PI*t,.79,.067)]))
  g.sheet(0x899da9,f.chrome,span(14).map(t=>[ring(2*Math.PI*t,.79,.067),ring(2*Math.PI*t,0,.059)]))
  g.sheet(0xe6e7e5,f.indicator,span(4).map(t=>[ring(.02,.24+.59*t,-.094+.035*t),
    ring(.26,.24+.59*t,-.094+.035*t)]))
}

export function doorPosts(p:Profile){
  const {m,bed,van}=p
  const z=van?-.377:bed?m.back-.158:.086
  const first=m.front+(p.heavy?.25:.206),last=m.rear+.056
  return van||bed?[first,z]:[first,z,last]
}

function windows(g:Coachwork,p:Profile,s:number){
  const {m,sideWindow,van,bed,wagon}=p
  const start=.051,top=van?.704:bed?.844:.907
  const width=(v:number)=>mix(m.back-m.front,m.crown-m.rake,v)
  const station=(z:number,v:number)=>(z-mix(m.front,m.rake,v))/width(v)
  const at=(t:number,v:number,d=0)=>sideWindow(s,t,v,d)
  const post=doorPosts(p)[1]
  function bounds(v:number){
    const lo=Math.max(0,1-(v-start)/.151)**2,hi=Math.max(0,1-(top-v)/.21)**2
    const a=(.082+.083*lo+.108*hi)/width(v)
    const b=van?station(post-.056-.012*v,v)-.016*lo-.031*hi:bed?
      1-(.154+.045*(lo+hi))/width(v):
      1-(wagon?.147:.137)-.023*lo-.04*hi+.048*v
    return [a,b] as const
  }
  const levels=heights.slice(1,-1).map(v=>mix(start,top,(v-.046)/.917))
  const points=(v:number)=>{
    const [a,b]=bounds(v)
    return [at(a,v),at(b,v)]
  }
  // A single surround follows the taper of the roof and the rising
  // belt line. The pillars and corners are continuous with the roof.
  const frame=[0,...levels,1]
  g.sheet(paint,f.paint,frame.map(v=>[at(0,v),points(v)[0]]))
  g.sheet(paint,f.paint,frame.map(v=>[points(v)[1],at(1,v)]))
  const run=(v:number,t:number)=>mix(...bounds(v),t)
  for(const [a,b] of [[0,start],[top,1]])
    g.sheet(paint,f.paint,stations.map(t=>[at(run(a,t),a),at(run(b,t),b)]))
  g.sheet(glass,f.window,span(8).map(t=>levels.map(v=>at(run(v,t),v))))
  const trimColor=p.heavy||p.kind==='patrol'?trim:alloy
  for(const [v,k] of [[start,1],[top,-1]]){
    g.sheet(trimColor,f.chrome,stations.map(t=>[at(run(v,t),v,.004),at(run(v,t),v+k*.018,.005)]))
    g.sheet(trim,0,stations.map(t=>[at(run(v,t),v+k*.018,.006),at(run(v,t),v+k*.039,.007)]))
  }
  for(const i of [0,1]){
    g.sheet(trim,0,levels.map(v=>{
      const t=bounds(v)[i]
      return [at(t,v,.003),at(t+(i?-.021:.014),v,.004)]
    }))
  }
  if(!van&&!bed){
    const mullion=(z:number,lean:number,half:number)=>{
      g.sheet(0x0f1317,0,levels.map(v=>{
        const t=station(z+lean*v,v),d=half/width(v)
        return [at(t-d,v,.009),at(t+d,v,.009)]
      }))
    }
    mullion(post,.072,.064)
    if(wagon)mullion(m.rear-.234,-.121,.056)
    else mullion(m.rear-.264,p.hatch?-.249:-.518,.022)
  }
  mirror(g,p,s)
}

function rack(g:Coachwork,p:Profile){
  for(const s of sides){
    const path=(t:number,u:number,y:number):Point=>p.canopy(s*(.875+u),t,y)
    for(const [a,b,h1,h2] of [[-.032,-.032,0,.035],[-.032,.032,.035,.035],[.032,.032,.035,0]]){
      g.sheet(trim,0,stations.map(t=>{
        const h=Math.sin(t*Math.PI)**.37
        return [path(.072+t*.876,a,h*h1),path(.072+t*.876,b,h*h2)]
      }))
    }
  }
}

function spoiler(g:Coachwork,p:Profile){
  const lip=(u:number,v:number,h:number):Point=>{
    const [x,y,z]=p.canopy(u,1)
    return [x,y+h,z+v]
  }
  g.sheet(paint,f.paint,glassWidth.map(u=>[p.canopy(u,.936),lip(u,.092,.013),lip(u,.187,-.009),
    lip(u,.191,-.04),p.screen(1,u,.943)]))
  g.sheet(0x9d1110,f.brake,[-.258,0,.258].map(u=>[lip(u,.197,-.04),lip(u,.197,-.012)]))
}

export function cabin(g:Coachwork,p:Profile){
  for(const s of sides){
    glazing(g,p,s)
    windows(g,p,s)
  }
  g.sheet(paint,f.paint,glassWidth.map(u=>stations.map(t=>p.canopy(u,t))))
  if(p.wagon)rack(g,p)
  if(p.wagon||p.hatch)spoiler(g,p)
}
