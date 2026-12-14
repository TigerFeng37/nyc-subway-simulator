// Glossy service pipes and joint flanges catch the headlights independently
// of the concrete or cast-iron shell. Stations are at full scale, in metres.
import * as T from 'three'
import {trackOffsets} from '../union.ts'
import {tubeAt,type Tube} from '../nyc-tubes.ts'
import {type Batch,HALF,PI,type ProfilePoint,random,tint} from './geometry.ts'
import {tunnelFinish} from './nyc-tunnel-finish.ts'

const cy=1.91
const rib=new T.LatheGeometry([new T.Vector2(1,-.5),new T.Vector2(.976,-.44),
  new T.Vector2(.968,-.31),new T.Vector2(.968,.31),new T.Vector2(.976,.44),new T.Vector2(1,.5)],28,1.244,2*PI-2*1.244)
rib.rotateX(HALF)
const fastener=new T.CylinderGeometry(.5,.5,1,6)
const collar=new T.Shape()
collar.moveTo(-1,0);collar.lineTo(-1,1.44);collar.lineTo(1,1.44);collar.lineTo(1,0)
collar.absarc(0,0,.994,0,PI,false)
const shoulders=new T.ShapeGeometry(collar,32)
const grid=(a:number,z:number,step:number,fn:(d:number,i:number)=>void,offset=0)=>{
  for(let i=Math.ceil((a-offset)/step);i*step+offset<z-1e-6;i++)fn(i*step+offset,i)
}
const brown=0x423931,rail=0x373635,graphite=0x282827,cyan=0x91cbff,brass=0xb7955c

// Keep the view through adjacent portals. Deeper into a crossing the
// dividing wall conceals the neighbouring rail hardware and lining.
export const portalView=62
export function insideBore(p:Tube,d:number){
  return d>p.from+portalView&&d<p.to-portalView
}

function rack(b:Batch,a:number,z:number,p:Tube,dir:number){
  const r=p.radius,updated=p.kind==='canarsie',newer=p.kind==='immersed'||p.kind==='bored'
  const modern=updated||newer
  const lip=dir*(Math.min(1.877,r-.484))
  const wall=dir*(r-.08)
  const y=updated?1.117:newer?1.07:1.021
  const colored=updated&&dir*b.course.dir<0
  const bench=tunnelFinish(b.kit,'bench')
  b.sweep(bench.key,a,z,[[lip,-.4,.32],[lip,y-.044,.86],[lip+dir*.047,y],[wall,y,.77],[wall,.88]],
    newer?0xaaa7a1:colored?0xb6783a:0x70675c,bench.tile,1.6)
  grid(a,z,3.048,(d,i)=>{
    b.box('grime',d,(wall+lip)/2,y+.003,Math.abs(wall-lip),.009,.023,brown)
    if(!updated)b.box('grime',d,lip,(y-.06)/2,.014,y-.02,.021,rail)
    if((i+dir)%6===0&&Math.abs(wall-lip)>.41){
      const mid=lip+dir*.245
      b.box('grime',d,mid,y+.009,.367,.016,.62,0x715e4a)
      b.box('steel',d,mid,y+.017,.329,.009,.583,0x51473f)
      for(const k of [-1,1])b.box('rubber',d+k*.206,mid,y+.022,.108,.007,.031,graphite)
    }
  })
  if(updated){
    // Orange repair panels on the Canarsie bench, fitted in interrupted
    // runs. The older stone underneath remains visible between patches.
    grid(a,z,3.048,(d,i)=>{
      const present=(Math.floor(i/6)+5*dir)%4!==0
      if(!present)return
      const u=d+1.524,x=lip-dir*.018
      const rng=random(7471+i*13)
      b.box('column',u,x,.481,.031,1.1,3.036,tint(0xd88741,.93+rng()*.19))
      b.box('paint',u,x-dir*.013,1.056,.035,.099,3.044,0xe59930)
      b.box('column',u,x-dir*.02,.496,.058,.085,3.045,0xf5b737)
      for(const h of [.222,.725])for(const at of [d+.18,u,d+2.86])
        b.place(fastener,'steel',at,x-dir*.028,h,.052,.04,.052,0x85765a,0,0,HALF)
    })
    const line=wall-dir*.197
    b.sweep('paint',a,z,[[line,y+.027],[line,y+.243],[line+dir*.061,y+.248]],0xecded2,.97,1.519)
    // Alternating red diagonal tabs on the cable support.
    if(dir<0)grid(a,z,.635,d=>b.box('paint',d,line-dir*.009,y+.133,.019,.298,.216,0xad3127,0,-.76))
  }
  if(modern)b.sweep('paint',a,z,[[lip+dir*.017,y+.004],[lip+dir*.106,y+.004]],0xf0ba38,1,1.03)
  const x=dir*(r-(p.kind==='immersed'?.135:.281))
  const tray=dir>0?[1.67,1.82,2.27,2.433]:[1.392,1.591,1.838,2.42,2.83]
  for(const [j,h] of tray.entries()){
    const stripe=updated&&j===2
    const thick=j===0&&dir<0
    const radius=stripe?.023:thick?.092:.046
    const v=x-dir*(h>2.6?.07:0)
    b.sweep(thick?'steel':stripe?'paint':'rubber',a,z,[
      [v,h+radius],[v-dir*radius*.78,h+radius*.7],[v-dir*radius,h],
      [v-dir*radius*.8,h-radius*.74],[v,h-radius]],stripe?0xe8b537:thick?0x8b8073:graphite,1,2)
  }
  grid(a,z,2.286,(d,i)=>{
    b.box('column',d,x+dir*.052,2.016,.061,1.78,.068,0x564f46)
    for(const h of [1.273,1.954,2.52]){
      const edge=dir*(p.kind==='immersed'?r:Math.sqrt(r*r-(h-cy)**2))
      const tip=x-dir*.143
      b.box('steel',d,(edge+tip)/2,h,Math.abs(edge-tip)+.02,.036,.093,0x847463)
    }
    if(i%5===0&&dir<0)b.box('steel',d,x-dir*.06,1.39,.114,.198,.11,0x756e66)
  })
  if(dir<0)grid(a,z,45.72,(d,i)=>{
    const k=i%4===0
    const pos=x-dir*.131
    b.box('steel',d,pos,2.086,.275,.532,.48,0x756e61)
    b.box('paint',d,pos-dir*.139,2.069,.027,.489,.382,k?0xa89448:0x594a3d)
    b.box('steel',d+.128,pos-dir*.184,2.045,.058,.12,.037,0x9a978a)
    b.box('lamp',d,pos-dir*.128,2.41,.127,.177,.119,0x437cff)
    b.face('nyc-tube-light',d,pos-dir*.241,2.43,2.7,1.77,HALF,0x346aff)
  },18.07)
}

function tubeEnd(b:Batch,d:number,rails:number[],p:Tube,roof:number){
  const r=p.radius
  // Fill the triangular spandrels between a round shell and the rectangular
  // cut-and-cover roof. A ring is shared by every rib along the tunnel.
  for(const [j,x] of rails.entries()){
    b.place(shoulders,'cement',d,x,cy,r,r,1,0x696056)
    b.place(rib,'column',d,x,cy,r,r,.42,0x565049)
    if(j>0){
      const l=x+r,h=rails[j-1]-r
      if(h>l)b.box('cement',d,(h+l)/2,roof/2,h-l,roof+1.22,.365,0x645e55)
    }
    for(const s of [-1,1]){
      b.box('cement',d,x+s*(r-.09),.763,.233,2.37,.43,0x837865)
      for(let i=0;i<4;i++)b.box('paint',d,x+s*(r-.114),.546+i*.262,.181,.133,.45,0xdaab4b)
    }
  }
}
function cylinder(b:Batch,a:number,z:number,p:Tube,x0:(d:number)=>number,player:boolean){
  const r=p.radius,modern=p.kind==='bored',iron=p.kind==='iron'
  const shell:ProfilePoint[]=[]
  for(let j=0;j<=36;j++){
    const angle=j*2*PI/36-PI/2
    shell.push([r*Math.cos(angle),cy+r*Math.sin(angle)])
  }
  const lum=(d:number,x:number,y:number)=>{
    const phase=Math.cos((d-1.25)*PI/7.5)*(x<0?1:-1)
    return (.49+(modern?.59:.49)*(.5+.5*phase)**3.5)*(.67+.33*Math.min(1,Math.max(.12,y*.61)))
  }
  const material=tunnelFinish(b.kit,iron?'iron':'concrete')
  b.sweep(material.key,a,z,shell,iron?0x907665:modern?0xc4c2b8:0x999286,material.tile,1.3,x0,lum)
  b.sweep('bed',a,z,[[-r,-.374],[r,-.374]],0x6e655c,1.625,1.55,x0,lum)
  if(!player)return
  const pitch=iron?.9144:modern?1.525:1.829
  grid(a,z,pitch,(d,i)=>{
    const thick=i%6===0
    const scale=iron||thick?1:1.018
    const tone=tint(modern?0x918e84:iron?0x473c32:0x58514a,.78+.34*random(i*1153)())
    b.place(rib,'column',d,0,cy,r*scale,r*scale,iron?.112:.049,tone)
    if(!iron&&!thick)return
    for(let j=0;j<=10;j++){
      const phi=(j-5)*PI/12
      const u=(r-.051)*Math.sin(phi),v=cy+(r-.051)*Math.cos(phi)
      b.place(fastener,'steel',d,u,v,.066,.16,.066,thick?brass:0x8e8170,0,HALF)
    }
  })
  if(iron)for(let i=-4;i<=4;i++){
    const phase=i*PI/9
    const polar=(t:number,h:number):ProfilePoint=>[(r-h)*Math.sin(t),cy+(r-h)*Math.cos(t)]
    b.sweep('column',a,z,[polar(phase-.019,0),polar(phase-.012,.067),polar(phase+.012,.067),polar(phase+.019,0)],
      brown,1,1.56)
  }
}

function boxSection(b:Batch,a:number,z:number,p:Tube,rails:number[]){
  const roof=4.51
  for(const x of rails){
    const wall=p.radius
    b.sweep('cement',a,z,[[x+wall,-.396,.35],[x+wall,roof-.28],[x+wall-.25,roof,.75],
      [x-wall+.25,roof,.71],[x-wall,roof-.28],[x-wall,-.396,.35]],0x9a9995,2.21,1.5)
    b.sweep('bed',a,z,[[x-wall,-.382],[x+wall,-.382]],0x76746c,1.53,1.62)
  }
  grid(a,z,6.096,d=>{
    b.box('rubber',d,0,roof-.021,p.radius*2,.054,.082,rail)
    for(const s of [-1,1])b.box('column',d,s*(p.radius-.031),roof/2,.056,roof,.088,0x5b574c)
  })
}

export function boreLight(p:Tube,i:number){
  const s=i%2===0?-1:1
  return {x:s*(p.radius-(p.kind==='immersed'?.21:.445)),y:2.939,
    color:p.kind==='canarsie'||p.kind==='bored'?0xf1f7ff:i%7===0?0xffc580:i%3===0?cyan:0xffead5}
}

export function nycBore(b:Batch,a:number,z:number,roof:number){
  const c=b.course,mid=(a+z)*.5
  const p=tubeAt(c,mid)
  if(!p)return false
  const st=c.nearestScenery(mid),rail=(d:number)=>trackOffsets(c,d,st,mid)
  const rails=rail(mid)
  const slab=p.kind==='immersed'
  if(!b.kit.has('nyc-tube-light'))b.kit.set('nyc-tube-light',new T.MeshBasicMaterial({
    map:b.kit.material('shadow').map,transparent:true,opacity:.236,depthWrite:false,blending:T.AdditiveBlending
  }))
  const enclosed=insideBore(p,mid)
  if(slab)boxSection(b,a,z,p,enclosed?[0]:rails)
  else{
    for(const [i,x] of rails.entries()){
      if(x&&enclosed)continue
      cylinder(b,a,z,p,d=>rail(d)[i],x===0)
    }
    if(Math.abs(a-p.from)<.0001)tubeEnd(b,a,rail(a),p,roof)
    if(Math.abs(z-p.to)<.0001)tubeEnd(b,z,rail(z),p,roof)
  }
  for(const s of [-1,1])rack(b,a,z,p,s)
  grid(a,z,7.5,(d,i)=>{
    const s=i%2===0?-1:1
    const {x,y,color}=boreLight(p,i)
    const wall=s*(slab?p.radius:Math.sqrt(p.radius**2-(y-cy)**2))
    b.box('column',d,(x+wall)/2,y,Math.abs(wall-x)+.02,.096,.118,0x534f48)
    b.box('column',d,x+s*.061,2.974,.182,.158,1.31,0x695f51)
    b.box('lamp',d,x,y,.094,.084,1.189,color)
    for(const v of [-.56,.56])b.box('steel',d+v,x,2.966,.137,.124,.039,0x7b756b)
    b.face('nyc-tube-light',d,x-s*.079,2.939,2.89,1.35,-s*HALF,color)
    b.face('reflection',d,0,-.302,.433,2.569,0,color,-HALF)
  },1.25)
  return true
}
