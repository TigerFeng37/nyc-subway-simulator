// Signal cases face the oncoming train or the end of the platform.
// The double heads, enamel timing board and cabinets are scenery. The
// simulation still uses its own speed profile for braking and movement.
import {Color,CylinderGeometry,MeshStandardMaterial} from 'three'
import type {Division,Plaza} from '../nyc-plaza.ts'
import {canvasMap} from './materials.ts'
import {HALF,PI,type Batch} from './geometry.ts'

const lens=new CylinderGeometry(.5,.5,1,18)
const hood=new CylinderGeometry(.5,.5,1,18,1,true,-PI/1.95,PI*1.024)
const caseColor=0x27292a,stand=0x343833,zinc=0x8b9084
const clear=new Color(.043,2.96,.95),stop=new Color(3.9,.034,.013)

function speedPlate(b:Batch,d:number,x:number,sign:number){
  const key='queensboro-gt-15'
  if(!b.kit.has(key)){
    const label=canvasMap(256,384,(p,w,h)=>{
      p.fillStyle='#f3ba29';p.fillRect(0,0,w,h)
      p.strokeStyle='#292a26';p.lineWidth=6;p.strokeRect(8,8,w-16,h-16)
      p.fillStyle='#181c19';p.textAlign='center'
      p.font='bold 139px "Barlow Condensed",sans-serif'
      p.fillText('GT',128,154,199)
      p.font='bold 186px "Barlow Condensed",sans-serif'
      p.fillText('15',126,338,192)
      for(const y of [23,360]){
        p.beginPath();p.arc(128,y,5,0,PI*2);p.fill()
      }
    })
    b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(label),roughness:.43,metalness:.14}))
  }
  b.ownSign(key)
  b.pole('steel',d,x,1.314,.041,3.054,stand)
  b.box('paint',d,x,2.482,.343,.519,.038,zinc)
  b.face(key,d-.022*sign,x,2.482,.342,.516,sign>0?0:PI)
  for(const h of [2.27,2.71])b.box('steel',d,x,h,.153,.044,.124,0x675e52)
}

function mast(b:Batch,d:number,x:number,sign:number,doubled:boolean,reverse:boolean){
  const s=Math.sign(x)
  b.box('column',d,x-s*.34,-.374,.934,.292,.681,0x486358)
  b.box('column',d,x,-.048,.384,.421,.398,stand)
  b.pole('steel',d,x,1.32,.056,2.688,stand)
  b.box('column',d+sign*.116,x,1.486,.24,2.231,.172,caseColor)
  for(const h of [.319,1.568,2.453]){
    b.box('steel',d+sign*.081,x,h,.295,.057,.291,zinc)
    b.box('steel',d+sign*.139,x-s*.191,h,.143,.057,.273,stand)
  }
  for(const j of doubled?[0,1]:[0]){
    const top=2.55-1.231*j
    b.box('base',d,x,top-.248,.323,.867,.269,0x1e201f)
    b.box('steel',d+.149*sign,x,top-.248,.271,.757,.049,stand)
    for(let i=0;i<3;i++){
      const y=top-.249*i
      const on=i===(j||reverse?2:0)
      const color=on?(i?stop:clear):i===0?0x123128:i===1?0x402a15:0x461816
      b.place(hood,'rubber',d-sign*.244,x,y,.234,.244,.238,0x191b1a,0,-HALF*sign)
      b.place(lens,'steel',d-sign*.143,x,y,.212,.052,.212,0x777870,0,HALF)
      b.place(lens,on?'light':'paint',d-sign*.179,x,y,.171,.029,.171,color,0,HALF)
    }
    b.box('paint',d-sign*.048,x,top-.837,.268,.193,.096,0xd4d1c3)
  }
  // Top handhold and ladder rungs on the rear of the mast.
  for(const k of [-1,1]){
    b.pole('steel',d+sign*.338,x+k*.143,1.477,.014,3.212,0x4d4c41)
  }
  for(let n=0;n<=10;n++)b.box('steel',d+sign*.338,x,.146+n*.291,.311,.024,.029,0x59594e)
  for(let i=0;i<2;i++){
    const side=x+s*(.262+.174*i)
    b.box('column',d,side,.214,.163,.742,.368,stand)
    b.box('paint',d,side,.584,.181,.036,.389,0x8b8170)
  }
}

export function plazaWayside(b:Batch,a:number,z:number,p:Plaza,line:Division,upper:boolean){
  const at=(u:number,draw:(d:number)=>void)=>{
    const d=p.st.d+p.k*u
    if(d>=a&&d<z)draw(d)
  }
  const flush=line==='718'
  const edge=p.k*(flush?1:-1)
  const along=upper?p.k:-p.k
  if(upper){
    at(94.7,d=>mast(b,d,edge*2.061,p.k,true,false))
    if(flush)at(-96.45,d=>mast(b,d,-edge*2.044,-p.k,true,true))
    else at(173.8,d=>speedPlate(b,d,p.k*2.024,p.k))
  }else{
    at(-96.45,d=>mast(b,d,-p.k*2.054,-p.k,false,false))
  }
  for(const u of flush?[-328,405,528]:[-344,453]){
    at(u,d=>mast(b,d,along*2.088,along,u>0,false))
  }
}
