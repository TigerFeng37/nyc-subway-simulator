// The glazed curb enclosures on Southern Boulevard are the end of
// the playable route. The street beyond the exit rail is scenery.
import type {Layout,Axis} from './hub-plan.ts'
import {type Batch,HALF} from './geometry.ts'
import {box,run,strip} from './hub-room.ts'
import {axis as rail} from './outdoor-frame.ts'
import {streetLift,globePost,entryBoard} from './outdoor-vestibule.ts'
import {wayfinding} from './union-stairs.ts'
import {installLift} from './hub-lift.ts'

const metal=0x92958f,paint=0x304c4a
export const cabDepth=2.49
export function streetCar(state:Layout,b:Batch,a:Axis,rise:number,code:string,street:string,route:string){
  installLift(state,b,{axis:a,code,rise,width:2.137,depth:cabDepth,door:1.182,through:true,glazed:true})
  state.blocks.push(box(a,.042,cabDepth,-1.291,1.291))
  const top={...a,h:a.h+rise},start=cabDepth,end=start+3.894
  if(code==='EL195'){
    run(state,b,a,()=>{
      const lane=rail(b,b.coord(0,0,0),b.coord(1,0,0))
      streetLift(lane,cabDepth*.5,0,0,rise,code,wayfinding(b,'Street','',code),street,-1,true)
      // Taller glass overrun and the faceted curb canopy.
      b.box('glass',1.243,0,rise+4.049,2.493,2.201,2.581,0x95aab3)
      b.box('steel',1.243,0,rise+5.162,2.788,.221,2.889,metal)
      for(const k of [-1,1])for(const d of [.03,1.245,2.459])
        b.box('steel',d,k*1.185,rise+4.039,.072,2.181,.089,metal)
      for(let j=-2;j<=2;j++){
        const y=rise+3.018-.074*j*j,x=j*.518
        b.box('glass',2.998,x,y,.518,.118,1.231,0x93b5cc)
        b.box('steel',3.625,x,y,.518,.152,.065,metal)
        b.rod('steel',b.coord(2.438,x,rise+3.685),b.coord(3.587,x,y),.031,metal)
      }
    })
    return
  }
  const q=box(top,start-.308,end-.187,-1.631,1.631)
  state.rooms.push(q)
  run(state,b,a,()=>{
    const lane=rail(b,b.coord(0,0,0),b.coord(1,0,0))
    streetLift(lane,cabDepth*.5,0,0,rise,code,wayfinding(b,'Street','',code),street,-1,true)
    b.box('cement',start+1.917,0,rise-.138,3.524,.276,4.137,0xbdb6a8)
    for(const k of [-1,1]){
      const x=k*1.644
      b.box('glass',start+1.988,x,rise+1.402,.055,2.802,4.033,0x82a1af)
      b.box('steel',start+1.988,x,rise+.149,.091,.298,4.083,metal)
      for(let j=0;j<=3;j++)b.box('column',start+j*1.295,x,rise+1.421,.107,2.838,.111,metal)
      b.box('chrome',start+1.948,x-k*.113,rise+.893,.07,.066,3.913,metal)
      b.box('column',start,x-k*.173,rise+1.429,.434,2.857,.207,metal)
      b.box('lamp',start+1.996,x+k*.114,rise+1.521,.037,3.26,4.279,0xd2dfea)
    }
    b.box('steel',start+1.932,0,rise+2.856,3.571,.137,4.054,metal)
    b.box('steel',start,0,rise+2.721,3.363,.283,.159,metal)
    for(const x of [-.889,.889])strip(b,start+.093,end,x,rise+2.731)
    b.box('column',end,0,rise+2.489,3.482,.534,.166,paint)
    b.face(entryBoard(b,code==='EL195'?'Hunts Point Av':route==='25'?'3 Av–149 St':'E 149 St',route,true),end-.093,0,rise+2.489,3.012,.506,0)
    b.box('lamp',end+.546,0,rise+1.132,7.616,3.822,.143,0xe1ebf3)
    b.box('cement',end+.276,0,rise-.094,4.91,.183,.824,0xbeb6aa)
    const laneTop=rail(b,b.coord(0,0,rise),b.coord(1,0,rise))
    globePost(laneTop,end+.239,1.321,0)
    for(let j=-7;j<=7;j++)b.box('column',end-.108,j*.218,rise+.516,.036,1.032,.049,paint)
    b.box('column',end-.108,0,rise+1.032,3.324,.062,.096,paint)
    b.face('reflection',end-.205,0,rise+2.212,3.074,.97,0,0xfef7eb,HALF)
  })
}
