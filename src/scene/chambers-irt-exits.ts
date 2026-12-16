// The street opening, the three-sided fare-level recess and the
// sidewalk railing share the surveyed stair alignment.
import {type Batch,HALF,PI} from './geometry.ts'
import {type Layout,type Room,avenue} from './hub-plan.ts'
import {blade,block,box,corners,endPad,room,run,side,skin,strip} from './hub-room.ts'
import {porcelain} from './bmt-ceramic.ts'
import {globe} from './broadway-96-entry.ts'
import {controlEntry,gateArrow,plate} from './union-signs.ts'
import {accessibility,label,bullets} from './nyc-sign-graphics.ts'
import {streetD,streetW} from './chambers-irt-lifts.ts'
import {axes,exits,car,east,gallery,hall,pavement,roof,stepLength,wall,west} from './chambers-irt-plan.ts'

const green=0x144845,steel=0xa9a99f,rise=pavement-gallery
const stairs=axes.map((q,i)=>box(q,0,stepLength,-exits[i].width/2,exits[i].width/2))
const well=box(car,0,streetD,-streetW/2,streetW/2)
export const apertures=[...stairs,well]
const sidewalk=avenue(pavement)

function entrance(b:Batch,accessible:boolean){
  return plate(b,'chambers-kiosk-'+accessible,874,597,(p,w,h)=>{
    p.fillStyle='#15191a';p.fillRect(0,0,w,h)
    p.fillStyle='#f2f5ef';p.fillRect(0,19,w,7)
    label(p,'Chambers Street',24,98,129,827)
    label(p,'Station',24,204,119,628)
    bullets(p,'123',376,371,105)
    accessibility(p,45,535,38)
    label(p,accessible?'Elevator at other end':'Elevator across Chambers St',103,534,61,w-127)
  })
}

function streetHead(b:Batch,span:number,nw:boolean){
  const a=.186,z=stepLength
  for(const k of [-1,1]){
    const x=k*span/2
    for(let i=0;i<=40;i++){
      const d=a+(z-a)*i/40
      const width=i%10?.027:.107
      b.box('column',d,x,.643,width,1.279,width,green)
      if(i%10===0){
        b.box('column',d,x,.231,.161,.447,.167,green)
        b.pole('column',d,x,1.237,.09,.141,green)
      }
    }
    b.box('cement',z/2,x,.099,.225,.198,z,0x3b3938)
    for(const h of [.268,.357,1.099,1.201])b.box('column',(a+z)/2,x,h,.09,.063,z-a,green)
    b.pole('column',z,x,1.723,.058,1.334,green)
    b.pole('column',z,x,1.246,.102,.187,green)
    globe(b,z,x,2.558,.204)
    const subway=plate(b,'chambers-street-subway',1024,288,(p,w,h)=>{
      p.fillStyle='#161a1a';p.fillRect(0,0,w,h)
      p.fillStyle='#f2f5ef';p.fillRect(0,11,w,5)
      label(p,'Subway',14,109,174,856)
      label(p,'New York City Transit',764,239,32,w-782)
    })
    b.box('column',z/2,x+k*.067,.881,.104,.549,1.926,green)
    b.face(subway,z/2,x+k*.125,.881,1.841,.516,k*HALF)
  }
  b.box('column',a,0,.616,span,1.225,.089,green)
  for(const k of [-1,1])b.face(entrance(b,nw),a+k*.049,0,.641,1.586,1.083,k>0?PI:0)
  b.box('paint',z+.075,0,.021,span,.041,.145,0xe3b43b)
}

function stair(state:Layout,b:Batch,q:Room,i:number){
  const {axis,a,z,l,r}=q
  const {width,sign,corner}=exits[i]
  // A single straight rake with 21 risers and non-slip yellow edges.
  const n=21
  const o={a,z,l,r,rise,opening:'up' as const,ascent:1}
  const main=state.main
  main.flights.push({ctx:main.ctx[0],axis,from:gallery,to:pavement,o,profile:x=>x})
  block(state,{axis,...endPad(q,-1)})
  block(state,{...endPad(q,1),axis:{...axis,h:pavement}})
  run(state,b,axis,()=>{
    const tile=porcelain(b,true)
    for(let j=0;j<n;j++){
      const d=(j+.5)*z/n,h=(j+1)*rise/n
      b.box('cement',d,0,h/2,width,h,z/n+.002,0x918f86)
      b.box('steel',d-z/(2*n),0,h-.011,width-.063,.024,.037,steel)
      b.box('paint',d-.086,0,h+.003,width-.079,.006,.069,j===0||j===n-1?0xe2bb33:0x383737)
    }
    // Tile returns are closed below the sidewalk. Metal pickets
    // continue above grade so daylight reaches the lower landing.
    for(const x of [l,r]){
      const s=Math.sign(x)
      b.sweep(tile,a,z,[[x,0,.674],[x,1.86,1.025],[x,rise,.87]],0xf2eadb,1.8288)
      b.box('cement',z/2,x+s*.077,rise/2,.137,rise,z,0xb5ac9b)
      const u=x-s*.12
      for(const h of [.658,.945]){
        b.rod('chrome',b.coord(a,u,h),b.coord(z,u,h+rise),.031,steel)
        b.pipe('chrome',a-.314,a,u,h,.031,steel)
        b.pipe('chrome',z,z+.284,u,rise+h,.031,steel)
      }
      for(let j=0;j<=5;j++)b.pole('steel',z*j/5,u,rise*j/5+.463,.024,.967,steel)
    }
    b.box('tile',z+.066,0,rise/2,width,.993*rise,.111,0xd6d0c3)
    blade(b,-.717,0,roof,Math.min(width,1.917),gateArrow(b,sign+' • '+corner,0,false),controlEntry(b,'123'))
  })
}

function outer(state:Layout,b:Batch,westSide:boolean){
  const q=westSide?box(hall,-32.183,16.75,west,-wall):box(hall,-30.469,9.592,wall,east)
  const holes=westSide?[...stairs.slice(2),well]:stairs.slice(0,2)
  room(state,b,q,roof,[],holes,.834)
  const inner=westSide?1:-1
  for(const k of [-1,1,-2,2])side(state,b,q,k,roof,k===inner?[[-6.91,.746]]:[],0)
  run(state,b,hall,()=>{
    for(const x of westSide?[-9.101,-15.137,-24.742]:[8.134,12.618]){
      let d=q.a+.051
      for(let i=0;i<=30;i++){
        const v=q.a+(q.z-q.a)*(i+1)/31
        const overlap=holes.some(h=>{
          const p=corners(h)
          return x>=Math.min(...p.map(g=>g[0]))-.177&&x<=Math.max(...p.map(g=>g[0]))+.177&&
            d<Math.max(...p.map(g=>g[1]))+.01&&v>Math.min(...p.map(g=>g[1]))-.01
        })
        if(!overlap)strip(b,d,v,x,roof)
        d=v
      }
    }
    if(westSide){
      // The stair and the lift rise on opposite faces of the same
      // headhouse. Approach both from the plaza side of the lobby.
      for(const d of [-10.227,-4.976]){
        const exit=gateArrow(b,'Hudson St & Chambers St',0,true)
        blade(b,d,-17.358,roof,2.465,exit,gateArrow(b,'Chambers St',0,false))
      }
      const u=-16.906
      for(const d of [-27.522,-22.627,-17.355,-11.304,-6.715,-2.143,2.429,7.001,11.573]){
        b.box('column',d,u,roof/2,.251,roof,.271,0x204165)
        b.box('steel',d,u,roof-.212,.364,.167,.379,0x21496b)
        block(state,box(hall,d-.135,d+.135,u-.126,u+.126))
      }
    }
    for(const h of [2.331,2.536])b.box('column',(q.a+q.z)/2,inner<0?q.r-.064:q.l+.064,h,.06,.037,q.z-q.a,0x314155)
  })
}

function cornersOfStreet(state:Layout,b:Batch){
  const lip:Room[]=stairs.map(q=>({...q,axis:{...q.axis,h:pavement}}))
  const shaft={...well,axis:{...well.axis,h:pavement}}
  // Clip the street to each of the five openings and the street car.
  // Public paths stop at the surrounding curbs.
  const blocks:[Room,Room[]][]=[
    [box(sidewalk,-4.836,38.26,7.772,16.12),[lip[0]]],
    [box(sidewalk,-54.868,-17.338,7.772,16.12),[lip[1]]],
    [box(sidewalk,-4.836,34.617,-31.219,-7.772),[lip[4],shaft]],
    [box(sidewalk,-46.978,-17.338,-29.913,-7.772),[lip[2],lip[3]]]
  ]
  // A little extra overhang on the west keeps the two sidewalk
  // landings on one continuous walk rather than a rectangular room.
  for(const [q,holes] of blocks)skin(state,b,corners(q),pavement,holes,false,1.116)
  for(const q of [box(sidewalk,-4.531,10.196,7.964,14.322),
    box(sidewalk,-32.541,-17.634,7.964,14.322),box(sidewalk,-4.488,20.843,-27.131,-8.131),
    box(sidewalk,-32.638,-17.449,-15.542,-8.404),box(sidewalk,-22.636,-17.449,-24.412,-12.56)])
    state.rooms.push(q)
  for(const [i,q] of lip.entries())run(state,b,q.axis,()=>streetHead(b,exits[i].width,i===4))
}

export function chamberExits(state:Layout,b:Batch){
  for(const side of [false,true])outer(state,b,side)
  stairs.forEach((q,i)=>stair(state,b,q,i))
  cornersOfStreet(state,b)
}
