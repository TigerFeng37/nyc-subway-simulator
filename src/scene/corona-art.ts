import {DoubleSide} from 'three'
import {type Batch,random,PI} from './geometry.ts'
import {type Ctx,label} from './nyc-sign-graphics.ts'
import {plate} from './union-signs.ts'

// Original procedural illustrations. Keep open metalwork and luminous
// printed panes distinct, including when approached from the street.
function oval(p:Ctx,x:number,y:number,a:number,b:number,angle:number,color:string,line=0){
  p.beginPath();p.ellipse(x,y,a,b,angle,0,2*PI)
  if(line){p.strokeStyle=color;p.lineWidth=line;p.stroke()}
  else{p.fillStyle=color;p.fill()}
}
function stroke(p:Ctx,color:string,size:number,...points:number[]){
  p.beginPath();p.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)p.lineTo(points[i],points[i+1])
  p.strokeStyle=color;p.lineWidth=size;p.stroke()
}

const dark='#182629'
function globe(p:Ctx){
  for(const slope of [-.81,.12,.95])oval(p,185,226,155,51,slope,dark,5)
  for(const r of [31,68,91,101])oval(p,185,226,r,102,-.34,dark,4)
  for(let i=-3;i<=3;i++){
    const v=i*26
    oval(p,185+.333*v,226+v*.944,Math.sqrt(104*104-v*v),9,-.34,dark,4)
  }
  stroke(p,dark,31,181,323,175,364,144,393)
  stroke(p,dark,22,187,322,199,361,225,391)
  oval(p,185,399,136,18,0,dark,8)
  for(let k=0;k<9;k++)stroke(p,dark,5,91+k*24,408,63+k*32,455)
  stroke(p,dark,10,15,451,367,451)
}

function pavilion(p:Ctx){
  for(const [x,y] of [[191,124],[265,197],[119,164]]){
    stroke(p,dark,14,x,y,x,418)
    oval(p,x,y,47,12,-.023,dark)
    oval(p,x,y-16,44,9,-.023,dark,6)
    for(let j=-2;j<=2;j++)stroke(p,dark,4,x+j*17,y+1,x+j*17,y-18)
  }
  oval(p,187,316,163,29,.121,dark,11)
  for(let i=0;i<=18;i++){
    const x=29+17.56*i
    stroke(p,dark,4,x,316+Math.sin(i*PI/18)*27+i*2-18,190,316)
    if(i%2===0)stroke(p,dark,11,x,316+Math.sin(i*PI/18)*27+i*2-18,x,459)
  }
}

function scienceHall(p:Ctx){
  const y=(u:number)=>251-72*Math.sin(u*PI*1.47-.749)
  for(let i=0;i<=18;i++){
    const u=i/18,x=18+u*346
    stroke(p,dark,9,x,y(u),x+(u-.5)*45,459)
  }
  for(let i=0;i<=16;i++){
    const v=i/16,row=[]
    for(let j=0;j<=22;j++){
      const u=j/22
      row.push(18+u*346+(u-.5)*45*v,y(u)*(1-v)+459*v)
    }
    stroke(p,dark,i?6:21,...row)
  }
}

export function parkPanel(b:Batch,index:number){
  const key=plate(b,'corona-metal-'+index,384,512,(p,w,h)=>{
    const r=random(index*317+965)
    p.strokeStyle=dark;p.lineWidth=29;p.strokeRect(0,0,w,h)
    if(index>=3){p.translate(w,0);p.scale(-1,1)}
    const motif=[globe,pavilion,scienceHall][index%3]
    motif(p)
    function branch(x:number,y:number,u:number,v:number,angle:number,n:number){
      const sx=(u-x)/n,sy=(v-y)/n
      for(let i=0;i<n;i++){
        const a=x+sx*i,c=y+sy*i
        stroke(p,dark,7,a,c,a+sx,c+sy)
        for(const k of [-1,1]){
          const rot=angle+k*(.45+r()*.453),l=16+r()*19
          const X=a+l*Math.cos(rot),Y=c+l*Math.sin(rot)
          oval(p,X,Y,l,8+r()*8,rot,dark,4.6)
          stroke(p,dark,3,a,c,X+Math.cos(rot)*l,Y+Math.sin(rot)*l)
        }
      }
    }
    branch(0,h,54,36,-1.434,17)
    branch(w,10,w-36,h,1.654,16)
    branch(351,44,39,36,PI,14)
    for(const k of [-1,1])branch(180,497,184+k*162,396,k>0?-.53:3.69,9)
    const cx=80+r()*138,cy=83+r()*23
    oval(p,cx,cy,33,13,-.5,dark)
    oval(p,cx+24,cy-15,12,11,0,dark)
    stroke(p,dark,4,cx+25,cy-14,cx+64,cy-19)
    for(let i=0;i<6;i++)stroke(p,dark,7,cx,cy,cx-50+i*7,cy-31-i*7)
    for(let i=0;i<4;i++)stroke(p,dark,6,cx-17,cy+9,cx-64,cy+12+i*9)
    for(const x of [49,329])for(let i=0;i<18;i++){
      const y=r()*h,u=x+r()*39-18
      oval(p,u,y,10,10,0,dark,5)
    }
  })
  const material=b.kit.material(key)
  material.alphaTest=.45;material.side=DoubleSide
  return key
}

const spices=['#c01b32','#ff7522','#edc540','#007876','#102d6a','#f3e6c3','#fdafa4']
export function feast(b:Batch,index:number){
  const key=plate(b,'jackson-glass-'+index,880,416,(p,w,h)=>{
    const r=random(2467*index+737)
    p.fillStyle=index%2?'#ffda98':'#fff1ca';p.fillRect(0,0,w,h)
    const color=()=>spices[Math.floor(r()*spices.length)]
    // Geometric rosettes in the four panes behind each still life.
    const pitch=57+index*3
    for(let i=0;i<18;i++)for(let j=-1;j<9;j++){
      const x=(i+(j%2)*.5)*pitch,y=j*pitch
      const fill=spices[(index+i%2+j%3+2)%7]
      for(let k=0;k<8;k++){
        const t=k*PI/4
        oval(p,x+18*Math.cos(t),y+18*Math.sin(t),13,6,t,fill)
      }
      oval(p,x,y,11,11,0,'#fff6d6')
      oval(p,x,y,7,7,0,color())
    }
    const porcelain=(x:number,y:number,s:number)=>{
      for(let i=0;i<7;i++)oval(p,x,y,s-i*5,(s-i*5)*.62,0,i%2?'#ffeeae':'#0d5279')
      oval(p,x,y,s-32,s*.62-19,0,'#ffefcc')
      for(let i=0;i<44;i++){
        const t=i*PI/22
        oval(p,x+(s-15)*Math.cos(t),y+(s-15)*.62*Math.sin(t),6,4,t,'#ed7035')
      }
    }
    function serving(x:number,y:number,dish:number){
      porcelain(x,y,177)
      if(dish===0){
        // Pomegranate, citrus and speckled papaya.
        for(let i=0;i<3;i++){
          const u=x-86+83*i,v=y+(i%2?16:-27)
          const c=['#b80d23','#f49e16','#d44c13'][i]
          oval(p,u,v,58,80,.46,c)
          oval(p,u+2,v-3,54,72,.46,'#fff0be')
          oval(p,u,v-7,47,66,.46,c)
          for(let j=0;j<55;j++){
            const a=j*2.398,g=Math.sqrt(j/55)*(i===2?28:42)
            oval(p,u+g*Math.cos(a),v-7+1.23*g*Math.sin(a),5,6,a,
              i===2?'#481b23':j%2?'#fff6d6':'#ff9862')
          }
        }
      }else if(dish===1){
        for(let i=0;i<8;i++){
          const u=x-89+59*(i%4),v=y-46+57*Math.floor(i/4)
          oval(p,u,v,39,34,.29,'#a4491e')
          oval(p,u,v-5,36,33,.29,'#ffce70')
          for(let k=0;k<10;k++){
            const a=.6283*k
            oval(p,u+17*Math.cos(a),v-9+15*Math.sin(a),17,5,a,'#fff7d8')
          }
          oval(p,u,v-10,7,6,0,'#ba5c32')
        }
      }else{
        for(let i=0;i<43;i++)oval(p,x+r()*188-92,y+r()*91-61,38,16,r()*1.4,
          i%3===0?'#ed4f1f':i%3===1?'#fbd261':'#b42324')
        for(let i=0;i<85;i++)oval(p,x+r()*218-109,y+r()*121-68,7,2,r()*3,
          i%2?'#236435':'#fff2b4')
      }
    }
    serving(218,163+index%3*38,index%3)
    serving(641,267-index%3*29,(index+1)%3)
    for(let i=0;i<6200;i++){
      const x=r()*w,y=r()*h
      p.globalAlpha=r()*.41;p.fillStyle=color();p.fillRect(x,y,2+r()*6,2+r()*5)
    }
    p.globalAlpha=1
  })
  const material=b.kit.material(key)
  material.side=DoubleSide
  if('emissiveIntensity' in material)material.emissiveIntensity=.81
  return key
}

export function oldName(b:Batch){
  return plate(b,'elmhurst-painted',862,198,(p,w,h)=>{
    const r=random(948)
    p.fillStyle='#172329';p.fillRect(0,0,w,h)
    label(p,'90ᵀᴴ   S T R E E T',w*.5,64,104,796,'#a5b3ad','center')
    label(p,'E L M H U R S T    A V E.',w*.5,154,57,642,'#81948f','center')
    for(let i=0;i<1250;i++){
      p.globalAlpha=r()*.831
      p.fillStyle=i%3?'#1d2628':'#42382f'
      p.fillRect(r()*w,r()*h,r()*32,1+r()*14)
    }
  })
}
