// The last two yellow local stops and the vermilion group just east of
// Sutphin. The tablet and small name tiles retain their original wording.
import type {Wall} from './atlas-wall.ts'
import type {Batch} from './geometry.ts'
import {frame,mosaic} from './bmt-ceramic.ts'
import {label} from './nyc-sign-graphics.ts'
import {plate} from './union-signs.ts'
import {queensBands} from './atlas-inlays.ts'

type Run={post:number;caption:string;name?:string;west?:string;east?:string;red?:boolean}
export const hillside:Record<string,Run>={
  F05:{post:0x566d86,caption:'VAN WYCK',name:'VAN WYCK BLVD.'},
  F04:{post:0x375c9b,caption:'SUTPHIN',name:'SUTPHIN BLVD.',west:'144 ST',east:'SUTPHIN BLVD'},
  F03:{post:0x823636,caption:'PARSONS',red:true},
  F02:{post:0xb6cd69,caption:'169',name:'169TH ST.',red:true,west:'168 ST',east:'169 ST'},
  F01:{post:0x586974,caption:'179'}
}
export const jasmine=0xe7b450,vermilion=0xc6492d
const cream='#faf2dd',black='#181b1b',six=.1524
function lettering(b:Batch,id:string,row:Run,large:boolean){
  const text=large?row.name!:row.caption
  const width=large?(id==='F02'?856:1376):id==='F02'?329:652
  return mosaic(b,id+(large?'-tablet':'-caption'),width,large?285:108,(p,w,h)=>{
    if(large)frame(p,w,h,[[0,'#131917'],[5,row.red?'#ca492c':'#ecb84b'],
      [35,row.red?'#963324':'#b88e32'],[39,black]])
    else{p.fillStyle=black;p.fillRect(0,0,w,h)}
    if(large&&id==='F02'){
      label(p,'169',w*.261,h*.536,176,294,cream,'center')
      label(p,'TH',w*.526,h*.446,108,158,cream,'center')
      p.fillStyle=cream;p.fillRect(w*.433,h*.742,155,11)
      label(p,'ST.',w*.77,h*.536,166,232,cream,'center')
    }else label(p,text,w/2,h*.535,large?158:83,w-(large?116:30),cream,'center')
  },large?9:18,'queens-')
}
function overplate(b:Batch){
  // Separate metal sign masking the older direction mosaic.
  return plate(b,'briarwood-overplate',699,103,(p,w,h)=>{
    p.fillStyle=black;p.fillRect(0,0,w,h)
    p.fillStyle=cream;p.textAlign='center';p.textBaseline='middle'
    p.font='bold 81px Copperplate, Georgia, serif'
    const s='BRIARWOOD'
    for(let i=0;i<s.length;i++)p.fillText(s[i],65+71*i,57,69)
  })
}
export function hillsideWall(w:Wall){
  const {ctx:{id,b,deck,north},line,face,box}=w,row=hillside[id]
  const relay=id==='F01'
  if(relay){
    const rope=queensBands(b)
    w.bays(12.192,(d,_i,_free,width)=>face(rope,d,2.167,width,.4572,.028))
    const number=mosaic(b,'179-numerals',288,144,(p,width,h)=>{
      p.fillStyle='#dfd3b9';p.fillRect(0,0,width,h)
      label(p,'179',width/2,76,122,255,'#252523','center')
    },144,'queens-')
    w.bays(1.524,(d,i,free)=>{
      if(free)face(number,d,1.684,.305,.152,.037)
      if(free&&(i%3+3)%3===1)refuge(w,d)
    })
    return
  }
  const color=row.red?vermilion:jasmine,count=row.name?2:3,base=2.647-count*six
  line(base-.044,2.691,0x151b1a,.016)
  for(let i=0;i<count;i++){
    const y=base+i*six
    line(y,y+six-.004,color,.021,'tile',six*8)
  }
  const name=row.name?lettering(b,id,row,true):'',caption=lettering(b,id,row,false)
  if(id==='F03'){
    w.bays(3.048,(d,i,free)=>{
      if(!free)return
      face(caption,d,base-.195,.9144,six,.034)
      if(i%2===0)refuge(w,d)
    })
    return
  }
  w.bays(4.572,(d,i,free)=>{
    if(!free)return
    const bay=(i%6+6)%6
    if(name&&bay%3===0){
      face(name,d,1.788,id==='F02'?2.368:3.794,.782,.036)
      if(id==='F05'){
        box('steel',d,1.257,1.439,.226,.033,0x464642,.038)
        face(overplate(b),d,1.257,1.407,.204,.073)
      }else{
        if(id==='F02'&&((i%12+12)%12===0)){
          const library=plate(b,'169-library',937,158,(p,w,h)=>{
            p.fillStyle='#eeeae3';p.fillRect(0,0,w,h)
            label(p,'QUEENS BOROUGH PUBLIC LIBRARY',w/2,54,84,w-34,black,'center',600)
            label(p,'CORNER OF 89ᵀᴴ AVE. & MERRICK BLVD.',w/2,119,48,w-173,black,'center',600)
          })
          box('steel',d,2.336,2.223,.382,.039,0x555453,.045)
          face(library,d,2.336,2.208,.368,.079)
        }
        const east=(d-deck.d)*north>0,street=east?row.east!:row.west!
        const right=(east?1:-1)*north*w.s>0,width=street.length>8?2.286:1.372
        const key=mosaic(b,id+'-'+street+'-'+right,Math.round(width*513),89,(p,t,h)=>{
          p.fillStyle=black;p.fillRect(0,0,t,h)
          label(p,right?street+'  →':'←  '+street,t/2,47,72,t-39,cream,'center')
        },16,'queens-')
        face(key,d,1.264,width,.176,.042)
      }
      return
    }
    face(caption,d,base-.197,id==='F02'?.4572:.9144,six,.034)
    if(bay%3===1){
      box('column',d,1.057,2.174,1.235,.043,0x383939)
      box('steel',d,1.057,2.127,1.206,.02,0x9b9f96,.044)
      face('ad'+(i&3),d,1.057,2.108,1.185,.061)
    }else w.name(d,1.396,row.name?2.265:2.973)
  })
}

// Recessed track-wall niches. Keep the lip behind the clearance line.
function refuge({box}:Wall,d:number){
  box('base',d,.616,.825,1.229,.022,0x746952,.021)
  box('tile',d,.601,.773,1.162,.028,0xc4bca8,.035)
  box('column',d,1.196,.792,.039,.045,0x685f51,.044)
  box('steel',d,1.441,.143,.138,.026,0x5e5850,.042)
}

// A single 15-foot platform bay covers three shallow 5-foot jack
// arches. The fixed datum keeps their crowns aligned across stair cuts.
export function jackArches(b:Batch,y:number,start:number,a:number,z:number,l:number,r:number){
  const dip=(d:number)=>Math.cos(Math.PI*(d-start)/1.524)**2
  b.grade(d=>-.013-.161*dip(d),()=>{
    b.sweep('base',a,z,[[l,y],[r,y]],0xe5e1d3,2.4,.157,undefined,d=>1.1-.284*dip(d))
  })
  for(let i=Math.ceil((a-start)/1.524);start+i*1.524<z;i++){
    if(i%3===0)continue
    const at=start+i*1.524
    b.box('base',at,(l+r)/2,y-.113,r-l,.202,.086,0xbebbaa)
    b.box('base',at,(l+r)/2,y-.201,r-l,.029,.149,0xd9d2c5)
  }
}
