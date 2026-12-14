import {models,warning} from './road-fleet.ts'
import {stamp} from './vehicle-livery.ts'
import {type Coachwork,type Point,panel as f,alloy,paint,trim,glass} from './vehicle-parts.ts'
import {cargo} from './vehicle-trucks.ts'
import {type Profile,sides,span,mix} from './vehicle-profile.ts'

const blue=0x134e90,yellow=0xffbd21,red=0xbf201a
const colors=[[0,0],[0xff2321,0x1764ff],[0xfc1710,0xf6f4e3],[0xffbd0d,0xffbd0d]]

// Follow the door's convex section. A decal only a few mm above the
// paint stays legible at grazing angles without masking the handles.
function badge(g:Coachwork,p:Profile,s:number,z:number,y:number,width:number,height:number,
  c:number,id?:number){
  const columns=width>1.2?10:5,rows=height>.18?6:1
  g.sheet(c,0,span(columns).map(t=>span(rows).map(v=>
    p.side(s,z-s*(t-.5)*width,y+(v-.5)*height,.011))),id)
}

function lightbar(g:Coachwork,p:Profile,distant:boolean){
  const {kind,m}=p,{roof,rake,crown,w,end,belt}=m
  const mode=warning(kind),t=kind==='verizon'
  const y=roof+.121,z=t?rake+.299:Math.min(.01,(rake+crown)*.5)
  const beam=(s:number)=>s<0?f.beaconA:f.beaconB
  const color=(s:number)=>colors[mode][s<0?0:1]
  const width=t?1.03:1.322
  g.box(0,y-.049,z,width,.031,.239,trim)
  for(const s of sides){
    if(distant){
      g.box(s*width*.251,y,z,width*.49,.084,.225,color(s),beam(s))
      continue
    }
    g.box(s*width*.377,y-.111,z,.121,.125,.15,trim)
    g.box(s*width*.26,y+.043,z,width*.472,.018,.235,0x303638)
    g.box(s*width*.261,y,z,width*.464,.074,.212,0x54595b)
    for(let j=0;j<4;j++){
      const x=s*width*(.093+j*.113)
      for(const k of sides)g.end(x,y,z+k*.111,width*.104,.059,color(s),beam(s))
    }
    g.side(s*width*.495,y,z,.201,.056,color(s),beam(s))
    const h=belt*(p.wagon?.811:.726)
    for(const k of sides){
      const x=k<0?.274:w*.741
      const pos=k<0?p.fascia(k,s*x/w,h,.031):[0,belt-.376,end+.017]
      const d=pos[2]
      g.end(s*x,pos[1],d,.139,.066,trim)
      g.end(s*x,pos[1],d+k*.005,.114,.041,color(s),beam(s))
    }
  }
}

function patrol(g:Coachwork,p:Profile,distant:boolean){
  const {w,belt,roof,end}=p.m
  for(const s of sides){
    if(distant){
      g.side(s*(w+.003),belt-.254,.012,2.08,.304,paint,0,stamp.patrol)
      continue
    }
    const y=belt-.234
    badge(g,p,s,.004,y,1.938,.286,paint,stamp.patrol)
    for(const k of sides)badge(g,p,s,k*1.477,y+.123,1.015,.041,blue)
    const x=s*.388
    g.box(x,.615,-end-.067,.058,.551,.116,trim)
    g.box(x,.652,-end-.128,.062,.353,.016,0x2a3034)
    g.box(s*.516,.492,-end-.071,.261,.049,.086,trim)
  }
  if(!distant){
    for(const y of [.411,.815])g.box(0,y,-end-.094,.84,.039,.041,trim)
    g.sheet(blue,0,span(6).map(t=>[p.screen(1,(t-.5)*1.2,.125,.012),
      p.screen(1,(t-.5)*1.2,.361,.012)]),stamp.patrolRear)
    g.sheet(paint,0,span(8).map(t=>span(3).map(v=>p.canopy((t-.5)*1.432,.752-.232*v,.006))),stamp.unit)
    g.box(.391,roof+.118,1.17,.014,.344,.014,trim)
    g.box(.392,roof-.017,1.17,.066,.064,.078,trim)
  }
}

function ladder(g:Coachwork,x:number,y:number,z:number,length:number,color:number){
  for(const k of sides){
    g.box(x+k*.241,y,z,.062,.117,length,color)
    for(const s of sides)g.box(x+k*.241,y,z+s*length*.497,.071,.126,.092,trim)
  }
  const steps=Math.floor(length/.306)
  for(let j=0;j<steps;j++)
    g.box(x,y,z+(j-(steps-1)*.5)*.306,.433,.045,.045,alloy,f.chrome)
}

function van(g:Coachwork,p:Profile,distant:boolean){
  const {w,roof,rake,crown}=p.m
  const utility=p.kind==='verizon'
  const upper=(s:number,z:number,v:number,d:number):Point=>{
    const a=mix(p.m.front,rake,v),b=mix(p.m.back,crown,v)
    return p.sideWindow(s,(z-a)/(b-a),v,d)
  }
  if(utility){
    for(const s of sides){
      if(distant)g.side(s*(w*.974),1.603,.949,1.65,.485,paint,0,stamp.verizon)
      else{
        g.sheet(paint,0,span(6).map(t=>span(5).map(v=>
          upper(s,.901-s*(t-.5)*1.64,.266+.427*v,.011))),stamp.verizon)
        badge(g,p,s,.095,.923,4.246,.069,red)
      }
    }
    if(!distant){
      for(const z of [-.396,.952,1.712])g.box(0,roof+.017,z,w*1.931,.071,.067,trim)
      for(const s of sides)ladder(g,s*.435,roof+.109,.69,3.068,s>0?0xe56f1a:0xdbb428)
    }
  }
  if(distant)return
  // The two rear doors are inset in the body and taper with the roof.
  const door=(l:number,r:number,b:number,t:number,d:number,c:number,finish=0,decal?:number)=>{
    g.sheet(c,finish,span(4).map(x=>span(4).map(y=>p.screen(1,mix(l,r,x),mix(b,t,y),d))),decal)
  }
  for(const s of sides){
    for(const z of [-.339,1.549]){
      g.sheet(0x4b5557,f.paint,span(6).map(t=>[upper(s,z,t*.881,.011),upper(s,z+.011,t*.881,.011)]))
    }
    door(s*.029,s*.874,.201,.833,.008,trim)
    door(s*.048,s*.856,.221,.811,.014,glass,f.window)
    door(s*.894,s*.991,.003,.395,.015,0x84131a)
    door(s*.903,s*.978,.051,.295,.022,red,f.tail)
    for(const t of [.111,.712])door(s*.868,s*.954,t,t+.051,.015,alloy,f.chrome)
  }
  door(-.008,.008,0,.954,.009,trim)
  door(-.232,.232,.892,.948,.012,red,f.brake)
  if(utility)door(-.481,.481,.013,.197,.019,paint,0,stamp.caution)
  else door(-.247,-.048,.06,.113,.013,trim)
}

function bed(g:Coachwork,p:Profile,distant:boolean){
  const {kind,m}=p,{w,belt,back,end}=m
  const length=end-back-.177,z=back+length/2+.053
  // The open bed has a ribbed liner, two wheel houses and a rolled lip.
  g.top(0,belt-.306,z,1.857*w,length+.169,trim)
  for(const s of sides){
    g.side(s*(w-.134),belt-.127,z,length+.082,.391,0x343739)
    g.box(s*(w-.099),belt+.019,z,.126,.048,length+.039,trim)
    g.end(0,belt-.125,z+s*(length/2+.008),1.77*w,.391,trim)
    g.box(s*(w-.258),belt-.213,z,.32,.197,.82,0x2c3032)
    if(!distant){
      for(let j=0;j<5;j++)g.top(s*(.07+.132*j),belt-.3,z,.041,length-.046,0x393d40)
    }
  }
  g.end(0,belt-.181,end+.026,.341,.097,trim)
  if(kind==='pickup')return

  const power=kind==='coned',id=power?stamp.coned:stamp.mta
  const y=belt+.192
  for(const s of sides){
    if(!distant){
      badge(g,p,s,power?-.622:-.481,belt-.359,.954,.306,paint,id)
      badge(g,p,s,0,belt-.132,2*end-.65,.064,blue)
      badge(g,p,s,1.408,belt-.195,1.98,.048,power?0x70baca:yellow)
    }
    g.box(s*(w-.124),y,z,.327,.403,length,0xe5e8e6)
    if(distant)continue
    const l=length/3
    for(let j=-1;j<=1;j++){
      g.side(s*(w+.046),y,z+j*l,l-.013,.371,0x687279)
      g.side(s*(w+.051),y,z+j*l,l-.043,.334,0xe2e6e6)
      g.side(s*(w+.054),y+.084,z+j*l,.113,.057,trim)
    }
    g.end(s*(w-.12),y,end-.056,.236,.096,yellow,s<0?f.beaconA:f.beaconB)
  }
  if(distant)return
  g.end(0,y-.019,end-.058,1.391,.329,paint,0,stamp.workStripes)
  g.end(0,y-.013,end-.051,.693,.231,paint,0,stamp.caution)
  if(power){
    // Cable reel between the side lockers, flanked by an insulated boom
    // in its transport cradle and a fibreglass bucket at the tailgate.
    const step=(a:number,r:number,x:number):Point=>[x,belt+.324+Math.sin(a)*r,1.052+Math.cos(a)*r]
    const ring=(r:number,a:number,b:number,col:number)=>{
      g.sheet(col,0,Array.from({length:17},(_,j)=>[step(j*Math.PI/8,r,a),step(j*Math.PI/8,r,b)]))
    }
    ring(.394,-.525,.29,trim)
    for(const s of sides){
      const x=-.12+s*.437
      ring(.46,x-.029,x+.029,0x9d7b54)
      g.sheet(0xc6a379,0,Array.from({length:17},(_,i)=>[step(i*Math.PI/8,.46,x+s*.029),step(i*Math.PI/8,.046,x+s*.029)]))
      g.box(.627,belt+.573,1.21+s*.537,.14,.498,.101,trim)
    }
    for(let j=0;j<7;j++)ring(.4,-.491+j*.116,-.474+j*.116,0x454446)
    g.box(.627,belt+.884,.378,.256,.209,1.476,0xeadfbd)
    g.box(.627,belt+.884,1.532,.202,.163,.924,0xf4f1df)
    g.box(.627,belt+.891,1.049,.274,.229,.145,yellow)
    g.box(.627,belt+.736,1.511,.084,.068,.863,alloy,f.chrome)
    for(const s of sides){
      g.box(.627+s*.141,belt+.866,.359,.022,.042,1.337,0x54585a)
      g.box(.627+s*.094,belt+.789,1.906,.041,.348,.124,trim)
    }
    // Tapered bucket with a rolled top and a recessed interior.
    const bucket=(t:number,r:number,h:number):Point=>{
      const q=(x:number)=>Math.sign(x)*Math.abs(x)**.42
      return [.399+r*q(Math.cos(t)),belt+h,2.303+r*q(Math.sin(t))]
    }
    const ringRows=span(24).map(t=>t*Math.PI*2)
    g.sheet(0xf0ecdc,0,ringRows.map(t=>[bucket(t,.255,.426),bucket(t,.291,.478),
      bucket(t,.322,1.016),bucket(t,.336,1.025),bucket(t,.337,1.076),bucket(t,.299,1.076)]))
    g.sheet(0x727470,0,ringRows.map(t=>[bucket(t,.299,1.076),bucket(t,.253,.523),bucket(t,0,.521)]))
    g.sheet(yellow,0,ringRows.map(t=>[bucket(t,.327,.942),bucket(t,.327,.986)]))
  }else{
    for(const u of [1.03,2.212]){
      for(const s of sides)g.box(s*.746,belt+.662,u,.063,.616,.081,trim)
      g.box(0,belt+.944,u,1.694,.068,.075,trim)
    }
    ladder(g,0,belt+1.041,1.37,2.538,0xeab730)
    for(const s of sides){
      g.box(s*.458,belt+.031,1.764,.305,.53,.794,0x19487e)
      g.box(s*.458,belt+.292,1.764,.319,.08,.81,0x315c88)
    }
  }
}

export function equipment(g:Coachwork,p:Profile,distant:boolean){
  const {kind}=p
  if(warning(kind))lightbar(g,p,distant)
  switch(kind){
    case 'patrol':return patrol(g,p,distant)
    case 'van':case 'verizon':return van(g,p,distant)
    case 'pickup':case 'coned':case 'mta':return bed(g,p,distant)
    case 'truck':case 'ambulance':case 'tanker':return cargo(g,p,distant)
    case 'taxi':{
      const {roof,w,belt}=models.taxi,y=roof+.105
      g.box(0,y,.16,.592,.197,.293,trim)
      for(const s of sides){
        g.end(0,y,.16+s*.151,.559,.163,paint,0,stamp.roofLight,s)
        if(distant)g.side(s*w,belt-.311,-.481,.986,.372,paint,0,stamp.taxi)
        else badge(g,p,s,-.519,belt-.326,.91,.284,paint,stamp.taxi)
      }
    }
  }
}
