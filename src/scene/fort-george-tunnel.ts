// 191 Street. The DOT pedestrian connection is outside the fare line.
// The eastern six metres lie in the square tiled elbow at the elevators.
import {type Batch,HALF,PI,random} from './geometry.ts'
import {type Axis,type Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {plate,label} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {parkedCar} from './parked-car.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {halfTube,sidewalk,span,tunnel} from './fort-george-plan.ts'
import {irtBroadway,roses,stencils} from './fort-george-paint.ts'

const start=6.052,rise=sidewalk.h-tunnel.h,end=span-stairRun(rise)
const steel=0xb6b6ad,ochre=0xf6ac2f
const top=(x:number)=>1.683+Math.sqrt(halfTube*halfTube-x*x)*.857
const arch=Array.from({length:21},(_,j):[number,number]=>{
  const t=-HALF+j*PI/20
  return [halfTube*Math.sin(t),1.683+halfTube*.857*Math.cos(t)]
})

function paint(b:Batch){
  const delta=(end-start)/45
  const shape:[number,number][]=[[halfTube,.067],[halfTube,1.683]]
  for(let j=1;j<=6;j++)shape.push(arch[20-j])
  for(const k of [-1,1])for(let i=0;i<45;i++){
    const a=start+i*delta,key=stencils(b,Math.floor(i/9))
    for(let j=0;j<shape.length-1;j++){
      b.ribbon(key,0xffffff,2,(t,side)=>{
        const m=j+(k===1?side:1-side),[x,y]=shape[m]
        const v=m<2?m*.514:.514+(m-1)*.081
        return [b.coord(a+t*delta,k*x,y),k>0?1-t:t,v,.849+t*(1-t)*.518]
      })
    }
  }
}

export function tunnelStreet(state:Layout,b:Batch){
  state.rooms.push(box(tunnel,start-.294,end+.318,-halfTube,halfTube))
  run(state,b,tunnel,()=>{
    paint(b)
    b.sweep('cement',start,end,arch.slice(6,15),0xd2c6a2,1.635)
    b.sweep('cement',start,end,[[-halfTube,0],[halfTube,0]],0x938b7c,2.519)
    for(const k of [-1,1]){
      const x=k*halfTube
      b.sweep('base',start,end,[[x,.131],[x-k*.086,.098],[x-k*.086,0]],0x5b534b)
      b.sweep('rubber',start,end,[[x-k*.244,.003],[x-k*.193,.003]],0x302f31)
      b.pipe('column',start,end,.411*k,top(.411)-.097,.055,0x797361)
    }
    b.pipe('steel',start,end,.563,top(.563)-.097,.041,0x514d44)
    const rnd=random(11042),count=68
    for(let j=0;j<count;j++){
      const d=start+(j+.5)*(end-start)/count
      b.box('column',d,0,3.016,1.232,.083,.069,0x6e685f)
      b.box('steel',d,0,3.026,.438,.132,.368,0x585a5c)
      b.box('lamp',d,0,2.939,.319,.057,.282,j%8===2?0xfff5d8:0xf2f6ff)
      for(const k of [-1,1]){
        b.box('steel',d+.566,k*(halfTube-.22),.012,.133,.019,.469,0x373635)
        for(let m=-2;m<=2;m++)b.box('column',d+.566+m*.078,k*(halfTube-.22),.026,.142,.014,.014,0x807974)
      }
      if(j%2===0){
        const seam=arch.map(([x,y])=>[x*.993,y-.009] as [number,number])
        b.sweep('cement',d-1.971,d-1.937,seam,0x716856)
        b.box('base',d-1.957,0,.003,3.521,.006,.021,0x554f43)
      }
      if(j%17===13){
        b.rod('steel',b.coord(d,.659,2.994),b.coord(d,.634,2.764),.039,steel)
        b.box('paint',d,.634,2.741,.168,.128,.311,0xe1ded6,0,.291)
        b.box('rubber',d-.151,.634,2.687,.119,.099,.057,0x1b1b1d)
      }
      for(let i=0;i<9;i++)b.box('base',d+rnd()*2,rnd()*2.66-1.33,.005,
        .013+rnd()*.064,.008,.016+rnd()*.093,i%3?0x786f5c:0x4d473f,rnd()*PI)
    }
    // A flat spandrel closes the joint where the cast tunnel ends
    // below the taller sign and stair chamber.
    for(let i=0;i<arch.length-1;i++){
      const [x,y]=arch[i],[v,h]=arch[i+1]
      b.ribbon('cement',0x938252,1,(t,edge)=>[b.coord(end-.004,x+t*(v-x),
        edge?rise+2.721:y+t*(h-y)),t,edge])
    }
    for(const k of [-1,1])b.box('column',end-.121,halfTube*k,1.622,.147,3.329,.336,0x4b4437)
  })
}

// A fully enclosed stair, with handrails set directly into the painted
// walls, rather than exposed gallery balustrades. Its tread positions
// follow the same split-flight and landing dimensions as the walker.
export function houseStair(state:Layout,b:Batch,axis:Axis,a:number,x:number,width:number,
    rise:number,walls:number,art=false){
  const length=stairRun(rise),steps=Math.round(rise/.33)*2,z=a+length
  const o={a,z,l:x-width/2,r:x+width/2,opening:'up' as const,ascent:1,rise}
  const ctx=state.main.ctx[0]
  state.main.flights.push({axis,o,ctx,from:axis.h,to:axis.h+rise,divided:width>=2.85})
  run(state,b,axis,()=>{
    const h=rise/steps,divider=width>=2.85
    const d=(j:number)=>a+.284*j+(j>=steps/2?1.16:0)
    for(let j=0;j<steps;j++){
      const L=j===steps/2-1?1.444:.284
      b.box('granite',d(j)+L/2,x,(h*(j+1)-.058)/2,width,h*(j+1)+.058,L+.002,0x999689)
      b.box('steel',d(j)+.038,x,h*(j+1)+.003,width-.034,.008,.079,0xbfb9ab)
      b.box('base',d(j)+.107,x,h*(j+1)+.004,width-.04,.008,.029,0x41433c)
    }
    for(const k of [-1,0,1]){
      if(!k&&!divider)continue
      const u=x+k*(width/2-.136)
      for(const h1 of [.804,.97]){
        const rail=(v:number,y:number,w:number,t:number)=>
          b.rod('steel',b.coord(v,u,h1+y),b.coord(w,u,h1+t),.029,steel)
        rail(a,0,a+length/2-.58,rise/2)
        rail(a+length/2-.58,rise/2,a+length/2+.58,rise/2)
        rail(a+length/2+.58,rise/2,z,rise)
        rail(z,rise,z+.341,rise)
      }
      for(let j=0;j<=steps;j+=2){
        const y=h*j
        if(k)b.rod('steel',b.coord(d(j),u,.881+y),b.coord(d(j),u+.137*k,.881+y),.022,steel)
        else b.pole('steel',d(j),x,.489+y,.033,.976,steel)
      }
    }
    b.box('paint',z+.081,x,rise+.013,width-.096,.019,.163,0xf2c444)
    if(!walls)return
    const cap=rise+2.721
    for(const k of [-1,1]){
      const u=x+k*width/2
      b.sweep('cement',a,z,[[u,-.28],[u,cap]],walls,1.524)
      if(art)for(const t of [.243,.517,.831])b.face(roses(b),a+length*t,u-k*.017,
        rise*t+1.668,.467,.481,-k*HALF)
    }
    b.sweep('cement',a,z,[[o.l,cap],[o.r,cap]],walls,2.133)
    const lamp=z-.884
    b.box('steel',lamp,x,cap-.044,.34,.084,.314,0x797770)
    b.box('lamp',lamp,x,cap-.099,.274,.034,.248,0xfff8da)
  })
  return {...o,axis}
}

function face(b:Batch){
  const half=halfTube
  for(const k of [-1,1]){
    b.box('cement',span-.223,k*(half+.284),1.871,.568,3.825,.443,ochre)
    b.face(roses(b),span+.003,k*(half+.284),1.452,.411,.416,PI)
    b.box('stone',span-.232,k*2.557,2.874,.433,5.863,.661,0x99816a)
    b.box('stone',span-.118,k*2.557,.694,.514,1.374,.618,0x645441)
  }
  b.box('cement',span-.173,0,3.228,4.672,1.037,.398,ochre)
  b.face(roses(b,true),span+.033,0,3.318,2.844,.864,PI)
  b.box('stone',span-.246,0,4.731,4.709,2.012,.484,0x695747)
  b.face(irtBroadway(b),span+.044,0,4.316,4.648,1.175,PI)
  b.box('base',span+.157,0,2.634,3.582,.481,.214,0x222120)
  b.face(wayfinding(b,'191 Street Subway Station','1'),span+.269,0,2.637,3.507,.431,PI)
  const notice=plate(b,'tunnel-bikes',277,277,(p,w,h)=>{
    p.fillStyle='#eceada';p.fillRect(0,0,w,h)
    p.lineWidth=6;p.strokeStyle='#252527';p.strokeRect(8,8,w-16,h-16)
    for(const [i,t] of ['NO BICYCLE','RIDING','IN','SUBWAY TUNNEL'].entries())
      label(p,t,w/2,48+i*58,44,w-29,'#252527','center')
  })
  b.pole('steel',span+.361,-2.264,1.713,.041,3.426,0x7c7d7d)
  b.face(notice,span+.429,-2.264,3.132,.622,.637,PI)
}

// Tunnel Street is at the foot of the hill, below the St Nicholas Avenue
// terrain mesh. Keep its immediate shopfronts, retaining walls and pavement
// in this lower frame so the two street exits can coexist.
export function broadwayEnd(state:Layout,b:Batch){
  houseStair(state,b,tunnel,end,0,halfTube*2,rise,ochre,true)
  state.rooms.push(box(sidewalk,span-.301,span+4.912,-15.416,15.416))
  run(state,b,sidewalk,()=>{
    face(b)
    b.box('cement',span+2.531,0,-.132,93,.258,5.093,0xb8ad9c)
    b.box('stone',span+5.218,0,-.151,93,.223,.278,0x998c75)
    b.box('base',span+20.222,0,-.324,116,.334,29.831,0x474340)
    for(const side of [-1,1]){
      const d=span+7.404
      parkedCar(b,d,side*7.722,-.157,b.frame(d).yaw+HALF,side>0?0xb8b8b8:0x364059,side>0,.4,true)
    }
    for(const d of [10.18,16.413,16.693,22.825])
      b.box('paint',span+d,0,-.151,104,.018,.107,d<14||d>20?0xe9e2c8:0xecc549)
    b.box('cement',span+36.728,0,-.129,96,.239,9.086,0xaa9f88)
    for(const side of [-1,1])for(let j=0;j<4;j++){
      const d=side>0?span-.576:span+32.665
      const x=side>0?[-14.15,14.15,-36.95,36.95][j]:[-8.941,9.135,-26.77,26.968][j]
      const width=side>0?22.78:17.997,height=[21,23,28,20][j]
      const tint=[0x99604a,0xa38b62,0x854833,0x715642][j]
      b.box('stone',d,x,height/2-.081,width,height,.844,tint)
      for(let k=0;k<6;k++){
        const v=x+width*(k-2.5)/6
        b.box('glass',d+side*.448,v,1.627,width/6-.338,3.051,.116,0x304555)
        b.box('base',d+side*.674,v,3.689,width/6-.017,.769,.763,k%2?0x4e6355:0x79403d)
        for(let y=5.411;y<height-1;y+=3.013){
          b.box('base',d+side*.479,v,y,1.498,1.984,.147,0x303335)
          b.box('glass',d+side*.539,v,y,1.286,1.77,.12,0x465d68)
          b.box('stone',d+side*.631,v,y-.996,1.71,.136,.323,0xb4a58c)
          b.box('steel',d+side*.607,v,y,1.377,.079,.05,0x89887b)
        }
      }
    }
    b.box('stone',span-.344,0,14.132,5.462,16.793,.681,0x80694a)
    for(const x of [-1.198,1.123])for(let y=7.142;y<22;y+=3.013){
      b.box('base',span+.016,x,y,1.467,1.987,.136,0x26383d)
      b.box('stone',span+.089,x,y-.971,1.677,.146,.302,0xac9678)
    }
  })
}
