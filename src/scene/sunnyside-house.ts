import {HALF,type Batch} from './geometry.ts'
import {type Layout,type Room,mapped} from './hub-plan.ts'
import {box,run,blade,endPad,room} from './hub-room.ts'
import {guard} from './atlas-stack-stairs.ts'
import {entranceFace,plate} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {flight,tubes,column,slab} from './willets-point-steel.ts'
import {across,spans} from './outdoor-members.ts'
import {ceramic} from './irt-surfaces.ts'
import {band} from './sunnyside-arches.ts'
import {queensGlass} from './sunnyside-glass.ts'
import {type House,type Sunnyside,curb,hall,rail,roof,outer,limits,entrances,
  green,cream,warm,teal,tile,base,steel,stone,grey,black} from './sunnyside-plan.ts'

function wall(b:Batch,a:number,z:number,x:number,k:number,y:number,h:number){
  b.sweep(ceramic(b,'square'),a,z,[[x,y],[x,y+h]],tile,1.346)
  b.box('column',(a+z)/2,x,y+.126,.121,.252,z-a,base)
  b.box('paint',(a+z)/2,x-k*.021,y+h-.148,.089,.132,z-a,teal)
  b.box('cement',(a+z)/2,x+k*.096,y+h/2,.145,h,z-a,stone)
}

function windows(b:Batch,site:Sunnyside,h:House,k:number){
  const width=2*h.span-.514
  const count=5,pitch=width/count
  const d=h.mid,x=k*outer
  for(const [a,z] of [[0,.942],[2.166,roof]])wall(b,d-width/2,d+width/2,x,k,a,z-a)
  for(let j=0;j<count;j++){
    const at=d+(j-2)*pitch
    b.box('column',at-pitch/2,x,1.556,.219,1.376,.297,stone)
    b.box('column',at,x,1.549,.16,1.233,pitch-.259,green)
    const tall=1.052,w=pitch-.411
    const glass=h.full&&j===2?(site.id==='714'?(k<0?'Y':'Z'):
      site.id==='715'?(k<0?'bridge':'river'):(k<0?'train':'street')):undefined
    for(const s of [-1,1]){
      const side=s*HALF
      if(glass){
        b.face(queensGlass(b,glass),at,x+s*.097,1.573,w,tall,side)
        if(glass.length>1)for(const m of [-1,1])
          b.box('paint',at+m*w/6,x+s*.131,1.573,.068,tall,.037,green)
      }else{
        b.box('glass',at,x+s*.092,1.552,.047,tall,w,0x94b4b7)
        for(let i=-2;i<=2;i++)b.box('paint',at+w*i/6,x+s*.121,1.551,.037,tall,.035,teal)
        b.box('paint',at,x+s*.119,1.541,.044,.048,w,green)
      }
    }
    if(!glass)b.box('paint',at,x,1.552,.136,tall+.008,w+.006,0x557679)
  }
  b.box('column',d+width/2,x,1.544,.264,1.432,.297,warm)
  for(const y of [.902,2.19])b.box('cement',d,x,y,.298,.113,width+.363,warm)
}

function well(state:Layout,b:Batch,site:Sunnyside,h:House,t:ReturnType<typeof entrances>[number]){
  const {k,s,x,rise,foot,top,width}=t,street=curb(site)
  const l=x-width/2,r=x+width/2,a=Math.min(foot,top),z=Math.max(foot,top)
  const opening=box(hall,a,z,l,r)
  flight(state,b,street,a,z,x,width,k>0?0:rise,k*rise,1,true,0x847e79)
  state.blocks.push({...endPad(opening,k),axis:hall})
  run(state,b,hall,()=>{
    guard({...state.main.ctx[0],b,f:0},{...opening,opening:'down',ascent:k})
    const out=wayfinding(b,'Exit '+h.title+' & Queens Blvd'),inside=wayfinding(b,'Subway','7')
    blade(b,top+k*.463,x,roof,width-.017,k<0?out:inside,k<0?inside:out)
  })
  run(state,b,street,()=>{
    const e=foot-k*.142
    for(const q of [-1,1]){
      const at=x+q*(width/2+.192)
      b.box('cement',(a+z)/2,at,rise/2,.336,rise,z-a,warm)
      b.sweep(ceramic(b,'square'),a,z,[[x+q*(width/2-.017),0],[x+q*(width/2-.017),rise]],cream,1.463)
      b.rod('steel',b.coord(foot,x+q*(width/2-.097),.967),
        b.coord(top,x+q*(width/2-.097),rise+.967),.035,steel)
      b.box('steel',e,at,1.365,.374,2.733,.24,steel)
    }
    // Runner and light follow the lower flight, then open into the tiled
    // hall. The platform stair is above the same pair of concrete walls.
    const last=foot+k*(z-a)*.47
    slab(b,Math.min(foot,last),Math.max(foot,last),l,r,k>0?3.034:3.034+rise*.47,.194,stone,k*rise*.47)
    for(const s of [-1,1]){
      const u=x+s*.088
      b.rod('lamp',b.coord(foot,u,2.784),b.coord(last,u,2.784+rise*.47),.032,0xfff6de,.066)
    }
    const outside=outer*s
    const widthSide=outer-5.782
    const mid=(a+z)/2
    b.box('cement',mid,s*(outer-.437),rise/2,.816,rise,z-a+.071,stone)
    for(const v of [foot+k*.281,top-k*.312]){
      b.box('cement',v,outside,rise/2,.546,rise,.598,warm)
      b.box('cement',v,s*5.877,rise/2,.613,rise,.552,warm)
    }
    b.box('cement',mid,outside,rise/2,.054,rise-.652,z-a-.887,grey)
    b.box('cement',mid,outside+s*.071,rise/2,.068,rise-1.029,z-a-1.23,stone)
    for(const v of [foot+k*.287,top-k*.237]){
      const side=s*5.872
      b.box('cement',v,side,rise/2,.696,rise,.649,warm)
      b.box('cement',v,side,.336,.918,.681,.963,grey)
    }
    for(const y of [.583,rise-.471])b.box('cement',mid,outside+s*.081,y,.194,.148,z-a,warm)
    b.box('cement',e,s*(outer-widthSide/2),rise*.5+1.293,widthSide,rise-2.587,.443,stone)
    const key=plate(b,'bliss-entrance-'+site.id,1268,224,entranceFace(site.title+'|Station','7'))
    b.box('rubber',e-k*.274,x,2.902,width+.219,.442,.129,black)
    b.face(key,e-k*.346,x,2.905,width+.148,.396,k>0?0:Math.PI)
    b.box('steel',e-k*.252,x,2.647,width+.227,.122,.382,steel)
    b.box('lamp',e-k*.251,x,2.583,width+.083,.031,.138,0xfff3c2)
    b.box('column',e-k*.338,x,4.076,.395,.257,.299,green)
    b.box('lamp',e-k*.389,x,3.947,.362,.047,.206,0xffeba4)
    for(let j=0;j<5;j++)b.box('paint',e-k*(.523+.084*j),x,.011,width,.019,.041,0xd9ae37)
  })
  return opening
}

export function viaductHall(state:Layout,b:Batch,site:Sunnyside,h:House,ceilings:Room[]){
  const {a,z}=limits(site,h),d=h.mid
  const apertures=ceilings.map(q=>({...mapped(q.axis,q,hall),axis:hall})).filter(q=>q.a>a&&q.z<z)
  const street=entrances(site,h)
  const wells=street.map(t=>well(state,b,site,h,t))
  room(state,b,box(hall,a,z,-outer,outer),roof,wells,apertures,.846)
  const inverted=apertures.map(({a,z,l,r})=>({a:l,z:r,l:a,r:z}))
  run(state,b,hall,()=>{
    for(const k of [-1,1]){
      const x=k*outer
      windows(b,site,h,k)
      for(const [u,v] of [[a,d-h.span+.262],[d+h.span-.262,z]])wall(b,u,v,x,k,0,roof)
      for(const y of [.216,roof-.147])b.box('cement',(a+z)/2,x+k*.043,y,.386,.223,z-a,warm)
      for(let j=0;j<=10;j++){
        const p=a+(z-a)*j/10
        if(Math.abs(p-d)>h.span)b.box('cement',p,x+k*.128,1.587,.469,3.423,.294,stone)
      }
      const p=k<0?a:z
      b.box('cement',p,0,roof/2,outer*2,roof,.211,warm)
      b.box('paint',p-k*.131,0,1.146,1.162,2.292,.116,green)
      band(b,a,z,x+k*.169,k,2.307)
      for(const u of [2.689,5.697,8.798]){
        const x=k*u
        spans(a,z,x-.119,x+.119,apertures,(u,v)=>tubes(b,u,v,x,2.709))
      }
    }
    for(let i=0;i<14;i++){
      const p=a+.211+(z-a-.422)*i/13
      spans(-outer,outer,p-.073,p+.073,inverted,(l,r)=>across(b,p,l,r,roof-.166,.227,.224,teal))
    }
    for(const t of street){
      const k=t.k
      for(const x of [t.x-t.width/2,t.x+t.width/2]){
        const u=Math.min(t.foot,t.top),v=Math.max(t.foot,t.top)
        b.box('cement',(u+v)/2,x,-.244,.14,.487,v-u,stone)
      }
      const q=t.x-k*.646
      b.box('paint',t.top,q,.034,.304,.042,.157,grey)
    }
    for(const x of [-5.571,5.571]){
      for(const k of [-1,1])column(b,d+k*4.599,x,0,roof,true,.253)
      for(const k of [-1,1]){
        const u=d+k*4.599
        state.blocks.push(box(hall,u-.162,u+.162,x-.157,x+.157))
      }
    }
  })
  // The over-street section has a lower rectangular opening with rounded
  // corners. Clear the floor below both stair wells before adding steel.
  run(state,b,rail,()=>{
    const y=hall.h-.069
    spans(a,z,-outer,outer,wells,(u,v,l,r)=>slab(b,u,v,l,r,y,.349,stone,0,'cement'))
    for(const k of [-1,1]){
      const x=k*(h.span-.123)
      const at=(t:number,h0:number)=>b.coord(d+x-k*1.472*(1-Math.cos(t)),h0,y-1.897+1.502*Math.sin(t))
      b.ribbon('cement',grey,12,(t,j)=>[at(t*HALF,j?outer:-outer),t,j])
      for(const side of [-1,1]){
        const panel=side*outer
        b.ribbon('cement',stone,12,(t,j)=>{
          const p=at(t*HALF,panel)
          if(j)p.y=state.frame(rail,d).y+hall.h
          return [p,t,j]
        })
      }
      for(const t of [-4.428,0,4.428]){
        b.box('paint',d+t,k*6.217,y-.547,.197,.226,.616,green)
        b.box('lamp',d+t,k*6.217,y-.691,.166,.078,.577,0xffefd5)
      }
    }
  })
}
