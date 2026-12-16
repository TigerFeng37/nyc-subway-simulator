// The Dual Contracts line used crossunders. These smaller rooms have
// opposing gates between the two stair feet, unlike the north and south
// control lines at Pelham Parkway and West Farms.
import type {BayContext} from './nyc-bay.ts'
import {atlasGround} from '../nyc-atlas.ts'
import {concourse,enclosedHall,stationBooth,type Hall} from './outdoor-concourse.ts'
import {gateLine} from './outdoor-vestibule.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {bents,rotors,vendor} from './jerome-steel.ts'
import {controlEntry,gateArrow,plate,label,transferFace} from './union-signs.ts'
import {mosaic,porcelain} from './bmt-ceramic.ts'
import {posts} from './wpr-access.ts'
import {towers,sidewalk} from './wpr-street.ts'
import {hallArt} from './wpr-windows.ts'
import {cars,halls,wprTrain,wprName,spruce,cream,blue,type Mezz} from './wpr-plan.ts'

function doors(id:string,q:Mezz){
  const list:Hall['door']=[]
  for(const s of [-1,1]){
    if(!q.street.some(([,side])=>s===side))continue
    const gate=q.gate
    if(!gate)list.push([s,q.cross,id==='205'?9.867:11.056])
    else list.push([s,gate[0]+gate[1]*(gate[2]?3.263:2.714),2.812])
  }
  if(id==='205')list.push([-1,31.19,3.85])
  if(id==='211'&&q.a<0)list.push([-1,-71.387,2.851])
  return list
}

function concrete(ctx:BayContext,q:Mezz){
  const {id,b}=ctx,{drop}=halls[id]
  const {along,out,at,x,h}=concourse(ctx,drop)
  const stucco=exteriorSkin(b,'concrete'),tile=porcelain(b)
  for(const s of [-1,1]){
    let start=q.a
    const edge=q.wide*s
    const spaces=doors(id,q).filter(([k])=>s===k).map(([,d,w])=>[d-w/2,d+w/2]).sort(([a],[z])=>a-z)
    for(const [end,next] of [...spaces,[q.z,q.z]]){
      if(end>start){
        const mid=(start+end)/2,len=end-start
        const a=out(mid,edge,s)
        a.box(stucco,.152,0,.131,len,1.584,.137,0xccc2ab)
        a.box(stucco,.163,0,2.611,len,.669,.158,0xcbbd9d)
        a.box('column',.247,0,2.431,len,.162,.163,spruce)
        const n=Math.max(1,Math.ceil(len/2.232))
        for(let j=0;j<=n;j++)
          a.box(stucco,.17,(j/n-.5)*len,1.675,.164,1.678,.134,0xe8d3b2)
        const a0=at(start),z0=at(end)
        b.sweep(tile,Math.min(a0,z0),Math.max(a0,z0),[[x(edge-s*.135),h+.088],[x(edge-s*.135),h+.907]],0xeae2c8,1.174)
      }
      start=next
    }
    if(id!=='212')continue
    const name=s>0?'UPTOWN':'DOWNTOWN'
    const key=mosaic(b,'sagamore-'+name,804,149,(p,w,h)=>{
      p.fillStyle='#384c53';p.fillRect(0,0,w,h)
      for(const [r,c] of [[6,'#aca585'],[13,'#e4d7bd'],[19,'#214442']] as const){
        p.fillStyle=c;p.fillRect(r,r,w-2*r,h-2*r)
      }
      label(p,name,w/2,h*.511,106,w-64,'#f6ead6','center')
    },6,'wpr-')
    const a=out(q.cross,4.492*s,s)
    a.box('paint',0,0,2.287,2.759,.575,.133,spruce)
    a.sign(key,-.076,0,2.287,2.724,.505,-1)
    for(const k of [-1,1])a.box('column',0,k*.977,2.621,.049,.168,.043,spruce)
  }
  for(const d of [q.a,q.z]){
    const a=along(d,0,d===q.a?-1:1)
    a.box(stucco,.164,0,.174,q.wide*2+.341,1.481,.203,0xcbbd9d)
    a.box(stucco,.169,0,2.594,q.wide*2+.368,.714,.219,0xcbbd9d)
    for(let i=-4;i<=4;i++)a.box(stucco,.185,i*q.wide/4,1.638,.262,1.703,.241,0xdbcbaa)
  }
}

function frame(ctx:BayContext,q:Mezz,i:number){
  const {id}=ctx,{drop}=halls[id]
  const {along}=concourse(ctx,drop)
  for(const d of posts(id,i))for(const s of [-1,1]){
    const a=along(d,s*3.168)
    const t=id==='211'?1.979:2.691
    a.box('column',0,0,t/2,.127,t,.312,spruce)
    for(const k of [-1,1])a.box('column',k*.143,0,t/2,.336,t,.061,spruce)
    for(const y of [.157,t-.147]){
      a.box('column',0,0,y,.441,.193,.431,spruce)
      a.box('steel',0,0,y-.071,.468,.035,.457,0x6c7971)
      for(const k of [-1,1])for(const r of [-1,1])a.box('steel',.222*k,.149*r,y+.043,.058,.073,.038,0x889488)
    }
  }
  const n=Math.ceil((q.z-q.a-2)/10.668)
  const marks=Array.from({length:n+1},(_,j)=>q.a+1+(q.z-q.a-2)*j/n)
  if(id!=='211'&&id!=='212')bents(ctx,marks,6.413,q.wide+.131,drop)
  else{
    const low=atlasGround(id)-concourse(ctx,drop).h
    for(const d of marks){
      const a=along(d,0)
      a.box('cement',0,0,-.499,2*q.wide,.432,.864,0xb4a185)
      for(const s of [-1,1]){
        a.box('cement',0,s*8.384,low/2,.795,-low-.088,.798,0xcbbc99)
        for(const [y,w,h] of [[-.812,1.424,.481],[-1.125,1.093,.25],[low+.532,1.023,1.064]])
          a.box('cement',0,s*8.384,y,w,h,w,0xad9f87)
      }
    }
  }
}

function controls(ctx:BayContext,q:Mezz){
  const {b,id}=ctx,{drop}=halls[id]
  const {out,along}=concourse(ctx,drop)
  const title=gateArrow(b,q.exit,0,!!cars[id]),entry=controlEntry(b,wprName(id))
  const {gate,wide,cross}=q
  if(gate){
    const [d,k,n]=gate,a=along(d,0,k)
    if(n===0)rotors(a,wide*2,q.exit)
    else{
      const height=id==='211'?1.836:2.213
      gateLine(a,0,0,wide*2,n,entry,title,height)
      stationBooth(along(d+k*2.813,6.609,k),0,0,spruce)
      const vendors=id==='211'?3:id==='218'?1:2
      for(let i=0;i<vendors;i++)vendor(along(d+4.883*k,-4.993+i*.972,k),0,0)
    }
  }else for(const s of [-1,1]){
    const a=out(cross,9.384*s,s),w=id==='205'?9.867:11.056
    if(s<0)gateLine(a,0,0,w,3,entry,title,2.183)
    else rotors(a,w,q.exit)
  }
  for(const s of [-1,1]){
    const text=wprTrain(id,s)
    const key=plate(b,'wpr-stairs-'+text,1045,181,transferFace(text,'25'))
    const a=out(cross,s*(id==='211'?5.987:4.721),s)
    const y=id==='211'?2.288:2.255
    if(id!=='212'){
      a.box('rubber',0,0,y,2.299,.442,.122,0x111a19)
      a.sign(key,-.072,0,y,2.238,.388,-1)
      for(const k of [-1,1])a.box('column',0,k*.835,2.569,.034,.325,.051,spruce)
    }
    if(id==='214'){
      // Hinged glass leaves parked open beside the crossunder.
      for(const k of [-1,1]){
        const leaf=out(cross+k*2.748,s*5.671,s)
        leaf.box('column',0,0,1.124,.148,2.248,1.484,spruce)
        leaf.box('glass',0,0,1.534,.164,1.128,1.347,0xa0b1b5)
        leaf.box('chrome',0,0,.962,.213,.093,1.339,0xadb3b1)
      }
    }
  }
}

function shell(ctx:BayContext,q:Mezz){
  const {id,b}=ctx,{drop}=halls[id]
  const {rect,x,at,h}=concourse(ctx,drop)
  const parkway=id==='211',frost=id==='214'
  const clear=parkway?{...ctx,openings:[...ctx.openings,
    {...rect(q.a-.11,q.z+.11,-5.497,5.497),opening:'up' as const}]}:ctx
  enclosedHall(clear,drop,{start:q.a,end:q.z,left:-q.wide,right:q.wide,door:doors(id,q),
    base:frost?0x869087:cream,color:id==='218'?blue:spruce,pane:frost?0xb6c8c4:0x99b9be})
  if(parkway){
    // ES123 rises just 3.518 m. Only the paths below the platforms have
    // the high ceiling. The soffit over the crossunder hugs the sleepers.
    const a=Math.min(at(q.a),at(q.z)),z=Math.max(at(q.a),at(q.z))
    b.sweep('cement',a,z,[[x(-5.509),h+2.039],[x(5.509),h+2.039]],0xbbae98,1.725)
    for(const s of [-1,1]){
      const u=x(s*5.497)
      b.sweep('cement',a,z,[[u,h+2.039],[u,h+2.72]],0xadad93)
      for(let d=a+.781;d<z-.5;d+=2.413){
        const length=Math.min(z-d,2.283)
        b.box('lamp',d+length*.5,x(s*1.681),h+2.006,.163,.052,length,0xfff6df)
      }
    }
  }
  if(frost){
    const {a,z,l,r}=rect(q.a,q.z,-q.wide,q.wide)
    b.sweep('rubber',a,z,[[l,h+.009],[r,h+.009]],0x6e736e,1.524)
    for(let d=a+1.243;d<z;d+=1.214)b.box('column',d,(l+r)/2,h+.013,r-l,.008,.012,0x454c45)
  }
  if(parkway||id==='212')concrete(ctx,q)
}

export function wprHouse(ctx:BayContext){
  const {id}=ctx
  for(const [i,q] of halls[id].halls.entries()){
    shell(ctx,q)
    frame(ctx,q,i)
    controls(ctx,q)
    hallArt(ctx,halls[id].drop,q.a,q.z)
    for(const s of [-1,1])sidewalk(ctx,q,s)
  }
  towers(ctx)
}

// Sections away from the two concrete rooms retain the stucco columns.
// Ribbed sleeper beams in the standard steel kit would cross the walkway.
export function parkwayDeck(ctx:BayContext){
  const {b}=ctx
  const {along,x,at}=concourse(ctx,0)
  const low=atlasGround('211')-ctx.f
  for(let i=-2;i<=3;i++){
    const d=i*10.467
    const a=along(d,0)
    a.box('cement',0,0,-2.023,18.931,1.233,1.241,0xb7a88d)
    for(const s of [-1,1]){
      a.box('cement',0,s*8.381,(low-1.814)/2,.943,-low-1.842,.991,0xb8a784)
      for(let j=0;j<3;j++)
        a.box('cement',0,s*8.381,-2.651-j*.267,1.842-.294*j,.281,1.714-.282*j,0xb3a18a)
      a.box('cement',0,s*8.381,low+.683,1.187,1.365,1.206,0xa29077)
    }
  }
  const u=at(-28.31),v=at(40.86)
  b.sweep('cement',Math.min(u,v),Math.max(u,v),
    [[x(-9.241),-.373],[x(-9.241),-1.159],[x(9.241),-1.159],[x(9.241),-.373]],0x978571,2.13)
}
