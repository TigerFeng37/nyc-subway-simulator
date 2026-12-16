// Details that belong to the Westchester's platforms rather than the
// five different entrance houses. The skyline drawing is an original
// frieze evoking the older cityscape screens at Gun Hill and Morris Park.
import {HALF,PI,type Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {plate,crewDoor} from './union-signs.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {concourse} from './outdoor-concourse.ts'

const iron=0x39584e
function skyline(b:Batch,part:number){
  return plate(b,'westchester-city-'+part,448,279,(p,w,h)=>{
    p.fillStyle='#ded8bb';p.fillRect(0,0,w,h)
    const colors=['#85866f','#a1a394','#969683','#848f88','#6a7d78']
    for(let j=0;j<11;j++){
      const i=(j+11*part)%17
      const x=j*43-16,y=89+61*Math.cos(i*39)+29*Math.sin(i*22)
      p.fillStyle=colors[i%5];p.fillRect(x,y,42,h-y)
      if(i%4===0){
        p.fillRect(x+4,y-9,35,11);p.fillRect(x+9,y-18,24,11)
        p.fillRect(x+19,y-32,3,23)
      }
      p.fillStyle='#d5cfad'
      for(let row=y+7;row<h;row+=13)for(let v=5;v<39;v+=9)if((v+Math.round(row))%5)
        p.fillRect(x+v,row,4,7)
    }
    p.fillStyle='#4f675f';p.fillRect(0,217,w,62)
    p.strokeStyle='#687e70';p.lineWidth=2.7
    p.beginPath();p.moveTo(0,181);p.quadraticCurveTo(224,248,448,181);p.stroke()
    for(let j=0;j<=24;j++){
      const t=j/24,h=181+134*t*(1-t)
      p.fillRect(t*w,h,2,226-h)
    }
    p.fillStyle='#aea791';p.fillRect(0,239,w,8)
  })
}
export function cityscape(ctx:BayContext,d:number,x:number,s:number,w:number,i:number){
  const {id,b,f}=ctx
  if(id!=='503'&&id!=='505')return
  if((d-ctx.deck.d)*ctx.north>(id==='503'?29.35:21.6))return
  b.face(skyline(b,i%5),d,x+s*.029,f+1.598,w-.122,1.197,s*HALF)
  for(const h of [1.004,2.194])b.box('paint',d,x+s*.038,f+h,.031,.049,w-.037,iron)
}

export function parkwayWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b}=ctx
  const skin=exteriorSkin(b,'concrete')
  b.sweep(skin,a,z,[[x,-.526,.47],[x,.674,.8],[x,2.91],[x,5.825,.53]],0x827768,2.438,1.844)
  b.sweep('cement',a,z,[[x+s*.46,-.31],[x+s*.46,.271],[x,.298]],0x5e5348)
  for(const h of [1.034,1.158,3.352,3.473])
    b.pipe('column',a,z,x+s*.129,h,.042,0x413c31)
  for(let d=a+.819;d<z-.27;d+=3.048){
    b.box('column',d,x+s*.051,2.678,.144,5.773,.281,0x3f514b)
    for(const h of [1.083,3.411])b.box('steel',d,x+s*.157,h,.077,.241,.053,0x655747)
  }
}

export function parkwayCaps(ctx:BayContext,d:number,x:number,top:number){
  const {b}=ctx
  for(const s of [-1,1]){
    const pt=(v:number,h:number)=>b.coord(d,x+s*v,top-h)
    for(const [a,y,z,t] of [[.1,.874],[.206,.376],[.486,.111]].map(([a,y],i)=>[a,y,[.206,.486,1.314][i],[.376,.111,.018][i]]))
      b.rod('column',pt(a,y),pt(z,t),.082,iron,.122)
    for(const y of [.282,.431,.718])b.rivet(d,x+s*.126,top-y,0x6e8177,s>0?0:PI,.029)
  }
  b.box('column',d,x,(top+5.624)*.5,.327,5.624-top,.438,iron)
}

// A narrow former side platform and a street span survive west of
// today's active island. There is no third passenger berth here.
export function dyreTower(ctx:BayContext){
  const {b,f}=ctx,{at,x}=concourse(ctx,0)
  for(const s of [-1,1]){
    const u=s>0?6.588:-10.357
    b.box('cement',at(.72),x(u+s*1.21),f-.23,2.42,.394,42.8,0x958d79)
    b.box('column',at(.72),x(u),f+.044,.073,.138,42.8,0x65503c)
    for(let j=-4;j<=4;j++){
      const d=at(.72+4.572*j)
      b.box('column',d,x(u+s*1.584),-2.933,.331,7.31,.324,iron)
      b.box('column',d,x(u+s*1.248),f-.662,2.539,.611,.356,iron)
      b.box('column',d,x(u+s*1.928),f+.273,.311,.649,.291,0x594f42)
    }
  }
  for(const v of [-8.641,-7.043])b.box('column',at(-41.557),x(v),-.627,.341,.893,58.73,iron)
  const d=at(-69.378),h=5.231
  for(const s of [-1,1])for(const k of [-1,1])
    b.box('column',d+k*3.417,x(s*6.801),1.632,.359,7.676,.369,iron)
  b.box('column',d,x(0),4.984,14.126,.603,7.543,iron)
  b.box('cement',d,x(0),h+.484,9.151,1.064,6.698,0xaf875f)
  b.box('glass',d,x(0),h+1.601,9.043,1.342,6.571,0x5d726f)
  b.box('paint',d,x(0),h+2.431,9.621,.373,7.073,0x8c4633)
  for(const s of [-1,1]){
    b.box('cement',d+s*3.352,x(0),h+.976,9.356,.139,.141,0xc2b094)
    for(let j=-4;j<=4;j++)b.box('column',d+s*3.311,x(j*1.108),h+1.668,.079,1.361,.134,iron)
    b.face(crewDoor(b),d+s*3.38,x(0),h+.532,.682,.262,s>0?PI:0)
  }
}
