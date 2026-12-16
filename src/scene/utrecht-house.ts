// The Sea Beach end houses straddle the cutting. At the 62 St end
// the same building also carries the stair up to the West End bridge.
import type {Batch} from './geometry.ts'
import {PI} from './geometry.ts'
import {type Axis,type Layout,type Room,local,mapped,position} from './hub-plan.ts'
import {at,box,line,room,run,strip} from './hub-room.ts'
import {spanFlight} from './hub-paid.ts'
import {cuts} from './paid-wells.ts'
import {fareControl} from './fare-control.ts'
import {entranceFace,gateArrow,label,plate,transferFace} from './union-signs.ts'
import {ceramic} from './irt-surfaces.ts'
import {across,spans} from './outdoor-members.ts'
import {wayfinding} from './union-stairs.ts'
import {panel} from './mixed-station.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {annex,bridge,cream,green,house,lowerRoof,nEdge,nEnd,nStart,stairX,
  street,topShaft} from './utrecht-plan.ts'

const bronze=0x66543c,steel=0xa9aeaa

// Set the lights in the reveal, with opaque spandrels below and the
// narrow top transoms above. All dimensions are local to this wall.
export function sash(b:Batch,a:number,z:number,x:number,y:number,h:number,colour=green){
  const n=Math.max(1,Math.round((z-a)/1.12)),w=(z-a)/n
  const m=(a+z)/2
  b.box('glass',m,x,y+h/2,.055,h,z-a,0x99b5ac)
  for(const v of [y,y+h*.7,y+h])b.box('column',m,x,v,.13,.075,z-a+.065,colour)
  for(let i=0;i<=n;i++){
    const d=a+w*i
    b.box('column',d,x,y+h/2,.119,h,.073,colour)
    if(i<n)b.box('column',d+w/2,x,y+h/2,.05,h,.026,colour)
  }
  b.box('cement',m,x,y-.073,.263,.089,z-a+.104,cream)
}
function wall(b:Batch,a:number,z:number,x:number,k:number,height:number){
  const brick=exteriorSkin(b,'brick')
  const outer=x+k*.147,mid=(a+z)/2,len=z-a
  for(const [u,v] of [[0,1.207],[2.761,height]]){
    b.sweep(brick,a,z,[[outer,u],[outer,v],[x,v],[x,u]],0xd2ab7e,1.152)
    b.box('paint',mid,x-k*.019,u+.079,.056,.159,len,u?green:0x65655e)
  }
  sash(b,a,z,x+k*.077,1.207,1.554)
  const n=Math.max(1,Math.round(len/3.762))
  for(let i=0;i<=n;i++){
    const d=a+i*len/n
    b.box('cement',d,x+k*.092,height/2,.354,height,.279,0xb89f79)
    for(const h of [.235,height-.164])b.box('cement',d,x+k*.11,h,.409,.285,.403,cream)
  }
  b.box('column',mid,x,height-.054,.492,.179,len+.485,green)
  b.box('steel',mid,x+k*.273,height+.078,.133,.188,len+.578,bronze)
}

// Glazed spandrels, inset lozenges, and a pair of reveals below the
// green lintel. These repeat at the old and new ends of the station.
function accent(b:Batch,d:number,x:number,w:number){
  const panes=ceramic(b,'square')
  for(const side of [-1,1]){
    const u=d+side*.092,h=1.59
    b.box('cement',u,x,h,w,1.662,.135,0xc9ad7c)
    b.box('column',u+side*.082,x,h,w-.128,1.527,.034,green)
    b.box(panes,u+side*.112,x,h,w-.247,1.419,.037,0xf6efd6)
    for(const k of [-1,1]){
      b.box('column',u+side*.122,x,h+k*.501,w-.277,.076,.041,green)
      b.box('paint',u+side*.127,x,h+k*.402,w-.277,.042,.043,0xcfa046)
    }
    for(const [j,c] of [green,cream,0xd3a44e,green].entries()){
      const size=.719-.151*j
      b.box('paint',u+side*(.154+j*.012),x,h,size,size,.027,c,0,0,PI/4)
    }
  }
  b.box('cement',d,x,.701,w+.167,.117,.518,cream)
}

function entrance(b:Batch,d:number,dir:number,main:boolean){
  const w=main?4.648:3.366,top=3.168
  const key=plate(b,main?'utrecht-62-entrance':'utrecht-15-entrance',1300,212,
    entranceFace(main?'62 St / New Utrecht Av':'New Utrecht Av',main?'DN':'N',main))
  for(const k of [-1,1]){
    const x=k*(w/2+1.412)
    b.box('cement',d,x,top/2,2.849,top,.221,cream)
    b.box('column',d,x,.211,2.86,.422,.255,0x575b59)
    b.box('column',d,x,top-.189,2.862,.382,.269,green)
    accent(b,d,x,2.167)
    const p=k*(w/2+.154)
    b.box('column',d,p,1.447,.174,2.892,.197,green)
    b.pole('steel',d+dir*.367,p,2.436,.047,1.527,bronze)
    b.pole('paint',d+dir*.367,p,3.086,.165,.239,0x219751)
    b.pole('strip',d+dir*.367,p,2.94,.146,.094,0xd6e5c9)
  }
  const n=main?4:3
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    b.box('column',d,x,1.174,w/n-.028,2.354,.129,green)
    for(const k of [-1,1]){
      b.box('glass',d+k*.086,x,1.496,w/n-.159,1.414,.035,0x8c9e9c)
      b.box('steel',d+k*.104,x,1.04,w/n-.098,.057,.068,steel)
      b.box('steel',d+k*.081,x,.143,w/n-.118,.279,.036,steel)
    }
  }
  b.box('column',d,0,2.819,w+.33,.921,.303,green)
  b.face(key,d+dir*.159,0,2.823,w,.163*w,dir>0?PI:0)
  b.box('column',d+dir*.537,0,3.352,w+.587,.126,1.433,green)
  b.box('lamp',d+dir*.865,0,3.263,w-.68,.038,.135,0xfff8da)
}

// Intermediate columns carry the upper bridge and interrupt the long
// spans of the glazed street hall. Keep both T stair mouths and the
// turning space in front of each elevator clear.
function columns(state:Layout,b:Batch,main:boolean){
  const height=lowerRoof-.09,finish=ceramic(b,'subway')
  for(const d of main?[70.096,75.039,81.083,87.353,94.16]:[-89.94,-82.153,-75.196]){
    spans(d-.119,d+.119,-nEdge,nEdge,main?[topShaft,{a:83.147,z:91.123,l:stairX-1.747,r:stairX+1.747}]:[],
      (a,z,l,r)=>across(b,(a+z)/2,l,r,height-.012,.235,.144,green))
    for(const x of main?[-7.239,2.867,7.206]:[-7.18,7.18]){
      b.box('cement',d,x,height/2,.329,height,.367,0xd3b788)
      b.box(finish,d,x,.818,.391,1.633,.417,0xefead9)
      for(const [h,u,w,c] of [[.162,.324,.44,0x575b58],[1.567,.112,.41,green],
        [1.681,.047,.411,0xb5844c],[height-.266,.311,.443,cream],[height-.078,.121,.612,green]]){
        b.box('column',d,x,h,w,u,w+.03,c)
      }
      state.blocks.push(box(house,d-.23,d+.23,x-.223,x+.223))
    }
  }
}

// The secondary entrances use full-height rotors rather than a row of
// waist-high tripods. The central spindle carries three radial combs.
export function fullHeight(b:Batch,d:number,x:number,count:number,w:number){
  const top=2.362,m=x-(count-1)*.657
  b.box('column',d,x,top,w,.193,1.351,green)
  for(const dir of [-1,1]){
    const start=x+dir*count*.657,end=x+dir*w/2
    const bars=Math.ceil(Math.abs(end-start)/.126)
    for(let i=0;i<=bars;i++)b.box('column',d,start+(end-start)*i/bars,top/2,.034,top,.04,green)
    for(const h of [.09,1.167,top-.104])b.box('column',d,(start+end)/2,h,Math.abs(end-start),.061,.084,green)
  }
  for(let i=0;i<count;i++){
    const at=m+1.314*i
    b.pole('steel',d,at,1.149,.068,2.298,steel)
    for(let j=0;j<=12;j++){
      const a=PI*(.5+j/12)
      b.pole('column',d+.61*Math.sin(a),at+.61*Math.cos(a),1.109,.021,2.218,green)
      for(let k=0;k<3;k++){
        const phi=2*PI*k/3+.35,h=.162+j*.166
        b.rod('chrome',b.coord(d,at,h),b.coord(d+.509*Math.sin(phi),at+.509*Math.cos(phi),h),.026,steel)
      }
    }
    b.box('column',d,at+.568,1.15,.093,2.3,.157,green)
    for(const k of [-1,1]){
      b.box('rubber',d+.316*k,at+.557,1.22,.173,.279,.238,0x202424)
      b.box('light',d+.441*k,at+.557,1.328,.11,.017,.015,0x63d992)
    }
  }
}

function booth(b:Batch){
  const d=nEnd+2.643,x=3.417
  b.box('steel',d,x,.496,2.221,.978,1.855,0x8e928d)
  b.box('steel',d,x,1.016,2.38,.078,2.044,steel)
  b.box('glass',d,x,1.632,2.161,1.186,1.841,0xa2b9b4)
  for(const k of [-1,1]){
    for(const dx of [-1.097,0,1.097])b.box('steel',d+k*.948,x+dx,1.601,.069,1.24,.062,steel)
    b.box('rubber',d-.94,x+k*.366,1.338,.472,.297,.048,0x282827)
    b.box('column',d+.428,x+k*.629,1.278,.525,.462,.137,green)
  }
  b.box('column',d,x,2.321,2.266,.237,1.99,green)
  const name=plate(b,'utrecht-agent',640,88,(p,w,h)=>{
    p.fillStyle='#202524';p.fillRect(0,0,w,h)
    label(p,'Station Agent',w/2,h/2,62,w*.9,'#fff','center')
  })
  b.face(name,d-1.001,x,2.321,1.552,.212,0)
}

// Street deck visible from the train. Reverse the landing rectangles into
// Sea Beach coordinates so that the beams stop exactly at the cut edges.
function undercroft(state:Layout,b:Batch,q:Room,openings:Room[]){
  const cuts=openings.map(o=>mapped(o.axis,o,q.axis))
  run(state,b,q.axis,()=>{
    spans(q.a,q.z,q.l,q.r,cuts,(a,z,l,r)=>{
      b.box('cement',(a+z)/2,(l+r)/2,-.117,r-l,.232,z-a,0xa99b83)
    })
    for(let d=q.a+.217;d<q.z;d+=2.286){
      spans(d-.151,d+.151,q.l,q.r,cuts,(a,z,l,r)=>{
        if(z-a<.299)return
        b.box('column',d,(l+r)/2,-.323,r-l,.196,.109,green)
        b.box('column',d,(l+r)/2,-.433,r-l,.056,.283,green)
      })
    }
    for(const x of [-5.79,-1.93,1.93,5.79]){
      b.box('column',(q.a+q.z)/2,x,-.301,.343,.196,q.z-q.a,0x434944)
    }
  })
}

function hall(state:Layout,b:Batch,main:boolean,above:Room[]){
  const n=state.lines.get('N04')!
  const {holes}=cuts(state,street,(l,q)=>l===n&&
    (local(house,position(l.axis,(q.o.a+q.o.z)/2,(q.o.l+q.o.r)/2)).d>0)===main)
  const q=box(house,main?nStart:annex,main?nEnd:-73,-nEdge,nEdge)
  const {a,z,l,r}=q,ceiling=lowerRoof
  // Both entrances face north. The smaller building at 15 Av stands
  // on the far side of the avenue, opposite the direction of the stair.
  const end=z,back=a
  const sign=main?'62 St & New Utrecht Av':'15 Av & 63 St'
  const half=main?5.12:4.506
  room(state,b,q,ceiling,holes,above)
  undercroft(state,b,q,holes)
  run(state,b,house,()=>{
    wall(b,a,z,l,-1,ceiling);wall(b,a,z,r,1,ceiling)
    columns(state,b,main)
    for(const x of [-6.665,-.538,5.527])strip(b,a+.216,z-.238,x,ceiling-.218,true)
    for(const dx of [-1,1]){
      const x=dx*(nEdge+half)/2
      b.box('cement',end,x,ceiling/2,nEdge-half,ceiling,.179,cream)
      b.box('base',end,x,.14,nEdge-half,.264,.206,green)
      accent(b,end,x,nEdge-half-.943)
    }
    const split=main?85.22:-86.53
    const side=(q:number)=>plate(b,'utrecht-N-split-'+q,1344,218,
      transferFace(q>0?'Manhattan & Queens':'Coney Island','N',-q))
    const exit=gateArrow(b,sign,0,main)
    panel(b,split,main?-.127:-2.487,ceiling,2.916,
      main?plate(b,'utrecht-D-bend',1344,218,transferFace('62 St','D',-1)):exit,side(-1))
    panel(b,split,main?3.156:1.066,ceiling,2.916,exit,side(1))
    if(main){
      panel(b,81.69,stairX,ceiling,3.288,wayfinding(b,'Manhattan & Coney Island','D'),
        wayfinding(b,'Sea Beach','N','',true))
      panel(b,91.066,1.166,ceiling,3.056,gateArrow(b,sign,0,true),
        wayfinding(b,'Manhattan & Queens','N'))
      booth(b)
    }else{
      fullHeight(b,end-6.12,0,3,2*half)
      panel(b,end-7.428,0,ceiling,3.189,gateArrow(b,sign,0,false),wayfinding(b,'Sea Beach','N'))
    }
    entrance(b,end+(main?6.12:0),1,main)
  })
  // Side sash beyond the far end gives a view down the cutting.
  line(state,b,at(house,back,l),at(house,back,r),street,len=>wall(b,0,len,0,1,ceiling))
  if(main){
    const axis:Axis={...house,s:house.c,c:-house.s}
    run(state,b,axis,()=>{
      fareControl({...n.ctx[0],b,f:0,y:ceiling},{a:-half,z:half,x:-end,s:1,street:sign,
        upper:true,lanes:5,highExit:true,openRear:true})
    })
  }else{
    state.blocks.push(box(house,end-6.8,end,-half-.188,half+.188))
    run(state,b,house,()=>{
      for(const s of [-1,1])wall(b,end-6.12,end,s*half,s,ceiling)
    })
  }
  // Cap the masonry and cover the paid half of the station house. The
  // upper landing occupies the western roof over the main hall.
  run(state,b,house,()=>{
    const roof=exteriorSkin(b,'roof')
    const top=ceiling+.117
    const cut=above.map(p=>mapped(p.axis,p,q.axis))
    spans(a,z,l-.23,r+.23,cut,(a,z,l,r)=>{
      // The deck also casts the continuous shadow between the beams.
      b.box('cement',(a+z)/2,(l+r)/2,top-.059,r-l,.105,z-a,0x897868)
      b.sweep(roof,a,z,[[l,top-.16],[l,top],[r,top],[r,top-.16]],green,2.3)
    })
    for(const end of [a,z])b.box('column',end,0,top-.069,r-l+.49,.161,.187,green)
  })
}

export function houses(state:Layout,b:Batch){
  const n=state.lines.get('N04')!
  const stair=spanFlight(state,b,n,house,83.147,stairX,3.362,bridge,lowerRoof,green)
  hall(state,b,true,[stair.low,topShaft])
  hall(state,b,false,[])
  // No second floor cut on the 15 Av building.
  return [
    {axis:house,a:68.5,z:93.216,lanes:[-1.084,1.147],spacing:8.041},
    {axis:house,a:-90.816,z:-74.447,lanes:[-.8,.8],spacing:13.518}
  ]
}

export function topOpening(state:Layout){
  const flight=state.lines.get('N04')!.flights.find(q=>q.axis===house)!
  return box({...house,h:bridge},flight.o.a,flight.o.z,flight.o.l,flight.o.r)
}
