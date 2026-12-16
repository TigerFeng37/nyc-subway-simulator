import {gradeBase,railElevation} from '../nyc-trackwork.ts'
import * as T from 'three'
import {Batch,HALF,PI,tint} from './geometry.ts'
import {type Course,type Platform} from '../course.ts'
import {gapAt,gateOfTunnel,proportions} from './tunnels.ts'
import {type Network,clamp} from '../lines.ts'
import type {Surfaces} from './materials.ts'
import {section} from '../union.ts'
import {cityHallChamber} from './nyc-terminal-loop.ts'
import {NYCPlatform} from './nyc-platform.ts'
import type {PlatformTrains} from './nyc-adjacent.ts'
import {signs} from './signs.ts'
import {unionSigns} from './union-signs.ts'
import {warningPanels} from './tactile.ts'
import {doorCentres} from '../train/fleet.ts'

// Tile bands change by station, independently of the route bullet. The
// steelwork, border and field tile are separate finishes.
const schemes=[
  {post:0x275c89,band:0x25759c,border:0x112e47},
  {post:0x2f6151,band:0x348575,border:0x143c37},
  {post:0x773735,band:0xb94232,border:0x4b1e25},
  {post:0x384c60,band:0xe29a32,border:0x542e20},
  {post:0x243848,band:0x4664a4,border:0x182949},
  {post:0x53634b,band:0x97ab55,border:0x224234}
]
const pitch=4.88, iron=0x343b39, green=0x225342
type Deck={left:number;right:number;island:boolean;inward:number}

export class Station {
  batch:Batch
  steps:Batch
  readonly cityHall?:{approach:Batch;chamber:Batch;stair:Batch;returning:Batch}
  st:Platform
  labels:ReturnType<typeof signs>
  readonly street?:Batch
  readonly nyc?:NYCPlatform
  private readonly c:Course
  private readonly a:number
  private readonly z:number
  private readonly gap:number
  private readonly floor:number
  private readonly y:number
  private readonly wall:number
  private readonly farWall:number
  private readonly decks:Deck[]
  private readonly count:number
  private readonly scheme:typeof schemes[number]
  private readonly historic:boolean
  private readonly group=new T.Group()
  private jobs:(()=>void)[]=[]

  constructor(c:Course,kit:Surfaces,st:Platform,net:Network,scene:T.Scene,renderer?:T.WebGLRenderer,
    compile?:(group:T.Group)=>void){
    this.st=st;this.c=c
    this.a=st.d-st.half;this.z=st.d+st.half
    this.count=Math.floor((st.half-.9)/pitch)
    const site=st.nyc?section(st).site:undefined
    this.scheme=site??schemes[(st.i+c.line.code.charCodeAt(0))%schemes.length]
    this.historic=!!site || c.line.train.width<2.7 || c.line.train.series==='R143'
    this.gap=gapAt(c,st.d)
    this.floor=site?.floor??c.line.train.floor-.026
    this.y=site?this.floor+3.61:st.outside?this.floor+3.44:proportions(c).roof+.14
    const stacked=st.layout==='stacked'
    this.wall=st.side>0?-2.48:-st.edge-clamp(st.width||5.3,4.1,7.7)
    this.farWall=stacked?(st.side>0?this.gap-st.edge:2.45):this.gap-this.wall
    if(st.side>0){
      this.decks=[{left:st.edge,right:this.gap-st.edge,island:!stacked,inward:1}]
    }else{
      this.decks=[{left:this.wall,right:-st.edge,island:false,inward:-1}]
      if(!stacked)this.decks.push({left:this.gap+st.edge,right:this.farWall,island:false,inward:1})
    }
    const deckLevel=st.nyc?.passing&&(gradeBase(st)||st.nyc.id==='F21')?(d:number)=>railElevation(c,d,0):undefined
    this.batch=new Batch(c,kit,'Station / '+st.stop.name,deckLevel)
    this.steps=new Batch(c,kit,'Gap fillers')
    if(st.nyc?.id==='G05'||st.nyc?.id==='G06'||st.nyc?.id==='G07')this.street=new Batch(c,kit,'Street / '+st.stop.name)
    // Neither end of the balloon loop can see through the two bends
    // into the old station. Give each section its own visibility bound.
    if(c.cityHall?.station===st)this.cityHall={
      approach:new Batch(c,kit,'City Hall / approach'),
      chamber:new Batch(c,kit,'City Hall / platform'),
      stair:new Batch(c,kit,'City Hall / stairs and glass dome'),
      returning:new Batch(c,kit,'City Hall / return')
    }
    this.group.name=st.stop.name
    // Spread canvas painting, texture uploads and geometry across frames
    // on approach. Only the completed station enters the scene.
    const uploaded=new Set<T.Texture>()
    const sheets:(()=>string)[]=[]
    // Queue each bespoke sign once, skipping the equivalent generic art.
    const deck=st.nyc?.decks?.decks[0]
    const panels=site?unionSigns(this.batch,st.nyc!.id,deck?.direction?deck.direction===-1:st.nyc!.uptown,
      sheets,st.nyc!.level,deck?.boards,deck?.platform,deck?.firstRight):undefined
    this.labels=signs(kit,c,st,net,sheets,this.scheme,this.historic,panels&&{
      name:panels.name,tablet:panels.name,column:panels.pole,exit:panels.exit,
      led:panels.clock,platform:panels.local
    })
    for(const paint of sheets)this.jobs.push(()=>{
      const key=paint()
      if(renderer){
        const map=kit.material(key).map!
        renderer.initTexture(map)
        uploaded.add(map)
      }
    })
    if(site){
      const model=this.nyc=new NYCPlatform(this,this.y)
      this.jobs.push(...model.jobs,()=>{if(model.fillers)this.group.add(model.fillers.group)})
    }else this.jobs.push(()=>this.platform(),()=>this.boardingPlates(),()=>this.structure(),
      ()=>this.furniture(),()=>this.ends())
    // The railroad overpass and bus shelters are invisible from a train.
    // Keep an independent draw group while sharing the station lifetime.
    if(this.street)this.jobs.push(()=>this.batch.group.add(this.street!.finish(true).group))
    const bores=this.cityHall?[this.cityHall.approach,this.cityHall.returning]:[]
    for(const b of [this.batch,this.steps,...bores])
      this.jobs.push(()=>this.group.add(b.finish(st.outside).group))
    // Start linking the new shaders while the texture queue is still
    // running. The first visible frame only needs the finished programs.
    if(compile)this.jobs.push(()=>compile(this.group))
    this.jobs.push(()=>{
      // Outdoor mezzanines can also contain tile, and signs authored by
      // a station-specific builder are absent from the common sheets.
      // Warm them in the approach queue before the first visible frame.
      if(renderer)this.group.traverse(o=>{
        if(!(o instanceof T.Mesh))return
        const m=o.material
        if(!(m instanceof T.MeshBasicMaterial||m instanceof T.MeshStandardMaterial))return
        const maps=m instanceof T.MeshBasicMaterial?[m.map]:[m.map,m.normalMap,m.roughnessMap,m.emissiveMap]
        for(const map of maps)if(map&&!uploaded.has(map)){
          uploaded.add(map)
          this.jobs.push(()=>renderer.initTexture(map))
        }
      })
      this.jobs.push(()=>scene.add(this.group))
    })
    if(!renderer){this.prepare(true);this.openCityHall()}
  }
  // Ordinary service can see the mouths at Brooklyn Bridge. Keep the
  // tile sheets and relief meshes beyond the bends out of those trips.
  openCityHall(){
    const loop=this.c.cityHall
    if(!this.cityHall||!loop||this.cityHall.chamber.group.parent)return
    const {chamber,stair}=this.cityHall
    cityHallChamber(loop,chamber,stair)
    this.group.add(chamber.finish().group,stair.finish().group)
  }
  get pending(){return this.jobs.length>0}
  prepare(immediate=false){
    do{this.jobs.shift()?.()}while(immediate&&this.jobs.length)
  }

  private platform(){
    const {batch:b,a,z,wall,farWall,floor:f,st}=this
    const light=(d:number)=>.91+.27*Math.cos(PI*(d-st.d)/pitch)**2
    if(!st.outside)b.sweep('bed',a,z,[[wall,-.41],[farWall,-.41]],0x4f4e4c,2.8)
    for(const {left:l,right:r,island,inward} of this.decks){
      const base=st.outside?.36:-.39
      b.sweep('cement',a,z,[[l+.16,base,.36],[l+.16,f-.16,.56],[r-.16,f-.16,.56],[r-.16,base,.36]],0x94918a,2)
      b.sweep('bed',a,z,[[l,f-.16,.52],[l,f],[l+.65,f,1.15],[(l+r)/2,f],[r-.65,f,1.15],[r,f],[r,f-.16,.52]],
        0xe8e6db,2.12,1.6,undefined,light)
      // A continuous yellow warning surface at the actual boarding edge.
      // Keep it off the rear wall on both side and single-track platforms.
      for(const s of island?[1,-1]:[inward]){
        const x=s>0?l:r
        warningPanels(b,a,z,x,s,f+.009,a,1.6)
        b.sweep('paint',a,z,[[x,f+.009],[x+s*.028,f+.009],[x+s*.028,f]],0xecaf32)
        b.sweep('steel',a,z,[[x-s*.003,f-.125],[x-s*.003,f-.046]],0x605d55)
        b.sweep('rubber',a,z,[[x+s*.645,f+.006],[x+s*.661,f+.006]],0x3e403d)
        for(let i=-this.count;i<=this.count;i++)
          b.box('base',st.d+i*pitch,x,f-.083,.015,.105,.031,iron)
      }
      for(let i=-this.count;i<=this.count;i++)
        b.box('rubber',st.d+i*pitch,(l+r)/2,f+.001,r-l-.04,.003,.012,0x5b5951)
      if(st.outside&&!island)this.windscreen(inward>0?r:l,-inward)
    }
    if(!st.outside){
      this.tileWall(wall,1)
      this.tileWall(farWall,-1)
    }
  }

  tileWall(x:number,s:number){
    const {batch:b,a,z,st,y,floor:f,scheme:{band,border},historic}=this
    const bright=(d:number)=>.92+.32*Math.sin((d-st.d)*PI/pitch)**2
    const tile=b.kit.tile.tile*1.5
    b.sweep('tile',a,z,[[x,-.37,.21],[x,f-.02,.44],[x,f+.26,.94],[x,f+1.7,1.24],[x,y,.58]],
      historic?0xfff8e4:0xf3f9ff,tile,1.4,undefined,bright)
    const course=(h:number,width:number,color:number,depth:number)=>{
      b.sweep('tile',a,z,[[x+s*depth,f+h-width/2],[x+s*depth,f+h+width/2]],color,tile,1.4,undefined,bright)
    }
    course(.125,.25,0x2c3030,.014)
    course(.283,.047,border,.018)
    course(2.28,historic?.24:.39,border,.018)
    course(2.28,historic?.16:.27,band,.024)
    if(historic){
      course(.8,.065,band,.016)
      course(2.28,.035,0xf5cc80,.029)
    }
    // Exposed wall conduits below the beam ends on the track side.
    if(!this.decks.some(deck=>deck.left===x||deck.right===x)){
      for(const h of [y-.44,y-.565]){
        b.sweep('base',a,z,[[x+s*.038,h-.04],[x+s*.08,h-.04],[x+s*.099,h],
          [x+s*.08,h+.04],[x+s*.038,h+.04]],0x4a4a42)
      }
      for(let i=-this.count;i<=this.count;i++)
        b.box('steel',st.d+i*pitch,x+s*.072,y-.5,.125,.316,.047,iron)
    }
    let adIndex=(st.i+(s<0?2:0))%4
    for(let i=-this.count;i<this.count;i++){
      const d=st.d+(i+.5)*pitch
      const slot=(i%6+6)%6
      if(historic){
        // Recessed ceramic pilasters and small diamond cartouches at the
        // joints in the continuous faience frieze.
        const post=d-pitch/2
        b.box('base',post,x+s*.036,f+1.26,.07,2.52,.25,0xc9bfaa)
        b.box('base',post,x+s*.057,f+2.54,.11,.13,.41,0xe2d6b9)
        b.box('paint',post,x+s*.087,f+2.28,.038,.25,.25,border,0,PI/4)
        b.box('paint',post,x+s*.109,f+2.28,.017,.15,.15,0xe3ac52,0,PI/4)
      }
      if(slot%2===0){
        const mosaic=slot!==2, w=mosaic?3.18:3.48,h=w/4.8
        b.box('base',d,x+s*.043,f+1.47,.072,h+.083,w+.081,mosaic?border:0x1b1e20)
        b.face(mosaic?this.labels.plaque:this.labels.name,d,x+s*.083,f+1.47,w,h,s*HALF)
      }else if(slot!==3){
        const h=f+1.27
        for(const offset of [-.79,.79]){
          b.box('steel',d+offset,x+s*.054,h,.092,1.5,1.5,0x373d41)
          b.face('ad'+adIndex,d+offset,x+s*.105,h,1.4,1.4,s*HALF,tint(0xffffff,.74))
          adIndex=(adIndex+1)%4
        }
      }
    }
  }

  private windscreen(x:number,s:number){
    const {batch:b,st,a,z,floor:f}=this
    b.sweep('base',a,z,[[x,f-.22],[x,f+1.32]],0xc1beab)
    for(const h of [.13,1.29,2.4])
      b.sweep('paint',a,z,[[x+s*.029,f+h-.045],[x+s*.029,f+h+.045]],green)
    for(let i=-this.count;i<=this.count;i++){
      const d=st.d+i*pitch
      b.box('paint',d,x,f+1.22,.11,2.56,.13,green)
      if(i===this.count)break
      const mid=d+pitch/2
      if(i%2===0){
        b.box('paint',mid,x,f+1.84,.052,1.01,pitch-.1,green)
        b.face(this.labels.name,mid,x+s*.035,f+1.84,3.57,.744,s*HALF)
      }else{
        for(let k=-10;k<=10;k++)b.box('paint',mid+k*.223,x,f+1.84,.04,1.08,.024,green)
      }
    }
  }

  private boardingPlates(){
    // Only the curved platforms that need a gap filler have moving parts.
    const {c,st,steps,floor:f}=this
    const train=c.line.train,s=st.side,centres=c.carCentres(st.d)
    for(let i=0;i<train.count;i++){
      const centre=centres[i]
      for(const dz of doorCentres(train,i,s,c.dir)){
        const sill=c.bodyEdge(centre,dz,s)
        if(st.edge-sill<=.112)continue
        const x=s*(sill+.745),d=centre-dz
        // Recess the top of the plate and its painted nose so that neither
        // flickers through the deck while tucked behind the edge.
        steps.box('steel',d,x,f-.026,train.doorWidth+.14,.035,.46,0xb7b6af,s*HALF)
        steps.box('paint',d,x-s*.204,f-.006,train.doorWidth+.136,.006,.044,0xf8bb43,s*HALF)
      }
    }
  }

  private structure(){
    const {batch:b,st,y,a,z,floor:f,wall,farWall,gap}=this
    const open=st.outside
    const paint=open?green:this.scheme.post
    const shade=open?green:0x444745
    if(!open){
      // Cut-and-cover ceiling with a shaft for the platform staircase.
      const stair=this.stairCenter()
      const first=st.d-1.7*pitch,last=st.d+.7
      for(const [start,end,left,right] of [
        [a,first,wall,farWall],[first,last,wall,stair-1.04],
        [first,last,stair+1.04,farWall],[last,z,wall,farWall]
      ])b.sweep('cement',start,end,[[left,y],[right,y]],0x958f85,2.4)
      b.sweep('base',first,last,[[stair-1.04,y],[stair-1.04,y+2.4],[stair+1.04,y+2.4],[stair+1.04,y]],0x5e6058)
      // Break the transverse steel at the stairwell opening.
      for(let i=-this.count;i<=this.count;i++){
        const d=st.d+i*pitch
        const spans=d>first&&d<last?[[wall,stair-1.04],[stair+1.04,farWall]]:[[wall,farWall]]
        for(const [l,r] of spans){
          b.box('column',d,(l+r)/2,y-.128,r-l,.26,.064,shade)
          b.box('column',d,(l+r)/2,y-.249,r-l,.036,.265,shade)
        }
      }
      // Cable runs and hangers over each track, away from rider sightlines.
      for(const track of st.layout==='stacked'?[0]:[0,gap]){
        const x=track+(track===0?-st.side:st.side)*.89
        for(let j=-1;j<=1;j++){
          const u=x+j*.147
          b.sweep('base',a,z,[[u-.055,y-.271],[u-.055,y-.353],[u,y-.39],[u+.055,y-.353],[u+.055,y-.271]],
            j===0?0x58493f:0x303331)
        }
        for(let i=-this.count;i<=this.count;i++)
          b.box('steel',st.d+i*pitch,x,y-.399,.55,.033,.08,iron)
      }
      // The two track envelopes meet at a narrow row of unlabelled iron
      // bents. A stacked line or an island platform has no centre bents.
      if(this.decks.length===2 && st.edge+.165<gap/2){
        for(let i=-this.count;i<=this.count;i++){
          const d=st.d+i*pitch
          b.box('column',d,gap/2,(y-.55)/2,.222,y+.04,.055,iron)
          for(const s of [-1,1])b.box('column',d,gap/2+s*.108,(y-.55)/2,.03,y+.04,.26,iron)
        }
      }
    }
    for(const deck of this.decks){
      const {left:l,right:r,island,inward}=deck
      if(open){
        // Keep the tracks uncovered. Two sloping planes, a ridge cap and a
        // folded fascia form a shallow peaked steel canopy over each deck.
        const mid=(l+r)/2
        b.sweep('base',a,z,[[l,y-.16],[l,y+.055],[mid,y+.50],[r,y+.055],[r,y-.16]],0x919a8b)
        for(const x of [l,r])b.sweep('paint',a,z,[[x,y-.16],[x,y-.29]],green)
        for(let i=-this.count;i<=this.count;i++){
          const d=st.d+i*pitch
          b.box('column',d,mid,y-.117,r-l,.228,.09,green)
          b.box('paint',d,mid,y-.237,r-l,.042,.254,green)
          for(const x of [l,r])
            b.rod('column',b.coord(d,x,y),b.coord(d,mid,y+.455),.057,green,.09)
        }
      }
      for(const s of island?[1,-1]:[inward]){
        const edge=s>0?l:r,x=edge+s*1.99
        const inShaft=!open&&Math.abs(x-this.stairCenter())<1.24
        const spans=inShaft?[[a,st.d-1.7*pitch],[st.d+.7,z]]:[[a,z]]
        for(const [start,end] of spans){
          b.sweep('column',start,end,[[x-.04,y],[x-.04,y-.3],[x-.21,y-.3],[x-.21,y-.34],[x+.21,y-.34],
            [x+.21,y-.3],[x+.04,y-.3],[x+.04,y]],paint)
        }
        const light=edge+s*.78
        b.sweep('base',a,z,[[light-.126,y-.36],[light-.126,y-.262],[light+.126,y-.262],[light+.126,y-.36]],iron)
        for(let i=-this.count;i<=this.count;i++){
          const d=st.d+i*pitch
          if(!inShaft||i<-1||i>0)this.column(d,x,-s,paint)
          if(i===this.count)break
          for(const dz of [.25,.75]){
            const u=d+dz*pitch
            b.box('lamp',u,light,y-.366,.164,.045,pitch*.5-.075,0xe4eff1)
            b.box('base',u+pitch*.25,light,y-.34,.25,.093,.069,iron)
          }
          if(open){
            for(const sign of [-1,1])
              b.rod('column',b.coord(d,x,f+2.22),b.coord(d,x+sign*1.1,y-.254),.052,green,.084)
          }
        }
      }
    }
  }

  column(d:number,x:number,facing:number,color:number){
    const {batch:b,floor:f,y}=this
    const height=y-.34-f, mid=f+height/2
    // I-section with built-up flanges, shoe plates and a riveted capital.
    b.box('column',d,x,mid,.302,height,.048,color)
    for(const edge of [-1,1]){
      b.box('column',d,x+edge*.154,mid,.036,height,.325,color)
      for(const sign of [-1,1]){
        for(const h of [f+.29,y-.57])
          b.rivet(d+edge*.10,x+sign*.172,h,color,sign<0?PI:0,.016)
      }
    }
    b.box('column',d,x,f+.092,.424,.184,.478,iron)
    b.box('column',d,x,f+.206,.388,.052,.395,color)
    b.box('column',d,x,y-.409,.41,.146,.558,color)
    b.face('shadow',d,x,f+.017,1.39,1.35,0,0xffffff,-HALF)
    // The NYC station builder mounts the longitudinal pair itself.
    if(this.st.nyc)return
    const pole=this.labels.pole
    if(!pole)return
    const board=x+facing*.187
    b.box('rubber',d,board,f+1.528,.026,.397,.465,0x17191a)
    b.face(pole,d,board+facing*.016,f+1.528,.443,.375,facing*HALF)
    b.box('paint',d,board,f+1.251,.026,.131,.464,iron)
    b.face(this.labels.operator,d,board+facing*.016,f+1.251,.44,.12,facing*HALF)
  }

  private stairCenter(){
    const {left,right,island,inward}=this.decks[0]
    return island?(left+right)/2:inward>0?right-1.3:left+1.3
  }

  private furniture(){
    const {st,batch:b,floor:f,y}=this
    for(const deck of this.decks){
      const {left:l,right:r,island,inward:s}=deck
      const center=island?(l+r)/2:s<0?l+.7:r-.7
      for(let i=-this.count;i<this.count;i++){
        const d=st.d+(i+.5)*pitch
        if(i>=-2&&i<=0&&deck===this.decks[0])continue
        const slot=(i%6+6)%6
        if(slot===1||slot===4){
          this.bench(d,center,s)
          if(island)this.bench(d,center+s*.67,-s)
        }else if(slot===2&&!island){
          this.helpPoint(d+2.01,s>0?r:l,s)
        }else if(slot===0){
          this.bin(d,center)
        }
      }
    }
    this.stairs(this.stairCenter())
    // An overhead sign and a countdown clock use separate bays between
    // the girders. Avoid directional boards over the opposite service.
    const x=st.side*(st.edge+1.63),h=f+2.53
    for(let i=-this.count;i<this.count;i+=2){
      const d=st.d+(i+.5)*pitch
      if(i>=-2&&i<=0)continue
      const slot=(i+this.count)%6
      const key=slot===0?this.labels.platform:slot===2?this.labels.exit:this.labels.led
      const width=slot===0?2.53:2.12,height=slot===0?.506:.53
      b.box('rubber',d,x,h,width+.074,height+.064,.14,0x141719)
      for(const o of [-1,1]){
        b.face(key,d+o*.074,x,h,width,height,o<0?0:PI)
        b.box('steel',d,x+o*.7,(y+h)/2,.038,y-h,.038,iron)
      }
    }
  }

  stairs(x:number){
    const {batch:b,st,floor:f,y}=this
    const d=st.d-1.7*pitch
    if(st.outside){
      // The exit goes down from a raised platform. Wrap the entrance with
      // a green steel windbreak and a recessed opening under its own hood.
      for(const s of [-1,1]){
        const edge=x+s*.99
        b.box('base',d+2.37,edge,f+1.23,.092,2.46,4.74,0xb5b3a3)
        for(const dz of [0,2.37,4.74])b.box('paint',d+dz,edge,f+1.24,.134,2.48,.14,green)
        b.box('steel',d+.65,edge-s*.12,f+.93,.07,.07,1.51,0xc1c0b5)
      }
      b.box('paint',d+2.37,x,f+2.48,2.18,.16,5.1,green)
      b.box('paint',d+4.74,x,f+1.2,1.98,2.4,.1,green)
      b.box('rubber',d+1.41,x,f+1.2,1.87,2.4,.1,0x1f2423)
      b.box('rubber',d+.7,x,f+.012,1.87,.018,1.4,0x343735)
    }else{
      const rise=y+.25-f,n=Math.ceil(rise/.16),run=.29*n
      for(let j=0;j<n;j++){
        const h=rise*(j+1)/n
        b.box('base',d+j*.29,x,f+h/2,1.84,h,.291,0x888680)
        b.box('steel',d+j*.29-.118,x,f+h,1.84,.014,.052,0xb1b2ac)
      }
      for(const s of [-1,1]){
        const edge=x+s*.972
        b.box('base',d+run/2-.14,edge,f+rise/2,.106,rise,run,0x98978e)
        b.box('column',d-.15,edge,f+rise/2,.144,rise,.136,iron)
        b.rod('steel',b.coord(d,edge-s*.096,f+.86),b.coord(d+run,edge-s*.096,y+1.11),.035,0xc9c8bc)
      }
      const rear=d+run-.14
      b.box('base',rear,x,f+rise/2,2.04,rise,.095,0x98978e)
      b.box('base',st.d+.66,x,y+1.21,2.08,2.48,.12,0x5b5751)
      b.box('rubber',rear+.063,x,f+1.52,1.94,.45,.045,iron)
      b.face(this.labels.name,rear+.09,x,f+1.52,1.89,.394,PI)
      b.box('lamp',d+1.2,x,y+.39,1.28,.047,.12,0xffe3b3)
    }
    if(this.decks[0].island){
      for(const s of [-1,1])this.helpPoint(d+1.64,x-s*(st.outside?1.036:1.025),s)
    }
    b.box('rubber',d-.19,x,f+2.39,2.14,.57,.1,0x131518)
    b.face(this.labels.exit,d-.245,x,f+2.39,2.04,.51,0)
  }

  bench(d:number,x:number,s:number){
    const {batch:b,floor:f}=this
    // Continuous varnished slats, iron end brackets and dividing armrests.
    const wood=[0x8a512f,0x9e5d33,0x814427,0xab6b37]
    for(let k=0;k<4;k++){
      b.box('base',d,x+s*(k-1.5)*.12,f+.433,.109,.063,2.49,wood[k])
      b.box('base',d,x+s*(.243+k*.016),f+.542+k*.115,.05,.101,2.49,wood[3-k],0,0,-s*.139)
    }
    for(const u of [-1.226,-.407,.407,1.226]){
      const z=d+u
      b.box('column',z,x,f+.38,.52,.074,.053,iron)
      b.box('column',z,x+s*.292,f+.645,.058,.577,.053,iron,0,0,-s*.139)
      b.box('column',z,x+s*.054,f+.649,.401,.048,.045,iron)
      b.box('column',z,x-s*.14,f+.554,.041,.174,.04,iron)
      if(Math.abs(u)>1){
        b.box('column',z,x,f+.214,.09,.36,.071,iron)
        b.box('column',z,x,f+.048,.442,.08,.1,iron)
      }
    }
    b.face('shadow',d,x,f+.02,1.31,3.24,0,0xffffff,-HALF)
  }

  bin(d:number,x:number){
    const {batch:b,floor:f}=this
    b.pole('base',d,x,f+.387,.277,.754,0x38443e)
    for(const h of [.061,.75])b.pole('column',d,x,f+h,.302,.074,0x18201c)
    b.pole('rubber',d,x,f+.79,.23,.012,0x141616)
    b.face('shadow',d,x,f+.017,1.08,1.08,0,0xffffff,-HALF)
  }

  private helpPoint(d:number,wall:number,s:number){
    const {batch:b,floor:f}=this,x=wall-s*.135
    b.box('steel',d,wall-s*.057,f+1.235,.126,1.273,.183,iron)
    b.pole('paint',d,x,f+1.209,.135,1.306,0xe3e3df)
    b.pole('steel',d,x,f+.552,.139,.049,iron)
    b.pole('strip',d,x,f+1.918,.133,.118,0x1488ff)
    b.pole('steel',d,x,f+1.996,.139,.049,iron)
    const front=x-s*.124
    b.box('base',d,front,f+1.207,.039,.708,.167,0x555959)
    for(const dy of [0,.03,.06,.09,.12])
      b.box('rubber',d,front-s*.021,f+1.36+dy,.009,.012,.131,0x171d1c)
    for(const h of [.99,1.22]){
      b.rod('steel',b.coord(d,front,f+h),b.coord(d,front-s*.039,f+h),.063,0xc4c4bc)
      b.rod('light',b.coord(d,front-s*.039,f+h),b.coord(d,front-s*.048,f+h),.047,h===.99?0x3ea05a:0xe43d32)
    }
  }

  private ends(){
    const {batch:b,a,z,st,c,y,floor:f}=this
    for(const d of [a,z]){
      gateOfTunnel(b,d)
      const dir=d===z?-1:1
      for(const {left:l,right:r} of this.decks){
        const center=(l+r)/2
        if(st.outside){
          for(const h of [.12,.67,1.21])b.box('paint',d,center,f+h,r-l,.065,.08,green)
          const n=Math.ceil((r-l)/.19)
          for(let i=0;i<=n;i++)b.box('paint',d,l+i*(r-l)/n,f+.61,.036,1.22,.048,green)
        }else{
          b.box('cement',d,center,(y+f)/2,r-l,y-f+.25,.28,0x96988e)
          b.box('column',d+dir*.142,center,f+1.06,1.22,2.15,.047,iron)
          b.box('paint',d+dir*.193,center,f+1.04,1.093,2.06,.069,0x59615a)
          b.box('rubber',d+dir*.24,center,f+1.51,.48,.51,.024,0x282e2b)
          b.box('steel',d+dir*.24,center+.41,f+1.06,.04,.17,.06,0xd5ccc1)
          b.box('lamp',d+dir*.21,center,f+2.4,.76,.084,.085,0xffedd3)
        }
      }
    }
    const at=st.d+c.halfTrain+2.7,x=st.side*(st.edge+.29)
    b.box('steel',at,x,f+.772,.044,1.75,.045,0x625f56)
    b.box('base',at,x,f+1.49,.44,.443,.08,0x262729)
    b.face(this.labels.stop,at-.044,x,f+1.49,.407,.407,0)
    for(const o of [-1,1])
      b.box('light',at-2.7+o*.15,0,.01,.96,.008,.087,0xffbd36)
  }

  update(open:number,opposite=0,elapsed=0,present=open>0,parallel=0,returning=0,trains?:PlatformTrains){
    if(this.nyc){this.nyc.update(open,opposite,elapsed,present,parallel,returning,trains);return}
    this.steps.slide(Math.min(open*4,1)*.49)
  }
  dispose(){
    this.jobs.length=0
    this.nyc?.times?.dispose()
    this.nyc?.fillers?.dispose()
    this.group.removeFromParent()
    this.labels.dispose()
    this.street?.dispose()
    this.batch.dispose()
    this.steps.dispose()
    for(const b of Object.values(this.cityHall??{}))b.dispose()
  }
}
