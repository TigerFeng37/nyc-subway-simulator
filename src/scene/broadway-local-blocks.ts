// Restore the street walls where long survey rectangles would enclose
// stair mouths. Keep their original longitudinal extent and height.
import {type Batch,HALF,random} from './geometry.ts'
import type {Axis,Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {plate} from './union-signs.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {roadCar,streetSeed} from './road-fleet.ts'
import {parkedCar} from './parked-car.ts'
import {tree} from './streetscape.ts'
import type {HeightsStop} from './broadway-local-heights.ts'

function frontage(b:Batch,warm:boolean){
  return plate(b,'hamilton-row-'+warm,944,708,(p,w,h)=>{
    const r=random(warm?132:158)
    p.fillStyle=warm?'#b89f82':'#aea9a2';p.fillRect(0,0,w,h)
    for(let i=0;i<118;i++)for(let j=-1;j<48;j++){
      p.fillStyle=(warm?['#864d3c','#9e5441','#8b4233']:['#947662','#8b7466','#a38470'])[Math.floor(r()*3)]
      p.fillRect(j*20+(i%2)*10,i*6,19.18,5.57)
    }
    for(let i=0;i<7;i++)for(let j=0;j<9;j++){
      const x=48+j*105,y=i*101.2
      p.fillStyle='#523628';p.fillRect(x-28,y+19,56,67)
      p.fillStyle='#c7bba4';p.fillRect(x-25,y+16,50,66)
      p.fillStyle=r()<.68?'#27323e':'#354456';p.fillRect(x-22,y+18,44,60)
      p.fillStyle='#839293';p.fillRect(x-22,y+24,44,6)
      if(r()<.39){p.fillStyle='#b6af94';p.fillRect(x-21,y+18,42,9+26*r())}
      p.fillStyle='#aea998';p.fillRect(x-22,y+46,44,3);p.fillRect(x-1,y+18,2,60)
      p.fillStyle='#e3ceb8';p.fillRect(x-29,y+8,58,8);p.fillRect(x-28,y+81,56,4)
      if(r()<.28){
        p.fillStyle='#231b17';p.fillRect(x-19,y+69,38,17)
        p.fillStyle='#aaa99e';p.fillRect(x-19,y+66,38,16)
        for(let k=0;k<4;k++){p.fillStyle='#403b37';p.fillRect(x-16,y+69+k*3,32,1.5)}
      }
    }
    for(let i=0;i<3;i++){
      p.fillStyle=['#403326','#d9d4bb','#a2937e'][i];p.fillRect(0,5-i*2,w,3)
    }
  })
}

// A new pair of native warblers for the corner of W 157 Street.
function birds(b:Batch){
  return plate(b,'audubon-warblers',896,554,(p,w,h)=>{
    const leaf=(x:number,y:number,l:number,r:number,angle:number,c:string)=>{
      p.fillStyle=c;p.beginPath();p.ellipse(x,y,l,r,angle,0,2*Math.PI);p.fill()
    }
    p.fillStyle='#7c988b';p.fillRect(0,0,w,h)
    p.fillStyle='#d7c8a8';p.beginPath();p.arc(414,203,239,0,Math.PI*2);p.fill()
    p.strokeStyle='#453728';p.lineWidth=16
    p.beginPath();p.moveTo(0,193);p.bezierCurveTo(223,227,407,496,896,362);p.stroke()
    for(let i=0;i<22;i++)for(const k of [-1,1])
      leaf(41*i,k>0?533-i%3*31:13+i%4*10,66,16,(i%2?.63:-.66)*k,i%2?'#314f49':'#45664b')
    for(const left of [true,false]){
      p.save();p.translate(left?244:649,left?192:239);p.scale(left?1:-1,1)
      const gold=left?'#ed6a23':'#ffe35f',dark='#17212a'
      p.strokeStyle=dark;p.lineWidth=5
      for(const x of [-23,27]){
        p.beginPath();p.moveTo(x,76);p.lineTo(x-8,132);p.lineTo(x+8,141);p.stroke()
      }
      leaf(-121,54,129,19,-.47,dark)
      leaf(-111,61,117,6,-.46,'#d5d1ae')
      leaf(0,18,138,78,-.36,'#efe8d3')
      leaf(-14,-3,132,66,-.27,dark)
      leaf(75,-63,67,63,.11,dark)
      leaf(89,-15,49,71,.32,gold)
      leaf(64,-95,64,13,-.21,left?gold:'#dddcc9')
      leaf(75,-91,13,12,0,dark);leaf(78,-95,3,3,0,'#fcfceb')
      p.fillStyle=dark;p.beginPath();p.moveTo(128,-77);p.lineTo(186,-84);p.lineTo(127,-54);p.fill()
      for(let j=0;j<8;j++){
        leaf(-35-j*9,-22+j*9,83-j*2,9,-.31,j%3?'#414c52':'#a6aeb0')
        leaf(13-j*12,44+j*4,17,4,-.73,dark)
      }
      leaf(-45,16,44,7,-.44,'#fcfaf0');leaf(-4,-12,33,7,-.61,'#e5dfd0')
      p.restore()
    }
  })
}

export function broadwayBlock(state:Layout,b:Batch,axis:Axis,near:number,far:number,front:number,rear:number,h:number,mural=false){
  const d=(near+far)*.5,x=(front+rear)*.5,l=Math.abs(far-near),w=Math.abs(rear-front)
  const k=Math.sign(near),s=Math.sign(front),tone=mural?0x95816f:0x945946
  state.blocks.push(box(axis,near,far,front,rear))
  const key=frontage(b,!mural)
  b.box('base',d,x,h/2-.052,w,h+.14,l,tone)
  b.face(key,d,front-s*.022,(h+3.3)/2,l,h-3.3,-s*HALF)
  flushPanel(b,key,near,x,(h+3.3)/2,w,h-3.3,-k*.029)
  b.box('stone',d,x,h+.13,w+.474,.388,l+.458,0xada593)
  b.box('stone',d,x,3.713,w+.44,.295,l+.452,0xe1cee0)
  for(let j=0;j<4;j++){
    const t=near+k*(j+.5)*l/4
    b.box('base',t,front-s*.11,1.688,.167,3.311,l/4-.23,0x263a42)
    for(const u of [-1,0,1])b.box('steel',t+u*l/12,front-s*.241,1.668,.122,3.24,.086,0x816c58)
    b.box('base',t,front-s*.353,3.053,.76,.707,l/4-.29,j%2?0x355753:0x782e28)
    b.box('base',t,front-s*.861,3.46,1.78,.073,l/4-.29,0xa99e94,0,0,s*.148)
  }
  if(mural){
    b.box('cement',near-k*.08,x,7.22,w-.12,13.938,.114,0xb5a289)
    flushPanel(b,birds(b),near,x,6.679,17.31,10.701,-k*.154)
    return
  }
  // Iron fire escapes running down the two west-side tenements.
  for(let j=0;j<5;j++){
    const v=4.19+j*3.387,t=d+(j%2?2.287:0)
    b.box('column',t,front-s*.876,v,1.738,.121,5.76,0x373830)
    b.box('column',t,front-s*1.673,v+1.117,.054,.062,5.76,0x2f2a26)
    for(let i=0;i<20;i++)b.box('column',t+i*.292-2.731,front-s*1.673,v+.561,.031,1.121,.04,0x3d3835)
    if(j<4)b.box('column',d+1.034,front-s*.965,v+1.694,.731,.1,4.346,0x333333,0,j%2?-.894:.894)
  }
}

function banquet(b:Batch){
  // 3534 Broadway. A low two-story hall on the southeast corner.
  const x=41.491,d=-16.862
  b.box('stone',d,x,4.611,29.719,9.442,.729,0xb4a17e)
  for(let j=0;j<12;j++){
    const u=x-13.218+j*2.407
    b.box('base',d+.41,u,5.579,2.086,2.816,.196,0x393e42)
    b.box('base',d+.416,u,1.79,2.091,3.262,.171,0x1a2f36)
    b.box('steel',d+.55,u,5.579,.07,2.813,.089,0xaaa69f)
  }
  const key=plate(b,'3534-broadway',792,168,(p,w,h)=>{
    p.fillStyle='#272320';p.fillRect(0,0,w,h)
    p.fillStyle='#f5e0b2';p.textAlign='center';p.font='bold 70px Georgia'
    p.fillText('GRAND SLAM',w/2,76,w-52)
    p.font='bold 59px Georgia';p.fillText('BANQUET HALL',w/2,147,w-49)
  })
  b.box('base',d+.584,x,8.451,16.149,3.01,.267,0x252321)
  flushPanel(b,key,d,x,8.451,15.994,2.932,.731)
}

export function streetside(state:Layout,b:Batch,axis:Axis,id:HeightsStop){
  const rng=random(Number(id)*1197)
  run(state,b,axis,()=>{
    if(id==='115'){
      broadwayBlock(state,b,axis,7.9,34.5,-23.831,-52.4,20.7)
      broadwayBlock(state,b,axis,-14.2,-41.7,-30.612,-52.6,22.6)
    }
    if(id==='114')banquet(b)
    if(id==='113')broadwayBlock(state,b,axis,-12.773,-34,27.4,58.1,38.2,true)
    for(const k of [-1,1]){
      // Keep parked vehicles and their broad contact-shadow planes clear
      // of the more tightly set curbside stair openings on the west.
      const stalls=k<0&&id!=='113'?[-33.717,-26.414,24.344,31.33]:[-19.32,-12.85,11.61,18.536]
      for(const d of stalls){
        const {kind,paint,variation}=roadCar(streetSeed(d,k*Number(id)),'local')
        parkedCar(b,d,12.742*k,-.129,b.frame(d).yaw+(k<0?Math.PI:0),paint,kind,variation,true)
      }
      const d=k>0?-13.18:12.706
      b.pole('steel',d,14.344*k,4.296,.082,8.611,0x8c908c)
      b.rod('steel',b.coord(d,14.344*k,7.458),b.coord(d,11.984*k,8.567),.062,0x939690)
      b.box('steel',d,11.96*k,8.577,4.995,.091,.107,0x8e8981)
      b.box('steel',d,9.547*k,8.534,.945,.173,.424,0x888d85)
      b.box('light',d,9.547*k,8.418,.713,.06,.337,0xfff0ce)
      state.blocks.push(box(axis,d-.113,d+.113,k*14.199,k*14.49))
    }
    if(b.kit.has('cityTree'))for(const d of [-27,-17,15.2,24,34]){
      const p=b.coord(d,0,-.028)
      tree(b,p.x,p.y,p.z,6+rng()*3.13,rng,'mid',5.333)
    }
  })
}
