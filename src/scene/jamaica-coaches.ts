// Stationary M7s for the Jamaica pedestrian connection. 85 ft pitch,
// 10 ft 5.3 in width. Geometry is local to one coach, deck height zero.
// The destination plates are illustrative, independent of subway service.
import {CylinderGeometry} from 'three'
import {type Batch,type ProfilePoint,HALF,PI} from './geometry.ts'
import {plate,label} from './union-signs.ts'

const inox=0xb1b5b6,gray=0x777b7e,black=0x1b1d21,gold=0xfcbf20
const wheel=new CylinderGeometry(.423,.423,1.862,14).rotateZ(HALF)
const sides=[-1,1],length=25.908
const outline:ProfilePoint[]=[[-1.453,-.206],[-1.591,-.064],[-1.591,2.391],[-1.558,2.617],
  [-1.422,2.81],[-1.246,2.922],[-.716,3.056],[0,3.094],[.716,3.056],
  [1.246,2.922],[1.422,2.81],[1.558,2.617],[1.591,2.391],[1.591,-.064],[1.453,-.206]]

function cab(b:Batch,edge:number,x:number,dir:number,light:boolean){
  const face=edge+dir*.194
  const sign=plate(b,'jamaica-m7-nose',612,166,(p,w,h)=>{
    p.fillStyle='#f9b924';p.fillRect(0,0,w,h)
    p.fillStyle='#143554';p.beginPath();p.arc(80,83,67,0,PI*2);p.fill()
    label(p,'MTA',80,85,61,129,'white','center')
    label(p,'Long Island',165,53,66,424,'#133b67')
    label(p,'Rail Road',165,119,66,424,'#133b67')
  })
  b.box('rubber',edge+dir*.055,x,1.339,3.117,2.902,.148,black)
  b.box('paint',edge+dir*.128,x,.485,3.062,1.235,.157,gold)
  b.box('rubber',face+dir*.063,x,-.057,3.128,.161,.182,black)
  b.box('steel',face+dir*.091,x,-.333,.394,.367,.611,0x4f4945)
  b.box('base',face,x,1.147,.944,2.402,.068,black)
  b.box('paint',face+dir*.045,x,1.162,.832,2.259,.072,0xbbada0)
  b.box('rubber',face+dir*.084,x,1.711,.682,.874,.03,0x18212b)
  b.box('glass',face+dir*.11,x,1.721,.598,.771,.044,0x7795a4)
  for(const k of sides){
    const u=x+k*.974
    b.box('paint',face,u,1.748,.957,1.096,.044,0x203648)
    b.box('glass',face+dir*.041,u,1.78,.913,1.03,.049,0x92afbf)
    b.rod('rubber',b.coord(face+dir*.087,u-k*.33,1.217),b.coord(face+dir*.087,u+k*.136,1.853),.019,black)
    b.box('rubber',face+dir*.038,x+k*1.306,.414,.35,.341,.065,black)
    for(const j of sides)b.box((j<0)===light?'lamp':'paint',face+dir*.077,x+k*(1.306+j*.082),.441,
      .117,.168,.028,j<0?light?0xfff1c3:0x726959:light?0x842b25:0xff1e0d)
    for(const j of sides)b.box('steel',face+dir*.092,u+j*.427,1.668,.021,1.441,.053,gray)
  }
  for(const k of sides){
    b.box('rubber',face,x+k*.173,2.627,.308,.282,.046,0x303132)
    b.box(light?'lamp':'paint',face+dir*.039,x+k*.173,2.627,.214,.194,.036,light?0xfff2ce:0x565350)
  }
  b.face(sign,face+dir*.058,x+.891*dir,.831,.945,.255,dir>0?PI:0)
}

function shell(b:Batch,d:number,x:number,headsign:string){
  const half=12.535
  b.sweep('steel',d-half,d+half,outline,0xd2d4d6,2.78,7.83,()=>x)
  b.box('base',d,x,-.334,2.783,.416,24.553,black)
  b.box('column',d,x,-.656,2.29,.496,12.817,0x43474b)
  for(const k of sides){
    const truck=d+k*9.168
    for(const j of sides)b.place(wheel,'steel',truck+j*1.036,x,-.694,1,1,1,0x383634)
    b.box('column',truck,x,-.499,2.531,.341,3.218,0x292b2e)
    b.box('steel',d+k*8.216,x,3.148,1.863,.252,3.17,gray)
    b.box('base',d+k*8.216,x,3.281,1.564,.021,2.678,0x444743)
    const side=x+k*1.594
    for(const y of [.097,.181,.278,.363,.453,.542,.63,.718,.807,2.246,2.333,2.418]){
      b.box('steel',d,side+k*.007,y,.021,.021,24.983,y<1?gray:inox)
    }
    for(let i=-5;i<=5;i++){
      const v=d+i*1.365
      b.box('rubber',v,side+k*.026,1.548,.048,1.046,1.206,black)
      b.box('paint',v,side+k*.052,1.548,.034,.936,1.119,0x253442)
      b.box('glass',v,side+k*.067,1.548,.025,.908,1.103,0x718998)
      b.box('column',v,side+k*.082,1.967,.021,.046,1.015,0x647681)
    }
    for(const j of sides){
      const u=d+j*8.784
      b.box('column',u,side+k*.027,1.135,.055,2.289,1.415,black)
      b.box('steel',u,side+k*.059,1.135,.039,2.222,1.313,inox)
      b.box('rubber',u,side+k*.083,1.539,.013,1.014,.775,black)
      b.box('glass',u,side+k*.094,1.551,.021,.894,.668,0x6d8998)
      b.box('paint',u,side+k*.079,.07,.037,.099,1.349,gold)
      for(const o of sides)b.box('rubber',d+j*10.903+o*.596,side+k*.023,1.548,.042,1.005,1.008,0x202c37)
      for(const o of sides)b.box('steel',u+o*.686,side+k*.069,1.178,.054,2.236,.061,0x8f9399)
    }
    const board=plate(b,'jamaica-m7-service-'+headsign,562,75,(p,w,h)=>{
      p.fillStyle='#121a18';p.fillRect(0,0,w,h)
      label(p,headsign,w/2,h/2,59,w-21,'#f5b35b','center')
      p.fillStyle='#0d13233b'
      for(let j=0;j<h;j+=4)p.fillRect(0,j,w,1)
    })
    b.face(board,d+k*5.443,side+k*.102,2.255,1.754,.236,k*HALF)
  }
}

export function m7(b:Batch,x:number,head:number,count:number,dest:string){
  for(let i=0;i<count;i++){
    const d=head-length*(i+.5)
    shell(b,d,x,dest)
    for(const dir of sides){
      if((dir===1&&i===0)||(dir===-1&&i===count-1)){
        cab(b,d+dir*12.532,x,dir,dir===(dest==='BABYLON'?1:-1))
      }else{
        b.box('rubber',d+dir*12.633,x,1.266,3.126,2.837,.218,0x444342)
        b.box('steel',d+dir*12.793,x,1.087,1.17,2.36,.365,gray)
      }
    }
  }
}
