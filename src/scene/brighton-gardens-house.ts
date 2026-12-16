import type {Batch} from './geometry.ts'
import {roomFrame,type Layout} from './hub-plan.ts'
import {box,run,strip} from './hub-room.ts'
import {member} from './outdoor-frame.ts'
import {directions} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {entryBoard,globePost} from './outdoor-vestibule.ts'
import {plate} from './union-signs.ts'
import {leaves} from './sheepshead-facade.ts'
import {facing,main,navy,green,silver} from './sheepshead-plan.ts'
import {gardenFor,type GardenSite,sideDoor,head,mid} from './brighton-gardens-plan.ts'
import {bayWindow,vine} from './brighton-gardens-glass.ts'
import {hip} from './brighton-gardens-roof.ts'
import {deck} from './brighton-cut.ts'

const plaster=0xe4dcc5,trim=0xdac9a3,iron=0x383833
const red=0x8d3922

function front(state:Layout,b:Batch,q:GardenSite){
  const {back,width:w,bev,name,top}=q
  leaves(b,{...main,front:0},0,1.411)
  bayWindow(b,back,w)
  const p=facing(b,0,0,1)
  for(const k of directions){
    for(const [l,r] of [[back,sideDoor-1.079],[sideDoor+1.079,0]]){
      b.box('paint',(l+r)/2,k*(w+.071),1.513,.127,3.099,r-l,plaster)
      for(const h of [.206,.487,2.679])
        b.box('paint',(l+r)/2,k*(w+.131),h,.191,h<.4?.431:.097,r-l,trim)
      if(bev)for(let d=l+.188;d<r;d+=.298)
        b.box('paint',d,k*(w+.147),1.544,.056,2.141,.067,plaster)
    }
    const u=k*(w+1.394)/2
    p.box('paint',.076,u,1.537,w-1.392,3.094,.14,plaster)
    if(bev)for(let v=1.627;v<w;v+=.295)
      p.box('paint',.151,v*k,1.468,.067,2.235,.056,plaster)
    p.box('cement',.163,u,.217,w-1.328,.434,.283,0xb6a682)
    for(const y of [.444,2.613])p.box('paint',.192,u,y,w-1.272,.119,.163,trim)
    for(const d of [back,sideDoor-1.119,sideDoor+1.119,-.041]){
      b.box('paint',d,k*w,1.447,.354,3.163,.176,plaster)
      b.box('paint',d,k*w,.211,.406,.428,.237,trim)
    }
    const v=k*(w-.862),W=.519
    b.ribbon(vine(b,k<0?1:0),0xffffff,1,(t,j)=>[p.at(.257,v+W*(2*t-1),.973+j*1.364),t,j])
    p.box('glass',.205,v,1.657,2*W,1.343,.041,0x617473)
    for(const y of [.961,1.967,2.343])p.box('column',.282,v,y,1.166,.076,.121,green)
    for(const x of [v-W,v,v+W])p.box('column',.281,x,1.664,.075,1.462,.127,green)
    p.box('cement',.302,v,.859,1.268,.115,.316,trim)
    globePost(p,.711,k*1.856,0)
    state.blocks.push(box(top,.561,.871,k*1.856-.157,k*1.856+.157))
    state.blocks.push(box(top,0,.944,k*.994,k*1.437))
    strip(b,back+.37,-.423,k*2.812,2.955)
    // Slender iron panels close the shoulders of the road bridge.
    const r=k<0&&bev?11.41:k<0?9.183:13.197
    for(const y of [.143,1.173,1.661]){
      b.box('column',0,k*(r+w)/2,y,r-w,.058,.077,iron)
    }
    for(let x=w+.141;x<=r;x+=.128){
      b.box('column',0,x*k,.826,.029,1.652,.032,iron)
      b.pole('column',0,x*k,1.787,.021,.293,iron)
    }
  }
  p.box('rubber',.693,0,2.702,3.323,.588,.163,navy)
  p.sign(entryBoard(b,name,'Q'),.782,0,2.704,3.279,.564,1)
  p.box('column',.392,0,2.998,3.59,.089,1.07,green)
  hip(b,back,w)
}

// The station and stair heads sit on a steel bridge independent of the
// street girders. Keep the cross girders on the inside of both landings.
function girder(b:Batch,q:GardenSite){
  const {name,back,width:w,paint}=q
  const p=facing(b,back,0,-1)
  const l=-w-1.653,r=w+1.653
  for(const d of [0,back+2.104,back*.431]){
    const a=facing(b,d,0,-1)
    a.box('column',0,0,-.489,r-l,.671,.192,paint)
    for(const y of [-.149,-.816])a.box('column',0,0,y,r-l,.063,.395,green)
  }
  p.box('column',.07,0,-.454,r-l,.711,.283,paint)
  for(let i=-8;i<=8;i++){
    const x=i*w/6.2
    p.box('column',.221,x,-.473,.055,.65,.166,paint)
    for(const t of [-.169,-.232,-.446,-.663,-.727])
      p.box('steel',.304,x,t,.034,.033,.028,0x546f6a)
  }
  for(const y of [-.115,-.841])p.box('column',.057,0,y,r-l,.065,.529,paint)
  const sign=plate(b,'garden-girder-'+name,512,80,(c,w,h)=>{
    c.fillStyle='#872421';c.fillRect(0,0,w,h)
    c.fillStyle='#fff6e0';c.font='bold 61px Arial';c.textAlign='center'
    c.fillText(name.toUpperCase(),w/2,61,w-31)
  })
  p.box('column',.334,0,-.412,2.69,.411,.05,red)
  p.sign(sign,.364,0,-.412,2.664,.388,1)
  for(const k of directions){
    b.box('column',back/2,k*(w-.169),-.548,.171,.601,-back,paint)
    for(const i of [-.717,-.647,-.577])b.pipe('column',back,0,k*(w-.029),i,.031,iron)
  }
}

function canopy(state:Layout,b:Batch,q:GardenSite){
  const {width:w,paint,kFrame,turn,rise,cross}=q
  const c=rise-turn,frame={...cross,h:rise}
  for(const k of directions){
    const {start,end,d,centre}=kFrame(k)
    const L=k*(w+.092),R=start-k*.458
    run(state,b,frame,()=>{
      const l=Math.min(L,R),r=Math.max(L,R),top=2.663
      const key=exteriorSkin(b,'wire')
      b.box('column',(l+r)/2,0,top+.081,2.655,.145,r-l,paint)
      for(const s of directions){
        const x=s*1.111
        const h=(v:number)=>-c*Math.min(1,Math.max(0,(v-end)*k/1.218))
        for(const [p,q] of [[L,end],[end,R]]){
          const a=Math.min(p,q),z=Math.max(p,q)
          b.ribbon(vine(b,k>0?1:2),0xffffff,1,(t,j)=>{
            const u=a+(z-a)*t
            return [b.coord(u,x,h(u)+.19+j*.917),t,j]
          })
          member(b,'column',b.coord(a,x,h(a)-.186),b.coord(z,x,h(z)-.186),.212,.429,paint)
        }
        b.box('column',(l+r)/2,x,top-.109,.186,.283,r-l,paint)
        b.sweep(key,l,r,[[x,1.123],[x,top-.115]],0x40503e,1.392)
        for(const y of [.155,1.112,2.383])
          b.box('column',(l+r)/2,x,y,.119,.073,r-l,paint)
        const n=Math.ceil((r-l)/1.723)
        for(let j=0;j<=n;j++){
          const u=l+j*(r-l)/n
          b.box('column',u,x,(top+h(u))/2,.124,top-h(u),.132,paint)
        }
      }
      strip(b,l+.153,r-.153,0,top)
    })
    run(state,b,deck,()=>{
      const a=d-3.977,z=centre.v+head+.19
      const y=2.941,t=turn+2.939,peak=centre.v-head-.519
      const base=(u:number)=>Math.max(0,Math.min(turn,turn*(u-a)/(z-a-head-.841)))
      const at=(u:number,x:number,h:number)=>b.coord(u,x,y+(t-y)*Math.min(1,(u-a)/(peak-a))+h)
      const west=k*mid-1.309,east=west+2.619
      const lengths=[[a,peak],[peak,z]]
      for(const [l,r] of lengths)
        b.ribbon('column',paint,1,(f,j)=>[at(l+f*(r-l),j?east:west,.12),f,j])
      for(const s of directions){
        const x=k*mid+1.139*s
        for(const [l,r] of lengths){
          member(b,'column',at(l,x,0),at(r,x,0),.149,.254,paint)
          member(b,'steel',at(l,x-s*.316,-.118),at(r,x-s*.316,-.118),.101,.105,silver)
          member(b,'lamp',at(l,x-s*.316,-.177),at(r,x-s*.316,-.177),.078,.036,0xfffbea)
        }
        const l=k===s?z:centre.v-head-.214
        const key=exteriorSkin(b,'wire')
        b.ribbon(key,iron,4,(f,j)=>{
          const u=a+(l-a)*f
          return [j?at(u,x,0):b.coord(u,x,base(u)+.894),(u-a)/1.437,j*1.249]
        })
        for(let j=0;j<=5;j++){
          const u=a+(l-a)*j/5
          member(b,'column',b.coord(u,x,base(u)-.199),at(u,x,.035),.106,.127,paint)
        }
        member(b,'column',b.coord(a,x,.265),b.coord(l,x,base(l)+.265),.1,.138,paint)
      }
      for(const x of [k*8.727,k*9.976])
        b.box('column',z,x,turn-.351,.19,.518,2.601,paint)
    })
  }
}

function signalHouse(state:Layout,b:Batch,q:GardenSite){
  const top=roomFrame(-1.481,69.313,q.rise,-Math.atan(q.road.slope))
  run(state,b,top,()=>{
    b.box('cement',-2.839,0,1.53,8.186,3.084,5.678,plaster)
    const a=facing(b,-5.678,0,-1)
    a.box('cement',.073,0,.17,8.478,.356,.206,trim)
    a.box('column',.131,0,1.232,1.72,2.414,.149,green)
    for(let i=-6;i<=6;i++)a.box('steel',.233,i*.129,1.211,.046,2.298,.045,iron)
    for(const k of directions){
      const x=k*2.58
      a.box('glass',.096,x,1.76,1.592,1.451,.142,0x526563)
      for(const s of [-1,0,1]){
        a.box('column',.19,x+s*.784,1.764,.079,1.566,.069,green)
        a.box('column',.189,x,1.766+s*.714,1.608,.084,.071,green)
      }
      for(let i=-5;i<=5;i++)a.box('column',.234,x+i*.144,1.755,.021,1.446,.028,iron)
    }
    hip(b,-5.678,4.086,true)
  })
}

export function gardenHouse(state:Layout,b:Batch){
  const q=gardenFor(state)
  run(state,b,q.top,()=>{
    front(state,b,q)
    girder(b,q)
  })
  canopy(state,b,q)
  if(!q.bev)signalHouse(state,b,q)
}
