// The upper walls received two courses of deep green tile in the
// 1990s. Pale tiles pick out the old advertising recesses and frame
// the glass tile name tablets. There are no repeating BERGEN captions.
import {HALF,PI,random,type Batch} from './geometry.ts'
import {label,plate,enamel} from './union-signs.ts'
import {bullets} from './nyc-sign-graphics.ts'
import type {BayContext} from './nyc-bay.ts'
import {porcelain} from './bmt-ceramic.ts'

const tile=.1524,green=0x174033,mint=0x97bba1
const dark=0x2f3933

function name(b:Batch,missing:boolean){
  return plate(b,'bergen-name'+(missing?'-chipped':''),1120,252,(p,w,h)=>{
    const seed=random(missing?5429:129)
    p.fillStyle='#395738';p.fillRect(0,0,w,h)
    p.fillStyle='#23412e';p.fillRect(0,29,w,h-58)
    label(p,'BERGEN ST.',w/2,h/2+12,202,w-151,'#f4efdc','center')
    for(let i=0;i<80;i++)for(let j=0;j<18;j++){
      const x=i*14,y=j*14
      p.fillStyle=i===0||i===79||j===0||j===17?'#416b47':
        j===1||j===16?'#153727':i%13===1?'#bbd2410a':'#f4ede008'
      p.fillRect(x,y,14,14)
      p.fillStyle=(seed()<.53?'rgba(0,8,5,':'rgba(220,255,188,')+seed()*.158+')'
      p.fillRect(x,y,14,14)
      p.fillStyle='#14170879';p.fillRect(x,y,.81,14);p.fillRect(x,y,14,.82)
      p.fillStyle='#d5d18c48';p.fillRect(x+1,y+1,11,.94)
      if(missing&&i>63&&j<12&&seed()<.13){
        p.fillStyle='#564d43';p.fillRect(x,y,14,14)
        p.fillStyle='#baa88b';p.fillRect(x+1.64,y+1.64,12,12)
      }
    }
  })
}

// Large mint green and white squares on the tiled-over poster pockets.
function patchwork(b:Batch){
  return plate(b,'bergen-tiled-recess',800,352,(p,w,h)=>{
    const shade=random(9328)
    p.fillStyle='#bcb9a9';p.fillRect(0,0,w,h)
    for(let i=0;i<25;i++)for(let j=0;j<11;j++){
      const trim=i===0||i===24||j===0||j===10
      const x=i*32,y=j*32
      const spot=(i%4===1&&j%4===1)||(j%4===3&&i%4===3)
      const group=(i<5||i>19||i>=10&&i<=14)&&j>=3&&j<=7
      const mint=trim?(i+j)%2===0:spot||group&&shade()<.49
      p.fillStyle=mint?'#afcdc1':'#efece1';p.fillRect(x+.57,y+.57,30.86,30.86)
      p.fillStyle='rgba(250,245,232,'+shade()*.091+')';p.fillRect(x+1,y+1,30,30)
      p.fillStyle='#ffffff46';p.fillRect(x+.68,y+1,30,1.3)
    }
  })
}

const doors=[-1.524,60.96]
export function bergenDoor(d:number){return doors.some(q=>Math.abs(d-q)<3.275)}

// The stairs are behind the wall. Show only the flush stainless pairs
// visible from the local platforms. No cut leads into the express box.
function expressDoor(b:Batch,d:number,x:number,s:number,f:number){
  const width=2.997,h=2.28
  b.box('column',d,x+s*.042,f+h/2,.061,h,width+.102,0x373933)
  for(const k of [-1,1]){
    const u=d+k*width/4
    b.box('steel',u,x+s*.092,f+h/2,.051,h-.042,width/2-.013,0xa8a697)
    b.box('chrome',u,x+s*.128,f+h-.036,.033,.039,width/2,0xb7b5a9)
    for(let j=0;j<4;j++)
      b.box('steel',d+k*(width/2-.028),x+s*.134,f+.182+j*.619,.041,.126,.047,0x888580)
    b.box('steel',d+k*.092,x+s*.128,f+.993,.032,.201,.105,0x555a53)
    b.rod('chrome',b.coord(d+k*.09,x+s*.17,f+1.051),
      b.coord(d+k*.212,x+s*.17,f+1.051),.018,0xb7b2a2)
    for(const v of [.075,h-.076])for(let j=0;j<7;j++)
      b.box('steel',d+k*(.107+j*.211),x+s*.124,f+v,.011,.018,.018,0x54544d)
  }
}

export function bergenWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,deck,f,y,north}=ctx
  const at=(d:number)=>deck.d+d*north,t=porcelain(b)
  const strip=(base:number,height:number,color:number,u:number)=>
    b.sweep(t,a,z,[[x+s*u,f+base],[x+s*u,f+base+height]],color,1.8288)
  b.sweep('liner',a,z,[[x,-.41,.37],[x,y,.63]],0x847963)
  b.sweep(t,a,z,[[x+s*.014,f,.76],[x+s*.014,f+1.736,1.155],[x+s*.014,y,.893]],0xf3efe3,1.8288)
  for(const v of [0,tile*15.5]){
    strip(v,tile*3,mint,.024)
    strip(v+(v?.5:0)*tile,(v?2:2.5)*tile,green,.03)
  }
  const free=(d:number,half:number)=>d-half>a+.028&&d+half<z-.028
  for(const door of doors){
    const d=at(door)
    if(free(d,1.552))expressDoor(b,d,x,s,f)
  }
  for(let i=-10;i<=10;i++){
    const d=at((i+.25)*9.144)
    if(!free(d,2.087)||doors.some(u=>Math.abs(at(u)-d)<3.629))continue
    if(i%2===0){
      const key=name(b,i===2&&deck.uptown)
      b.face(key,d,x+s*.051,f+1.803,3.048,.686,s*HALF)
    }else{
      b.face(patchwork(b),d,x+s*.043,f+1.354,3.81,1.6764,s*HALF)
      for(const k of [-1,1])b.box('base',d+k*1.942,x+s*.048,f+1.35,.069,1.87,.076,0xece7d8)
    }
  }
  for(const v of [66.16,-56.404]){
    const d=at(v)
    if(!free(d,1.226))continue
    for(const k of [-1,1]){
      const u=d+k*.536
      b.box('column',u,x+s*.067,f+1.396,.113,1.649,1.062,0x242527)
      b.face(k>0?'ad0':'ad1',u,x+s*.132,f+1.396,.999,1.565,s*HALF)
    }
  }
}

// Dark anti-slip edge with a yellow coping stripe and two fine orange
// lines between the track and the column row. The aisle is square tile.
export function bergenFloor(ctx:BayContext,light:(d:number)=>number){
  const {deck,b,f}=ctx
  const {a,z,left,right,inward:s}=deck,edge=s>0?left:right
  const at=(w:number)=>edge+s*w
  b.sweep(porcelain(b),a,z,[[left,f],[right,f]],0xa8a495,3.6576,1.524,undefined,light)
  b.sweep('rubber',a,z,[[edge,f+.002],[at(.891),f+.002]],0x393635)
  for(const v of [.011,.563,.699])
    b.sweep('paint',a,z,[[at(v),f+.007],[at(v+(v<.1?.078:.035)),f+.007]],v<.1?0xebbe34:0xd38639)
  b.sweep('steel',a,z,[[edge-s*.004,f-.158],[edge-s*.004,f-.028]],0x5f5752)
  for(let d=a+.381;d<z;d+=1.524)b.box('steel',d,edge,f-.086,.019,.121,.032,0x463f37)
}

export function bergenSigns(ctx:BayContext){
  const {b,north,deck,f,y}=ctx
  const g=plate(b,'bergen-g-stop',804,159,(p,w,h)=>{
    enamel(p,w,h)
    bullets(p,'G',79,89,55)
    label(p,'Train stops here',161,94,89,611)
  })
  const x=(deck.left+deck.right)/2+deck.inward*.531
  for(const offset of [-27.432,27.432]){
    const d=deck.d+north*offset
    b.box('column',d,x,f+2.612,1.761,.358,.051,dark)
    for(const k of [-1,1]){
      b.box('steel',d,x+k*.692,(y+f+2.758)/2,.023,y-f-2.758,.026,dark)
      b.face(g,d+k*.028,x,f+2.61,1.731,.346,k<0?0:PI)
    }
  }
}
