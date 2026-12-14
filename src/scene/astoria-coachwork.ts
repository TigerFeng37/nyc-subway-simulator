// Dimensions are in metres with the road at Y=0 and nose toward -Z.
import type {Kind} from './road-fleet.ts'
import {Coachwork,panel as f,type Point,trim,glass,paint,wheel} from './vehicle-parts.ts'
import {type Profile,profile,mix,sides} from './vehicle-profile.ts'
import {cabin} from './vehicle-cabin.ts'
import {shell} from './vehicle-body.ts'
import {fascia} from './vehicle-fascia.ts'
import {equipment} from './vehicle-equipment.ts'

// For cars a block away, sample the same body sections more sparsely.
// The roof camber, belt line, windscreen rake and wheels retain their
// stations. Keep separate lenses so brake lights remain visible in queues.
function distantBody(g:Coachwork,p:Profile){
  const {m,sill,ground,begin,stop,van}=p
  const {w,end,front,back,axle,rear,radius}=m
  const top=[-1,-.357,.357,1],path=[0,.5,1]
  const foot=(s:number,z:number):Point=>[s*w*.944,ground,z]
  for(const k of sides){
    const z=k<0?begin:stop,h=sill(z),frontEnd=k<0
    const face=(u:number,t:number):Point=>{
      const q=k*(end-.087)
      return [u*w*mix(.944,.932,t),mix(ground,h,t),q]
    }
    const row=(s:number)=>[foot(s,z),p.side(s,z,h)]
    const cap=van&&!frontEnd
    const lower=[row(-1),[face(-.821,0),face(-.821,1)],[face(.821,0),face(.821,1)],row(1)]
    g.sheet(paint,f.paint,lower)
    if(frontEnd||!p.bed)g.sheet(paint,f.paint,top.map((u,i)=>[lower[i][1],p.screen(k,u,0)]))
    g.sheet(cap?paint:glass,cap?f.paint:f.glass,top.map(u=>[p.screen(k,u,0),p.screen(k,u,1)]))
    g.sheet(paint,f.door,[begin,front,back,stop].map(u=>[foot(k,u),p.side(k,u,sill(u))]))
    g.sheet(paint,van?f.vanWindow:f.farWindow,path.map(t=>[p.sideWindow(k,t,0),p.sideWindow(k,t,1)]))
    g.end(0,h-.231,k*(end-.08),frontEnd?.823:.378,frontEnd?.213:.157,frontEnd?trim:0xb5b4a8)
    for(const s of sides){
      const lens=(t:number,v:number):Point=>[s*t*w,h+v,k*(end-.076)]
      g.face(frontEnd?0xb2c3ce:0xad1412,frontEnd?f.head:f.tail,
        lens(.501,-.203),lens(.832,-.139),lens(.832,-.038),lens(.442,-.111))
    }
    wheel(g,k,w,axle,radius,true)
    wheel(g,k,w,rear,radius,true)
  }
  g.sheet(paint,f.paint,top.map(u=>path.map(t=>p.canopy(u,t))))
}

export function body(kind:Kind,distant=false){
  const p=profile(kind),g=new Coachwork()
  if(distant)distantBody(g,p)
  else{
    shell(g,p)
    cabin(g,p)
    fascia(g,p)
  }
  equipment(g,p,distant)
  return g.build(kind)
}
