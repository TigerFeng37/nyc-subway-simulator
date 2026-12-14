import {type Coachwork,type Point,paint,alloy,trim,panel as f,wheel} from './vehicle-parts.ts'
import {type Profile,mix,sides,span} from './vehicle-profile.ts'
import {doorPosts} from './vehicle-cabin.ts'

export const corners=[-1,-.987,-.956,-.903,-.79,-.69,-.446,0,.446,.69,.79,.903,.956,.987,1]

// The hood / deck lid runs between the painted return of the bumper
// and the foot of the windscreen. Model the raised fender lines on the
// sides of the hood and the slight kick up along the boot shut line.
function deck(g:Coachwork,p:Profile,k:number){
  const nose=k<0,z=nose?p.begin:p.stop
  const point=(u:number,t:number,h=0):Point=>{
    const a=p.fascia(k,u,p.sill(z)),b=p.screen(k,u,0)
    const edge=(1-u*u),power=nose?(p.heavy?.017:.032):.011
    const bulge=Math.exp(-132*(Math.abs(u)-.788)**2)
    const rise=power*(edge+.48*bulge)*Math.sin(t*Math.PI)+.038*t*edge
    const d=mix(z,nose?p.m.front:p.m.back,t)
    return [mix(a[0],b[0],t),p.sill(d)+rise+h,mix(a[2],b[2],t)]
  }
  if(!nose&&p.bed){
    g.sheet(paint,f.paint,corners.map(u=>[point(u,0),[u*p.m.w*.945,p.m.belt,z-.095]]))
    return
  }
  const path=nose?[0,.081,.287,.561,.823,1]:[0,.158,.6,1]
  g.sheet(paint,f.paint,corners.map(u=>path.map(t=>point(u,t))))
  if(nose||p.saloon){
    for(const s of sides){
      g.sheet(0x525860,f.paint,path.map(t=>{
        const u=s*mix(.693,.829,t)
        return [point(u,t,.005),point(u+.009,t,.005)]
      }))
    }
  }
}

function doors(g:Coachwork,p:Profile,s:number){
  const {m,ground,side,sill}=p
  const posts=doorPosts(p),clad=p.heavy||p.wagon
  const edge=m.radius+(clad?.101:.073)
  const a=m.axle+edge,b=p.truck?m.back-.063:m.rear-edge
  const foot=ground+(clad?.129:.069)
  const rocker=(t:number,h:number,x:number)=>side(s,mix(a,b,t),foot+h,x)
  g.sheet(clad?trim:0x989a9b,clad?0:f.paint,span(4).map(t=>[
    rocker(t,-.065,0),rocker(t,-.022,.021),rocker(t,0,.019),rocker(t,.012,0)]))
  if(p.wagon)g.sheet(alloy,f.chrome,span(4).map(t=>[rocker(t,-.019,.025),rocker(t,0,.022)]))
  for(const [i,z] of posts.entries()){
    // Rear door returns leave room for the arch and fuel filler.
    const line=(t:number,d:number):Point=>{
      let v=i===0?mix(Math.max(a,z),z,t):i===1?z+.027*(1-t):mix(b-.014,z,Math.max(0,(t-.452)/.548)**1.36)
      if(i===2)v=Math.min(v,m.rear-Math.sqrt(Math.max(0,edge*edge-(mix(foot,sill(v),t)-m.radius)**2)))
      return side(s,v+d,mix(foot,sill(v),t),.011)
    }
    g.sheet(0x43474c,f.paint,span(12).map(t=>[line(t,-.004),line(t,.004)]))
    if(!i)continue
    const center=z-(i===2?.323:.171),y=sill(center)-.128
    const recess=(t:number,d:number)=>{
      const height=.033*Math.sqrt(1-t*t)
      return side(s,center+t*.105,y+d*height,.012)
    }
    g.sheet(0x9b9b9a,f.paint,[-1,-.75,0,.75,1].map(t=>[recess(t,-1),recess(t,1)]))
    g.sheet(p.heavy?trim:alloy,p.heavy?0:f.chrome,[-1,-.78,.42,.79,1].map(t=>{
      const out=.015+.023*(1-t*t)
      return [side(s,center+t*.097,y-.012,out),side(s,center+t*.097,y+.012,out+.003)]
    }))
  }
  if(p.van){
    const z=posts[1]+.036
    for(const d of [z,1.549])
      g.sheet(0x595c5d,f.paint,p.breaks.slice(1).map(t=>{
        const y=Math.max(d>0?.857:ground,mix(ground,sill(d),t))
        return [side(s,d,y,.009),side(s,d+.012,y,.009)]
      }))
    g.side(s*(m.w+.009),m.belt-.283,1.457,1.442,.023,trim)
  }
}

function flanks(g:Coachwork,p:Profile,s:number){
  const {ground,m,breaks,side,sill}=p
  const r=m.radius,clad=p.wagon||p.heavy
  const arch=r+(clad?.066:.039),lip=clad?.047:.024
  function section(z:number,low=ground){
    return breaks.map(t=>side(s,z,Math.max(low,mix(ground,sill(z),t))))
  }
  const rows=[section(p.begin)]
  const axles=p.truck?[m.axle]:[m.axle,m.rear]
  for(const [i,axle] of axles.entries()){
    const path:Point[][]=[],well:Point[][]=[]
    if(i){
      const mid=(m.axle+m.rear)*.5
      for(const d of [m.axle+arch+.22,mid-.43,mid,mid+.43,m.rear-arch-.22])rows.push(section(d))
    }
    const count=18
    for(let j=-1;j<=count+1;j++){
      const a=Math.PI*Math.min(count,Math.max(0,j))/count
      const point=(radius:number,out:number)=>{
        const y=j<0||j>count?ground:r+radius*Math.sin(a),z=axle-radius*Math.cos(a)
        return side(s,z,y,out)
      }
      const at=point(arch,0)
      rows.push(section(at[2],at[1]))
      path.push([point(arch+lip,.006),point(arch+.012,.017),point(arch,.013)])
      well.push([point(arch,.013),[s*(m.w-.296),at[1],at[2]],[s*(m.w-.296),ground,axle]])
    }
    g.sheet(clad?0x242627:0xe0e0df,clad?f.rubber:f.paint,path)
    g.sheet(0x0c0e11,f.rubber,well)
    wheel(g,s,m.w,axle,r,false)
  }
  rows.push(section(p.truck?m.back:p.stop))
  g.sheet(paint,f.door,rows)
  doors(g,p,s)
}

export function shell(g:Coachwork,p:Profile){
  const {m,ground}=p
  const rear=p.truck?m.back:p.stop
  g.top(0,ground,(p.begin+rear)*.5,m.w*1.805,rear-p.begin,0x101416,f.rubber)
  for(const k of sides){
    flanks(g,p,k)
    if(p.truck&&k>0){
      g.sheet(paint,f.paint,sides.map(s=>p.breaks.map(v=>p.side(s,m.back,mix(ground,m.belt,v)))))
      continue
    }
    const z=k<0?p.begin:p.stop
    g.sheet(paint,f.paint,corners.map(u=>p.breaks.map(v=>p.fascia(k,u,mix(ground,p.sill(z),v)))))
    deck(g,p,k)
  }
}
