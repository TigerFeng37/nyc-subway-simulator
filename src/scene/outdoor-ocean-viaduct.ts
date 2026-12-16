// The concrete bridge crosses the two service roads and the central
// carriageway of Ocean Parkway. Each side has its own glazed-tile
// frieze and cast panel fields, separate from the flanking steel el.
import {atlasGround} from '../nyc-atlas.ts'
import type {BayContext} from './nyc-bay.ts'
import {type concourse} from './outdoor-concourse.ts'
import {center,directions,spans,across,girder} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {frieze,relief} from './outdoor-ocean-panels.ts'

type Site=ReturnType<typeof concourse>
const concrete=0xc8beaa,lip=0xe1d9c7,stain=0xa89f90,iron=0x37564f
const piers=[-38.657,-17.866,11.685,31.944],outside=12.744
const ground=atlasGround('D41')
const crown=-1.322,spring=-4.537,base=-.783
const curve=(p:number)=>spring+(crown-spring)*(1-p*p)

function vault({b}:BayContext,site:Site,lo:number,hi:number){
  const {point,at,x}=site
  const mid=center(lo,hi),half=(hi-lo)/2
  const u=(t:number)=>lo+t*(hi-lo)
  const arc=(t:number)=>curve(2*t-1)
  const cast=exteriorSkin(b,'concrete')
  // Intersect two barrel vaults, with the groin rising from each of the
  // four bearings. Bring the curved soffit out to both face rings.
  const n=24,w=10.22
  for(let j=0;j<n;j++)b.ribbon(cast,concrete,n,(t,k)=>{
    const p=(j+k)/n,v=(2*p-1)*w
    const y=Math.max(arc(t),arc(p))
    return [point(u(t),v,y),u(t)/2.54,v/2.54,.87-.089*Math.abs(v/w)]
  })
  for(const s of directions){
    b.ribbon(cast,concrete,32,(t,k)=>{
      const v=(k?outside:w)*s
      return [point(u(t),v,arc(t)),u(t)/2.54,v/2.54,.89]
    })
    for(const k of directions){
      const p=(t:number)=>point(mid+k*half*t,s*w*t,curve(t))
      for(let i=0;i<12;i++)b.rod('cement',p(i/12),p((i+1)/12),.079,lip,.158)
    }
    const edge=s*outside
    b.ribbon(cast,concrete,32,(t,k)=>{
      const y=k?arc(t):.694
      return [point(u(t),edge,y),u(t)/2.54,y/2.54]
    })
    // Moulded arch ring with a raised outer rim.
    for(const [low,high,offset,c] of [[0,.319,.064,lip],[.319,.411,.101,stain]]){
      b.ribbon('cement',c,32,(t,k)=>{
        const y=arc(t)+(k?high:low)
        return [point(u(t),edge+s*offset,y),u(t)/1.7,y/1.7]
      })
      b.ribbon('cement',stain,32,(t,k)=>[point(u(t),edge+s*offset*k,arc(t)+low),u(t)/1.7,k])
    }
    const length=hi-lo
    b.box('cement',at(mid),x(edge),.648,.441,.228,length,lip)
    b.box('cement',at(mid),x(edge),-.349,.291,.101,length,lip)
    frieze(b,site,edge+s*.067,lo+.027,hi-.027,.104)
    for(const k of directions){
      const start=mid+k*(half-.531),end=mid+k*.65
      relief(b,site,k===s?1:0,edge+s*.021,start,end,-.539,t=>curve((start+(end-start)*t-mid)/half)+.514)
    }
    for(let j=0;j<6;j++){
      const d=at(u((j+.5)/6))
      b.box('cement',d,x(edge),.378,.266,.064,1.638,lip)
    }
  }
  // Fixtures hang from the curve instead of intersecting a flat soffit.
  for(const k of [-1,0,1]){
    const v=k*6.891
    const d=at(mid)
    b.box('steel',d,x(v),crown-.211,.517,.134,1.545,iron)
    b.box('lamp',d,x(v),crown-.293,.401,.059,1.361,0xffeec2)
    for(const s of directions)b.box('steel',d+s*.491,x(v),crown-.09,.041,.225,.041,iron)
  }
}

function pier({b}:BayContext,site:Site,u:number){
  const {at,x,point}=site,d=at(u)
  for(const s of directions){
    const v=(outside-1.308)*s
    b.box('cement',d,x(v),center(ground,spring),2.589,spring-ground,1.623,concrete)
    b.box('cement',d,x(v),ground+.511,2.967,1.022,1.939,stain)
    b.box('cement',d,x(v),ground+1.054,2.833,.137,1.831,lip)
    b.box('cement',d,x(v),spring-.22,2.89,.449,1.897,lip)
    b.box('cement',d,x(v),center(spring,.851),2.609,.851-spring,1.615,concrete)
    const edge=s*(outside+.09)
    b.box('cement',d,x(edge),-1.318,.393,5.68,.914,lip)
    b.box('cement',d,x(edge+s*.068),1.462,.757,.284,1.219,concrete)
    b.box('cement',d,x(edge+s*.101),1.671,.868,.142,1.274,lip)
    b.box('cement',d,x(edge),-3.779,.496,.154,1.067,concrete)
    b.rod('cement',point(u,edge,.163),point(u,edge+s*.321,1.332),.168,concrete,.707)
    for(const [w,h,c] of [[.355,3.399,0x32548a],[.226,3.278,0x699a88]]){
      b.box('paint',d,x(edge+s*(w>.3?.207:.222)),-1.652,.019,h,w,c)
    }
    for(const k of [-1,0,1]){
      const y=-1.565+k*1.203
      for(const [z,len,color] of [[.238,.454,0x2e4e72],[.254,.348,0xe4cf69],[.271,.185,0x469487]])
        b.box('paint',d,x(edge+s*z),y,.021,len,len,color,0,Math.PI/4)
    }
  }
}

function returnWall({b}:BayContext,site:Site,u:number,k:number){
  const {x,at}=site
  const half=3.076,start=u+k*.816,end=start+2*k*half,d=at(center(start,end))
  for(const s of directions){
    const v=s*outside
    b.box('cement',d,x(v-s*1.001),center(ground,.66),2.002,.66-ground,half*2,concrete)
    b.box('cement',d,x(v-s*1.001),ground+.518,2.188,1.067,half*2,stain)
    b.box('cement',d,x(v-s*1.001),.663,2.316,.131,half*2,lip)
    frieze(b,site,v+s*.053,start,end,.104)
    relief(b,site,k>0?3:2,v+s*.021,start+k*.308,end-k*.308,-.699,()=>-5.671)
    for(const y of [-.566,-5.804])b.box('cement',d,x(v+s*.052),y,.156,.171,half*2-.376,lip)
    for(const q of [start+k*.19,end-k*.19])b.box('cement',at(q),x(v+s*.046),-3.18,.159,5.36,.17,lip)
  }
}

export function oceanViaduct(ctx:BayContext,site:Site){
  const {plan:{a,z,left,right,rails},b,openings}=ctx
  const {at,x,h}=site
  const cast=exteriorSkin(b,'concrete')
  spans(a,z,left,right,openings,(a,z,l,r)=>{
    b.sweep(cast,a,z,[[l,-.369],[r,-.369],[r,base],[l,base],[l,-.369]],concrete,2.29)
  })
  // Steel bents at the houses. The transverse beams here are BELOW the
  // paid floor, carrying the waiting rooms clear of the sidewalks.
  for(const [p,q,rows] of [[-93.5,-45.617,[-91.04,-81.877,-70.77,-59.661,-48.812]],
    [38.905,93.5,[41.488,52.803,64.119,74.811,83.847,92.346]]] as const){
    const l=Math.min(at(p),at(q)),r=Math.max(at(p),at(q))
    for(const rail of rails)for(const s of directions)
      girder(b,l,r,rail+s*.809,-.577,.416,.446,iron)
    for(const s of directions){
      const v=x(s*(outside-.134))
      girder(b,l,r,v,-.47,.345,.91,iron)
      for(const y of [.175,.798,1.053])b.sweep('column',l,r,[[v-.031,y-.03],[v+.031,y+.031]],iron)
      for(let d=l;d<=r;d+=1.534)b.pole('column',d,v,.52,.028,1.134,iron)
    }
    for(const u of rows){
      const d=at(u),y=u>75.72||u<0&&u> -54.91?-1.143:h-.727
      across(b,d,left,right,y,.502,.539,iron)
      for(const s of directions){
        const v=x(s*9.883)
        b.box('column',d,v,center(y,ground),.481,y-ground,.411,iron)
        b.box('cement',d,v,ground+.231,.912,.466,1.115,stain)
        for(const side of directions){
          b.box('column',d,v+side*.225,center(y,ground),.079,y-ground,.502,iron)
          b.rod('column',b.coord(d,v,y-1.018),b.coord(d,v+side*1.494,y-.134),.099,iron,.195)
        }
      }
    }
  }
  for(const u of piers)pier(ctx,site,u)
  for(let i=1;i<piers.length;i++)vault(ctx,site,piers[i-1]+.801,piers[i]-.801)
  returnWall(ctx,site,piers[0],-1)
  returnWall(ctx,site,piers.at(-1)!,1)
}
