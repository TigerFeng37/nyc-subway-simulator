// Schermerhorn Street frontage. The three openings are on the north
// wall. Only the Hoyt & Horn building has a street-to-mezzanine lift.
import {HALF,type Batch} from './geometry.ts'
import {plate,crewDoor} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {arrow,label,red} from './nyc-sign-graphics.ts'
import {porcelain} from './bmt-ceramic.ts'
import {type Axis,type Layout} from './hub-plan.ts'
import {box} from './hub-room.ts'

export const streetSide=18.746
const steel=0xa5a7a3

export function serviceDoor(b:Batch,d:number,x:number,s:number,two=false){
  const w=two?1.791:1.023
  b.box('steel',d,x+s*.036,1.103,.082,2.206,w+.102,0x69655c)
  for(const k of two?[-1,1]:[0]){
    const u=d+k*w/4,width=two?w/2:w
    b.box('base',u,x+s*.085,1.081,.024,2.158,width-.012,two?0xa6a29b:0xebe5d9)
    b.box('column',u+(k>0?-.351:.352),x+s*.112,1.028,.066,.164,.054,0x48423e)
    for(let j=0;j<10;j++)b.box('steel',u,x+s*.104,.278+j*.034,.018,.021,width-.261,0x878172)
  }
  b.face(crewDoor(b),d,x+s*.102,1.729,.211,.274,s*HALF)
}

export function information(b:Batch,d:number,x:number,s:number){
  const key=plate(b,'hoyt-information',1328,636,(p,w,h)=>{
    p.fillStyle='#1c1d22';p.fillRect(0,0,w,h)
    label(p,'Customer Information Center',33,30,36,846)
    for(const [i,title] of ['Neighborhood Map','Subway Map','Weekday Service','Weekend Service'].entries()){
      const u=13+326*i
      label(p,title,u,73,22,302)
      p.fillStyle=i<2?'#cdd5cc':'#e4e2d9'
      p.fillRect(u,102,318,523)
      if(i>=2){
        for(let j=0;j<39;j++){
          p.fillStyle=j%11===0?'#284752':'#837e70'
          p.fillRect(u+18,119+j*12.82,j%5?254:187,j%11===0?7:3)
        }
        continue
      }
      p.save();p.beginPath();p.rect(u,102,318,523);p.clip()
      p.translate(u+128,369);p.rotate(i?.15:-.475)
      for(let j=-14;j<=14;j++){
        p.fillStyle=j%3?'#f5ebdb':'#fffad5'
        p.fillRect(j*31,-389,7,778);p.fillRect(-389,j*28,778,8)
      }
      p.strokeStyle='#4083ae';p.lineWidth=i?63:26
      p.stroke(new Path2D('M-35 393 Q58 233 -51 52 Q-152 -153 -66 -350'))
      for(let j=0;j<4;j++){
        p.translate(19,0)
        p.strokeStyle=['#137543','#e05b31','#264a88','#a95131'][j]
        p.lineWidth=5
        p.stroke(new Path2D('M-69 -391 V-52 L-33 18 V142 L-99 208 V310'))
        p.fillStyle='#162027'
        for(let k=-4;k<6;k++)p.fillRect(-73,k*43-39,7,7)
      }
      p.restore()
    }
  })
  b.box('column',d,x+s*.046,1.473,.078,1.571,3.225,0x202123)
  b.face(key,d,x+s*.09,1.472,3.184,1.532,s*HALF)
}

function elevator(b:Batch,u:number,x:number){
  const key=plate(b,'hoyt-lift',591,112,(p,w,h)=>{
    p.fillStyle='#162434';p.fillRect(0,0,w,h)
    label(p,'EL747X',20,56,49,181);label(p,'Street',249,56,61,305)
  })
  b.box('steel',u,x-.05,1.249,.18,2.496,1.974,0x777873)
  for(const k of [-1,1])b.box('steel',u+.392*k,x-.161,1.075,.066,2.149,.767,0xafaca5)
  b.box('column',u-.994,x-.148,1.048,.164,.379,.121,0x414343)
  b.box('light',u-.994,x-.236,1.048,.016,.052,.063,0xede1b9)
  b.face(key,u,x-.151,2.308,1.238,.236,-HALF)
}

export const mouth=(d:number,lift=false)=>({k:1,d,w:lift?5.97:3.08})

// The base of each street stair is visible past the signs. Street level
// lies outside the simulation and is screened above the last risers.
export function entrance(state:Layout,b:Batch,axis:Axis,d:number,title:string,lift=false){
  const x=streetSide,u=lift?d+.832:d
  const hair=lift?0x444244:0xeae2cc,w=mouth(d,lift).w
  const tile=porcelain(b,true)
  const edge=x+4.71
  b.ribbon(tile,hair,1,(t,j)=>[b.coord(u+(t-.5)*w,edge,j*3.89),t*w/2.438,j*3.89/2.438])
  for(const k of [-1,1]){
    b.ribbon(tile,hair,1,(t,j)=>[b.coord(u+w*.5*k,x+t*4.711,j*3.89),t*4.711/2.438,j*3.89/2.438])
    b.rod('chrome',b.coord(d+k*1.292,x-.075,.994),b.coord(d+k*1.292,edge,3.737),.038,steel)
    for(let i=0;i<5;i++)b.pole('steel',d+k*1.292,x+i*1.033,.507+i*.621,.025,1.063,steel)
  }
  b.box('cement',u,x+2.351,.004,4.711,.048,w,hair)
  b.box('cement',u,x+2.351,3.891,4.711,.064,w,hair)
  for(let j=0;j<16;j++){
    const h=(j+1)*.173,v=x+.156+.291*j
    b.box('base',d,v,h/2,.302,h,2.972,0x918e86)
    b.box('steel',d,v-.132,h-.018,.051,.042,2.981,0xb4b1a8)
    if(!j)b.box('paint',d,v-.068,h+.006,.068,.012,2.944,0xe8b239)
  }
  if(lift){
    elevator(b,d+2.704,x+.038)
    b.box('cement',d+1.544,x+2.353,1.743,4.702,3.486,.137,0x625d53)
    b.box('cement',d-1.82,x+2.353,1.743,4.702,3.486,.648,0x625d53)
    state.blocks.push(box(axis,d+1.695,d+3.709,x-.171,x+.15))
  }
  for(const v of [1.873,3.212]){
    b.box('column',d,x+v,3.725,.272,.152,2.819,0x3e3b38)
    b.box('light',d,x+v,3.631,.208,.046,2.717,0xf2f2ee)
  }
  b.box('column',d,x-.289,2.445,.092,.447,2.707,0x222424)
  b.face(wayfinding(b,'Exit '+title),d,x-.343,2.445,2.677,.414,-HALF)
  for(const k of [-1,1])b.box('steel',d+1.137*k,x-.281,2.787,.042,.406,.033,steel)
}

export function entryArrow(b:Batch,bond:boolean){
  return plate(b,'hoyt-street-'+(bond?'bond':'hoyt'),1128,184,(p,w,h)=>{
    p.fillStyle='#0e1012';p.fillRect(0,0,w,h)
    arrow(p,84,91,64)
    p.fillStyle=red;p.fillRect(168,0,285,h)
    label(p,'Exit',178,92,153,263)
    label(p,'Schermerhorn St',475,51,76,625)
    label(p,bond?'& Bond St':'& Hoyt St',475,132,76,625)
  })
}

export function district(b:Batch,d:number,x:number){
  const key=plate(b,'hoyt-district',951,167,(p,w,h)=>{
    p.fillStyle='#122d48';p.fillRect(0,0,w,h)
    label(p,'NYPD',28,86,101,263)
    label(p,'Transit District 30',329,84,66,591)
  })
  serviceDoor(b,d,x,-1,true)
  b.box('paint',d,x-.076,2.407,.085,.4,2.296,0x1b3346)
  b.face(key,d,x-.127,2.407,2.268,.383,-HALF)
  for(const k of [-1,1]){
    const v=d+2.069*k
    b.box('steel',v,x-.052,1.496,.083,1.214,1.976,steel)
    b.box('rubber',v,x-.106,1.494,.052,1.091,1.838,0x395259)
    for(let i=-4;i<=4;i++)b.box('column',v+.196*i,x-.145,1.513,.032,1.094,.029,0x373c3d)
    b.box('paint',v,x-.174,1.241,.024,.081,1.905,0x153764)
  }
}
