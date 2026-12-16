// Distinct finishes on the two sides of the brick portal. The IND
// passage has long, narrow glazed tile. Old William Street retains a
// name tablet above the metal bench, a gold band and grid infills.
import {HALF,PI,type Batch} from './geometry.ts'
import {box,block,run,strip} from './hub-room.ts'
import {position,local,roomFrame,type Axis} from './hub-plan.ts'
import {mosaic,frame,serif} from './bmt-ceramic.ts'
import {ceramic} from './irt-surfaces.ts'
import {gateArrow,plate} from './union-signs.ts'
import {accessibility,arrow,bullets,center,lines,panel} from './nyc-sign-graphics.ts'
import {steelMesh} from './nyc-barriers.ts'
import {helpPoint} from './nyc-furniture.ts'
import {across} from './nyc-sign-placement.ts'
import {loft,william,hallHeight as roof,type Plan} from './fulton-plan.ts'
import {wallEast} from './fulton-william-gates.ts'

const w=william(loft)
const navy=0x294468,black=0x353330,steel=0xc2bfb5

export function liftGuide(b:Batch,side=0){
  return plate(b,'william-lift-'+side,1680,218,panel((p,width)=>{
    arrow(p,6,center,5,side)
    accessibility(p,15.5,center,3.741)
    lines(p,['Elevator to'],20.3,width-43,6.8,3.337)
    bullets(p,'23',width-16.837,center,4.831)
  }))
}

export function whiteField(b:Batch,a:number,z:number,x:number,s:number){
  if(z<=a)return
  const d=(a+z)/2
  b.sweep(ceramic(b,'subway'),a,z,[[x,0,.71],[x,1.35,1.19],[x,2.46,.96],[x,roof,.437]],0xf3f3ee,2.438)
  b.box('base',d,x,.139,.094,.278,z-a,0x555454)
  b.box('column',d,x,2.249,.088,.156,z-a,0x826c45)
  for(const y of [2.163,2.335])b.box('paint',d,x,y,.103,.024,z-a,0xa3895d)
  for(let j=0;j<3;j++)b.pipe('rubber',a,z,x+s*.101,2.598+j*.103,.039,black)
}

export function fixture(state:Plan,b:Batch,axis:Axis,d:number,x:number,s:number){
  helpPoint(b,d,x,0,s)
  block(state,box(axis,d-.148,d+.148,x-.117,x+.117))
}

export function clock(state:Plan,b:Batch,d:number,x:number,side=0){
  const key=state.lines.get('229')!.ctx[0].deck.panels.clock
  b.ownSign(key)
  across(b,{d,x,roof,floor:0,width:1.772,height:.367},side>0?undefined:key,side<0?undefined:key,true)
}

export function pier(state:Plan,b:Batch,axis:Axis,d:number,x:number){
  block(state,box(axis,d-.154,d+.154,x-.145,x+.145))
  b.box('column',d,x,roof/2,.104,roof,.224,navy)
  for(const k of [-1,1])b.box('column',d+k*.119,x,roof/2,.262,roof,.039,navy)
  b.box('column',d,x,.075,.292,.15,.308,black)
  b.box('column',d,x,roof-.073,.322,.146,.339,navy)
}

export function trunk(b:Batch,a:number,z:number,x:number){
  strip(b,a,z,x,roof)
  for(let j=0;j<4;j++)b.pipe('steel',a,z,x+(x>1?-.19:.19),roof-.033-j*.061,.027,0x85817a)
  for(let d=a+.334;d<z;d+=3.048)b.box('paint',d,x+(x>1?-.19:.19),roof-.119,.062,.248,.038,black)
}

export function wireWells(state:Plan,b:Batch){
  const line=state.lines.get('229')!
  const mesh=steelMesh(b)
  for(const {axis,o,lift} of line.flights){
    if(axis||lift)continue
    const first=local(w,position(line.axis,o.a,(o.l+o.r)/2)).d
    const last=local(w,position(line.axis,o.z,(o.l+o.r)/2)).d
    const a=Math.min(first,last),z=Math.max(first,last)
    const n=Math.ceil((z-a)/1.07)
    const pitch=(z-a)/n
    for(let j=0;j<n;j++){
      const d=a+(j+.5)*pitch
      b.face(mesh,d,.751,.59,pitch-.052,.881,HALF)
      b.face(mesh,d,.742,.59,pitch-.052,.881,-HALF)
    }
    const rear=o.ascent!>0?first:last
    b.face(mesh,rear+.007,0,.59,1.563,.884,PI)
    b.face(mesh,rear-.007,0,.59,1.563,.884,0)
  }
}

export function tablet(state:Plan,b:Batch){
  const d=14.693,x=wallEast-.083
  const key=mosaic(b,'229-fulton-exit',945,192,(p,w,h)=>{
    frame(p,w,h,[[0,'#403a31'],[8,'#c8ab6d'],[17,'#575033'],[25,'#403a38']])
    serif(p,'TO FULTON ST',w*.5,h*.539,119,w-76,'#f0e9c3')
  },7,'fulton-')
  b.box('base',d,x,2.206,.075,.448,2.063,0x654d32)
  b.face(key,d,x-.046,2.206,2.025,.416,-HALF)
  // A three-seat perforated bench sits directly below the tablet.
  block(state,box(w,d-1.037,d+1.037,x-.573,x))
  for(const k of [-1,1]){
    b.box('steel',d+k*.672,x-.275,.221,.096,.431,.083,0x75726b)
    b.box('steel',d+k*.672,x-.299,.036,.443,.073,.172,steel)
  }
  for(const k of [-1,0,1]){
    const u=d+k*.654
    b.box('steel',u,x-.326,.453,.494,.054,.641,steel)
    b.box('steel',u,x-.092,.756,.052,.523,.641,steel)
    b.face(steelMesh(b),u,x-.121,.756,.589,.478,-HALF,0x555751)
  }
  b.pipe('chrome',d-1.027,d+1.027,x-.565,.454,.037,steel)
  b.pipe('chrome',d-1.027,d+1.027,x-.095,1.006,.036,steel)
  for(let j=-1.5;j<2;j++){
    const u=d+j*.653
    b.rod('chrome',b.coord(u,x-.122,.772),b.coord(u,x-.479,.653),.029,steel)
    b.pole('chrome',u,x-.479,.563,.029,.205,steel)
  }
  for(const u of [18.348,19.369]){
    b.box('rubber',u,x,1.564,.166,1.586,.981,black)
    b.face(plate(b,'william-service-info-'+u,617,147,panel((p,n)=>{
      bullets(p,u<19?'23':'AC',5.7,center,4.936)
      lines(p,['Service','updates'],18.5,n-19.3,3.93)
    })),u,x-.088,2.045,.901,.197,-HALF)
    for(let k=0;k<5;k++){
      const y=1.768-k*.186
      b.box('rubber',u,x-.085,y,.013,.176,.897,0x172232)
      b.box('lamp',u+.274,x-.096,y,.013,.035,.265,k<3?0xf24532:0x4283bb)
      for(const l of [-1,1])b.box('paint',u-.123,x-.096,y+l*.036,.011,.022,.393,0xbbccd8)
    }
  }
  b.face(gateArrow(b,'John St',1,false),21.245,x-.03,2.222,2.066,.314,-HALF)
}

// The transfer aperture is skew to the east–west corridor. Keep the
// brick jambs and the curved intrados in the same local coordinates.
export function brickPortal(state:Plan,b:Batch){
  const origin=position(w,23.536,-4.331)
  const q=roomFrame(origin.u,origin.v,loft,Math.atan2(w.s,w.c)+HALF)
  const radius=2.659,depth=.633
  run(state,b,q,()=>{
    for(const s of [-1,1]){
      const l=radius*s,r=l+1.956*s,mid=(l+r)/2
      b.box('base',0,mid,roof/2,1.955,roof,depth,0x9d5639)
      block(state,box(q,-depth/2,depth/2,l,r))
      for(let i=0;i<28;i++){
        const h=.184+i*.117
        b.box('cement',0,mid,h,1.958,.009,depth+.006,0xb38865)
        for(let u=.398+i%2*.304;u<1.953;u+=.608)
          b.box('cement',0,l+s*u,h+.056,.009,.113,depth+.007,0xb38865)
      }
      b.box('base',0,mid,.103,1.976,.206,depth+.025,0x45392e)
      const key=s>0?liftGuide(b,-.5):gateArrow(b,'Fulton St',-1,true)
      b.face(key,-depth/2-.011,mid,1.909,1.769,.291,0)
    }
    const pitch=2*radius/39
    for(let i=0;i<39;i++){
      const x=(i-19)*pitch
      const y=2.855-.363*(x/radius)**2
      b.box('base',0,x,(roof+y)/2,pitch+.002,roof-y,depth,0x88472e)
      b.box('base',0,x,y+.133,pitch-.007,.267,depth+.034,0xa55a34)
    }
    const key=mosaic(b,'229-portal',1316,144,(p,w,h)=>{
      frame(p,w,h,[[0,'#7b5a3d'],[9,'#d0ad7c'],[17,'#f1dcaf']])
      serif(p,'FULTON STREET',w*.5,h*.548,88,w-113,'#79573d')
    },7,'fulton-')
    for(const s of [-1,1])b.face(key,s*.339,0,3.212,3.269,.351,s<0?0:PI)
    across(b,{d:.527,x:0,floor:0,roof,width:2.202,height:.287,clearance:2.51},liftGuide(b,1),undefined)
  })
}
