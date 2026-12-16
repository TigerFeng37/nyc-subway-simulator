import type {ArcherHall} from './archer-hall.ts'
import {pickets,rotors,turnstiles,reader} from './verdi-gates.ts'
import {booth} from './atlas-stack-gates.ts'
import {plate,label} from './union-signs.ts'
import {PI,HALF,type Batch} from './geometry.ts'
import {overhead} from './archer-gallery.ts'

const inox=0xc4c4be,black=0x242628,sides=[-1,1]

export function clearLane(b:Batch,d:number,x:number,way:number){
  for(const k of sides){
    const u=x+k*.62
    b.box('steel',d,u,.541,.162,1.082,.696,inox)
    b.box('rubber',d,u,.073,.173,.146,.712,black)
    b.box('steel',d+way*.389,u-k*.065,.672,.039,.073,.794,inox)
    b.box('glass',d+way*.389,u-k*.065,.585,.022,.744,.678,0xe3f2f1)
    b.box('paint',d+way*.371,u-k*.065,.959,.044,.047,.744,0xefcf64)
    reader(b,d+way*.26,u,way)
  }
}

// Nine conventional turnstiles on Parsons, five on 153 St. The two
// full-height banks have a separate line of approach from the street.
export function jamaicaArray(hall:ArcherHall,east:boolean){
  const {g,h}=hall,way=east?1:-1,d=east?94.319:-82.749,pad=10.338
  const t=east?9:5,n=east?2:5,turn=t*.3915
  const left=-(2*turn+.895),right=.892+n*1.233
  g.plane(h,b=>{
    turnstiles(b,d,way,t,-.895-turn)
    clearLane(b,d,0,way)
    rotors(b,d,Array.from({length:n},(_,i)=>.892+(i+.5)*1.233))
    pickets(b,d,-pad,left-.089,0,3.173)
    pickets(b,d,right,pad,0,3.173)
    pickets(b,d,left-.089,right,2.38,3.173)
    for(const k of sides)b.box('column',d,k*.778,1.539,.131,3.078,.167,0x373b37)
    overhead(b,d-way*1.089,0,way,east?'Parsons Blvd & Archer Av':'153 St & Archer Av',
      'Manhattan & Brooklyn','EJZ',3.19,3.817,east)
    if(east)booth(g.ctx,d+way*1.58,6.025,-1,0,'N606')
  })
  if(east)hall.block(d+1.58,6.025,1.912,1.627)
  for(const k of sides)hall.block(d,k*(pad+.511)/2,1.367,pad-.511)
}

function wide(b:Batch,d:number,center:number){
  const name=plate(b,'wide-exit',250,205,(p,w,h)=>{
    p.fillStyle='#19563c';p.fillRect(0,0,w,h)
    label(p,'EXIT',125,64,71,212,'#fff','center')
    p.fillStyle='#efefe9'
    p.beginPath();p.moveTo(125,107);p.lineTo(166,146);p.lineTo(143,146);p.lineTo(143,188)
    p.lineTo(107,188);p.lineTo(107,146);p.lineTo(84,146);p.closePath();p.fill()
  })
  const pitch=1.119
  for(let i=0;i<=5;i++){
    const x=center+(i-2.5)*pitch
    b.box('steel',d,x,.513,.268,1.026,1.661,inox)
    b.box('rubber',d,x,.05,.288,.101,1.678,black)
    for(const k of sides){
      const u=d+k*.827
      b.pole('steel',u,x,.514,.134,1.027,inox)
      b.box('rubber',u,x,1.091,.277,.278,.387,0x353941,0,k*.264)
      b.face(name,u+k*.207,x,1.094,.213,.149,k>0?PI:0)
      b.pole('lamp',u,x,.654,.14,.082,0x78ec94)
      b.box('steel',d,x+k*.13,1.003,.033,.064,1.612,0x797872)
    }
    reader(b,d+.472,x,1)
    if(!i)continue
    const centerX=x-pitch/2
    for(const k of sides){
      const free=i===3
      const leaf=centerX+k*(free?.39:.217)
      const v=d-(free?.185:0),angle=free?HALF:0
      b.box('glass',v,leaf,.85,.372,1.37,.037,0xacc6bd,angle)
      for(const j of sides){
        b.box('chrome',v-(free?.174*j:0),leaf+(free?0:.174*j),.857,.029,1.314,.035,inox,angle)
        b.box('steel',v,leaf,.857+j*.677,.342,.036,.042,inox,angle)
      }
      if(!free)b.face(name,d-.033,leaf,1.388,.256,.163,0)
    }
  }
}

// Two groups of five wide-aisle pilots and a separate northern array.
// A bay is left open in each bank for walks in both directions.
export function airportArray(hall:ArcherHall,south:boolean){
  const {g,h}=hall,way=south?1:-1,u=way*10.554
  const v=south?3.549:17.856,pad=south?8.724:5.335
  g.cross(h,v,b=>{
    if(south){
      for(const k of sides){
        wide(b,u,k*3.266)
        pickets(b,u,Math.min(k*6.29,k*pad),Math.max(k*6.29,k*pad),0,3.19)
        overhead(b,u-1.219,k*3.266,1,k>0?'AirTrain JFK • LIRR':'Sutphin Blvd & Archer Av',
          'Subway','EJZ',3.19,3.917,true)
      }
    }else{
      rotors(b,u,[-3.329,-2.096,2.096,3.329])
      clearLane(b,u,0,way)
      for(const k of sides)for(const [a,z] of [[.72,1.486],[3.945,pad]])
        pickets(b,u,Math.min(k*a,k*z),Math.max(k*a,k*z),0,3.19)
      overhead(b,u+1.129,0,-1,'Sutphin Blvd & Archer Av','Subway')
    }
  })
  if(south){
    hall.post(v,u)
    hall.block(v,u,5.394,1.885)
    for(const k of sides)hall.block(v+k*(pad+3.833)/2,u,pad-3.833,1.885)
  }else for(const k of sides)hall.block(v+k*(pad+.518)/2,u,pad-.518,1.431)
}
