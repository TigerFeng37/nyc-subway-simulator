import type {Batch} from './geometry.ts'
import type {Wall} from './atlas-wall.ts'
import {HALF,tint} from './geometry.ts'
import {mosaic,serif,diamond,frame} from './bmt-ceramic.ts'
import {fragments} from './eastern-art.ts'

const cream='#f8e9c1',gold='#dfb561',navy='#203150',olive='#3d4634'

function border(b:Batch,plaza:boolean,letter:boolean){
  const initial=plaza?'P':'M'
  return mosaic(b,'eastern-'+initial+(letter?'-insert':'-repeat'),720,252,(p,w,h)=>{
    if(plaza){
      p.fillStyle='#8c7a5e';p.fillRect(0,0,w,179)
      p.fillStyle='#638885';p.fillRect(0,27,w,124)
      p.fillStyle='#473e3a';p.fillRect(42,42,636,96)
      p.fillStyle='#d1a265';p.fillRect(51,51,618,78)
      p.fillStyle='#e4c47d';p.fillRect(51,51,618,9)
      if(letter){
        p.fillStyle='#8c7a5e';p.fillRect(239,19,242,h-19)
        p.fillStyle='#638885';p.fillRect(253,28,214,h-43)
        p.fillStyle='#483b31';p.fillRect(269,41,182,179)
        p.fillStyle=cream;p.fillRect(277,49,166,163)
        p.fillStyle=navy;p.fillRect(285,57,150,147)
        serif(p,'P',360,139,149,128,cream)
      }
    }else{
      for(const [i,color] of [[0,olive],[14,gold],[24,'#29463b'],[34,'#608265']] as const){
        p.fillStyle=color;p.fillRect(0,i,w,157-i*2)
      }
      for(let x=0;x<w;x+=120){
        for(const y of [45,95]){
          p.fillStyle='#394668';p.fillRect(x+37,y,46,15)
        }
        diamond(p,x+60,78,22,22,gold)
        diamond(p,x+60,78,14,14,'#a04e36')
      }
      if(letter){
        p.fillStyle=olive;p.fillRect(245,0,230,h)
        p.fillStyle=gold;p.fillRect(256,14,208,222)
        p.fillStyle='#4a6958';p.fillRect(265,23,190,203)
        p.fillStyle=cream;p.fillRect(275,33,170,181)
        p.fillStyle=navy;p.fillRect(282,40,156,167)
        serif(p,'M',360,134,144,146,cream)
      }
    }
  },8,'atlas-')
}

function tablet(b:Batch){
  return mosaic(b,'eastern-museum-name',1260,324,(p,w,h)=>{
    frame(p,w,h,[[0,'#353531'],[12,olive],[25,'#5b8263'],[39,gold],[47,'#424732'],[56,navy]])
    p.letterSpacing='5px'
    for(const [i,title] of ['EASTERN PARKWAY','BROOKLYN MUSEUM'].entries()){
      serif(p,title,w/2,121+i*103,105,w-178,'#735c34')
      serif(p,title,w/2,118+i*103,105,w-178,cream)
    }
    p.letterSpacing='0px'
  },9,'atlas-')
}

export function easternWall(w:Wall){
  const {ctx:{id,b,north,deck,f,y},line,face,box,bays,a,z,x,s}=w
  const plaza=id==='237',dark=0x353331
  line(.153,.19,plaza?0x938463:0x9c9f8f,.021)
  line(2.761,2.848,plaza?0x968469:0x5c5a3a,.041)
  bays(1.524,(d,i,free,width)=>{
    const insert=free&&i%3===0
    const shade=tint(0xffffff,.972+.08*Math.sin(i*39))
    face(border(b,plaza,insert),d,2.497,width+.003,.534,.034,shade)
    const pos=d-width/2
    if(plaza){
      for(const k of [-1,1]){
        const u=d+k*(width/2-.125)
        if(width>.3)box('paint',u,1.337,.048,2.334,.022,0x698884)
      }
      if(pos-a<.03)return
      box('column',pos,1.455,.128,2.635,.125,dark)
      box('column',pos,2.849,.148,.458,.154,dark)
      b.rod('column',b.coord(pos,x+s*.141,y-.904),b.coord(pos,x+s*.566,y-.21),.029,dark,.109)
      for(const j of [-1,1])b.rivet(pos+j*.047,x+s*.136,2.526+f,0x786b58,s>0?0:Math.PI,.014)
    }else if(free&&i%3===1){
      for(const k of [-1,1])box('paint',d+k*.053,1.335,.036,2.313,.024,k===1?0xb8aa70:0x558366)
    }
  })
  if(plaza){
    bays(18.288,(d,i,free)=>{if(free&&i%2===0)w.name(d,1.595,2.754)})
    return
  }
  const chain=(offset:number)=>deck.d+north*offset
  const clear=(d:number,w:number)=>d-w/2>a+.216&&d+w/2<z-.216
  for(const offset of [-70.104,-48.768,-25.908,-3.048,18.288,41.148,64.008]){
    const d=chain(offset)
    if(!clear(d,3.096))continue
    box('column',d,1.881,3.111,.821,.052,0x484034)
    face(tablet(b),d,1.881,3.066,.788,.061)
  }
  // Seven triptychs per platform, plus twelve in the mezzanine.
  for(const [i,offset] of [-75.19,-55.01,-17.85,5.19,27.854,48.585,69.821].entries()){
    const d=chain(offset)
    if(clear(d,2.71))fragments(b,d,x,s,i+(deck.uptown?1:4),f)
  }
  for(const offset of [-45.31,-10.912,12.825,35.45,57.81]){
    const d=chain(offset)
    if(clear(d,2.911))w.name(d,1.619,2.812)
  }
  // The former western public landing is a closed service door.
  const d=chain(76.24)
  if(clear(d,1.48)){
    box('column',d,1.109,1.396,2.218,.103,0x434942)
    box('steel',d,1.086,1.253,2.152,.068,0x687264,.088)
    for(let i=0;i<8;i++)box('column',d,.302+i*.047,.768,.021,.045,0x434842,.128)
    box('chrome',d+.463,.968,.148,.042,.051,0xada893,.141)
    b.face(deck.panels.name,d,x+s*.133,f+1.734,.985,.208,s*HALF)
  }
}
