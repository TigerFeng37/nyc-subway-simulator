// Jamaica Station overpass above Sutphin Boulevard. The principal
// bridge joins the subway elevators, all six islands and AirTrain.
import type {Rect} from './nyc-bay.ts'
import type {Gallery} from './archer-gallery.ts'
import {rect} from './atlas-deep-layout.ts'
import {slab} from './atlas-sas-layout.ts'
import {ceramic} from './irt-surfaces.ts'
import {type Batch,HALF,PI,type ProfilePoint} from './geometry.ts'
import {guard} from './willets-point-steel.ts'
import {lirrIslands,platformHeight,railroadPlatforms} from './jamaica-platforms.ts'
import {plate,label,transferFace} from './union-signs.ts'
import {archerCanopy} from './archer-materials.ts'
import {reader} from './verdi-gates.ts'
import {airportPlaque} from './archer-exits.ts'

export const bridgeFloor=22.388
const sides=[-1,1],steel=0x92a09c,trim=0xc9cfcb,deep=0x223951
const lobby=rect(-14.72,5.15,21.14,36.37)
const overpass=rect(-10.721,2.825,36.37,131.817)
const datum=(overpass.a+overpass.z)/2
const w=(overpass.z-overpass.a)/2

function deck(g:Gallery,q:Rect,openings:Rect[]){
  g.plane(bridgeFloor,b=>{
    slab(q,openings,(a,z,l,r)=>{
      const mat=ceramic(b,'granite')
      b.sweep(mat,a,z,[[l,0],[r,0]],0xb7b6b0,2.26)
      b.sweep('cement',a,z,[[l,-.286],[r,-.286]],0x7e766a)
    })
  })
  g.level(bridgeFloor,[rect(q.a+.318,q.z-.318,q.l,q.r)])
}

function roof(g:Gallery){
  const {l,r}=overpass
  const n=14,len=(r-l)/n
  g.cross(bridgeFloor,datum,b=>{
    const arc:ProfilePoint[]=[]
    for(let j=0;j<=18;j++){
      const t=Math.PI*(j/18-.5)
      arc.push([Math.sin(t)*(w+2.928),2.853+4.822*Math.cos(t)])
    }
    b.sweep(archerCanopy(b),l,r,arc,0xc5d7de,3.49,len*.5)
    for(let j=1;j<arc.length-1;j+=2){
      const [x,y]=arc[j]
      b.box('steel',(l+r)/2,x,y-.024,.091,.141,r-l,trim)
    }
    for(let i=0;i<=n;i++){
      const u=l+len*i
      // Lattice arches, with two bands joined by alternating diagonals.
      for(let j=1;j<arc.length;j++){
        const [x,y]=arc[j-1],[v,h]=arc[j]
        for(const k of [0,1]){
          const a=b.coord(u,x*(1-.044*k),y-.134-.5*k)
          const z=b.coord(u,v*(1-.044*k),h-.134-.5*k)
          b.rod('steel',a,z,.082,steel)
          if(k===j%2)b.rod('steel',a,b.coord(u,v*(1-.044*(1-k)),h-.134-.5*(1-k)),.044,trim)
        }
      }
      for(const k of sides){
        const x=k*(w-.073)
        b.pole('steel',u,x,2.655,.168,5.31,steel)
        b.rod('steel',b.coord(u,x,3.532),b.coord(u,x*.646,6.525),.105,trim)
        b.pole('steel',u,x,.355,.229,.71,0x727a79)
        b.box('lamp',u,x*.584,5.421,.158,.133,1.963,0xf6f6ec)
      }
    }
    for(const k of [-1,1]){
      const x=k*w
      b.box('steel',(l+r)/2,x,-.276,.238,.552,r-l+.547,steel)
      b.box('paint',(l+r)/2,x,4.549,.21,.313,r-l,trim)
      // All six stairs descend through the west side of the gallery.
      const edge=k>0?lirrIslands.map(p=>rect(p.x-1.269,p.x+1.269,-1,1)):[]
      slab(rect(l,r,-1,1),edge,(a,z)=>{
        b.box('glass',(a+z)/2,x,2.299,.059,4.575,z-a,0x9fc3cb)
        guard(b,a,z,x-k*.113,.012,0,false,0xbdbfb5)
        for(let d=a;d<z;d+=2.273)b.box('steel',d,x,2.265,.086,4.53,.077,steel)
      })
    }
  })
  g.plane(bridgeFloor,b=>{
    const q=lobby
    b.sweep('column',q.a,q.z,[[q.l,4.934],[q.r,4.934]],0xb6c1b9,2.17)
    for(let d=q.a;d<=q.z;d+=2.173){
      b.box('steel',d,28.754,4.744,15.228,.268,.089,steel)
      b.box('lamp',d,26.85,4.586,1.762,.026,.138,0xfffcec)
      b.box('steel',d,q.l,2.43,.132,4.86,.078,trim)
    }
    b.box('glass',-4.785,q.l,2.453,.063,4.906,19.87,0x8fbbca)
    guard(b,q.a,q.z,q.l)
    for(const [a,z] of [[q.a,overpass.a],[overpass.z,q.z]]){
      guard(b,a,z,q.r)
      b.box('glass',(a+z)/2,q.r,2.453,.053,4.906,z-a,0x8fbbca)
      for(const d of [a,(a+z)/2,z])b.box('steel',d,q.r,2.438,.11,4.876,.095,steel)
    }
    for(const a of [q.a,q.z]){
      b.box('glass',a,28.76,2.405,15.226,4.81,.044,0xadccd6)
      for(let u=q.l;u<q.r;u+=1.723)b.box('steel',a,u,2.437,.081,4.874,.109,steel)
    }
  })
}

function blade(b:Batch,u:number,x:number,code:string,n:number){
  const key=plate(b,'jamaica-loft-'+code,1128,240,(p,w,h)=>{
    p.fillStyle='#123f6b';p.fillRect(0,0,w,h)
    p.fillStyle='#e68c2a';p.fillRect(0,0,214,h)
    label(p,code,107,h/2,162,146,'white','center')
    label(p,'Tracks '+n+' & '+(n+1),252,132,120,w-292)
  })
  b.box('rubber',u,x,2.943,.123,.672,3.141,deep)
  for(const k of sides){
    b.face(key,u,x+k*.066,2.943,3.07,.648,k*HALF)
    b.box('steel',u+k*1.271,x,4.072,.043,1.75,.042,0x71736f)
  }
}

function gallery(g:Gallery){
  const openings=[]
  for(const p of lirrIslands){
    const q=g.run({foot:-16.887,way:1,x:p.x,width:2.52,rise:bridgeFloor-platformHeight,from:platformHeight})
    openings.push(q.area)
    g.plane(bridgeFloor,b=>{
      for(const x of [q.area.l,q.area.r]){
        guard(b,overpass.a,q.finish,x)
        b.box('steel',(overpass.a+q.finish)/2,x,-.151,.122,.312,q.finish-overpass.a,0x787c74)
      }
      blade(b,-5.138,p.x,p.code,p.n)
    })
  }
  deck(g,overpass,openings)
  g.cross(bridgeFloor,datum,b=>{
    for(const u of [39.923,68.614,104.927]){
      airportPlaque(b,u,-1.698)
      const back=plate(b,'jamaica-back-subway',1381,215,transferFace('Subway','EJZ'))
      b.box('rubber',u,2.62,2.698,3.464,.542,.094,0x242424)
      b.face(back,u+.05,2.62,2.698,3.42,.53,PI)
      for(const k of sides)for(const x of [-1.698,2.62])
        b.box('steel',u,x+k*1.175,4.565,.048,3.341,.049,steel)
    }
  })
}

export function jamaicaBridge(g:Gallery,openings:Rect[]){
  deck(g,lobby,openings)
  g.level(bridgeFloor,[],[
    rect(lobby.a,lobby.z,lobby.l,lobby.l+.248),
    rect(lobby.a,overpass.a,lobby.r-.154,lobby.r),
    rect(overpass.z,lobby.z,lobby.r-.154,lobby.r)
  ])
  railroadPlatforms(g)
  gallery(g)
  roof(g)
  airTrain(g)
}

// The Port Authority fare boundary is visible but no new subway train
// can be boarded here. Keep a wide lane in front for the return trip.
function airTrain(g:Gallery){
  const u=129.352
  g.cross(bridgeFloor,datum,b=>{
    const logo=plate(b,'jamaica-airtrain',1618,332,(p,w,h)=>{
      p.fillStyle='#151a20';p.fillRect(0,0,w,h)
      p.fillStyle='#ffcb06';p.fillRect(18,16,269,298)
      p.fillStyle='#13284d'
      p.beginPath()
      for(const [x,y] of [[133,150],[48,217],[48,192],[133,100],[144,45],[163,45],[178,100],[259,192],
        [259,216],[177,150],[166,229],[203,257],[203,272],[153,261],[102,272],[102,257],[142,228]])p.lineTo(x,y)
      p.fill()
      label(p,'AirTrain JFK',343,119,182,1173,'#ffde39')
      label(p,'All terminals',350,267,86,1124,'#ffffff')
    })
    const tap=plate(b,'jamaica-payment',1236,138,(p,w,h)=>{
      p.fillStyle='#ffcc16';p.fillRect(0,0,w,h)
      label(p,'Contactless Payment',w/2,h/2,92,w-68,'#171d21','center')
    })
    const green=plate(b,'jamaica-floor',366,529,(p,w,h)=>{
      p.fillStyle='#067048';p.fillRect(0,0,w,h)
      label(p,'Enter',w/2,h*.74,105,w-34,'#f8f8f2','center')
      p.fillStyle='white';p.beginPath()
      for(const [x,y] of [[66,184],[180,61],[300,184],[234,184],[234,279],[133,279],[133,184]])p.lineTo(x,y)
      p.fill()
    })
    b.box('rubber',u,0,4.367,6.617,1.361,.177,deep)
    b.face(logo,u-.094,0,4.367,6.539,1.336,0)
    for(const k of sides){
      b.box('steel',u,k*3.3,3.16,.161,6.32,.161,steel)
      b.box('paint',u,k*2.419,2.931,4.582,.579,.116,0x33352d)
      b.face(tap,u-.068,k*2.419,2.931,4.536,.507,0)
      b.box('column',u,k*5.942,.57,1.662,1.14,.124,steel)
      b.box('glass',u,k*5.942,1.652,1.585,1.157,.054,0x96bbbf)
    }
    for(let i=0;i<=10;i++){
      const x=(i-5)*.986
      b.box('steel',u,x,.503,.267,1.006,1.693,0xb5bbb4)
      b.box('rubber',u,x,.103,.297,.206,1.717,deep)
      b.box('column',u,x,1.027,.288,.099,1.728,0x38454b)
      reader(b,u-.763,x,-1)
      if(!i)continue
      b.box('glass',u,x-.493,.716,.713,1.021,.062,0x94c5bf)
      b.box('column',u,x-.493,1.229,.712,.065,.063,0xabbbbc)
      b.face(green,u-1.862,x-.493,.012,.796,1.188,0,0xffffff,-HALF)
    }
    for(let i=-4;i<=4;i++){
      b.box('column',131.69,i*1.472,2.738,.081,5.476,.153,steel)
      b.box('glass',131.765,i*1.472,2.742,1.436,5.408,.042,0x657d8c)
    }
  })
  g.level(bridgeFloor,[],[rect(overpass.a,overpass.z,u-.876,overpass.r)])
}

