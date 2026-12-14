import {stamp} from './vehicle-livery.ts'
import {type Coachwork,type Point,panel as f,alloy,paint,trim,glass,wheel} from './vehicle-parts.ts'
import {type Profile,sides,span} from './vehicle-profile.ts'

const red=0xc72a21,yellow=0xffb725,steel=0x5b6369

// Heavy vehicles have a separate cab and two chassis rails. The box van
// has exposed running gear, the ambulance body wraps around its axle and
// the tanker rides on a tandem bogie.
function underframe(g:Coachwork,p:Profile){
  const {w,end,back,rear,radius:r}=p.m
  const tandem=p.kind==='tanker',ems=p.kind==='ambulance'
  const leading=tandem?rear-1.086:rear,axles=tandem?[leading,rear]:[rear]
  for(const s of sides){
    g.box(s*.435,.821,(end+back)/2,.192,.363,end-back,0x24282b)
    g.box(s*(w-.026),.257,back-.744,.204,.093,1.222,steel,f.chrome)
    g.top(s*(w-.004),.31,back-.744,.168,1.194,0x171a1c)
    for(const z of axles){
      wheel(g,s,w+.024,z,r,false)
      g.box(s*(w-.32),r,z,.196,r*1.85,r*1.41,trim)
      const arc=span(14).map(t=>{
        const a=t*Math.PI,point=(x:number):Point=>[s*x,r+(r+.046)*Math.sin(a),z+(r+.046)*Math.cos(a)]
        return [point(w+.026),point(w-.493)]
      })
      g.sheet(0x202328,0,arc)
    }
    g.box(s*(w-.233),r*.778,rear+r+.049,.481,r*1.09,.014,trim)
    if(ems){
      const x=s*1.119,cut=r+.068
      const arch=span(14).map(t=>[rear-cut*Math.cos(t*Math.PI),r+cut*Math.sin(t*Math.PI)])
      const edge=[[back+.092,.311],[rear-cut,.311],...arch,[rear+cut,.311],[end,.311]]
      g.sheet(0xe7e7e2,0,edge.map(([z,y])=>[[x,y,z],[x,.96,z]]))
      g.sheet(0x71787c,f.chrome,arch.map(([z,y])=>[[x+s*.006,y,z],[x+s*.006,y+.036,z]]))
      for(const [z,length] of [[.378,1.496],[2.72,.837]]){
        g.side(x+s*.005,.645,z,length,.494,steel)
        g.side(x+s*.009,.645,z,length-.023,.472,0xe6e6e3)
        g.side(x+s*.011,.765,z,.118,.058,steel,f.chrome)
        g.side(x+s*.008,.352,z,length+.031,.075,alloy,f.chrome)
      }
      g.end(s*.562,.622,end,1.121,.654,0xe7e7e2)
      g.end(s*.672,.663,end+.021,.863,.328,paint,0,stamp.chevrons)
      g.end(s*.93,.488,end+.034,.128,.041,red,f.marker)
    }else{
      // Ribbed side tank, battery cases and two guards behind the cab.
      const tank=s<0?alloy:steel
      g.box(s*.765,.614,back+.687,.451,.519,1.087,tank,f.chrome)
      for(const k of sides)g.box(s*.771,.609,back+.687+k*.348,.46,.539,.048,trim)
      const length=leading-back-1.842
      if(length>.06)for(const y of [.374,.543])
        g.box(s*.973,y,back+1.278+length/2,.063,.085,length,alloy,f.chrome)
      for(const z of [back+.21,end-.243])g.box(s*.896,.854,z,.246,.203,.268,trim)
    }
    g.box(s*.796,.607,end-.149,.081,.432,.096,steel)
    g.end(s*.771,.764,end+.006,.529,.176,trim)
    g.end(s*.827,.769,end+.019,.184,.128,red,f.tail)
    g.end(s*.663,.769,end+.019,.105,.13,0xf19b34,f.indicator)
    g.end(s*.951,.769,end+.019,.051,.123,0xeee8cd)
  }
  g.box(0,.392,end-.033,2.22,.146,.231,steel)
  g.top(0,.473,end-.033,2.22,.218,alloy,f.chrome)
  for(let j=-4;j<=4;j++)g.end(j*.236,.404,end+.086,.22,.06,j%2?0xf4f2dc:red,f.marker)
  g.end(0,.685,end+.012,.362,.198,trim)
  g.end(0,.685,end+.021,.305,.152,paint,0,stamp.plates)
}

function boxTruck(g:Coachwork,p:Profile,distant:boolean){
  const ems=p.kind==='ambulance',{end,back}=p.m
  const start=back+.092,w=1.123,top=ems?2.867:3.253,length=end-start,mid=(end+start)/2
  g.box(0,(top+.947)*.5,mid,w*2,top-.947,length,0xe7e7e2,ems?0:f.cargo)
  for(const s of sides){
    const x=s*(w+.008)
    if(ems){
      g.side(x,1.659,mid,length,.322,red)
      g.side(x,1.882,mid,length,.045,yellow)
      g.side(x,2.241,mid-.398,1.62,.515,paint,0,stamp.ambulance)
      g.side(x,2.218,end-.762,.638,.643,paint,0,stamp.medic)
      const bank=s<0?f.beaconA:f.beaconB
      for(const z of [end+.03,start-.014]){
        const k=z<0?-1:1
        g.end(s*.836,top-.218,z,.351,.19,trim)
        g.end(s*.836,top-.218,z+k*.008,.315,.162,s<0?red:0xe4e4e1,bank)
      }
      if(distant)continue
      for(let i=0;i<4;i++){
        const z=start+.267+i*(length-.534)/3
        g.side(x,2.689,z,.352,.188,trim)
        g.side(x+s*.006,2.689,z,.299,.144,i%2?0xe6e7db:red,i%2?f.beaconB:f.beaconA)
        g.side(x,1.247,z*.828+mid*.172,.706,.411,paint,0,stamp.compartment)
      }
      g.top(s*.784,top+.019,mid,.041,length-.113,steel,f.chrome)
      g.end(s*.469,2.049,end+.042,.624,.531,glass,f.window)
      g.end(s*.476,1.262,end+.042,.906,.434,paint,0,stamp.chevrons)
    }
    if(distant)continue
    g.end(s*.477,(top+.997)/2,end+.009,.949,top-1.102,trim)
    g.end(s*.477,(top+.997)/2,end+.015,.912,top-1.128,0xd5d7d6,ems?0:f.cargo)
    g.end(s*.266,1.502,end+.025,.046,.834,0x787e7e,f.chrome)
    for(const y of [1.178,1.844,2.364])g.end(s*.962,y,end+.031,.17,.062,0x656b69)
    for(const y of [1.08,top-.098])g.end(s*1.046,y,end+.026,.122,.097,0xad2c12,f.tail)
    for(const y of [.994,top-.028])g.box(x,y,mid,.031,.069,length,alloy,f.chrome)
    for(const z of [start+.025,end-.025])g.box(x,top*.5+.471,z,.028,top-.947,.05,alloy,f.chrome)
    for(const y of [1.081,top-.084])g.side(x+s*.008,y,start+.109,.148,.061,yellow,f.marker)
    if(!ems)for(let j=-7;j<=7;j++)g.side(x+s*.023,1.056,mid+j*length/16,length/16,.043,j%2?red:paint,f.marker)
  }
  if(ems){
    g.end(0,2.508,end+.05,1.228,.27,paint,0,stamp.ems)
    g.top(0,top+.012,mid,1.401,1.383,paint,0,stamp.medic)
  }
}

function tanker(g:Coachwork,p:Profile,distant:boolean){
  const {end,back}=p.m
  const start=back+.118,cy=2.064,r=1.03
  const rows=Array.from({length:21},(_,i)=>{
    const a=i*Math.PI/10
    const ring=(z:number,r:number):Point=>[r*Math.sin(a),cy+r*Math.cos(a),z]
    return [ring(start,0),ring(start,r*.871),ring(start+.21,r),ring(end-.211,r),ring(end,r*.871),ring(end,0)]
  })
  g.sheet(0xb6c0c2,f.chrome,rows)
  if(distant)return
  for(const z of [start+.687,end-.81])
    g.sheet(0x61686b,f.chrome,rows.map(p=>[[p[2][0]*1.01,cy+(p[2][1]-cy)*1.01,z],
      [p[2][0]*1.01,cy+(p[2][1]-cy)*1.01,z+.088]]))
  for(const s of sides){
    g.end(s*.372,1.985,end+.074,.054,2.1,trim)
    g.box(s*.685,.995,(end+start)*.5,.195,.159,end-start-.36,steel)
    for(let j=0;j<17;j++)g.side(s*.795,1.041,start+.337+j*.312,.302,.052,j%2?red:paint,f.marker)
    g.box(s*.275,3.093,(end+start)*.5,.058,.055,end-start-1.37,steel)
  }
  for(let i=0;i<7;i++)g.end(0,1.092+.289*i,end+.09,.811,.053,alloy,f.chrome)
  for(const z of [start+1.26,end-1.26])g.box(0,3.131,z,.461,.088,.428,trim)
  g.end(0,1.88,end+.103,.394,.35,0xef8126)
}

export function cargo(g:Coachwork,p:Profile,distant:boolean){
  if(!distant)underframe(g,p)
  if(p.kind==='tanker')tanker(g,p,distant)
  else boxTruck(g,p,distant)
}
