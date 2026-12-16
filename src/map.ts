import {City,project,type Viewport} from './city.ts'
import {clamp,mix,pointAt,smoothstep,terminal,type Journey,type Line,type Network,type Point as TrackPoint} from './lines.ts'
import {complex,type Call} from './trip-planner.ts'
import {stationName} from './i18n.ts'
import {displayCode} from './identity.ts'
import {drawBullet} from './nyc-brand.ts'
import {groupComplex,lineMask} from './map-groups.ts'
import type {Complex} from './map-detail.ts'

type Point={x:number;y:number}
type Box=[x:number,y:number,w:number,h:number]
type Station=Point & {id:string;calls:Call[];main:Call;end:boolean;focus:boolean;hub:Complex;transfer:boolean}
const maxZoom=2.6
const intersects=(a:Box,b:Box,gap=0)=>a[0]<b[0]+b[2]+gap&&a[0]+a[2]+gap>b[0]&&a[1]<b[1]+b[3]+gap&&a[1]+a[3]+gap>b[1]
const font='"Helvetica Neue",Helvetica,Arial,sans-serif'
const places:[string,number,number,number?,number?][]=[
  ['MANHATTAN',-74.003,40.7472,15,-61],
  ['BROOKLYN',-73.960,40.7006,16],['QUEENS',-73.939,40.748,16],
  ['Central Park',-73.973,40.7715,13,-61],
  ['Hudson River',-74.0178,40.744,14,-61],['East River',-73.9679,40.725,14,-63],
  ['Newtown Creek',-73.9508,40.7374,11,14],
  ['WILLIAMSBURG',-73.955,40.7087],['GREENPOINT',-73.952,40.7308],
  ['LONG ISLAND CITY',-73.9473,40.743],['CHELSEA',-74.0029,40.7465],
  ['MIDTOWN',-73.982,40.756],['TRIBECA',-74.0085,40.718],
  ['EAST VILLAGE',-73.982,40.7253],['WEST VILLAGE',-74.008,40.7343],
  ['LOWER EAST SIDE',-73.986,40.715],['SOHO',-74.0032,40.7242],
  ['KIPS BAY',-73.976,40.741],['MURRAY HILL',-73.975,40.747],
  ['HELL’S KITCHEN',-73.9945,40.763],['DUMBO',-73.988,40.703],
  ['BATTERY PARK CITY',-74.0167,40.712],['FINANCIAL DISTRICT',-74.009,40.705],
  ['HOBOKEN',-74.032,40.745,14],['JERSEY CITY',-74.046,40.722,14],
  ['UNION CITY',-74.03,40.772],['ROOSEVELT ISLAND',-73.95,40.76,10,-61],
  ['ASTORIA',-73.92,40.765],['UPPER EAST SIDE',-73.96,40.772],
  ['GRAMERCY',-73.984,40.737],['NOHO',-73.992,40.728],
  ['LITTLE ITALY',-73.997,40.72],['CHINATOWN',-73.997,40.715],
  ['FLATIRON',-73.99,40.742],['NOLITA',-73.995,40.722],
  ['Washington Square Park',-73.998,40.731,11],['Bryant Park',-73.9836,40.7536,11],
  ['Tompkins Square Park',-73.9816,40.7265,11],['Madison Square Park',-73.988,40.742,11],
  ['Union Square Park',-73.99035,40.73612],['Prospect Park',-73.969,40.6624,13],
  ['THE BRONX',-73.881,40.851,16],['STATEN ISLAND',-74.15,40.579,16],
  ['New York Harbor',-74.045,40.664,14,-38],['Jamaica Bay',-73.85,40.608,14],
  ['Harlem River',-73.9301,40.823,12,-65],['Flushing Bay',-73.852,40.767,13],
  ['East River',-73.995,40.701,13,-20],['Hudson River',-73.989,40.79,14,-61],
  ['Flushing Meadows Corona Park',-73.84,40.746,13],['Van Cortlandt Park',-73.894,40.895,13],
  ['Pelham Bay Park',-73.804,40.869,13],['Forest Park',-73.854,40.698,13],
  ['HARLEM',-73.948,40.81],['WASHINGTON HEIGHTS',-73.937,40.844],
  ['UPPER WEST SIDE',-73.976,40.786],['MOTT HAVEN',-73.921,40.81],
  ['FORDHAM',-73.899,40.86],['RIVERDALE',-73.911,40.895],
  ['JACKSON HEIGHTS',-73.884,40.755],['SUNNYSIDE',-73.924,40.744],
  ['FLUSHING',-73.823,40.764],['FOREST HILLS',-73.844,40.719],['JAMAICA',-73.795,40.702],
  ['RIDGEWOOD',-73.904,40.703],['BUSHWICK',-73.924,40.693],
  ['BEDFORD-STUYVESANT',-73.94,40.687],['CROWN HEIGHTS',-73.94,40.67],
  ['PARK SLOPE',-73.981,40.672],['SUNSET PARK',-74.001,40.645],
  ['BAY RIDGE',-74.028,40.626],['FLATBUSH',-73.956,40.64],['CONEY ISLAND',-73.99,40.578]
]
const landmarks=places.map(([name,lon,lat,size=11,angle=0])=>({name,...project(lon,lat),size,angle}))
const circle=(c:CanvasRenderingContext2D,x:number,y:number,r:number,fill:string,stroke?:string,width=2)=>{
  c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=fill;c.fill()
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}

export class RailMap {
  private canvas:HTMLCanvasElement
  private city:City
  private v:Viewport={x:0,y:0,z:.1,w:0,h:0,cx:0,cy:0,ratio:1}
  private selected?:Journey
  private preview?:Journey
  private paths=new Map<Line,Path2D>()
  private groups=new Map<string,Complex>()
  private detail?:typeof import('./map-detail.ts')
  private loadingDetail=false
  private hits:{box:Box;call:Call;label?:boolean}[]=[]
  private pointers=new Map<number,Point>()
  private lastTap?:Point&{t:number}
  private click?:Point&{hit?:Call}
  private hovered?:string
  private raf=0
  private overview=false
  private animation?:{from:Viewport;to:Point&{z:number};time:number}
  private player?:Point
  private loop?:Path2D
  private label:HTMLElement
  private labelWidth=190
  private labelHeight=49
  private scale:HTMLElement
  solo=false
  labels=true
  onStation:(hit:Call)=>void=()=>{}
  onBlank:()=>void=()=>{}
  get cityVisible(){return this.city.visible}
  set cityVisible(yes:boolean){this.city.visible=yes}
  constructor(host:HTMLElement,network:Network,initial?:Journey){
    this.selected=initial
    this.overview=!initial
    if(initial){
      const {x,y}=initial.line.stops[initial.start]
      this.v.x=x;this.v.y=y
      this.v.z=host.clientWidth<600?.095:.139
    }
    this.canvas=host.querySelector('#markers')!
    this.label=host.querySelector('#selected-marker')!
    this.scale=host.querySelector('#scale')!
    this.city=new City(()=>this.invalidate())
    const calls=new Map<string,Call[]>()
    for(const line of Object.values(network)){
      const p=new Path2D()
      for(const [x,y] of line.path)p.lineTo(x,y)
      this.paths.set(line,p)
      line.stops.forEach((st,index)=>{
        const id=complex(st)
        if(!calls.has(id))calls.set(id,[])
        calls.get(id)!.push({line,index})
      })
    }
    for(const [id,group] of calls)this.groups.set(id,{...groupComplex(group),entries:[]})
    new ResizeObserver(()=>this.resize()).observe(host)
    new ResizeObserver(([entry])=>{
      const size=entry.borderBoxSize[0]
      if(!size?.inlineSize)return
      this.labelWidth=size.inlineSize
      this.labelHeight=size.blockSize
      this.invalidate()
    }).observe(this.label.firstElementChild!)
    this.resize()
    this.input()
    document.fonts.ready.then(()=>this.invalidate())
  }
  private resize(){
    const {canvas,v}=this,w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    v.ratio=Math.min(2,window.devicePixelRatio||1)
    canvas.width=Math.round(v.ratio*w);canvas.height=Math.round(v.ratio*h)
    v.w=w;v.h=h;v.cx=w/2;v.cy=h/2
    if(this.overview)this.fit(false)
    else this.invalidate()
  }
  private async loadDetail(){
    this.loadingDetail=true
    try{
      const detail=await import('./map-detail.ts')
      for(const [id,group] of this.groups)group.entries=detail.mapEntrances(id)
      this.detail=detail
      this.invalidate()
    }catch(e){console.warn('NYC platform detail',e)}
  }
  previewStation(plan?:Journey){
    this.preview=plan
    this.invalidate()
  }
  setJourney(plan?:Journey){
    const first=!this.selected
    this.preview=undefined
    this.selected=plan
    if(!plan){
      this.solo=false
      this.label.hidden=true
      this.fit()
      return
    }
    const {x,y}=this.xy(plan.line.stops[plan.start])
    const {w,h}=this.v
    if(first||x<55||x>w-70||y<90||y>h-48)this.locate()
    this.invalidate()
  }
  showPlayer(line?:Line,d=0,loop?:TrackPoint[]){
    this.player=line?pointAt(loop??line.path,d):undefined
    this.loop=undefined
    if(loop&&this.player){
      const path=this.loop=new Path2D()
      for(const [x,y] of loop)path.lineTo(x,y)
      this.overview=false
      this.goto(this.player,Math.max(.83,this.v.z))
    }else if(this.player)this.locate()
    this.invalidate()
  }
  invalidate(){
    if(!this.raf)this.raf=requestAnimationFrame(this.tick)
  }
  locate(){
    const point=this.player??this.origin
    if(!point)return this.fit()
    this.overview=false
    this.goto(point,Math.max(.17,this.v.z))
  }
  private get origin(){return this.selected?.line.stops[this.selected.start]}
  fit(animate=true){
    const stops=this.solo&&this.selected?this.selected.line.stops:[...this.paths.keys()].flatMap(l=>l.stops)
    const xs=stops.map(s=>s.x),ys=stops.map(s=>s.y)
    const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys)
    const {w,h}=this.v
    // Leave the northernmost stations below search, and the Rockaways
    // to the left of the zoom controls, even with a narrow map pane.
    const padX=w<610||h<490?84:146
    const above=h<490?65:86
    const below=Math.max(h<490?35:56,document.querySelector('#map-footer')!.clientHeight+8)
    const z=Math.max(.004,Math.min((w-padX)/(right-left),(h-above-below)/(bottom-top)))
    this.overview=true
    this.goto({x:(left+right)/2+20/z,y:(top+bottom)/2-(above-below)/(2*z)},z,animate)
  }
  private goto(center:Point,z:number,animate=true){
    const to={...center,z:clamp(z,.004,maxZoom)}
    if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      this.animation={from:{...this.v},to,time:performance.now()}
    }else{
      this.animation=undefined
      Object.assign(this.v,to)
    }
    this.invalidate()
  }
  zoom(k:number,sx=this.v.cx,sy=this.v.cy){
    const v=this.v
    this.animation=undefined
    this.overview=false
    const old=v.z
    v.z=clamp(old*k,.004,maxZoom)
    v.x+=(sx-v.cx)*(1/old-1/v.z);v.y+=(sy-v.cy)*(1/old-1/v.z)
    this.bound()
  }
  private bound(){
    this.v.x=clamp(this.v.x,-26500,26000);this.v.y=clamp(this.v.y,-22000,29000)
    this.invalidate()
  }
  private input(){
    const canvas=this.canvas
    const at=(ev:MouseEvent)=>{const r=canvas.getBoundingClientRect();return {x:ev.clientX-r.left,y:ev.clientY-r.top}}
    canvas.onwheel=ev=>{
      ev.preventDefault()
      const {x,y}=at(ev)
      this.zoom(Math.exp(-clamp(ev.deltaY*(ev.deltaMode===1?20:1),-400,400)*.00165),x,y)
    }
    canvas.onpointerdown=ev=>{
      if(ev.button!==0)return
      const p=at(ev)
      canvas.setPointerCapture(ev.pointerId)
      this.animation=undefined;this.pointers.set(ev.pointerId,p)
      // Latch the visible label before clearing hover can redraw the map.
      this.click=this.pointers.size===1?{...p,hit:this.hit(p,ev.pointerType==='touch'?6:1)}:undefined
      this.hover()
      canvas.style.cursor='grabbing'
    }
    canvas.onpointermove=ev=>{
      const p=at(ev),last=this.pointers.get(ev.pointerId)
      if(!last){this.hover(this.hit(p,1));return}
      if(this.pointers.size>1){
        // Keep the same street location under the midpoint of both fingers
        // even when their separation and centre change simultaneously.
        const [a,b]=[...this.pointers.keys()]
        if(ev.pointerId!==a&&ev.pointerId!==b)return
        const other=this.pointers.get(ev.pointerId===a?b:a)!
        const before=Math.hypot(last.x-other.x,last.y-other.y)
        const after=Math.hypot(p.x-other.x,p.y-other.y)
        this.pointers.set(ev.pointerId,p)
        if(before>0)this.zoom(after/before,(last.x+other.x)*.5,(last.y+other.y)*.5)
        this.v.x+=(last.x-p.x)*.5/this.v.z
        this.v.y+=(last.y-p.y)*.5/this.v.z
        this.bound()
      }else{
        if(this.click&&Math.hypot(this.click.x-p.x,this.click.y-p.y)<4)return
        this.pointers.set(ev.pointerId,p)
        this.click=undefined;this.overview=false
        this.v.x-=(p.x-last.x)/this.v.z;this.v.y-=(p.y-last.y)/this.v.z
        this.bound()
      }
    }
    canvas.onpointerup=ev=>{
      if(!this.pointers.delete(ev.pointerId)||this.pointers.size)return
      this.hover()
      const p=this.click;this.click=undefined
      if(p){
        if(p.hit)this.onStation(p.hit)
        else{
          const last=this.lastTap
          if(last&&performance.now()-last.t<370&&Math.hypot(p.x-last.x,p.y-last.y)<20)this.zoom(1.63,p.x,p.y)
          else this.onBlank()
          this.lastTap={...p,t:performance.now()}
        }
      }
      this.invalidate()
    }
    canvas.onpointerleave=()=>this.hover()
    canvas.onpointercancel=()=>{this.pointers.clear();this.click=undefined;this.hover();this.invalidate()}
  }
  private hit({x,y}:Point,margin:number){
    let best=Infinity,call:Call|undefined
    for(const h of this.hits){
      if(!intersects(h.box,[x,y,0,0],margin))continue
      if(h.label&&intersects(h.box,[x,y,0,0]))return h.call
      const [u,v,w,r]=h.box
      const distance=Math.hypot(x-u-w/2,y-v-r/2)
      if(distance<best){call=h.call;best=distance}
    }
    return call
  }
  private hover(call?:Call){
    const id=call&&complex(call.line.stops[call.index])
    this.canvas.style.cursor=id?'pointer':'grab'
    if(id!==this.hovered){this.hovered=id;this.invalidate()}
  }
  private xy(p:Point){
    const {x,y,z,cx,cy}=this.v
    return {x:cx+(p.x-x)*z,y:cy+(p.y-y)*z}
  }
  private tracks(c:CanvasRenderingContext2D){
    const {cx,cy,x,y,z}=this.v,active=this.selected?.line
    const order=[...this.paths.keys()].filter(l=>l!==active)
    c.save()
    c.translate(cx-x*z,cy-y*z);c.scale(z,z)
    c.lineCap='round';c.lineJoin='round'
    if(active)order.push(active)
    for(const line of order){
      if(this.solo&&line!==active)continue
      const width=(line===active?8.5:4.5)*clamp(Math.pow(z/.1,.36),.56,1.45)*(1-.24*smoothstep(.6,1.4,z))
      c.strokeStyle='#ffffff';c.lineWidth=(width+clamp(45*z,.95,3))/z;c.stroke(this.paths.get(line)!)
      c.strokeStyle=line.color;c.lineWidth=width/z;c.stroke(this.paths.get(line)!)
    }
    if(this.loop&&active){
      c.strokeStyle='#fff';c.lineWidth=8/z;c.stroke(this.loop)
      c.strokeStyle=active.color;c.lineWidth=4/z;c.stroke(this.loop)
    }
    c.restore()
  }
  private stations(c:CanvasRenderingContext2D){
    const active=this.selected?.line,origin=this.origin,{z,w,h}=this.v
    const selected=origin&&complex(origin)
    const destination=this.selected&&complex(this.selected.line.stops[terminal(this.selected.line,this.selected.dir)])
    const stations:Station[]=[]
    const pad=24+z*180
    const visible=({x,y}:Point)=>x>=-pad&&y>=-pad&&x<=w+pad&&y<=h+pad
    for(const [id,hub] of this.groups){
      const focus=hub.calls.find(a=>a.line===active)
      if(this.solo&&!focus)continue
      const main=focus??hub.calls[0],calls=this.solo?[main]:hub.calls
      const {x,y}=this.xy(main.line.stops[main.index])
      if(!visible({x,y})&&(this.solo||!hub.stops.some(s=>visible(this.xy(s)))&&
        !(z>.72&&hub.entries.some(e=>visible(this.xy(e))))))continue
      const end=calls.some(({line,index})=>index===0||index===line.stops.length-1)
      const transfer=calls.some(a=>displayCode(a.line.code).replace(/X$/,'')!==displayCode(main.line.code).replace(/X$/,''))
      stations.push({x,y,id,main,calls,focus:!!focus,end,hub,transfer})
    }
    // Hovering a label must not move it out from under the pointer.
    const priority=(s:Station)=>Number(s.id===selected)*50+Number(s.id===destination)*20+Number(s.focus)*5+Number(s.end)*4+s.calls.length
    stations.sort((a,b)=>priority(b)-priority(a))
    this.hits=[]
    const taken:Box[]=[]
    const rect=this.canvas.getBoundingClientRect()
    for(const selector of ['#map-tools','#map-flags','#map-zoom','#map-footer','#scale']){
      const b=document.querySelector(selector)!.getBoundingClientRect()
      if(b.width)taken.push([b.left-rect.left,b.top-rect.top,b.width,b.height])
    }
    const controls=taken.length
    if(z>.46&&!this.loadingDetail)void this.loadDetail()
    if(z>.58&&this.detail)this.platforms(c,stations)
    const scale=clamp(Math.sqrt(z/.13),.34,1.06)
    for(const {x,y,id,main,focus,end,hub,transfer,calls} of stations){
      const radius=(end||transfer?6.1:focus?4.9:4)*scale
      const small=z<.033&&!focus&&!end
      // At city scale, a dot at every shared stop can hide the route itself.
      const draw=!small||id===this.hovered||transfer&&(z>=.01||calls.length>=4)
      const dot=(x:number,y:number)=>{
        if(draw)circle(c,x,y,radius,'#fff',transfer||end?'#172028':main.line.color,2.4*scale)
        const half=clamp(10*scale,3,10)
        this.hits.push({box:[x-half,y-half,2*half,2*half],call:main})
        if(!small)taken.push([x-radius,y-radius,radius*2,radius*2])
      }
      if(!this.solo&&hub.links.length&&z>.05){
        c.beginPath()
        for(const [a,b] of hub.links){
          const p=this.xy(a),q=this.xy(b)
          c.moveTo(p.x,p.y);c.lineTo(q.x,q.y)
        }
        c.save();c.lineCap='round'
        if(z>.58){
          c.strokeStyle='#ffffffeb';c.lineWidth=5;c.stroke()
          c.strokeStyle='#24333b';c.lineWidth=2;c.setLineDash([4,4]);c.stroke()
        }else{
          c.strokeStyle='#172028';c.lineWidth=7*scale;c.stroke()
          c.strokeStyle='#fff';c.lineWidth=4*scale;c.stroke()
        }
        c.restore()
        for(const s of hub.stops){
          const p=this.xy(s)
          if(Math.hypot(p.x-x,p.y-y)>radius)dot(p.x,p.y)
        }
      }
      if(this.hovered===id)circle(c,x,y,15,'#17202830')
      dot(x,y)
    }
    const marker=this.player??origin
    if(marker)this.mark(c,this.xy(marker),taken,controls)
    else{
      this.label.hidden=true
      if(this.preview){
        const {line,start}=this.preview,{x,y}=this.xy(line.stops[start])
        circle(c,x,y,6,line.color,'#fff',2)
        circle(c,x,y-26,18,'#fff','#141619',2)
        drawBullet(c,displayCode(line.code),x,y-26,15)
        taken.push([x-19,y-45,38,52])
      }
    }
    if(this.labels){
      for(const s of stations){
        const chosen=s.id===selected&&!this.player
        if(z>.58&&!this.solo&&s.hub.stops.length>1){
          // One row of service bullets per physical stop. A long transfer
          // can join two different station names across several blocks.
          const primary=s.main.line.stops[s.main.index]
          const names=new Set<string>()
          if(chosen)names.add(stationName(primary))
          for(const stop of [primary,...s.hub.stops.filter(a=>a.code!==primary.code)]){
            const calls=s.calls.filter(({line,index})=>line.stops[index].code===stop.code)
            const main=stop===primary?s.main:calls[0]
            const name=stationName(stop)
            if(this.caption(c,{...s,...this.xy(stop),main,calls},taken,names.has(name)))names.add(name)
          }
        }else if(!chosen)this.caption(c,s,taken)
      }
      if(this.cityVisible){
        if(z>.72&&this.detail)this.entrances(c,stations,taken)
        this.placeNames(c,taken)
        if(z>.26)this.streetNames(c,taken)
      }
    }
  }
  // Keep the label legible while panning near viewport edges.
  private mark(c:CanvasRenderingContext2D,point:Point,taken:Box[],controls:number){
    const {z,w,h}=this.v,origin=this.origin
    if(this.player)circle(c,point.x,point.y,10,'#0874cc','#fff',3)
    else if(this.selected){
      const color=this.selected.line.color
      circle(c,point.x,point.y,20,color+'48')
      circle(c,point.x,point.y,11,color,'white',3)
      circle(c,point.x,point.y,4,'#fff')
    }
    const half=this.labelWidth/2+8
    const dx=clamp(point.x,half,w-half)-point.x
    const box=(below:boolean):Box=>[point.x+dx-half,point.y+(below?14:-23-this.labelHeight),half*2,this.labelHeight+9]
    const clear=(area:Box)=>{
      if(area[1]<4||area[1]+area[3]>h-4)return false
      for(let i=0;i<controls;i++)if(intersects(area,taken[i],4))return false
      return true
    }
    const below=clear(box(true))&&(!clear(box(false))||!this.player&&!!origin&&z>.2&&this.groups.get(complex(origin))!.stops.some(s=>{
      const p=this.xy(s)
      return Math.abs(point.x-p.x)<half&&point.y-p.y>14&&point.y-p.y<this.labelHeight+26
    }))
    this.label.hidden=point.x<0||point.x>w||point.y<0||point.y>h
    this.label.classList.toggle('below',below)
    this.label.style.transform='translate('+Math.round(point.x+dx)+'px,'+Math.round(point.y)+'px)'
    this.label.style.setProperty('--shift',-dx+'px')
    if(!this.label.hidden)taken.push(box(below))
  }
  private platforms(c:CanvasRenderingContext2D,stations:Station[]){
    const {z,x,y,cx,cy}=this.v
    c.save()
    c.translate(cx-x*z,cy-y*z);c.scale(z,z)
    c.globalAlpha=.76*smoothstep(.58,.91,z)
    c.lineJoin='round'
    for(const {main,hub} of stations){
      for(const s of this.solo?[main.line.stops[main.index]]:hub.stops){
        const plan=this.detail!.platformPlan(s.code)
        c.strokeStyle='#fff';c.lineWidth=3.4/z;c.stroke(plan)
        c.fillStyle='#fffefa';c.fill(plan)
        c.strokeStyle='#334754';c.lineWidth=1.25/z;c.stroke(plan)
      }
    }
    c.restore()
  }
  private entrances(c:CanvasRenderingContext2D,stations:Station[],taken:Box[]){
    const {w,h}=this.v
    for(const {main,hub} of stations)for(const entry of hub.entries){
      if(this.solo&&main.line.stops[main.index].code!==entry.gtfs)continue
      const {x,y}=this.xy(entry)
      if(x<6||x>w-6||y<6||y>h-6)continue
      const box:Box=[x-7,y-7,14,14]
      if(taken.some(b=>intersects(b,box,2)))continue
      this.detail!.entrance(c,x,y,entry.type)
      this.hits.push({box,call:main})
      taken.push(box)
    }
  }
  private streetNames(c:CanvasRenderingContext2D,taken:Box[]){
    const {w,h,z}=this.v
    const onRail=lineMask(this.solo&&this.selected?[this.selected.line]:this.paths.keys(),this.v)
    const placed=new Map<string,Point[]>()
    c.save()
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
    for(const [name,east,south,bearing,run,width] of this.city.roads){
      const {x,y}=this.xy({x:east,y:south})
      if(x<0||x>w||y<0||y>h||onRail(x,y))continue
      const major=width>=14
      if(!major&&z<.39||placed.get(name)?.some(p=>Math.hypot(p.x-x,p.y-y)<390))continue
      const size=(major?11:10)+(z>1?1:0)
      c.font=(major?'600 ':'500 ')+size+'px '+font
      const length=c.measureText(name).width+6
      if(run*z<length)continue
      const angle=bearing*Math.PI/180,dx=Math.cos(angle)*length/2,dy=Math.sin(angle)*length/2
      const bw=Math.abs(dx)+size*.5,bh=Math.abs(dy)+size*.5
      const box:Box=[x-bw,y-bh,bw*2,bh*2]
      if(x<bw||y<bh||x>w-bw||y>h-bh||taken.some(o=>intersects(box,o,6)))continue
      if([-1,-.5,.5,1].some(t=>onRail(x+dx*t,y+dy*t)))continue
      c.save();c.translate(x,y);c.rotate(angle)
      c.lineWidth=3;c.strokeStyle='#fffffff2';c.strokeText(name,0,0)
      c.fillStyle=major?'#56636d':'#737b80';c.fillText(name,0,0);c.restore()
      taken.push(box)
      if(!placed.has(name))placed.set(name,[])
      placed.get(name)!.push({x,y})
    }
    c.restore()
  }
  private caption(c:CanvasRenderingContext2D,s:Station,taken:Box[],bulletsOnly=false){
    const {x,y,main,focus,calls,end}=s,{z,w,h}=this.v
    const {line,index}=main,stop=line.stops[index]
    const major=end||s.transfer
    if(s.id!==this.hovered&&(z<.023&&!end&&calls.length<6&&!(focus&&major)||z<.064&&!major&&!focus))return
    const size=(major||focus?13:12)+(z>.145?1:z<.078?-1:0)
    const name=bulletsOnly?'':stationName(stop)
    c.font=(major||focus?'690 ':'570 ')+size+'px '+font
    const serving=z>.38?calls:end&&z>.064?calls.filter(a=>a.index===0||a.index===a.line.stops.length-1):[]
    const bullets=[...new Set(serving.map(a=>displayCode(a.line.code)))]
    const tw=Math.ceil(c.measureText(name).width),bw=bullets.length*22
    const title=name?size+3:0
    const width=Math.max(tw,bw),height=title+(bw?24:0)
    const left=displayCode(line.code)==='R'||displayCode(line.code)==='N'||stop.code==='L01'
    const r=bulletsOnly?18:major?13:10
    const sides=[x+r,x-r-width]
    if(left)sides.reverse()
    const opts=sides.map(bx=>[bx,y-height/2,width,height] as Box)
    for(const by of [y+r,y-r-height])opts.push([x-width/2,by,width,height])
    for(const bx of sides)for(const by of [y-height-4,y+4])opts.push([bx,by,width,height])
    const gap=z<.01?9:z<.02?6:3
    const box=opts.find(b=>b[0]>=4&&b[0]+width<w-4&&b[1]>4&&b[1]+height<h-4&&!taken.some(o=>intersects(b,o,gap)))
    if(!box)return
    const [bx,by]=box
    c.textAlign='left';c.textBaseline='middle';c.lineJoin='round'
    c.strokeStyle='#ffffffed';c.lineWidth=3.6;c.strokeText(name,bx,by+size/2+2)
    c.fillStyle=major||focus?'#151a21':'#38414a';c.fillText(name,bx,by+size/2+2)
    bullets.forEach((route,i)=>{
      const px=bx+(bx<x-width*.6?width-bw:0)+10+22*i,py=by+title+12
      circle(c,px,py,11,'#fff')
      drawBullet(c,route,px,py,10)
    })
    this.hits.push({box,call:main,label:true});taken.push(box)
    return true
  }
  private placeNames(c:CanvasRenderingContext2D,taken:Box[]){
    const {w,h,z}=this.v
    for(const label of landmarks){
      const {name,angle,size}=label,{x,y}=this.xy(label)
      if(x<0||x>w||y<0||y>h||z<.08&&size<13)continue
      const water=/River|Creek|Bay$|Harbor/.test(name),park=name.endsWith('Park')
      if(park&&z<(size===13?.09:.29))continue
      const big=size>=15
      if(big&&z>.24)continue
      c.font=water?'italic '+size+'px Georgia,serif':(big?'700 ':'620 ')+size+'px '+font
      c.letterSpacing=water?'1px':park?'0px':big?'3.1px':'1.4px'
      const length=c.measureText(name).width,theta=angle*Math.PI/180
      const bw=Math.abs(length*Math.cos(theta))+size,bh=Math.abs(length*Math.sin(theta))+size
      const box:Box=[x-bw/2,y-bh/2,bw,bh]
      if(box[0]<4||box[0]+bw>w-4||box[1]<4||box[1]+bh>h-4||taken.some(b=>intersects(b,box,7)))continue
      c.save();c.translate(x,y);c.rotate(theta)
      c.textAlign='center';c.textBaseline='middle'
      c.strokeStyle='#ffffffb3';c.lineWidth=2.4;c.strokeText(name,0,0)
      c.fillStyle=water?'#397799':park?'#507651':big?'#69737b':'#808589'
      c.fillText(name,0,0);c.restore()
      taken.push(box)
    }
    c.letterSpacing='0px'
  }
  private tick=(time:number)=>{
    this.raf=0
    const v=this.v
    if(!v.w||!this.canvas.clientWidth)return
    if(this.animation){
      const a=this.animation,t=smoothstep(0,340,time-a.time)
      v.x=mix(a.from.x,a.to.x,t);v.y=mix(a.from.y,a.to.y,t);v.z=mix(a.from.z,a.to.z,t)
      if(t<1)this.invalidate()
      else this.animation=undefined
    }
    const c=this.canvas.getContext('2d',{alpha:false})!
    c.setTransform(v.ratio,0,0,v.ratio,0,0)
    this.city.draw(c,v,this.pointers.size>0||!!this.animation)
    this.tracks(c);this.stations(c)
    const miles=[.02,.05,.1,.25,.5,1,2,5,10].find(n=>n*1609.344*v.z>=40)??10
    this.scale.style.width=Math.round(miles*1609.344*v.z)+'px'
    this.scale.textContent=miles+' mi'
  }
}
