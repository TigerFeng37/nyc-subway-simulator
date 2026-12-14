// 125 St. The existing passage on the west splits into two long
// escalators. On the east the lower stair runs under the up escalator.
import type {BayContext} from './nyc-bay.ts'
import {atlasGround} from '../nyc-atlas.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {gateArrow,towardExit} from './union-signs.ts'
import {center,directions} from './outdoor-members.ts'
import {axis,member,type Axis} from './outdoor-frame.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {concourse,concourseStair,enclosedHall,hallWalk,paidGate,routeHeader,stationBooth} from './outdoor-concourse.ts'
import {globePost,entryBoard,streetStair} from './outdoor-vestibule.ts'

const green=0x2b5147,iron=0x36594c,frame=0x4b534a,ivory=0xd9d0b8,brick=0x7f5742,red=0x8b4036
const dark=0x232622,glass=0x8d9f9d,drop=5.46,west=-19.953,east=17.367
const doorway=-22.181

export function manhattanvilleAccess(ctx:BayContext){
  const {deck,b}=ctx
  const x=deck.inward>0?deck.right-1.134:deck.left+1.134
  const low=routeHeader(ctx,'Uptown & The Bronx','Downtown','1')
  const sign=towardExit(b,'125 St & Broadway')
  for(const [u,k] of [[-33.417,-1],[-12.98,1]])
    concourseStair(ctx,drop,u,k,x,1.817,sign,low,green)
}

function coveredPassage(a:Axis,w:number){
  const {at,box,b,run}=a,m=run/2,n=Math.max(2,Math.round(run/1.426))
  box('cement',m,0,-.098,w+.123,.201,run+.127,0x9a8d7c)
  box('paint',m,0,2.758,w+.296,.171,run+.183,red)
  box('paint',m,0,2.637,w+.121,.089,run+.194,ivory)
  for(const k of directions){
    const x=k*(w/2-.047)
    box('column',m,x,-.24,.214,.533,run+.093,green)
    box('column',m,x,-.483,.317,.088,run+.123,green)
    box('paint',m,x,.468,.135,.981,run,ivory)
    box('glass',m,x,1.651,.059,1.484,run,glass)
    box('paint',m,x,2.457,.144,.304,run,ivory)
    for(const t of [.056,.913,2.314])box('paint',m,x,t,.191,.098,run+.039,frame)
    for(let i=0;i<=n;i++){
      const u=i*run/n
      box('column',u,x,1.33,.178,2.721,.131,frame)
      if(i<n){
        box('paint',u+run/(2*n),x,1.613,.123,1.417,.077,frame)
        box('paint',u+run/(2*n),x,2.094,.15,.079,run/n,frame)
      }
    }
  }
  for(let i=0;i<n;i++){
    const u=run*(i+.5)/n
    box('lamp',u,0,2.527,.152,.063,run/n-.137,0xfff1d0)
    for(const k of directions){
      const x=k*(w/2-.062)
      b.rod('column',at(u,x,-.206),at(u,x-k*.717,-.892),.054,iron,.118)
    }
    box('column',u,0,-.561,w,.215,.14,green)
  }
}

function tower(a:Axis,low:number){
  const {b,box,at}=a
  const height=-low-.408
  for(const k of directions)for(const s of directions){
    const x=k*1.106,d=s*1.357
    box('cement',d,x,low+.377,.684,.77,.731,0x9c9485)
    box('column',d,x,center(low,0),.215,-low,.273,green)
    for(const t of directions)box('column',d+t*.113,x,center(low,0),.31,-low,.047,green)
    for(let j=0;j<3;j++){
      const y=low+.491+(height-.491)*j/3,h=low+.491+(height-.491)*(j+1)/3
      box('column',d,x,y,.376,.317,.391,iron)
      b.rod('column',at(d,x,y),at(-d,x,h),.061,green,.124)
      b.rod('column',at(d,x,y),at(d,-x,h),.061,green,.124)
      box('steel',d*.029,x,y, .117,.164,2.781,iron)
    }
  }
  box('paint',0,0,-.194,3.046,.451,3.426,green)
}

function streetPortal(a:Axis,low:number,code:string,exit:boolean){
  const {box,b,sign}=a
  const title=entryBoard(b,'125 Street','1')
  const way=wayfinding(b,exit?'No entry':'To mezzanine','',code,exit)
  for(const k of directions){
    box('cement',.138,k*1.105,low+1.387,.283,2.813,2.611,brick)
    box('paint',-1.141,k*1.109,low+1.373,.283,2.781,.147,brick)
    box('paint',-1.204,k*1.109,low+2.788,.327,.116,.198,frame)
  }
  box('paint',.071,0,low+2.879,2.536,.136,2.718,frame)
  box('rubber',-1.131,0,low+2.487,2.004,.535,.157,dark)
  box('rubber',.097,0,low+2.298,1.84,.423,.138,dark)
  sign(title,-1.221,0,low+2.487,1.993,.405,-1)
  sign(way,.021,0,low+2.298,1.783,.389,-1)
  box('lamp',-.582,0,low+2.761,1.516,.051,.164,0xfff3dc)
  globePost(a,-1.132,1.282,low,green)
}

// Separate glazing from the steel slope so the sill and heads follow
// the rake while each individual sash stays plumb.
function tunnel(a:Axis,low:number,code:string,down:boolean){
  const {b,box,at,run}=a
  const foot=.969,top=run-.976
  const y=(u:number)=>low*(top-u)/(top-foot)
  const e=(u:number,x:number,h:number)=>at(u,x,y(u)+h)
  const roof=2.719
  const line=(key:string,x:number,h:number,w:number,t:number,c:number)=>
    member(b,key,e(foot,x,h),e(top,x,h),w,t,c)
  line('column',0,-.398,2.341,.342,green)
  line('paint',0,roof,2.471,.136,0xbbb9ac)
  line('paint',0,roof-.118,2.268,.112,ivory)
  line('lamp',0,roof-.199,.156,.052,0xffe9c8)
  const n=Math.ceil((top-foot)/1.147)
  const gap=(top-foot)/n
  for(const s of directions){
    const x=s*1.104
    line('paint',x,.391,.159,1.493,ivory)
    line('glass',x,1.793,.069,1.341,glass)
    line('paint',x,2.529,.144,.518,frame)
    for(const h of [-.249,1.258,2.359])line('column',x,h,.214,.096,frame)
    for(let i=0;i<=n;i++){
      const d=foot+i*gap
      box('paint',d,x,y(d)+1.804,.128,1.326,.084,frame)
      box('steel',d,x,y(d)+.341,.172,1.691,.034,0xc4bea9)
      if(i<n)box('paint',d+gap*.5,x,y(d+gap*.5)+1.804,.091,1.212,.034,frame)
    }
    box('paint',run-.507,x,1.221,.166,2.912,1.071,ivory)
    box('paint',run-.513,x,1.693,.185,1.261,.867,glass)
  }
  box('paint',run-.441,0,2.681,2.52,.225,1.316,red)
  streetPortal(a,low,code,down)
}

function glassFlights(ctx:BayContext){
  const {b,north,labels}=ctx,{h,origin,x,point,out,along}=concourse(ctx,drop)
  const ground=atlasGround('116'),low=ground-h
  // Widths are measured from the middle track. Keep an independent split
  // between the 125 St and Tiemann directions of the west passage.
  const sites=[
    {foot:9.043,head:-15.945,v:west,code:'ES102'},
    {foot:-42.625,head:-19.451,v:west,code:'ES101'},
    {foot:-43.918,head:-18.123,v:east,code:'ES103'}
  ]
  for(const {foot,head,v,code} of sites){
    const q=accessBay(b,origin,x(v),ground,h,north,labels,green,false,false,true,true)
    const dir=Math.sign(head-foot),down=code==='ES101'
    q.escalator(center(foot,head),dir,code,-low,0,1.834,undefined,down,undefined,Math.abs(head-foot))
    tunnel(axis(b,point(foot,v),point(head,v)),low,code,down)
  }
  for(const [k,v,u] of [[-1,west,-17.719],[1,east,-16.428]]){
    const join=axis(b,point(doorway,k*9.481),point(u,v-k*1.151))
    coveredPassage(join,3.022)
    const a=along(u,v)
    a.box('cement',0,0,-.126,2.731,.289,3.864,stone)
    a.box('paint',0,0,2.699,2.766,.23,3.961,red)
    a.box('paint',0,k* -1.24,1.295,.141,2.709,3.888,ivory)
    a.box('glass',0,k* -1.312,1.622,.104,1.57,3.663,glass)
    if(k<0)tower(a,low)
    else{
      // The stair runs beneath this head. Keep the cross ties above
      // it and support the gearbox on the two outside longitudinal webs.
      for(const s of directions){
        const x=s*1.293
        for(const i of directions){
          const u=i*1.494
          a.box('cement',u,x,low+.331,.526,.698,.586,stone)
          a.box('column',u,x,low/2,.224,-low,.272,green)
          for(let j=0;j<3;j++){
            const y=low+.52-(low+1.422)*j/3,t=y-(low+1.422)/3
            b.rod('column',a.at(u,x,y),a.at(-u,x,t),.054,green,.112)
          }
        }
        for(const y of [low+.623,low*.67,low*.32,-.623])a.box('column',0,x,y,.241,.146,3.128,green)
      }
    }
  }
  // The top flight crosses the east traffic lanes. The turn is carried
  // on a narrow two-column tower beneath the escalator superstructure.
  const u=-14.634,p=out(u,9.685),arm=east-9.685-.826
  const turn=-4.483
  streetStair(p,0,arm,0,1.932,0,turn,iron,1)
  p.box('cement',arm+.868,0,turn-.116,2.314,.286,2.284,stone)
  for(const k of directions){
    const d=arm+.866
    p.box('column',d,k*.942,center(turn,low),.217,turn-low,.216,green)
    p.box('cement',d,k*.942,low+.272,.621,.561,.62,stone)
    p.box('paint',d,k*.963,turn-.309,.279,.512,.274,green)
    b.rod('column',p.at(d,k*.942,low+.502),p.at(d,-k*.942,turn-.484),.061,green,.12)
  }
  // Carry the intermediate landing across the full width of the turn.
  p.box('column',arm+.896,0,turn-.375,2.634,.394,2.716,iron)
  const lower=along(u,east,-1)
  streetStair(lower,1.104,16.607,0,1.967,turn,low,iron,3)
  for(const t of [1/3,2/3]){
    const d=1.104+t*(16.607-1.104+1.354)-.677
    const y=turn+(low-turn)*t
    for(const s of directions){
      lower.box('cement',d,s*.904,low+.217,.494,.458,.5,stone)
      lower.box('column',d,s*.904,center(y,low),.216,y-low,.24,iron)
      lower.box('column',d,s*.904,y-.234,.121,.292,2.141,green)
    }
  }
  for(const k of directions)lower.box('column',16.159,k*1.108,low+1.364,.103,2.744,.119,iron)
  lower.box('rubber',16.257,0,low+2.412,2.226,.516,.133,dark)
  lower.sign(entryBoard(b,'125 Street','1'),16.332,0,low+2.412,2.164,.421,1)
}

const stone=0xc9bfac
export function valleyHouse(ctx:BayContext){
  const {b}=ctx,{rect,h,out,at,x}=concourse(ctx,drop)
  const room={start:-39.682,end:-7.318,left:-9.613,right:9.613,
    door:[[-1,doorway,6.342],[1,doorway,6.342],[1,-14.634,2.215]] as [number,number,number][],
    color:green,pane:glass,base:ivory}
  enclosedHall(ctx,drop,room)
  hallWalk(ctx,drop,[rect(-39.271,-7.752,-8.996,8.996)],
    [rect(doorway-1.339,doorway+1.339,-9.593,-8.971)])
  for(const k of directions){
    const entry=out(doorway,k*9.401,k)
    const words=k>0?'125 St & Broadway':'125 St & Tiemann Pl'
    const title=gateArrow(b,words,0,false)
    paidGate(entry,6.37,4,'125 Street','1',title)
    entry.box('cement',.937,0,-.15,6.483,.312,2.234,stone)
    entry.box('paint',.937,0,2.743,6.584,.183,2.432,red)
    for(const s of directions){
      entry.box('paint',.914,s*3.173,.448,.193,.913,2.227,ivory)
      entry.box('glass',.914,s*3.173,1.758,.068,1.765,2.227,glass)
      entry.box('column',1.873,s*3.173,1.286,.168,2.837,.182,green)
    }
    if(k<0)stationBooth(entry,1.666,2.172,green)
    const end=k>0?1:-1
    entry.box('paint',1.997,end*2.572,.447,1.271,.893,.211,ivory)
    entry.box('glass',1.997,end*2.572,1.73,1.271,1.749,.07,glass)
  }
  glassFlights(ctx)
  // The solid, paneled building ends are visible above passing vehicles.
  for(const q of [room.start,room.end]){
    const d=at(q)
    b.box('column',d,x(0),h-.138,19.468,.412,.317,green)
    for(const v of [-7.4,-3.7,0,3.7,7.4])b.box('paint',d,x(v),h+1.317,.203,2.816,.246,green)
  }
  // Tower below the south portion of the long hall.
  for(const u of [-38.795,-24.239,-9.41]){
    const a=out(u,0)
    a.box('column',0,0,-.467,.671,.718,19.486,green)
    for(const k of directions){
      const d=k*7.49,low=atlasGround('116')-h
      a.box('column',d,0,low/2,.517,-low,.372,iron)
      a.box('cement',d,0,low+.49,.978,1.03,.971,stone)
      for(const s of directions){
        b.rod('column',a.at(d,s*.124,-3.839),a.at(d-k*2.625,s*.124,-.762),.105,green,.178)
        a.box('column',d,s*.232,low/2,.089,-low,.458,green)
      }
    }
  }
  for(const v of [-7.49,7.49])b.sweep(exteriorSkin(b,'siding'),
    Math.min(at(-39.31),at(-7.93)),Math.max(at(-39.31),at(-7.93)),
    [[x(v),h-.43],[x(v),h-.103]],green)
}
