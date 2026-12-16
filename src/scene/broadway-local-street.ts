import {drawBullet} from '../nyc-brand.ts'
import {type Batch,HALF,PI} from './geometry.ts'
import {type Layout,type Axis,type Room,local,position} from './hub-plan.ts'
import {box,corners,skin,run} from './hub-room.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {label,plate} from './union-signs.ts'
import {globe} from './broadway-96-entry.ts'
import {streetside} from './broadway-local-blocks.ts'
import {dark,directions,number,paint,steel} from './broadway-local-plan.ts'
import type {BroadwayStop} from './broadway-local-sites.ts'

function stationFace(b:Batch,id:BroadwayStop,k:number,only:boolean){
  const title=id==='118'?'Cathedral Parkway':id==='115'?'137 Street • City College':number[id]+' Street Station'
  return plate(b,'broadway-street-'+id+k+only,816,386,(p,w,h)=>{
    p.fillStyle='#111317';p.fillRect(0,0,w,h)
    p.fillStyle='#fcfcfa';p.fillRect(0,25,w,6)
    label(p,title,25,98,id==='118'?79:93,w-48)
    if(only){
      p.fillStyle='#c62820';p.fillRect(0,168,w,h-168)
      label(p,'Exit only',25,265,94,w-44)
    }else{
      if(id==='117')label(p,'Columbia University',25,192,77,w-43)
      else if(id==='118')label(p,'110 Street   '+directions(k),25,193,59,w-43)
      else if(id!=='119')label(p,directions(k),25,191,69,w-43)
      drawBullet(p,'1',85,id==='119'?221:302,64)
    }
  })
}

// Green curb railings, solid advertising frames, cast shoes and
// individual balusters. The red globe belongs to the 104 St stair.
function railing(state:Layout,b:Batch,id:BroadwayStop,q:Room,k:number,only:boolean,i:number){
  const {axis,a,z,l,r}=q,x=(l+r)/2,w=r-l
  const name=stationFace(b,id,k,only)
  run(state,b,axis,()=>{
    for(const edge of [l,r]){
      for(const h of [.18,1.014])b.pipe('column',a,z,edge,h,.051,paint)
      const n=Math.ceil((z-a)/1.521),m=Math.ceil((z-a)/.131)
      for(let j=0;j<m;j++)
        b.box('column',a+(j+.5)*(z-a)/m,edge,.583,.029,.819,.029,paint)
      for(let j=0;j<=n;j++){
        const d=a+j*(z-a)/n
        b.box('column',d,edge,.561,.119,1.122,.121,paint)
        b.box('column',d,edge,1.079,.157,.114,.152,paint)
        b.box('base',d,edge,.128,.17,.244,.178,0x213f35)
      }
      for(const d of [a+.651,z-1.96]){
        b.box('column',d,edge,.591,.085,.756,1.197,paint)
        b.box('column',d,edge,.58,.1,.643,1.105,0x1c4036)
      }
    }
    b.box('column',a,x,.577,w+.099,1.121,.159,paint)
    b.box('rubber',a,x,.653,w-.124,.824,.193,dark)
    for(const s of [-1,1])flushPanel(b,name,a,x,.654,w-.16,.784,s*.11)
    if(!only){
      for(const edge of [l+.196,r-.196])b.box('column',a,edge,1.815,.078,1.529,.087,paint)
      b.box('column',a,x,1.962,w+.129,1.267,.193,paint)
      b.box('base',a,x,1.971,w+.033,1.16,.212,0x172528)
      for(const s of [-1,1]){
        if(id==='114'){
          flushPanel(b,'ad'+((i+(s>0?1:0))%4),a,x,2.147,w-.105,.674,s*.119)
          const deck=state.main.ctx.find(q=>q.deck.uptown===(k>0))!.deck
          flushPanel(b,deck.panels.clock,a,x,1.617,w-.105,.314,s*.12)
        }else flushPanel(b,'ad'+((i+(s>0?1:0))%4),a,x,1.966,w-.098,1.026,s*.119)
      }
    }
    const pole=i%2?l:r
    b.pole('column',z,pole,1.134,.046,2.275,paint)
    globe(b,z,pole,2.373,.178,only)
    if(id==='114'){
      const second=i%2?r:l
      b.pole('column',z,second,1.134,.047,2.275,paint)
      globe(b,z,second,2.373,.178)
    }
    b.box('paint',z+.107,x,.007,w-.13,.014,.129,0xe1b545)
  })
}

// A stair in the south wall of 87th St. The public doorway is north
// of the stair head. The green half-globe is mounted on the pier.
function boulevard(state:Layout,b:Batch,q:Axis){
  const wall=31.033,a=-33.773,z=-20.733,opening=-30.591
  const labelKey=plate(b,'broadway-boulevard-lintel',512,144,(p,w,h)=>{
    p.fillStyle='#aca99c';p.fillRect(0,0,w,h)
    label(p,'Subway',256,77,106,422,'#151719','center')
  })
  const plateKey=plate(b,'broadway-boulevard-board',928,218,(p,w,h)=>{
    p.fillStyle='#171717';p.fillRect(0,0,w,h)
    p.fillStyle='#fff';p.fillRect(0,20,w,4)
    label(p,'86 Street Station',19,82,82,695)
    label(p,'Downtown',19,171,69,683)
    drawBullet(p,'1',822,116,79)
  })
  state.blocks.push(box(q,30.586,wall,opening+3.136,z),box(q,24.88,wall,a,opening),
    box(q,24.88,27.542,opening,opening+3.136))
  run(state,b,q,()=>{
    const stone=0xc1ac8b
    b.box('cement',27.927,(a+z)/2,7.336,z-a,6.537,6.213,stone)
    b.box('cement',26.132,(a+z)/2,2.067,z-a,4.136,2.573,stone)
    for(const [x,r] of [[a,opening],[opening+3.136,z]]){
      // The stair ascends west behind the front windows. Keep the
      // last four metres clear for the turn toward the street.
      const thickness=x===a?3.569:.447
      b.box('cement',wall-thickness/2,(x+r)/2,2.048,r-x,4.094,thickness,stone)
      for(let j=0;j<6;j++)b.box('base',wall,(x+r)/2,.518+j*.627,r-x,.014,.028,0x695f52)
    }
    b.box('column',29.357,opening,1.993,.103,3.986,3.23,0x474746)
    b.box('column',30.77,opening+3.136,1.993,.103,3.986,.48,0x474746)
    b.box('cement',29.118,z,2.009,.134,4.044,3.642,stone)
    b.box('column',wall,opening+1.559,3.634,3.192,.892,.19,0x999483)
    flushPanel(b,labelKey,wall,opening+1.558,3.641,2.171,.62,.101)
    b.box('base',wall-.416,opening+1.568,2.707,2.322,.571,.099,dark)
    for(const s of [-1,1]){
      flushPanel(b,plateKey,wall-.416,opening+1.568,2.707,2.246,.514,s*.056)
      b.box('column',wall-.416,opening+1.568+s*.872,3.118,.038,.373,.043,dark)
    }
    b.pole('steel',wall+.029,opening+.105,1.604,.246,3.211,steel)
    b.box('steel',wall+.216,opening+.083,2.383,.387,.163,.524,steel)
    globe(b,wall+.401,opening+.083,2.671,.167)
    for(const [x,w] of [[opening-1.352,1.834],[-25.669,2.484],[-22.743,2.598]]){
      b.box('glass',wall,x,1.796,w,2.732,.082,0x4d666c)
      for(const h of [.592,1.161,2.894])b.box('steel',wall+.035,x,h,w,.044,.063,steel)
      for(const j of [-1,0,1])b.box('steel',wall+.056,x+j*w*.47,1.784,.051,2.768,.083,steel)
      b.box('steel',wall+.044,x,3.59,w,.641,.181,0x686964)
      for(let i=0;i<8;i++)b.box('steel',wall+.131,x,3.325+i*.071,w-.078,.026,.039,steel)
      for(let j=0;j<2;j++){
        const h=5.413+j*2.833
        b.box('base',wall+.019,x,h,w*.75,1.893,.073,0x222831)
        b.box('glass',wall+.066,x,h,w*.718,1.765,.031,0x668390)
        b.box('steel',wall+.138,x,h-.936,w*.864,.112,.269,steel)
      }
    }
    b.box('lamp',29.625,opening+1.668,3.982,.171,.088,1.168,0xffefbe)
  })
}

function post(b:Batch,id:BroadwayStop,d:number,x:number,k:number){
  const street='W '+number[id]+' St'
  const key=plate(b,'broadway-west-'+id,632,154,(p,w,h)=>{
    p.fillStyle='#21503f';p.fillRect(0,0,w,h);p.strokeStyle='#f7f6eb';p.lineWidth=7;p.strokeRect(5,5,w-10,h-10)
    label(p,street,w/2,81,105,w-39,'#f4f4ed','center')
  })
  b.pole('steel',d,x,1.927,.072,3.859,0x777772)
  b.pole('column',d,x,.176,.142,.352,0x4c504d)
  b.box('column',d,x+k*.638,3.662,1.568,.401,.073,paint)
  for(const s of [-1,1])b.face(key,d+s*.043,x+k*.638,3.662,1.513,.362,s<0?0:PI)
  b.box('column',d,x,2.635,.497,.512,.431,0xd19935)
  b.box('base',d,x-k*.239,2.641,.062,.471,.382,dark)
  for(const j of [-1,0,1])b.face('light',d+j*.051,x-k*.274,2.662,.031,.153,-k*HALF,0xfa5724)
}

export function sidewalks(state:Layout,b:Batch,axis:Axis,id:BroadwayStop){
  const [a,z,outer,crossing]=id==='113'?[-23.973,22.844,40.117,.125]:
    id==='114'?[-29,26.551,25.258,-1.467]:id==='115'?[-27.422,23.162,30.272,-2.151]:
    id==='117'?[-34.1,74.14,22.64,39.337]:
    id==='118'?[-34.1,26.472,22.4,-5.882]:id==='119'?[-84,9,25,-78]:
    id==='121'?[-69,37,36,-45.7]:[-34.498,29.493,22.472,-7.01]
  const curb=14.12
  const holes=state.main.flights.filter(q=>q.axis&&q.to===axis.h).map(q=>
    ({...q.o,axis:{...q.axis!,h:axis.h},lift:q.lift}))
  for(const k of [-1,1]){
    const side=holes.filter(q=>k*local(axis,position(q.axis,q.a,q.l)).x>0)
    const slab=box(axis,a,z,k*curb,k*outer)
    skin(state,b,corners(slab),axis.h,side,false,1.201)
    state.rooms.push(slab)
    for(const [i,q] of side.entries()){
      if(q.lift)continue
      const d=local(axis,position(q.axis,q.a,q.l)).d
      if(id==='121'&&d>0)continue
      railing(state,b,id,q,k,id==='119'&&d>-36||id==='117'&&d<0,i)
    }
    run(state,b,axis,()=>{
      b.box('stone',(a+z)/2,curb*k,-.095,.156,.178,z-a,0xb5aea2)
      for(let d=a+1.371;d<z;d+=1.497)
        b.box('base',d,(curb+.41)*k,.001,.621,.003,.014,0x817a70)
      for(const v of [6.182,10.381])for(let d=a+2.201;d<z;d+=6.411){
        if(Math.abs(d-crossing)>8.477)b.box('paint',d,v*k,-.133,.105,.007,3.438,0xe1dcca)
      }
      for(let i=0;i<8;i++)b.box('paint',crossing,k*(2.701+i*1.458),-.132,.573,.009,4.266,0xe2ded2)
      post(b,id,crossing,14.368*k,k)
    })
    state.blocks.push(box(axis,crossing-.113,crossing+.113,k*14.189,k*14.571))
  }
  run(state,b,axis,()=>{
    b.box('cement',(a+z)/2,0,-.244,2*curb,.211,z-a,0x4e4d4a)
    for(const [lo,hi] of [[a,crossing-4.886],[crossing+4.886,z]]){
      if(hi<=lo)continue
      b.box('stone',(lo+hi)/2,0,-.102,4.43,.195,hi-lo,0xb0a797)
      b.box('cement',(lo+hi)/2,0,.007,3.62,.031,hi-lo-.791,0x827b66)
      for(let d=lo+1.523;d<hi-.717;d+=3.218){
        b.box('base',d,0,.286,3.019,.539,2.679,0x445535)
        for(const x of [-1,0,1])b.box('column',d+x*.143,x,.571,.958,.393,2.623,0x566b41)
      }
    }
  })
  if(id==='121')boulevard(state,b,axis)
  if(id==='113'||id==='114'||id==='115')streetside(state,b,axis,id)
}
