import type {DrawRail} from './way.ts'
import type {Batch} from './geometry.ts'
import {willetsDistance} from '../nyc-flushing.ts'
import {coronaWest,coronaEnd,diverge,layup,flyover,median,spread,yardDrop,yardHalf,
  westEnd,eastEnd,coronaStation} from '../nyc-corona-yard.ts'
import {streetHeight} from '../nyc-land.ts'
import {pointProgress} from '../nyc-crossovers.ts'
import {turnoutGear} from './nyc-points.ts'
import {label,plate} from './union-signs.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'

type Offset=(d:number)=>number
const paint=0x285655,edge=0x396764
const levels=[-1,1]

function grid(a:number,z:number,pitch:number,use:(s:number,i:number)=>void,phase=0){
  for(let i=Math.ceil((a-phase)/pitch);i*pitch+phase<z-.0001;i++)use(i*pitch+phase,i)
}

function girder(b:Batch,a:number,z:number,x:Offset,h:number){
  const bottom=-.383-h
  b.sweep('column',a,z,[[-.162,-.342],[.162,-.342],[.162,-.415],[.043,-.415,.76],
    [.043,bottom+.069,.67],[.174,bottom+.069],[.174,bottom],[-.174,bottom],[-.174,bottom+.069],
    [-.043,bottom+.069],[-.043,-.415],[-.162,-.415],[-.162,-.342]],paint,.971,2.286,x)
}

// The non-stopping express has no platform entry at this stop. Fill in
// the two side platforms below the flyover when riding above them.
function lowerStation(b:Batch,a:number,z:number){
  const key=plate(b,'corona-111-street',822,184,(p,w,h)=>{
    p.fillStyle='#191b1b';p.fillRect(0,0,w,h)
    p.fillStyle='#fff';p.fillRect(0,4,w,6)
    label(p,'111 Street',w/2,101,134,768,'white','center')
  })
  const mid=(a+z)/2
  for(const k of levels){
    const lip=7.249,outer=10.929
    b.box('base',mid,k*(lip+outer)/2,.834,outer-lip,.526,z-a,0x998e7e)
    b.sweep('paint',a,z,[[k*lip,1.099],[k*(lip+.607),1.099]],0xe7b125)
    b.sweep('column',a,z,[[k*10.895,1.102],[k*10.895,2.16]],0x727565)
    const local=(d:number)=>Math.abs(willetsDistance(b.course,d)-coronaStation)
    const roof=local(mid)<67
    if(roof){
      const profile:[number,number][]=[[7.128,4.847],[9.794,4.49],[11.102,4.731]]
      b.sweep(exteriorSkin(b,'roof'),a,z,profile.map(([x,y])=>[k*x,y]),0x969b9a,1.524)
      b.sweep('base',a,z,[[k*10.862,1.097],[k*10.862,4.721]],0xe0decf,1.524)
      grid(a,z,1.277,d=>b.box('column',d,k*10.862,2.912,.11,3.625,.063,paint))
      for(const h of [1.18,1.868,4.399])b.box('column',mid,k*10.862,h,.111,.098,z-a,paint)
      b.box('paint',mid,k*7.188,4.697,.104,.304,z-a,paint)
      b.box('lamp',mid,k*7.526,4.515,.081,.045,z-a,0xffedd7)
    }
    grid(a,z,4.572,(d,i)=>{
      if(roof)b.box('column',d,k*9.794,2.785,.177,3.421,.184,paint)
      else{
        b.pole('steel',d,k*10.803,2.651,.041,3.251,0x83807c)
        b.box('lamp',d,k*10.776,4.156,.184,.342,.287,0xffca73)
      }
      if(i%4===0)b.face(key,d,k*10.767,2.517,2.196,.492,-k*Math.PI/2)
      if(roof&&i%4===2){
        b.box('paint',d,k*10.351,1.596,.687,.091,2.64,0x615247)
        b.box('paint',d,k*10.611,1.864,.087,.591,2.635,0x554637)
        for(const j of levels)b.box('column',d+j*.814,k*10.33,1.333,.432,.498,.059,paint)
      }
    })
  }
}

function stopBlock(b:Batch,d:number,x:number,k:number){
  for(const sign of levels){
    const v=x+sign*.744
    b.rod('column',b.coord(d+k*1.73,v,.086),b.coord(d+k*.451,v,1.153),.096,paint,.125)
    b.box('steel',d+k*.431,v,.638,.164,1.11,.189,edge)
  }
  b.box('paint',d+k*.48,x,1.074,2.474,.368,.193,0xc29c45)
  b.box('red',d+k*.534,x,1.332,.144,.127,.172,0xe03322)
}

// This whole length is rendered on the train's actual rail profile.
// Through roads run continuously. The middle pair on the lower level
// are dead-ended at the west, diving under the eastbound local at the east.
export function coronaSection(b:Batch,a:number,z:number,draw:DrawRail){
  const c=b.course,mid=(a+z)/2,s=willetsDistance(c,mid)
  if(s<=coronaWest||s>=coronaEnd)return false
  const dir=c.dir,express=c.line.code==='NYC7X'
  const at=(d:number)=>willetsDistance(c,d)
  const origin=mid+dir*s
  const chain=(q:number)=>origin-dir*q
  const low=(d:number)=>express?-flyover(at(d)):0
  const high=(d:number)=>express?0:flyover(at(d))
  const center=(d:number)=>express?dir*median(at(d)):-spread(at(d))
  const upper=(d:number)=>express?0:-spread(at(d))-dir*median(at(d))
  const platform=s>westEnd&&s<eastEnd
  const leads=s>layup&&s<diverge
  const turn=s> -789&&s< -749
  const cross=s> -743&&s< -701
  const lower=(k:number)=>(d:number)=>center(d)+k*spread(at(d))
  const inside=(k:number)=>(d:number)=>center(d)+k*yardHalf
  const diagonal=(from:Offset,to:Offset,w:number,e:number)=>{
    const start=Math.min(chain(w),chain(e)),end=Math.max(chain(w),chain(e))
    const one=dir<0?from:to,two=dir<0?to:from
    const offset=(d:number)=>{
      const t=pointProgress({a:start,z:end},d)
      return (1-t)*one(d)+t*two(d)
    }
    draw(offset,0,true,'service')
    turnoutGear(b,a,z,start,end,one,two,offset,true,true,true,'service')
  }
  const beams=(x:Offset,h:number)=>{
    for(const j of levels)girder(b,a,z,d=>x(d)+j*.812,h)
  }
  b.grade(low,()=>{
    for(const k of levels){
      const x=lower(k)
      draw(x,turn?0:-k)
      beams(x,.917)
      if(turn)diagonal(inside(k),x,-789,-749)
      if(platform)continue
      const outside=(d:number)=>x(d)+2.293*k
      girder(b,a,z,outside,.872)
      b.sweep('base',a,z,[[k*1.393,-.082],[k*2.334,-.082],[k*2.334,-.284],[k*1.393,-.284]],0x746751,.856,2,x)
      for(const h of [.153,.612,1.121])
        b.sweep('paint',a,z,[[-.028,h-.022],[-.028,h+.023],[.026,h+.023],[.026,h-.022]],paint,1,2,outside)
      grid(a,z,2.286,d=>b.box('column',d,outside(d),.524,.063,1.188,.064,paint))
    }
    if(platform&&express)lowerStation(b,a,z)
    if(!turn)for(const k of levels){
      // Base girders under the portal legs. At 111 St their top plates
      // carry alternating red-and-white stripes alongside the yard tracks.
      const post=(d:number)=>center(d)+k*(leads?3.86:2.111)
      if(flyover(s)>1.13)girder(b,a,z,post,1.172)
      if(!platform)continue
      b.sweep('column',a,z,[[-.123,-.414],[-.27,.104],[-.27,.312],
        [.27,.312],[.27,.104],[.123,-.414]],paint,.825,2,post)
      grid(a,z,.787,(d,i)=>{
        b.box('paint',d,post(d),.319,.249,.026,.817,i%2?0xaf473e:0xded7bf,.248)
      })
    }
  })
  if(leads)b.grade(d=>low(d)-yardDrop(at(d)),()=>{
    for(const k of levels){
      const x=inside(k)
      draw(x,turn||cross?0:k,false,'service')
      beams(x,.741)
      if(chain(layup+.629)>=a&&chain(layup+.629)<z)
        stopBlock(b,chain(layup+.629),x(mid),-dir)
    }
    if(cross)diagonal(inside(dir),inside(-dir),-743,-701)
  })
  b.grade(high,()=>{
    draw(upper,1)
    beams(upper,1.082)
    for(const k of levels){
      const x=(d:number)=>upper(d)+k*1.822
      girder(b,a,z,x,1.131)
      if(s< -1319||s> -414)continue
      b.sweep('steel',a,z,[[k*1.381,-.181],[k*2.106,-.181],[k*2.106,-.249]],0x595753,.887,2,upper)
      for(const h of [.187,.652,1.109])
        b.sweep('paint',a,z,[[-.026,h-.024],[-.026,h+.028],[.023,h+.028],[.023,h-.024]],edge,1,2,x)
      grid(a,z,2.286,d=>{
        b.box('column',d,x(d),.461,.061,1.295,.069,paint)
        b.box('column',d,x(d),-.919,.301,1.077,.086,edge)
      })
    }
  })

  // Portals over the two lower roads have open, cross-braced webs.
  // Clear both stock rails and the pair of switches at the platform tip.
  grid(a,z,9.144,(d,i)=>{
    const v=at(d),x=center(d),h=high(d),base=low(d),extra=flyover(v)
    const yard=v>layup&&v<diverge
    if(v< -795||v> -746){
      const wide=yard?3.86:2.111
      if(extra>1.153){
        b.box('column',d,x,h-1.347,wide*2+.44,.307,.348,paint)
        for(const k of levels){
          const u=x+k*wide,foot=base-.431
          b.box('column',d,u,(foot+h-1.281)/2,.234,h-1.281-foot,.293,paint)
          b.box('steel',d,u,foot+.236,.374,.499,.398,edge)
          if(yard&&v< -801&&v>layup+11&&i%3!==0){
            const other=d+9.144
            b.rod('column',b.coord(d,u,h-1.354),b.coord(other,u,low(other)-.169),.066,edge,.142)
            b.rod('column',b.coord(d,u,foot+.286),b.coord(other,u,high(other)-1.354),.066,paint,.141)
            b.box('paint',d+4.572,u,(h+foot-1)/2,.17,.392,.432,edge)
          }
        }
      }
    }
    // Tie the through spans across the descending tracks only once
    // there is enough clearance for a yard train to pass underneath.
    if(!yard||v< -749){
      b.box('column',d,x,base-1.35,spread(v)*2+4.949,.311,.295,paint)
    }else for(const k of levels){
      b.box('column',d,x+k*spread(v),base-1.35,4.681,.311,.295,paint)
    }
    if((platform&&!express)||i%2||v>diverge-12&&v<diverge+72)return
    const ground=streetHeight(c,d)
    const bottom=base-1.685-(yard?yardDrop(v):0)
    b.box('column',d,x,bottom,spread(v)*2+4.963,.482,.379,paint)
    for(const k of levels){
      const u=x+k*(spread(v)+1.529)
      if(yard&&v> -749)b.box('column',d,u,base-1.39-yardDrop(v)*.5,.377,.469+yardDrop(v),.374,edge)
      b.box('column',d,u,(ground+bottom)/2,.435,bottom-ground,.458,paint)
      b.box('cement',d,u,ground+.397,.825,.865,.823,0x756f65)
    }
  })
  return true
}
