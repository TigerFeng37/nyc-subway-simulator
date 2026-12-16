// The seven Dual Contracts stations have different friezes. The two
// island stations carry only emblems on their track walls.
import type {Batch} from './geometry.ts'
import type {Wall} from './atlas-wall.ts'
import {diamond,frame,mosaic,porcelain,serif} from './bmt-ceramic.ts'
import type {Ctx} from './nyc-sign-graphics.ts'

const cream='#ede3c6',gold='#d2ab64',blue='#212945',rust='#9c462e'
type Run={monogram:string;name?:string;field:string;trim:string;line:string}
const line:Record<string,Run>={
  '619':{monogram:'3',field:'#384d65',trim:'#c3a16f',line:'#b49a66'},
  '618':{monogram:'B',name:'BROOK · AVE.',field:'#202947',trim:'#cda352',line:'#638058'},
  '617':{monogram:'C',name:'CYPRESS · AVE.',field:'#252541',trim:'#547563',line:'#c6b790'},
  '616':{monogram:'143',name:'E.143',field:'#232f47',trim:'#b0603b',line:'#a9553c'},
  '615':{monogram:'149',name:'E.149',field:'#712627',trim:'#546c59',line:'#b15a41'},
  '614':{monogram:'L',name:'LONGWOOD · AVE.',field:'#1d2845',trim:'#607b6b',line:'#618073'},
  '613':{monogram:'H.P.',field:'#574841',trim:'#7c6551',line:'#bca888'}
}

function frieze(b:Batch,id:string,q:Run){
  return mosaic(b,'frieze-'+id,1024,104,(p,w,h)=>{
    const {line,trim,field}=q
    for(const [i,c] of [trim,id==='618'?rust:field,cream,field,line].entries()){
      const y=[0,4,13,17,20][i]
      p.fillStyle=c;p.fillRect(0,y,w,h-2*y)
    }
    const square=id==='613'||id==='617'
    for(let j=0;j<16;j++){
      const x=j*64+32
      if(square){
        p.fillStyle=field;p.fillRect(x-32,20,3,64)
        for(const k of [-1,1]){
          p.fillStyle=id==='613'?trim:rust;p.fillRect(x-32,52+k*37-7,64,14)
          for(let i=0;i<4;i++)diamond(p,x-24+i*16,52+k*37,7,6,k>0?blue:cream)
        }
      }else if(id==='616'){
        p.fillStyle='#df915d';p.fillRect(x-32,20,2,64)
        if(j%4!==0)continue
        p.fillStyle=blue;p.fillRect(x-18,15,36,74)
        for(const k of [-1,1])diamond(p,x,52+k*18,9,9,gold)
      }else if(id==='619'){
        if(j%8!==0)continue
        diamond(p,x,52,31,31,blue)
        for(const k of [-1,1])diamond(p,x+12*k,52,8,8,'#749198')
        for(const k of [-1,1])diamond(p,x,52+12*k,8,8,'#749198')
      }else{
        const tone=id==='618'?'#3b495c':id==='614'?'#344c49':'#762e29'
        diamond(p,x,52,32,32,tone)
        if(id!=='618')diamond(p,x,52,27,27,id==='614'?'#719181':'#c0925d')
        if(j%8===0){
          for(const [a,c] of [[46,tone],[41,gold],[32,field],[18,line]] as const)diamond(p,x,52,a,a,c)
        }
      }
    }
  },6,'pelham-')
}

function monogram(b:Batch,id:string,q:Run,text=q.monogram){
  const w=text.length===1?172:text.length===3?282:392
  return mosaic(b,'initial-'+id+'-'+text,w,155,(p,w,h)=>{
    const {trim,field}=q
    frame(p,w,h,[[0,trim],[6,field],[11,cream],[15,field]])
    if(id==='614'){
      for(const s of [-1,1])diamond(p,w/2+s*59,h/2,12,16,gold)
    }else if(id==='617'||id==='619'){
      for(const x of [12,w-12])for(const y of [12,h-12])diamond(p,x,y,11,11,gold)
    }
    serif(p,text,w/2,h*.523,text.length>3?79:id==='613'?88:104,w-39,cream)
  },5,'pelham-')
}

function numbered(p:Ctx,s:string,w:number,h:number){
  const y=h*.527
  serif(p,s,w*.227,y,114,w*.346)
  serif(p,s==='E.143'?'RD':'TH',w*.442,y-27,56,w*.083)
  serif(p,'STREET',w*.718,y,114,w*.419)
}
function tablet(b:Batch,id:string,q:Run){
  return mosaic(b,'name-'+id,948,196,(p,w,h)=>{
    const {trim,field,name}=q
    frame(p,w,h,[[0,trim],[16,field],[20,cream],[24,field]])
    if(id==='615'||id==='616')numbered(p,name!,w,h)
    else serif(p,name!,w*.5,h*.536,117,w-71)
    if(id==='616')for(const s of [-1,1]){
      const x=w/2+s*272
      diamond(p,x,14,12,12,gold);diamond(p,x,14,7,7,field)
    }
  },6,'pelham-')
}

export function pelhamWall(w:Wall){
  const {ctx:{id,b,y,f,deck,north},a,z,s,x,illumination}=w
  const q=line[id]
  if(!q)return false
  if(w.track){
    b.sweep('liner',a,z,[[x,-.424],[x,f+.057]],0x464341,1.729)
    for(const h of [.434,.608,.771])b.pipe('rubber',a,z,x+s*.088,h,.073,0x312e29)
  }
  b.sweep(porcelain(b,true),a,z,[[x,f,.72],[x,f+.962,1.049],[x,f+2.457],[x,y,.755]],
    0xfff6de,1.829,1.41,undefined,illumination)
  w.line(0,.144,0x403a32,.024)
  const cap=id==='615'?2.438:id==='613'?2.803:2.721
  w.line(cap+.193,cap+.241,0xc4aa80,.052)
  w.line(cap+.241,y-f,0x524c46,.013,'cement')
  const key=frieze(b,id,q),letter=monogram(b,id,q)
  const deep=id==='619'?0x31435e:id==='613'?0x664b3f:0x364334
  const pitch=4.572
  w.bays(pitch,(d,i,free,span)=>{
    const current=(i+.5)*pitch
    if(Math.abs(current)>57&&id!=='619'&&id!=='613'){
      w.box('base',d,cap,span,.259,.042,deep)
      if(free&&!(i%3))w.name(d,1.921,2.26)
      return
    }
    w.face(key,d,cap,span,.418,.037)
    if(!free)return
    const index=((i%4)+4)%4
    if(q.name&&index===2){
      const high=id==='615'||id==='616'
      w.face(tablet(b,id,q),d,high?id==='615'?cap-.165:2.069:1.985,3.471,.713,.056)
    }else{
      const badge=q.monogram.length===1?.523:.87
      if(index!==3||w.track){
        if(id==='619'){
          w.box('base',d,cap,.744,.41,.063,0xc4a575)
          w.box('base',d,cap,.39,.683,.064,0xc4a575)
          for(const k of [-1,1])w.box('base',d+.516*k,cap,.177,.174,.056,deep)
        }
        w.face(letter,d,cap,badge,.493,.079)
      }
      if(w.track){
        if(id==='613'){
          for(const k of [-1,1])w.box('steel',d+k*span*.36,1.719,.157,3.535,.165,0x37373d)
        }
        if(index===1)w.name(d,1.603)
      }else if(index===0){
        for(const k of [-1,1]){
          const u=d+.738*k
          w.box('steel',u,1.405,1.374,1.483,.076,0x4c4a47)
          w.face('ad'+((i+22+s*k)%4),u,1.405,1.349,1.44,.085)
        }
      }else if(index===3)w.name(d,1.612,2.347)
    }
  })
  if(id==='615'){
    const d=deck.d-north*35.076
    if(d>a+1.355&&d<z-1.355){
      w.box('column',d,1.129,1.333,2.239,.111,0x2d3331)
      for(let j=-5;j<=5;j++)w.box('steel',d+j*.111,1.087,.028,2.174,.033,0x7e7d76,.118)
      const key=monogram(b,id,q,deck.uptown?'WOMEN':'MEN')
      w.face(key,d,cap,1.256,.431,.076)
    }
  }
  return true
}
