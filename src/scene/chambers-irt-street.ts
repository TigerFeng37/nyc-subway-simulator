// The northwestern entrance is in the now pedestrianised stretch of
// Hudson Street. The clock points out towards the Chambers crossing.
import {SphereGeometry,TorusGeometry} from 'three'
import {type Batch,HALF,PI,random} from './geometry.ts'
import {type Layout,avenue,roomFrame} from './hub-plan.ts'
import {box,block,corners,run,skin} from './hub-room.ts'
import {dialClock} from './hub-clock.ts'
import {tree} from './streetscape.ts'
import {label,plate} from './union-signs.ts'
import {apertures} from './chambers-irt-exits.ts'
import {pavement} from './chambers-irt-plan.ts'

const grade=avenue(pavement),iron=0x192425,curb=0x968d7d
const dome=new SphereGeometry(1,16,9),ring=new TorusGeometry(.099,.017,5,18)
function clock(state:Layout,b:Batch){
  const site=roomFrame(-11.419,2.963,pavement,-.253)
  block(state,box(site,-.34,.34,-.34,.34))
  run(state,b,site,()=>{
    b.box('column',0,0,.456,.61,.922,.62,iron)
    for(const h of [.043,.184,.95,1.043])b.box('column',0,0,h,.681,.082,.686,iron)
    for(const s of [-1,1]){
      b.box('column',.314*s,0,.559,.438,.566,.029,0x253130)
      b.box('column',0,.314*s,.559,.029,.566,.438,0x253130)
    }
    b.pole('column',0,0,1.296,.247,.476,iron)
    b.pole('column',0,0,2.256,.127,1.574,iron)
    for(const y of [1.519,1.623,2.427,2.539,2.804,2.891])b.pole('column',0,0,y,.183,.08,iron)
    b.pole('column',0,0,3.008,.274,.226,iron)
    // Openwork crest above the two faces of the cast-iron housing.
    for(const k of [-1,1]){
      b.place(ring,'column',0,k*.277,4.246,1,1,1,iron)
      b.place(ring,'column',0,k*.113,4.371,.874,.874,.874,iron)
      b.rod('column',b.coord(0,k*.432,4.059),b.coord(0,0,4.543),.027,iron)
    }
    b.pole('column',0,0,4.404,.033,.484,iron)
    b.place(dome,'column',0,0,4.659,.062,.084,.062,iron)
  })
  for(const s of [1,-1]){
    const axis={...site,s:site.s*s,c:site.c*s}
    run(state,b,axis,()=>dialClock(b,.175,3.589,'bogardus-clock',true))
  }
}

function corner(state:Layout,b:Batch,x:number,d:number){
  block(state,box(grade,d-.083,d+.083,x-.083,x+.083))
  const k=Math.sign(x),s=d< -10?-1:1
  b.pole('steel',d,x,1.939,.069,3.878,0x918f83)
  b.pole('steel',d,x,.248,.173,.496,0x918f83)
  for(const [v,u,t] of [[d-.298*s,x,s>0?0:PI],[d,x-.298*k,k>0?-HALF:HALF]]){
    b.box('paint',v,u,2.511,.514,.482,.28,0xc38321,t)
    const q=plate(b,'chambers-hand',144,127,(p,w,h)=>{
      p.fillStyle='#151514';p.fillRect(0,0,w,h)
      p.fillStyle='#ec5c25';p.fillRect(22,49,44,49)
      for(let i=0;i<4;i++)p.fillRect(22+i*12,21-(i%2)*9,9,38)
      p.fillRect(14,57,13,24)
      label(p,'13',74,66,62,63,'#ec5c25')
    })
    b.face(q,v-Math.cos(t)*.144,u+Math.sin(t)*.144,2.511,.48,.432,t)
  }
  for(const [i,name] of ['Chambers St','W Broadway'].entries()){
    const y=3.173+i*.369,angle=HALF*i
    b.box('column',d,x,y,1.684,.328,.053,0x2a4741,angle)
    const q=plate(b,'tribeca-'+i,685,124,(p,w,h)=>{
      p.fillStyle='#186141';p.fillRect(0,0,w,h)
      label(p,name,w/2,65,95,w-24,'#faf7ec','center')
    })
    for(const t of [angle,angle+PI])
      b.face(q,d-Math.cos(t)*.03,x+Math.sin(t)*.03,y,1.663,.303,t)
  }
}

function plaza(state:Layout,b:Batch){
  const rng=random(327137)
  for(const [u,v] of [[-16.21,4.762],[-17.945,8.679],[-20.696,14.791],[-21.998,18.171],
    [-14.065,16.61],[-9.951,13.294],[-9.863,6.355]]){
    b.place(dome,'cement',v,u,.116,.451,.352,.447,0xcebe9f)
    block(state,box(grade,v-.382,v+.382,u-.389,u+.389))
  }
  for(const [u,v] of [[-15.42,21.127],[-19.093,27.929],[-12.013,29.923]]){
    block(state,box(grade,v-1.99,v+1.99,u-1.613,u+1.613))
    b.box('cement',v,u,.172,3.315,.343,4.036,curb)
    b.box('base',v,u,.369,3.093,.107,3.841,0x44352a)
    const p=b.coord(v,u,.422)
    if(b.kit.has('cityTree'))tree(b,p.x,p.y,p.z,7.615+rng()*3,rng,true)
    for(let i=0;i<18;i++)b.place(dome,'paint',v+3.219*(rng()-.5),u+2.66*(rng()-.5),.519,
      .452,.224+rng()*.205,.412,rng()>.5?0x577039:0x344921)
  }
  // Green delineator posts beside the street elevator.
  for(const [u,v] of [[-23.086,15.644],[-21.603,12.528]]){
    b.pole('paint',v,u,.481,.074,.962,0x00854d)
    b.pole('steel',v,u,.846,.075,.053,0xcecebb)
    block(state,box(grade,v-.078,v+.078,u-.078,u+.078))
  }
}

export function chambersStreet(state:Layout,b:Batch){
  // The underlying city surface is clipped once around all six wells.
  // Fit the apron to the same holes as the five flights and car.
  skin(state,b,corners(box(grade,-34.816,23.653,-30.659,16.211)),pavement-.143,apertures,false,.203)
  run(state,b,grade,()=>{
    for(const k of [-1,1]){
      for(const [a,z] of [[-33.919,-17.338],[-4.836,22.387]])
        b.box('cement',(a+z)/2,k*7.786,-.069,.203,.161,z-a,curb)
      for(const d of [-17.338,-4.836]){
        const edge=k>0?16.12:29.13
        b.box('cement',d,k*(edge+7.772)/2,-.069,edge-7.772,.161,.167,curb)
        corner(state,b,k*8.301,d+(d< -10?-.592:.592))
      }
      for(let i=0;i<11;i++)b.box('paint',-16.884+i*1.155,10*k,-.134,3.22,.012,.515,0xd3ccae)
      for(let i=-6;i<=6;i++)b.box('paint',-11.087+k*8.512,i*1.192,-.134,.542,.012,3.14,0xd3ccae)
      for(const [a,z] of [[-33.22,-22.604],[.522,22.61]])
        b.box('paint',(a+z)/2,k*.111,-.134,.113,.012,z-a,0xd49f32)
    }
    plaza(state,b)
  })
  clock(state,b)
}
