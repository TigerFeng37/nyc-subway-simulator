// A new set of shell, fin and water motifs for the long Seventh Avenue
// passage. The larger frieze has a white tile ground. The shorter framed
// panels use blue linework on bands of iridescent colour.
import {HALF,PI,random,type Batch} from './geometry.ts'
import type {Ctx} from './nyc-sign-graphics.ts'
import {plate} from './union-signs.ts'

function shell(p:Ctx,angle:number,variant:number,pale:boolean){
  const ink=pale?'#236694':'#2c2838'
  const colors=pale?['#ccdfeb','#edeee1','#a8c9d7','#faf4e8']:['#afa0c3','#85b9c4','#dab9ce','#bdd791']
  const fill=(n:number)=>colors[(n+variant)%4]
  p.rotate(angle)
  p.lineJoin=p.lineCap='round'
  p.strokeStyle=ink;p.lineWidth=4
  function oval(x:number,y:number,w:number,h:number,a:number,tone:string){
    p.beginPath();p.ellipse(x,y,w,h,a,0,2*PI)
    p.fillStyle=tone;p.fill();p.stroke()
  }
  // Paired flippers and a small head in profile, then the rim. Three
  // rows of interlocking scutes change alignment at the centre line.
  oval(105,0,42,21,0,fill(1))
  oval(134,-8,3,3,0,ink)
  for(const side of [-1,1]){
    oval(60,side*67,63,18,side*.94,fill(2))
    oval(-77,side*49,36,14,side*-.65,fill(0))
    for(let j=0;j<6;j++){
      p.beginPath();p.moveTo(48+j*8,side*(63+j*6))
      p.lineTo(56+j*8,side*(55+j*6));p.stroke()
    }
  }
  oval(0,0,108,78,0,fill(0));oval(0,0,98,67,0,ink)
  p.save();p.clip();p.lineWidth=3
  for(let row=-2;row<=2;row++){
    for(let j=-3;j<=3;j++){
      const x=j*47+Math.abs(row%2)*23.5,y=row*37.5
      p.beginPath()
      for(let i=0;i<6;i++){
        const a=PI*(i/3+.5)
        p.lineTo(x+26.7*Math.cos(a),y+25*Math.sin(a))
      }
      p.closePath();p.fillStyle=fill(9+row+j);p.fill();p.stroke()
      for(const r of [8,16])oval(x,y,r,r*.91,.22,'transparent')
    }
  }
  p.restore()
}

function water(b:Batch,panel:boolean,index:number){
  const width=panel?768:1280
  return plate(b,'slope-water-'+(panel?'panel-':'river-')+index,width,416,(p,w,h)=>{
    const seed=random(index+341)
    p.fillStyle='#f2f2eb';p.fillRect(0,0,w,h)
    if(panel){
      const field=['#4e8caa','#74adb6','#8bc6b3','#d4c99f','#c2a0ba','#8a8fbe']
      for(let i=0;i<28;i++){
        p.strokeStyle=field[(i+index)%field.length];p.lineWidth=36
        p.beginPath();p.moveTo(-5,-144+i*29)
        p.bezierCurveTo(224,61+i*26,464,-276+i*25,774,-84+i*27);p.stroke()
      }
    }else{
      for(let j=0;j<2;j++){
        p.strokeStyle='#287eb1';p.lineWidth=j===0?26:12
        const y=188+j*34
        p.beginPath();p.moveTo(0,y)
        for(const x of [0,w/2]){
          p.bezierCurveTo(x+415,y,x+184,y-173,x+383,y-126)
          p.bezierCurveTo(x+615,y-71,x+57,y+139,x+216,y+135)
          p.bezierCurveTo(x+434,y+129,x+249,y,x+w/2,y)
        }
        p.stroke()
      }
    }
    for(const k of [-1,1]){
      p.save()
      p.translate(w*(k<0?.31:.68),h*(k<0?.57:.464))
      const scale=(k<0?1.36:1.085)*(panel?1:1.24)
      p.scale(k*scale,scale)
      shell(p,.27-index*.24,index+(k<0?1:0),panel)
      p.restore()
    }
    // Cold, warm and occasional reflected tesserae with deep grout.
    for(let j=0;j<h;j+=7)for(let i=(j%2)*-3;i<w;i+=7){
      p.fillStyle=seed()<.49?'#fff6f0':'#251e3d'
      p.globalAlpha=seed()*.187
      p.fillRect(i,j,7,7)
      p.globalAlpha=.18;p.fillStyle='#423e3a'
      p.fillRect(i,j,7,.843);p.fillRect(i,j,.81,7)
    }
    p.globalAlpha=1
  })
}

export function river(b:Batch,d:number,x:number){
  for(let i=0;i<5;i++){
    b.face(water(b,false,i%3),d+(i+.5)*5.333,x+.019,1.291,5.334,1.734,HALF)
  }
}

export function recess(b:Batch,d:number,x:number,k:number,i:number){
  const w=1.981,h=1.073,y=1.434
  b.box('cement',d,x+k*.03,y,.062,h+.134,w+.131,0xdedcd0)
  b.face(water(b,true,i%4),d,x+k*.064,y,w,h,k*HALF)
  for(const s of [-1,1]){
    b.box('base',d,x+k*.054,y+s*(h/2+.022),.076,.044,w+.084,0xfffbee)
    b.box('base',d+s*(w/2+.022),x+k*.054,y,.076,h,.044,0xfffbee)
  }
}
