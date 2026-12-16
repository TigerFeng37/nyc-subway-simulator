// Both Sea Beach doors open onto a bridge over the railway. At the
// north end the skew of New Utrecht Avenue leaves a triangular plaza
// between the glazed entry and the sidewalk under the elevated tracks.
import type {Batch} from './geometry.ts'
import {HALF} from './geometry.ts'
import {local,position,roomFrame,type Layout} from './hub-plan.ts'
import {utrechtSite} from '../nyc-utrecht.ts'
import {at,line,run} from './hub-room.ts'
import {across,girder} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {streetBlade} from './street-signs.ts'
import {cross,green,house,nEdge,nEnd,street} from './utrecht-plan.ts'

const avenue={...cross,h:street}
const asphalt=0x65615b,stone=0xbbb6ab,iron=0x404744
const base=.785,pavement=6.554,walk=3.044

function streetSign(b:Batch,d:number,x:number,road:string,side:string){
  b.pole('column',d,x,1.772,.053,3.545,iron)
  b.pole('steel',d,x,.187,.097,.374,0x7f817e)
  streetBlade(b,d,x,3.416,HALF,road)
  streetBlade(b,d,x,3.161,0,side)
}

// The concrete sidewalk is higher than the asphalt, with a visible
// curb return. Leave room for the top of a train below each stringer.
function road(b:Batch,a:number,z:number,x:number,width:number,sidewalk:number){
  const length=z-a,m=(a+z)/2,edge=width+sidewalk
  const deck=exteriorSkin(b,'concrete')
  b.box('cement',m,x,-.289,edge*2,.261,length,0x908d82)
  b.box(b.kit.has('asphalt')?'asphalt':'base',m,x,-.151,width*2,.052,length,asphalt)
  for(const k of [-1,1]){
    const l=x+width*k,r=x+edge*k
    b.sweep(deck,a,z,[[l,-.185],[l,0],[r,0],[r,-.263]],stone,2.134)
    b.box('cement',m,l,-.049,.152,.113,length,0xd8cdb7)
    for(let u=a+.576;u<z;u+=1.829){
      b.box('base',u,(l+r)/2,.001,sidewalk-.025,.002,.019,0x767467)
    }
    b.box('paint',m,x+k*.129,-.118,.093,.009,length,0xd5ac45)
    girder(b,a,z,l,-.424,.251,.231,green)
  }
  for(let d=a+.734;d<z;d+=3.048)across(b,d,x-edge,x+edge,-.45,.278,.201,iron)
}

function barrier(b:Batch,a:number,z:number,x:number){
  if(z<=a)return
  const m=(a+z)/2
  b.box('cement',m,x,.207,.351,.423,z-a,0xaa9f8d)
  b.box('cement',m,x,.441,.431,.081,z-a,0xcac1ad)
  b.sweep(exteriorSkin(b,'wire'),a,z,[[x,.462],[x,1.899]],iron,1.26)
  for(const h of [.499,1.923])b.pipe('column',a,z,x,h,.041,green)
  const count=Math.ceil((z-a)/2.217)
  for(let j=0;j<=count;j++)b.pole('column',a+(z-a)*j/count,x,1.157,.046,1.502,green)
}

// Join a rectangular building and a street that cuts obliquely
// across it. The concrete surface, bottom flange and edge share the
// same walk line. All four points remain on the street datum.
function forecourt(b:Batch,start:number,w:number,end:(x:number)=>number,main:boolean){
  const finish=exteriorSkin(b,'concrete')
  const stop=(x:number)=>Math.max(start+.178,end(x))
  const surface=(h:number,c:number)=>{
    b.ribbon(finish,c,1,(t,k)=>{
      const x=k?w:-w,u=start+t*(stop(x)-start)
      return [b.coord(u,x,h),u/2.438,x/2.438]
    })
  }
  surface(-.009,stone)
  surface(-.337,0x918a80)
  for(const k of [-1,1]){
    const x=k*w,z=stop(x)
    b.box('cement',(start+z)/2,x,-.171,.139,.337,z-start,0xb3a991)
    girder(b,start,z,x,-.282,.212,.268,green)
  }
  for(let x=-w+.23;x<w;x+=2.438)girder(b,start,stop(x),x,-.341,.204,.198,green)
  // Under the canopy a pair of old pipe guards keep the entrance
  // clear. The curved rail ends are below the glazed ceramic details.
  for(const k of [-1,1]){
    const x=k*(main?4.637:4.036)
    const u=start+(main?6.964:.899)
    for(const p of [u,u+1.117])b.pole('column',p,x,.394,.049,.787,iron)
    b.pipe('column',u,u+1.117,x,.784,.05,iron)
    b.pipe('column',u,u+1.117,x,.408,.041,iron)
  }
}

export function streetDecks(state:Layout,b:Batch){
  // New Utrecht Avenue runs beneath the D. It crosses the Sea Beach
  // tracks, with a second turn to 62 St beside the north abutment.
  const x=base+pavement+walk
  const atAvenue=(d:number)=>local(avenue,position(house,d,0))
  const dx=atAvenue(1).x-atAvenue(0).x
  const skew=(u:number)=>(x-local(avenue,position(house,0,u)).x)/dx
  run(state,b,avenue,()=>{
    road(b,-109.752,-32.638,base,pavement,walk)
    road(b,-32.638,59.85,base,pavement,walk)
    barrier(b,6.308,22.118,base-pavement-walk)
    barrier(b,-2.712,13.064,base+pavement+walk)
    barrier(b,-84.926,-54.818,base-pavement-walk)
    streetSign(b,-54.564,base+pavement+.739,'New Utrecht Av','62 St')
    // Crosswalk approaching 62 St.
    for(let i=-5;i<=5;i++)b.box('paint',-52.275,base+i*1.127,-.117,.553,.008,2.431,0xdfdfd4)
  })
  run(state,b,house,()=>{
    forecourt(b,nEnd,nEdge,skew,true)
    // Continue the fence on the far side of the avenue.
    barrier(b,skew(-8.4)+2*(walk+pavement)/-dx,157,-8.4)
    b.box('column',nEnd+3.071,0,3.447,10.42,.113,6.147,green)
    // The municipal sidewalk narrows beside the wider old station wall.
    for(const k of [-1,1]){
      const edge=k*nEdge,end=skew(edge)
      for(let d=nEnd+.558;d<end;d+=3.044){
        b.box('cement',d,edge,.379,.357,.764,.366,stone)
        b.box('cement',d,edge,.792,.448,.101,.427,0xd3c9b7)
      }
      b.pipe('column',nEnd,end,edge,.771,.062,green)
      b.pipe('column',nEnd,end,edge,.433,.062,green)
    }
    // The 15th Avenue crossing is at an angle to both railways.
    const tangent=.451,near=(u:number)=>-58.373+tangent*u-8.149*Math.hypot(1,tangent)
    forecourt(b,-73,nEdge,near,false)
  })
  line(state,b,at(house,-58.373-22*.451,-22),at(house,-58.373+22*.451,22),street,len=>{
    road(b,0,len,0,5.207,3.077)
    barrier(b,10.896,34.416,-8.175)
    for(const k of [-1,1]){
      const d=len/2+11.892*k
      b.pole('column',d,5.836,2.183,.077,4.367,iron)
      b.box('column',d,5.491,4.343,.963,.162,.186,iron)
      b.box('lamp',d,5.248,4.237,.447,.072,.146,0xffe9bc)
    }
    streetSign(b,8.919,5.946,'15 Av','63 St')
  })
  // The stairs at the other end of the West End station arrive on
  // two corners. Continue the pavement beneath all three flights.
  run(state,b,avenue,()=>{
    road(b,59.85,137.412,base,7.633,3.855)
    for(const k of [-1,1]){
      b.box('cement',89.239,14.224*k,-.122,6.708,.198,27.959,stone)
      b.box('cement',k>0?99.059:82.344,k*17.532,-.104,2.708,.172,4.006,stone)
      streetSign(b,82+k*18.42,k*8.934,'New Utrecht Av','14 Av')
    }
    streetSign(b,132.6,-8.504,'New Utrecht Av','60 St')
    for(let i=-6;i<=6;i++)b.box('paint',131.945,base+i*1.168,-.115,.598,.01,2.631,0xeeeeeb)
  })
}

// The Bay Ridge Branch (OSM 280656577) separates from the Sea Beach
// west of the station. One freight track passes beneath both road bridges.
// Its disused neighbour retains the width of the original cutting.
export function bayRidge(state:Layout,b:Batch){
  const {u,v,h,angle}=utrechtSite.tracks.BayRidge
  const branch=roomFrame(u,v,h,angle),a=-76.11,z=84.21,y=street-h
  const lane=(d:number)=>2.271+.00041*Math.max(-d-31,0)**2-.00152*Math.max(d-44,0)**2
  run(state,b,branch,()=>{
    const wall=exteriorSkin(b,'concrete')
    b.sweep('stone',a,z,[[-5.5,-.274],[-2.312,-.185],[.518,-.378],[5.5,-.384]],0x918778,2.182)
    b.sweep('stone',a,z,[[-1.786,-.343],[-1.154,-.24],[1.147,-.24],[1.819,-.353]],
      0x897962,1.754,1.518,lane)
    for(const k of [-1,1]){
      const x=k*5.221
      b.sweep(wall,a,z,[[x,-.54,.49],[x,y-.224],[x+k*.483,y-.224]],0x948d7e,2.386)
      b.sweep('column',a,z,[[x-.12,y-.373],[x-.12,y+.027],[x+.221,y+.027]],0xcdbe9e)
      for(let d=a+.649;d<z;d+=4.572)b.box('cement',d,x,y/2-.212,.279,y+.051,.293,0x867e6d)
      b.grade(()=>y,()=>{
        const d14=-31.969-.044*x,du=.154+.465*x
        for(const [p,q] of [[a,d14-9.021],[d14+9.021,du-10.634],[du+10.634,z]])barrier(b,p,q,x)
      })
      const r=k*.7515
      b.sweep('grime',a,z,[[r-.074,-.151],[r-.026,-.118],[r-.029,-.012],[r+.032,-.012],
        [r+.029,-.118],[r+.073,-.151]],0x895236,1,1.628,lane)
      b.sweep('steel',a,z,[[r-.034,-.024],[r-.029,0],[r+.029,0],[r+.034,-.024]],0xad9b89,1,1.628,lane)
    }
    for(let d=a+.362;d<z;d+=.693){
      const yaw=-Math.atan((lane(d+.3)-lane(d-.3))/.6)
      b.box('sleeper',d,lane(d),-.222,2.595,.143,.221,0x5c4731,yaw)
    }
    for(const d of [a,z]){
      b.box('base',d,0,y/2-.22,10.373,y+.09,.195,0x292d2c)
      b.box('cement',d,0,y-.264,11.22,.391,7.649,0x8c8372)
      b.box('column',d+(d<0?3.82:-3.82),0,y-.345,10.666,.502,.22,iron)
    }
  })
  line(state,b,at(branch,-32.8,19.5),at(branch,-31.1,-28.6),street,len=>{
    road(b,0,len,0,5.929,3.057)
    for(const k of [-1,1])barrier(b,13.19,25.861,k*8.879)
  })
}
