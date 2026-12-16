import type {Batch} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {installLift} from './hub-lift.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {wayfinding} from './union-stairs.ts'
import {plate,label} from './union-signs.ts'
import {halfCab,iron,innerCab,outerCab,steel,street,low,middle,transverse,directions} from './broadway-96-plan.ts'

// The upper doors face one another across the main room. Each shaft
// descends between the stairs, across the width of the island.
export function lifts(state:Layout,b:Batch){
  const rise=street-low,depth=outerCab-innerCab,width=2*halfCab,cap=rise+3.737
  for(const k of [-1,1]){
    const code=k<0?'EL145':'EL146'
    const axis=transverse(middle,k*outerCab,low,-k)
    const tag=plate(b,'96-'+code,320,96,(p,w,h)=>{
      p.fillStyle='#151619';p.fillRect(0,0,w,h)
      label(p,code.replace('EL','EL '),w/2,h/2,65,w-21,'#fff','center')
    })
    installLift(state,b,{axis,code,depth,width:width-.296,door:1.218,through:true,rise})
    run(state,b,axis,()=>{
      for(const s of [-1,1]){
        const x=s*(halfCab-.046)
        b.box('glass',depth/2,x,cap/2,.023,cap,depth,0x7d9da4)
        for(const d of [.062,depth*.5,depth-.062]){
          const w=d===depth*.5?.06:.143
          b.box('steel',d,x,cap/2,.107,cap,w,steel)
          b.box('chrome',d,x+s*.058,cap/2,.018,cap,w*.36,0xe0ded7)
        }
        for(const h of [.151,1.188,2.644,3.61,5.392,rise-.176,rise+.144,rise+1.139,rise+2.468,cap-.155])
          b.box('steel',depth/2,x,h,.121,.078,depth,steel)
        const d=s<0?0:depth,y=s<0?0:rise
        // Full-height glass over one entrance and below the other.
        const l=s<0?2.711:0,h=s<0?cap:rise
        b.box('glass',d,0,(l+h)*.5,width,h-l,.034,0x6b888c)
        b.box('steel',d,0,(l+h)*.5,.066,h-l,.079,steel)
        for(let i=0;i<5;i++){
          b.box('steel',d,0,l+(h-l)*i/5,width,.079,.075,steel)
        }
        if(s>0)b.box('glass',d,0,y+3.16,width,.988,.045,0x8ba4a7)
        for(const t of [-1,1]){
          const u=t*(halfCab+.615)/2
          b.box('steel',d,u,y+1.109,halfCab-.615,2.218,.109,0xb4b2a9)
          b.box('chrome',d+s*.044,t*.637,y+1.097,.073,2.194,.08,0xd3ccc0)
          b.box('rubber',d+s*.069,t*.884,y+1.132,.189,.412,.044,iron)
          b.box('steel',d+s*.092,t*.884,y+1.111,.164,.301,.026,0x99968a)
          b.pipe('chrome',d+s*.122,d+s*.088,t*.884,y+1.116,.058,0xd6d6ce)
          b.pipe('lamp',d+s*.129,d+s*.118,t*.884,y+1.116,.023,0x92ed73)
        }
        b.box('steel',d,0,y+2.459,width,.521,.115,steel)
        b.box('steel',d,0,y+.006,1.3,.011,.192,0x8b897d)
        b.box('base',d,0,y+2.45,width-.091,.443,.146,iron)
        flushPanel(b,wayfinding(b,s<0?'Exit 95 St & 96 St':directions(k>0),s<0?'':'123',s<0?code:''),
          d,0,y+2.448,width-.138,.409,s*.083)
        flushPanel(b,tag,d,.961,y+2.062,.327,.102,s*.071)
      }
      b.box('steel',depth/2,0,cap,width+.154,.381,depth+.184,steel)
      b.box('chrome',depth/2,0,cap-.156,width+.164,.046,depth+.219,0xccc9b7)
    })
  }
}
