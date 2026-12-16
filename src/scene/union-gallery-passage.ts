import {HALF,type Batch} from './geometry.ts'
import {squareLines} from './square-plan.ts'
import {washroom} from './square-concourse.ts'
import {ceramic} from './irt-surfaces.ts'
import {heritageTablet,historicPier,tiledPartition} from './union-gallery-walls.ts'
import type {GalleryPlan} from './union-gallery-layout.ts'

type Hall=GalleryPlan['entries'][number]
type Portal=GalleryPlan['portals'][number]
const iron=0x253135,metal=0xc5c6c3
const mid=(a:number,z:number)=>(a+z)/2

// Continue the two sight lines beyond the scene boundary. The north
// passage turns toward the Broadway concourse. At the south opening the
// connecting stair descends west toward the lower Canarsie platform.
function connector(b:Batch,q:Portal,x:number,s:number,h:number,height:number){
  const {a,z}=q,d=mid(a,z),down=q.station==='L03'
  const at=(u:number)=>x-s*u
  const length=(u:number)=>b.coord(a,at(u),0).distanceTo(b.coord(z,at(u),0))
  const run=3.408,flat=1.16,end=2*run+flat,depth=end+3.85,rise=down?3.98:0
  const profile=[[0,h],[run,h-rise/2],[run+flat,h-rise/2],[end,h-rise],[depth,h-rise]]
  const paint=down?0x367368:0x30523e
  const low=h-rise,high=low+height
  for(const k of [a,z]){
    const width=k===a?end:depth
    tiledPartition(b,k,at(width/2),mid(low,h+height),width,height+rise,.142)
  }
  // The lateral section is swept along the curving route so both lintels
  // meet the bridge accurately, including on the outer local track.
  for(let i=0;i<profile.length-1;i++){
    const [u,y]=profile[i],[v,top]=profile[i+1]
    b.sweep('cement',a,z,[[at(u),y+height],[at(v),top+height]],0xc4c2b8,1.88,.65)
    if(y===top)b.sweep(ceramic(b,'granite'),a,z,[[at(u),y],[at(v),y]],0xd4d0bf,1.219,.62)
    const n=Math.ceil((v-u)/1.32)
    for(const k of [-1,1]){
      if(i===3&&k<0)continue
      const edge=k<0?a+.082:z-.082
      const slope=s*Math.atan2(top-y,v-u)
      b.box('paint',edge,at(mid(u,v)),mid(y,top)+2.13,Math.hypot(v-u,top-y)+.023,.109,.042,paint,0,0,-slope)
      b.box('base',edge,at(mid(u,v)),mid(y,top)+.106,Math.hypot(v-u,top-y)+.023,.249,.043,iron,0,0,-slope)
    }
    if(y!==top){
      for(let j=0;j<12;j++){
        const h=y+(top-y)*(j+1)/12,v=u+.284*(j+.5),w=length(v)
        b.box('base',d,at(v),h-.106,.289,.207,w,0x9c9994)
        b.box('steel',d,at(v-.132),h-.018,.036,.039,w-.08,metal)
        b.box(j===0||j===11?'paint':'rubber',d,at(v-.084),h+.005,.071,.009,w-.116,
          j===0||j===11?0xe0af43:0x4c4944)
      }
    }
    if(down&&i<3)for(const k of [a+.203,d,z-.203]){
      const grip=(u:number,h:number)=>b.coord(k,at(u),h+.96)
      b.rod('steel',grip(u,y),grip(v,top),.034,metal)
      b.rod('steel',grip(u,y-.431),grip(v,top-.431),.023,metal)
      for(let j=0;j<n;j++)b.pole('steel',k,at(u+j*(v-u)/n),y+(top-y)*j/n+.466,.029,.976,metal)
      if(i===0)b.rod('steel',grip(0,y),grip(-.2,y),.035,metal)
      if(i===2)b.pole('steel',k,at(v),top+.466,.029,.976,metal)
    }
    for(let j=0;j<Math.ceil((v-u)/2.4);j++){
      const t=(j+.5)/Math.ceil((v-u)/2.4),m=u+t*(v-u)
      const yLamp=y+(top-y)*t+height-.239
      b.box('column',d,at(m),yLamp,.158,.214,length(m)-.126,iron)
      b.box('lamp',d,at(m),yLamp-.115,.149,.049,length(m)-.31,0xf4f3d8)
    }
  }
  // A recessed return keeps the next room visible around the bend.
  b.sweep(ceramic(b,'subway'),a-2.67,z+.025,[[at(depth),low,.73],[at(depth),low+1.6,1.1],
    [at(depth),high,.65]],0xc5c2ad,1.219,.61)
  for(const y of [low+.17,low+2.18]){
    const u=at(depth-.022)
    b.sweep('paint',a-2.67,z,[[u,y-.094],[u,y+.094]],paint)
  }
  b.sweep('cement',a-2.67,a+.05,[[at(end),high],[at(depth),high]],0xabaaa4)
  b.sweep('bed',a-2.67,a+.05,[[at(end),low],[at(depth),low]],0xb0aba4)
  b.box('base',a-2.67,at(end+1.93),mid(high,low),3.86,height,.12,0x5d5d56)
  b.box('base',a-1.33,at(end),mid(high,low),.11,height,3.42,0x717168)
  b.box('column',a+.109,at(end),mid(high,low),.26,height,.31,paint)
  b.box('column',a+.52,at(depth-1),mid(high,low),.27,height,.29,paint)
  b.box('lamp',a-.83,at(depth-1.77),high-.32,.167,.076,1.97,0xf9ffe2)
  if(down)b.box('paint',d,at(-.049),h+.006,.095,.012,length(0)-.16,0xe5aa28)
  else b.box('steel',d,at(-.067),h+.004,.112,.008,length(0)-.16,0x827d73)
}

export function passage(b:Batch,g:GalleryPlan,hall:Hall,f:number,clear:number){
  const {a,z,l,r,s,x}=hall
  const high=f+clear,back=x===l?r:l
  b.sweep(ceramic(b,'granite'),a,z,[[l,f],[r,f]],0xe9e6dc,1.219,.68)
  b.sweep('cement',a,z,[[l,high],[r,high]],0xb6b5ab,2.4,.68)
  if(hall.display){
    // Parallel paths run on both sides of the restored wall fragments.
    // The red uprights share a continuous header over the six piers.
    b.sweep(ceramic(b,'subway'),a,z,[[back,f,.79],[back,f+1.4,1.22],[back,high,.67]],0xf3ede2,1.219,.7)
    const u=x-s*.34
    b.sweep('paint',a+1,z-1,[[u-.122,high-.14],[u-.122,high-.283],[u+.122,high-.283],[u+.122,high-.14]],0xb82720)
    b.sweep('base',a,z,[[back+s*.021,f],[back+s*.021,f+.174]],0x393833)
    for(let i=0;i<6;i++){
      const d=mid(a,z)+(i-2.5)*4.572
      historicPier(b,d,u,s,f)
      g.posts.push({a:d-.99,z:d+.99,l:u-.21,r:u+.21})
      if(i%2)heritageTablet(b,d-2.286,back,s,f,1.794)
    }
  }else{
    const route=g.portals.find(q=>q.a>a&&q.z<z)!
    for(const [start,end] of [[a,route.a],[route.z,z]]){
      b.sweep(ceramic(b,'subway'),start,end,[[back,f,.85],[back,f+1.45,1.3],[back,high,.77]],0xf6f4ec,1.219,.7)
      b.sweep('base',start,end,[[back+s*.023,f],[back+s*.023,f+.178]],0x47433e)
      heritageTablet(b,mid(start,end),back,s,f,Math.min(1.86,end-start-.37))
    }
    for(const d of [route.a,route.z])b.box('column',d,back,f+clear/2,.221,clear,.154,0x315049)
    if(!squareLines.has(b))connector(b,route,back,s,f,clear)
  }
  for(const d of [a,z]){
    tiledPartition(b,d,mid(l,r),mid(f,high),r-l,clear,.15)
    b.box('paint',d,mid(l,r),f+2.13,r-l,.108,.178,0x455d69)
    b.box('base',d,mid(l,r),f+.128,r-l,.254,.183,0x534f48)
    b.box('column',d,x,mid(f,high),.195,clear,.22,iron)
    if(squareLines.has(b)&&!hall.display&&z-a>9){
      const sign=d===a?1:-1,at=mid(l,r)
      const site=b.frame(d),yaw=site.yaw-HALF
      b.onRail(t=>({...site,x:site.x-site.dz*(at+t),z:site.z+site.dx*(at+t),
        yaw,dx:-Math.sin(yaw),dz:-Math.cos(yaw)}),()=>washroom(b,0,0,-sign,f,sign===g.dir))
      g.posts.push({a:d-.244,z:d+.244,l:at-.647,r:at+.647})
    }
  }
  for(let d=a+1.1;d<z-.3;d+=2.173){
    b.box('column',d,mid(l,r),high-.104,r-l,.21,.16,0x737973)
    for(const offset of hall.display?[1.38]:[1.6,4.9]){
      b.box('column',d,x-s*offset,high-.207,2.74,.108,.24,0x888786)
      b.box('lamp',d,x-s*offset,high-.293,2.69,.06,.182,0xfff6e6)
    }
  }
}
