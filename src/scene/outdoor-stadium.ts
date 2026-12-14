// NYC Buildings BIN 2114490. Simplified street perimeter, clockwise from
// the northwest. u points toward Woodlawn and v east from the middle track.
// Keep this rigid; the railway curves away beyond the north platform end.
import {ExtrudeGeometry,Matrix4,MeshStandardMaterial,Shape,Vector3} from 'three'
import type {BayContext} from './nyc-bay.ts'
import {canvasMap} from './materials.ts'
import {axis,type Axis,member} from './outdoor-frame.ts'
import {concourse} from './outdoor-concourse.ts'
import {directions} from './outdoor-members.ts'

const footprint=[
  [270.19,-177.23],[269.87,-62.55],[248.02,-62.19],[247.88,-35.78],[237.59,-35.64],
  [220.81,-20.49],[220.59,-13.2],[49.3,-12.03],[35.17,-37],[31.9,-35.85],[24.76,-55.88],
  [28.63,-57.41],[24.18,-97.14],[27.77,-173.2],[38.71,-201.31],[49.38,-213.99],[46.48,-217.68],
  [66.32,-233.49],[71.32,-227.24],[87.69,-233.91],[113.37,-233.71],[241.71,-201.76],[244.97,-204.96]
]
const stone=0xcdc4b3,chamfer=0xe4dbc8,taupe=0xac9e8c,joint=0x988f7e,basalt=0x887f71
const window=0x43515b,spandrel=0x242b30,anodized=0xaeb1af,dark=0x232c31,silver=0xe4e1d9
const up=new Vector3(0,1,0)
const arch=(()=>{
  const q=new Shape()
  q.moveTo(-2,0);q.lineTo(-1.28,0);q.lineTo(-1.28,13.4)
  q.absarc(0,13.4,1.28,Math.PI,0,true)
  q.lineTo(1.28,0);q.lineTo(2,0);q.lineTo(2,15.31);q.lineTo(-2,15.31);q.closePath()
  return new ExtrudeGeometry(q,{depth:.429,bevelEnabled:false,curveSegments:10})
})()

// Cutout lettering. The light and dark bevels follow the strokes rather
// than placing a solid rectangular label over the limestone face.
function letters(a:Axis,gate=0){
  const {b}=a,key='outdoor-yankee-'+(gate||'stadium')
  if(!b.kit.has(key)){
    const map=b.kit.keep(canvasMap(gate?1024:2048,192,(p,w,h)=>{
      p.textBaseline='middle';p.textAlign='center'
      p.font=gate?'bold 152px Arial, sans-serif':'bold 174px Georgia, serif'
      const text=gate?'G A T E  '+gate:'YANKEE STADIUM'
      p.fillStyle=gate?'#10151c':'#59452d';p.fillText(text,w*.502,h*.591,w*.978)
      p.fillStyle=gate?'#eee7d3':'#f6dfa2';p.fillText(text,w*.499,h*.51,w*.978)
      p.fillStyle=gate?'#252c39':'#cca559';p.fillText(text,w*.5,h*.539,w*.978)
    }))
    b.kit.set(key,new MeshStandardMaterial({map,alphaTest:.4,metalness:.22,roughness:.46,
      emissiveMap:map,emissive:0xffffff,emissiveIntensity:.36}))
  }
  b.ownSign(key)
  return key
}

function doorway(a:Axis,d:number,count:number){
  const {box}=a
  const width=count*1.178
  box('paint',d,.543,1.896,.957,3.799,width+.31,dark)
  for(let i=0;i<count;i++){
    const u=d+(i-(count-1)/2)*1.178
    box('paint',u,1.035,1.42,.069,2.79,1.103,window)
    for(const k of directions){
      box('paint',u+k*.536,1.1,1.449,.106,2.813,.072,silver)
      box('steel',u+k*.411,1.17,1.212,.071,.424,.038,anodized)
    }
    box('paint',u,1.091,.145,.123,.29,1.093,anodized)
    box('paint',u,1.09,2.815,.125,.091,1.117,silver)
    box('paint',u,1.091,1.198,.122,.089,1.114,anodized)
  }
}

function arcade(a:Axis,d:number,w:number,gate=0,rise=0){
  const {b,box,at,sign}=a
  // At Gate 6 the 2017 survey resolves a 9.77 m entrance, a canopy
  // near 14 m and a 34.2 m parapet. Raise the doors and sill, keeping
  // the measured roofline and the upper lettering fixed.
  const floor=rise?axis(b,at(0,0,rise),at(1,0,rise)):a
  const opening=1-rise/15.31
  const width=gate?Math.min(w*.604,12.991):w-1.344
  const pitch=width/3
  const high=gate?27.513:24.957
  box('paint',d,.074,high*.5,.352,high,w,stone)
  floor.box('paint',d,.215,2.662,.278,5.329,w,taupe)
  floor.box('paint',d,.276,.523,.364,1.081,w,basalt)
  for(const k of directions){
    const u=d+k*(w+width)*.25,depth=(w-width)*.5
    box('paint',u,.44,high*.5,.623,high,depth,stone)
    for(const h of [.573,2.227,4.002,5.432,7.241,9.025,10.826,12.669,14.492,16.329,18.156,19.969,21.818,23.676])
      box('paint',u,.759,h,.035,.031,depth,joint)
    floor.box('paint',u,.513,2.723,.621,5.415,depth,taupe)
    if(gate){
      for(const t of directions)box('paint',u+t*depth*.214,.765,14.653,.056,17.693,.148,taupe)
      doorway(floor,u,2)
      floor.box('paint',u,.835,3.472,.118,1.118,2.274,dark)
    }
  }
  for(const k of [-1,0,1]){
    const u=d+k*pitch
    const matrix=new Matrix4().makeBasis(a.u.clone().negate(),up,a.v)
      .scale(new Vector3(pitch/4,opening,1)).setPosition(floor.at(u,.328,5.891))
    b.add(arch,'paint',matrix,gate?chamfer:stone)
    box('paint',u,.284,13.41+rise/2,.091,14.985-rise,pitch-.083,gate?spandrel:window)
    for(const h of [8.387,11.037,13.692,16.331,18.968])
      box('paint',u,.349,h+(21.201-h)*(1-opening),.071,.118,pitch*.651,dark)
    box('paint',u,.347,13.173+rise/2,.068,14.58-rise,.079,dark)
    floor.box('paint',u,.632,5.864,.489,.328,pitch,chamfer)
    if(!gate){
      box('paint',u,.322,22.758,.351,1.968,pitch*.766,window)
      for(let j=-1;j<=1;j++)box('paint',u+j*pitch*.27,.491,22.781,.216,2.119,.201,stone)
    }
  }
  for(const h of [5.741+rise,21.36,24.317])box('paint',d,.568,h,.593,.185,width,high>26?taupe:chamfer)
  if(gate){
    box('paint',d,.556,high-2.659,.734,5.337,width+.081,stone)
    for(let j=0;j<5;j++)box('paint',d,.952,21.409+j*.283,.207,.114,width,joint)
    box('paint',d,.911,high,.878,.466,w+.711,chamfer)
    box('paint',d,.963,high+.271,1.385,.206,w+1.199,taupe)
    sign(letters(a),d,1.011,24.971,15.832,1.68,1,true)
    floor.box('paint',d,.083,2.51,.517,4.751,width+.041,basalt)
    // Deep overdoor slab and the free standing metal gate letters.
    const canopy=gate===6?4.1:3.819
    floor.box('paint',d,1.474,canopy,3.016,.219,width-.082,anodized)
    floor.box('paint',d,2.869,canopy+.137,.183,.154,width-.073,chamfer)
    floor.sign(letters(a,gate),d,2.801,canopy+.868,7.502,1.384,1,true)
    for(const k of directions)floor.box('paint',d+k*width*.456,2.768,canopy/2-.087,.133,canopy-.196,.139,dark)
    doorway(floor,d,8)
  }else{
    box('paint',d,.568,high,.839,.328,w,chamfer)
    floor.box('paint',d,.421,4.156,.519,.572,width,dark)
    doorway(floor,d,6)
  }
}

function frieze(a:Axis,height:number,pitch:number){
  const {b,run,at,box}=a
  const n=Math.max(1,Math.round(run/pitch))
  const width=run/n
  box('paint',run/2,-4.31,height-.317,7.83,.753,run+.09,anodized)
  box('paint',run/2,-.369,height,.54,.513,run+.09,silver)
  box('paint',run/2,-.471,height-3.104,.222,.486,run+.09,anodized)
  for(let i=0;i<n;i++){
    const d=(i+.5)*width
    for(const k of directions)member(b,'paint',at(d,-.58,height-.082),
      at(d+k*width/2,-.785,height-2.912),.348,.289,silver)
    box('paint',d,-.353,height+2.358,.394,4.679,.289,silver)
    box('paint',d,-.383,height+.271,.526,.328,width+.031,silver)
    box('paint',d,-.393,height+4.117,.405,.26,width+.034,silver)
    for(let j=0;j<8;j++){
      const u=d+width*((j+.5)/8-.5)
      box('paint',u,-.512,height+2.196,.142,3.699,.189,silver)
      box('paint',u,-.52,height+3.849,.22,.592,.498,silver)
    }
    if(i%2===0){
      b.rod('paint',at(d,-1.981,height+2.51),at(d,-1.981,height+8.593),.046,silver)
      for(let j=0;j<5;j++){
        const x=-2.062-.064*Math.sin(1.039*j),u=d-.229-j*.35
        box('paint',u,x,height+7.946-.057*j,.067,.963,.384,i%4?0x25466f:0x8a4744)
      }
    }
  }
  box('paint',run/2,-.457,height+4.572,.581,.314,run+.311,silver)
}

// Pale enclosure facing the tracks on River Avenue. Its inset vents,
// back-of-house openings and canopy have a different rhythm to Gate 6.
function river(a:Axis){
  const {box,run}=a
  box('paint',run/2,-1.837,12.8,3.487,25.6,run+.151,0xadada6)
  box('paint',run/2,-.101,3.208,.933,6.433,run+.41,basalt)
  box('paint',run/2,.127,25.427,.693,.411,run+.439,anodized)
  for(let j=0;j<18;j++){
    const u=run*(j+.5)/18,w=run/18
    box('paint',u,.127,15.978,.503,18.497,w-.053,j%2?0xbcbcb7:0xbabbb6)
    for(const h of [6.417,12.221,17.961,23.736])
      box('paint',u,.399,h,.108,.068,w,joint)
    if(j%4===2){
      box('paint',u,.537,20.876,.281,2.443,w*.571,dark)
      for(let i=0;i<5;i++)box('paint',u,.682,19.938+i*.478,.158,.146,w*.593,anodized)
      box('paint',u,.587,2.635,.227,5.292,w*.642,window)
    }
    box('paint',u,.454,5.38,.781,.639,w*.655,0x52524d)
  }
}

export function yankeeStadium(ctx:BayContext){
  const {b}=ctx,{point}=concourse(ctx,0)
  // The building survey records a 6.4 m base on a falling grade. Do not
  // inherit station ground, which lies higher than the plaza pavement.
  const origin=point(0,0,0).setY(6.4)
  const frame=axis(b,origin,point(42,0,0))
  const vertices=footprint.map(([u,v])=>frame.at(u,-v,0))
  for(const [i,p] of vertices.entries()){
    const a=axis(b,p,vertices[(i+1)%vertices.length]),{run,box}=a
    const gate=i===9?6:i===16?4:i===4?8:i===22?2:0
    const south=i>=7&&i<19
    // Deep back wall behind the colonnade. The inner return lies inside
    // the perimeter so the outer panels can sit flush above the street.
    box('paint',run/2,-4.542,12.612,8.763,25.602,run+.323,joint)
    if(i===6)river(a)
    else if(gate)arcade(a,run/2,run,gate,gate===6?3.37:0)
    else if(south&&run>11){
      const count=Math.max(1,Math.round(run/14.73)),w=run/count
      for(let j=0;j<count;j++)arcade(a,w*(j+.5),w,0,i===7||i===11?3.37:0)
    }else box('paint',run/2,-.221,12.476,.475,25.089,run+.13,stone)
    if(!south&&gate){
      box('paint',run/2,-6.119,27.103,9.063,4.328,run+3.741,0x5a6465)
      frieze(a,29.719,8.754)
    }
    if((gate&&!south)||i===6)box('paint',run/2,-6.914,31.958,.783,5.32,run+2.158,0xa3a5a1)
  }
  // The roof and its continuous frieze run behind the projecting
  // gate houses. Do not interrupt them at the ends of the limestone bays.
  const ring=[[53,-18],[38,-34],[33,-48],[31,-80],[31,-129],
    [35,-168],[45,-198],[61,-216],[92,-226],[116,-226]]
  for(let i=1;i<ring.length;i++){
    const [u,v]=ring[i-1],[d,x]=ring[i]
    const a=axis(b,frame.at(u,-v,0),frame.at(d,-x,0)),{run,box}=a
    box('paint',run/2,-3.918,27.103,7.423,4.328,run+1.377,0x5a6465)
    box('paint',run/2,-6.914,31.958,.783,5.32,run+2.158,0xa3a5a1)
    frieze(a,29.719,8.754)
  }
}
