import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {type Batch,PI,HALF,random} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {drawMtaLogo} from '../nyc-brand.ts'
import {label,plate} from './union-signs.ts'

type Ctx=CanvasRenderingContext2D
const box=new T.BoxGeometry(),face=new T.PlaneGeometry()
const cylinder=new T.CylinderGeometry(.5,.5,1,12)
const iron=0x242526,bolt=0x726d61,steel=0xb9b9b6,black=0x141618

// Local X runs across the fixture, +Z faces the rider. All parts share a
// rigid frame on a curved platform, including the screws and the armrests.
function fixture(b:Batch,d:number,x:number,f:number,s:number,end=false){
  const yaw=end?(s>0?0:PI):-s*HALF
  const body=new T.Matrix4().makeRotationY(b.frame(d).yaw+yaw)
  body.setPosition(b.coord(d,x,f))
  const item=new T.Matrix4(),rot=new T.Euler(),scale=new T.Vector3()
  return (geometry:T.BufferGeometry,key:string,u:number,y:number,z:number,
          w=1,h=1,depth=1,color=0xffffff,rx=0,ry=0,rz=0)=>{
    item.makeRotationFromEuler(rot.set(rx,ry,rz,'YXZ'))
    item.scale(scale.set(w,h,depth))
    item.setPosition(u,y,z)
    b.add(geometry,key,item.premultiply(body),color)
  }
}

function finish(b:Batch,key:string,w:number,h:number,paint:(p:Ctx,w:number,h:number)=>void,
                roughness:number,metalness:number){
  b.ownSign(key)
  if(!b.kit.has(key)){
    const map=b.kit.keep(canvasMap(w,h,paint))
    b.kit.set(key,new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.0014,roughness,metalness}))
  }
  return key
}

// Slabs on older island seats are solid lumber with a weathered front
// edge, closed end panels and four low dividers. The newer variant at
// 28 St has a thinner laminated seat and looped flat steel arms.
const seat=new RoundedBoxGeometry(2.47,.076,.529,1,.015)
const back=new RoundedBoxGeometry(2.413,.301,.086,1,.011)
const side=new RoundedBoxGeometry(.068,.302,.533,1,.012)
const divide=new RoundedBoxGeometry(.044,.145,.434,1,.019)
const arm=new RoundedBoxGeometry(.049,.023,.396,1,.007)

function grain(p:Ctx,w:number,h:number,modern:boolean){
  const rng=random(1311)
  p.fillStyle='#b38052';p.fillRect(0,0,w,h)
  const knots=Array.from({length:5},()=>[w*rng(),h*rng(),rng()*6+2])
  for(let i=0;i<h*4;i++){
    const y=i/4,phase=rng()*7
    p.strokeStyle=i%3?'#301c104b':'#f4cf8747'
    p.lineWidth=.24+rng()*.91
    p.beginPath()
    for(let u=0;u<=w;u+=9){
      let v=y+.89*Math.sin(u*.013+phase)+1.14*Math.sin(u*.021+y*.043)
      for(const [x,k,r] of knots){
        const d=(u-x)**2/2700+(y-k)**2/110
        if(d<7)v+=Math.sign(y-k)*r*Math.exp(-d)
      }
      if(!u)p.moveTo(0,v)
      else p.lineTo(u,v)
    }
    p.stroke()
  }
  for(const [x,y,r] of knots)for(let j=0;j<7;j++){
    p.beginPath();p.ellipse(x,y,2.3*r+j*2,r+j*.68,0,0,2*PI)
    if(!j){p.fillStyle='#4f301b8e';p.fill()}
    p.strokeStyle='#4d2f1f57';p.lineWidth=.82;p.stroke()
  }
  // Irregular strips where the varnish has dulled or worn through.
  for(let i=0;i<210;i++){
    const u=w*rng(),v=h*rng(),span=7+83*rng()
    p.fillStyle=i%3?'#2b211c12':'#ebd8ab27'
    for(let j=0;j<16;j++)p.fillRect(u+rng()*span,v+rng()*10,rng()*span,rng()*3+.5)
  }
  for(let i=0;i<2400;i++){
    p.fillStyle=i%3?'#3b231d36':'#ecce955e'
    p.fillRect(w*rng(),h*rng(),1+rng()*25,.3+rng())
  }
  for(const v of [0,h-9])for(let i=0;i<270;i++){
    p.fillStyle=i%3?'#342e2436':'#fce1b53e'
    p.fillRect(w*rng(),v+rng()*8,4+rng()*47,1+rng()*2)
  }
  if(modern){
    p.fillStyle='#bc83538c';p.fillRect(0,0,w,h)
  }
}

export function woodBench(b:Batch,d:number,x:number,f:number,s:number){
  const add=fixture(b,d,x,f,s)
  const modern=b.course.nearestScenery(d).nyc?.id==='633'
  const wood=finish(b,modern?'nyc-laminated-oak':'nyc-varnished-oak',1024,224,
    (p,w,h)=>grain(p,w,h,modern),modern?.42:.52,.018)
  const honey=modern?0xffedd8:0xe1cbb3
  add(seat,wood,0,.421,.016,1,modern?.78:1,1,honey)
  add(back,wood,0,.676,-.228,modern?1.02:1,modern?.92:1,1,modern?0xf6e7d9:0xd5c2ad,-.124)
  add(box,'column',0,.366,0,2.346,.042,.354,iron)
  for(const k of [-1,1]){
    const u=k*.936
    add(box,'column',u,.413,-.263,.066,.706,.043,iron,-.083)
    add(box,'column',u,.029,.009,.155,.058,.506,iron)
    add(box,'steel',u,.345,0,.125,.058,.502,bolt)
    if(modern){
      add(box,'column',u,.19,.041,.068,.321,.095,iron)
      add(box,'column',u,.186,-.092,.06,.40,.042,iron,-.727)
    }else{
      add(box,wood,u,.19,-.001,.088,.325,.465,0xa09a93)
      add(side,wood,k*1.201,.563,.009,1,1,1,0xb0a597)
      for(const v of [-.169,.184]){
        add(cylinder,'steel',k*1.237,.44,v,.019,.007,.019,bolt,0,0,HALF)
        add(cylinder,'steel',u,.059,v,.027,.01,.027,iron)
      }
    }
    for(const y of [.59,.779])add(cylinder,'steel',u,y,-.179-(y-.676)*.124,.023,.008,.023,bolt,HALF)
  }
  for(let j=0;j<=5;j++){
    const u=(j-2.5)*.478
    if(modern){
      const h=j===0||j===5?.653:.584
      for(const v of [.465,h])add(arm,'column',u,v,.025,1,1,1,iron)
      for(const v of [-.164,.216])add(box,'column',u,(h+.465)/2,v,.049,h-.465,.019,iron)
    }else if(j>0&&j<5){
      add(divide,wood,u,.528,.023,1,1,1,0xc5ad95)
      add(cylinder,'steel',u,.601,.152,.015,.004,.015,bolt)
    }
  }
  b.face('shadow',d,x,f+.017,1.27,3.11,0,0xffffff,-HALF)
}

// A single spun shell with a recessed throat and rolled upper lip. Project
// both decals in the cylindrical UVs so they wrap right around the drum.
const drum=(()=>{
  const shape=[
    [.218,.009],[.24,.011],[.254,.03],[.256,.051],[.256,.655],[.254,.67],
    [.246,.68],[.226,.684],[.226,.711],[.25,.715],[.257,.723],[.26,.733],
    [.26,.934],[.256,.956],[.245,.977],[.227,.996],[.198,1.011],[.17,1.019],
    [.148,1.019],[.139,1.017],[.129,1.007],[.126,.996],[.126,.91]
  ]
  const g=new T.LatheGeometry(shape.map(([x,y])=>new T.Vector2(x,y)),26,-HALF)
  const {position,uv}=g.attributes
  for(let i=0;i<position.count;i++)uv.setY(i,position.getY(i)/1.02)
  return g
})()
const link=new T.TorusGeometry(.011,.0025,4,8)

function decal(p:Ctx,x:number,green:string){
  p.save();p.translate(x,0)
  p.fillStyle='#25282b';p.fillRect(-172,390,344,459)
  p.fillStyle='#090b0e';p.fillRect(-161,92,322,192)
  label(p,'Litter',0,150,52,211,'#f5f6f5','center')
  label(p,'Stops Here',0,215,52,286,'#f5f6f5','center')
  p.fillStyle=green;p.strokeStyle=green;p.lineWidth=16
  p.lineJoin=p.lineCap='round'
  for(const k of [-1,1]){
    p.save();p.scale(k,1)
    p.beginPath();p.arc(101,442,19,0,PI*2);p.fill()
    p.fillRect(84,469,36,82)
    p.stroke(new Path2D('M42 478L72 491L91 476L121 476V555M91 545V611M110 545V611'))
    if(k<0)p.fillRect(78,515,49,47)
    p.restore()
  }
  p.lineWidth=6;p.strokeStyle='#b3b7ba'
  p.stroke(new Path2D('M-18 495H-36L-31 610H31L36 495H16'))
  p.fillStyle='#f1f1ef'
  p.fill(new Path2D('M-12 478l18 -5 5 19 -17 6ZM4 520l12 12 -19 20 -12 -11ZM5 585l19 -10 5 14 -18 11ZM-21 571l19 5 -4 18 -18 -5Z'))
  for(let k=0;k<3;k++){
    p.save();p.translate(0,667);p.rotate(k*2*PI/3)
    p.fillStyle=green;p.fill(new Path2D('M-27 -27L-22 -37H19L27 -24H38L24 -7L4 -24H13L11 -27Z'))
    p.restore()
  }
  label(p,'You Can It.',0,735,32,286,'#f1f1ee','center')
  label(p,'We Recycle It!',0,772,32,286,green,'center')
  drawMtaLogo(p,142,815,17)
  p.restore()
}

function drumPaint(p:Ctx,w:number,h:number){
  p.fillStyle='#171b1e';p.fillRect(0,0,w,h)
  for(const x of [.25,.75])decal(p,x*w,'#8dda62')
  const rng=random(516)
  for(let j=0;j<6700;j++){
    const x=w*rng(),edge=j%4===0
    const y=edge?h-22-rng()*58:h*rng()
    p.fillStyle=j%3?'#aea1982e':'#06080975'
    p.fillRect(x,y,1+rng()*(edge?9:2),1+rng()*4)
  }
  for(let i=0;i<125;i++){
    const x=w*rng(),y=h*rng()
    p.strokeStyle=i%3?'#e2e2de33':'#ca976522';p.lineWidth=.85
    p.beginPath();p.moveTo(x,y);p.lineTo(x-7+rng()*24,y+16*rng());p.stroke()
  }
}

export function litterBin(b:Batch,d:number,x:number,f:number){
  const key=finish(b,'nyc-litter',1536,980,drumPaint,.375,.255)
  b.place(drum,key,d,x,f,1,1,1)
  b.pole('rubber',d,x,f+.837,.128,.151,0x050606)
  b.pole('steel',d,x,f+.696,.227,.017,0x575856)
  b.pole('rubber',d,x,f+.009,.233,.018,black)
  b.box('steel',d,x+.254,f+.672,.037,.07,.065,0x58595c)
  for(let i=0;i<7;i++)b.place(link,'steel',d,x+.262,f+.644-i*.021,1,1.36,1,0x656562,i%2?HALF:0)
  b.face('shadow',d,x,f+.018,1.13,1.13,0,0xffffff,-HALF)
}

// Antenna's half-cylinder has a flat back for a post or a wall. The front
// returns to the flat control recess at both ends of the opening. Keep the
// two lips as geometry so the controls remain inset in profile.
function shroud(upper:boolean,bottom=.064){
  const points:number[]=[],faces:number[]=[],n=20
  for(let i=0;i<=n;i++){
    const a=PI*i/n-HALF,x=.098*Math.sin(a),z=.098*Math.cos(a)
    const edge=upper?1.24:.82,k=upper?1:-1
    const h=edge+k*z*1.066
    points.push(x,upper?1.492:bottom,z,x,h,z,x,h-k*.004,z*.94,x,edge,.001)
    if(!i)continue
    for(let j=0;j<3;j++){
      const u=(i-1)*4+j
      if(upper)faces.push(u,u+1,u+4,u+1,u+5,u+4)
      else faces.push(u,u+4,u+1,u+1,u+4,u+5)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setIndex(faces);g.computeVertexNormals()
  return g
}
const upper=shroud(true),lower=shroud(false),wallLower=shroud(false,.521)
const lens=new T.CylinderGeometry(.099,.099,.632,24,1,true,-HALF,PI)
const trim=new T.CylinderGeometry(.1,.1,1,24,1,false,-HALF,PI)
const shell='nyc-help-beacon'

function beacon(b:Batch){
  b.ownSign(shell)
  if(!b.kit.has(shell)){
    b.kit.sign(shell,canvasMap(496,1000,(p,w,h)=>{
      const light=p.createLinearGradient(0,0,w,0)
      light.addColorStop(0,'#2672d9');light.addColorStop(.14,'#29adf1')
      light.addColorStop(.475,'#25ccfb');light.addColorStop(.504,'#69dcfe')
      light.addColorStop(.545,'#24cafa');light.addColorStop(.86,'#29adf1')
      light.addColorStop(1,'#2672d9')
      p.fillStyle=light;p.fillRect(0,0,w,h)
      for(const x of [w*.26,w*.74]){
        drawMtaLogo(p,x,153,98)
        label(p,'Help',x,770,94,201,'#14347a','center')
        label(p,'Point',x,865,94,208,'#14347a','center')
      }
      p.fillStyle='#a1ecff80';p.fillRect(34,0,6,h);p.fillRect(w-28,0,6,h)
    }),1.18)
  }
  return shell
}

function hearing(b:Batch){
  return plate(b,'nyc-hearing-loop',136,136,(p,w,h)=>{
    p.fillStyle='#23509c';p.fillRect(0,0,w,h)
    p.strokeStyle='#fff';p.lineWidth=7
    p.stroke(new Path2D('M26 69C21 -5 116 -2 96 54C92 67 76 73 75 93C75 116 45 126 40 103M39 54Q48 21 76 41M14 126L122 10'))
    label(p,'T',108,99,42,33,'#fff','center')
  })
}

function controls(p:Ctx,w:number,h:number){
  p.fillStyle='#15161a';p.fillRect(0,0,w,h)
  for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++){
    if(i*i+j*j>45)continue
    const x=w/2+i*13+(j%2)*6,y=138+11.3*j
    p.fillStyle='#434448';p.beginPath();p.arc(x,y+1,4.8,0,2*PI);p.fill()
    p.fillStyle='#070808';p.beginPath();p.arc(x,y,4.5,0,2*PI);p.fill()
  }
  // Uncontracted Braille, dots 1–3 down the left and 4–6 on the right.
  const dots:Record<string,string>={
    E:'15',M:'134',R:'1235',G:'1245',N:'1345',C:'14',Y:'13456',I:'24',F:'124',O:'135',A:'1',T:'2345'
  }
  for(const [text,y] of [['EMERGENCY',306],['INFORMATION',569]] as const){
    p.fillStyle='#29292a';p.fillRect(31,y-40,w-62,94)
    p.fillStyle='#090b0f';p.fillRect(34,y-39,w-68,89)
    label(p,text,w/2,y,42,w-81,'#f2f3ee','center',500)
    for(const [i,c] of Array.from(text).entries())for(const n of dots[c]){
      const x=w/2+(i-text.length/2)*15
      const dot=Number(n)-1,u=x+(dot>2?6:0),v=y+27+(dot%3)*6
      p.fillStyle='#aaa9a4';p.beginPath();p.arc(u,v,2.25,0,PI*2);p.fill()
    }
  }
  for(const x of [21,w-21])for(const y of [20,h-20]){
    p.fillStyle='#424347';p.beginPath();p.arc(x,y,7,0,PI*2);p.fill()
    p.fillStyle='#101214';p.fillRect(x-5,y-1,10,2)
  }
  p.fillStyle='#080809';p.fillRect(w/2-19,h-42,38,7)
}

export function helpPoint(b:Batch,d:number,x:number,f:number,s:number,mounted?:'wall'|'end'){
  const add=fixture(b,d,x,f,s,mounted==='end')
  // Keep the buttons and beacon at the same heights on both versions.
  // Wall units end at the bottom of the 1.645 m case, above the skirting.
  if(mounted){
    add(box,'steel',0,1.32,-.024,.195,1.63,.048,steel)
    add(trim,'steel',0,.514,0,1,.018,1,steel)
    for(const h of [.644,1.508])add(box,'column',0,h,-.073,.168,.106,.066,iron)
  }else{
    add(box,'steel',0,1.1,-.042,.195,2.07,.084,steel)
    add(box,'column',0,.039,-.048,.224,.078,.118,iron)
    add(trim,'steel',0,.046,0,1.132,.092,1.13,0x737475)
    for(const k of [-1,1])add(cylinder,'steel',k*.075,.09,.046,.022,.013,.022,bolt)
    b.face('shadow',d,x,f+.014,.66,.64,0,0xffffff,-HALF)
  }
  for(const shape of [upper,mounted?wallLower:lower])add(shape,'steel',0,0,0,1,1,1,steel)
  add(face,hearing(b),0,1.41,.099,.058,.058)
  add(lens,beacon(b),0,1.808,0)
  add(trim,'steel',0,2.134,0,1,.032,1,steel)
  add(trim,'steel',0,1.492,0,1,.012,1,steel)
  add(box,'rubber',0,1.03,.001,.194,.429,.009,black)
  add(face,plate(b,'nyc-help-controls',384,832,controls),0,1.03,.007,.192,.422)
  for(const k of [0,1]){
    const h=1.241-(438+k*263)*.422/832
    add(cylinder,'rubber',0,h,.012,.058,.017,.058,black,HALF)
    add(cylinder,'steel',0,h,.021,.051,.012,.051,0x53555c,HALF)
    add(cylinder,'paint',0,h,.029,.045,.012,.045,k?0x00835f:0xd53927,HALF)
    add(cylinder,'paint',0,h,.037,.039,.006,.039,k?0x086840:0xae2a1a,HALF)
  }
}
