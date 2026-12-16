import type {Connection} from '../nyc-selection.ts'
import {InstancedMesh,MeshStandardMaterial,type Vector3} from 'three'
import {exitBoard,plate,transferFace} from './union-signs.ts'
import {accessibility,center,dot,lines,panel,red,textLine,top,white,wrap} from './nyc-sign-graphics.ts'
import {type Batch,HALF,PI,random,tint} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {plazaLanding} from './nyc-sign-plaza.ts'
import {connector,descentSign} from './union-gallery-signs.ts'
import {tiledPartition} from './union-gallery-walls.ts'
import {ceramic} from './irt-surfaces.ts'
import {steelMesh} from './nyc-barriers.ts'
import {escalatorRate,registerLanding} from './union-gallery-layout.ts'
import type {signs} from './signs.ts'

type Labels=ReturnType<typeof signs>&{stairReturn?:(forward:boolean)=>string}
type Stop='635'|'R20'|'L03'
type Opening={a:number,z:number,l:number,r:number,opening:'up'|'down'|'both',ascent?:number,entry?:boolean,rise?:number,ramp?:boolean,motor?:number,exposed?:number,lanes?:3,
  // Distance from the opening edge to the finished side wall, or a framed side.
  sideWall?:number|'lift'|'post'}
type Bay={
  b:Batch,f:number,roof:number,x:number,w:number,run:number,dir:number,
  at:(u:number)=>number,turn:number,paint:number,labels:Labels,gallery:boolean,uptown:boolean,exterior?:boolean,shared?:boolean,transfer?:Connection
}
const dark=0x262b2c,aluminum=0xb6bbba,polished=0xe2e6e2,green=0x255643
const sides=[-1,1]

// An equipment number belongs on the frame. The overhead board names
// the destination a passenger can reach from this landing.
export function wayfinding(b:Batch,title:string,routes='',equipment='',down=false){
  const key='union-access-'+[title,routes,equipment,down].join('-')
  if(equipment==='EL479')return plate(b,key,1344,218,plazaLanding(title))
  if(equipment==='EL478')return plate(b,key,1344,218,exitBoard(title,'',0,true,false,undefined,'door'))
  if(equipment.startsWith('EL')){
    const target=title.replace(/^(?:Exit |To )/,'')
    return plate(b,key,1344,218,panel((p,w)=>{
      accessibility(p,6,center,5)
      const words='Elevator to '+target
      lines(p,wrap(p,words,w-13,3.65,2),12.5,w-13,3.65)
    }))
  }
  if(/^no entry$/i.test(title))return plate(b,key,960,218,panel((p,w)=>{
    dot(p,6,center,5,red)
    p.fillStyle=white;p.fillRect(1.8,center-.68,8.4,1.36)
    textLine(p,'No Entry',12.5,top,w-13,7.5)
  }))
  if(title.startsWith('Exit '))return plate(b,key,1344,218,exitBoard(title.slice(5),routes,0,false,down))
  return plate(b,key,1344,218,transferFace(title,routes,0,down))
}

function board(q:Bay,key:string,down=false){
  const {b,dir,run,w,at,f,roof,x,labels}=q
  const face=down?-dir:dir,u=down?run+.19:-.19
  const width=Math.min(w-.04,2.134),height=Math.min(.346,width/4.55),y=f+2.423
  const back=q.gallery?descentSign(b,dir,q.uptown):labels.stairReturn?.(face<0)??labels.name
  b.box('rubber',at(u),x,y,width+.012,height+.012,.042,0x131516)
  flushPanel(b,key,at(u),x,y,width,height,-face*.025)
  flushPanel(b,back,at(u),x,y,width,height,face*.025)
  if(q.gallery){
    // End flights can project into open air beyond the upper slab. Hang
    // the board from a shallow header between the platform column rows.
    const distance=q.uptown?3.57:5.34
    b.box('column',at(u),x,roof-.146,distance,.288,.052,0x313738)
    b.box('column',at(u),x,roof-.29,distance,.035,.176,0x535857)
  }
  for(const s of sides){
    const edge=x+s*Math.min(.762,width/2-.153)
    b.box('column',at(u),edge,(roof+y)/2,.0254,roof-y,.0254,dark)
    b.box('steel',at(u),edge,roof-.01,.102,.02,.102,dark)
  }
}

// The opening is continuous up to the return at the next floor. Close the
// unseen end of the passage beyond the landing, never across the stair.
function landing(q:Bay,level:number,down:boolean){
  const {b,dir,at,run,w,x,f,roof,paint,turn}=q
  const s=down?-1:1,end=down?0:run,back=end+s*2.62
  const low=down?level:roof,high=down?f:level+2.76
  const a=at(down?run:0),z=at(back)
  const mid=(end+back)*.5
  function partition(d:number,x:number,y:number,width:number,height:number,depth:number,tone:number){
    if(q.transfer)tiledPartition(b,d,x,y,width,height,depth)
    else b.box('tile',d,x,y,width,height,depth,tone)
  }
  b.box('bed',at(mid),x,level-.11,w+.14,.22,span(q,end,back)+.036,0xd4cfc2)
  const canopy=down?at(0):a,ceiling=level+(down?2.69:2.76)
  b.sweep('cement',Math.min(canopy,z),Math.max(canopy,z),[[x-w/2,ceiling],[x+w/2,ceiling]],0xc1bdb1,2.1,1)
  if(down)partition(canopy,x,(high+ceiling)/2,w,high-ceiling,.081,0xd2d4ca)
  for(const k of sides){
    const edge=x+k*(w/2-.015)
    const cut=k===turn?at(end+s*.62):z
    const start=Math.min(a,cut),finish=Math.max(a,cut)
    b.sweep(q.transfer?ceramic(b,'subway'):'tile',start,finish,
      [[edge,low-.04,.61],[edge,low+.39,.97],[edge,high-.32,1.27],[edge,high,.76]],0xfbf8ec,q.transfer?1.219:1.7,1)
    for(const [h,t] of [[low+.13,.26],[high-.42,.13],[high-.29,.026]])
      b.sweep('paint',start,finish,[[edge-k*.013,h-t/2],[edge-k*.013,h+t/2]],green)
    b.box('column',at(end+s*.5),edge-k*.108,(high+level)*.5,.19,high-level,.196,paint)
    b.pipe('steel',canopy,z,edge-k*.27,ceiling-.105,.03,dark)
  }
  // A side passage beyond the landing keeps the upper gallery visible.
  // The lower transfer has less headroom beneath the Broadway track bed.
  const lintel=level+2.58,edge=x+turn*(w/2-.015),passage=edge+turn*1.85
  const cross=at(end+s*1.62),turnD=at(end+s*.62)
  b.box('bed',cross,passage,level-.117,3.72,.228,2.09,0xc2bdb0)
  b.box('cement',cross,passage,lintel+.055,3.78,.128,2.12,0xb7b4a9)
  b.box('column',cross,edge,(lintel+high)/2,.078,high-lintel,2.04,paint)
  if(!down)b.box('base',cross,edge,(roof+level)/2,.08,level-roof,2.06,dark)
  for(const [d,face] of [[turnD,dir*s],[z,-dir*s]]){
    partition(d,passage,level+1.29,3.77,2.59,.09,0xe3decd)
    b.box('paint',d+face*.053,passage,level+2.27,3.77,.137,.027,green)
    b.box('base',d+face*.053,passage,level+.119,3.77,.238,.03,dark)
  }
  b.box('tile',cross,passage+turn*1.82,level+1.29,.15,2.63,2.08,0x85857a)
  b.box('strip',cross,passage,lintel-.075,1.75,.062,.158,0xfff3da)
  b.box('column',cross+dir*s*.73,passage+turn*.39,level+1.29,.22,2.58,.22,paint)
  for(const [u,sign] of [[back,-s],[down?run:0,s]]){
    const d=at(u)-dir*sign*.065
    partition(d,x,(low+high)/2,w+.08,high-low+.06,.14,0xf3f0dd)
    b.box('paint',d+dir*sign*.079,x,high-.42,w,.13,.03,green)
  }
  // The return wall identifies a connecting passage. A plain landing
  // does not acquire another primary station sign or its black mount.
  if(q.transfer){
    const wall=at(back)-dir*s*.046
    const width=w*.87,h=width/6.4
    b.box('paint',wall,x,level+1.66,width+.027,h+.023,.075,dark)
    flushPanel(b,connector(b,q.transfer,turn*dir*s),wall,x,level+1.66,width,h,-dir*s*.045)
  }
  for(let u=down?run+1.12:.86;u<run+2.51;u+=2.46){
    const d=at(end+s*(u-run))
    b.box('steel',d,x,ceiling-.133,w*.65,.133,.23,dark)
    b.box('strip',d,x,ceiling-.213,w*.62,.052,.185,0xfff1d9)
    b.face('reflection',d,x,ceiling-.22,w,1.12,0,0xffefca,HALF)
  }
}

// span follows the actual offset rail through a curve. At the far Lexington
// island a metre of centreline can be appreciably longer than a metre here.
function span(q:Bay,a:number,z:number,edge=q.x){
  return q.b.coord(q.at(a),edge,0).distanceTo(q.b.coord(q.at(z),edge,0))
}

function skirt(q:Bay,a:number,z:number,edge:number,y:number,rise:number,
               width:number,height:number,color:number,material='steel'){
  const length=span(q,a,z,edge)
  q.b.box(material,q.at((a+z)/2),edge,y+rise/2,width,height,Math.hypot(length,rise)+.014,
    color,0,q.dir*Math.atan2(rise,length))
}

function guardWell(q:Bay){
  const {b,w,x,at,run,f}=q
  // Three sides of the well at the Broadway platform. The opening is at
  // u=run, opposite the direction of ascent from the L platform.
  for(const k of [-1,0,1]){
    const edge=x+k*(w/2-.049),length=k?run:w
    const point=(t:number,y:number)=>b.coord(at(k?run*t:0),k?edge:x+(t-.5)*(w-.094),f+y)
    for(const h of [.088,.975,1.064])
      b.rod('steel',point(0,h),point(1,h),h>1?.033:.023,polished)
    const count=Math.ceil(length/.14)
    for(let i=0;i<=count;i++){
      const major=i%8===0||i===count
      b.rod('steel',point(i/count,major?-.02:.088),point(i/count,major?1.07:.975),major?.029:.011,aluminum)
    }
    if(k)b.box('base',at(run/2),edge,f+.046,.094,.092,span(q,0,run),0x6d6861)
  }
  b.box('base',at(0),x,f+.046,w,.092,.111,0x6d6861)
  b.box('paint',at(run+.039),x,f+.009,w-.24,.014,.081,0xf2b32b)
}

// The upper flights are visible in profile through the rows of platform
// columns. Leave the handrails open and carry the stair on two stringers.
function flight(q:Bay,key:string,rise:number,down=false,openBelow=false,exposed?:number,grate=false){
  const {b,dir,at,x,f,w,run,paint,roof}=q
  const low=down?f-rise:f,high=low+rise
  const half=Math.round(rise/.33),riser=rise/(2*half)
  const step=(run-1.16)/(2*half),incline=step*half
  const rng=random(Math.round(at(0)*100))
  const profile=[[0,low],[incline,low+rise/2],[incline+1.16,low+rise/2],[run,high]]
  // Lexington flights emerge onto the shared bridge deck. Do not close
  // them off with the stub passage used by the other stations.
  if(!q.gallery&&!q.exterior&&!q.shared)landing(q,down?low:high,down)
  if(!q.shared)board(q,key,down)
  // Recessed riser, contrasting abrasive insert and polished metal lip.
  const mesh=grate?steelMesh(b,true):undefined
  for(let part=0;part<2;part++){
    const [start,y]=profile[part*2]
    for(let j=0;j<half;j++){
      const h=y+(j+1)*riser,u=start+step*j,l=span(q,u,u+step)
      const nose=j===0||j===half-1
      if(mesh){
        // The Clark Street line has open mesh risers. Both approaches
        // see through the steel into the opposite end of the island.
        for(const k of [-1,1])b.face(mesh,at(u+.017+k*.003),x,h-riser/2-.014,w-.148,riser-.024,k<0?0:PI)
      }else b.box('base',at(u+step/2),x,h-riser/2-.062,w-.147,riser+.12,l+.017,tint(0x908d84,.78+.23*rng()))
      b.box('base',at(u+step/2),x,h-.018,w-.15,.036,l+.025,tint(grate?0x505150:q.gallery?0x797975:0xb2afa5,.85+.17*rng()))
      b.box('steel',at(u),x,h-.012,w-.166,.029,.038,polished)
      b.box(nose?'paint':'rubber',at(u+.053),x,h+.003,w-.17,.008,.07,nose?0xeeb529:0x434546)
    }
  }
  b.box('bed',at(run/2),x,low+rise/2-.117,w-.14,.234,span(q,incline,incline+1.16)+.026,0xcec7b7)
  for(const k of sides){
    const side=x+k*(w/2-.069)
    // Brackets and stringers below the treads.
    for(let i=0;i<3;i++){
      const [a,y]=profile[i],[z,h]=profile[i+1]
      skirt(q,a,z,side,y-.075,h-y,.13,.36,down?aluminum:paint,down?'steel':'column')
      skirt(q,a,z,side,y+.122,h-y,.148,.038,polished)
    }
  }
  for(const k of w>=2.85?[-1,0,1]:sides){
    const rail=x+k*(w/2-.135)
    const grip=(u:number,h:number)=>b.coord(at(u),rail,h+.936)
    for(let i=0;i<3;i++){
      const [a,y]=profile[i],[z,h]=profile[i+1]
      b.rod('steel',grip(a,y),grip(z,h),.029,polished)
      b.rod('steel',grip(a,y-.37),grip(z,h-.37),.019,aluminum)
      const count=Math.ceil((z-a)/1.11)
      for(let j=0;j<=count;j++){
        if(i>0&&j===0)continue
        const u=a+(z-a)*j/count,base=y+(h-y)*j/count
        b.pole('steel',at(u),rail,base+.461,.026,.934,aluminum)
        b.pole('steel',at(u),rail,base+.134,.051,.052,polished)
      }
    }
    // Turn back the ends of the tube at both landings.
    for(const [a,y,s] of [[0,low,-1],[run,high,1]]){
      b.rod('steel',grip(a,y),grip(a+s*.29,y),.029,polished)
      b.rod('steel',grip(a+s*.29,y),grip(a+s*.29,y-.37),.028,polished)
      b.rod('steel',grip(a,y-.37),grip(a+s*.29,y-.37),.019,polished)
    }
  }
  if(down){
    if(exposed)guardWell({...q,run:exposed,at:u=>q.at(run-exposed+u)})
    else guardWell(q)
    return
  }
  if(grate){
    // A low tubular enclosure protects the space under the first run.
    // Its return stays beneath the intermediate landing.
    const end=incline+.49
    for(const k of sides){
      const edge=x+k*(w/2-.211)
      const point=(t:number,h:number)=>b.coord(at(t),edge,h+f)
      for(const h of [.187,.556,.928])b.rod('steel',point(1.118,h),point(end,h),.024,polished)
      for(const t of [1.118,(1.118+end)/2,end])b.rod('steel',point(t,.01),point(t,.928),.025,aluminum)
      b.box('column',at(run-.183),x+k*(w/2-.042),(f+roof)/2,.131,roof-f,.143,paint)
    }
    for(const h of [.187,.556,.928])b.rod('steel',b.coord(at(end),x-w/2+.211,f+h),
      b.coord(at(end),x+w/2-.211,f+h),.026,polished)
    return
  }
  if(openBelow){
    // Queensboro Plaza. A separate flight enters below the high end.
    // Both stairways are reachable from the same island, at opposite ends.
    for(let i=0;i<3;i++){
      const [u,y]=profile[i],[v,h]=profile[i+1]
      skirt(q,u,v,x,y-.262,h-y,w-.173,.117,0xd3cfbf,'paint')
      if(i!==1)skirt(q,u+.071,v-.071,x,y-.35,h-y,.156,.058,0xf8f3df,'lamp')
    }
    for(const s of sides){
      const edge=x+s*(w/2-.042)
      const n=Math.ceil(run/.159)
      for(let i=0;i<=n;i++){
        const u=run*i/n
        const v=low+rise/2*(Math.min(1,u/incline)+Math.max(0,(u-incline-1.16)/incline))
        b.pole('steel',at(u),edge,v+.462,.012,.901,aluminum)
      }
      b.box('column',at(run-.173),edge,(low+high)/2,.125,rise,.179,paint)
    }
    return
  }
  // Painted steel under the rake, with a tiled service enclosure beneath
  // the high end. A vented access door faces the open end of the platform.
  const rear=run-.12,wallStart=incline+.08,wallEnd=rear-.06
  const a=Math.min(at(wallStart),at(wallEnd)),z=Math.max(at(wallStart),at(wallEnd))
  const top=low+rise/2-.16
  for(const k of sides){
    const edge=x+k*(w/2-.114)
    b.sweep('tile',a,z,[[edge,f,.51],[edge,f+.29,.86],[edge,top,1.02]],0xeae8db,1.58,1)
    b.sweep('base',a,z,[[edge+k*.01,f],[edge+k*.01,f+.176]],0x444540)
    b.sweep('paint',a,z,[[edge+k*.016,top-.24],[edge+k*.016,top-.182]],green)
    b.box('column',at(rear),edge,(roof+f)/2,.207,roof-f,.222,paint)
    b.box('column',at(rear),edge,f+.113,.224,.22,.306,dark)
    b.box('column',at(wallStart),edge,(f+top)/2,.12,top-f,.146,paint)
    // The void over the service door is screened by horizontal louvers,
    // shortened successively to clear the second flight.
    const start=incline+1.16
    for(let j=0;j<half;j++){
      const u=start+j*step,h=top+(j+.5)*riser
      b.box('rubber',at((u+wallEnd)/2),edge-k*.061,h,.048,riser+.017,span(q,u,wallEnd,edge)+.024,dark)
      b.box('steel',at((u+wallEnd)/2),edge-k*.018,h,.04,riser*.72,span(q,u,wallEnd,edge),0x636f71,0,0,k*.22)
    }
    for(const h of [.247,.334])b.pipe('steel',a,z,edge+k*.035,f+h,.026,aluminum)
    for(const t of [.12,.39,.64,.87])
      b.box('steel',a+(z-a)*t,edge+k*.057,f+.29,.028,.182,.046,0x888b88)
    const junction=at(wallStart+.83)
    b.box('steel',junction,edge+k*.034,f+.344,.124,.347,.275,0x798280)
    b.box('steel',junction,edge+k*.096,f+.344,.021,.303,.235,0xb3b7ae)
    // Short steel balusters along the rake, clear of the walking line.
    for(let i=0;i<3;i++){
      const [u,y]=profile[i],[v,h]=profile[i+1],n=Math.ceil((v-u)/.179)
      for(let j=0;j<n;j++){
        const t=(j+.5)/n
        b.pole('steel',at(u+t*(v-u)),edge-k*.021,y+t*(h-y)+.34,.011,.465,aluminum)
      }
    }
  }
  b.box('base',at(wallStart),x,(f+top)/2,w-.22,top-f,.133,0x696c64)
  b.box('tile',at(rear),x,(f+roof)/2,w-.23,roof-f,.173,0xe6e2d5)
  b.box('column',at(rear+.109),x,f+1.054,1.135,2.108,.061,dark)
  b.box('paint',at(rear+.147),x,f+1.033,1.02,2.002,.03,0x6f776f)
  b.box('rubber',at(rear+.166),x,f+.476,.73,.453,.023,dark)
  for(let i=0;i<8;i++)b.box('steel',at(rear+.188),x,f+.288+i*.052,.756,.019,.051,0x838882,0,-dir*.45)
  b.box('steel',at(rear+.187),x+.419,f+1.028,.048,.171,.052,polished)
  if(!q.shared||!q.exterior)b.face('shadow',at(run*.61),x,f+.016,w*1.53,run*1.34,0,0xffffff,-HALF)
}

function elevator(q:Bay,code:string,destination='To mezzanine',operating=false){
  const {b,dir,at,x,f,w,run,roof}=q
  const mid=run/2,depth=span(q,0,run),height=roof-f
  const sign=wayfinding(b,destination,'',code)
  // The car sits behind the glazed outer doors. The inner grab rails,
  // control panel and luminous ceiling read through both shaft and jambs.
  if(!operating){
    b.box('steel',at(mid),x,f+.003,w,.006,depth,0x94958e)
    b.box('rubber',at(mid),x,f+.009,w-.32,.006,depth-.36,0x57585a)
    b.box('steel',at(mid),x,f+2.305,w-.2,.125,depth-.16,0x858b87)
    b.box('strip',at(mid),x,f+2.231,w-.42,.024,depth-.66,0xfff3e1)
    b.box('steel',at(mid),x,roof-.084,w,.194,depth,dark)
  }
  // A separate glazed transom sits above the entrance header. A steel
  // frame, guide cables and a low-level shaft light show behind the pane.
  const sill=f+2.855,crown=roof-.174,pane=crown-sill
  if(pane>.14){
    const center=(sill+crown)/2
    b.box('glass',at(.087),x,center,w-.15,pane,.036,0x709292)
    b.box('steel',at(.091),x,center,.059,pane,.089,aluminum)
    for(const h of [sill,crown]){
      b.box('steel',at(.076),x,h,w-.081,.081,.131,aluminum)
      b.box('rubber',at(.064),x,h+(h===sill?.053:-.053),w-.206,.022,.032,0x272526)
    }
    for(const k of [-1,1]){
      b.box('rubber',at(.067),x+k*(w/2-.147),center,.022,pane,.033,dark)
      b.box('steel',at(.298),x+k*(w/2-(operating?.115:.262)),center,.093,pane+.018,.124,0x64727b)
      for(const dx of [-.044,0,.044])
        b.pole('steel',at(.39),x+k*(w/2-(operating?.109:.464))+dx,center,.011,pane,0xc3c4b9)
    }
    b.box('strip',at(run-.271),x,crown-.11,w-.69,.036,.064,0xc3dfef)
    if(!operating)b.box('steel',at(mid),x,sill+.049,w-.62,.144,.289,0x535c62)
  }
  b.box('steel',at(run-(operating?.014:.092)),x,f+height/2,w-.11,height,operating?.025:.119,0x6c7678)
  if(!operating){
    b.box('steel',at(run-.178),x,f+1.16,w-.26,2.13,.037,0xb4b6b0)
    b.box('glass',at(run-.207),x,f+1.62,w-.48,.89,.022,0x859897)
    b.rod('steel',b.coord(at(run-.27),x-.77,f+.91),b.coord(at(run-.27),x+.77,f+.91),.028,polished)
  }
  for(const s of sides){
    const edge=x+s*(w/2-.068)
    for(const u of [.068,mid,run-.068]){
      b.box('steel',at(u),edge,f+height/2,.136,height,.136,aluminum)
      b.box('steel',at(u),edge+s*.069,f+height/2,.012,height,.06,polished)
      b.box('base',at(u),edge,f+.113,.164,.226,.16,dark)
    }
    b.box('glass',at(mid),edge,f+height/2,.048,height,depth-.12,0x628388)
    for(const y of [.164,.95,2.32,2.727]){
      b.box('steel',at(mid),edge,f+y,.123,y===.164?.299:.076,depth,aluminum)
    }
    b.box('steel',at(mid),edge-s*.127,f+.49,.06,.85,depth-.35,0xb4b9bc)
    if(!operating)b.pipe('chrome',at(.34),at(run-.28),edge-s*.198,f+.92,.029,polished)
    b.box('rubber',at(mid),edge+s*.078,f+2.529,.034,.398,depth*.83,dark)
    b.face(sign,at(mid),edge+s*.1,f+2.529,depth*.795,.31,s*HALF)
    // Counterweight guides, sheave housing and cables above the cab.
    const cable=edge-s*(operating?.043:.23)
    b.box('steel',at(mid),cable,f+2.66,.187,.541,.452,dark)
    for(const offset of [-.107,0,.107])
      b.pole('steel',at(mid+offset),cable,(f+2.81+roof)/2,.017,height-2.81,0x595b58)
    const leaf=x+s*.305
    b.box('steel',at(.087),x+s*.877,f+1.16,.478,2.32,.125,aluminum)
    if(!operating){
      b.box('steel',at(.139),leaf,f+.468,.593,.873,.061,0xb8beba)
      b.box('glass',at(.139),leaf,f+1.518,.581,1.182,.032,0x688a92)
      for(const k of [-1,1]){
        b.box('rubber',at(.118),leaf+k*.238,f+1.518,.016,1.164,.026,0x394044)
        b.box('rubber',at(.118),leaf,f+1.518+k*.559,.486,.016,.024,0x394044)
      }
      for(const y of [.907,2.126])b.box('steel',at(.139),leaf,f+y,.597,.074,.068,polished)
      for(const edge of [-1,1])b.box('steel',at(.139),leaf+edge*.273,f+1.123,.052,2.21,.072,polished)
    }
    b.box('steel',at(.047),x+s*.636,f+1.11,.054,2.22,.198,polished)
    b.box('rubber',at(.009),x+s*.821,f+1.475,.113,.131,.035,dark)
    for(let j=0;j<3;j++)
      b.box('steel',at(-.013),x+s*.821,f+1.453+j*.021,.053,.006,.009,polished)
  }
  // Keep the header outside the swept face of the car doors.
  b.box('steel',at(operating?.041:.088),x,f+2.503,w-.187,.723,operating?.081:.152,aluminum)
  b.box('rubber',at(-.011),x,f+2.529,w-.281,.334,.063,dark)
  flushPanel(b,sign,at(-.011),x,f+2.529,w-.31,.318,-dir*.038)
  if(/^EL(218|219|220|479|716|717X|718X|719|720|721|722|723|728X|729X|732)$/.test(code)){
    const id=plate(b,'nyc-lift-id-'+code,352,88,(p,w,h)=>{
      p.fillStyle='#181918';p.fillRect(0,0,w,h)
      textLine(p,code.replace('EL','EL '),12,12,w-24,57)
    })
    flushPanel(b,id,at(-.011),x+dir*(w/2-.293),f+2.273,.247,.062,-dir*.038)
  }
  b.box('steel',at(-.035),x,f+.006,1.251,.012,.306,polished)
  for(const u of [.03,.064,.098])b.box('rubber',at(u),x,f+.014,1.19,.004,.012,dark)
  const control=x+dir*.813
  b.box('steel',at(.286),control,f+1.237,.193,.699,.022,0x445152)
  for(let i=0;i<4;i++)b.box('light',at(.267),control,f+1.015+i*.132,.071,.076,.021,0xe9ecdc)
  b.box('rubber',at(-.003),control,f+1.08,.142,.332,.031,dark)
  for(let i=0;i<4;i++)b.box('steel',at(-.023),control,f+1.137+i*.021,.082,.006,.01,aluminum)
  b.rod('light',b.coord(at(-.021),control,f+1.032),b.coord(at(-.031),control,f+1.032),.049,0xf7cc76)
  b.rod('steel',b.coord(at(-.032),control,f+1.032),b.coord(at(-.044),control,f+1.032),.037,polished)
  // An opaque or tinted patch spanning the well would pass through a
  // rider at an upper stop. Keep a moving car's shadow outside the sill.
  if(operating)b.face('shadow',at(-.418),x,f+.017,w*1.32,.817,0,0xffffff,-HALF)
  else b.face('shadow',at(mid),x,f+.017,w*1.44,depth*1.52,0,0xffffff,-HALF)
}

type Belt={points:Vector3[],pitch:number,mesh?:InstancedMesh,key:string,direction:number,first:number}
const belts=new WeakMap<Batch,Belt[]>()

// Every step is level. Slide each instance through the inclined section
// between the two flat returns. Wrap the phase under the comb plates.
export function updateEscalator(b:Batch,elapsed:number){
  const machines=belts.get(b)
  if(machines)for(const belt of machines)moveBelt(b,belt,elapsed)
}

function moveBelt(b:Batch,belt:Belt,elapsed:number){
  const mesh=belt.mesh??=b.group.children.find((obj):obj is InstancedMesh=>
    obj instanceof InstancedMesh&&obj.material.name===belt.key)
  if(!mesh)return
  const {points,pitch,direction}=belt,phase=elapsed*direction*escalatorRate/pitch
  const t=phase-Math.floor(phase)
  const matrix=mesh.instanceMatrix.array
  for(let i=0;i<points.length-1;i++){
    const a=points[i],z=points[i+1],j=16*(belt.first+i)+12
    matrix[j]=a.x+(z.x-a.x)*t
    matrix[j+1]=a.y+(z.y-a.y)*t
    matrix[j+2]=a.z+(z.z-a.z)*t
  }
  mesh.instanceMatrix.needsUpdate=true
}

function escalator(q:Bay,rise:number,count:number,equipment:string,direction:number,destination:string,below=false){
  const treadKey='union-'+equipment+'-tread'
  const {b,at,x,w,run}=q
  const f=below?q.f-rise:q.f
  if(!q.shared)landing(q,below?f:f+rise,below)
  if(below)guardWell(q)
  if(!q.shared)board(q,wayfinding(b,destination,q.transfer==='635'?'456':'',equipment,below||direction<0),below)
  // Cast aluminium ribs with a painted yellow boundary. A distinct material
  // preserves a single instanced draw for the whole moving chain.
  if(!b.kit.has(treadKey)){
    const map=b.kit.keep(canvasMap(512,128,(c,w,h)=>{
      c.fillStyle='#737574';c.fillRect(0,0,w,h)
      c.strokeStyle='#f0bb31';c.lineWidth=9;c.strokeRect(5,3,w-10,h-6)
      for(let i=0;i<w;i+=6){
        c.fillStyle='#0a0b0cc4';c.fillRect(i,0,3,h)
        c.fillStyle='#ffffff52';c.fillRect(i+3,0,1,h)
      }
    }))
    b.kit.set(treadKey,new MeshStandardMaterial({map,metalness:.51,roughness:.53}))
  }
  b.ownSign(treadKey)
  const pitch=run/(count+6),foot=3*pitch,top=run-foot,points:Vector3[]=[]
  const stepRise=rise/count
  for(let j=0;j<=count+6;j++){
    const u=j*pitch,y=f-.117+Math.max(0,Math.min(count,j-3))*stepRise
    points.push(b.coord(at(u),x,y))
    if(j<count+6)b.box(treadKey,at(u),x,y,1.041,.264,span(q,u,u+pitch)-.003)
  }
  const machines=belts.get(b)??[]
  // An equipment reference can appear on multiple modeled flights.
  // Each owns only its range of the common material's instanced mesh.
  const first=machines.reduce((n,v)=>n+(v.key===treadKey?v.points.length-1:0),0)
  machines.push({points,pitch,key:treadKey,direction,first})
  belts.set(b,machines)
  const profile=[[0,f],[foot,f],[top,f+rise],[run,f+rise]]
  for(const [end,h,sign] of [[0,f,1],[run,f+rise,-1]]){
    b.box('steel',at(end+sign*.09),x,h+.009,1.31,.045,1.07,aluminum)
    b.box('paint',at(end+sign*.611),x,h+.028,1.071,.013,.04,0xe2b336)
    for(let j=0;j<6;j++)b.box('rubber',at(end+sign*(j*.14-.304)),x,h+.033,1.073,.005,.006,dark)
    for(const s of sides){
      const rail=x+s*.637
      b.box('steel',at(end+sign*.315),rail,h+.292,.231,.559,.622,aluminum)
      b.box('rubber',at(end),rail,h+.281,.125,.344,.047,0x272a2c)
      b.box('light',at(end-sign*.029),rail,h+.28,.069,.073,.018,sign*direction>0?0x7cf29d:0xe44531)
      b.box('paint',at(end-sign*.031),rail,h+.177,.06,.06,.023,0xc3221d)
      // Rounded hand belt around the newel at each end.
      const turn=(a:number)=>b.coord(at(end+sign*(.14-.316*Math.sin(a))),rail,h+.674+.316*Math.cos(a))
      for(let j=0;j<12;j++)b.rod('rubber',turn(j*PI/12),turn((j+1)*PI/12),.047,0x1c1d1f)
    }
  }
  for(let i=0;i<3;i++){
    const [a,y]=profile[i],[z,h]=profile[i+1],dy=h-y
    skirt(q,a,z,x,y-.361,dy,w-.096,.276,0x656969)
    for(const s of sides){
      const edge=x+s*.637
      skirt(q,a,z,edge,y-.045,dy,.219,.586,aluminum)
      skirt(q,a,z,edge,y+.24,dy,.252,.051,polished)
      skirt(q,a,z,edge,y+.583,dy,.144,.754,0xa0a6a7)
      skirt(q,a,z,edge,y+.88,dy,.177,.048,polished)
      b.rod('rubber',b.coord(at(a+(i===0?.14:0)),edge,y+.99),
        b.coord(at(z-(i===2?.14:0)),edge,h+.99),.047,0x191b1c)
      const n=Math.ceil((z-a)/1.02)
      for(let j=0;j<n;j++){
        const t=j/n
        b.box('steel',at(a+(z-a)*t),edge,y+dy*t+.562,.151,.677,.016,0x626865)
      }
    }
  }
  if(below)return
  if(rise>5&&!q.shared){
    // A long express escalator at 59 St continues through two more floors.
    // The soffit follows the rake once it is clear of the lower platform.
    const start=foot+(top-foot)*(q.roof-f-2.61)/rise
    skirt(q,start,top,x,q.roof+.034,f+rise+2.64-q.roof,w,.075,0xb1b2ac,'cement')
    for(let u=start+1.4;u<top-.7;u+=3.61){
      const h=f+(u-foot)/(top-foot)*rise+2.443
      b.box('steel',at(u),x,h+.108,w-.04,.11,.148,aluminum)
      b.box('lamp',at(u),x,h,w-.23,.109,.14,0xfff8e4)
    }
    const rear=foot+(top-foot)*2.93/rise
    for(const k of sides){
      const edge=x+k*(w*.5-.061)
      b.sweep(ceramic(b,'square'),Math.min(at(rear),at(run)),Math.max(at(rear),at(run)),
        [[edge,f,.5],[edge,f+.22,.9],[edge,q.roof,.82]],0xe8e8e2,1.2192,1)
    }
    b.box('column',at(rear),x,f+1.19,w-.1,2.38,.067,0x6a6c68)
    b.box('column',at(run),x,(q.roof+f)/2,w-.1,q.roof-f,.076,0x61615f)
  }
  b.face('shadow',at(run/2),x,f+.019,w*1.58,run*1.23,0,0xffffff,-HALF)
}

// The origin is the platform centre. Positive offsets point geographically
// north (west on Canarsie) and positive lateral displacements to the left
// when facing downtown. The same rectangles cut slabs and constrain walking.
export function accessBay(b:Batch,d:number,x:number,floor:number,roof:number,north:number,
                          labels:Labels,paint:number,gallery=false,uptown=false,exterior=false,shared=false){
  const openings:Opening[]=[]
  const bay=(offset:number,ascent:number,width:number,run:number,side=0,down=false):Bay=>{
    const dir=north*ascent,center=d+north*offset,edge=x+north*side
    const at=(u:number)=>center+dir*(u-run/2)
    openings.push({a:center-run/2,z:center+run/2,l:edge-width/2,r:edge+width/2,
      opening:down?'down':'up',ascent:dir})
    return {b,at,dir,f:floor,roof,w:width,x:edge,run,turn:side<0?-north:north,paint,labels,gallery,uptown,exterior,shared}
  }
  const upper=roof-floor+.37
  const stair=(offset:number,ascent:number,width:number,key:string,rise=upper,side=0,down=false,transfer?:Connection,section?:'openBelow'|'halfWell'|'grate')=>{
    const run=2*Math.round(rise/.33)*.284+1.16
    const q=bay(offset,ascent,width,run,side,down)
    openings.at(-1)!.rise=rise
    if(!down)openings.at(-1)!.sideWall=section==='openBelow'||section==='grate'?'post':.114
    if(transfer){
      q.transfer=transfer
      registerLanding(b,openings.at(-1)!,down?-rise:rise,transfer)
    }
    const exposed=section==='halfWell'&&down?run/2+.244:undefined
    if(exposed)openings.at(-1)!.exposed=exposed
    flight(q,key,rise,down,section==='openBelow',exposed,section==='grate')
  }
  return {stair,openings,upper,
    // Up-only machines viewed from the arrival level. Only the topmost
    // well is visible from this deck. The passenger boards on the floor below.
    arrival:(offset:number,ascent:number,equipment:string,side=0)=>{
      const rise=3.72,steps=Math.ceil(rise/.196)
      const q=bay(offset,ascent,1.68,(steps+6)*.35,side,true)
      openings.at(-1)!.entry=false
      escalator(q,rise,steps,equipment,1,'No Entry',true)
    },
    elevator:(offset:number,ascent:number,code:string,side=0,width=2.39,run=2.48,destination?:string,operating=false)=>{
      const q=bay(offset,ascent,width,run,side)
      openings.at(-1)!.sideWall='lift'
      elevator(q,code,destination,operating)
    },
    escalator:(offset:number,ascent:number,equipment:string,rise=upper,side=0,width=1.68,
               transfer?:Connection,descending=false,destination=descending?'No Entry':'To mezzanine',
               measuredRun?:number)=>{
      const steps=Math.ceil(rise/.196)
      // With mapped street landings the escalator motor sets its tread
      // pitch from the actual length of the flight instead of the default.
      const q=bay(offset,ascent,width,measuredRun??(steps+6)*.35,side)
      const direction=descending?-1:1
      if(shared)Object.assign(openings.at(-1)!,{motor:direction,rise})
      if(descending)openings.at(-1)!.entry=false
      if(transfer){
        q.transfer=transfer
        registerLanding(b,openings.at(-1)!,rise,transfer,direction)
      }
      escalator(q,rise,steps,equipment,direction,destination)
    }}
}

// Offsets are estimates from the 602 access plan and mapped stair clusters
// (OpenStreetMap ways 509025003–12, 509025019–28, 509025049–55, 509025061).
// Positive is north on Broadway and Lexington, west on Canarsie. The island
// centres already include the Lexington stagger. Rises are scenic estimates.
export function unionStairs(b:Batch,id:Stop,d:number,x:number,floor:number,roof:number,
                            north:number,labels:Labels,uptown:boolean):Opening[]{
  const paint=id==='635'?0x2d5169:id==='L03'?0xbda354:green
  const {stair,elevator,escalator,openings}=accessBay(b,d,x,floor,roof,north,labels,paint,id==='635',uptown)
  const lower=4.48
  if(id==='635'){
    // Reconcile the mapped clusters with the extra narrow flight to the
    // north tip of the downtown gallery in the May 2024 reconstruction.
    // The flights at opposite ends of the south crossing face each other.
    const groups=uptown?[[72,1,2.17],[58,1,1.96],[41,-1,2.08],[28,1,2.04],[8,1,2.21]]:
      [[27,-1,1.99],[-3,-1,2.98],[-33,-1,2.02],[-52,-1,2.07],[-66,1,2.17]]
    // Gallery crossovers are measured south from the downtown island
    // center. The uptown island is staggered 96 metres to the south.
    const northGate=wayfinding(b,'Exit 15 St & Union Sq East','NQRW')
    const southGate=wayfinding(b,'Exit 14 St & 4 Av','LNQRW')
    for(const [offset,ascent,width] of groups){
      const crossing=(uptown?96:0)-offset
      stair(offset,ascent,width,crossing<40?northGate:southGate)
    }
  }else if(id==='R20'){
    const northExit=wayfinding(b,'Exit 16 St & Union Sq W')
    stair(uptown?58:61,1,2.38,northExit)
    stair(46,1,2.38,northExit)
    stair(-32,-1,2.42,labels.exit,undefined,0,false,'635')
    elevator(-54,-1,uptown?'EL219':'EL220')
    stair(-62,-1,2.42,labels.exit,undefined,0,false,'635')
    stair(-76,1,2.42,labels.exit,undefined,0,false,'635')
    stair(-87,1,2.54,wayfinding(b,'To 8 Av & Brooklyn','L','',true),lower,0,true,'L03')
  }else{
    const westExit=wayfinding(b,'Exit 14 St & University Pl')
    for(const offset of [54,41])stair(offset,1,2.78,westExit)
    stair(5.75,1,2.61,wayfinding(b,'Downtown & Brooklyn','NQRW'),lower,0,false,'R20')
    stair(-5.75,-1,2.61,wayfinding(b,'Uptown & Queens','NQRW'),lower,0,false,'R20')
    stair(-34,1,2.87,labels.exit,lower,0,false,'635')
    stair(-49,-1,2.51,labels.exit,lower,.92,false,'635')
    escalator(-49,-1,'ES219',lower,-1.38,1.68,'635',false,'Exit 14 Street|Broadway|Union Sq')
    elevator(-61,1,'EL218')
  }
  return openings
}
