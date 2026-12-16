import {type Batch,HALF,PI} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {blade,box,room,run} from './hub-room.ts'
import {controlEntry,plate,label} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {vending} from './queens-fares.ts'
import {booth,linedWall} from './main-street-halls.ts'
import {miniatures} from './main-street-art.ts'
import {porcelain} from './bmt-ceramic.ts'
import {bond,white} from './main-street-tile.ts'
import {depth,escalators,first,front,gates,half,high,iron,ivory,last,lift,outer,platform,
  plaza,returnWall,stairs,stairWidth,track,width} from './main-street-plan.ts'

function admission(state:Layout,b:Batch){
  const pitch=.972,edge=6*pitch,d=gates,h=2.461
  const reader=plate(b,'flushing-omny',152,205,(p,w,y)=>{
    p.fillStyle='#1a2027';p.fillRect(0,0,w,y)
    label(p,'OMNY',76,39,31,117,'#e0e9e6','center')
    label(p,'Tap here',76,172,26,129,'#eff2ec','center')
    p.strokeStyle='#99f3db';p.lineWidth=4
    for(let i=0;i<4;i++){p.beginPath();p.arc(53,106,13+14*i,-.686,.686);p.stroke()}
  })
  // The steel frames and wide exit leave real passages at ground level.
  // Raised tripod arms keep the ordinary lanes passable in the scene.
  for(let j=-6;j<=6;j++){
    const x=j*pitch
    state.blocks.push(box(track,d-.714,d+.714,x-.115,x+.115))
    b.box('base',d,x,.112,.284,.222,1.437,0x746e64)
    b.box('steel',d,x,.577,.237,.946,1.396,0xbab8b0)
    b.box('chrome',d,x,1.071,.247,.095,1.433,0x928d81)
    b.box('rubber',d+.569,x,1.139,.161,.224,.231,0x151c21)
    b.face(reader,d+.689,x,1.14,.148,.21,PI)
    b.box('light',d-.704,x,.949,.041,.093,.018,0x62dba7)
    for(const k of [-1,1]){
      b.pole('chrome',d+k*.528,x,1.636,.039,1.126,0xccc8ba)
      b.box('steel',d+k*.551,x,1.332,.183,.562,.124,0xaca99e)
      for(const y of [1.287,1.448])b.box('rubber',d+k*.617,x,y,.063,.073,.018,0x292c27)
    }
    b.box('chrome',d,x,2.168,.073,.072,1.063,0xc1beb1)
    if(j<6){
      b.box('rubber',d,x+.14,.822,.101,.211,.249,0x353838)
      for(const k of [-1,1])b.rod('chrome',b.coord(d,x+.184,.818),
        b.coord(d+k*.499,x+.276,.52),.029,0xbcb6a9)
    }
  }
  for(const k of [-1,1]){
    const jamb=edge+1.394,span=outer-jamb,x=(jamb+outer)/2
    state.blocks.push(box(track,d-.158,d+.158,k*outer,k*jamb))
    for(let j=0;j<=24;j++)b.box('column',d,k*(jamb+j*span/24),h/2,.038,h,.059,iron)
    for(const y of [.13,.29,1.998,2.186])b.box('column',d,k*x,y,span,.068,.064,iron)
    b.box('column',d,k*jamb,h/2,.116,h,.124,iron)
    b.box('rubber',d,k*(edge+.71),2.329,1.462,.304,.119,iron)
    b.face(k<0?wayfinding(b,'Roosevelt Av','','EL414'):wayfinding(b,'Exit Union St'),
      d-.069,k*(edge+.71),2.326,1.428,.244,0)
    b.face(controlEntry(b,'7','Manhattan'),d+.068,k*(edge+.71),2.326,1.425,.26,PI)
    // The pilot gates fold parallel to the passage on these two
    // wider lanes, including the path from the elevator.
    for(const j of [-1,1]){
      const u=k*(edge+.699+j*.615)
      b.box('steel',d,u,.577,.157,1.154,1.367,0xbbc2bf)
      b.box('paint',d,u,1.117,.181,.188,1.397,iron)
      b.box('glass',d-.331,u,.922,.052,1.625,.574,0x8fa9ac)
      b.box('lamp',d+.707,u,1.141,.118,.049,.023,0x37e186)
    }
    const x1=3.186*k
    b.box('column',d,x1,2.414,5.991,.398,.171,iron)
    b.face(wayfinding(b,'Exit '+plaza),d-.091,x1,2.414,2.545,.381,0)
    b.face(controlEntry(b,'7','Manhattan'),d+.091,x1,2.404,2.419,.377,PI)
  }
  // The lanterns over the new lobby wash the miniature pictures.
  const top=high-.136,low=2.627,mid=(top+low)/2
  b.box('base',d,0,mid,2*outer,top-low,.286,white)
  for(const k of [-1,1]){
    b.ribbon(porcelain(b),white,8,(t,j)=>{
      const x=(2*t-1)*outer
      return [b.coord(d+k*.145,x,low+j*(top-low)),x/bond,j*(top-low)/bond,1.143]
    })
  }
  b.box('steel',d,0,low-.026,outer*2,.129,.421,0x665f54)
  b.box('base',d+.149,0,mid,11.167,top-low,.077,0x524b43)
  b.face(miniatures(b),d+.195,0,mid,10.948,top-low-.113,PI)
  for(let i=-3;i<=3;i++){
    const x=1.559*i
    b.box('column',d+.649,x,top-.061,.23,.321,.302,iron)
    b.box('lamp',d+.617,x,top-.198,.17,.093,.298,0xfff7de,0,.569)
  }
}

// The new entrance is supported by riveted cream Y brackets. Keep
// the original white porcelain uninterrupted behind the head braces.
function arcade(state:Layout,b:Batch,d:number,x:number){
  const top=high-.31
  state.blocks.push(box(track,d-.179,d+.179,x-.176,x+.176))
  b.box('column',d,x,top/2,.057,top,.31,ivory)
  b.box('base',d,x,.101,.469,.202,.421,0x928779)
  for(const k of [-1,1]){
    b.box('column',d+k*.151,x,top/2,.324,top,.049,ivory)
    for(let j=0;j<20;j++){
      const h=.326+j*.249
      b.rivet(d+k*.177,x-.084,h,0xafa88f,k*HALF)
      b.rivet(d+k*.177,x+.084,h,0xa79e89,k*HALF)
    }
    b.rod('column',b.coord(d,x,top-1.473),b.coord(d,x+k*1.49,top),.101,ivory,.183)
    b.rod('column',b.coord(d,x,top-1.044),b.coord(d+k*1.477,x,top),.083,ivory,.16)
    for(let i=0;i<4;i++)b.box('column',d,x+k*(.246+.209*i),top-.446+.105*i,.261,.814-.222*i,.143,ivory)
  }
  b.box('steel',d,x,top-1.435,.352,.103,.371,0xb2a383)
}

function pendants(b:Batch,d:number,x:number){
  b.pole('column',d,x,high-.241,.028,.462,iron)
  for(const [drop,r,height] of [[.456,.083,.082],[.56,.147,.162],[.683,.214,.099],[.773,.246,.092]])
    b.pole(drop<.5?'column':'lamp',d,x,high-drop,r,height,drop<.5?iron:0xfff6e4)
  b.face('reflection',d,x,high-.83,1.427,1.427,0,0xfff6e4,HALF)
}

export function easternHall(state:Layout,b:Batch){
  // Overlap the playable deck bounds with the short paths down either
  // side of the middle buffer. Only the far side has a transverse floor.
  for(const k of [-1,1]){
    const x=k*platform
    state.rooms.push(box(track,84.58,front+.72,x-2.458,x+2.458))
  }
  const shaft=box(lift,0,depth,-half,half)
  room(state,b,box(track,front,first,-outer,outer),high,[],[shaft],.953)
  room(state,b,box(track,first,last,-returnWall,returnWall),high,[],[],.934)
  state.rooms.push(box(track,first-.55,first+.55,-returnWall,returnWall))
  const end=(d:number,l:number,r:number)=>linedWall(state,b,track,d,l,d,r,high)
  for(const k of [-1,1]){
    linedWall(state,b,track,front,k*outer,first,k*outer,high)
    linedWall(state,b,track,first,k*returnWall,last,k*returnWall,high)
    const x=escalators[k<0?1:2].x
    end(first,k*outer,x+k*width/2)
    end(first,x-k*width/2,k*returnWall)
  }
  const x=escalators[0].x
  end(last,-returnWall,x-width/2);end(last,x+width/2,stairs-stairWidth/2)
  end(last,stairs+stairWidth/2,returnWall)
  run(state,b,track,()=>{
    admission(state,b)
    vending(state,b,track,98.662,outer-.68,-1,4)
    booth(state,b,track,104.833,0)
    for(const d of [92.126,99.76,104.833,109.158,113.788]){
      const t=d<first?outer:returnWall
      b.box('column',d,0,high-.151,2*t,.302,.248,ivory)
      b.box('column',d,0,high-.314,2*t,.051,.328,0xcfc3ab)
      for(const x of d<first?[-6.347,0,6.347]:[-3.368,3.368])pendants(b,d+1.029,x)
      if(d===113.788)continue
      for(const k of [-1,1]){
        const x=k*(d<first?2.423:1.826)
        arcade(state,b,d,x)
      }
    }
    for(const k of [-1,1]){
      b.box('column',(front+first)/2,k*2.423,high-.19,.216,.38,first-front,ivory)
      b.box('column',(first+last)/2,k*1.826,high-.19,.218,.38,last-first,ivory)
      blade(b,91.49,k*platform,high,2.67,wayfinding(b,'Exit '+plaza),
        wayfinding(b,'Manhattan','7'))
    }
    blade(b,110.36,0,high,2.723,wayfinding(b,'Exit Roosevelt Av & Union St'),wayfinding(b,'Manhattan','7'))
  })
  return [{axis:track,a:first+.608,z:last-.72,lanes:[-3.596,3.596],spacing:10.092}]
}
