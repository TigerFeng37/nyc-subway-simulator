import type {Batch} from './geometry.ts'
import {plate} from './union-signs.ts'
import {diamond,mosaic,serif} from './bmt-ceramic.ts'

type Ink=CanvasRenderingContext2D
const bone='#fff7d9',ochre='#cc9d42',gold='#f7da8e',navy='#212947',shade='#46321d'

function oval(p:Ink,c:string,x:number,y:number,w:number,h:number,angle=0){
  p.fillStyle=c;p.beginPath();p.ellipse(x,y,w,h,angle,0,2*Math.PI);p.fill()
}

export function collegeTablet(b:Batch,college:boolean){
  const field=college?'#141c38':'#334433',frame=college?'#4671a7':'#c2aa72'
  const border=college?'#4c504c':'#756d54',leaf=college?'#bda975':'#cfbda0'
  return mosaic(b,college?'116-columbia':'110-cathedral',936,392,(p,w,h)=>{
    p.fillStyle=frame;p.fillRect(0,0,w,h)
    p.fillStyle=border;p.fillRect(32,26,872,338)
    p.fillStyle=leaf;p.fillRect(58,54,820,252)
    p.fillStyle=field;p.fillRect(63,58,810,244)
    p.textAlign='center';p.textBaseline='middle';p.font='500 126px "Helvetica Neue",Arial'
    p.fillStyle=bone
    p.fillText(college?'COLUMBIA':'CATHEDRAL',468,124,college?651:731)
    p.fillText(college?'UNIVERSITY':'PARKWAY.',468,244,college?764:601)
    for(let i=0;i<14;i++){
      const x=85+i*59
      oval(p,leaf,x,41,15,6,-.45);oval(p,leaf,x+22,41,12,5,.45)
      diamond(p,x+38,36,7,7,field)
    }
    for(const x of [45,891])for(let j=0;j<9;j++){
      diamond(p,x,40+j*30,9,17,leaf)
      oval(p,border,x,45+j*30,3,7)
    }
    for(let i=0;i<77;i++){
      p.fillStyle=i%2===0?field:bone
      p.fillRect(39+11*i,308,11,9)
      p.fillStyle=i%2!==0?field:bone;p.fillRect(39+11*i,317,11,9)
    }
    for(let i=0;i<10;i++){
      const x=41+93*i
      p.fillStyle=leaf;p.fillRect(x-8,332,22,23)
      p.fillStyle=field;p.fillRect(x-4,336,14,15)
      if(i===9)break
      diamond(p,x+49,345,31,15,leaf)
      diamond(p,x+49,345,18,8,border)
    }
  },7,'broadway-')
}

function meander(p:Ink,x:number,y:number,count:number,blue:boolean){
  for(let j=0;j<count;j++){
    const v=x+j*86
    p.fillStyle=blue?'#799296':'#4d6557';p.fillRect(v,y,86,86)
    for(const k of [-1,1]){
      const a=v+k*1.6,h=y+k*1.8
      p.strokeStyle=k<0?blue?'#b3bcad':'#7a8f77':blue?'#42545d':'#2e4239'
      p.lineWidth=4
      p.beginPath();p.moveTo(a,h+19);p.lineTo(a+69,h+19)
      p.lineTo(a+69,h+65);p.lineTo(a+21,h+65);p.lineTo(a+21,h+43);p.lineTo(a+48,h+43)
      p.stroke()
    }
    oval(p,blue?'#475f77':'#293a32',v+17,y+14,8,8)
    oval(p,blue?'#939eaa':'#94a38a',v+18,y+13,4,4)
  }
}

function torches(p:Ink,x:number,y:number){
  p.fillStyle='#1d2732';p.fillRect(x-18,y,36,146)
  for(let i=0;i<3;i++){
    oval(p,ochre,x+8*i-8,y+27,6,19,i*.41-.41)
    oval(p,gold,x+8*i-6,y+31,3,11,i*.41-.41)
  }
  for(let i=0;i<7;i++){
    diamond(p,x,y+50+14*i,17-1.3*i,14,i%2?'#526578':'#819091')
  }
}

function seal(p:Ink){
  // The old bas-relief has a seated figure, an open volume and a
  // pair of children against a blue ground inside the laurel.
  oval(p,'#48597c',0,0,139,139)
  p.strokeStyle=gold;p.lineWidth=9
  p.beginPath();p.moveTo(-9,-69);p.lineTo(-69,-34);p.lineTo(-90,-44);p.stroke()
  p.beginPath();p.moveTo(16,-67);p.lineTo(47,-83);p.lineTo(65,-101);p.stroke()
  p.fillStyle=bone;p.fillRect(-104,-47,33,18)
  p.fillStyle=ochre;p.fillRect(-89,-47,3,18)
  oval(p,ochre,0,38,74,58)
  oval(p,gold,-4,37,71,54)
  oval(p,bone,0,-33,28,49)
  oval(p,gold,0,-89,17,21)
  for(let i=-4;i<=4;i++){
    p.strokeStyle='#ab773d';p.lineWidth=2
    p.beginPath();p.moveTo(4*i,-4);p.quadraticCurveTo(i*18,31,10*i,77);p.stroke()
  }
  for(const k of [-1,1]){
    oval(p,bone,k*84,12,10,12);oval(p,bone,k*84,41,11,22)
    for(const j of [-1,1]){
      p.strokeStyle=gold;p.lineWidth=6;p.beginPath()
      p.moveTo(k*84,49);p.lineTo(k*84+j*12,81)
      p.moveTo(k*84,31);p.lineTo(k*84+j*22,17);p.stroke()
    }
  }
}

export function crest(b:Batch,college:boolean,allegory=false){
  return plate(b,'broadway-'+(allegory?'seal':college?'116':'110')+'-laurel',602,514,(p,w,h)=>{
    p.fillStyle=college?'#657f87':'#334c3f';p.fillRect(0,0,w,h)
    meander(p,0,h-86,7,college)
    for(const k of [-1,1]){
      p.save();p.translate(k>0?w:0,k>0?0:430);p.rotate(k*Math.PI/2)
      meander(p,0,0,5,college)
      p.restore()
      if(college)torches(p,301+k*231,38)
    }
    p.translate(301,204)
    p.fillStyle='#253139';p.fillRect(-206,-198,412,410)
    p.fillStyle=navy;p.fillRect(-201,-194,402,401)
    for(let i=0;i<22;i++){
      const a=i*Math.PI/11
      const x=Math.sin(a)*177,y=Math.cos(a)*174
      oval(p,shade,x+4,y+4,16,33,-a-.64)
      oval(p,ochre,x,y,16,34,-a-.64)
      oval(p,gold,x-3,y-3,8,28,-a-.64)
      oval(p,bone,x-5,y-9,3,15,-a-.64)
      if(i%4===0)oval(p,bone,x,y-2,14,28,-a-.98)
    }
    for(const k of [-1,1]){
      for(const i of [0,1,2]){
        oval(p,i%2?shade:gold,k*32,-174,25-i*7,25-i*7)
        oval(p,i%2?shade:gold,k*173,8,22-i*6,22-i*6)
      }
      if(!college)for(let i=0;i<3;i++){
        oval(p,ochre,k*(156-18*i),46+32*i,15,39,k*.46)
        oval(p,bone,k*(153-18*i),43+32*i,5,33,k*.46)
      }
    }
    if(allegory)seal(p)
    else{
      const number=college?'116':'110'
      serif(p,number,5,11,168,253,shade)
      serif(p,number,0,5,168,253,bone)
    }
  })
}

export function cornice(b:Batch,college:boolean){
  return plate(b,'broadway-cornice-'+(college?'116':'110'),1032,86,(p)=>{
    meander(p,0,0,12,college)
    for(let i=0;i<2;i++){
      const x=258+i*516
      oval(p,shade,x,43,30,30)
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4
        oval(p,college?gold:'#93a383',x+17*Math.sin(a),43+17*Math.cos(a),7,12,-a)
      }
      oval(p,college?ochre:'#556446',x,43,10,10)
    }
  })
}
