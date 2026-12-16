// 23rd Street retained its original Ely Avenue tablet. New work at the
// east end follows the same color line, with white ceramic pier wrappers.
import type {Wall} from './atlas-wall.ts'
import type {Batch} from './geometry.ts'
import {mosaic,porcelain} from './bmt-ceramic.ts'
import {accessibility,label} from './nyc-sign-graphics.ts'
import {plate} from './union-signs.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import type {BayContext} from './nyc-bay.ts'
import {across} from './nyc-sign-placement.ts'

export const elyStart=80.751,elyEnd=96.133,elyEdge=-8.152
export const workStart=27.683,workEnd=32.466
const ink=0x281e21,red=0xa7322a,light=0xfffcee,cream='#fffdf2'

function tablet(b:Batch){
  return mosaic(b,'court-ely-tablet',1596,216,(p,w,h)=>{
    p.fillStyle='#c04a32';p.fillRect(0,0,w,h)
    p.fillStyle='#491b1b';p.fillRect(0,0,w,4);p.fillRect(0,h-4,w,4)
    p.fillStyle='#211d20';p.fillRect(31,28,w-62,h-56)
    label(p,'23',61,112,163,221,cream)
    label(p,'RD',279,84,103,137,cream)
    p.fillStyle=cream;p.fillRect(277,137,135,12)
    label(p,'ST. - ELY AVE.',458,112,159,w-522,cream)
  },9.7)
}

function marker(b:Batch,exit:string){
  return plate(b,'court-ely-'+exit,613,83,(p,w,h)=>{
    p.fillStyle='#151617';p.fillRect(0,0,w,h)
    label(p,exit,w/2,43,78,372,'white','center')
    for(const side of [-1,1]){
      p.save();p.translate(w/2,h/2);p.scale(side,1)
      p.fillStyle=cream;p.fillRect(205,-4,58,8)
      p.beginPath();p.moveTo(258,-15);p.lineTo(299,0);p.lineTo(258,15);p.closePath();p.fill()
      p.restore()
    }
  })
}

export function directionMosaic(b:Batch,jamaica:boolean){
  const title=jamaica?'JAMAICA':'MANHATTAN'
  return mosaic(b,'ely-mosaic-'+title,854,225,(p,w,h)=>{
    p.fillStyle='#c86538';p.fillRect(0,0,w,h)
    label(p,title,w/2,93,165,w-94,cream,'center')
    p.save();p.translate(w/2,184);p.scale(jamaica?1:-1,1)
    p.fillStyle=cream;p.fillRect(-371,-8,539,16)
    p.beginPath();p.moveTo(148,-24);p.lineTo(374,0);p.lineTo(148,24);p.closePath();p.fill()
    p.restore()
  },19)
}

export function courtEly(w:Wall){
  const {ctx:{b,deck,f,y,north,plan},x,s,a,z}=w
  const center=(plan.rails[0]+plan.rails.at(-1)!)/2
  const east=(x-center)*north>0
  const u=(d:number)=>deck.d+north*d
  const tile=porcelain(b),name=tablet(b)
  const high=y-f
  function section(from:number,to:number){
    const l=Math.max(a,Math.min(u(from),u(to))),r=Math.min(z,Math.max(u(from),u(to)))
    if(r<=l+.003)return
    const lines=(start:number,end:number,depth:number,color:number,key=tile)=>{
      const v=x+s*depth
      b.sweep(key,l,r,[[v,f+start],[v,f+end]],color,1.8288,1.8288)
    }
    lines(0,high,.004,light)
    lines(0,.513,.012,0x8a5e45,'stone')
    lines(.513,.534,.018,0x584238,'base')
    lines(2.349,2.788,.016,ink)
    lines(2.414,2.724,.021,red)
    lines(high-.142,high-.108,.027,0xe5dccd,'paint')
    for(let i=-16;i<=16;i++){
      const d=u(i*6.096+3.048)
      if(d<l+2.372||d>r-2.372)continue
      if(i%3===0){
        w.face(name,d,1.902,4.473,.605,.037)
        if(Math.abs(i)>6)w.face(marker(b,i<0?'21ˢᵀ ST':'23ᴿᴰ ST'),d,1.332,1.179,.158,.043)
      }else if(i%3===-1||i%3===2){
        w.box('steel',d,1.429,1.756,1.528,.091,0x433c35)
        w.face('ad'+(i+19)%4,d,1.429,1.688,1.471,.109)
      }else w.name(d,1.859,2.518)
    }
    for(let i=-11;i<=11;i++){
      const d=u(i*9.144-.347)
      if(d>l+.695&&d<r-.695)w.face(marker(b,'23ᴿᴰ ST'),d,2.201,1.136,.154,.038)
    }
    for(let d=l+1.636;d<r;d+=4.572){
      b.box('paint',d,x+s*.294,y-.168,.576,.324,.239,0xddd8ca)
      b.box('steel',d,x+s*.17,y-.311,.192,.031,.271,0xacaba4)
    }
  }
  if(east){
    section(-100,workStart)
    section(workEnd,100)
  }
  else{
    section(-100,elyStart)
    section(elyEnd,100)
  }
}

export function crosstownTile(w:Wall){
  const {ctx:{b,f,y,north,deck},a,z,s,x,line,bays}=w
  const tile=porcelain(b),mesh=exteriorSkin(b,'wire')
  const name=plate(b,'crosstown-black-letter',720,90,(p,w,h)=>{
    p.fillStyle='#141519';p.fillRect(0,0,w,h)
    for(const [i,c] of [...'COURT SQ'].entries()){
      const x=i*90
      label(p,c,x+45,48,88,82,'#fffdf1','center',600)
      p.fillStyle='#747470';p.fillRect(x,0,1.8,h)
    }
  })
  line(.162,y-f,0xf6f2df,.011,tile)
  line(.154,.326,0x48453e,.014)
  line(2.031,2.489,0x151b1a,.022,tile)
  line(2.107,2.412,0x274e37,.03,tile)
  for(const h of [2.68,2.784,2.876])b.pipe('rubber',a,z,x+s*.102,f+h,.028,ink)
  bays(4.572,(d,i,free,width)=>{
    if(!free)return
    const u=(d-deck.d)*north
    if(u< -89||u>59){
      w.box(tile,d,2.275,width,.487,.041,light)
      for(const k of [-1,1]){
        const at=d+k*1.141
        w.box('rubber',at,2.239,1.665,.974,.052,0x202122)
        w.box('steel',at,2.237,1.526,.838,.066,0x393936)
        const v=x+s*.085
        b.sweep(mesh,at-.769,at+.769,[[v,f+1.819],[v,f+2.656]],0x88887d,.89)
        for(const j of [-1,1])w.box('steel',at+j*.809,2.239,.059,.963,.102,0x595446)
      }
      w.face(name,d,1.541,1.2192,.1524,.069)
    }else{
      w.face(name,d,1.814,1.2192,.1524,.053)
      if(i%6===1||i%6===-3){
        w.box('steel',d,1.113,1.878,1.027,.074,0x443e37)
        w.face('ad'+Math.abs(i)%4,d,1.113,1.827,.98,.092)
      }
    }
  })
}

export function crosstownBoarding(ctx:BayContext){
  const {deck,b,f,north,y}=ctx
  const badge=plate(b,'court-sq-boarding',990,188,(p,w,h)=>{
    p.fillStyle='#194583';p.fillRect(0,0,w,h)
    p.fillStyle='#fff';p.fillRect(0,8,w,4)
    accessibility(p,96,96,63);label(p,'Boarding Area',190,103,124,w-237)
  })
  const x=(deck.left+deck.right)/2
  for(const d of [deck.d+north*-53.119,deck.d+north*25.213]){
    across(b,{d,x,floor:f,roof:y,width:1.909,height:.362,clearance:2.283},badge,badge)
  }
  const tile=porcelain(b)
  for(const k of [-1,1]){
    const side=x+k*2.336
    b.sweep(tile,deck.a,deck.z,[[side-.411,y-.049],[side+.411,y-.049]],0xf0e9d4,3.219,2.127)
  }
}
