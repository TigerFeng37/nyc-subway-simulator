// The active platform stairs and the surviving stairs across the
// westbound A/C have black stringers with yellow grips. Only the inner
// two islands have cuts into the accessible portion of the mezzanine.
import type {BayContext,Opening} from './nyc-bay.ts'
import type {Line} from './hub-plan.ts'
import {type Batch,HALF,PI,random,tint} from './geometry.ts'
import {reveal} from './atlas-service-stairs.ts'
import {porcelain} from './bmt-ceramic.ts'
import {downBoard,formerExit,upBoard} from './hoyt-ceramic.ts'

export const height=4.03,ceiling=2.989
const dark=0x252627,ochre=0xe3b136
const count=24,tread=.289,span=count*tread

function grille(b:Batch,o:Opening,f:number){
  const {a,z,l,r,ascent:k}=o,back=k===1?a:z
  for(const j of [-1,0,1]){
    const length=j?z-a:r-l-.146,x=j>0?r-.073:l+.073
    const n=Math.ceil(length/.145)
    const pos=(u:number,v:number)=>b.coord(j?a+u:back,j?x:x+u,f+v)
    for(const h of [.085,1.045])b.rod('column',pos(0,h),pos(length,h),.029,dark,.068)
    for(let i=0;i<=n;i++){
      const heavy=i%9===0||i===n
      b.box('column',j?a+i*length/n:back,j?x:x+i*length/n,f+.539,
        heavy?.073:.021,1.079,heavy?.073:.021,dark)
    }
    if(j)b.box('base',(a+z)/2,x,f+.044,.134,.088,length,dark)
    else b.box('base',back,(l+r)/2,f+.044,length,.088,.138,dark)
  }
  const head=k===1?z:a
  b.box('paint',head+k!*.074,(l+r)/2,f+.006,r-l-.159,.012,.145,ochre)
}

function stone(ctx:BayContext,o:Opening,live:boolean){
  const {b,f,y}=ctx
  const {a,z,l,r,ascent:k}=o,x=(l+r)/2,w=r-l
  const at=(u:number)=>(k===1?a:z)+u*k!
  const rand=random(Math.round((a+z)*40)),tile=porcelain(b),step=height/count
  const n=live?count:Math.floor((y-f)/step)
  const run=n*tread
  // Across the Fulton track the stair vanishes into a sealed ceiling.
  // Stop its handrails there, clear of the Bond Street passage above.
  const rail=live?run:Math.min(run,(y-f-1.04)*span/height)
  for(let i=0;i<n;i++){
    const d=at(tread*(i+.5)),h=f+step*(i+1)
    const c=tint(live?0x858078:0x61594e,.836+.284*rand())
    b.box('base',d,x,h-.155,w-.122,.309,tread+.002,c)
    b.box('rubber',d,x,h+.002,w-.152,.011,tread-.03,live?0x66635e:0x4d4740)
    b.box('steel',at(i*tread+.01),x,h-.018,w-.125,.034,.037,live?0xbbbcb4:0x7f7770)
    if(!i||i===n-1)b.box('paint',d,x,h+.009,w-.166,.009,.146,live?ochre:0xa1864e)
  }
  for(const s of [-1,0,1]){
    if(!live&&!s)continue
    const u=x+s*(w/2-.082)
    const pt=(d:number,v:number)=>b.coord(at(d),u,f+d*height/span+v)
    if(s){
      const edge=u-s*.078
      b.ribbon(tile,0xe4dccb,1,(t,j)=>{
        const v=j?Math.max(.01,t*(n*step-.146)):.003
        return [b.coord(at(run*t),edge,f+v),run*t/1.8288,v/1.8288]
      })
      b.rod('column',pt(0,-.057),pt(run,-.057),.173,dark,.123)
      b.rod('steel',pt(0,.084),pt(run,.084),.027,0x767571,.151)
    }
    for(let i=0;i<=Math.ceil(rail/tread);i++){
      const d=Math.min(rail-.031,i*tread+.012)
      if(!s&&i%4!==0)continue
      const width=i%4?.021:.042
      b.box('column',at(d),u,f+d*height/span+.572,width,.962,width,dark)
      if(s&&d+tread/2<rail)b.box('column',at(d+tread/2),u,f+d*height/span+.655,.021,.962,.021,dark)
    }
    b.rod('column',pt(0,.995),pt(rail,.995),.034,dark,.073)
    b.rod(live&&!s?'chrome':'paint',pt(0,1.04),pt(rail,1.04),.033,
      live&&!s?0xbdbcb5:ochre,.069)
  }
  const back=at(run)
  b.ribbon(tile,0xece5d9,1,(t,j)=>[b.coord(back,x+(t-.5)*(w-.26),j?y:f),t*(w-.26)/1.8288,j*(y-f)/1.8288])
  b.box('base',back,x,f+.086,w-.237,.172,.079,0x636060)
  b.face('shadow',at(run/2),x,f+.019,w*1.18,run*1.21,0,0xffffff,-HALF)
}

function plate(b:Batch,d:number,x:number,h:number,k:number,key:string,w:number,t:number){
  b.box('column',d,x,h,w+.035,t+.028,.069,0x17181b)
  b.face(key,d-k*.041,x,h,w,t,k>0?0:PI)
}

export function formerStair(ctx:BayContext,d:number,x:number,k:number,closed:boolean){
  const w=2.898
  const o:Opening={a:d-span/2,z:d+span/2,l:x-w/2,r:x+w/2,opening:'up',ascent:k}
  stone(ctx,o,false)
  const {b,f,y}=ctx,foot=d-k*(span/2+.167)
  if(closed){
    b.box('column',foot,x,(y+f)/2,w,y-f,.059,0x2f2e2c)
    for(let i=-11;i<=11;i++)
      b.box('steel',foot-k*.046,x+i*.119,(f+y)/2,.028,y-f,.032,0x4d4b41)
    for(const h of [.152,.896,1.987,2.44])
      b.box('steel',foot-.057*k,x,f+h,w,.068,.06,0x4d4b41)
    return
  }
  const key=formerExit(b)
  plate(b,foot-.347*k,x,y-.717,k,key,2.134,.468)
  for(const s of [-1,1])b.box('steel',foot-.347*k,x+.786*s,y-.281,.026,.59,.025,dark)
}

export function hoytAccess(ctx:BayContext,line:Line){
  const {deck,f,y,b,north}=ctx
  const x=(deck.left+deck.right)/2,w=3.484
  // The west return and the opposed pair open to a single paid room.
  // Positive d in this station is toward Hoyt, negative toward Bond.
  for(const [offset,orientation] of [[38.796,-1],[15.205,-1],[-8.225,1]]){
    const d=line.axis.d+offset*north,k=north*orientation
    const o:Opening={a:d-span/2,z:d+span/2,l:x-w/2,r:x+w/2,
      opening:'up',ascent:k,rise:height,sideWall:.16}
    ctx.openings.push(o)
    line.flights.push({ctx,o,from:0,to:height,divided:true,profile:t=>t})
    stone(ctx,o,true)
    reveal(ctx,o,y,f+height)
    grille(b,o,f+height)
    const foot=d-k*(span/2+.594),head=d+k*(span/2+.282)
    const first=deck.uptown===(orientation===1)
    const key=downBoard(b,deck.uptown,first)
    plate(b,foot,x,f+2.563,k,upBoard(b,deck.uptown),3.046,.49)
    plate(b,head,x,f+height+2.486,-k,key,3.045,.432)
    b.face(deck.panels.name,foot+k*.041,x,f+2.563,3.046,.49,k>0?PI:0)
    b.face(deck.panels.name,head-k*.041,x,f+height+2.486,3.045,.432,k>0?0:PI)
    // The sign on the rear edge is readable looking down the stairs.
    plate(b,d-k*(span/2-.194),x,f+height-.241,-k,key,3.045,.432)
    for(const s of [-1,1]){
      b.box('steel',foot,x+s*1.286,(y+f+2.764)/2,.032,y-f-2.764,.032,dark)
      b.box('steel',head,x+s*1.286,f+height+2.844,.032,.294,.032,dark)
    }
  }
  // The bright painted ribs between the post rows end against each
  // well. Leave the black track ceiling and the stair openings exposed.
  const gaps=ctx.openings.filter(q=>q.l<deck.right&&q.r>deck.left).sort((a,z)=>a.a-z.a)
  let a=deck.a
  const roof=(z:number)=>{
    if(z-a<.03)return
    b.sweep('base',a,z,[[deck.left+.72,y-.094,.808],[x,y-.094,1.09],
      [deck.right-.72,y-.094,.808]],0xf5eddd,2.438)
    for(let v=a+1.139;v<z-.142;v+=1.524)
      b.box('base',v,x,y-.155,deck.right-deck.left-2.084,.139,.238,0xece6dc)
  }
  for(const o of gaps){roof(o.a);a=o.z}
  roof(deck.z)
}
