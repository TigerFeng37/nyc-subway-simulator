// The Broadway concourse rises gently away from the 14 St end. The
// geometric relief and green name tablets here belong to the mezzanine.
// The track-level mosaic is a different design.
import {HALF,type Batch} from './geometry.ts'
import {diamond,frame,mosaic,serif} from './bmt-ceramic.ts'
import {blade,box,run} from './hub-room.ts'
import {gate,incline,landingCut,paidHall,type Door} from './hub-paid.ts'
import {connector} from './union-gallery-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {broadway,high,northHall,roof,type Plan} from './square-plan.ts'
import {district} from './square-concourse.ts'
import {ticketMachine} from './verdi-gates.ts'

export const broadWall=12.982,westPortal:[number,number]=[-52.47,-43.53]
const south=-82.892,north=70.16,base=-19.873,crest=-5.312,throat=13.272
const green=0x275d52,iron=0x383f3a

function faience(b:Batch){
  const ink='#294842',jade='#296b56',cream='#eee6c7',gold='#c69e58'
  const tablet=(num:boolean)=>mosaic(b,'602-lobby-'+(num?'14':'union'),num?360:1440,318,(p,w,h)=>{
    frame(p,w,h,[[0,ink],[10,cream],[17,gold],[25,ink],[39,cream],[44,jade]])
    serif(p,num?'14':'UNION SQUARE',w/2,h*.53,num?232:191,w-106,cream)
  },10)
  const strip=mosaic(b,'602-lobby-relief',1120,212,(p,w,h)=>{
    for(const [n,c] of [[0,ink],[9,cream],[23,gold],[31,ink],[43,'#769376']] as const){
      p.fillStyle=c;p.fillRect(0,n,w,h-2*n)
    }
    for(let j=0;j<8;j++){
      const x=j*140+70
      diamond(p,x,106,68,64,ink)
      diamond(p,x,102,59,56,cream)
      diamond(p,x,105,46,44,j%2?'#9c753e':jade)
      diamond(p,x,103,32,30,gold)
      diamond(p,x,98,21,20,'#d7c497')
    }
  },11)
  return {number:tablet(true),name:tablet(false),strip}
}

function finish(state:Plan,b:Batch,h:number,a:number,z:number,doors:Door[]){
  const axis=broadway(h),y=roof(h),art=faience(b)
  run(state,b,axis,()=>{
    for(const k of [-1,1]){
      const x=k*broadWall,n=Math.ceil((z-a)/1.974)
      for(let i=0;i<n;i++){
        const d=a+(i+.5)*(z-a)/n,span=(z-a)/n
        const [u,v]=doors.filter(([s])=>s===k).reduce(([u,v],[,l,r])=>
          d<l?[u,Math.min(v,l)]:d>r?[Math.max(u,r),v]:[0,0],[d-span*.5,d+span*.5])
        if(v-u<.015)continue
        b.box('tile',(u+v)*.5,x-k*.053,y-.551,.036,.341,v-u,0x83947d)
        b.face(art.strip,(u+v)*.5,x-k*.087,y-.551,v-u,.344,-k*HALF)
      }
      for(let d=a+2.293,i=0;d<z-.874;d+=4.572,i++){
        if(k<0&&h===high&&Math.abs(d+44.116)<4.214)continue
        if(doors.some(([s,l,r])=>s===k&&d>=l-1.7&&d<=r+1.7))continue
        b.box('tile',d,x-k*.103,y-.599,.072,.516,.588,green)
        b.face(art.number,d,x-k*.146,y-.599,.585,.517,-k*HALF)
        if(i%2){
          b.box('tile',d,x-k*.056,1.636,.062,.477,2.117,green)
          b.face(art.name,d,x-k*.092,1.636,2.109,.467,-k*HALF)
        }
      }
    }
    for(let d=a+2.727;d<z-.732;d+=4.572){
      b.box('column',d,0,y-.065,broadWall*2,.128,.169,0x737870)
      for(const x of [-3.655,3.655]){
        state.blocks.push(box(axis,d-.154,d+.154,x-.172,x+.172))
        b.box('column',d,x,y*.5,.233,y,.096,iron)
        for(const k of [-1,1])b.box('column',d,x+k*.127,y*.5,.034,y,.263,green)
        b.box('column',d,x,.122,.361,.244,.362,iron)
        b.box('column',d,x,y-.182,.358,.172,.389,green)
        b.box('column',d,x,y-.299,.319,.067,.316,iron)
      }
    }
    const next=connector(b,'635'),exit=wayfinding(b,'Exit 16 St & Union Sq West')
    for(const d of h===high?[-72.613,-47.17,-26.45]:[13.424,37.752,64.224]){
      const toward=d< -48?connector(b,'635',1):d< -27?connector(b,'635',1):exit
      const reverse=d< -45?wayfinding(b,'Exit 14 Street','L'):next
      blade(b,d,0,y,3.21,toward,reverse)
    }
  })
}

export function broadwayHalls(state:Plan,b:Batch){
  const line=state.lines.get('R20')!,low=broadway(high),top=broadway(northHall)
  const holes=(h:number)=>line.flights.filter(q=>q.to===h).map(q=>landingCut(state,line,q))
  const main:Door[]=[[-1,-76.632,-61.032],[1,...westPortal],[1,-41.725,-30.025],[2,-throat/2,throat/2]]
  const end:Door[]=[[-1,49.127,60.827],[1,47.13,58.83],[-2,-throat/2,throat/2]]
  const lights=[-10.25,-4.562,-1.486,1.486,4.562,10.25]
  paidHall(state,b,box(low,south,base,-broadWall,broadWall),roof(high),holes(high),[],main,lights,0)
  paidHall(state,b,box(top,crest,north,-broadWall,broadWall),roof(northHall),holes(northHall),[],end,lights,0)
  finish(state,b,high,south,base,main)
  finish(state,b,northHall,crest,north,end)
  run(state,b,low,()=>{
    district(b,-broadWall)
    for(const d of [-61.472,-30.466])for(const y of [3.284,4.194])
      ticketMachine(b,d,(d< -43?-1:1)*(broadWall+y),1)
  })
  run(state,b,top,()=>{
    ticketMachine(b,60.387,-broadWall-3.813,1)
    ticketMachine(b,58.39,broadWall+3.813,1)
  })
  state.blocks.push(box(low,-47.271,-40.962,-broadWall,-broadWall+.331))
  incline(state,b,line,low,base,crest,0,throat,northHall,roof(high),true)
  const tripod={highExit:false}
  gate(state,b,line,low,-68.832,-broadWall,1,15.6,'14 St & Union Sq West',6,roof(high),undefined,tripod)
  gate(state,b,line,low,-35.875,broadWall,-1,11.7,'15 St & Union Sq East',5,roof(high),undefined,tripod)
  gate(state,b,line,top,54.977,-broadWall,1,11.7,'16 St & Union Sq West',4,roof(northHall),undefined,tripod)
  gate(state,b,line,top,52.98,broadWall,-1,11.7,'16 St & Union Sq West',4,roof(northHall),undefined,tripod)
}
