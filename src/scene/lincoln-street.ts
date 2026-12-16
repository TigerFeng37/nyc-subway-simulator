// Views through the fare lines. All these stairs, arcade storefronts and
// elevator cabs are on the public side of the gates.
import {type Batch,HALF} from './geometry.ts'
import {ceramic} from './irt-surfaces.ts'
import {field} from './lincoln-glaze.ts'
import {porcelain} from './bmt-ceramic.ts'
import {plate,exitBoard} from './union-signs.ts'
import {accessibility,label} from './nyc-sign-graphics.ts'
import {type Layout,position,roomFrame} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {ticketMachine} from './verdi-gates.ts'
import {type Hall} from './lincoln-plan.ts'

const dark=0x24292b,steel=0xb1b6b5,chrome=0xd2d3ce,cream=0xe1dccb
const back=7.367
export const depth=(q:Hall)=>q.loc==='south'?10.714:back
const car=(q:Hall)=>q.up?'EL237':'EL238'
// EL237 has another half-inch of travel.
const sidewalk=(q:Hall)=>q.up?4.2291:4.2164

function lintel(b:Batch,d:number,x:number,y:number,w:number,value:string){
  const key=plate(b,'lincoln-lintel-'+value,1080,156,exitBoard(value,'',0,false,false,undefined,'door'))
  b.box('column',d,x,y,w,.383,.148,dark)
  b.face(key,d-.083,x,y,w-.028,.349,0)
}

function lift(b:Batch,q:Hall){
  const id=car(q),h=sidewalk(q),d=back-1.858
  const key=plate(b,'lincoln-elevator-'+id,870,162,(p,w,h)=>{
    p.fillStyle='#141719';p.fillRect(0,0,w,h);accessibility(p,88,81,62)
    label(p,'Elevator',182,46,81,382);label(p,'to street',182,118,76,393)
    label(p,id,653,87,57,195,'#e9ebcf')
  })
  // Dark glass cheeks, stainless jambs, two narrow windows and a
  // separate floor indicator in the header of the 2025 replacements.
  for(const k of [-1,1]){
    b.box('glass',d+.91,k*1.256,h/2,.051,h,1.83,0x536260)
    for(const v of [d,d+.911,d+1.826])b.box('steel',v,k*1.257,h/2,.087,h,.074,steel)
    b.box('steel',d,k*.883,1.174,.67,2.348,.133,steel)
    b.box('chrome',d-.022,k*.314,1.072,.618,2.144,.064,0x8a9090)
    b.box('rubber',d-.068,k*.205,1.311,.211,1.153,.028,dark)
    b.box('glass',d-.086,k*.205,1.311,.167,1.115,.013,0x515957)
    b.box('steel',d-.078,k*.631,1.107,.083,2.214,.094,chrome)
  }
  b.box('steel',d,0,2.819,2.497,1.343,.182,steel)
  b.box('rubber',d-.113,0,2.284,.436,.118,.018,dark)
  b.box('lamp',d-.126,0,2.281,.041,.053,.021,0xbbe774)
  b.box('rubber',d-.084,.898,1.041,.149,.387,.071,dark)
  b.box('lamp',d-.126,.898,1.082,.054,.046,.021,0xffedb5)
  b.face(key,d-.099,0,2.674,2.378,.438,0)
  b.box('steel',d-.143,0,.012,1.337,.024,.217,steel)
}

function daylight(b:Batch,d:number,x:number,y:number,w:number){
  b.box('lamp',d,x,y+1.334,w,2.676,.044,0xe2f2ff)
  for(let i=0;i<6;i++)b.box('column',d-.045,x+(i-2.5)*w*.18,y+.582,.03,1.164,.034,dark)
  b.box('column',d-.046,x,y+1.163,w,.057,.051,dark)
}

// The daylight above every staircase is framed by real sloped handrails,
// yellow edges and tile returns. The public street is outside the map.
export function stair(b:Batch,x:number,d:number,w:number,count:number,rise:number,street:string,base=0){
  const tread=.274,step=rise/count,end=d+tread*count
  for(let i=0;i<count;i++){
    const y=base+step*(i+1),u=d+tread*(i+.5)
    b.box('base',u,x,y-step*.5,w,step,tread+.009,0x948f83)
    b.box('steel',u-.137,x,y-.014,w,.036,.054,i===0||i===count-1?0xf2ba27:steel)
    b.box('rubber',u-.092,x,y+.001,w,.004,.035,0x413c36)
  }
  for(const k of [-1,1]){
    const side=x+k*w/2
    b.sweep(porcelain(b,true),d,end,[[side,base,.721],[side,base+rise+1.022,1.218]],cream,1.829)
    b.rod('chrome',b.coord(d,side-k*.086,base+.892),b.coord(end,side-k*.086,base+.892+rise),.034,chrome)
    for(let j=0;j<3;j++){
      const a=d+(end-d)*j/3
      b.rod('steel',b.coord(a,side,base+.755+rise*j/3),b.coord(a,side-k*.088,base+.872+rise*j/3),.025,steel)
    }
  }
  if(street)lintel(b,d-.048,x,base+2.457,w,street)
  if(rise>2.6)daylight(b,end,x,base+rise,w)
}

function beyond(state:Layout,b:Batch,q:Hall,a:number,x:number,s:number,draw:()=>void){
  const p=position(q.axis,a,x)
  run(state,b,roomFrame(p.u,p.v,0,Math.atan2(q.axis.s,q.axis.c)+s*HALF),draw)
}

function corridor(b:Batch,d:number,z:number,x:number,width:number,style:'yellow'|'white'|'hall',y=0){
  const l=x-width/2,r=x+width/2
  const lc=style==='hall',yellow=style==='yellow',h=y+2.897
  b.sweep(lc?'stone':ceramic(b,'paver'),d,z,[[l,y],[r,y]],lc?0xc9c4b4:0xbdb7a9,1.219)
  b.sweep('cement',d,z,[[l,h],[r,h]],0xd3cbb8)
  for(const k of [-1,1]){
    const u=x+k*width/2
    b.sweep(lc?'stone':porcelain(b,style==='white'),d,z,[[u,y,.747],[u,h]],lc?0xf6eee4:0xeee6d9,1.829)
    b.box('base',(d+z)/2,u,y+.103,.086,.206,z-d,0x453d33)
    if(lc)b.box('lamp',(d+z)/2,u-k*.131,h-.064,.092,.074,z-d,0xfffae5)
  }
  if(!lc)for(let a=d+.689;a<z;a+=2.09){
    if(yellow){
      b.box('base',a,x,y+.003,width,.006,.189,0x706250)
      for(const edge of [l,r])b.box('paint',a,edge,y+1.46,.043,2.886,.197,0xe8bf69)
    }
    b.box('column',a,x,h-.066,1.733,.147,.333,0x68604d)
    b.box('lamp',a,x,h-.155,1.671,.037,.272,0xfff9ec)
  }
}

function geffen(b:Batch){
  const d=10.714
  corridor(b,d,d+6.12,1.41,4.424,'hall')
  b.box('stone',d+6.12,1.41,1.456,4.424,2.91,.189,0xf8f0df)
  const key=plate(b,'lincoln-geffen',830,253,(p,w,h)=>{
    p.fillStyle='#1b2227';p.fillRect(0,0,w,h)
    label(p,'Lincoln Center',w/2,78,109,w-52,'#fff','center',400)
    label(p,'David Geffen Hall',w/2,187,73,w-52,'#e2d7ba','center',400)
  })
  b.face(key,d+6.018,1.41,1.865,3.327,1.001,0)
  for(const k of [-1,1]){
    const x=1.41+k*2.177
    b.box('steel',d+.093,x,1.442,.078,2.884,.171,steel)
    b.box('steel',d+3.117,x-k*.031,1.566,.043,1.872,1.312,steel)
    b.face(k>0?'ad0':'ad2',d+3.117,x-k*.067,1.569,1.199,1.811,-k*HALF)
  }
  for(let j=0;j<4;j++)b.box('steel',d+.053,1.41,2.83-j*.047,4.32,.028,.051,steel)
  lintel(b,d-.147,1.41,2.507,3.404,'Lincoln Center')
  stair(b,-4.22,d,2.617,25,4.202,'65 St & Columbus Av')
}

function arcadeSign(b:Batch,d:number,x:number,name:string,color:string,width:number){
  const key=plate(b,'lincoln-shop-'+name,758,148,(p,w,h)=>{
    p.fillStyle='#11161a';p.fillRect(0,0,w,h)
    p.shadowColor=color;p.shadowBlur=15
    label(p,name,w/2,74,101,w-35,color,'center',600)
  })
  b.box('column',d,x,2.347,width,.589,.223,0x161919)
  b.face(key,d-.116,x,2.347,width-.093,.533,0)
}

function arcade(b:Batch){
  // The two private entrances have their own changes in level. At the
  // north end a short run comes down from the Paramount Plaza courtyard.
  const north=4.512,south=-3.757
  stair(b,north,back,3.046,8,1.32,'50 St & Broadway')
  corridor(b,back+2.192,back+5.721,north,3.046,'white',1.32)
  daylight(b,back+5.721,north,1.32,3.046)
  stair(b,south,back,4.941,3,.474,'50 St • Shopping Arcade')
  const d=back+.822
  corridor(b,d,d+6.528,south,4.941,'white',.474)
  b.box('base',d+6.534,south,1.968,4.941,3.01,.126,0x413a35)
  for(const k of [-1,1]){
    const x=south+k*1.206
    b.box('glass',d+6.271,x,1.386,2.271,1.777,.093,0x52423a)
    for(let i=-1;i<=1;i++)b.box('column',d+6.182,x+i*1.074,1.375,.089,1.862,.083,dark)
    b.box('lamp',d+6.122,x,1.879,1.936,.039,.059,k<0?0xf1964c:0xffe5bc)
    arcadeSign(b,d+6.108,x,k<0?'SEE NO EVIL PIZZA':'Tiny Dancer',k<0?'#ffa16b':'#f1ccb4',2.348)
  }
  const x=south-2.399
  b.box('column',d+2.68,x,1.66,.092,2.32,2.153,dark)
  const key=plate(b,'lincoln-arcade',530,219,(p,w,h)=>{
    p.fillStyle='#1d1918';p.fillRect(0,0,w,h)
    label(p,'NOTHING REALLY',w/2,64,49,473,'#f17366','center')
    label(p,'MATTERS',w/2,149,66,472,'#f17366','center')
  })
  b.face(key,d+2.68,x+.051,2.11,1.898,.766,HALF)
}

export function street(state:Layout,b:Batch,q:Hall){
  const d=depth(q),half=q.w/2
  const west=q.loc==='fifty'&&!q.up
  const panel=(l:number,r:number)=>{
    if(r-l<=0)return
    beyond(state,b,q,d,0,1,()=>{
      b.sweep(field(b,'norman'),l,r,[[0,0,.68],[0,3.608]],0xfff0da,1.524)
      b.sweep(porcelain(b,true),l,r,[[.012,.71],[.012,2.681]],0xf4efe4,1.829)
    })
  }
  if(q.loc==='north'){
    lift(b,q)
    panel(-half,half)
    for(const k of [-1,1]){
      // Opposed sidewalk stairs flank the street elevator.
      beyond(state,b,q,5.927,k*2.69,k,()=>{
        stair(b,0,0,2.119,25,sidewalk(q),'66 St & Broadway')
      })
    }
    ticketMachine(b,d-.39,1.917,1)
  }else if(q.loc==='south'){
    panel(-half,-5.5285);panel(-2.9115,-.802);panel(3.622,half)
    geffen(b)
    ticketMachine(b,d-.36,4.651,1)
  }else if(west){
    panel(-half,-6.2275);panel(-1.2865,2.989);panel(6.035,half)
    arcade(b)
    ticketMachine(b,d-.383,.57,1)
  }else{
    const exits:[number,number,string][]=[
      [-7.84,2.274,'50 St • NE corner'],[-3.535,2.274,'50 St • NE corner'],
      [2.322,2.271,'50 St • SE corner'],[7.314,2.71,'50 St toward 7 Av']
    ]
    let i=-half
    for(const [x,w,txt] of exits){
      panel(i,x-w/2)
      if(x<6)stair(b,x,d,w,25,4.264,txt)
      else{
        lintel(b,d,x,2.496,w,txt)
        corridor(b,d,d+10.06,x,w,'yellow')
        stair(b,x,d+10.06,w,25,4.264,'')
      }
      i=x+w/2
    }
    panel(i,half)
    ticketMachine(b,d-.389,-.7,1)
  }
}
