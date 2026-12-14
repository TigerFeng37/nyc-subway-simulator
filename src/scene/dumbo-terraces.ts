// Public rooftop terraces, market seating and the triangular garden of
// the Tobacco Warehouse. These remain in the same local survey frame.
import * as T from 'three'
import {PI,tint} from './geometry.ts'
import {Face,finish,lamp,type frontage} from './dumbo-facades.ts'

const steel=0x2c3435,copper=0x357d7b,brick=0xb35d3e
const plant=new T.IcosahedronGeometry(1,0)
function shrub(f:Face,u:number,y:number,v:number,w:number,h:number,d:number){
  const m=new T.Matrix4().makeScale(w,h,d)
  m.setPosition(f.at(u,y,v))
  f.b.add(plant,'base',m,tint(f.rng()<.5?0x667938:0x4c692d,.78+f.rng()*.47))
}

function planter(f:Face,u:number,y:number,v:number,length:number){
  f.box('base',u+length/2,y+.31,v,length,.62,.84,steel)
  for(let i=0;i<length;i+=.89){
    const h=.41+f.rng()*.54
    shrub(f,u+i+.46,y+.52+h*.47,v,.79,h,.65)
  }
}

function table(f:Face,u:number,v:number,y:number,body:number){
  f.box('base',u,y+.39,v,.115,.78,.18,steel)
  f.box('paint',u,y+.79,v,1.24,.074,.81,body)
  for(const k of [-1,1]){
    f.box('base',u,y+.44,v+k*.654,.544,.078,.479,body)
    f.box('paint',u,y+.641,v+k*.846,.539,.419,.068,body)
    f.box('base',u,y+.21,v+k*.712,.107,.44,.162,steel)
  }
}

function timeOut(f:Face){
  const logo=finish(f.b,'Time Out Market',256,256,(g,w,h)=>{
    g.fillStyle='#151619'
    g.beginPath();g.arc(w/2,h/2,126,0,PI*2);g.fill()
    g.strokeStyle='#f1eada';g.lineWidth=1.9
    g.textAlign='center';g.font='bold 54px Georgia';g.strokeText('Time Out',w/2,109,212)
    g.fillStyle='#f7f3e8';g.font='bold 35px Arial';g.fillText('M A R K E T',w/2,151,213)
    g.font='bold 17px Arial';g.fillText('N E W  Y O R K',w/2,179)
  })
  const letters=finish(f.b,'Empire Stores lettering',256,144,(g,w)=>{
    g.fillStyle='#383b3f';g.fillRect(0,0,256,144)
    g.fillStyle='#faf4df';g.font='bold 36px Georgia';g.textAlign='center'
    g.fillText('E M P I R E',w/2,56);g.fillText('S T O R E S',w/2,112)
  })
  f.panel(letters,57.32,3.68,-.18,1.95,1.21)
  f.panel(logo,52.61,3.83,-.18,1.37,1.37)
  // The open corner of the fifth floor is just east of the atrium.
  const y=16.79
  for(let i=0;i<4;i++)for(let j=0;j<5;j++)
    table(f,76.15+i*2.36,3.81+j*3.38,y,copper)
  for(let i=0;i<4;i++)table(f,77.18+i*2.31,20.16,y,copper)
  planter(f,75.25,y,1.34,10.16)
  planter(f,75.36,y,22.21,9.83)
  planter(f.from(75.31,5,PI/2),0,y,0,9.71)
  const end=f.from(85.85,0,PI/2)
  end.panel(logo,1.91,18.59,-.41,2.64,2.64)
  end.box('base',1.91,17.81,-.28,.108,2.04,.11,steel)
  // Original painted shutters beneath the white awning of Cecconi's.
  const start=69.21,width=36.63
  for(let j=0;j<10;j++){
    const dx=width/10,x=start+j*dx
    f.b.ribbon('base',j%2?0xddd6c8:0xeae7de,1,(t,k)=>[
      f.at(x+dx*t,5.44-.686*k,-.12-4.21*k),t,k])
    f.box('base',x+dx/2,4.636,-4.36,dx,.248,.1,0x8e8274)
    f.box('base',x,3.39,-4.05,.069,2.89,.064,steel)
    f.box(lamp,x+dx/2,4.694,-3.97,1.41,.057,.117,0xe5cd95)
    table(f,x+dx*.3,-2.54,2.065,0xede4c9)
    table(f,x+dx*.78,-2.54,2.065,0xede4c9)
  }
  planter(f,start,2.05,-4.49,15.33)
  planter(f,start+18.55,2.05,-4.49,17.71)
  const bays=f.from(12,5.24)
  planter(f,12.65,16.79,3.26,31.73)
  for(let i=0;i<7;i++){
    table(f,3.67,4.77+i*2.45,y,0xe5dfcd)
    table(f,8.37,4.77+i*2.45,y,0xe5dfcd)
  }
  bays.railing(.3,.27,21.38,34.95)
  f.railing(26.66,24.82,26.05,58.79)
  f.roof(29.82,26.66,26.113,13.68,5.49,0x80c7cd)
  // Dark green sedum perimeter on the higher office roof.
  planter(f,89.1,26.05,5.14,41.5)
  planter(f.from(131.98,6.89,PI/2),0,26.05,0,13.39)
  f.roof(103.23,11.16,26.67,9.39,7.94,0x9cabaf)
  for(let j=0;j<=4;j++)f.box('base',103.24+2.34*j,26.78,15.15,.093,.144,7.9,0xd1d0ca)
}

export function terraces(s:Face){
  const well=s.from(50,3.24),w=25,d=16.46
  for(const [i,f] of well.sides(w,d).entries()){
    const side=i%2?d:w
    const inside=f.from(side,0,PI)
    inside.curtain(side,2.08,16.79,4,2.28)
    inside.railing(.09,-.29,16.79,side-.18)
  }
  well.roof(0,0,2.16,w,d,0x8f867c)
  const lift=well.from(12.46,10.21)
  for(const [i,f] of lift.sides(3.36,3.45).entries())f.curtain(i%2?3.45:3.36,2.16,22.71,5,1.67)
  lift.roof(-.08,-.08,22.84,3.52,3.61)
  // Four alternating flights, each with a level return at its upper end.
  for(let j=0;j<4;j++){
    const start=j%2===0?2.37:12.54,end=14.91-start,y=2.16+j*3.6575
    const z=3.04+2.02*j
    for(let i=0;i<22;i++){
      const u=start+(end-start)*(i+.5)/22
      well.box('base',u,y+3.6575*(i+1)/22-.14,z,.463,.28,1.71,0xb4a693)
    }
    for(const side of [-1,1]){
      const at=(t:number,h:number)=>well.at(start+(end-start)*t,y+t*3.6575+h,z+.83*side)
      well.b.rod('base',at(0,1.14),at(1,1.14),.044,steel,.067)
      for(let k=0;k<=6;k++)well.b.rod('base',at(k/6,0),at(k/6,1.14),.032,steel,.065)
    }
    well.roof(j%2?0:end,z-.86,y+3.6575,2.37,3.74)
  }
  timeOut(s)
}

export function stAnns(lib:ReturnType<typeof frontage>){
  const s=new Face(lib,-252.03,3458.48,.031)
  const w=30.63,d=57.63
  // Bake wire letters onto the block glazing so narrow strokes filter
  // with their background at the distance of the passing train.
  function clerestory(f:Face,side:number,sign:boolean){
    const n=sign?side===w?'north':'court':'plain'
    const blocks=finish(s.b,'St Ann’s clerestory '+n,side===w?1024:1536,96,(g,width,height)=>{
      g.fillStyle='#989996';g.fillRect(0,0,width,height)
      const step=width/Math.round(side/.25)
      for(let i=0;i<width;i+=step)for(let j=0;j<9;j++){
        const b=162+Math.round(f.rng()*52)
        g.fillStyle='rgb('+b+','+(b+8)+','+(b+12)+')'
        g.fillRect(i,10.67*j,step-.82,9.77)
      }
      if(sign){
        g.strokeStyle='#20282b';g.lineWidth=3.21;g.textAlign='center'
        g.fillStyle='#3033388a';g.font='bold 81px Arial'
        const text='ST. ANN’S WAREHOUSE',x=width*(side===w?.5:.61),length=width*23.67/side
        g.fillText(text,x,78,length)
        g.strokeText(text,x,78,length)
      }
    },true)
    f.panel(blocks,side/2,11.09,.156,side,2.01)
  }
  function wall(f:Face,side:number,count:number,garden:boolean){
    const dx=side/count
    for(let j=0;j<count;j++){
      const x=(j+.5)*dx
      if(j%2||!garden&&j%3===0)f.arch(x,dx,2.48,3.79,.04,1.41,2.96,brick,garden?undefined:f.pane(1))
      else f.wall(j*dx,0,dx,2.48,6.27,brick)
      f.arch(x,dx,6.27,3.83,.743,.811,1.76,brick,garden?undefined:f.pane(1))
    }
    f.box('base',side/2,10.08,.19,side+.06,.18,.61,0x5b4b45)
    f.box('base',side/2,1.12,.225,side,2.77,.57,0x6c5847)
    if(!garden){
      f.box('base',side/2,12.11,.17,side+.13,.17,.41,0xa6a29c)
    }
  }
  for(const [i,f] of s.sides(w,d).entries()){
    wall(f,i%2?d:w,i%2?12:6,false)
    clerestory(f,i%2?d:w,i===3||i===0)
  }
  s.roof(0,0,12,w,d,0xb5b3aa)
  for(let j=0;j<6;j++){
    s.box('base',3.75,12.73,5.2+j*8.26,3.73,1.54,6.73,0x81817b)
    s.box('base',3.75,13.46,5.2+j*8.26,2.84,.12,5.37,0x434344)
  }
  // The original outer archways have no infill around the garden.
  wall(new Face(lib,-277.61,3457.25,.048),25.62,6,true)
  wall(new Face(lib,-253.81,3516.06,-1.9555),63.52,13,true)
  for(let j=0;j<16;j++){
    const x=3.01+s.rng()*12.5,v=4.59+s.rng()*(42.21-2.42*x),h=2.5+s.rng()*3.91
    s.box('base',-x,2.44+h*.5,v,.158,h,.181,0x62584c)
    shrub(s,-x,h+2.4,v,1.3,.97+h*.28,1.56)
    shrub(s,-x,2.98,v,1.82,1.01,1.13)
  }
}
