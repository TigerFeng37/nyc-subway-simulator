// Hand-drawn tile sheets for the Contract 1 stations on Broadway.
// The name tablets use a raised ordinal and a separate row of lozenges.
// The smaller cornice plaques cast shadows right across the frieze.
import type {Batch} from './geometry.ts'
import {plate} from './union-signs.ts'
import {diamond,mosaic,serif} from './bmt-ceramic.ts'
import type {LocalStop} from './broadway-local-sites.ts'

type Ink=CanvasRenderingContext2D
const palette={
  '119':{n:'103',field:'#3c543c',rim:'#87976c',trim:'#b28169',buff:'#dbc895',shadow:'#353927'},
  '121':{n:'86',field:'#35304b',rim:'#6d8595',trim:'#506b80',buff:'#c9ae73',shadow:'#263040'},
  '122':{n:'79',field:'#3e523d',rim:'#837d5b',trim:'#986d5a',buff:'#c5a467',shadow:'#493b2a'}
}
const ivory='#fff3ce'

function letters(p:Ink,id:LocalStop,size:number,ink:string){
  const three=id==='119',n=palette[id].n
  p.textAlign='center';p.textBaseline='middle'
  for(const [word,x,y,scale,max] of [[n,three?291:264,169,1,three?297:249],
    [three?'RD':'TH',three?476:434,119,.419,106],['ST',three?652:624,169,1,239]] as const){
    p.font='500 '+size*scale+'px "Helvetica Neue",Arial,sans-serif'
    p.fillStyle=ink;p.fillText(word,x,y,max)
  }
}

export function tablet(b:Batch,id:LocalStop){
  const {field,rim,trim,buff,shadow}=palette[id]
  return mosaic(b,id+'-name',864,384,(p,w,h)=>{
    p.fillStyle=trim;p.fillRect(0,0,w,h)
    p.fillStyle=buff;p.fillRect(11,11,w-22,h-22)
    for(const x of [26,w-74])for(const y of [27,h-74]){
      diamond(p,x+24,y+23,29,29,shadow)
      diamond(p,x+24,y+23,17,17,ivory)
      diamond(p,x+24,y+23,8,8,trim)
    }
    for(const [inset,color] of [[0,shadow],[6,rim],[29,buff],[35,shadow],[41,field]] as const){
      p.fillStyle=color;p.fillRect(74+inset,35+inset,w-148-2*inset,259-2*inset)
    }
    for(let j=0;j<15;j++){
      const x=109+46*j
      for(const y of [54,276]){
        p.fillStyle=buff;p.beginPath();p.ellipse(x,y,16,6,j%2?.321:-.321,0,Math.PI*2);p.fill()
        p.fillStyle=shadow;p.beginPath();p.arc(x+18,y,4,0,Math.PI*2);p.fill()
      }
    }
    for(const x of [91,773])for(let j=0;j<=6;j++)diamond(p,x,66+j*32,6,14,buff)
    for(let j=0;j<7;j++){
      const x=94+j*112
      p.fillStyle=field;p.fillRect(x-18,310,36,36)
      diamond(p,x,328,13,13,ivory)
      if(j<6){
        diamond(p,x+56,328,39,22,rim)
        diamond(p,x+56,328,23,13,buff)
      }
    }
    p.save();p.translate(5,4);letters(p,id,184,shadow);p.restore()
    letters(p,id,184,ivory)
  },7,'broadway-')
}

export function extensionName(b:Batch,id:LocalStop){
  return plate(b,'broadway-extension-'+id,768,128,(p,w,h)=>{
    p.fillStyle=id==='121'?'#d5ac97':'#d7b8a7';p.fillRect(0,0,w,h)
    p.save();p.translate(-18,-51);p.scale(.917,.691)
    letters(p,id,167,'#272629')
    p.strokeStyle='#292629';p.lineWidth=7;p.beginPath();p.moveTo(390,158);p.lineTo(479,158);p.stroke()
    p.restore()
    p.fillStyle='#705948'
    for(const x of [3,116,242,341,483,618,735])p.fillRect(x,0,1.3,h)
  })
}

export function pilaster(b:Batch,id:LocalStop){
  const {trim,rim,buff,field}=palette[id]
  return mosaic(b,id+'-pilaster',384,944,p=>{
    if(id==='119'){
      p.fillStyle=rim
      for(const x of [44,294])p.fillRect(x,0,46,944)
      p.fillRect(44,0,279,277)
      p.fillStyle=trim
      for(const x of [56,236])p.fillRect(x,164,91,79)
      return
    }
    p.fillStyle=buff
    for(const [x,y,w,h] of [[92,0,200,944],[51,0,282,133],[32,238,320,241],
      [59,176,266,345],[66,803,252,141],[35,866,314,78]])p.fillRect(x,y,w,h)
    p.fillStyle=trim
    for(let j=-2;j<=2;j++){
      const x=192+j*23
      p.fillRect(x-8,62,16,819)
      p.fillStyle=rim;p.fillRect(x-5,70,4,797);p.fillStyle=trim
      p.beginPath();p.arc(x,63,8,0,Math.PI*2);p.fill()
    }
    p.fillRect(50,297,284,122);p.fillRect(74,877,236,53)
    p.fillStyle=buff;p.fillRect(56,304,272,108);p.fillRect(81,884,222,39)
    for(const x of [98,286]){
      p.fillStyle=trim;p.fillRect(x-31,309,62,98)
      for(const y of [270,448]){
        diamond(p,x,y,22,22,trim);diamond(p,x,y,11,11,rim)
      }
      for(const s of [-1,1]){
        p.save();p.translate(x,358);p.scale(s,s)
        p.fillStyle=buff;p.beginPath();p.arc(-6,-25,16,0,Math.PI*2);p.fill()
        p.fillStyle=trim;p.beginPath();p.arc(-10,-22,8,0,Math.PI*2);p.fill()
        p.strokeStyle=buff;p.lineWidth=6;p.beginPath();p.moveTo(-10,-5)
        p.bezierCurveTo(-38,19,28,4,24,36);p.stroke();p.restore()
      }
    }
    if(id==='122'){
      p.fillStyle=field;p.fillRect(122,309,140,98)
      p.fillStyle=ivory;p.font='91px "Helvetica Neue",Arial,sans-serif'
      p.textBaseline='middle';p.textAlign='center';p.fillText('79',192,363)
    }
  },6,'broadway-')
}

// Recessed cornucopia shields at 79 and 86. The glaze at 86 reads
// blue-green and the one at 79 is almost the colour of the plaster.
function scroll(p:Ink,x:number,y:number,s:number,color:string){
  p.save();p.translate(x,y);p.scale(s,1)
  for(const [dy,c,n] of [[4,'#20170f',22],[0,color,21],[-4,'#f5e5b8',6]] as const){
    p.strokeStyle=c;p.lineWidth=n;p.beginPath();p.moveTo(-1,88+dy)
    p.bezierCurveTo(105,78+dy,75,-85+dy,18,-70+dy)
    p.bezierCurveTo(-17,-64+dy,-7,-16+dy,9,-32+dy);p.stroke()
  }
  for(let j=0;j<4;j++){
    p.fillStyle=color
    p.beginPath();p.ellipse(49-j*15,39+j*12,11,29,1.044,0,Math.PI*2);p.fill()
    p.strokeStyle='#30291f';p.lineWidth=2;p.stroke()
  }
  p.restore()
}

export function plaque(b:Batch,id:LocalStop,blank=false){
  const round=id==='119',w=round?464:576,h=round?416:246
  return plate(b,'broadway-plaque-'+id+Number(blank),w,h,p=>{
    const jade=round?'#5d8664':id==='121'?'#78a19b':'#bba880'
    const base=round?'#ba823b':jade
    const grad=p.createLinearGradient(0,0,30,h)
    for(const [offset,c] of [[0,'#493927'],[.11,base],[.27,'#d6c8a7'],[.65,base],[1,'#4f4f39']] as const)
      grad.addColorStop(offset,c)
    p.fillStyle=grad;p.fillRect(0,0,w,h)
    p.lineWidth=7;p.strokeStyle='#443925';p.strokeRect(6,6,w-12,h-12)
    p.lineWidth=3;p.strokeStyle='#e2cea4';p.strokeRect(12,12,w-24,h-24)
    p.translate(w/2,h/2)
    if(round){
      for(const s of [-1,1])for(const q of [-1,1]){
        p.save();p.scale(s,q);scroll(p,96,57,1,jade);scroll(p,2,87,1,jade);p.restore()
      }
      for(const [r,c] of [[151,'#3d432d'],[146,jade],[128,'#8c5c29'],[120,'#edc67e'],[111,'#33376a']] as const){
        p.fillStyle=c;p.beginPath();p.arc(0,-5,r,0,Math.PI*2);p.fill()
      }
      serif(p,'103',2,5,126,192,'#111334');serif(p,'103',0,0,126,192,ivory)
    }else{
      for(const k of [-1,1]){
        scroll(p,k*(blank?49:169),0,k,jade)
        scroll(p,k*(blank?178:243),0,-k,jade)
      }
      if(!blank){
        p.beginPath()
        for(const [x,y] of [[-106,-66],[106,-66],[106,-32],[145,-57],[145,57],[106,32],
          [106,66],[-106,66],[-106,32],[-145,57],[-145,-57],[-106,-32]])p.lineTo(x,y)
        p.closePath();p.fillStyle=id==='121'?'#d9b47d':'#d3c4a1';p.fill()
        p.strokeStyle='#654c32';p.lineWidth=7;p.stroke()
        const n=palette[id].n
        serif(p,n,1,7,134,161,'#59371e');serif(p,n,0,3,134,161,'#f8dbac')
      }
    }
  })
}

export function crest(b:Batch,id:LocalStop){
  return plate(b,'broadway-crest-'+id,960,69,(p,w,h)=>{
    const base=id==='121'?'#6c8c88':id==='119'?'#97713e':'#9e917c'
    p.fillStyle=base;p.fillRect(0,0,w,h)
    p.fillStyle='#5b5040';p.fillRect(0,45,w,6)
    for(let i=0;i<16;i++){
      const x=30+60*i
      for(const s of [-1,1]){
        p.fillStyle='#d8caac';p.beginPath();p.ellipse(x+s*17,24,7,21,s*.446,0,Math.PI*2);p.fill()
        p.strokeStyle='#584a39';p.lineWidth=3;p.stroke()
      }
      p.fillStyle='#e2d8b6';p.beginPath();p.ellipse(x,18,10,19,0,0,Math.PI*2);p.fill()
      p.stroke()
      for(let j=-1;j<=1;j++){
        p.beginPath();p.ellipse(x+j*18,59,8,5,0,0,Math.PI*2);p.fill()
      }
    }
  })
}
