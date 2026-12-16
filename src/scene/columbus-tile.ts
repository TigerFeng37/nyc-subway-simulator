import type {Wall} from './atlas-wall.ts'
import type {Batch} from './geometry.ts'
import {porcelain,mosaic} from './bmt-ceramic.ts'
import {blockTile} from './atlas-tiles.ts'
import {santaMaria,pilaster,faienceName,sampleWall} from './columbus-faience.ts'

function number(b:Batch,ind:boolean){
  return mosaic(b,'circle-'+(ind?'express':'local'),416,304,(p,w,h)=>{
    const field=ind?'#263f96':'#334b3a'
    p.fillStyle=field;p.fillRect(0,0,w,h)
    p.fillStyle='#fbfaf1';p.font='bold 339px Helvetica,Arial,sans-serif'
    p.textAlign='center';p.textBaseline='middle';p.fillText('59',208,172,349)
  },ind?101:76,'atlas-')
}

function tablet(b:Batch){
  return mosaic(b,'circle-letters',1392,355,(p,w,h)=>{
    const green='#284637',dark='#505343',stone='#94907f',grey='#807f71',pearl='#e6dcc1'
    for(const [i,tone] of [grey,pearl,stone,pearl,dark,pearl,green,pearl,green].entries()){
      const t=[0,13,24,30,66,71,81,86,93][i]
      p.fillStyle=tone;p.fillRect(t,t,w-2*t,h-2*t)
    }
    p.textAlign='center';p.textBaseline='middle'
    p.fillStyle='#f3eddc';p.font='bold 169px Helvetica,Arial,sans-serif'
    p.fillText('COLUMBUS CIRCLE',w/2,h/2+12,w-215)
    for(const y of [47,308])for(let x=53;x<w-31;x+=44){
      p.beginPath();p.moveTo(x-20,y);p.lineTo(x,y+16);p.lineTo(x+20,y);p.lineTo(x,y-16)
      p.closePath();p.fillStyle=dark;p.fill()
      p.beginPath();p.arc(x,y,6,0,Math.PI*2);p.fillStyle=pearl;p.fill()
    }
    for(const x of [47,w-47])for(let y=86;y<h-72;y+=42){
      p.fillStyle=dark;p.fillRect(x-5,y-21,10,42)
      p.beginPath();p.arc(x,y,14,0,Math.PI*2);p.fill()
    }
  },8,'atlas-')
}

export function circleTile(w:Wall){
  const {ctx:{id,b,y,f},bays,box,line,face}=w
  const ind=id==='A24',tile=porcelain(b),mark=number(b,ind)
  if(ind){
    line(2.05,2.595,0x16191c,.021,tile)
    line(2.095,2.552,0x273f91,.028,tile)
    bays(4.572,(d,i,free)=>{
      if(!free)return
      if(i%3===0)face(mark,d,2.3235,.626,.457,.053)
      face(blockTile(b,w.stop,'59',true),d,1.622,.305,.1524,.055)
    })
    return
  }
  if(w.track)return
  const arch=porcelain(b,true),stone=0xa6a096,glaze=0x354f3d
  line(.01,.801,0xbd884b,.03,arch,1.83)
  line(.807,.973,stone,.052,'stone')
  line(.973,2.634,0xfbf9ec,.025,arch,1.83)
  line(2.634,y-f-.023,0xefe8d2,.028,arch,1.83)
  line(2.633,2.987,glaze,.041,tile)
  line(2.61,2.641,0x242c20,.055)
  line(2.967,3.012,0x2b4433,.057)
  const {north,deck}=w.ctx
  const name=tablet(b),faience=faienceName(b),ship=santaMaria(b),vine=pilaster(b)
  for(const [a,z,x,c] of [[3.016,3.059,.086,0xbbad8f],[3.059,3.119,.119,0xe3dcba],
    [3.119,3.143,.133,0xf8edcc],[3.143,3.159,.147,0xbaab8c]])
    line(a,z,c,x,'stone')
  bays(4.572,(d,i,free)=>{
    if(!free)return
    const p=d+north*1.915,old=Math.abs(i+.5)<10
    if(old){
      box('stone',p,1.252,.387,2.504,.067,0xb79860,.061)
      box(arch,p,.422,.32,.818,.033,0xa9774b,.097)
      face(vine,p,1.707,.348,1.49,.113)
      for(const h of [.089,.871,2.479])box('stone',p,h,.428,.091,.111,stone,.069)
      for(const [width,height,depth,c] of [[.716,.595,.115,0x2b3c27],[.681,.551,.13,0x63815e]])
        box('stone',p,2.785,width,height,.062,c,depth)
      face(ship,p,2.785,.655,.516,.167)
      box('stone',p,3.172,.782,.07,.194,0xd1c7a9)
    }else face(mark,p,2.803,.491,.361,.08)
    if(deck.uptown&&i===8){
      box('steel',d,1.963,3.32,1.858,.114,0x655b4c,.067)
      face(sampleWall(b),d,1.963,3.214,1.734,.135)
      for(const k of [-1,1])for(const s of [-1,1])
        box('steel',d+1.633*k,1.963+.886*s,.031,.031,.046,0xc9c4ab,.132)
    }else if(i%2!==0){
      const molded=old&&(i+21)%4===0
      box('stone',d,2.052,3.116,.907,.057,molded?0x5f7354:stone,.071)
      for(const k of [-1,1])box('stone',d,2.052+.406*k,3.147,.044,.139,molded?0x909d68:0xb5ab94)
      face(molded?faience:name,d,2.052,2.938,.748,.109)
    }
  })
}
