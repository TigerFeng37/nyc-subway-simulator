// The 1908 grade-separation plaque belongs to the east front. The
// two doorways and freestanding dial overlook the commercial walks.
import {type Batch,PI} from './geometry.ts'
import {roomFrame,street,type Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {dialClock} from './hub-clock.ts'
import {plate} from './union-signs.ts'
import {directions} from './outdoor-members.ts'
import {member} from './outdoor-frame.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {entryBoard,globePost} from './outdoor-vestibule.ts'
import {facing,green,navy,silver,main} from './sheepshead-plan.ts'
import {leaves} from './sheepshead-facade.ts'
import {restroom} from './queens-fares.ts'
import {helpPoint} from './nyc-furniture.ts'
import {west,upper,north,south,rise,entry,split,boxEnd} from './newkirk-plan.ts'

const plaster=0xe1d6b9,lip=0xbca177,bronze=0x635541,glass=0x95b5c3
const zinc=0x44555d,paint=0x405953
const crest=5.226,shoulder=3.194

// An original Arts and Crafts composition for the split triangular
// light. Overlapping rails stop inside individual polycarbonate panes.
function skylight(b:Batch,d:number,dir:number){
  const w=4.563,y=shoulder-.057,h=crest-y
  const tone=[0x46709e,0x95aab7,0xbed1c7,0x68788e,0xb85239,0x9fa9af]
  const edge=(u:number,t:number)=>b.coord(d+dir*.023,u*w,y+t*h)
  const stick=(x:number,t:number,z:number,v:number,r=.025,c=zinc)=>
    b.rod('column',edge(x,t),edge(z,v),r,c,r*1.537)
  for(const k of directions){
    b.ribbon('glass',0xa5cccb,1,(p,q)=>[edge(k*p,q*(1-p)),p,q])
    stick(k,0,0,1,.081,green)
    stick(k,0,0,0,.074,paint)
    for(let j=0;j<6;j++){
      const u=j/6,v=(j+1)/6
      const T=Math.min(1-u,.189+j*.026)
      const H=Math.min(1-v,.189+(j+1)*.026)
      stick(k*u,0,k*u,1-u)
      stick(k*u,T,k*v,H)
      b.ribbon('glass',tone[(j+(k>0?1:0))%tone.length],1,
        (p,q)=>[edge(k*(u+(v-u)*p),q*(T+(H-T)*p)),p,q])
      if(j<5)stick(k*(u+.078),T*.57,k*(u+.078),.794-u,.011)
      if(j===5)continue
      const A=1-u-.069,B=Math.max(.056,1-v-.069)
      stick(k*u,A,k*v,B,.018,paint)
      b.ribbon('lamp',tone[j%3?0:4],1,(p,q)=>[edge(k*(u+(v-u)*p),1-u-(v-u)*p-q*.053),p,q])
    }
    for(const t of [.076,.324,.479]){
      const base=t*.84,x=k*base
      const H=.59-t*.38
      stick(x,.058,x,H,.012)
      const m=.079
      b.ribbon('lamp',t>.4?0x416790:0xb24736,2,(p,q)=>{
        const side=1-Math.abs(p*2-1)
        return [edge(x+side*(q-.5)*m,H-.088+.177*p),p,q]
      })
    }
  }
  stick(0,0,0,1,.087,green)
  b.box('column',d,0,y+.129,2*w,.036,.151,zinc)
}

function pitched(b:Batch){
  const h=crest,half=west+.448
  const sections=[[south-.436,-21.197,0],[-21.197,-15.612,1],[-15.612,-10.754,0],[-10.754,-4.513,1],[-4.513,north+.436,0]]
  for(const k of directions){
    for(const [a,z,glassTop] of sections){
      const roof=exteriorSkin(b,'roof')
      const u=k*half,l=k*3.277,m=h+(shoulder-h)*.6545
      b.sweep(roof,a,z,[[u,shoulder],[l,m]],paint,1.529)
      b.sweep('column',a,z,[[u,shoulder-.097],[l,m-.097]],plaster)
      if(glassTop){
        b.sweep('glass',a,z,[[l,m],[0,h]],glass)
        for(let i=0;i<7;i++){
          const d=a+(z-a)*i/6
          member(b,'column',b.coord(d,l,m-.017),b.coord(d,0,h-.017),.082,.116,green)
        }
        for(const u of [.432,.884])
          b.box('column',(a+z)/2,l*u,h+(m-h)*u,.081,.086,z-a,zinc)
      }else{
        b.sweep(roof,a,z,[[l,m],[0,h]],paint,1.529)
        b.sweep('column',a,z,[[l,m-.097],[0,h-.097]],plaster)
      }
      b.box('column',(a+z)/2,l,m-.019,.138,.114,z-a,green)
    }
    b.box('column',(south+north)/2,k*half,shoulder-.062,.137,.186,north-south+.943,green)
    for(let i=0;i<7;i++){
      const d=south+(north-south)*i/6
      member(b,'column',b.coord(d,k*half,shoulder-.123),b.coord(d,0,h-.153),.16,.174,green)
      b.box('column',d,k*2.554,3.763,.05,1.031,.062,green)
      b.box('steel',d,k*2.554,3.243,.362,.131,1.632,silver)
      b.box('lamp',d,k*2.554,3.157,.329,.054,1.576,0xffefcf)
    }
  }
  b.box('column',(north+south)/2,0,h-.058,.28,.284,north-south+1.048,green)
  skylight(b,south,-1)
  skylight(b,north,1)
}

function annexes(b:Batch){
  for(const k of directions){
    const w=boxEnd-west
    for(const [d,s] of [[south,-1],[split+8.101,1]]){
      b.box('cement',d,k*(west+w/2),1.211,w,3.852,.181,plaster)
      for(const y of [.218,2.417,2.972])b.box('cement',d+s*.117,k*(west+w/2),y,w+.124,.137,.097,lip)
    }
    const a=south,z=split+8.101,x=k*boxEnd
    b.box('cement',(a+z)/2,x,1.169,.216,3.947,z-a,plaster)
    b.sweep(exteriorSkin(b,'brick'),a,z,[[x+k*.129,-.156],[x+k*.129,.619]],0x89604b,1.331)
    for(let i=0;i<5;i++){
      const d=a+(z-a)*(i+.5)/5
      b.box('paint',d,x+k*.147,1.616,.111,1.639,2.656,green)
      b.sweep(exteriorSkin(b,'glass-block'),d-1.241,d+1.241,[[x+k*.206,.915],[x+k*.206,2.337]],0x9ab3b3,1.122)
      for(const s of directions)b.box('column',d+s*.417,x+k*.229,1.627,.081,1.537,.081,metal)
      b.box('cement',d,x+k*.18,.757,.298,.131,2.846,lip)
    }
    b.sweep(exteriorSkin(b,'roof'),a-.347,z+.261,[[x+k*.296,3.024],[k*west,3.311]],paint,1.744)
    b.sweep('column',a-.347,z+.26,[[x+k*.295,2.861],[k*west,3.154]],plaster)
    b.box('column',(a+z)/2,x+k*.275,2.972,.113,.247,z-a+.625,green)
    for(let i=0;i<5;i++){
      const d=a+.724+i*3.642
      b.box('lamp',d,k*6.238,2.778,.247,.098,1.664,0xfff2d5)
    }
  }
}
const metal=0x4a6466

function front(state:Layout,b:Batch,k:number){
  const axis=street(rise),x=k*west
  const plaque=plate(b,'newkirk-1908',256,366,(c,w,h)=>{
    c.fillStyle='#463c28';c.fillRect(0,0,w,h)
    c.strokeStyle='#bc9f63';c.lineWidth=3;c.strokeRect(11,11,w-22,h-22)
    c.fillStyle='#d9bc81';c.textAlign='center'
    c.font='bold 33px Georgia';c.fillText('1908',w/2,61)
    c.font='bold 18px Georgia'
    for(const [i,t] of ['BROOKLYN','GRADE CROSSING','ELIMINATION','COMMISSION'].entries())c.fillText(t,w/2,104+29*i)
    for(let i=0;i<11;i++){
      const span=i%3?114:163
      c.fillRect((w-span)/2,232+9*i,span,2)
    }
  })
  run(state,b,axis,()=>{
    const p=facing(b,x,-entry,k)
    leaves(b,{...main,out:k,front:x},-entry,1.47)
    for(const [a,z] of [[-north,-entry-1.469],[-entry+1.469,-split-8.101]]){
      run(state,b,upper,()=>b.sweep(exteriorSkin(b,'concrete'),-z,-a,[[x+k*.117,.041],[x+k*.117,3.114]],plaster,2.986))
      run(state,b,upper,()=>b.sweep(exteriorSkin(b,'brick'),-z,-a,[[x+k*.174,.017],[x+k*.174,.447]],0x855739,1.226))
      b.box('cement',(a+z)/2,x+k*.153,2.269,.212,.137,z-a,lip)
    }
    p.box('rubber',.342,0,2.692,3.871,.661,.259,navy)
    p.sign(entryBoard(b,'Newkirk Plaza','BQ'),.476,0,2.692,3.85,.628,1)
    p.box('column',.475,0,3.117,4.151,.156,1.536,green)
    p.box('lamp',.765,0,3.017,2.826,.051,.194,0xffebd3)
    if(k>0){
      p.box('column',.18,2.606,1.552,.592,.861,.148,bronze)
      p.sign(plaque,.269,2.606,1.552,.552,.801,1)
    }
    for(const n of directions)p.box('column',.158,n*1.499,1.226,.213,2.481,.301,green)
  })
}

export function newkirkHouse(state:Layout,b:Batch){
  for(const k of directions)front(state,b,k)
  run(state,b,upper,()=>{
    // North and south vent grilles and a local information board just
    // inside the staff facilities at the south end of fare control.
    const plaque=plate(b,'newkirk-train',896,184,(c,w,h)=>{
      c.fillStyle='#eae8db';c.fillRect(0,0,w,h)
      c.fillStyle='#2b5548';c.fillRect(0,0,w,17);c.fillRect(0,h-17,w,17)
      c.font='bold 92px Georgia';c.textAlign='center'
      c.fillText('NEWKIRK PLAZA',w/2,127,w-76)
    })
    const end=facing(b,south,0,1)
    end.box('column',.087,0,1.894,3.795,.869,.129,bronze)
    end.sign(plaque,.156,0,1.894,3.694,.759,1)
    for(const k of directions){
      const u=3.713*k
      end.box('column',.081,u,1.052,.734,1.543,.121,paint)
      for(let j=0;j<16;j++)end.box('steel',.143,u,.386+j*.089,.692,.053,.072,metal)
    }
    pitched(b)
    annexes(b)
    for(const k of directions){
      for(const [d,n] of [[north,1],[south,-1]]){
        b.box('cement',d+n*.127,k*west/2,1.576,west,3.161,.224,plaster)
        b.box('paint',d+n*.24,k*west/2,.296,west,.65,.066,bronze)
        for(const y of [.661,2.328,3.119])
          b.box('cement',d+n*.254,k*west/2,y,west+.042,.136,.131,lip)
        const x=k*2.227
        b.box('column',d+n*.286,x,1.665,2.021,1.876,.097,green)
        b.box('glass',d+n*.343,x,1.665,1.831,1.65,.051,glass)
        for(let i=-2;i<=2;i++)b.box('column',d+n*.392,x+i*.366,1.665,.04,1.767,.049,metal)
      }
      helpPoint(b,-13.74,k*(west-.182),0,-k)
      globePost(facing(b,-4.155,k*(west+.427),1),0,0,0,green)
      state.blocks.push(box(upper,-4.267,-4.043,k*4.878,k*5.106))
    }
  })
  restroom(state,b,street(rise),-2.761,-south,-1,'Restroom')
  const clock=roomFrame(5.698,-1.121,rise,PI*.087)
  run(state,b,clock,()=>{
    b.pole('column',0,0,1.937,.099,3.976,green)
    for(const [y,r,h] of [[.285,.215,.596],[.683,.161,.346],[2.915,.145,.341],[3.231,.261,.311],
      [4.522,.182,.179],[4.684,.092,.332]])b.pole('column',0,0,y,r,h,green)
    dialClock(b,.147,3.849,'newkirk-clock')
    state.blocks.push(box(clock,-.235,.235,-.235,.235))
  })
}
