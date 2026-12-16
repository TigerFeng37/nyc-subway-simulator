import {PI,type Batch} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {crossingSigns} from './stillwell-signs.ts'
import {directions,spans} from './outdoor-members.ts'
import {member} from './outdoor-frame.ts'
import {facing} from './sheepshead-plan.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {decks,lines,lower,curb,blue,mint,silver,pearl,ramps} from './stillwell-platform.ts'

export const landing=-95.843
export const incline=-139.739
export const turn={west:-20.732,wall:-14.358,east:7.042,side:-104.331}
export const mainSteps={u:-6.493,edge:landing,width:4.224}
export const nearSteps={u:0,edge:ramps.low,width:5.884}
const rise=lower.h-curb.h
const flare=2.454

// Central concourse. There are two distinct sloping floors. This wide
// one from street level arrives at right angles to the transfer walk.
function arcadeRamp(state:Layout,b:Batch){
  const length=landing-incline,n=6,flat=1.561
  const stride=(length-(n-1)*flat)/n
  const parts=Array.from({length:n},(_,j)=>j*(stride+flat))
  function profile(t:number){
    let y=0
    for(const d of parts)y+=Math.min(1,Math.max(0,(t*length-d)/stride))
    return y/n
  }
  state.main.flights.push({ctx:state.main.ctx[0],axis:curb,from:curb.h,to:lower.h,profile,
    o:{a:incline,z:landing,l:-flare,r:flare,rise,ascent:1,opening:'up',ramp:true}})
  state.blocks.push(box(curb,incline+.321,landing,-flare,flare))
  const ends=parts.flatMap(p=>[p,p+stride])
  for(let i=1;i<ends.length;i++){
    const a=ends[i-1],z=ends[i],h=rise*profile(a/length),y=rise*profile(z/length)
    const at=(d:number,x:number,j:number)=>b.coord(incline+d,x,j+rise*profile(d/length))
    const beam=(key:string,x:number,v:number,w:number,t:number,ink:number)=>
      member(b,key,at(a,x,v),at(z,x,v),w,t,ink)
    beam('cement',0,-.135,flare*2,.273,0xcfbda2)
    for(const s of directions){
      const x=(flare-.088)*s
      beam('column',x,.131,.182,.393,blue)
      for(const v of [.362,.595,.821,1.036])beam('steel',x,v,.056,.054,silver)
      for(let j=0;j<z-a;j+=1.268){
        const f=j/(z-a),d=incline+a+j
        b.box('column',d,x,h+f*(y-h)+.473,.068,1.162,.085,mint)
      }
      beam('paint',x-s*.216,.007,.087,.013,0xdcb741)
      b.ribbon('paint',0x59858a,1,(t,e)=>{
        const d=a+(z-a)*t
        return [b.coord(incline+d,x,e*(h+(y-h)*t)),e,d]
      })
    }
  }
}

function streetSteps(state:Layout,b:Batch,s:number,p:typeof mainSteps){
  const length=stairRun(rise),d=p.edge-s*length/2
  const ctx=state.main.ctx[0]
  const bank=accessBay(b,0,p.u,0,rise-.27,1,ctx.labels,blue,false,false,false,true)
  bank.stair(d,s,p.width,'',rise)
  const o=bank.openings[0]
  state.main.flights.push({ctx,axis:curb,from:curb.h,to:lower.h,divided:true,o})
  state.blocks.push(box(curb,p.edge-s*(length-.241),p.edge,o.l,o.r))
  const head=facing(b,p.edge-.213*s,p.u,-s)
  head.box('paint',0,0,rise+2.338,p.width-.047,.484,.102,0x17222a)
  head.sign(wayfinding(b,'To trains','DFNQ'),.064,0,rise+2.338,p.width-.088,.443,1)
  head.sign(wayfinding(b,s>0?'Exit Surf Av':'Exit Stillwell Av & Mermaid Av','','',true),-.064,0,rise+2.338,p.width-.088,.443,-1)
}

export function waitingRoom(state:Layout,b:Batch){
  const a=landing,z=ramps.low,w=26.064,d=(a+z)/2
  state.rooms.push(box(lower,a-.581,z+.584,-w,w))
  run(state,b,curb,()=>{
    arcadeRamp(state,b)
    streetSteps(state,b,1,mainSteps)
    streetSteps(state,b,-1,nearSteps)
  })
  run(state,b,lower,()=>{
    b.box('cement',d,0,-.131,2*w,.26,z-a,0xc3b599)
    for(let q=a+1;q<z-.418;q+=1.077)b.box('base',q,0,.001,w*2,.005,.022,0x8e8876)
    for(let u=-25.2;u<w;u+=1.406)b.box('base',d,u,.002,.023,.006,z-a,0x988974)
    for(const s of directions){
      const x=s*w
      b.box('column',d,x,1.326,.284,2.621,z-a,blue)
      b.box('paint',d,x-s*.126,1.465,.061,1.773,z-a-.472,pearl)
      b.box('paint',d,x-s*.167,1.874,.069,.198,z-a-.456,mint)
      b.face(wayfinding(b,s>0?'Broadway':'Sixth Avenue',s>0?'NQ':'DF'),d,x-s*.197,1.494,2.947,.548,-s*PI/2)
    }
    const rails=(v:number,l:number,r:number)=>{
      if(r-l<.13)return
      state.blocks.push(box(lower,v-.049,v+.049,l,r))
      for(const y of [.155,.487,.766,1.087])b.box('steel',v,(l+r)/2,y,r-l,.067,.071,silver)
      const count=Math.ceil((r-l)/1.161)
      for(let i=0;i<=count;i++)b.box('column',v,l+i*(r-l)/count,.565,.078,1.131,.073,mint)
    }
    const west=mainSteps.u-mainSteps.width/2,east=mainSteps.u+mainSteps.width/2
    rails(a,-w,west);rails(a,east,-flare);rails(a,flare,w)
    const holes=[]
    for(const [i,x] of decks.entries()){
      const q=lines[i]
      holes.push({a:-95.681,z:-85.681,l:x-1.403,r:x+1.403})
      const g=facing(b,-78.813,x,-1)
      g.box('paint',0,0,2.323,3.598,.512,.114,0x151b1c)
      const branch=['West End','Culver','Brighton','Sea Beach'][i]
      g.sign(wayfinding(b,i?'Manhattan via '+branch:'Via steps to West End',q),.07,0,2.325,3.562,.493,1)
      g.sign(wayfinding(b,'Exit Surf Av & Stillwell Av'),-.07,0,2.325,3.562,.493,-1)
      for(const s of directions)g.box('column',0,1.5*s,2.636,.035,.402,.047,mint)
      if(i!==1&&i!==3)continue
      const u=(decks[i]+decks[i-1])/2
      for(const v of [-91.347,-76.161]){
        b.box('column',v,u,1.286,.413,2.665,.43,blue)
        b.box('steel',v,u,.177,.517,.361,.524,silver)
        b.box('column',v,u,2.433,.64,.445,.588,mint)
        state.blocks.push(box(lower,v-.244,v+.244,u-.242,u+.242))
      }
    }
    crossingSigns(b,-82.476,true)
    let prev=-w
    for(const [l,r] of [...decks.map(x=>[x-1.437,x+1.437]),[-nearSteps.width/2,nearSteps.width/2]].sort((a,b)=>a[0]-b[0])){
      rails(z,prev,l);prev=r
    }
    rails(z,prev,w)
    for(let u=-25.011;u<w;u+=2.933){
      spans(a,z,u-.171,u+.171,holes,(v,q)=>{
        if(q-v<.141)return
        b.box('column',(v+q)/2,u,2.626,.225,.152,q-v,blue)
        for(let t=v+1.363;t<q-1.198;t+=2.555)b.box('lamp',t,u,2.513,.216,.073,2.382,0xffebc6)
      })
    }
    spans(a,z,-w,w,holes,(a,z,l,r)=>b.box('paint',(a+z)/2,(l+r)/2,2.773,r-l,.116,z-a,pearl))
  })
  return [{axis:lower,a:-92.3,z:-75.61,lanes:[-11.695,11.695],spacing:5.827}]
}
