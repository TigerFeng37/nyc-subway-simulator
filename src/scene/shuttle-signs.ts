import {drawBullet} from '../nyc-brand.ts'
import {plate,doNotEnter,zebra} from './union-signs.ts'
import {accessibility,arrow,bullets,center,exitModule,field,ink,label,lines,panel,routeGroup,
  textLine,top} from './nyc-sign-graphics.ts'
import {across,along,flushPanel,postPair} from './nyc-sign-placement.ts'
import type {Hall} from './shuttle-plan.ts'
import {HALF,type Batch} from './geometry.ts'

type Legend='times'|'sixth'|'sixth-rescue'|'east'|'madison'|'transfer'|'vanderbilt'|'shuttle'|'track1'|'track4'|'night'|'west'
const frame=0x212326

// Both rebuilt terminals have their own compact artwork. The Times
// Square transfers occupy three rows and Grand Central uses two.
export function legend(b:Batch,id:Legend){
  const narrow=id==='track1'||id==='track4'
  return plate(b,'shuttle-'+id,narrow?312:1428,narrow?312:224,panel((p,w)=>{
    if(narrow){
      lines(p,['Track',id.at(-1)!],.38,w-.76,3.38,top,'center')
      return
    }
    if(id==='night'||id==='shuttle'){
      const at=w*.753
      drawBullet(p,'S',3.95,top+3.2,3.2)
      lines(p,['42 Street Shuttle','to '+(id==='night'?'Grand Central':'Times Square'),'except late nights'],
        8.28,at-9.18,3)
      textLine(p,'Late nights',at,top,w-at-.5,2.29)
      textLine(p,'take',at,top+3.4,7.7,2.29)
      drawBullet(p,'7',at+9.2,top+4.64,1.59)
      return
    }
    arrow(p,5.48,center,5)
    if(id==='transfer'){
      accessibility(p,16.5,center,4.55)
      routeGroup(p,'4567',22,w-22)
      return
    }
    if(id==='sixth'){
      exitModule(p,11)
      lines(p,['Bryant Park','42 Street &','6 Avenue'],35.55,w-60,3)
      bullets(p,'BDFM',w-12,field+3,2.39,6)
      return
    }
    exitModule(p,11,12)
    const a=23.62
    if(id==='sixth-rescue'){
      lines(p,['Bryant Park','42 Street &','6 Avenue'],a,w-a-37,3)
      routeGroup(p,'BDFM',w-36.4,12,true)
      accessibility(p,w-20.8,top+2.1,2.1)
      lines(p,['Area of','Rescue','Assistance'],w-18,17.5,2.43)
    }else if(id==='times'){
      // 42 Street is the exit advertised on the platform. The 43 St
      // gate gets a separate sign in the mezzanine beyond this board.
      const x=w-22.65
      lines(p,['Times Square','42 Street &','Broadway'],a,x-a-.55,3)
      for(const [i,group] of ['NQRW','1237','ACE'].entries()){
        bullets(p,group,x+group.length*1.98,field+2+i*4,1.81,3.96)
      }
      accessibility(p,w-3.74,top+2.14,2.14)
    }else if(id==='madison'){
      // Printed hours on the restricted Madison Avenue stair.
      textLine(p,'42 St & Madison Av',a,top,w-a-.55,3.66)
      lines(p,['Open wkdys 5:40am-7:30pm','or exit at the other end'],a,w-a-.55,2.59,top+4.43)
    }else{
      accessibility(p,a+2.12,top+2.12,2.12)
      const title=id==='west'?['Times Square','43 St & Broadway']:
        id==='east'?['Vanderbilt Avenue','Grand Central Terminal','Metro-North, LIRR']:
        ['Grand Central Terminal','Metro-North, LIRR']
      lines(p,title,a+4.93,w-a-5.5-(id==='east'?12:0))
      if(id==='east')routeGroup(p,'4567',w-12,12,true)
    }
  }))
}

// "east" is the inscription seen by a passenger walking east. The rear
// face swaps with it when the opposite track is selected for the drive.
export function cross(h:Hall,u:number,v:number,w:number,east:string|undefined,west:string|undefined,
                      roof=h.y-.278,floor=h.f,height=w*224/1428){
  const {b,d,x,dir}=h
  across(b,{d:d(u),x:x(v),width:w,height,roof,floor},dir>0?east:west,dir>0?west:east)
}

export function ticker(h:Hall,u:number,v:number,roof=h.y-.265){
  const {b,d,x,f,deck:{panels},grand}=h
  const width=grand?1.94:1.76
  across(b,{d:d(u),x:x(v),width,height:width*276/1152,roof,floor:f+.042},panels.clock,panels.clockReverse,true)
}

export function postPlaque(h:Hall,u:number,v:number,size:number,i:number){
  const {b,d,x,f,grand,deck:{panels}}=h
  const name=grand?panels.pole:panels.alternatePole??panels.pole
  const track=legend(b,v<0?'track4':'track1')
  const at=d(u),mid=x(v),w=Math.min(.389,size+.018)
  const key=i%3===1||i%3===-2?track:name
  postPair(b,key,at,mid,f+1.777,size,w)
  if(i%4===0){
    const ada=plate(b,'shuttle-ada',192,192,(p,w,h)=>accessibility(p,w/2,h/2,w/2))
    postPair(b,ada,at,mid,f+1.411,size,.183)
  }
}

export function boarding(h:Hall,u:number,s:number){
  const {b,d,x,dir,f,radius}=h
  const mark=plate(b,'shuttle-boarding-zone',1512,256,(p,w,h)=>{
    p.fillStyle='#43599b';p.fillRect(0,0,w,h)
    for(const x of [104,1408])accessibility(p,x,h/2,83)
    label(p,'Boarding',756,71,124,926,'#f7f7f9','center')
    label(p,'Area',756,186,120,735,'#f7f7f9','center')
  })
  const at=x((radius-1.047)*s)
  for(const sign of [-1,1])b.face(mark,d(u+sign*2.325),at,f+.015,4.61,.779,-dir*s*HALF,0xffffff,-HALF)
  b.box('paint',d(u),x((radius-1.453)*s),f+.014,.064,.008,9.37,0xe0b22f)
  const key=plate(b,'shuttle-boarding-direction',448,218,panel((p,w)=>{
    arrow(p,5,center,4.14)
    accessibility(p,12.33,field+3.18,2.65)
    textLine(p,'Boarding',9.65,field+6.75,w-10.15,3.07)
  }))
  cross(h,u-4.76,(radius-1.12)*s,.7112,key,key,h.y-.278,f,.3461)
  if(!h.grand){
    // The short yellow notice sits over the boarding zone by the edge.
    const caution=plate(b,'shuttle-gap',576,312,(p,w,h)=>{
      p.fillStyle='#ffdb46';p.fillRect(0,0,w,h)
      for(const [i,row] of ['Watch the gap','between train','and platform'].entries())
        textLine(p,row,14,25+i*91,w-28,64,'center',ink)
    })
    along(b,{d:d(u-3.59),x:x(s*(radius-.262)),roof:h.y-.249,floor:f,width:.6096,height:.3302},caution,-s*dir)
  }
}

export function edgeSigns(h:Hall){
  const {grand,b,d,x,f,dir,y,radius,end}=h
  const key=legend(b,grand?'shuttle':'night')
  const zone=grand?[-34.28,-6.86,22.86]:[-29.718,-2.286,25.146]
  const title=grand?plate(b,'shuttle-grand-central',1750,190,panel((p,w)=>{
    textLine(p,'Grand Central–42 Street',.5,top,w-12.5,8)
    accessibility(p,w-6,center,4.89)
  })):undefined
  for(const s of [-1,1]){
    const inward=-s*dir
    const sign=(u:number,material:string,w:number,height:number,side=inward,shift=0)=>{
      along(b,{d:d(u),x:x(s*(radius-.262)),roof:y-.249,floor:f+shift,width:w,height},material,side)
    }
    for(const u of zone)sign(u,key,2.1336,.3461)
    if(title)for(const u of [-16,16])along(b,{
      d:d(u),x:x(s*3.945),width:3.723,height:.405,roof:y-.219,floor:f+.12
    },title,inward,true)
    // Conductors face the track. The two Grand Central stopping marks
    // are offset by the length of its narrow western extension.
    sign(grand?s*9.67:0,zebra(b),1.466,.185,-inward,-.123)
    const at=grand?s>0?-39.46:-end+.124:end-.124,normal=grand?dir:-dir
    const v=s*(radius-.368)
    b.box('paint',d(at),x(v),f+.821,.398,.465,.047,frame)
    flushPanel(b,doNotEnter(b),d(at),x(v),f+.821,.381,.4477,normal*.031)
    h.box(at,v,.083,.407)
  }
  boarding(h,grand?30.854:38.862,-1)
  boarding(h,grand?40.014:38.862,1)
  const marker=h.station.st.d+h.station.st.half-.38
  const v=dir*(radius-.685)
  b.pole('column',marker,x(v),f+.857,.042,1.712,0x353434)
  b.box('rubber',marker,x(v),f+1.481,.454,.454,.075,frame)
  b.face(h.labels.stop,marker-.046,x(v),f+1.481,.428,.428,0)
  h.blocks.push({a:marker-.049,z:marker+.046,l:x(v)-.227,r:x(v)+.227})
  for(const k of [-1,1])b.box('light',h.station.st.d+b.course.halfTrain+k*.13,0,.008,1,.01,.065,0xffbd36)
}

// The black jambs frame a pair of open grey doors at either end of the
// pedestrian passage. Leave all glass and door leaves outside the aisle.
export function fireDoors(h:Hall,u:number,width:number,top:number){
  const {b,d,x,f,dir}=h
  const half=width/2
  for(const sign of [-1,1]){
    b.box('column',d(u),x(sign*half),f+1.205,.135,2.41,.184,frame)
    const face=x(sign*(half-.069))
    b.box('paint',d(u+.634),face,f+1.166,.071,2.332,1.268,0x615d59)
    b.box('steel',d(u+.634),face-dir*sign*.04,f+1.57,.016,.629,.265,0x898681)
    b.box('rubber',d(u+.634),face-dir*sign*.049,f+1.57,.015,.554,.196,0x303941)
    b.box('steel',d(u+.634),face-dir*sign*.061,f+.971,.039,.066,1.152,0xb4b4ac)
    b.box('steel',d(u+.634),face-dir*sign*.044,f+.119,.025,.232,1.257,0x93928e)
  }
  b.box('column',d(u),x(0),f+2.384,width+.141,.112,.184,frame)
  b.box('base',d(u),x(0),(top+f+2.421)/2,width+.137,top-f-2.421,.107,0x80786f)
}
