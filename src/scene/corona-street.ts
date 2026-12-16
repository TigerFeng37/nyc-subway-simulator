import type {Layout} from './hub-plan.ts'
import {avenue,street} from './hub-plan.ts'
import {blade,box,run} from './hub-room.ts'
import {type Batch,tint} from './geometry.ts'
import {entranceFace,exitSign,plate} from './union-signs.ts'
import {column,flight,slab} from './willets-point-steel.ts'
import {ascent,cream,cross,green,hall,half,red,steel,type Plan} from './corona-plan.ts'

export function portals(site:Plan){
  const {mid,outer,street:bottom}=site
  return site.stairs.map(([east,south])=>{
    // At 103 St two stairs meet on an outside landing on each side.
    // The southern stair over the 90 St traffic island also turns in.
    const turn=site.id==='706'||site.id==='708'&&south>0
    const landing=site.id==='708'?mid-4.738:mid
    const across=!!site.across&&!turn
    const side=across?south:east
    const x=across?-mid-east*6.128:south*(outer+(turn?1.392:-1.238))
    const top=across?south*outer:turn?landing+side*1.139:mid+east*half
    const w=2.116,l=x-w/2,r=x+w/2
    const rise=hall.h-bottom,foot=top+side*ascent(rise)
    return {across,turn,landing,south,side,x,top,foot,w,l,r,rise}
  })
}

function midLanding(state:Layout,b:Batch,site:Plan,d:number,k:number){
  const edge=k*site.outer,outer=edge+k*2.664
  const a=d-1.14,z=d+1.14,center=(outer+edge)/2
  const color=site.id==='708'?0x594537:green
  state.rooms.push(box(hall,a-.192,z+.192,edge-k*.576,outer))
  run(state,b,hall,()=>{
    slab(b,a,z,Math.min(edge,outer),Math.max(edge,outer),0,.33,0x948979)
    slab(b,a-.089,z+.089,Math.min(edge,outer)-.063,Math.max(edge,outer)+.063,2.879,.159,cream)
    b.box('column',d,outer,-.231,.12,.399,z-a,color)
    b.box('column',d,outer,2.81,.169,.324,z-a,color)
    b.box('lamp',d,center,2.658,.157,.064,1.838,0xfff3cc)
    b.box('base',d,outer,.563,.118,1.126,z-a,cream)
    b.box('glass',d,outer,1.829,.066,1.393,z-a,0xaec7b8)
    for(let i=0;i<=6;i++)b.box('column',a+(z-a)*i/6,outer,1.371,.126,2.742,.068,green)
    for(const h of [.125,1.134,2.498])b.box('column',d,outer,h,.144,.103,z-a,color)
    if(site.id==='708')b.box('base',a,center,1.381,2.663,2.761,.089,cream)
  })
}

export function streetAccess(state:Layout,b:Batch,site:Plan){
  const color=site.id==='707'?red:site.id==='708'?0x745141:0x425e4e
  const doors=portals(site)
  for(const {turn,landing,south,side} of doors)if(turn&&side>0)midLanding(state,b,site,landing,south)
  coveredStairs(state,b,site,doors,color)
}

type Stair=Pick<ReturnType<typeof portals>[number],'across'|'side'|'x'|'top'|'foot'|'w'|'l'|'r'|'rise'>
export function coveredStairs(state:Layout,b:Batch,site:{title:string;street:number;id:string},
                              doors:Stair[],color:number){
  const sign=plate(b,'roosevelt-station-'+site.id,1326,218,entranceFace(site.title+'|Station','7'))
  for(const {across,side:k,x,top,foot,w,l,r,rise} of doors){
    const streetAxis=across?street(site.street):avenue(site.street)
    const highAxis=across?cross:hall
    const low=Math.min(top,foot),high=Math.max(top,foot)
    const end=foot+k*2.648,start=foot-k*.286
    const a=Math.min(end,start),z=Math.max(end,start)
    state.rooms.push(box(streetAxis,a,z,l-.471,r+.471),box(highAxis,top-k*.761,top+k*.331,l,r))
    flight(state,b,streetAxis,low,high,x,w,k>0?rise:0,-k*rise,1,true,0x747675)
    run(state,b,streetAxis,()=>{
      slab(b,a,z,l-.392,r+.392,0,.307,0xa09a88)
      b.box('paint',foot+k*.233,x,.009,w,.017,.151,0xf4bc2a)
      const h=2.879
      const cap=(u:number,v:number,y:number,dy:number)=>{
        slab(b,u,v,l-.209,r+.209,y,.152,cream,dy)
        for(const s of [-1,1]){
          const post=x+s*(w/2+.136)
          slab(b,u,v,post-.116,post+.116,y+.098,.282,color,dy,'column')
          slab(b,u,v,post-.147,post+.147,y-.183,.117,green,dy,'column')
          slab(b,u,v,post-.133,post+.133,y+.181,.061,tint(color,1.25).getHex(),dy,'paint')
        }
        slab(b,u+.041,v-.041,x-.063,x+.063,y-.269,.078,0xfff6df,dy,'lamp')
      }
      cap(low,high,h+(k>0?rise:0),-k*rise)
      const reach=foot+k*1.204
      cap(Math.min(reach,foot),Math.max(reach,foot),h,0)
      b.box('column',reach,x,h-.019,w+.618,.434,.121,color)
      for(const s of [-1,1]){
        const post=x+s*(w/2+.081)
        column(b,reach,post,.014,h-.252,true,.194)
        const d=(top+foot)/2,bottom=rise*.5-.199
        column(b,d,post,0,bottom,false,.188)
        b.box('column',d,post,bottom+.09,.209,.202,1.248,green)
        b.rod('steel',b.coord(top,post,rise+1.067),b.coord(foot,post,1.067),.037,steel)
        for(let i=0;i<3;i++)b.rod('column',b.coord(foot+(top-foot)*i/3,post,h+rise*i/3-.21),
          b.coord(foot+(top-foot)*i/3,post,rise*i/3+.12),.038,green)
      }
      const out=exitSign(b,site.title)
      blade(b,reach+k*.091,x,h-.199,2.189,k<0?sign:out,k<0?out:sign)
      const lamp=x+k*1.148
      b.pole('column',reach,lamp,h+.557,.049,.884,green)
      b.pole('lamp',reach,lamp,h+1.068,.153,.284,0x66c284)
      b.pole('paint',reach,lamp,h+.976,.166,.104,cream)
    })
  }
}
