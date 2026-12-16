// The 1936 local stops share the blue, two-course IND treatment.
// Large mosaic tablets and small six-inch captions have different
// abbreviations. Some tiled destinations predate the enamel signs.
import type {Wall} from './atlas-wall.ts'
import type {Batch} from './geometry.ts'
import {frame,mosaic} from './bmt-ceramic.ts'
import {label,plate} from './union-signs.ts'

const black='#121819',ivory='#fff9e9',tile=.1524
type Finish={
  name:string;below?:string;short:string;courses:number
  band:number;rim:string;west:string;east:string
}
export const regoFinish:Record<string,Finish>={
  G09:{name:'67TH AVE.',short:'67TH AVE',courses:16,band:0x4284a9,rim:'#549fc4',west:'67TH AVE',east:'67TH DRIVE'},
  G10:{name:'63RD DRIVE',short:'63RD DRIVE',courses:17,band:0x598eaa,rim:'#6ba3c1',west:'63RD DRIVE',east:'64TH ROAD'},
  G11:{name:'WOODHAVEN BLVD.',below:'SLATTERY PLAZA',short:'WOODHAVEN',courses:24,band:0x7897ab,rim:'#8babc1',west:'WOODHAVEN BLVD',east:'92ND ST'},
  G12:{name:'GRAND AVE.',below:'NEWTOWN',short:'GRAND',courses:18,band:0x497baa,rim:'#537fb5',west:'BROADWAY',east:'54TH AVE'},
  G13:{name:'ELMHURST AVE.',short:'ELMHURST',courses:21,band:0x5586ac,rim:'#6295bb',west:'BRITTON AVE',east:'45TH AVE'}
}
function tablet(b:Batch,id:string){
  const {name,below,rim,courses}=regoFinish[id]
  return mosaic(b,id+'-tablet',courses*52,below?316:213,(p,w,h)=>{
    frame(p,w,h,[[0,'#303943'],[3,rim],[34,black]])
    if(below){
      label(p,name,w/2,h*.354,127,w-105,ivory,'center')
      label(p,below,w/2,h*.699,110,w-242,ivory,'center')
    }else if(id==='G09'||id==='G10'){
      label(p,name.slice(0,2),167,h*.525,137,154,ivory,'center')
      label(p,name.slice(2,4),305,h*.411,85,124,ivory,'center')
      p.fillStyle=ivory;p.fillRect(246,h*.61,118,12)
      label(p,name.slice(5),(w+319)/2,h*.525,134,w-446,ivory,'center')
    }else label(p,name,w/2,h*.532,138,w-109,ivory,'center')
  },11,'queens-')
}

function pointing(b:Batch,text:string){
  return mosaic(b,'toward-'+text,724,76,(p,w,h)=>{
    p.fillStyle=black;p.fillRect(0,0,w,h)
    label(p,text,w/2,h*.527,64,w-258,ivory,'center')
    p.fillStyle=ivory
    for(const sign of [-1,1]){
      p.save();p.translate(w/2+sign*(w/2-12),h/2);p.scale(sign,1)
      p.beginPath();p.moveTo(0,0);p.lineTo(-42,-16);p.lineTo(-42,-7)
      p.lineTo(-104,-7);p.lineTo(-104,7);p.lineTo(-42,7);p.lineTo(-42,16)
      p.closePath();p.fill();p.restore()
    }
  },15,'queens-')
}
function hospital(w:Wall,d:number){
  const key=mosaic(w.ctx.b,'city-hospital',658,159,(p,w,h)=>{
    p.fillStyle='#e1d6bd';p.fillRect(0,0,w,h)
    label(p,'CITY HOSPITAL',w/2,48,88,w-19,'#7d796c','center')
    label(p,'AT ELMHURST',w/2,117,62,w-149,'#615f56','center')
    // Ghost lettering is still visible on the original wall field.
    p.fillStyle='#e3dbc978'
    for(let j=0;j<62;j++)p.fillRect((j*105.7)%w,(j*73.1)%h,48+(j%5)*4,2+j%13)
  },79,'queens-')
  w.face(key,d,1.936,2.504,.6096,.029)
}

export function regoWall(w:Wall){
  const {ctx:{id,b},line,face,box}=w
  const {short,band,courses,below,east,west}=regoFinish[id]
  const base=2.356,top=base+2*tile
  line(base-.076,top+.076,0x151d20,.017)
  for(const j of [0,1]){
    const y=base+j*tile
    line(y,y+tile-.003,band,.022,'tile',tile*8)
  }
  line(0,.294,0x736c60,.032,'cement',1.42)
  const name=tablet(b,id),caption=mosaic(b,id+'-caption',short.length*58+18,95,(p,w,h)=>{
    p.fillStyle=black;p.fillRect(0,0,w,h)
    label(p,short,w/2,h*.534,79,w-18,ivory,'center')
  },20,'queens-')
  const letters=id!=='G10'?'':plate(b,'rego-inset',654,138,(p,w,h)=>{
    p.fillStyle='#171c1c';p.fillRect(0,0,w,h)
    label(p,'Rego Park',w/2,h*.537,101,w-48,'#f9f8ee','center')
  })
  const width=courses*tile,height=below?tile*6:tile*4
  w.bays(4.572,(d,i,free)=>{
    if(!free)return
    const phase=(6+i%6)%6
    if(id==='G13'&&phase===4){
      box('base',d,2.918,2.576,.313,.052,0x373734)
      for(let j=0;j<6;j++)box('steel',d,2.8+j*.047,2.527,.014,.022,0x676868,.061)
    }
    if(phase===0||phase===3){
      const y=base-.165-height/2
      face(name,d,y,width,height,.033)
      if(id!=='G11')face(pointing(b,i>=0?east:west),d,y-height/2-.22,1.522,tile,.032)
      if(id==='G10'&&phase===3){
        box('steel',d,2.422,1.569,.365,.064,0x3a4346)
        face(letters,d,2.422,1.538,.336,.067)
      }
    }else{
      if(id==='G13'&&i===-1)return hospital(w,d)
      face(caption,d,base-.216,short.length*.091+.08,tile,.03)
      if(phase===2||phase===5)return w.name(d,1.469,id==='G11'?2.994:2.322)
      for(const k of [-1,1]){
        const u=d+k*.661
        box('column',u,1.236,1.305,1.523,.046,0x464847)
        face('ad'+((i+k+30)%4),u,1.236,1.251,1.468,.054)
      }
    }
  })
}

// Above a dark, solid lower section at Newtown the openings are
// narrow horizontal windows into the express right-of-way.
export function newtownScreen(b:Batch,a:number,z:number,x:number,bed:number,f:number,y:number){
  const top=f+1.321
  b.sweep('liner',a,z,[[x-.092,bed],[x-.092,top],[x+.092,top],[x+.092,bed]],0x4d4944,1.524)
  for(const h of [bed+.292,top-.095,y-.708])
    b.sweep('column',a,z,[[x-.149,h-.077],[x-.149,h+.077],[x+.149,h+.077],[x+.149,h-.077]],0x3b3631,1.524)
  b.sweep('base',a,z,[[x-.093,y-.633],[x-.093,y],[x+.093,y],[x+.093,y-.633]],0x4b4742)
}
