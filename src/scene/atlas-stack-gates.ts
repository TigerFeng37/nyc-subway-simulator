import {HALF} from './geometry.ts'
import {plate,label} from './union-signs.ts'
import type {BayContext} from './nyc-bay.ts'

const steel=0x7b8280
const ink=0x253138

// Wilson's street entrance is a pavilion, reached at platform level.
// At the museum end of 81 Street a door beyond the turnstiles gives
// direct access into the building in addition to the street stair.
export function groundEntrance(ctx:BayContext,d:number,x:number,span:number,museum:boolean){
  const {b,f,y,deck}=ctx
  const s=deck.inward
  const back=x+s*5.949,u=back-s*.078
  const center=museum?d+1.264:d
  const width=museum?3.292:span-.295
  const edge=center-width/2
  const wall=museum?0xa79173:0xa4a39a
  b.box('cement',center,back,(f+y)/2,.156,y-f,width,wall)
  for(const k of [-1,1]){
    const at=center+k*.568
    b.box('column',at,u-s*.059,f+1.263,.141,2.532,1.122,ink)
    b.box(museum?'steel':'light',at,u-s*.144,f+1.54,.035,1.742,1.017,museum?0x6a716f:0xcfded5)
    b.box('glass',at,u-s*.178,f+1.542,.026,1.709,.998,museum?0x415453:0x9eb5ae)
    b.box('steel',at,u-s*.228,f+1.056,.072,.079,1.069,steel)
    for(const h of [.138,.317,.496])b.box('steel',at,u-s*.144,f+h,.036,.099,.964,0x344047)
  }
  if(museum){
    const sign=plate(b,'atlas-museum-entry',1110,162,(p,w,h)=>{
      p.fillStyle='#14364f';p.fillRect(0,0,w,h)
      label(p,'American Museum of Natural History',w/2,h/2,65,w-38,'#f8efe3','center')
    })
    b.box('column',center,u-s*.152,f+2.738,.164,.476,3.182,ink)
    b.face(sign,center,u-s*.244,f+2.738,3.129,.456,-s*HALF)
    return
  }
  const frame=0x615948
  for(const k of [-1,1]){
    const at=center+k*(width/4+.611)
    const w=width/2-1.416
    b.box('light',at,u-s*.079,f+1.911,.051,1.859,w,0xefebce)
    b.box('glass',at,u-s*.112,f+1.911,.042,1.859,w,0x97ada3)
    for(let j=0;j<=4;j++){
      const v=at+w*(j/4-.5)
      b.box('column',v,u-s*.156,f+1.917,.051,1.964,.083,frame)
    }
    for(const t of [.987,1.603,2.201,2.82])b.box('column',at,u-s*.156,f+t,.062,.071,w,frame)
    b.box('cement',at,u-s*.112,f+.893,.269,.153,w+.15,wall)
  }
  for(let i=1;i<4;i++){
    const v=edge+i*width/4,mid=x+s*3.173
    b.pole('column',v,mid,y-.438,.024,.882,ink)
    b.pole('column',v,mid,y-.862,.182,.132,ink)
    b.pole('lamp',v,mid,y-.971,.165,.129,0xfff6d8)
    b.pole('lamp',v,mid,y-1.065,.116,.097,0xf5efd5)
  }
}

export function booth(ctx:BayContext,d:number,x:number,s:number,f:number,code:string){
  const {b}=ctx
  const labelPlate=plate(b,'atlas-booth-'+code,394,98,(p,w,h)=>{
    p.fillStyle='#20262a';p.fillRect(0,0,w,h)
    label(p,code,w/2,h/2,74,w-34,'#f4f2ef','center')
  })
  b.box('column',d,x,f+.483,1.49,.966,1.835,0x545855)
  b.box('steel',d,x,f+.957,1.645,.124,1.937,0x9a9b96)
  b.box('glass',d,x,f+1.661,1.458,1.29,1.773,0x536069)
  b.box('steel',d,x,f+2.438,1.554,.291,1.889,0x73736d)
  for(const v of [d-.901,d+.901])for(const k of [-1,1]){
    b.box('column',v,x+k*.731,f+1.619,.069,1.53,.067,ink)
  }
  b.box('steel',d,x+s*.781,f+1.623,.057,1.261,.043,ink)
  b.face(labelPlate,d,x+s*.792,f+2.433,.878,.218,s*HALF)
  b.box('column',d,x+s*.536,f+1.277,.133,.534,.684,0x282e32)
  b.box('lamp',d,x,f+2.263,1.146,.041,1.558,0xf2eedb)
}
