import {atlasGround} from '../nyc-atlas.ts'
import {atPlaza,plazaEdge,plazaPole} from './nyc-sign-plaza.ts'
import {exitLinks,stairLinks,bulletsOf,nameFields,platformPlan,edgeBoard,type BoardPair,type PlatformKind,type AtlasPanelPlan} from './nyc-sign-atlas.ts'
import {drawBullet} from '../nyc-brand.ts'
import {MeshPhysicalMaterial} from 'three'
import {type Batch,faceLayouts,random} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {mobile} from '../ios.ts'

import {bespoke,serviceInfo,sharedIsland,signData,stepFree,type ServiceBoard,type PlatformLevel} from './nyc-sign-content.ts'
import {exitGuide,streetAt,type Guide} from './nyc-sign-exits.ts'
import {makeClocks,platformLevel} from './nyc-sign-clocks.ts'
export {updateClock} from './nyc-sign-clocks.ts'

import {accessibility,arrow,bullets,center,dot,exitModule,field,height,ink,label,lines,panel,red,
  routeGroup,scalable,span,stackWidth,textLine,top,white,wrap,type Ctx,type Paint} from './nyc-sign-graphics.ts'
export {accessibility,arrow,enamel,label} from './nyc-sign-graphics.ts'

// The metal signs inherit the room lighting. Leave a little diffuse return
// in the lettering under beams, unlike the actively lit arrival displays.
export function plate(b:Batch,key:string,w:number,h:number,paint:Paint,queue?:(()=>string)[]){
  const draw=()=>{
    if(!b.kit.has(key)){
      // A single complex can contain hundreds of distinct printed boards.
      // Paint in the original coordinates so line breaks and fittings match.
      const map=b.kit.keep(canvasMap(w,h,paint,mobile?.5:1))
      const material=new MeshPhysicalMaterial({map,roughness:.68,metalness:0,specularIntensity:.065,color:0xd9d9d9,
        emissive:0xffffff,emissiveMap:map,emissiveIntensity:.23})
      // Older fixtures vary in size. Lay out the same copy again in
      // the actual opening so circular bullets and arrows stay in scale.
      if(scalable.has(paint))faceLayouts.set(material,(owner,width,height)=>{
        const ratio=width/height
        if(!Number.isFinite(ratio)||ratio<=0||Math.abs(ratio*h/w-1)<.035)return key
        const pixels=Math.round(ratio*218)
        return plate(owner,key+'-fit-'+pixels,pixels,218,paint)
      })
      b.kit.set(key,material)
    }
    return key
  }
  b.ownSign(key)
  if(queue)queue.push(draw)
  else draw()
  return key
}

export function doNotEnter(b:Batch){
  // NYCT §3.7. A prohibitory plaque belongs on the end gate, not on
  // a staff door. The walking figure sits entirely above the message.
  return plate(b,'nyc-no-entry',480,564,(p,w,h)=>{
    p.fillStyle=ink;p.fillRect(0,0,w,h)
    p.fillStyle=white;p.fillRect(0,48,w,4)
    p.fillStyle='#c93228';p.fillRect(0,52,w,h-52)
    dot(p,217,116,12,white)
    p.strokeStyle=white;p.lineWidth=21
    p.beginPath();p.arc(240,188,108,0,2*Math.PI);p.stroke()
    p.fillStyle=white
    p.fill(new Path2D('M223 131L265 152L267 186L257 185L253 159L235 154L247 196L271 260L257 266L231 213L220 225L207 263L195 259L207 212L222 187L213 156L186 179L178 172Z'))
    p.stroke(new Path2D('M164 112L316 264'))
    for(const [i,row] of ['Do not enter','or cross','tracks'].entries())
      textLine(p,row,17,339+i*68,w-34,53)
  })
}

export function crewDoor(b:Batch){
  // Facilities use a small 12 × 4¼ inch door ID (§3.6).
  return plate(b,'nyc-crew-door',384,136,(p,w,h)=>{
    p.fillStyle=ink;p.fillRect(0,0,w,h)
    p.fillStyle=white;p.fillRect(0,48,w,4)
    textLine(p,'Crew Room',16,68,w-32,32)
  })
}

// The platform edge sign is read across: direction, then one bullet
// and service description per route. Do not substitute a strip diagram
// or the current train's itinerary when several services share the edge.
function servicePlate(b:Batch,key:string,board:ServiceBoard,queue?:(()=>string)[]){
  const {via,routes,notes}=board
  const group=bulletsOf(routes)
  const secondAv=board.layout==='second-avenue'
  const feet=secondAv?10:group.length===1?8:group.length===2?10:12
  return plate(b,key,feet*192,218,panel((p,w)=>{
    const direction=secondAv?w*.499:Math.min(w*.45,group.length===1?41:group.length===2?37:33)
    const title=wrap(p,via,direction-1.5,3)
    lines(p,title,.5,direction-1.5,title.length<3?4.25:3)
    const step=(w-direction)/group.length
    for(const [i,route] of group.entries()){
      const x=direction+step*i
      const body=group.length===1?board.lines:board.lines.split('|')[i]
      const words=notes?.[i]?body+'|'+notes[i]:body
      const r=route==='SIR'?3.3:2.57
      drawBullet(p,route,x+r,top+r,r)
      const inset=r*2+1
      const room=step-inset-1
      lines(p,wrap(p,words,room,3),x+inset,room,3)
    }
  }),queue)
}

export function serviceWidth(b:Batch,key:string){
  // Keep the two independent printing and installation passes in step.
  const {width,height:h}=b.kit.material(key).map!.image as HTMLCanvasElement
  return width/h*height*.0254
}

function nameFace(id:string):Paint{
  const {wall}=signData[id]
  return panel((p,w)=>{
    if(id==='634'){
      textLine(p,wall,.5,top,w-11,6.4)
      accessibility(p,w-5,center,4.25)
    }else if(id==='R15')textLine(p,wall,.5,top,w-1,8,'center')
    else if(nameFields[id]){
      const [primary,subtitle]=nameFields[id]
      const secondary=subtitle.split('|')
      const first=span(p,primary,8)
      const last=Math.max(...secondary.map(row=>span(p,row,4.25)))
      const factor=Math.min(1,(w-3)/(first+last))
      const right=2.5+first*factor
      textLine(p,primary,.5,top,first*factor,8*factor)
      lines(p,secondary,right,w-right-.5,4.25*factor)
    }else{
      // Named landmarks may take a second line in a short wall bay.
      const rows=span(p,wall,5.4)>w-1?wrap(p,wall,w-1,5.4,2):[wall]
      lines(p,rows,.5,w-1,rows.length===1?8:4.25)
    }
  })
}

export function suspendedName(b:Batch,id:string){
  return plate(b,'union-'+id+'-suspended-name',1536,218,nameFace(id))
}

function pole(copy:string):Paint{
  if(!copy.includes('|'))return (p,w,h)=>{
    // Retain the original glazed numerals at 42, 28 and 23 Streets.
    p.fillStyle='#e5e3d9';p.fillRect(0,0,w,h)
    p.fillStyle='#aaa99d';p.fillRect(w/2-2,0,4,h)
    for(let i=0;i<2;i++)label(p,copy[i],w*(.25+.5*i),h*.54,h*.86,w*.39,'#121212','center',copy==='42'?500:700)
  }
  return panel((p,w,h)=>{
    const words=copy.split('|').filter(Boolean)
    const [first,second]=words
    const numeric=/^\d{1,3}$/.test(first)
    const room=w-.84
    if(numeric){
      const cap=second?4.05:7.2
      textLine(p,first,.42,top,room,cap)
      if(words.length>2){
        textLine(p,second,.42,top+cap+.67,room,2.425)
        textLine(p,words.slice(2).join(' '),.42,top+cap+3.635,room,2.425)
      }else if(second)textLine(p,second,.42,top+cap+.68,room,3.15)
    }else{
      // Move a whole word to the next line on narrow posts. For
      // instance New / Utrecht / Avenue and Grand / Army / Plaza.
      const rows=wrap(p,copy,room,2.1)
      lines(p,rows,.42,room,rows.length>2?3:second?3.55:4.25)
    }
    for(const x of [.28,w-.28])for(const y of [.68,h-.52]){
      dot(p,x,y,.155,'#535558');dot(p,x,y-.025,.092,'#979899')
      p.fillStyle=ink;p.fillRect(x-.09,y-.035,.18,.041)
    }
  })
}

// Intermodal signs use a pictogram, not a subway bullet. Each path is
// drawn in a 64-unit square so it stays legible on the smaller headers.
function connectionIcon(p:Ctx,kind:NonNullable<Guide[1]>,x:number,y:number){
  p.save();p.translate(x,y)
  p.fillStyle=white
  if(kind==='air'){
    p.fill(new Path2D('M29 6 Q32 -2 35 6 L36 22 62 38 V45 L36 36 35 51 44 58 V62 L32 59 20 62 V58 L29 51 28 36 2 45 V38 L28 22Z'))
  }else if(kind==='ferry'){
    p.fill(new Path2D('M11 31V14H24V7H40V14H53V31L46 29V20H18V29Z M3 38L32 28 61 38 53 53 44 51 32 54 20 51 11 53Z'))
    p.strokeStyle=white;p.lineWidth=4
    p.stroke(new Path2D('M2 60L19 57 32 60 45 57 62 60'))
  }else{
    p.fill(new Path2D('M9 46V14 Q9 3 20 3 H44 Q55 3 55 14 V46 Q55 52 49 52 H15 Q9 52 9 46Z'))
    if(kind==='bus'){
      p.fillRect(13,47,8,13);p.fillRect(43,47,8,13)
    }else p.fill(new Path2D('M19 49H27L18 61H10Z M37 49H45L54 61H46Z'))
    p.fillStyle=ink;p.fillRect(14,15,36,18);p.fillRect(21,8,22,4)
    if(kind==='rail'){p.fillStyle=white;p.fillRect(30,13,4,23)}
    for(const u of [19,45])dot(p,u,42,4,ink)
  }
  p.restore()
}

// Headers over a control use just the exit field and the street. On
// approaches a right-pointing arrow closes the line, all others lead it.
// At a combined exit and transfer the red field always comes first.
export function exitBoard(street:string,transfer='',side=0,lift=false,down=false,guide?:Guide,
                          style:'regular'|'compact'|'door'='regular'):Paint{
  return panel((p,w)=>{
    const right=side>0&&!down
    const n=bulletsOf(transfer).length
    const symbol=lift?8:0
    const stacked=n>=4
    const target=n===0?0:n<=2?n*10:n===3?20:stackWidth(transfer)
    // Keep the airport or rail connection legible on combined signs.
    // A compact module can free up the width of both the arrow and a
    // foot of red field before a long street / connection message.
    const body=w-target-symbol
    const guideWidth=guide?span(p,guide[0],2.65)+(guide[1]?5.2:0):0
    const compact=style==='compact'||style==='regular'&&!right&&
      (body<(guide?72:53)||!!guide&&guideWidth>body-36.3)
    const pointer=style==='door'||compact?0:11
    const end=w-(right?pointer:0)
    const x=right?0:pointer
    const words=street.includes('|')?street:street.replace(' & ',' &|').replace(', ','|')
    const available=w-pointer-24-target-symbol-1.3
    const tight=words.split('|').some(row=>span(p,row,2.55)>available)
    const redWidth=compact||style==='regular'&&tight?12:24
    if(pointer)arrow(p,right?w-pointer/2:pointer/2,center,5,side,down)
    exitModule(p,x,redWidth,compact,side,down)
    const start=x+redWidth+.65
    const tail=Math.min(target,(end-start-symbol)*.5)
    const room=end-start-symbol-tail-.65
    if(guide){
      const [title,kind]=guide,indent=kind?5.2:0
      const address=street.replaceAll('|',' ')
      const splitAddress=span(p,address,2.65)>room
      const streets=splitAddress?wrap(p,street,room,3,2):[address]
      const rows=wrap(p,title,room-indent,3,streets.length===2?1:2)
      const cap=rows.length+streets.length===2?4.25:2.92
      const pitch=cap===4.25?5.625:3.94
      for(const [i,line] of streets.entries())textLine(p,line,start,top+i*pitch,room,cap)
      const y=top+streets.length*pitch
      if(kind){
        const icon=streets.length===2?3.36:4.5
        p.save();p.translate(start,y);p.scale(icon/64,icon/64)
        connectionIcon(p,kind,0,0)
        p.restore()
      }
      for(const [i,line] of rows.entries())textLine(p,line,start+indent,y+i*pitch,room-indent,cap)
    }else{
      lines(p,wrap(p,words,room,3),start,room)
    }
    if(lift)accessibility(p,end-tail-4,center,3.35)
    if(n)routeGroup(p,transfer,end-tail,tail,stacked)
  })
}

// The station ID belongs at the street stair. On the unpaid side of the
// turnstiles the overhead band instead reads Entry with the routes, and
// a direction when this particular entrance serves only one direction.
export function entranceFace(name:string,routes:string,accessible=false):Paint{
  return panel((p,w)=>{
    const count=bulletsOf(routes).length
    const icon=accessible?9.5:0
    const tail=Math.min(count*10.25,(w-icon)*.44)
    const room=w-tail-icon-1.25
    const full=name.includes('|')?name:name+' Station'
    const copy=!name.includes('|')&&span(p,full,3.8)>room?name+'|Station':full
    const rows=wrap(p,copy,room,2.5)
    lines(p,rows,.5,room,rows.length>2?3:4.25)
    routeGroup(p,routes,w-tail-icon,tail)
    if(accessible)accessibility(p,w-icon/2,center,4.15)
  })
}

export function controlEntry(b:Batch,routes:string,direction='',feet=7){
  return plate(b,'nyc-entry-'+[routes,direction,feet].join('-'),192*feet,218,panel((p,w)=>{
    const n=bulletsOf(routes).length
    const start=Math.min(span(p,'Entry',4.25)+1.6,w*.32)
    textLine(p,'Entry',.5,top,start-1.25,4.25)
    const tail=Math.min(n*12,(w-start)*(direction?.49:1))
    routeGroup(p,routes,start,tail)
    if(direction){
      const x=start+tail+.75
      lines(p,wrap(p,direction,w-x-.5,3.5),x,w-x-.5)
    }
  }))
}

export function exitSign(b:Batch,street:string,feet=7){
  return plate(b,'nyc-exit-'+street+(feet===7?'':'-'+feet),feet*192,218,exitBoard(street,'',0,false,false,undefined,'door'))
}

export function gateArrow(b:Batch,street:string,side:number,lift:boolean,routes='',guide?:Guide){
  const key='nyc-gate-'+[street,side,lift].join('-')+(routes?'-'+routes:'')+(guide?'-'+guide.join('-'):'')
  return plate(b,key,1344,218,exitBoard(street,routes,side,lift,false,guide))
}

export function towardExit(b:Batch,street:string,routes='',lift=false){
  const key='nyc-ahead-'+[street,routes,lift].join('-')
  return plate(b,key,1344,218,exitBoard(street,routes,0,lift,false,undefined,'compact'))
}

// A bidirectional transfer needs only the bullets. A particular branch,
// direction, or differently named connecting station needs a qualifier.
export function transferFace(destination:string,routes:string,side=0,down=false,lift=false):Paint{
  return panel((p,w)=>{
    const right=side>0
    arrow(p,right?w-6:6,center,5,side,!side&&down)
    const x=right?0:12
    if(lift)accessibility(p,x+5.2,center,4.7)
    const a=x+(lift?11:0),room=w-a-(right?12:0)
    const words=/^(Trains|All trains|To platforms?|To [1-7]|Broadway( Line)?|Flushing Line|Lexington Av(enue)?|[4678] Avenue)$/.test(destination)
      &&routes?'':destination
    const count=bulletsOf(routes).length
    const stack=!!words&&count>=4&&room<86
    const tail=Math.min(stack?stackWidth(routes):count*12,words?room*.48:room)
    const first=count===1&&!!words&&!right
    if(first)routeGroup(p,routes,a,tail)
    if(words){
      const rows=wrap(p,words.replace(/ & (?=[^&]+$)/,' &|'),room-tail-1,3.5)
      lines(p,rows,a+.5+(first?tail:0),room-tail-1,rows.length===1?5:undefined)
    }
    if(count&&!first)routeGroup(p,routes,a+(words||right?room-tail:0),tail,stack)
  })
}

export function towardTransfer(b:Batch,destination:string,routes:string,lift=false){
  return plate(b,'nyc-to-'+[destination,routes,lift].join('-'),1344,218,transferFace(destination,routes,0,false,lift))
}

// On the Broadway platforms at Herald Square the long, parallel sign
// points to the two streets. The perpendicular sign over the aisle also
// announces the Sixth Avenue transfer and the accessible way out.
export function heraldSquare(b:Batch,northRight:boolean){
  return plate(b,'nyc-herald-'+northRight,13*192,218,panel((p,w)=>{
    const north=northRight?w-44:0
    const south=northRight?0:w-99
    arrow(p,north+6,center,5,northRight?1:-1)
    lines(p,['34 St &','Broadway'],north+12,31.5)
    arrow(p,south+6,center,5,northRight?-1:1)
    lines(p,['32 St &','Broadway'],south+12,31)
    lines(p,['PATH Penn Station','Madison Sq Garden'],south+44,54.5)
  }))
}

export function heraldApproach(b:Batch){
  return plate(b,'nyc-herald-approach',9*192,218,panel((p,w)=>{
    arrow(p,6,center,5)
    exitModule(p,12)
    accessibility(p,39,top+2.13,2.13)
    textLine(p,'34 St, 35 St & Bway',41.9,top,w-54,4.25)
    textLine(p,'PATH Penn Station MSG',41.9,top+5.62,w-54,3.2)
    routeGroup(p,'BDFM',w-12,12,true)
  }))
}

// At Times Sq both ends have a small red Exit field. The single row
// of transfers and the elevator belong to 42 Street only. Mirror the
// destinations across the island, retaining the reading order within each.
export function timesSquare(b:Batch,northRight:boolean){
  return plate(b,'nyc-times-'+northRight,13.5*192,218,panel((p,w)=>{
    for(const side of [-1,1]){
      const north=(side>0)===northRight
      arrow(p,side<0?6:w-6,center,5,side)
      exitModule(p,side<0?12:w-24,12)
      const room=north?28:29
      const x=side<0?24.6:w-24.6-room
      lines(p,north?['42 Street','Times Sq','Port Authority']:['40 Street','Broadway'],
        x,room,3,top,side<0?'left':'right')
      if(!north)continue
      const start=side<0?x+room:x-48
      bullets(p,'ACES1237',start+24,field+3,2.4,6)
      // This Broadway board retains the older black-on-white symbol.
      accessibility(p,start+3,field+9,2.3,'white')
      lines(p,['Elevator to','mezzanine'],start+6,30,2.04,field+6.4)
    }
  }))
}

function pairedLabel(plan:AtlasPanelPlan,first:boolean){
  if(plan.kind!=='paired'||!plan.edges[1])return
  const key=plan.edges.map(edge=>edge!.routes.join('')).join('/')
  if(plan.edges[1].peak)return first?'Local':'Rush hours'
  if(key==='7X/7'||key==='45/6'||key==='A/C')return first?'Express':'Local'
  if(key==='M/JZ')return first?'Metropolitan Av':'Jamaica Center'
  if(['1/23','23/45','3/4','6/45','6/6X','7/7X','R/DN','R/N','Q/B','C/A','CB/AD',
    'CE/A','FM/BD','FG/FX','MR/EF','R/EF'].includes(key))return first?'Local':'Express'
}

// On the reverse of a narrow stair header, the destination need not
// repeat the adjoining service board's full compound terminal name.
function shortTitle(title:string){
  return title.replace(/^Coney Island–Stillwell Av(?:enue)?$/,'Coney Island')
    .replace(/^Astoria–Ditmars Blvd$/,'Astoria')
    .replace(/^Forest Hills–71 Av$/,'Forest Hills')
    .replace(/^Middle Village–Metropolitan Av$/,'Metropolitan Av')
    .replace(/^Canarsie–Rockaway Pkwy$/,'Canarsie')
    .replace(/^8 Av, Manhattan$/,'8 Av')
    .replace(/^Brighton Beach & Coney Island$/,'Brighton Beach|& Coney Island')
}

// The wide stair signs at Grand Central share one 7. On the narrow
// approaches three lines of type flank a blank module. Both groups read
// from a common top line, with space apportioned to the longer legend.
export function flushingDirections(b:Batch,queensRight:boolean){
  return plate(b,'grand-platform-turn-'+!queensRight,11*192,218,panel((p,w)=>{
    const narrow=w<108
    const queens=narrow?['Main St–','Flushing,','Queens']:['Main Street–','Flushing, Queens']
    const west=narrow?['Times Sq &','34 St–','Hudson Yards']:['Times Square &','34 St–Hudson Yards']
    const [first,second]=queensRight?[west,queens]:[queens,west]
    const cap=narrow?3:4.25
    const widest=(rows:string[])=>Math.max(...rows.map(s=>span(p,s,cap)))
    const a=widest(first),z=widest(second)
    const room=w-37,left=room*a/(a+z)
    arrow(p,6,center,5,-1)
    lines(p,first,12.5,left,cap)
    if(!narrow)bullets(p,'7',18.5+left,center,5)
    lines(p,second,24.5+left,room-left,cap)
    arrow(p,w-6,center,5,1)
  }))
}

// Reverse faces swap the two groups, never the order of their bullets.
// Use the full 12" gap between directions when the platform is wide
// enough, otherwise a 1/8" white divider (NYCT manual §2.18).
export function chooseTrack(b:Batch,id:string,uptown:boolean,localOnRight:boolean,plan?:AtlasPanelPlan,
                            feet=8){
  const key='nyc-choose-'+[id,plan?.key??uptown,localOnRight].join('-')+(feet===8?'':'-'+feet)
  return plate(b,key,feet*192,218,panel((p,w)=>{
    const single=plan?.kind==='single'
    const groups=plan?plan.edges.map((edge,i)=>{
      if(!edge)return
      const short=pairedLabel(plan,i===0)
      const title=edge.unloading?'Last stop':short??(edge.routes.length===1?edge.ends[0]:edge.heading)
      return {routes:edge.routes.join(''),title}
    }):serviceInfo(id,uptown).map((board,i)=>{
      if(!board)return
      const title=id==='L01'?'East Side &|Brooklyn':
        id[0]==='L'?i?id==='L08'?'Manhattan':'8 Av':id==='L08'?'Canarsie':'East Side &|Brooklyn':
        id==='R11'?i?'Queens':'Downtown &|Brooklyn':
        id==='R14'||id==='R16'?uptown?i?'2 Avenue':'Queens':i?'Express':'Local':
        i?'Express':id==='640'&&!uptown?'Last stop':'Local'
      return {routes:board.routes,title}
    })
    const [first,second]=groups
    if(!single&&first&&second&&first.title===second.title&&first.routes===second.routes){
      arrow(p,6,center,5,-1);arrow(p,w-6,center,5,1)
      const count=bulletsOf(first.routes).length
      const tail=Math.min(30,(w<78&&count>1?6:12)*count)
      const room=w-tail-26
      lines(p,wrap(p,first.title,room,4.25,2),12.5,room)
      routeGroup(p,first.routes,w-12-tail,tail)
      return
    }
    // Opposing tracks with the same services can share one central
    // group. The disc separates the two destinations on the Union Sq L.
    if(!single&&first&&second&&first.routes===second.routes&&bulletsOf(first.routes).length<=3){
      const narrow=w<80
      const arrowSlot=narrow?9.5:12
      for(const side of [-1,1])arrow(p,side<0?arrowSlot/2:w-arrowSlot/2,center,arrowSlot/2-1,side)
      const count=bulletsOf(first.routes).length
      const block=count===1?narrow?9:12:count*(narrow?5:6)
      const available=w-block-2*arrowSlot-1
      const titles=(localOnRight?[second,first]:[first,second]).map(({title})=>{
        const short=shortTitle(title).replace(/ &\|? ?(?=[^&]+$)/,'|& ')
        return wrap(p,short,available*.5,3.1)
      })
      const width=titles.map(rows=>Math.max(...rows.map(word=>span(p,word,3.05))))
      // Keep the common disc centered where possible. On a short board
      // give the longer destination a share of its neighbour's spare room.
      const left=Math.max(...width)<=available*.5?available*.5:available*width[0]/(width[0]+width[1])
      const boundary=arrowSlot+left+.5
      routeGroup(p,first.routes,boundary,block)
      for(const [i,rows] of titles.entries()){
        lines(p,rows,i?boundary+block+.25:arrowSlot+.25,i?available-left:left,
          rows.length>2?3:3.6,top,i?'left':'right')
      }
      return
    }
    if(!single){p.fillStyle=white;p.fillRect(w/2-.0625,field,.125,12)}
    for(const side of [-1,1]){
      const group=(side>0)===localOnRight?first:second
      if(!group)continue
      const slot=!single&&w<78?9.5:12
      arrow(p,side<0?slot/2:w-slot/2,center,slot/2-1,side)
      const x=side<0?slot:single?.75:w/2+.75
      const room=(single?w:w/2)-slot-1
      const {routes}=group
      const title=!single&&span(p,group.title,2.55)>room?shortTitle(group.title):group.title
      const n=bulletsOf(routes).length
      if(single){
        const tail=Math.min(room*.48,n*12)
        lines(p,wrap(p,title,room-tail-.8,4.25),x,room-tail-.8)
        routeGroup(p,routes,x+room-tail,tail)
      }else{
        // In the smallest openings two lines and a row of bullets
        // allow more legible type than a third column for the route.
        const rows=wrap(p,title,room,2.68,2)
        if(rows.length===2&&(w<90||n>1&&span(p,title,3)>room)){
          lines(p,rows,x,room,2.58,top,side<0?'left':'right')
          const step=Math.min(4.74,room/n)
          bullets(p,routes,side<0?x+step*n/2:x+room-step*n/2,field+9.77,1.92,step)
        }else if(span(p,title,2.55)<=room&&!title.includes('|')){
          textLine(p,title,x,top,room,4.25,side<0?'left':'right')
          const step=Math.min(6.25,room/n)
          bullets(p,routes,side<0?x+step*n/2:x+room-step*n/2,field+8.6,step*.43,step)
        }else{
          const tail=Math.min(n*9,room*.38)
          routeGroup(p,routes,side<0?x:x+room-tail,tail)
          lines(p,wrap(p,title,room-tail-.5,3.05),side<0?x+tail+.5:x,room-tail-.5,
            3.15,top,side<0?'left':'right')
        }
      }
    }
  }))
}

// The platform-side caution panels are separate from the moving steel
// hatch graphics. They exist only on the two downtown 635 edges.
export function movingWarning(b:Batch){
  return plate(b,'nyc-moving-platform',960,192,(p,w,h)=>{
    p.fillStyle='#e35121';p.fillRect(0,0,w,h)
    p.fillStyle=white;p.fillRect(0,13,w,3)
    label(p,'Stand Clear',14,51,70,448)
    label(p,'of Moving Platform',14,115,70,684)
  })
}

export function movingCard(b:Batch,side:number){
  return plate(b,'nyc-moving-card-'+side,384,384,(p,w,h)=>{
    p.fillStyle='#d03526';p.fillRect(0,0,w,h)
    p.fillStyle=white;p.fillRect(0,22,w,4)
    for(const [i,line] of ['Stand','Clear of','Moving','Platform'].entries())
      label(p,line,14,65+i*67,74,350)
    arrow(p,side<0?52:332,338,34,side)
  })
}

export function zebra(b:Batch){
  return plate(b,'nyc-zebra',768,96,(p,w,h)=>{
    p.fillStyle='#121313';p.fillRect(0,0,w,h)
    p.fillStyle='#eeeade'
    for(let i=-96;i<w;i+=96){
      p.beginPath();p.moveTo(i,h);p.lineTo(i+48,h);p.lineTo(i+144,0);p.lineTo(i+96,0);p.fill()
    }
  })
}

export function clearance(b:Batch){
  return plate(b,'nyc-no-clearance',192,1276,(p,w,h)=>{
    p.fillStyle='#dfdbc9';p.fillRect(0,0,w,h)
    for(const [i,text] of ['NO','CLEARANCE','BETWEEN','COLUMNS'].entries())
      label(p,text,w/2,38+i*45,42,w-16,'#a22019','center',800)
    for(let y=201;y<h;y+=283){
      p.fillStyle='#bf3425'
      p.beginPath();p.moveTo(0,y);p.lineTo(w,y+114);p.lineTo(w,y+254);p.lineTo(0,y+140);p.fill()
    }
    const rng=random(635)
    for(let i=0;i<1670;i++){
      p.fillStyle=i%3?'#38383532':'#e0dbcc33'
      p.fillRect(w*rng(),h*rng(),1+rng()*6,1+rng()*4)
    }
    for(const x of [9,w-9])for(const y of [10,h-10]){
      dot(p,x,y,6,'#373530');dot(p,x,y,4,'#837f72')
    }
  })
}

export function noExit(b:Batch,middle=false){
  return plate(b,middle?'nyc-middle-exit':'nyc-other-end',1344,218,panel((p)=>{
    dot(p,6,center,5,red)
    p.fillStyle=white;p.fillRect(1.8,center-.68,8.4,1.36)
    p.fillStyle=red;p.fillRect(12,field,13,12)
    lines(p,['No','Exit'],12.6,11.8,4.25)
    lines(p,['Exit at',middle?'middle':'other end','of platform'],25.8,42,3)
    p.translate(27,2.4);p.scale(.55,.55)
    p.fillStyle=white
    p.fill(new Path2D('M72 12.625V6.58A3.955 3.955 0 0 1 79.91 6.58V10L81.4 8.51L82.3 9.41L79.16 12.55L76.02 9.41L76.92 8.51L78.41 10V6.58A2.455 2.455 0 0 0 73.5 6.58V12.625Z'))
  }))
}

export function boardingArea(b:Batch){
  return plate(b,'nyc-boarding-area',864,168,(p,w,h)=>{
    p.fillStyle='#144e9d';p.fillRect(0,0,w,h)
    accessibility(p,84,h/2,72)
    label(p,'Boarding Area',175,h/2+3,110,w-189)
  })
}

export function unionSigns(b:Batch,id:string,uptown:boolean,queue?:(()=>string)[],explicitLevel?:PlatformLevel,
                           boards?:BoardPair,platform?:PlatformKind,firstRight?:boolean){
  const {column,alternate,street,transfer}=signData[id]
  const level=platformLevel(b,id,explicitLevel)
  const plan=bespoke(id)?undefined:platformPlan(id,uptown,b.course.line.code.slice(3),b.course.dir,boards,platform,firstRight)
  const [first,second]=plan?[edgeBoard(plan.edges[0]),plan.edges[1]&&edgeBoard(plan.edges[1])]:serviceInfo(id,uptown,level)
  const key='union-'+id+'-'+(level?level+'-':'')
  const links=level==='upper'?'45NRW':level==='lower'?'6NRW':plan?exitLinks(plan):transfer
  const dir=key+(plan?plan.key+'-':uptown?'uptown-':'downtown-')
  const edgePlate=(key:string,board:ServiceBoard)=>{
    if(!atPlaza(id))return servicePlate(b,dir+key,board,queue)
    const {feet,paint}=plazaEdge(board.routes.startsWith('7'),uptown)
    return plate(b,dir+key,feet*192,218,paint,queue)
  }
  const local=edgePlate('local',first!)
  const accessible=!!plan&&stepFree(id,uptown),down=!!plan&&atlasGround(id)< -1
  const guide=plan?exitGuide(id,0):undefined
  const exit=plate(b,(plan?dir:key)+'exit',1344,218,exitBoard(street,links,0,accessible,false,guide),queue)
  // A street stair does not itself offer a step-free route. The general
  // direction board can advertise one when there is an accessible entry.
  const onSite=plan?stairLinks(plan):links
  const stairExit=accessible||down||onSite!==links?
    plate(b,dir+'stair',1344,218,exitBoard(street,onSite,0,false,down,guide),queue):exit
  // The person arriving from a staircase is looking in the opposite
  // direction to the passenger approaching it from the platform.
  const right=plan?.firstRight??(sharedIsland(id)?b.course.dir>0:firstRight??(b.course.dir<0)===uptown)
  const stairReturn=(forward:boolean)=>{
    if(second||plan?.kind==='single')return chooseTrack(b,id,uptown,forward===right,plan,7)
    return plate(b,dir+'return',1344,218,panel((p,w)=>{
      const {via,routes}=first!
      const tail=Math.min(12*bulletsOf(routes).length,w*.5)
      lines(p,wrap(p,via,w-tail-2,3),.5,w-tail-2)
      routeGroup(p,routes,w-tail,tail)
    }))
  }
  return {
    local,plan,exit,stairExit,stairReturn,
    express:second?edgePlate('express',second):local,
    ...makeClocks(b,id,uptown,queue,level,plan),
    name:plate(b,key+'name',id==='R15'?1200:1536,320,nameFace(id),queue),
    pole:plate(b,key+'pole',384,column.includes('|')?384:204,atPlaza(id)?plazaPole:pole(column),queue),
    alternatePole:alternate?plate(b,key+'alternate',384,384,pole(alternate),queue):undefined
  }
}

// Offsets are positive toward railroad north. A particular staircase can
// rise to an overpass even at a station with an elevated track bed.
export function stairPanel(b:Batch,panels:ReturnType<typeof unionSigns>,offset:number,down:boolean,transfer?:string){
  const plan=panels.plan
  if(!plan)return panels.stairExit
  const north=plan.edges[0].north
  const street=streetAt(plan.id,offset,b.course.line.code.slice(3),north).replace(' & ',' &|')
  const links=transfer??stairLinks(plan),guide=exitGuide(plan.id,offset,north)
  if(!transfer&&street===signData[plan.id].street&&(atlasGround(plan.id)< -1)===down&&
     guide?.[0]===exitGuide(plan.id,0)?.[0])return panels.stairExit
  const key='nyc-way-stair-'+[plan.id,street,links,down,...guide??[]].join('-')
  return plate(b,key,1344,218,exitBoard(street,links,0,false,down,guide))
}

// Recessed track wall bands in the 63 Street and Second Avenue caverns
// have no top rule. At Lex a second short ID sits near car window height.
export function sasName(b:Batch,id:string,_s:number,short=false){
  const number=id==='Q03'?'72':id==='Q04'?'86':'96'
  const title=id==='B08'?short?'Lex – 63':'Lexington Av–63 St':number+(short?' St':' Street')
  return plate(b,'nyc-track-band-'+id+(short?'-short':''),short?1008:1560,240,(p,w,h)=>{
    p.fillStyle=ink;p.fillRect(0,0,w,h)
    label(p,title,w/2,124,196,w-64,white,'center',600)
  })
}

// Raised metal capitals on the stone return above the escalator wells.
export function excelsior(b:Batch,unum=false){
  return plate(b,unum?'nyc-sas-unum':'nyc-sas-excelsior',1440,240,(p,w,h)=>{
    p.fillStyle='#dad4c6';p.fillRect(0,0,w,h)
    const rng=random(434)
    for(let i=0;i<2800;i++){
      p.fillStyle=i%2?'#6e694c26':'#fff6de40'
      p.fillRect(w*rng(),h*rng(),rng()*2+.5,rng()*2+.4)
    }
    p.font=(unum?'127':'156')+'px "Times New Roman",serif'
    p.textAlign='center';p.textBaseline='middle';p.letterSpacing='16px'
    const letters=unum?'E PLURIBUS UNUM':'EXCELSIOR'
    for(const [i,c] of ['#6c60485c','#594f43','#b8af98','#736858'].entries()){
      p.fillStyle=c
      p.fillText(letters,w/2+8,122+[8,5,0,2][i],w*.87)
    }
    p.letterSpacing='0px'
  })
}
