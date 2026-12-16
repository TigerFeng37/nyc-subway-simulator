import type {Wall} from './atlas-wall.ts'
import {porcelain,serif} from './bmt-ceramic.ts'
import {plate} from './union-signs.ts'
import {HALF} from './geometry.ts'
import {crest,extensionName,pilaster,plaque,tablet} from './broadway-local-ceramic.ts'
import {gallery} from './broadway-local-gallery.ts'
import type {LocalStop} from './broadway-local-sites.ts'

// Keep the iron posts and decorative finishes on the same old bays.
// At 86 St the extension is all at the north end. At 79 St there are
// replacement walls both north and south of the station agent's booth.
const pitch=4.572
export const tileBreaks:Record<string,number[]>={
  '113':[-10*pitch,10*pitch],'114':[-3*pitch,3*pitch],'115':[-7*pitch,7*pitch],
  '117':[-7*pitch],'118':[-7*pitch],'121':[-pitch],'122':[-10*pitch,7*pitch]
}
export const ironCore=(id:string,d:number)=>id==='121'?d<tileBreaks[id][0]:
  id==='122'?d>=tileBreaks[id][0]&&d<tileBreaks[id][1]:undefined

function extension(w:Wall,id:LocalStop){
  const {ctx:{b,y,f},line,face,bays}=w
  const tile=porcelain(b),pink=id==='121'?0xd1a48e:0xceb0a6
  line(-.26,.171,0x4a4843,.036,'stone')
  line(.171,y-f,0xe4d8bd,.028,tile,3.6576)
  for(const u of [.185,.789,1.398,2.007,2.617,3.227])line(u,u+.013,0x695949,.039)
  line(2.582,2.943,pink,.046,tile,3.6576)
  for(const h of [2.564,2.943])line(h,h+.019,0x74635c,.058)
  // The long vertical joints in the newer glazed block are much
  // darker than the horizontal joints in the original running bond.
  const {deck,north}=w.ctx
  for(let d=deck.d+Math.ceil((w.a-deck.d)/.211)*.211;d<w.z;d+=.211)
    w.box('base',d,1.379,.009,2.403,.006,0x746e61,.041)
  bays(pitch,(d,i,free)=>{
    if(!free)return
    if(i%2===0)face(extensionName(b,id),d,2.77,2.029,.338,.069)
    if(id!=='122')return
    if(i%3===0)w.name(d,1.731,2.359)
    else{
      w.box('base',d,1.632,1.145,1.487,.087,0x252726)
      face('ad'+Math.abs(i%4),d,1.632,1.068,1.419,.099)
    }
  })
  if(id==='121'){
    gallery(w)
    const d=deck.d+north*22.749
    if(d>w.a+.6&&d<w.z-.6&&!deck.uptown)w.name(d,2.413,2.183)
  }
}

function vent(w:Wall,d:number){
  w.box('steel',d,.361,.729,.296,.047,0x805f40,.072)
  w.box('base',d,.361,.661,.239,.026,0x272018,.108)
  for(let i=-2;i<=2;i++)w.box('steel',d,.361+i*.044,.657,.017,.023,0x79634b,.131)
}

function serviceDoor(w:Wall,d:number){
  const {ctx:{b,deck}}=w
  const text=deck.uptown?'MEN':'WOMEN'
  const key=plate(b,'broadway-86-closed-'+text,512,126,(p,width,h)=>{
    p.fillStyle='#b2a182';p.fillRect(0,0,width,h)
    p.lineWidth=6;p.strokeStyle='#675845';p.strokeRect(4,4,width-8,h-8)
    for(const x of [43,469]){
      p.beginPath();p.arc(x,63,26,0,Math.PI*2);p.stroke()
      for(let j=0;j<6;j++){
        const a=Math.PI*j/3
        p.beginPath();p.arc(x+16*Math.cos(a),63+16*Math.sin(a),7,0,Math.PI*2);p.stroke()
      }
    }
    serif(p,text,260,70,93,332,'#594432');serif(p,text,257,66,93,332,'#e7d6b4')
  })
  w.box('steel',d,1.107,1.125,2.214,.103,0x192027)
  w.box('column',d,1.084,1.018,2.142,.121,0x303741)
  w.box('stone',d,2.354,1.368,.363,.15,0x9e9073)
  w.face(key,d,2.354,1.317,.332,.159)
  w.box('steel',d+.384,1.036,.118,.206,.191,0xa9aa9e)
}

function rosette(w:Wall,d:number){
  const {ctx:{b,y},x,s}=w
  for(const shift of [1.12,3.257]){
    const u=x+shift*s
    b.box('stone',d,u,y-.033,.763,.058,.763,0xcabb9c)
    b.box('stone',d,u,y-.068,.607,.048,.607,0xb9a889,Math.PI/4)
    b.box('stone',d,u,y-.091,.537,.029,.537,0xe1d5bc)
    b.pole('stone',d,u,y-.117,.228,.046,0xb1a181)
    b.pole('base',d,u,y-.139,.028,.011,0x52473b)
    for(let j=0;j<8;j++){
      const th=j*Math.PI/4
      b.pole('stone',d+.282*Math.cos(th),u+.282*Math.sin(th),y-.106,.048,.035,0xd7c9ab)
    }
  }
}

export function localWall(w:Wall){
  const {ctx:{id,b,y,f,north,deck},line,box,face,bays,x,s,a,z}=w
  if(id!=='119'&&id!=='121'&&id!=='122')return false
  line(-f-.45,y-f+.19,0x5a5144,0,'liner')
  if(ironCore(id,((a+z)*.5-deck.d)*north)===false){
    extension(w,id)
    return true
  }
  const west=id==='119',blue=id==='121',tile=porcelain(b,true)
  const cornice=west?0xbb8749:blue?0x678581:0xb29d78
  line(-.336,.647,west?0xc79257:0xa37c46,.031,tile,1.829)
  line(.647,y-f+.028,0xf6f3e9,.024,tile,1.8288)
  line(.599,.654,0x987345,.041,tile)
  line(2.992,3.146,west?0x88916d:0xb59861,.039,tile)
  for(const [h,t,v] of [[3.132,.045,.072],[3.175,.234,.102],[3.409,.062,.158],[3.468,.094,.209]])
    line(h,h+t,cornice,v,'stone')
  for(let d=a;d<z;d+=pitch)b.pipe('column',d,Math.min(d+pitch,z),x+s*.212,y-.094,.036,0x544f44)
  if(west){
    for(const h of [.793,2.863])line(h,h+.086,0xae7661,.038,tile)
    line(2.958,3.001,0x8d5a52,.044,tile)
  }
  const upright=pilaster(b,id),name=tablet(b,id),band=crest(b,id)
  bays(pitch,(d,i,free,width)=>{
    if(width>.45)face(band,d,3.291,width-.007,.223,.139)
    if(!free)return
    const rebuilt=west&&i>=4,relief=!west&&(i+30)%3===1
    const strip=west?.93:1.056
    face(upright,d,1.796,strip,2.676,.066)
    if(west){
      for(const k of [-1,1]){
        box(tile,d+k*.602,2.764,.315,.154,.047,0xaf765f,.036)
        box(tile,d+k*.793,1.835,.097,1.937,.049,0xaf765f,.037)
        box(tile,d+k*.623,.947,.332,.189,.047,0xaf765f,.036)
      }
      if(rebuilt){
        const key=plate(b,'broadway-103-new',404,211,(p,w,h)=>{
          p.fillStyle='#485233';p.fillRect(0,0,w,h);serif(p,'103',202,111,181,347,'#f6f2db')
        })
        face(key,d,2.751,.713,.397,.089)
      }else{
        box('stone',d,2.756,.998,.861,.143,cornice)
        face(plaque(b,id),d,2.756,.951,.838,.153)
      }
    }else{
      box('stone',d,3.007,.757,.343,.16,cornice)
      face(plaque(b,id,true),d,3.008,.737,.331,.173)
      if(blue)rosette(w,d)
    }
    // The full tablet is centred between uprights. Clip the entire
    // piece when a stair, gate opening or shorter return cuts the bay.
    const c=d+pitch*.5*north
    if(c-1.467<a||c+1.467>z)return
    if(blue&&i===-15){serviceDoor(w,c);return}
    if(!west&&i%3===0)vent(w,c)
    if(relief){
      box(tile,c,2.815,1.424,.531,.077,0xc9a468)
      box('stone',c,2.869,1.284,.547,.163,cornice)
      face(plaque(b,id),c,2.866,1.268,.541,.171)
    }
    if((i+1)%3===0||i===0){
      const length=west?2.378:2.286
      face(name,c,west?2.357:2.493,length,length*.444,.093)
    }else if(i%5===0||rebuilt&&i%3===0)w.name(c,1.923,2.183)
    if(west&&i%6===-2){
      const key=plate(b,'broadway-103-way-'+s*north,612,86,(p,v,h)=>{
        p.fillStyle='#161819';p.fillRect(0,0,v,h)
        serif(p,s*north>0?'←  103ʳᵈ ST':'103ʳᵈ ST  →',v/2,45,75,v-46,'#f8f2dd')
      })
      b.face(key,c,x+s*.094,f+1.631,1.427,.204,s*HALF)
    }
  })
  return true
}
