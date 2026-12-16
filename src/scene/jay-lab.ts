// Physical features from the Accessible Station Lab in the Willoughby
// mezzanine. The guide branches follow the simulator's actual stair lips.
import {HALF,type Batch,type ProfilePoint} from './geometry.ts'
import {street,type Axis,type Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {plate} from './union-signs.ts'
import {dot,label} from './nyc-sign-graphics.ts'
import {studies} from './jay-ceramic.ts'

function relief(b:Batch){
  // The angled map is oriented to the customer, with north at left.
  return plate(b,'jay-relief',1072,536,(p,w,h)=>{
    const black='#282827'
    p.fillStyle='#f0eadc';p.fillRect(0,0,w,h)
    label(p,'JAY ST – METROTECH · WILLOUGHBY ST MEZZANINE',646,30,21,777,black,'center')
    label(p,'MAP KEY',114,31,18,175,black,'center')
    p.fillStyle=black;p.fillRect(212,0,4,h)
    p.strokeStyle=black;p.lineWidth=5
    p.stroke(new Path2D('M323 226H419V250H486V127Q451 115 486 94V63H552V227H637V248H865V227H952V190H996V379H952V352H865V331H637V352H552V458H285V427H490V351H419V328H323Z'))
    p.strokeStyle='#777763';p.lineWidth=3
    p.stroke(new Path2D('M335 244L397 287H520V111M520 287V433H314M397 287L335 314M397 287H925'))
    for(const [x,y] of [[462,239],[462,343],[512,193],[533,385]]){
      p.strokeStyle=black;p.strokeRect(x-10,y-10,20,20)
      label(p,'E',x,y,16,15,black,'center')
    }
    for(const x of [352,620,730,844])for(const y of [240,339]){
      p.fillStyle=black
      for(let i=-2;i<=2;i++)p.fillRect(x+i*5,y-11,2,22)
    }
    for(let i=0;i<8;i++){
      dot(p,937,249+i*12,4,black)
      dot(p,483+i*10,318,3,black)
    }
    for(const [title,x,y] of [['A C F Manhattan',736,216],['A C F Brooklyn',736,374],
      ['R trains',609,104],['Jay Street',420,488],['Fulton St',926,160]] as const)
      label(p,title,x,y,14,179,black,'center')
    const key=['You are here','Raised path','Stairway','Turnstiles','Elevator','Escalator','Restrooms','Street']
    for(const [i,title] of key.entries()){
      const y=79+i*55
      dot(p,27,y,6,black)
      label(p,title,47,y,16,154,black)
      for(let j=0;j<6;j++)dot(p,53+j*9,y+15,1.42,'#998f74')
    }
    dot(p,497,224,10,'#5c6877')
  })
}

function guide(b:Batch,a:number,z:number,x:number){
  const field:ProfilePoint[]=[[x-.154,.011,.61],[x-.147,.014,.81]]
  for(let i=0;i<4;i++){
    const u=x+(i-1.5)*.071
    field.push([u-.021,.014,.72],[u-.016,.021,.92],[u+.016,.021,1.155],[u+.021,.014,.77])
  }
  field.push([x+.147,.014,.81],[x+.154,.011,.61])
  b.sweep('paint',a,z,field,0x619bd0)
  for(let d=a+.3048;d<z;d+=.3048)b.box('base',d,x,.018,.292,.009,.005,0x48667a)
}

function decision(b:Batch,d:number,x:number){
  b.box('paint',d,x,.017,.408,.017,.408,0x558abd)
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)
    b.pole('paint',d+i*.073,x+j*.073,.026,.015,.009,0x72aede)
}

export function guidance(state:Layout,b:Batch,axis:Axis,west:number,east:number){
  const d=-26.287
  run(state,b,street(axis.h),()=>{
    guide(b,west,east-.88,-d)
    guide(b,-6.127,6.127,10.117)
  })
  run(state,b,axis,()=>{
    for(const x of [-6.127,6.127]){
      guide(b,-33.412,-20.706,x)
      guide(b,-10.117,-8.644,x)
      decision(b,d,x)
      decision(b,-10.117,x)
    }
    guide(b,d,-10.117,0)
    decision(b,d,0)
    decision(b,-10.117,0)
    // Powder-coated, tilted housing with a fine metal lip around the
    // high-contrast relief. It occupies a real recess against the wall.
    const v=-22.74,x=east-.231,tilt=-.454
    guide(b,d,v,east-.88)
    decision(b,d,east-.88)
    decision(b,v,east-.88)
    state.blocks.push(box(axis,v-.842,v+.842,east-.45,east))
    b.box('steel',v,east-.017,1.291,.033,.821,1.59,0xd4d1c6)
    b.box('base',v,x,1.38,1.712,.875,.07,0x686052,-HALF,tilt)
    b.face(relief(b),v,x-.042,1.403,1.659,.827,-HALF,0xffffff,tilt)
    for(const k of [-1,1]){
      const u=v+k*.754
      b.rod('steel',b.coord(u,east-.031,.891),b.coord(u,east-.327,1.059),.026,0xbdb9a8,.064)
    }
  })
}

export function restrooms(b:Batch,wall:number){
  for(const s of [-1,1]){
    const x=s*2.988
    const name=s===1?'Women’s':'Men’s'
    const sign=plate(b,'jay-restroom-'+s,224,331,(p,w,h)=>{
      p.fillStyle='#171a1d';p.fillRect(0,0,w,h)
      dot(p,w/2,43,17,'#fefdfa')
      p.fillStyle='#fefdfa'
      p.fillRect(92,65,40,64)
      if(s===1)p.fill(new Path2D('M72 135L112 68L152 135Z'))
      for(const k of [-1,1])p.fillRect(105+k*13,122,13,41)
      label(p,name,w/2,204,31,w-24,'#fefdfa','center')
      label(p,'Restroom',w/2,244,32,w-24,'#fefdfa','center')
    })
    b.box('steel',wall-.057,x,1.153,1.318,2.306,.114,0x838077)
    b.box('paint',wall-.115,x,1.11,1.207,2.202,.012,0xbcb59f)
    b.box('base',wall-.121,x,.438,.771,.417,.018,0x423e38)
    for(let i=0;i<9;i++)b.box('steel',wall-.134,x,.284+i*.038,.711,.012,.024,0x5b5851)
    b.box('steel',wall-.153,x+s*.472,1.055,.155,.037,.061,0xb0afad)
    b.face(sign,wall-.131,x,1.671,.31,.458,0)
  }
  b.box('steel',wall-.071,0,1.194,3.955,2.388,.142,0x777672)
  b.face(studies(b),wall-.148,0,1.166,3.793,2.196,0)
}
