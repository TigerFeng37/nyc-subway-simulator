import {HALF,type Batch} from './geometry.ts'
import {roomFrame,type Layout,type Room} from './hub-plan.ts'
import {box,run,corners,skin} from './hub-room.ts'
import {entry} from './steinway-entry.ts'
import {label,plate} from './union-signs.ts'
import {stairs,street,curb,eastCeiling,westCeiling,vernonExit,jacksonExit,cream} from './vernon-plan.ts'

const green=0x306752,paint=0xedeadb
function placard(b:Batch,text:string,fill='#24553e',ink='#f5f5e8'){
  return plate(b,'vernon-fascia-'+text,792,164,(p,w,h)=>{
    p.fillStyle=fill;p.fillRect(0,0,w,h)
    label(p,text,w/2,81,120,w-39,ink,'center')
  })
}
function corner(b:Batch,d:number,x:number,k:number,title:string){
  b.pole('column',d,x,2.169,.071,4.338,0x6e766d)
  b.box('column',d,x,4.128,.514,.169,.529,0x646a60)
  b.box('lamp',d,x,4.038,.431,.053,.414,0xffffdf)
  b.box('column',d,x,3.262,.108,.351,1.776,green)
  b.box('column',d,x,3.661,1.692,.351,.087,green)
  for(const s of [-1,1]){
    b.face(placard(b,'50 Av'),d,x+s*.058,3.262,1.731,.327,s*HALF)
    b.face(placard(b,title),d+s*.048,x,3.661,1.635,.324,s===1?Math.PI:0)
  }
  b.box('column',d,x-k*.26,2.628,.43,.451,.327,0xd89926)
  b.box('rubber',d,x-k*.26,2.628,.445,.367,.339,0x252424)
}
function shops(b:Batch,start:number,x:number,k:number,south=false){
  const fronts=south?['FOOD MARKET','FRESH DELI','DRY CLEANERS','BAKERY']:
    ['ZEE GROCERY','PHARMACY','LAUNDRY','RESTAURANT']
  const colors=['#1b3986','#9c2a25','#287565','#1d272d']
  for(let j=0;j<4;j++){
    const d=start+j*6.273
    b.box('cement',d,x+k*4.09,7.63,8.19,15.28,6.281,[0x886858,0xb9a389,0x875b43,0x907662][j])
    for(let n=0;n<6;n++){
      const u=d+(n-2.5)*.973,v=x-.093*k
      b.box('column',u,v,1.538,.231,3.133,.972,0x393a34)
      b.box('base',u,v-.125*k,1.517,.032,2.524,.877,0x63767b)
      b.box('base',u,v-.147*k,2.377,.034,.585,.88,0x93a4a2)
      b.box('column',u,v-.176*k,2.106,.036,.049,.908,0x4b4a42)
      if(n===1){
        b.pole('chrome',u+.288,v-.231*k,1.032,.021,.417,0x9e9f97)
        b.face(placard(b,'OPEN','#652326'),u,v-.237*k,1.631,.526,.147,-k*HALF)
      }else{
        b.face('ad'+((j+n)%4),u,v-.182*k,.983,.826,1.084,-k*HALF)
      }
    }
    b.box('column',d,x-k*.426,3.372,1.062,.788,6.162,0x323330)
    b.face(placard(b,fronts[j],colors[j],j===0?'#ffd642':'#fffff3'),d,x-k*.965,3.373,6.051,.758,-k*HALF)
    for(let i=0;i<3;i++)for(const s of [-1,0,1]){
      const u=d+s*1.883,h=5.407+i*3.222
      b.box('base',u,x-.107*k,h,.254,1.97,1.176,0xc2b095)
      b.box('column',u,x-.245*k,h,.101,1.777,.984,0x383d3e)
      b.box('base',u,x-.303*k,h-.052,.029,1.606,.811,0x546264)
      b.box('column',u,x-.341*k,h,.059,.06,.947,0x565452)
      b.box('cement',u,x-.226*k,h-.976,.62,.134,1.422,0xc0b594)
    }
    for(let n=0;n<2;n++)b.box('cement',d,x-.21*k,14.288+n*.246,.588,.144,6.274,0xc0b696)
  }
}
function crossings(b:Batch){
  b.sweep('grime',-89,141,[[-7.668,-.182],[7.545,-.182]],0x57524a,4.162)
  for(const d of [-57.416,-39.763,55.122,79.927])for(let i=-5;i<=5;i++)
    b.box('paint',d,i*1.239,-.168,.494,.011,3.061,paint)
  for(const [a,z] of [[-89,-60],[-37,52],[83,141]]){
    for(let i=a;i<z-1.52;i+=5.429)b.box('paint',i+.726,-1.2,-.167,.113,.012,1.441,paint)
    for(const k of [-1,1])b.box('paint',(a+z)/2,k*5.416,-.167,.134,.012,z-a,paint)
  }
  for(const k of [-1,1]){
    const x=k*7.44
    b.box('cement',20,x,-.142,.218,.29,218,0xadab9f)
    for(let i=-82;i<128;i+=15.4){
      b.pole('column',i,x+k*.302,4.268,.071,8.536,0x737467)
      b.rod('column',b.coord(i,x,7.617),b.coord(i,x-k*2.316,8.676),.061,0x878676)
      b.box('steel',i,x-k*2.36,8.618,.883,.183,.446,0x726f67)
      b.box('lamp',i,x-k*2.36,8.514,.741,.041,.341,0xf9efd1)
    }
  }
  corner(b,-40.589,-7.686,-1,'Vernon Blvd')
  corner(b,-56.286,7.731,1,'Vernon Blvd')
  corner(b,61.748,-7.692,-1,'Jackson Av')
  corner(b,77.449,7.632,1,'Jackson Av')
}
export function streets(state:Layout,b:Batch){
  // The surrounding terrain dips towards the East River. Carry a
  // contiguous street slab out beyond the raised sidewalks and cut
  // it at the same eight wells, including the stair up Jackson Avenue.
  const shafts:Room[]=[]
  for(const k of [-1,1])for(const east of [false,true])for(const q of stairs(k,east)){
    shafts.push(box(q.axis,q.head,q.head-q.s*q.run,q.x-.916,q.x+.916))
  }
  skin(state,b,corners(box(street,-92,159,-57,57)),curb-.278,shafts,false,.633)
  run(state,b,street,()=>{
    crossings(b)
    shops(b,-37.861,-17.281,-1)
    shops(b,-62.07,19.728,1,true)
    shops(b,72.979,15.077,1,true)
    shops(b,37.416,15.073,1)
    shops(b,40.411,-15.806,-1,true)
    shops(b,91.862,-34.51,-1)
    shops(b,113.763,14.911,1,true)
  })
  const bodega=roomFrame(-31.524,115.216,curb,HALF)
  run(state,b,bodega,()=>shops(b,1.782,-.526,-1))
  const jackson=roomFrame(0,72,curb,Math.atan2(-.765,.644))
  run(state,b,jackson,()=>{
    for(const [a,z] of [[-73,-25],[19,82]]){
      b.sweep('grime',a,z,[[-7.127,-.201],[7.316,-.201]],0x58534d,3.7)
      for(const x of [-.12,.09])b.box('paint',(a+z)/2,x,-.188,.123,.013,z-a,0xe1b442)
      for(const x of [-4.62,4.61])for(let d=a+2;d<z;d+=8.174)
        b.box('paint',d,x,-.181,.129,.01,2.436,paint)
    }
  })
}
export function flights(state:Layout,b:Batch,k:number,east:boolean){
  const above:Room[]=[],holes:Room[]=[]
  for(const {axis,center,s,x,unmarked} of stairs(k,east)){
    const {low,high}=entry(state,b,axis,center,s,x,1.831,curb,east?eastCeiling:westCeiling,
      'Exit '+(east?jacksonExit:vernonExit),unmarked?'':'Vernon Boulevard–|Jackson Avenue',k<0?'To Manhattan':'To Flushing')
    above.push(low);holes.push(high)
  }
  const walk=(a:number,z:number,l:number,r:number,cuts:Room[])=>{
    const room=box(street,a,z,l,r)
    state.rooms.push(room)
    skin(state,b,corners(room),curb,cuts,false,1.319)
    run(state,b,street,()=>{
      for(const x of [l,r]){
        b.box('cement',(a+z)/2,x,-.101,.063,.191,z-a,cream)
      }
    })
  }
  if(east&&k<0){
    walk(38.421,74.027,-15.312,-7.41,[holes[0]])
    walk(105.268,117.154,-33.182,-10.741,[holes[1]])
  }else if(east){
    walk(32.794,58.077,7.425,14.744,[holes[0]])
    walk(64.815,96.476,7.425,14.744,[holes[1]])
  }else if(k<0)walk(-41.031,-12.166,-17.031,-7.414,holes)
  else walk(-66.132,-37.933,7.403,19.405,holes)
  return above
}
