// The first Brooklyn IRT station and the Montague Street BMT have
// different ceramic programmes. The small sheets below are original
// drawings. No reference photograph is loaded by the game.
import type {Wall} from './atlas-wall.ts'
import {type Batch,PI} from './geometry.ts'
import {diamond,frame,mosaic,porcelain,serif} from './bmt-ceramic.ts'
import {ceramic} from './irt-surfaces.ts'

const pitch=4.572,ivy='#355643',teal='#3d6961',straw='#e9cd86',umber='#694331'
type Pen=CanvasRenderingContext2D

function leaf(p:Pen,x:number,y:number,r:number,a:number,fill:string){
  p.save()
  p.translate(x,y);p.rotate(a)
  p.fillStyle=fill;p.beginPath();p.moveTo(0,0)
  p.quadraticCurveTo(-r*.93,-r*.61,0,-r*1.67)
  p.quadraticCurveTo(r*.72,-r*.42,0,0)
  p.fill()
  p.strokeStyle='#f4dc9f99';p.lineWidth=r*.08
  p.beginPath();p.moveTo(0,0);p.lineTo(0,-r*1.41);p.stroke()
  p.restore()
}

function wreath(b:Batch){
  return mosaic(b,'wreath',344,346,(p,w,h)=>{
    frame(p,w,h,[[0,umber],[8,straw],[16,'#a1aaa1'],[22,'#366978']])
    p.save();p.translate(w/2,h/2)
    for(const [r,c] of [[145,'#253b31'],[133,'#abc290'],[119,'#597558'],[99,'#dfc175'],[93,'#3a5b59']] as const){
      p.beginPath();p.arc(0,0,r,0,2*PI);p.fillStyle=c;p.fill()
    }
    for(const k of [-1,1]){
      for(let i=0;i<13;i++){
        const t=k*(i+.23)*.234
        const x=113*Math.sin(t),y=113*Math.cos(t)
        leaf(p,x,y,27,k*1.95-t,i%2?ivy:'#799865')
        leaf(p,x,y,23,k*1.07-t,i%2?'#aabb74':'#a8a868')
        if(i%3===0)diamond(p,x,y,7,7,'#cfa14a')
      }
      leaf(p,k*19,-111,39,k*1.72,straw)
      leaf(p,k*11,110,27,k*2.43,straw)
    }
    serif(p,'B',-26,-3,127,90,'#ead29c')
    serif(p,'H',27,12,116,87,'#ffeab7')
    diamond(p,0,-109,15,15,'#be8041')
    p.restore()
  },6,'borough-')
}

function swag(p:Pen,x:number,y:number,a:number,drop:number){
  for(const [dy,color,t] of [[0,umber,16],[-2,straw,10],[11,'#b18d54',5]] as const){
    p.beginPath();p.moveTo(x-a,y+dy);p.quadraticCurveTo(x,y+dy+drop*2,x+a,y+dy)
    p.strokeStyle=color;p.lineWidth=t;p.stroke()
  }
  for(const k of [-1,1])for(let i=0;i<3;i++)
    leaf(p,x+a*k,y+2,16,k*(2.1+i*.56),i===1?ivy:'#b68f53')
}

function nameTablet(b:Batch){
  return mosaic(b,'joralemon-name',1296,300,(p,w,h)=>{
    frame(p,w,h,[[0,'#5f523b'],[6,'#bb9f6d'],[14,teal],[20,'#e8d594'],[26,'#705c60'],
      [33,'#457373'],[39,'#cca6a0'],[43,'#f1d79f'],[50,'#24453b']])
    for(const k of [0,1]){
      const y=k?h-31:31
      for(let i=0;i<44;i++)diamond(p,46+i*28,y,10,8,i%2?'#dfb95d':'#973f3b')
      const x=k?w-98:98
      for(const s of [-1,1]){
        leaf(p,x,h/2,40,s*.5,'#ba9d57')
        leaf(p,x,h/2,40,s*2.56,'#96ae80')
      }
      diamond(p,x,h/2,20,26,'#f1cd73');diamond(p,x,h/2,11,15,'#994d43')
    }
    serif(p,'BOROUGH HALL',w/2,h/2+6,141,w-294,'#fff9dc')
  },7,'borough-')
}

function fretwork(b:Batch){
  return mosaic(b,'fret',864,144,(p,w,h)=>{
    for(const [v,c] of [[0,ivy],[6,'#e5d5a4'],[13,teal],[26,'#ede2bd']] as const){
      p.fillStyle=c;p.fillRect(0,v,w,h-2*v)
    }
    for(let i=0;i<6;i++){
      const x=i*144
      p.beginPath()
      p.moveTo(x,105);p.lineTo(x+127,105);p.lineTo(x+127,39)
      p.lineTo(x+50,39);p.lineTo(x+50,69);p.lineTo(x+94,69)
      p.moveTo(x+16,105);p.lineTo(x+16,23)
      p.strokeStyle=ivy;p.lineWidth=14;p.stroke()
      p.fillStyle='#cfac59';p.fillRect(x+52,81,46,11)
    }
  },6,'borough-')
}

function pilasters(b:Batch){
  return mosaic(b,'swags',238,836,(p,w,h)=>{
    for(const [v,c] of [[0,ivy],[9,'#c5a876'],[19,'#a7656c'],[32,'#e0b075'],[39,'#93a583'],[51,'#d6cc95']] as const){
      p.fillStyle=c;p.fillRect(v,0,w-2*v,h)
    }
    for(let i=0;i<5;i++){
      const y=29+i*161
      swag(p,w/2,y,59,42)
      for(const s of [-1,1])leaf(p,w/2,y+106,29,s*.84,'#6b804c')
      diamond(p,w/2,y+115,23,28,umber)
      diamond(p,w/2,y+115,16,21,'#c37967')
    }
  },6,'borough-')
}

function joralemon(w:Wall){
  const {ctx:{b,deck,north,y,f},x,s,a,z,line,face,bays,box,illumination}=w
  b.sweep(ceramic(b,'marble'),a,z,[[x,f,.86],[x,f+.628,1.55]],0xffe1f5,1.829)
  line(0,.093,0x57443c)
  line(.581,.646,0xbe9485,.016)
  line(.642,.688,0xf3dcc4,.039)
  b.sweep(ceramic(b,'subway'),a,z,[[x,f+.629,.81],[x,f+1.662,1.23],[x,y,.68]],
    0xfffdf5,1.8288,1.07,undefined,illumination)
  const split=deck.d-57.16*north
  const historic=(d:number)=>(d-split)*north>0
  const base=0x466552
  const edge=(d:number)=>Math.max(a,Math.min(d,z))
  for(const [lo,hi] of [[a,edge(split)],[edge(split),z]]){
    if(hi-lo<.001)continue
    const course=(bottom:number,top:number,tone:number,depth:number)=>{
      const u=x+s*depth
      b.sweep('paint',lo,hi,[[u,f+bottom],[u,f+top]],tone)
    }
    if(!historic((lo+hi)/2)){
      course(.69,y-f,0xe7d6b8,.008)
      b.sweep(porcelain(b),lo,hi,[[x+s*.014,f+.692],[x+s*.014,y]],0xf0dfbe,2.4384)
      course(2.246,2.74,0x704530,.026)
      continue
    }
    course(2.34,2.823,base,.018)
    course(2.354,2.387,0xd9bf78,.029)
    course(2.746,2.795,0xe3ca8c,.037)
    // Stepped cornice, with a cove below the cast upper lip.
    b.sweep('paint',lo,hi,[[x+s*.049,f+2.797],[x+s*.081,f+2.836],
      [x+s*.082,f+2.904],[x+s*.126,f+2.946],[x+s*.128,f+3.036],[x,f+3.042]],0x406049)
    course(2.927,2.951,0xbb9f63,.128)
  }
  const fret=fretwork(b),bh=wreath(b),rose=pilasters(b),name=nameTablet(b)
  const extension=mosaic(b,'joralemon-extension',1024,156,(p,w,h)=>{
    p.fillStyle='#734532';p.fillRect(0,0,w,h)
    p.font='bold 96px Arial';p.fillStyle='#fff6dd';p.textAlign='center';p.textBaseline='middle'
    p.fillText('BOROUGH HALL',w/2,h/2,w-54)
  },10,'borough-')
  bays(1.524,(d,_i,_free,len)=>{
    if(!historic(d))return
    face(fret,d,2.56,len+.002,.287,.027)
    box('base',d,2.916,.093,.164,.099,0xc5a26b,.127)
    box('base',d,2.974,.135,.061,.126,0xdbbe88,.147)
  })
  bays(pitch,(d,i,free,len)=>{
    const k=((i%4)+4)%4
    if(!historic(d)){
      if(free&&k%2===0)face(extension,d,2.492,3.028,.456,.035)
      return
    }
    if(len>pitch-.01){
      const u=d-len*north/2
      if(u>a+.371&&u<z-.371&&historic(u)){
        box('base',u,1.533,.462,1.734,.032,0x926348)
        face(rose,u,1.538,.447,1.72,.037)
        box('base',u,2.568,.697,.705,.107,0xbb9c68,.078)
        face(bh,u,2.568,.67,.674,.138)
      }
    }
    if(!free)return
    if(k===0)face(name,d,1.743,3.698,.858,.056)
    else if(k===2){
      for(const j of [-1,1]){
        box('column',d+j*.782,1.5,1.49,1.47,.051,0x302f2e)
        face('ad'+((Math.abs(i)+j+1)%4),d+j*.782,1.5,1.422,1.4,.058,0xe0dbd2)
      }
    }
    if(k%2===1){
      box('base',d,.336,.903,.342,.037,0x7d5b3e)
      box('rubber',d,.336,.794,.266,.043,0x272b29)
      for(let n=-5;n<=5;n++)box('base',d+n*.068,.336,.026,.265,.074,0x8a6b45)
      for(const v of [.257,.356,.436])box('base',d,v,.814,.018,.058,0x826344)
    }
  })
}

// The whitewashed end of the deep bore is a continuation of the curved
// barrel. Keep the central part in clearance at the train's widest point.
function court(w:Wall){
  const {ctx:{b,deck,north,y},x,s,a,z,face,box,bays,illumination}=w
  const point=(depth:number,h:number,v:number):[number,number,number]=>[x+s*depth,h,v]
  b.sweep(porcelain(b),a,z,[point(.46,-.415,.31),point(.23,.085,.47),point(.068,.69,.66),
    point(-.032,1.31,.85),point(-.043,1.921,.98),point(-.014,2.477,1.19),point(.051,3.105,1.14),
    point(.197,3.884,1.01),point(.366,4.289,.89),point(.529,4.494,.82),point(.756,4.641,.75),
    point(.965,y,.66)],0xfffcf3,1.8288,1.1,undefined,illumination)
  for(const h of [.489,.655,.821])b.pipe('rubber',a,z,x+s*.168,h,.049,0x302c2a)
  const label=mosaic(b,'montague-name',936,230,(p,w,h)=>{
    frame(p,w,h,[[0,'#403d34'],[10,'#d6b665'],[20,'#7a8d71'],[32,'#bfa676'],[39,'#3a5049']])
    serif(p,'COURT ST.',w/2,h/2+3,123,w-101)
  },7,'borough-')
  const hall=mosaic(b,'montague-cupola',476,274,(p,w,h)=>{
    frame(p,w,h,[[0,'#284644'],[13,'#d7b268'],[23,'#694832'],[30,'#729096']])
    p.fillStyle='#596759'
    for(let i=0;i<8;i++){p.beginPath();p.arc(60+49*i,178,30,0,2*PI);p.fill()}
    p.fillStyle='#584739';p.fillRect(119,149,241,61)
    p.fillStyle='#d9b881';p.fillRect(109,142,261,17)
    p.beginPath();p.moveTo(103,140);p.lineTo(238,95);p.lineTo(373,140);p.fill()
    p.fillRect(206,64,65,50)
    for(let i=0;i<7;i++)p.fillRect(124+36*i,155,14,55)
    p.fillStyle='#3d534e';p.beginPath();p.arc(238,68,31,PI,2*PI);p.fill()
    p.fillRect(234,31,9,14)
    for(let i=0;i<3;i++)p.fillRect(213+19*i,74,12,28)
    p.fillStyle='#aa8c5b'
    for(let i=0;i<4;i++)p.fillRect(117-i*13,208+i*8,242+i*26,7)
  },7,'borough-')
  const band=mosaic(b,'montague-trim',704,164,(p,w,h)=>{
    frame(p,w,h,[[0,'#3d635f']])
    for(const v of [16,h-24]){p.fillStyle=straw;p.fillRect(0,v,w,9)}
    for(let i=0;i<11;i++){
      const u=(i+.5)*64
      diamond(p,u,82,32,49,'#c49757');diamond(p,u,82,19,33,umber)
      diamond(p,u,82,12,14,'#87a28d')
    }
  },7,'borough-')
  bays(1.524,(d,i,free,len)=>{
    const plain=(d-deck.d)*north>58.2
    if(!plain){
      face(band,d,2.064,len+.002,.349,.118)
      if(free&&(i%6+6)%6===0){
        box('base',d,2.057,.893,.491,.071,0x4b4636,.128)
        face(hall,d,2.057,.869,.467,.168)
      }
    }
    if(!free||i%3)return
    box('steel',d,.689,.056,1.747,.046,0x655649,.021)
    box('steel',d,2.438,.079,.296,.174,0x55554f,.186)
  })
  bays(pitch,(d,i,free)=>{
    if((d-deck.d)*north>58.2||!free)return
    if((i%3+3)%3===1)face(label,d,1.409,2.073,.527,.054)
  })
}

export function boroughWall(w:Wall){
  if(w.ctx.id==='423'&&!w.track){joralemon(w);return true}
  if(w.ctx.id==='R28'){court(w);return true}
  return false
}
