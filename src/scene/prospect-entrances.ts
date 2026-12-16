// The street ends of the two Prospect Park halls have different
// arrangements. Lincoln Road is step-free. S2 climbs to the plaza.
import {SphereGeometry} from 'three'
import {HALF,PI,type Batch} from './geometry.ts'
import {avenue,roomFrame,type Layout,type Room} from './hub-plan.ts'
import {block,box,run} from './hub-room.ts'
import {leg} from './prospect-ramp.ts'
import {fareControl} from './fare-control.ts'
import {booth} from './atlas-stack-gates.ts'
import {plate,label,entranceFace,towardExit} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {flushPanel} from './nyc-sign-placement.ts'

const green=0x2d5147,bronze=0x886537,cream=0xe6dbb8,black=0x181c20
const globe=new SphereGeometry(.5,12,9)
function lamp(b:Batch,d:number,x:number,y:number){
  b.pole('column',d,x,y-.239,.022,.477,green)
  b.pole('column',d,x,y-.493,.146,.109,green)
  b.pole('chrome',d,x,y-.546,.148,.028,bronze)
  b.place(globe,'lamp',d,x,y-.684,.349,.326,.349,0xffedc4)
}

// Glaze and pressed leaf veins. Original drawing on a six-course
// ceramic field with the leaves alternating along the ochre border.
export function relief(b:Batch){
  return plate(b,'prospect-pressed-clay',768,256,(p,w,h)=>{
    p.fillStyle='#896134';p.fillRect(0,0,w,h)
    for(let i=0;i<18;i++)for(let j=0;j<6;j++){
      const edge=j===0||j===5
      p.fillStyle=(edge?['#45644c','#46624d','#476752']:['#dca649','#e3ac51','#e4b561','#efbc5d'])[(7*i+3*j)%(edge?3:4)]
      p.fillRect(i*w/18+1,j*h/6+1,w/18-2,h/6-2)
      p.fillStyle='rgba(255,245,219,.35)';p.fillRect(i*w/18+1,j*h/6+1,w/18-2,3)
    }
    for(let i=0;i<9;i++){
      p.save()
      p.translate((i+.5)*w/9,h*.5)
      p.scale(1,i%2?1:-1)
      p.rotate(i%2?.334:-.417)
      p.beginPath();p.moveTo(0,58)
      p.bezierCurveTo(-47,27,-28,-26,0,-62)
      p.bezierCurveTo(36,-18,44,24,0,58)
      p.fillStyle=['#756b34','#a45133','#6e7840','#935a36'][i%4]
      p.shadowColor='#995526';p.shadowBlur=4;p.shadowOffsetY=5;p.fill()
      p.shadowBlur=0;p.shadowOffsetY=0;p.strokeStyle='#edbf7e';p.lineWidth=3;p.stroke()
      p.beginPath();p.moveTo(0,72);p.lineTo(0,-54)
      for(let j=0;j<4;j++){
        const y=43-j*18
        for(const t of [-1,1]){p.moveTo(0,y);p.lineTo(t*(19-j),y-21)}
      }
      p.stroke();p.restore()
    }
  })
}

function decoration(state:Layout,b:Batch,q:Room,north:boolean,y:number){
  run(state,b,q.axis,()=>{
    const key=relief(b),span=q.z-q.a,n=Math.round(span/3.2)
    for(const k of [-1,1]){
      const x=k>0?q.r:q.l
      for(const [h,H,c] of [[.317,.217,green],[.473,.047,bronze],[2.556,.343,0xcb9b55],[2.777,.091,green],[2.863,.071,bronze]])
        b.box('paint',(q.a+q.z)/2,x,h,.104,H,span,c)
      for(let j=0;j<n;j++){
        const d=q.a+(j+.5)*span/n
        b.face(key,d,x-k*.058,1.553,span/n-.012,.953,-k*HALF)
        b.box('column',d-span/n*.5,x,1.522,.123,2.988,.105,cream)
      }
      for(const d of [q.a+2.21,q.z-2.21]){
        for(const u of [k*2.674,k*8.014])lamp(b,d,u,y)
      }
    }
    const end=north?q.a:q.z,k=north?1:-1
    const panels=north?[-7.38,-3.697,0,3.697,7.38]:[-8.212,0,8.212]
    for(const x of panels)flushPanel(b,key,end,x,1.561,3.52,1.196,k*.047)
    if(!north)for(const [x,text,routes,code] of [[4.264,'Manhattan & Franklin Av','BQS','EL382'],[-4.079,'Brighton Beach & Coney Island','BQ','EL383']] as const){
      b.box('column',end,x,2.864,2.159,.542,.156,green)
      for(const t of [-1,1])b.box('column',end,x+t*1.017,1.385,.128,2.77,.117,green)
      flushPanel(b,wayfinding(b,text,routes,code),end,x,2.814,2.066,.356,-.086)
      flushPanel(b,towardExit(b,'Lincoln Rd'),end,x,2.814,2.038,.34,.086)
    }
  })
}

function control(state:Layout,b:Batch,q:Room,north:boolean,y:number,r:number){
  const ctx=state.main.ctx[0],axis=q.axis,end=north?q.z:q.a,k=north?1:-1
  const bank={...axis,s:-1,c:0},lanes=north?4:6,pitch=.872
  run(state,b,bank,()=>{
    fareControl({...ctx,b,f:0,y},{a:-r,z:r,x:end,s:-k,upper:true,lanes,highExit:north,
      street:north?'Flatbush Av & Ocean Av':'Lincoln Rd',openRear:true})
  })
  const gates=end+k*1.52,low=-lanes*pitch/2+(north?.024:.24),high=low+lanes*pitch
  const reserve=(a:number,z:number,w:number)=>block(state,box(bank,a,z,gates-w,gates+w))
  for(let i=0;i<=lanes;i++)reserve(low+pitch*i-.102,low+pitch*i+.102,.641)
  reserve(-r,low-.104,.077)
  reserve(high+.101,r,north?.565:.077)
  const back=end+k*6.12
  state.rooms.push(box(axis,end-k*.534,back+k*.433,-r+.08,r-.08))
  run(state,b,axis,()=>{
    const width=north?2.574:3.724
    for(const t of [-1,1]){
      const x=t*(r+width/2)/2,w=r-width/2
      b.box('cement',back,x,y/2,w,y,.274,cream)
      b.box('column',back,x,.254,w,.514,.307,green)
      flushPanel(b,relief(b),back,x,1.641,w-.39,1.113,-k*.143)
      block(state,box(axis,back-.139,back+.139,x-w/2,x+w/2))
      for(const d of [end+k*.67,back-k*1.459])lamp(b,d,t*2.115,y)
    }
    b.box('column',back,0,y-.357,width+.216,.69,.29,green)
    flushPanel(b,towardExit(b,north?'Flatbush Av & Ocean Av':'Lincoln Rd'),back,0,y-.473,width-.264,.372,-k*.15)
    if(!north){
      const d=back+1.312,x=3.951
      booth({...ctx,b},d,x,-1,0,'R196')
      block(state,box(axis,d-.969,d+.969,x-.823,x+.823))
    }
  })
  return back
}

function lincolnDoors(state:Layout,b:Batch,q:Room,start:number){
  const axis=q.axis,a=start-4.889,r=10.833
  state.rooms.push(box(axis,start+.377,a,-r,r))
  run(state,b,axis,()=>{
    b.box('cement',(a+start)/2,0,-.382,2*r,.764,start-a,0xaba595)
    b.box('cement',start,0,3.448,2*r+.138,.729,.832,0x918e82)
    for(const t of [-1,1]){
      const u=t*(r+1.869)/2
      b.box('cement',start,u,1.521,r-1.866,3.203,.341,0x827c71)
      b.box('steel',start-.198,u,.182,r-1.878,.361,.132,0x595658)
      for(let i=0;i<6;i++){
        const x=t*(2.354+i*1.543)
        b.box('column',start-.134,x,1.613,.128,3.228,.247,0x9a9386)
        b.box('column',start-.242,x,1.613,.036,3.228,.071,0x827c73)
      }
      for(const x of [t*1.797,t*.223]){
        b.box('column',start,x,1.215,.143,2.43,.268,green)
        block(state,box(axis,start-.131,start+.134,x-.071,x+.071))
      }
      b.box('glass',start-.523,t*1.691,1.393,.076,1.778,1.02,0x849e9a)
      for(const h of [.264,1.056,2.268])b.box('column',start-.523,t*1.691,h,.101,h<1?.528:.144,1.045,green)
      for(const d of [start,start-1.016])b.box('column',d,t*1.691,1.235,.12,2.47,.096,green)
      block(state,box(axis,start-1.074,start,t*1.641,t*1.744))
      for(const h of [.682,.986])b.pipe('chrome',a+.36,start-.08,t*2.023,h,.028,0xbab6a6)
      for(let i=0;i<5;i++)b.pole('steel',a+.36+i*1.079,t*2.023,.489,.031,.978,0x988e83)
    }
    b.box('rubber',start-.276,0,2.881,4.106,.766,.262,black)
    flushPanel(b,plate(b,'lincoln-house',1140,202,entranceFace('Prospect Park','BQS',true)),
      start,0,2.881,4.058,.72,-.415)
    b.box('column',start-.61,0,3.362,5.576,.148,1.511,green)
    for(const t of [-1,1])lamp(b,start-.691,t*2.476,3.352)
  })
}

function plaza(state:Layout,b:Batch,q:Room,start:number){
  const axis=q.axis,a=start+1.621,z=a+4.774,r=1.0668,grade=axis.h+1.864
  const grid=avenue(grade),end=z+9.133,w=7.833
  state.rooms.push(box(axis,start-.388,a+.435,-1.28,1.28),box(grid,z-.45,end,-w,w))
  leg(state,b,roomFrame(0,a,0),z-a,axis.h,grade,2*r,12)
  run(state,b,axis,()=>{
    b.box('cement',(start+a)/2,0,-.131,r*2+.514,.262,a-start,0x938d7b)
    for(const t of [-1,1])b.box('column',(a+start)/2,t*1.179,1.314,.175,2.628,a-start,green)
    b.box('column',(a+start)/2,0,2.738,2.594,.229,a-start,green)
  })
  run(state,b,grid,()=>{
    b.box('cement',(z+end)/2,0,-.449,2*w,.897,end-z,0xaaa591)
    const d=z+2.447
    for(const k of [-1,1]){
      for(let j=0;j<=44;j++){
        const x=k*(1.524+j*(w-1.524)/44)
        b.pole('column',d,x,1.195,j%11?.017:.049,2.391,green)
      }
      for(const y of [.104,.653,2.059,2.362])b.box('column',d,k*(w+1.524)/2,y,w-1.524,.068,.093,green)
      block(state,box(grid,d-.058,d+.058,k*1.524,k*w))
      for(const x of [k*1.533,k*2.819]){
        b.box('column',d,x,1.473,.182,2.947,.223,green)
        b.box('column',d,x,.331,.277,.661,.305,green)
        b.box('column',d,x,2.941,.326,.164,.321,green)
        b.place(globe,'lamp',d,x,3.217,.427,.427,.427,0xfff3c8)
      }
      for(const x of [k*w,k*1.515]){
        for(const y of [.119,.629,1.219])b.pipe('column',z,d,x,y,.031,green)
        for(let j=0;j<=19;j++)b.pole('column',z+j*(d-z)/19,x,.61,.018,1.22,green)
        block(state,box(grid,z,d,x-.028,x+.028))
      }
    }
    b.box('column',d,0,2.713,3.175,.838,.256,green)
    flushPanel(b,plate(b,'flatbush-house',1080,214,entranceFace('Prospect Park','BQS')),
      d,0,2.73,2.97,.599,.133)
    const plaque=plate(b,'prospect-malbone',416,314,(p,w,h)=>{
      p.fillStyle='#543b28';p.fillRect(0,0,w,h)
      p.strokeStyle='#ccab76';p.lineWidth=8;p.strokeRect(12,12,w-24,h-24)
      for(const [j,copy] of ['In remembrance','Malbone Street','November 1, 1918'].entries())
        label(p,copy,208,78+j*79,j===1?53:37,356,'#e9c18c','center')
    })
    b.box('column',d,-2.18,1.51,.982,.769,.222,green)
    flushPanel(b,plaque,d,-2.18,1.51,.873,.663,.119)
    // Curved iron crown over the entrance.
    for(let j=0;j<18;j++){
      const p=(i:number)=>b.coord(d,1.533*Math.cos(PI*i/18),3.053+.781*Math.sin(PI*i/18))
      b.rod('column',p(j),p(j+1),.039,green)
      b.rod('column',p(j),b.coord(d,1.533*Math.cos(PI*j/18),3.042),.018,green)
    }
  })
}

export function entrance(state:Layout,b:Batch,q:Room,north:boolean,y:number,r:number){
  decoration(state,b,q,north,y)
  const back=control(state,b,q,north,y,r)
  if(north)plaza(state,b,q,back)
  else lincolnDoors(state,b,q,back)
}
