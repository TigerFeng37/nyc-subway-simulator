import {accent} from './shore-finish.ts'
import {SphereGeometry} from 'three'
import type {Course} from '../course.ts'
import {williamsburgRoad,williamsburgWalk} from '../nyc-east-river.ts'
import {type Span,waterLevel} from '../nyc-land.ts'
import {type Batch} from './geometry.ts'
import {both,center,middle,pale,blue,grey,black,pink,beam,lattice,catwalk,
  luminaire,road,railing,rhythm,beacon,conduits} from './nyc-bridge-steel.ts'

const sphere=new SphereGeometry(.5,14,10)
export function suspension(c:Course,p:Span){
  const man=p.kind==='manhattan'
  const south=c.line.code==='NYCN'||c.line.code==='NYCQ'
  // On the Manhattan Bridge the Sixth Avenue and Broadway tracks run at
  // the outer edges of the bridge, under the pair of upper roadways.
  const side=(south?1:-1)*c.dir
  const x=-1.93-(man?side*10.92:0)
  const half=man?224.028:243.84
  const anchor=half+(man?220.98:181.33)
  return {man,x,side,d:center(p),half,anchor,color:man?blue:grey,
    width:man?36.58:35.97,cap:man?58.16:54.8}
}
type Survey=ReturnType<typeof suspension>

function tower(b:Batch,q:Survey,d:number,y:number,level:number){
  const {man,x,color,cap}=q,head=man?14.94:8.324
  const z0=level-b.frame(d).y,main=man?0x52788a:0x5d7277
  const towerTop=y+cap
  // Each leg is independently battered toward its cable saddle. Truss
  // portals are above the upper road deck, well clear of the lower trains.
  for(const s of both){
    const u=x+s*(man?11.052:7.833)
    const pedestal=man?9.024:7.97
    b.box('cement',d,u,z0+.22,pedestal,4.116,13.772,0x716e65)
    for(const k of both)b.pole('cement',d+k*6.755,u,z0+.211,pedestal*.496,4.096,0x756e61)
    const floor=-7.28
    b.box('cement',d,u,middle(z0+1.98,floor),pedestal-.82,floor-z0-1.98,9.314,0xb5aa92)
    b.box('cement',d,u,floor-.483,pedestal-.23,.89,10.076,0xafa48d)
    for(const k of both){
      const v=u+k*(man?4.937:3.31)
      for(const j of both){
        const p=b.coord(d+j*2.53,v,floor)
        const m=b.coord(d+j*1.227,v,towerTop)
        b.rod('column',p,m,.594,main,1.234)
        const cheek=v+k*(man?.621:.437)
        b.rod(lattice(b),b.coord(d+j*2.746,cheek,floor),
          b.coord(d+j*1.447,cheek,towerTop),man?.514:.255,pale,.188)
      }
      for(let n=0;n<8;n++){
        const h=7.81+(towerTop-7.91)*n/8,t=7.81+(towerTop-7.91)*(n+1)/8
        const longitudinal=(height:number)=>2.53-1.301*(height-floor)/(towerTop-floor)
        for(const j of both)b.rod('column',b.coord(d+j*longitudinal(h),v,h),
          b.coord(d-j*longitudinal(t),v,t),.148,main,.294)
      }
    }
    for(let n=0;n<=8;n++){
      const h=10.627+(towerTop-10.627)*n/8
      b.box('column',d,u,h,man?11.327:7.258,.568,5.21-2.013*n/8,main)
    }
    if(man){
      // The stamped copper finials are separate from the saddle boxes.
      for(const k of both){
        const v=u+k*4.937
        b.box('column',d,v,towerTop+1.391,2.014,3.047,3.27,main)
        for(const h of [2.886,3.22])b.box('steel',d,v,towerTop+h,2.318,.172,3.459,pale)
        b.place(sphere,'paint',d,v,towerTop+3.661,1.659,1.477,1.639,0x839b9f)
        b.pole('steel',d,v,towerTop+4.591,.142,1.382,main)
      }
    }else{
      b.box('column',d,u,towerTop+.56,4.9,1.268,5.9,main)
      for(const k of both)b.box('steel',d+k*1.436,u,towerTop+1.34,4.36,.385,1.31,pale)
    }
    beacon(b,d,u,towerTop+(man?4.573:1.66),true)
    // Frosted lights at water level and horizontal pier fenders.
    for(const depth of [0,.447,.977,1.38])b.box('sleeper',d,u,z0+depth,pedestal+.42,.252,18.53,0x665842)
    for(const j of both)b.box('sleeper',d+j*8.911,u,z0+.74,pedestal+.783,1.924,.446,0x4d4432)
  }
  const l=x-head,r=x+head
  const opening=man?13.929:12.863
  const rows=man?4:3
  for(let i=0;i<=rows;i++){
    const h=opening+(towerTop-opening)*i/rows
    b.box('column',d,x,h,r-l,1.065,1.031,main)
    b.box('steel',d,x,h+.498,r-l,.24,1.545,color)
    if(i===rows)continue
    const t=opening+(towerTop-opening)*(i+1)/rows
    for(const k of both){
      const u=k>0?r:l,v=k>0?l:r
      if(man){
        b.rod(lattice(b),b.coord(d,u,h),b.coord(d,x,t),.342,pale,.786)
        b.rod(lattice(b),b.coord(d,u,t),b.coord(d,x,h),.352,pale,.775)
      }else b.rod('column',b.coord(d,u,h),b.coord(d,v,t),.33,color,.767)
    }
  }
  if(man){
    // Pointed truss arch above the center road lanes.
    const point=(t:number)=>b.coord(d,x+t*head,opening+7.91-11.26*t*t)
    for(let i=-9;i<9;i++)b.rod('column',point(i/9),point((i+1)/9),.512,main,1.138)
  }
}

function suspensionCables(b:Batch,q:Survey,y:number){
  const {half,d,anchor,man,cap,x}=q
  const saddle=y+cap,belly=man?8.94:10.92
  const high=(u:number)=>{
    const v=Math.abs(u),grade=b.frame(d).y-b.frame(d+u).y
    if(v<=half)return belly+(saddle-belly)*(u/half)**2+grade
    const t=(v-half)/(anchor-half)
    return (saddle+grade)*(1-t)+3.217*t-(man?9.082:1.56)*4*t*(1-t)
  }
  const spacing=man?7.4676:7.62
  const ropes=man?[6.149,15.983]:[4.612,11.065]
  const divisions=man?60:64
  const vertices:number[]=[]
  for(let j=-divisions/2;j<=divisions/2;j++)vertices.push(half*j/(divisions/2))
  for(let j=1;j<=30;j++)vertices.push(-(half+j*(anchor-half)/30),half+j*(anchor-half)/30)
  vertices.sort((a,b)=>a-b)
  for(const s of both)for(const r of ropes){
    const u=x+s*r,col=man?0xbdc9c4:0x657b81
    const cable=(i:number,dh=0)=>b.coord(d+vertices[i],u,high(vertices[i])+dh)
    for(let i=1;i<vertices.length;i++){
      b.rod('column',cable(i-1),cable(i),man?.247:.236,col)
      if(r!==ropes[1])continue
      b.rod('steel',cable(i-1,.8),cable(i,.8),.018,0x6f7979)
      if(i%2===0){
        const p=cable(i,.51)
        accent(b,p.x,p.y,p.z,man?0xe1efff:0xffe7c4,1.06)
      }
    }
    const reach=man?anchor:half
    rhythm(-reach,reach,0,spacing,v=>{
      const h=high(v),low=man?5.383:8.207
      if(h<low+.5)return
      b.pole('steel',d+v,u,middle(low,h),.041,h-low,col)
      b.pole('column',d+v,u,h-.338,.102,.511,0x596767)
    })
  }
  for(const k of both){
    const at=d+k*anchor
    const h=b.frame(at).y+7.79
    b.box('cement',at,x,-h/2-1.631,32.9,h,23.484,0xaaa18c)
    for(const side of both){
      b.box('cement',at,x+side*(man?17.122:18.927),.017,2.51,10.408,22.93,0x9e927a)
      b.box('cement',at,x+side*(man?17.122:18.927),5.227,3.072,.572,23.224,0xc4b899)
    }
  }
}

// Towers and cable profiles remain visible at a greater distance than
// individual deck tiles, so a skyline does not disappear at a tile seam.
// Road sightlines extend well past the streamed rail tiles, especially
// looking back from a portal. Keep the pavement with the distant towers.
export function suspensionRoads(b:Batch,p:Span){
  const {x,d,man}=suspension(b.course,p)
  if(man){
    road(b,p,p.from,p.to,x,.07,11.59,3,true)
    for(const k of both)road(b,p,p.from,p.to,x+k*10.92,5.931,8.472,2,true)
  }else{
    const sign=b.course.dir*(b.course.line.code==='NYCM'?-1:1)
    b.grade(u=>williamsburgRoad(sign*(u-d)),()=>{
      for(const k of both)road(b,p,p.from,p.to,x+k*11.235,0,13.41,4,true)
    })
  }
}

export function suspensionSkyline(b:Batch,p:Span){
  suspensionRoads(b,p)
  const q=suspension(b.course,p),m=center(p)
  const base=b.frame(m).y
  for(const k of both){
    const here=m+k*q.half
    tower(b,q,here,base-b.frame(here).y,waterLevel(p.kind))
  }
  suspensionCables(b,q,0)
}

function otherPair(b:Batch,a:number,z:number,m:number,p:Span){
  for(const s of both){
    const x=m+s*1.93
    b.sweep('base',a,z,[[x-1.552,-.37],[x+1.552,-.37]],0x424448)
    for(const k of both){
      const u=x+k*.75
      b.sweep('grime',a,z,[[u-.074,-.17],[u,-.14],[u,-.048],[u+.042,-.044],[u+.041,0],[u-.042,0],
        [u-.041,-.046],[u,-.046],[u,-.14],[u+.07,-.17]],0x98806c)
      b.sweep('chrome',a,z,[[u-.031,.002],[u+.031,.002]],0xc9c8bc)
    }
    const u=x+s*1.139
    b.sweep('base',a,z,[[u-.091,.123],[u-.091,.218],[u+.091,.218],[u+.091,.123]],0x867568)
    rhythm(a,z,center(p),.641,d=>b.box('sleeper',d,x,-.244,2.676,.171,.203,0x56463b))
  }
}

// Only the driven pair has a running tunnel generated by way.ts. Give
// the opposite pair a recessed throat rather than stopping the rails in air.
function companionPortal(b:Batch,p:Span,m:number,d:number,k:number){
  const end=d+k*14,a=Math.min(d,end),z=Math.max(d,end)
  otherPair(b,a,z,m,p)
  b.sweep('cement',a,z,[[m-4.32,-.46],[m-4.32,5.54],[m+4.32,5.54],[m+4.32,-.46]],0x82786a)
  b.sweep('base',a,z,[[m-4,-.41],[m-4,4.51],[m+4,4.51],[m+4,-.41],[m-4,-.41]],0x282724)
  b.box('gloom',end,m,2.05,8.61,5.14,.25)
  b.box('cement',d,m,5.02,8.64,1.04,.91,0x8e8981)
  for(const s of both){
    b.box('cement',d,m+s*4.16,2.08,.32,4.93,.94,0x958b7f)
    b.box('lamp',d-k*.49,m+s*3.89,4.12,.22,.13,.19,0xffdfbc)
  }
  for(let i=0;i<14;i+=3)b.box('column',d+k*i,m,2.08,.29,4.94,.58,black)
}

function manhattanDeck(b:Batch,p:Span,q:Survey,a:number,z:number,enclosed:boolean){
  const x=q.x
  const pitch=4.48
  const truss=0x9ca8a9
  const opposite=x-q.side*10.92
  otherPair(b,a,z,opposite,p)
  if(Math.abs(a-p.from)<.0001)companionPortal(b,p,opposite,p.from,-1)
  if(Math.abs(z-p.to)<.0001)companionPortal(b,p,opposite,p.to,1)
  for(const k of both){
    const m=x+k*10.92
    // The suspension diagonals end at the anchorages, not the upper
    // carriageways. Open approach bents carry the same deck girders.
    for(const off of [-3.846,-2.442,-1.214,0,1.214,2.442,3.846])
      beam(b,a,z,m+off,5.252,.197,.533,0x46555c)
    if(!enclosed)rhythm(a,z,q.d,12.192,d=>{
      b.box('column',d,m,4.796,9.46,.39,.54,blue)
      for(const s of both){
        b.box('column',d,m+s*4.54,2.14,.344,5.04,.472,blue)
        b.rod('column',b.coord(d,m+s*4.54,3.54),b.coord(d,m+s*3.62,4.68),.224,blue,.31)
      }
    })
    for(const sign of both){
      const u=m+sign*4.54,v=u+sign*.492
      conduits(b,p,a,z,m,sign,!enclosed)
      catwalk(b,a,z,m+sign*3.963,.926,-.081,0x807257)
      railing(b,p,a,z,m+sign*4.398,-.04,1.153,0xb6a06c,false,2.24)
      if(!enclosed){
        railing(b,p,a,z,u,-.082,1.901,grey,true,2.24)
        continue
      }
      beam(b,a,z,u,5.529,.553,.569,blue)
      beam(b,a,z,u,-.447,.496,.884,blue)
      for(const h of [.217,2.886,3.062,3.208]){
        b.sweep('base',a,z,[[u-sign*.19,h-.041],[u-sign*.146,h-.041],[u-sign*.146,h+.041],[u-sign*.19,h+.041]],0x3d4141)
      }
      rhythm(a,z,q.d,pitch,(d,i)=>{
        const low=i%2===0?-.059:5.21,top=i%2===0?5.21:-.059
        b.rod(lattice(b),b.coord(d,u,low),b.coord(d+pitch,u,top),.201,truss,.303)
        b.box('column',d,u,2.674,.193,5.62,.145,truss)
        b.box('column',d,u,low,.431,.655,.772,blue)
        // The flange on the rail face picks up a line of daylight.
        b.box('steel',d,u-sign*.114,2.633,.048,5.255,.162,pale)
        for(const y of [low-.17,low+.14])for(const j of [-1,0,1])
          b.box('paint',d+j*.233,u-sign*.232,y,.038,.047,.047,0xbac3be)
        if(sign===k){
          b.box('column',d,m,4.827,9.28,.25,.156,0x425862)
          b.box('column',d,m,4.724,9.375,.093,.301,0x51666b)
          if(i%4===0)b.box('strip',d,u-sign*.363,3.956,.114,.201,.453,0xffe8b5)
        }
        if(i%3===0)b.box('column',d,v,5.659,.226,1.436,.193,blue)
      })
    }
    catwalk(b,a,z,x+k*16.978,2.159,.127,grey)
    railing(b,p,a,z,x+k*18.045,.127,1.248,0x485c66,true)
    rhythm(a,z,q.d,26.88,d=>luminaire(b,d,x+k*17.958,.127,-k,grey))
  }
}

function williamsburgDeck(b:Batch,p:Span,q:Survey,a:number,z:number,enclosed:boolean){
  const x=q.x,pitch=5.08
  const sign=b.course.dir*(b.course.line.code==='NYCM'?-1:1)
  const avenue=(d:number)=>williamsburgRoad(sign*(d-q.d))
  const path=(d:number)=>williamsburgWalk(sign*(d-q.d))
  for(const k of both){
    const inner=x+k*4.489,outer=x+k*11.149,walk=x+k*6.125
    conduits(b,p,a,z,x,k,!enclosed)
    beam(b,a,z,inner,-.268,.413,.813,grey)
    // Road and walkway cross the railway grade on the side spans.
    // The clearance under the walkway is open at train-window height
    // near mid-channel, with a higher rail position toward the anchors.
    b.grade(avenue,()=>{
      beam(b,a,z,outer,-.164,.712,.995,grey)
      beam(b,a,z,x+k*(q.width/2-.23),-.94,.681,1.333,q.color)
    })
    b.grade(path,()=>{
      catwalk(b,a,z,walk,3.204,0,grey)
      for(const s of both)railing(b,p,a,z,walk+s*1.531,0,1.498,pink,true,2.54)
      beam(b,a,z,inner,-.418,.265,.652,pale)
      rhythm(a,z,q.d,25.4,d=>luminaire(b,d,x+k*7.511,0,-k,pink))
    })
    railing(b,p,a,z,x+k*4.155,-.048,1.339,grey,false,2.54)
    if(enclosed){
      beam(b,a,z,inner,7.091,.433,.487,grey)
      beam(b,a,z,outer,9.432,.642,.843,grey)
    }
    rhythm(a,z,q.d,pitch,(d,i)=>{
      const h=path(d)
      b.box('column',d,inner,h/2,.279,h+.184,.291,grey)
      b.box('column',d,walk,h-.22,3.641,.311,.213,grey)
      if(!enclosed)return
      b.rod(lattice(b),b.coord(d,inner,h),b.coord(d,inner,7.092),.166,pale,.263)
      b.box('column',d,inner,6.704,.433,.744,.341,grey)
      b.rod('column',b.coord(d,inner,5.242),b.coord(d,x+k*2.871,6.534),.177,grey,.229)
      b.rod('column',b.coord(d,outer,9.43),b.coord(d+pitch,outer,avenue(d+pitch)+.339),.265,grey,.508)
      b.rod('column',b.coord(d,outer,avenue(d)+.339),b.coord(d+pitch,outer,9.43),.231,grey,.493)
      b.rod('column',b.coord(d,inner,6.837),b.coord(d+pitch,x-k*4.489,6.835),.074,pale,.104)
      if(k>0){
        b.box('column',d,x,6.522,9.117,.183,.341,grey)
        b.box('column',d,x,7.213,9.26,.167,.285,pale)
        for(let j=0;j<9;j++){
          const x0=x-4.482+j*.996
          b.rod('column',b.coord(d,x0,j%2?6.516:7.227),b.coord(d,x0+.996,j%2?7.227:6.516),.069,pale,.087)
        }
      }
      for(const h of [.66,2.488,6.51]){
        b.box('column',d,inner,h,.382,.364,.443,pale)
        for(const s of both)b.box('steel',d+s*.132,inner-k*.208,h,.047,.04,.044,0xceced0)
      }
      if(i%2===0)b.box('base',d,outer,1.382+avenue(d),.739,2.516,.693,grey)
    })
  }
}

export function eastRiverSection(b:Batch,p:Span,a:number,z:number){
  const q=suspension(b.course,p)
  const lo=q.d-q.anchor,hi=q.d+q.anchor
  const x=q.x,platform=q.man?q.width/2:4.63
  b.sweep('column',a,z,[[x-platform,-.416],[x-platform,-1.224],
    [x+platform,-1.224],[x+platform,-.416],[x-platform,-.416]],0x475862)
  for(const u of [0,-3.86])for(const k of both)beam(b,a,z,u+k*.773,-.589,.321,.511,0x48565a)
  const cuts=[a,z,...[lo,hi].filter(u=>u>a&&u<z)].sort((a,b)=>a-b)
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],z=cuts[i],enclosed=a>=lo&&z<=hi
    if(q.man)manhattanDeck(b,p,q,a,z,enclosed)
    else williamsburgDeck(b,p,q,a,z,enclosed)
  }
  if(q.man)for(const k of both)beam(b,a,z,x+k*(q.width/2-.23),-1.051,.681,1.333,q.color)
  rhythm(a,z,q.d,12.192,d=>{
    b.box('column',d,x,-1.438,platform*2,.816,.642,black)
    if(!q.man){
      const y=williamsburgRoad((d-q.d)*b.course.dir*(b.course.line.code==='NYCM'?-1:1))
      for(const k of both)b.box('column',d,x+k*11.25,y-1.328,13.51,.816,.642,black)
    }
  })
  rhythm(a,z,q.d,36.576,d=>{
    if(Math.abs(d-q.d)<q.half+5)return
    const t=b.frame(d).y-waterLevel(p.kind)
    const h=Math.max(3,t-2.853)
    const lower=q.man?0:Math.min(0,williamsburgRoad((d-q.d)*b.course.dir*(b.course.line.code==='NYCM'?-1:1)))
    b.box('column',d,x,lower-2.062,q.width-.378,1.147,1.252,q.color)
    if(lower<-.001)for(const k of both)b.box('column',d,x+k*3.31,lower*.5-1.88,.612,1.23-lower,.84,q.color)
    for(const k of both){
      const u=x+k*10.063
      b.box('cement',d,u,-2.6-h/2,2.727,h,2.33,0x92897d)
      b.box('cement',d,u,-2.889,4.536,1.293,3.582,0xb1a48e)
      b.rod('column',b.coord(d,u,-5.169),b.coord(d,u+k*5.42,-2.117),.329,q.color,.531)
    }
  })
}
