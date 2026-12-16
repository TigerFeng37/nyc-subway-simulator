import {channelWall} from './channel-station.ts'
import {flushingEl} from './corona-plan.ts'
import {broadwayPanels} from './jackson-platform.ts'
import {utrechtWall} from './utrecht-finish.ts'
import {cutStops} from '../nyc-brighton-cut.ts'
import {hDoor} from '../nyc-avenue-h.ts'
import {botanicWall} from './botanic-platform.ts'
import {prospectWall} from './prospect-park.ts'
import {triptych} from './jerome-windows.ts'
import {pelhamScreens} from './pelham-screens.ts'
import {avenueWindows} from './wpr-windows.ts'
import {houseReturns} from './wpr-direct.ts'
import {localArt} from './jerome-local-windows.ts'
import {mosholuScreen} from './jerome-mosholu.ts'
import {localPlans,fordham} from './jerome-local-plan.ts'
import {frame,panels,mouth,vestibule} from './jerome-plan.ts'
import type {BayContext} from './nyc-bay.ts'
import {cityscape,parkwayWall} from './dyre-platforms.ts'
import {aquariumWall} from './outdoor-aquarium.ts'
import {type Batch,HALF,tint} from './geometry.ts'
import {plaza} from './outdoor-plaza-access.ts'
import {plazaWall} from './outdoor-plaza-structure.ts'
import {registerAlcove} from './union-gallery-layout.ts'
import {concourse} from './outdoor-concourse.ts'
import {panes} from './mcdonald-glass.ts'
import {westPanes} from './west-end-glass.ts'
import {libertyPanels} from './liberty-art.ts'
import {crossBayOpening} from './liberty-crossbay.ts'
import {howardWall} from './outdoor-howard-platform.ts'
import {junctionPortal} from '../nyc-broadway-junction.ts'
import {smithExterior} from './outdoor-smith.ts'
import {atlasStops} from '../nyc-atlas.ts'
import {ceramic} from './irt-surfaces.ts'
import {plate} from './union-signs.ts'
import {panel,textLine,top} from './nyc-sign-graphics.ts'
import {exteriorSkin,windowLight} from './outdoor-surfaces.ts'
import {finish,windbreak,roofSections,type Finish,ink,green,type Screen} from './outdoor-profile.ts'

const center=(a:number,z:number)=>(a+z)/2

// Screen panels and handrails share their boundary grid. Pitch is adjusted
// to meet the roof and stair jambs exactly, rather than leave slivers at
// the ends. The mesh remains transparent even in the shadow pass.
export function fence(b:Batch,a:number,z:number,x:number,f:number,h:number,paint:number,mesh=false,coastal=false){
  if(z-a<.025)return
  const top=f+h,step=mesh?2.18:2.34,units=Math.max(1,Math.round((z-a)/step))
  if(coastal){
    // Interpolate local UVs. Passing 50 km of chainage into the fragment
    // shader would turn the 2 mm wires into broken, shimmering lines.
    const tile=.8128
    b.ribbon(exteriorSkin(b,'coastal-wire'),0x576862,Math.ceil((z-a)/1.13),(t,edge)=>{
      const y=edge?top-.042:f+.104
      return [b.coord(a+(z-a)*t,x,y),(y-f)/tile,(z-a)*t/tile]
    })
    b.sweep('column',a,z,[[x-.034,f+.785],[x-.034,f+.84],[x+.034,f+.84],[x+.034,f+.785]],paint)
  }else b.sweep(exteriorSkin(b,mesh?'wire':'picket'),a,z,[[x,f+.104],[x,top-.042]],paint,mesh?1.29:1.93,1.13)
  for(const y of mesh?[f+.092,top-.062]:[f+.097,top-.174,top-.04]){
    b.sweep('column',a,z,[[x-.032,y-.027],[x-.032,y+.027],[x+.032,y+.027],[x+.032,y-.027]],paint,1,1.1)
  }
  for(let j=0;j<=units;j++){
    const d=a+(z-a)*j/units
    b.box('column',d,x,f+h/2,.076,h+.032,.069,paint)
    b.box('paint',d,x,f+.034,.141,.062,.151,tint(paint,.8))
  }
}

function retainingWall(ctx:BayContext,a:number,z:number,x:number,s:number,style:Finish){
  const {b,id,deck}=ctx
  const concrete=exteriorSkin(b,'concrete')
  const high=style.ground+.292,low=-.51
  const width=deck.island?1.47:style.sir?.68:.324
  const wall=x-s*width
  b.sweep(concrete,a,z,[[wall,low,.39],[wall,1.55,.64],[wall,high-.182,.89],
    [wall-s*.19,high],[wall-s*1.7,high]],0x9b9585,3.048,1)
  b.sweep('cement',a,z,[[wall+s*.146,high-.166],[wall+s*.146,high+.045],
    [wall-s*.44,high+.045]],0xbcae99,1.28,1)
  b.sweep('bed',a,z,[[wall-s*.19,low],[x+s*.11,low]],0x62594b,1.61)
  fence(b,a,z,wall,high+.038,id==='504'?1.18:1.62,0x4c534e,true)
  const step=id==='N07'?4.57:6.096
  for(let d=a+.629;d<z-.164;d+=step){
    b.box('cement',d,wall+s*.09,center(low,high),.246,high-low,.37,0x9d9280)
    b.box('cement',d,wall+s*.124,high-.392,.301,.221,.46,0xaea394)
    if(!style.sir&&d+1.68<z){
      b.box('column',d+1.46,wall+s*.115,high-1.454,.122,2.918,.123,0x514d43)
      for(const h of [high-.76,high-2.178])
        b.box('steel',d+1.46,wall+s*.123,h,.147,.067,.17,0x616560)
    }
  }
}
function namePanel(ctx:BayContext,d:number,x:number,s:number,h:number,w:number,low=false,face=ctx.deck.panels.name){
  const {b,f}=ctx
  if(low)for(const k of [-1,1])b.box('column',d+k*w*.422,x,h*.5+f,.089,h+.11,.093,0x373d3d)
  b.box('column',d,x+s*.077,f+h,.077,w/4.8+.051,w+.038,0x1d2424)
  b.face(face,d,x+s*.121,f+h,w,w/4.8,s*HALF)
  b.box('steel',d,x+s*.079,f+h+w/9.6+.022,.081,.026,w+.042,0x69706d)
}

function tileReturn(ctx:BayContext,x:number,s:number,a:number,z:number,style:Finish){
  const {b,f,id,y}=ctx
  const h=style.roof==='tunnel'?y:f+2.996
  const tone=id==='D27'?0x974233:id==='D30'?0x39596c:0x315f49
  b.sweep(ceramic(b,'square'),a,z,[[x,f,.42],[x,f+.57,.95],[x,f+1.91],[x,h,.64]],0xf1e8cd,1.2192,.78)
  for(const [u,height,col] of [[.112,.222,0x514d42],[.265,.089,tone],[2.334,.136,tone],[2.431,.048,0xb68a50]])
    b.sweep(ceramic(b,'square'),a,z,[[x+s*.009,f+u-height/2],[x+s*.009,f+u+height/2]],col,1.2192)
  for(let d=a+.83;d<z;d+=4.572){
    b.box('cement',d,x+s*.045,(f+h)/2,.111,h-f,.283,0xd3c5a4)
    b.box('paint',d,x+s*.092,f+2.3,.061,.18,.306,tone)
  }
}

function lightBay(ctx:BayContext,d:number,x:number,s:number,w:number,h:number,j:number,pattern:boolean){
  const {b,id,f}=ctx,m=0x434c49
  const lower=f+.876,top=f+h-.057
  const metal=['A59','A60','A63','A64'].includes(id)
  const pane=id==='H07'||id==='H08'||id==='H09'
  if(pattern){
    b.face(windowLight(b,id,j),d,x+s*.012,center(lower,top),w,top-lower,s*HALF)
    if(metal)return
  }else if(pane)b.face(exteriorSkin(b,'glass-block'),d,x,center(lower,top),w,top-lower,s*HALF)
  else b.box('glass',d,x,center(lower,top),.034,top-lower,w,0x9ec3ca)
  for(const h of [lower,top])b.box('steel',d,x,h,.094,.061,w,m)
}

function panelRun(ctx:BayContext,x:number,s:number,a:number,z:number,kind:Screen,style:Finish){
  const {id,b,deck,f}=ctx
  const wall=x-s*.034,full=kind!=='rail'&&kind!=='wire'
  if(id==='710'&&full)return broadwayPanels(ctx,x,s,a,z)
  const framing=style.metal
  const bay=kind==='window'||kind==='brick'?2.286:2.134
  const count=Math.max(1,Math.round((z-a)/bay))
  const step=(z-a)/count
  const art=full&&westPanes(ctx,a,z,count,wall,s)||panes(ctx,a,z,count)
  if(!full){
    const coastal=kind==='wire'&&(id==='H08'||id==='H09')
    fence(b,a,z,wall,f,kind==='wire'?2.21:1.194,coastal?0x28504a:style.fence,kind==='wire',coastal)
    const pieces=Math.max(1,Math.round((z-a)/15.24))
    if(z-a>4.2)for(let i=0;i<pieces;i++){
      const d=a+(z-a)*(i+.5)/pieces
      if(coastal){
        const text=id==='H08'?'B 44 St-Frank Av':'B 36 St-Edgemere'
        const key=plate(b,'outdoor-shore-'+id,1152,240,panel((p,w)=>textLine(p,text,.7,top,w-1.4,6.72)))
        namePanel(ctx,d,wall,s,1.89,2.03,false,key)
      }else namePanel(ctx,d,wall,s,1.711,2.03,true)
    }
    return
  }
  if(kind==='ceramic')tileReturn(ctx,wall,s,a,z,style)
  const solid=kind==='cast'||kind==='ceramic'
  const h=style.sir?2.605:solid?3.14:kind==='brick'?3.06:2.763
  const tall=h+f
  if(kind==='cast'){
    b.sweep('cement',a,z,[[wall,f,.43],[wall,f+.364,.78],[wall,f+1.88,1],[wall,tall,.72]],
      style.screen,1.61,1.3)
    b.sweep('cement',a,z,[[wall+s*.061,f],[wall+s*.061,f+.644],[wall,f+.712]],0xbbb09a,1.74)
  }else if(!solid){
    for(const v of [f+.121,f+.876,tall]){
      b.sweep('column',a,z,[[wall-.052,v-.025],[wall-.052,v+.03],[wall+.052,v+.03],[wall+.052,v-.025]],framing,1,1.33)
    }
    const lower=kind==='brick'?exteriorSkin(b,'brick'):kind==='glass'?'glass':'column'
    const lowerTone=kind==='brick'?0xe7c296:kind==='glass'?0xa6c7ce:style.screen
    b.sweep(lower,a,z,[[wall,f,.47],[wall,f+.284,.78],[wall,f+.863,1.11]],lowerTone,1.314,.93)
  }
  for(let i=0;i<count;i++){
    const lo=a+i*step,hi=lo+step,d=center(lo,hi)
    const part=art?.get(i)
    const signed=part===undefined&&step>1.66&&(i%8===2||count<3&&i===0)
    const free=!ctx.openings.some(q=>q.a<hi&&q.z>lo&&x>q.l-.39&&x<q.r+.39)
    const w=b.coord(lo,x,0).distanceTo(b.coord(hi,x,0))
    if(!solid){
      const glass=art?part!==undefined:style.glass&&!signed&&[3,4,5].includes(i%16)
        &&!(id>='A59'&&id<='A64')
      const slot=i%9===7&&['206','207','209','210','402','M13','M14','F22','719','D33'].includes(id)
      if(glass||kind==='glass'||kind==='brick'||kind==='window'){
        if(part!==-1)lightBay(ctx,d,wall,s,w,h,part??i%3,glass)
        if(kind==='brick'||kind==='window'){
          for(const k of [-1,0,1])b.box('column',d+step*k/4,wall,f+(h+.876)/2,.063,h-.876,.037,framing)
          b.box('column',d,wall,f+2.202,.071,.045,w,framing)
        }
      }else if(slot){
        b.sweep(exteriorSkin(b,'wire'),lo,hi,[[wall,f+.88],[wall,tall]],ink,1.22)
      }else if(kind==='ribbed'){
        b.sweep(exteriorSkin(b,'tin'),lo,hi,[[wall,f+.88,.92],[wall,tall,.81]],style.screen,1.567)
      }else{
        b.box('column',d,wall,center(f+.878,tall),.033,h-.878,w+.009,tint(style.screen,.92+.027*Math.cos(11*i)))
      }
      for(const edge of i===count-1?[lo,hi]:[lo]){
        b.box('column',edge,wall,f+h/2,.092,h+.066,.068,framing)
        b.box('paint',edge,wall,f+.124,.128,.242,.114,tint(framing,.86))
      }
    }
    if(kind==='cast'&&i%2===0){
      b.box('cement',lo,wall+s*.057,f+h/2,.141,h,.285,0xc4b093)
      b.box('cement',lo,wall+s*.081,tall-.183,.174,.321,.444,0xcebb9f)
    }
    if(!signed&&free&&w>.89)cityscape(ctx,d,wall,s,w,i)
    const named=localPlans[id]?.signs?.some(u=>Math.abs(concourse(ctx,0).at(u)-d)<5.64)
    if(free&&signed&&!named)namePanel(ctx,d,wall+s*.041,s,2.07,Math.min(2.19,w-.055))
  }
  if(kind==='brick')b.sweep('column',a,z,[[x,tall],[x,ctx.y-.09]],style.frame)
  if(style.roof==='tunnel'&&tall<ctx.y)b.sweep('cement',a,z,[[x,tall],[x,ctx.y]],0x655849)
  if(!deck.island&&style.sir&&!solid)b.sweep('column',a,z,[[wall,tall],[wall,tall+.32]],0xbdb5a0)
}

export function outdoorWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {deck,id,b,f}=ctx
  if(id==='504')return parkwayWall(ctx,x,s,a,z)
  if(id==='702'||id==='719'||flushingEl(id)&&id!=='707'&&id!=='712')return
  if(cutStops[id])return
  if(id==='N04')return utrechtWall(ctx,x,s,a,z)
  if(id==='S04')return botanicWall(ctx,x,s,a,z)
  if(id==='D26'||id==='S03')return prospectWall(ctx,x,s,a,z)
  const style=finish(ctx)
  if(plaza(id)&&deck.level===1)return plazaWall(ctx,x,s,a,z)
  if(style.openCut)retainingWall(ctx,a,z,x,s,style)
  // An island faces the tracks directly. Windbreaks belong on the far
  // retaining wall or a waiting area, never against a boarding edge.
  const active=!deck.island&&Math.abs((s>0?deck.left:deck.right)-x)<.1&&deck.inward===-s
  if(!active){
    if(style.openCut&&style.roof==='tunnel')tileReturn(ctx,x,s,a,z,style)
    if(!style.openCut&&id!=='D43'){
      const base=style.ground< -1?-.122:f-.37
      fence(b,a,z,x,base,style.viaduct?1.18:1.107,style.viaduct?0x737d79:green)
    }
    return
  }
  if(id==='H03')return howardWall(ctx,x,s,a,z)
  if(id==='H04')return channelWall(ctx,x,s,a,z)
  if(id==='D42')return aquariumWall(ctx,x,s,a,z)
  if(id==='L22'){
    const dir=b.course.dir
    const u=deck.d+dir*junctionPortal[0],v=deck.d+dir*junctionPortal[1]
    for(const [p,q] of [[a,Math.min(u,v)],[Math.max(u,v),z]]){
      if(q>p)panelRun(ctx,x,s,p,q,windbreak(ctx,center(p,q),style),style)
    }
    return
  }
  // Mapped apron projecting toward the stadium over the four exit stairs.
  const recess=id==='414'&&!deck.uptown?concourse(ctx,0):undefined
  const edges=recess?[recess.at(-78.313),recess.at(-57.115)]:[]
  if(recess){
    const l=Math.min(...edges),r=Math.max(...edges),v=recess.x(-13.39)
    registerAlcove(b,recess.rect(-78.313,-57.115,-13.39,-9.37))
    b.sweep('cement',l,r,[[x,f],[v,f],[v,f-.334],[x,f-.334]],0xaca495,1.8288)
    b.sweep('column',l,r,[[v,f-.191],[v,f-.767],[v+s*.199,f-.767]],style.metal)
    panelRun(ctx,v,s,l,r,'rail',style)
    for(const d of [l,r]){
      const u=center(v,x),width=Math.abs(v-x)
      for(const y of [.062,1.139])b.box('column',d,u,f+y,width,.091,.089,style.frame)
      for(let i=0;i<=22;i++)b.box('column',d,x+(v-x)*i/22,f+.61,.031,1.129,.038,style.frame)
    }
    for(let d=l+.28;d<r;d+=3.048)b.box('column',d,center(v,x),f-.472,Math.abs(x-v)+.174,.297,.182,style.metal)
  }
  const slots:number[][]=[]
  if(id>='A59'&&id<='A64')slots.push(...libertyPanels(ctx,x,s))
  if(id==='A61')slots.push(crossBayOpening.map(v=>deck.d+v*ctx.north).sort((a,z)=>a-z))
  if(id>='602'&&id<='612')slots.push(...pelhamScreens(ctx,x))
  if(id>='204'&&id<='220')slots.push(...avenueWindows(ctx,x))
  if(id>='215'&&id<='220')slots.push(...houseReturns(ctx))
  if(id==='D32'){
    const origin=(ctx.plan.a+ctx.plan.z)/2
    slots.push(hDoor(deck.uptown).map(d=>origin+ctx.north*d).sort((a,z)=>a-z))
  }
  if(id==='402')slots.push(...mosholuScreen(ctx,x))
  if(localPlans[id]){
    const {at}=concourse(ctx,0)
    const panels=localArt(ctx,x)
    if(id==='407'){
      const {d}=fordham(deck.uptown?1:-1)
      panels.push([d-1.245-(mouth-vestibule),d-1.245])
    }
    for(const pair of panels)slots.push(pair.map(at).sort((x,y)=>x-y))
  }
  if(id==='412'){
    const {at}=concourse(ctx,0)
    triptych(ctx,x)
    for(const pair of [[vestibule,mouth],[panels-1.5*frame,panels+1.5*frame]])
      slots.push(pair.map(at).sort((x,y)=>x-y))
  }
  const cuts=[a,z,...edges,...slots.flat(),...roofSections(ctx).flatMap(q=>[q.a,q.z]).filter(d=>d>a+.01&&d<z-.01)].sort((x,y)=>x-y)
  for(let i=1;i<cuts.length;i++){
    const u=cuts[i-1],v=cuts[i]
    if(recess&&center(u,v)>Math.min(...edges)&&center(u,v)<Math.max(...edges))continue
    if(slots.some(([a,z])=>center(u,v)>a&&center(u,v)<z))continue
    panelRun(ctx,x,s,u,v,windbreak(ctx,center(u,v),style),style)
  }
  if(id==='F22')smithExterior(ctx,a,z,x,s)
  if(atlasStops[id].structure==='Viaduct'){
    b.sweep('cement',a,z,[[x-s*.22,-.77],[x-s*.22,f+.122],[x,f+.122]],0xb7ab95,1.57)
  }
}
