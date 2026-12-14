// Lexington Avenue north of the Grand Central curve. At 59 St two pairs
// of two-track platforms straddle the 60 St tunnel and the cross passage.
import type {BayContext} from './nyc-bay.ts'
import {type Batch,HALF,PI,random} from './geometry.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {tablet,enamel} from './irt-ceramics.ts'
import {ceramic} from './irt-surfaces.ts'
import {postPair} from './nyc-sign-placement.ts'

const bay=4.572
const navy=0x24416b,cream=0xe1dac6,slate=0x353b3a
const express=(ctx:BayContext)=>ctx.station.st.nyc!.level==='lower'

export function eastAccess(ctx:BayContext){
  const {b,id,deck,north,f,y,openings,labels,fare}=ctx
  const {d,inward:s,left,right,uptown}=deck
  const x=s>0?right-1.2:left+1.2
  const q=accessBay(b,d,x,f,y,north,labels,express(ctx)?0x264c45:ctx.plan.site.post)
  if(id==='630'){
    // The crossunder at the 52 St end leads to the 53 St IND concourse.
    q.elevator(42,-1,uptown?'EL201':'EL202',0,2.19)
    q.stair(54,-1,2.018,wayfinding(b,'Lexington Av–53 St','EF','',true),3.92,0,true,'to-F11')
    if(!uptown)q.escalator(69,1,'ES253X',3.83,0,1.68,undefined,false,'52 St & Lexington Av')
    fare(3,'51 St & Lexington Av',16.36)
    if(!uptown)fare(-65,'50 St & Lexington Av',8.67)
  }else if(express(ctx)){
    const via=wayfinding(b,'Lexington Av Local','6')
    // Each platform has two stairs to the intermediate level and an
    // up-only escalator direct to its corresponding local platform.
    q.stair(27,1,2.14,wayfinding(b,'Broadway Line','NRW'),3.82,0,false,'R11')
    q.stair(5,-1,2.14,via,3.82,0,false,'629-6')
    q.escalator(-35,-1,uptown?'ES211':'ES212',15.3,0,1.71,'629-6',false,
      uptown?'Uptown 6 & Exit':'Downtown 6 & Exit')
  }else{
    fare(31,'60 St & Lexington Av',11.34)
    fare(-56,'59 St & Lexington Av',15.26)
    q.stair(46,1,2.09,wayfinding(b,'Broadway Line','NRW','',true),4.22,0,true,'R11')
    q.stair(15,-1,2.07,wayfinding(b,'Queens & Downtown','NRW','',true),4.19,0,true,'R11')
    q.stair(-9,-1,2.08,wayfinding(b,uptown?'Uptown Express':'Downtown Express','45','',true),4.57,0,true,'629-4')
    q.arrival(-24,-1,uptown?'ES213':'ES214')
    q.arrival(-41,-1,uptown?'ES211':'ES212')
    if(!uptown)q.arrival(63,1,'ES215')
  }
  openings.push(...q.openings)
}

// The smooth columns upstairs have cast shoes and flared capitals.
// The 1962 construction below uses boxy green built-up steel posts.
export function eastColumn(ctx:BayContext,d:number,x:number,signed:boolean){
  const {b,deck:{panels},y,f}=ctx
  const dark=express(ctx),color=dark?0x26483f:ctx.plan.site.post
  const top=y-.333,mid=(top+f)/2
  if(dark){
    b.box('column',d,x,mid,.406,top-f,.064,color)
    for(const k of [-1,1]){
      b.box('column',d,x+k*.19,mid,.065,top-f,.376,color)
      b.box('paint',d+k*.183,x,mid,.341,top-f,.023,0x203e37)
      for(let h=.201;h<top-f;h+=.3048)b.box('paint',d+k*.203,x+.131,f+h,.034,.032,.023,color)
    }
    b.box('base',d,x,f+.056,.504,.112,.454,slate)
    b.box('column',d,x,top-.087,.526,.174,.501,color)
  }else{
    b.pole('column',d,x,mid,.164,top-f,color)
    for(const [h,r,t] of [[.055,.221,.11],[.14,.191,.076],[.195,.172,.033]]){
      b.pole('column',d,x,f+h,r,t,color)
      b.pole('column',d,x,top-h,r*1.23,t,color)
    }
    b.box('steel',d,x,top-.041,.558,.084,.546,color)
    if(signed)for(const k of [-1,1])b.pole('paint',d,x,f+1.7+k*.165,.169,.006,0x252627)
  }
  if(signed)postPair(b,panels.pole,d,x,f+1.699,dark?.43:.338,.34)
}

function band(b:Batch,id:string,number:boolean){
  const palette=id==='630'?['#bead82','#867656','#3b5577','#efddbc']:['#ad9147','#526672','#253e66','#dbc28f']
  return enamel(b,'east-'+id+'-band-'+number,1152,144,(c,w,h)=>{
    const [field,rim,blue,gold]=palette,rng=random(+id)
    c.fillStyle=rim;c.fillRect(0,0,w,h)
    c.fillStyle=gold;c.fillRect(0,7,w,h-14)
    c.fillStyle=field;c.fillRect(0,12,w,h-24)
    for(const x of [130,576,1022]){
      c.fillStyle=rim;c.fillRect(x-35,0,70,h)
      c.fillStyle=blue;c.fillRect(x-25,3,50,h-6)
      for(const s of [-1,1]){
        c.save();c.translate(x,72+s*20);c.rotate(PI*.25)
        c.fillStyle=rim;c.fillRect(-19,-19,38,38)
        c.fillStyle=gold;c.fillRect(-13,-13,26,26)
        c.restore()
      }
    }
    if(number){
      c.fillStyle=blue;c.fillRect(464,0,224,h)
      c.strokeStyle=gold;c.lineWidth=5;c.strokeRect(475,8,202,h-16)
      c.textAlign='center';c.textBaseline='middle';c.font='118px Georgia,serif'
      c.fillStyle='#fff6da';c.fillText(id==='629'?'59':'51',576,79,180)
    }
    for(let y=0;y<h;y+=6)for(let x=0;x<w;x+=6){
      c.fillStyle=rng()>.49?'#201a1b3d':'#ffffdf23';c.fillRect(x,y,6,6)
      c.fillStyle='#271f2247';c.fillRect(x,y,6,.87);c.fillRect(x,y,.92,6)
    }
  })
}

function expressWall({b,deck,f,y,north}:BayContext,x:number,s:number,a:number,z:number){
  const tile=ceramic(b,'square')
  b.sweep(tile,a,z,[[x,f,.46],[x,f+.33,.93],[x,f+1.72,1.17],[x,y,.66]],0xfffefd,1.2192,.81)
  b.sweep('paint',a,z,[[x+s*.016,f],[x+s*.016,f+.139]],0x62625a)
  const strip=f+2.253
  b.sweep(tile,a,z,[[x+s*.024,strip],[x+s*.024,strip+.535]],navy,1.2192,.85)
  for(const v of [strip,strip+.535])
    b.sweep('paint',a,z,[[x+s*.026,v-.026],[x+s*.026,v+.026]],0x192e48)
  // One surviving panel of the earlier green scheme toward the south
  // end of the uptown platform.
  for(let i=-4;i<=4;i++){
    const d=deck.d+north*(i*4*bay)
    if(d<a+1.57||d>z-1.57)continue
    const relic=deck.uptown&&i===-4
    const key=enamel(b,'east-59-'+relic,960,228,(c,w,h)=>{
      c.fillStyle=relic?'#28554d':'#294772';c.fillRect(0,0,w,h)
      c.fillStyle='#eeede3';c.font='147px "Helvetica Neue",Arial,sans-serif'
      c.textAlign='center';c.textBaseline='middle'
      c.fillText(relic?'59TH STREET':'59 STREET',w/2,122,894)
      c.fillStyle='#0a161836'
      for(let j=0;j<w;j+=57)c.fillRect(j,0,1.65,h)
      for(let j=0;j<h;j+=57)c.fillRect(0,j,w,1.65)
    })
    if(relic)b.box('base',d,x+s*.023,f+1.704,.051,.736,2.86,0x859787)
    b.face(key,d,x+s*.056,relic?f+1.704:strip+.268,relic?2.69:2.062,relic?.623:.51,s*HALF)
  }
}

export function eastWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,id,deck,f,y}=ctx
  b.sweep('liner',a,z,[[x,-.44,.4],[x,f]],0x635c51,1.91,.87)
  if(express(ctx))return expressWall(ctx,x,s,a,z)
  const modern=id==='630'
  const base=modern?.141:.17,trim=modern?0xbda991:0x768679
  const tile=ceramic(b,modern?'upright':'subway')
  const falloff=(d:number)=>.91+.32*Math.sin((d-deck.d)*PI/bay)**2
  b.sweep(tile,a,z,[[x,f,.44],[x,f+base],[x,f+1.97,1.13],[x,y-.84,1.09],[x,y,.4]],
    modern?0xd9c7aa:0xfffdf6,1.2192,.72,undefined,falloff)
  b.sweep('base',a,z,[[x+s*.029,f],[x+s*.029,f+base]],0x5f5344)
  const line=f+2.546
  for(const v of [line-.176,line+.183]){
    b.sweep('paint',a,z,[[x+s*.03,v-.034],[x+s*.03,v+.036]],modern?cream:trim)
  }
  if(modern){
    // Beige cladding returns at the projecting piers and three broken
    // courses of trim. The mosaic tablets remain behind glazed reveals.
    for(const v of [line-.328,line-.264,line-.19,f+.745,f+.19]){
      b.sweep('paint',a,z,[[x+s*.02,v-.02],[x+s*.045,v-.014],[x+s*.045,v+.02]],trim)
    }
  }
  const period=bay*.625
  for(let i=-31;i<=31;i++){
    const d=deck.d+i*period
    if(d<a+period/2||d>z-period/2)continue
    const name=i%4===0||modern&&Math.abs(i)===6
    b.face(band(b,id,!name&&i%2===0),d,x+s*.042,line,period+.002,.36,s*HALF)
    if(name){
      const level=f+1.845
      const p=x+s*(modern?.095:.009)
      if(modern){
        b.box('base',d,x+s*.046,level,.088,.943,2.916,0xfff5e6)
        for(const k of [-1,1]){
          b.box('paint',d+k*1.473,x+s*.081,level,.152,.975,.146,trim)
          b.box('paint',d,x+s*.095,level+k*.456,.202,.096,3.078,0xd3bea1)
          b.box('paint',d,x+s*.126,level+k*.387,.058,.043,2.826,cream)
          for(let j=-9;j<=9;j++)b.box('base',d+j*.151,x+s*.197,level+k*.456,.004,.085,.003,0x756b5c)
        }
      }
      b.face(tablet(b,id),d,p,level,2.725,.687,s*HALF)
    }else if(modern&&Math.abs(i)%4===2){
      const v=(f+line-.19)/2
      b.sweep(tile,d-.29,d+.29,[[x+s*.161,f,.72],[x+s*.161,line-.19]],0xccb496,1.2192,.61)
      for(const k of [-1,1])b.box('base',d+k*.291,x+s*.075,v,.168,line-.19-f,.048,0xbfaa8e)
      for(const offset of [.19,.76,2.118,2.22,2.327])
        b.box('paint',d,x+s*.104,f+offset,.235,.062,.68,trim)
    }
  }
}

export function eastUtilities(ctx:BayContext){
  const {b,y,deck,openings}=ctx
  const {a,z,left,right,inward:s}=deck
  const x=s>0?left:right
  for(let i=0;i<5;i++){
    const u=x+s*(1.68+i*.131)
    const r=i===1?.059:.043
    const v=y-.444
    for(let d=a;d<z;d+=bay){
      const end=Math.min(z,d+bay)
      if(openings.some(h=>h.opening!=='down'&&h.a<end&&h.z>d&&u>h.l-.1&&u<h.r+.1))continue
      b.pipe('column',d,end,u,v,r,i===3?0x776553:slate)
      if(i===0)b.box('steel',d,u+s*.25,v-.064,.79,.035,.053,0x63615d)
    }
  }
}
