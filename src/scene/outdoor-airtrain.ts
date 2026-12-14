// At Howard Beach the elevated Port Authority terminal is oblique to the A.
// Its platform and tracks follow OSM ways 540691256, 831871527/530 and
// 1205498087/88. This service is adjacent scenery, separate from the subway.
import {BoxGeometry,Matrix4,Vector3} from 'three'
import {random} from './geometry.ts'
import {park} from './parked-car.ts'
import type {BayContext} from './nyc-bay.ts'
import {axis,member,type Axis} from './outdoor-frame.ts'
import {center,directions} from './outdoor-members.ts'
import {curtain} from './outdoor-howard-shell.ts'
import {howardSite,gray,inside,chrome,sky,stud,bulk} from './outdoor-howard-layout.ts'
import {label,plate} from './union-signs.ts'

const shell=new BoxGeometry(2.78,2.992,16.798,1,3,1)
const xyz=shell.attributes.position
for(let i=0;i<xyz.count;i++){
  const y=xyz.getY(i),z=xyz.getZ(i)
  xyz.setZ(i,z-Math.sign(z)*(.161+.137*y))
  if(y>1)xyz.setX(i,xyz.getX(i)*.941)
}
shell.computeVertexNormals()

function car(frame:Axis,d:number,x:number,f:number,num:number){
  const {at,b,box,sign}=frame,base=f-.258,white=0xdadcd7,ink=0x232c31
  const mat=new Matrix4().makeBasis(frame.v,new Vector3(0,1,0),frame.u)
  b.add(shell,'paint',mat.setPosition(at(d,x,base+1.502)),white)
  box('rubber',d,x,base-.214,2.61,.479,16.712,bulk)
  box('steel',d,x,base+3.041,2.428,.146,15.91,chrome)
  box('paint',d,x,base+3.166,1.931,.2,11.693,0xadafa9)
  for(const s of directions){
    for(let j=0;j<2;j++){
      const v=d+s*(4.961+1.794*j)
      b.rod('rubber',at(v,x-1.108,base-.457),at(v,x+1.108,base-.457),.319,ink)
      for(const k of directions)b.rod('steel',at(v,x+k*1.056,base-.463),
        at(v,x+k*1.138,base-.463),.205,gray)
    }
    const side=x+s*1.394
    box('paint',d,side,base+.742,.012,.159,15.966,0x28384e)
    for(const y of [.604,.866])box('paint',d,side,base+y,.018,.041,15.914,0x68839a)
    for(const k of directions){
      const door=d+k*4.396
      for(const j of directions){
        const v=door+j*.385
        box('rubber',v,side,base+1.413,.035,2.274,.773,ink)
        box('steel',v,side+s*.019,base+1.411,.039,2.233,.718,inside)
        box('paint',v,side+s*.038,base+1.979,.027,.964,.622,0x2e3c43)
        box('paint',v,side+s*.047,base+.737,.022,.177,.714,0x304159)
      }
      for(const [u,w] of [[.94,1.579],[2.701,1.463],[6.748,2.363]]){
        const v=d+k*u
        box('rubber',v,side,base+1.998,.034,1.171,w,ink)
        box('paint',v,side+s*.022,base+1.998,.026,1.073,w-.115,0x405058)
        box('glass',v,side+s*.038,base+1.998,.022,1.022,w-.168,sky)
      }
    }
    const key=plate(b,'outdoor-airtrain-car',636,88,(p,w,h)=>{
      p.fillStyle='#d7d8d5';p.fillRect(0,0,w,h)
      label(p,'A I R T R A I N',w/2,h/2,74,w*.94,'#26344b','center',600)
    })
    sign(key,d,side+s*.034,base+.75,2.233,.306,s,true)
    const head=d+s*8.229
    const pos=(x0:number,y:number,depth=0)=>at(head-s*(.137*(y-1.502)-depth),x+x0,base+y)
    member(b,'rubber',pos(0,1.192,.12),pos(0,2.721,.12),2.172,.105,ink)
    member(b,'paint',pos(0,1.253,.19),pos(0,2.618,.19),1.962,.036,0x274757)
    for(const k of directions){
      box('paint',head+s*.117,x+k*1.073,base+.938,.281,.499,.097,bulk)
      for(const y of [.799,1.092])b.rod(y<1?'strip':'paint',pos(k*1.072,y,.163),
        pos(k*1.072,y,.208),.076,y<1?0xfff7e8:0xa03c30)
    }
    const id=plate(b,'outdoor-airtrain-number-'+num,116,68,(p,w,h)=>{
      p.fillStyle='#dde1df';p.fillRect(0,0,w,h)
      label(p,String(num),59,36,57,96,'#172a3b','center')
    })
    sign(id,head+s*.264,x,base+.589,.47,.265,s)
    box('rubber',head+s*.441,x,base-.135,.686,.295,.409,ink)
  }
}

function platformDoors(frame:Axis,side:number,h:number){
  const {b,box,sign}=frame
  const n=side>0?1:2,x=side*4.509
  const plaque=plate(b,'outdoor-airtrain-track-'+n,928,201,(p,w,h)=>{
    p.fillStyle='#112543';p.fillRect(0,0,w,h*.526)
    p.fillStyle='#0d7558';p.fillRect(0,h*.526,w,h)
    label(p,'Howard Beach Station',w/2,h*.27,68,w*.91,'#edecef','center',500)
    label(p,'Track '+n,w/2,h*.755,67,w*.88,'#f2f0e7','center',500)
  })
  const metal=0xbfc2bd
  const a=8.332,pitch=8.73
  box('steel',51.982,x,h+3.22,.231,1.007,87.301,metal)
  box('paint',51.982,x,h+2.673,.267,.145,87.301,bulk)
  for(let j=0;j<10;j++){
    const d=a+pitch*(j+.5)
    for(const k of directions){
      const edge=d+k*2.827
      box('glass',edge,x,h+1.302,.052,2.602,3.017,sky)
      for(const t of [0,.989,1.559])box('steel',edge+t*k,x,h+1.298,.091,2.631,.079,chrome)
      const leaf=d+k*.664
      box('glass',leaf,x,h+1.308,.066,2.616,1.268,0x95a6ad)
      box('steel',d+k*1.319,x,h+1.334,.281,2.677,.145,metal)
      box('steel',leaf,x,h+1.192,.114,.097,1.312,metal)
      box('steel',leaf,x,h+.142,.115,.28,1.321,metal)
      box('paint',d+k*.037,x,h+1.297,.097,2.626,.054,bulk)
    }
    sign(plaque,d,x-side*.125,h+3.232,3.109,.689,-side,true)
    box('rubber',d,x,h+4.32,.282,.483,1.838,0x172125)
    box('strip',d,x,h+2.665,.301,.047,1.864,0xe6f6ff)
  }
}

function apron(frame:Axis){
  const {box,b,u,v,at}=frame
  const rng=random(1897),colors=[0x595e6e,0xcaced3,0x37373c,0xb0aba5,0x957360,0x32444e,0x692d22]
  const height=-.47
  box('base',55,0,height-.329,32.48,.658,105.67,0x67665e)
  for(const s of directions){
    box('cement',55,s*15.931,height+.049,.533,.147,105.351,0xb5b29f)
    for(let j=0;j<35;j++){
      const d=6.321+j*2.811
      box('paint',d,s*13.056,height+.019,5.189,.016,.081,0xece9d2)
      if(j%9===2){
        box('cement',d,s*15.711,height+.422,.621,.78,.627,gray)
        box('steel',d,s*15.711,height+3.613,.104,7.154,.131,stud)
        box('steel',d,s*15.112,height+7.162,1.283,.182,.264,gray)
        box('lamp',d,s*14.517,height+7.068,.499,.048,.221,0xffedcd)
      }
      if(rng()<.34)continue
      const sign=rng()>.35?s:-s
      const mat=new Matrix4().makeBasis(u.clone().multiplyScalar(sign),new Vector3(0,1,0),v.clone().multiplyScalar(-sign))
      mat.setPosition(at(d+1.426,s*(12.721+rng()*.372),height))
      park(b,mat,j%4===1?'hatch':j%3===0?'suv':'sedan',colors[Math.floor(rng()*colors.length)],true)
    }
  }
}

function terminal(frame:Axis,h:number){
  const {b,box,at}=frame
  const low=h-2.578,mid=52.382,total=102.701
  const glass=curtain(b)
  box('cement',mid,0,low+.687,19.891,1.374,total,0x9f9c8d)
  box('granite',mid,0,h-.664,8.957,1.289,total,0xc5c3bc)
  box('tile',mid,0,h-.06,9.017,.105,total,0xbbbbb1)
  for(let i=0;i<8;i++){
    const d=3.417+14.305*i
    for(const side of directions){
      const x=side*5.818
      box('cement',d,x,center(-.721,low),1.312,low+.76,1.662,0x8e8c80)
      box('cement',d,x,.184,1.786,1.41,2.291,0x8e897c)
      box('cement',d,x,low-.101,6.587,1.019,1.718,0x969388)
    }
  }
  for(const s of directions){
    const x=s*6.164
    box('base',mid,x,h-1.052,3.285,.236,total,0x4e5450)
    for(const k of directions)box('steel',mid,x+.721*k,h-.902,.112,.165,total,chrome)
    box('steel',mid,x,h-.813,.313,.071,total,gray)
    box('cement',mid,s*9.294,h-1.014,1.106,3.468,total,0xa7a493)
    box('paint',mid,s*9.298,h+.781,1.252,.157,total,chrome)
    box('paint',mid,s*9.981,h-.328,.095,.133,total,stud)
    box(glass,mid,s*8.638,h+2.021,.055,3.017,total,sky)
    box(glass,mid,s*4.539,h+4.354,.062,1.174,total,sky)
    box('steel',mid,s*4.543,h+5.057,.199,.164,total,gray)
    box('paint',mid,s*7.01,h+3.787,6.159,.326,total,0xbdbeba)
    for(let i=0;i<=25;i++){
      const d=mid-total/2+total*i/25
      box('paint',d,s*8.654,h+2.076,.132,3.141,.171,gray)
      box('steel',d,s*4.533,h+4.283,.199,1.424,.119,chrome)
      member(b,'paint',at(d,s*4.606,h+4.929),at(d,s*9.795,h+3.899),.138,.177,chrome)
    }
    platformDoors(frame,s,h)
  }
  for(let i=0;i<12;i++){
    const a=2.604*(i/12-.5),z=2.604*((i+1)/12-.5)
    const x=(p:number)=>5.338*Math.sin(p)
    const y=(p:number)=>h+3.964+2.41*Math.cos(p)
    member(b,'paint',at(mid,x(a),y(a)),at(mid,x(z),y(z)),total,.136,inside)
    for(let j=0;j<=10;j++){
      const d=mid+total*(j/10-.5)
      b.rod('steel',at(d,x(a),y(a)),at(d,x(z),y(z)),.073,gray)
    }
  }
  for(let j=0;j<10;j++){
    const d=4.494+10.412*j
    for(const k of directions){
      box('steel',d,3.044*k,h+5.132,.163,.193,9.939,gray)
      box('strip',d,3.044*k,h+5.024,.144,.051,8.764,0xfffef1)
      b.rod('paint',at(d,4.454*k,h+3.67),at(d,3.049*k,h+5.412),.077,inside)
    }
    box('steel',d,0,h+5.341,8.926,.183,.142,chrome)
  }
  for(let j=0;j<3;j++)car(frame,17.062+17.46*(j+1),6.166,h,101+j)
}

export function airTrain(ctx:BayContext){
  const {b}=ctx,{h,point}=howardSite(ctx)
  const terminalFrame=axis(b,point(18.79,23.46,0),point(48.326,114.612,0))
  apron(terminalFrame)
  terminal(terminalFrame,h)
  // Fare line to the paid AirTrain side. The ramp is seen through the
  // glazed east return of the subway terminal, beyond the A train gates.
  const link=axis(b,point(-5.02,16.23,0),point(17.58,18.56,0))
  link.box('paint',link.run/2,0,h-.285,6.782,.509,link.run,chrome)
  link.box('paint',link.run/2,0,h+4.932,6.851,.264,link.run,gray)
  for(const k of directions){
    link.box('glass',link.run/2,k*3.181,h+2.404,.089,4.878,link.run,sky)
    for(let j=0;j<=9;j++)link.box('steel',link.run*j/9,k*3.181,h+2.416,.098,4.832,.143,stud)
  }
  // Threshold turns into the island along the AirTrain axis. These
  // members meet the corridor inside its east wall, including the soffit.
  const a=-7.77,z=4.383,mid=center(a,z)
  terminalFrame.box('cement',mid,0,h-.413,8.958,.794,z-a,0xaaa799)
  terminalFrame.box('paint',mid,0,h+4.807,9.304,.233,z-a,chrome)
  for(const k of directions){
    terminalFrame.box('glass',mid,k*4.394,h+2.376,.092,4.743,z-a,sky)
    for(let i=0;i<=5;i++)
      terminalFrame.box('steel',a+i*(z-a)/5,k*4.394,h+2.398,.129,4.834,.119,stud)
  }
  const key=plate(b,'outdoor-airtrain-terminal',1016,164,(p,w,h)=>{
    p.fillStyle='#197d51';p.fillRect(0,0,w,h)
    label(p,'AirTrain JFK',w/2,h*.516,124,w*.91,'#fff','center',600)
  })
  terminalFrame.sign(key,5.451,0,h+3.272,4.881,.781,-1)
  terminalFrame.box('steel',5.573,0,h+3.27,4.912,.823,.216,bulk)
}
