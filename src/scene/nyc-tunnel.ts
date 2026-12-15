// Local exceptions to the rectangular four-track box.
import {HALF,PI,random,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {chain,broadwayJoin,lexJoin,lexLevel,eighthEnd,ghost18,railElevation,splitStart,stubEnd,throat,trunk,fourWide,splitBroadway} from '../nyc-trackwork.ts'
import {trackOffsets} from '../union.ts'
import {ceramic} from './irt-surfaces.ts'
import {mortarLines} from './mortar-lines.ts'

const dark=0x292824,steel=0x52473b,old=0x473d34
const iGrid=(a:number,z:number,step:number,draw:(d:number,i:number)=>void)=>{
  for(let j=Math.ceil(a/step);j*step<z-1e-5;j++)draw(j*step,j)
}

// Hand-drawn fragments over the blue/green tablet and the violet/buff
// courses. Keep the abandoned stop unlit except for work lights, so the
// train's own passing lights reveal most of the old room.
function relic(b:Batch,index:number){
  const key='irt-18-st-'+index
  b.ownSign(key)
  if(b.kit.has(key))return key
  const tex=canvasMap(1024,512,(p,w,h)=>{
    const rand=random(1872+index*7)
    p.fillStyle='#6b644f';p.fillRect(0,0,w,h)
    for(let j=0;j<32;j++)for(let i=0;i<33;i++){
      const shade=90+rand()*42
      p.fillStyle='rgb('+shade+','+shade*.96+','+shade*.83+')'
      p.fillRect(i*32-16*(j%2),j*16,31,15)
    }
    p.fillStyle='#5d443a';p.fillRect(0,12,w,67)
    p.fillStyle='#856e45';p.fillRect(0,25,w,29)
    p.fillStyle='#393038';p.fillRect(0,61,w,11)
    p.fillStyle='#4b3a33';p.fillRect(0,396,w,116)
    if(index===0){
      p.fillStyle='#86704f';p.fillRect(264,73,501,125)
      p.fillStyle='#2c4652';p.fillRect(275,84,479,103)
      p.font='600 77px Georgia, serif';p.fillStyle='#ada487';p.textAlign='center'
      p.fillText('18ᵀᴴ ST',516,163)
    }else{
      p.fillStyle='#3d5244';p.fillRect(458,29,108,108)
      p.font='bold 70px Georgia,serif';p.fillStyle='#9c8b53';p.fillText('18',475,109)
    }
    const ink=['#84747e','#c5bfb0','#91513a','#515767','#68645f','#989f8b','#987046']
    for(let i=0;i<7;i++){
      p.save();p.translate(i*188-60,94+rand()*148+(index===0?63:0));p.rotate(rand()*.36-.18)
      p.scale(.72+rand()*.51,.5+rand()*.716)
      const contour=new Path2D([
        'M0 4L193 -21L146 71L215 151L25 229L-25 116L69 45Z M76 83L84 132L131 107Z',
        'M29 201Q-57 113 61 55Q63 -40 142 21Q246 3 187 134Q248 234 132 184Q80 233 29 201Z M78 158Q121 66 152 91Q133 136 78 158Z',
        'M9 96L-26 34L93 -12L66 68L190 -15L156 129L218 91L175 216L43 182L55 140L-16 173Z'
      ][(index+i)%3])
      p.lineJoin='round'
      for(const [width,color] of [[42,ink[(i+2)%7]],[27,'#19191c'],[19,'#ada169'],[11,'#232427']] as const){
        p.lineWidth=width;p.strokeStyle=color;p.stroke(contour)
      }
      p.fillStyle=ink[Math.floor(rand()*ink.length)];p.fill(contour,'evenodd')
      p.restore()
    }
    for(let i=0;i<16;i++){
      p.strokeStyle=rand()<.3?'#afa67a9f':'#1b161793';p.lineWidth=1+rand()*6
      p.beginPath()
      const x=rand()*w,y=rand()*h
      p.moveTo(x,y)
      for(let j=0;j<12;j++)p.lineTo(x+rand()*145,y+rand()*82)
      p.stroke()
    }
    for(let i=0;i<3500;i++){
      p.fillStyle=rand()>.82?'#e1d3c739':'#140e0c5c';p.fillRect(rand()*w,rand()*h,rand()*8,rand()*6)
    }
  })
  b.kit.sign(key,tex,.212)
  return key
}

function abandoned(b:Batch,a:number,z:number,roof:number,tracks:number[]){
  const c=b.course,f=1.015
  const start=Math.min(...ghost18.map(t=>chain(c,t))),end=start+ghost18[1]-ghost18[0]
  const count=15,pitch=(end-start)/count
  b.sweep('bed',a,z,[[tracks[3]-6,-.421],[tracks[0]+6,-.421]],0x494138,1.507)
  b.sweep('cement',a,z,[[tracks[3]-6,roof],[tracks[0]+6,roof]],dark,1.787)
  for(const s of [-1,1]){
    const rail=tracks[s>0?0:3],x=rail+s*1.524,wall=x+s*4.3
    b.sweep('cement',a,z,[[x,-.42,.3],[x,f-.155],[x-s*.02,f-.146],[x-s*.02,f],[wall,f,.24]],
      0x88725c,1.698,.91)
    b.sweep('liner',a,z,[[wall,f],[wall,roof]],0x544331,1.824)
    for(const y of [f+.133,roof-.64,roof-.424])
      b.sweep('column',a,z,[[wall-s*.092,y],[wall-s*.092,y+.094]],0x483d34,1,.95)
    for(let d=start,i=0;i<count;i++,d+=pitch){
      const mid=d+pitch/2
      if(mid>=a&&mid<z){
        b.face(relic(b,(i+(s<0?2:0))%4),mid,wall-s*.043,f+1.52,pitch+.14,2.953,-s*HALF)
        const rng=random(180+i+2*s)
        for(let j=0;j<18;j++){
          const span=rng()*.257
          b.box('bed',d+pitch*rng(),x+s*(.26+rng()*3.74),f+.023,span,.012+span*.149,.117,0x625448,rng()*PI)
        }
      }
      if(d<a||d>=z)continue
      const u=x+s*.97
      b.pole('column',d,u,(f+roof-.244)/2,.166,roof-f-.243,old)
      for(const [h,r] of [[f+.056,.227],[f+.13,.19],[roof-.431,.185],[roof-.342,.236]])
        b.pole('column',d,u,h,r,.085,dark)
      b.box('column',d,(wall+rail)/2,roof-.146,Math.abs(wall-rail),.295,.173,dark)
      if(i%7===3){
        b.box('column',d,wall-s*.676,roof-.489,.343,.295,.234,old)
        b.pole('light',d,wall-s*.676,roof-.774,.06,.309,0xd2a070)
        b.face('reflection',d,wall-s*.633,roof-.741,2.09,1.993,-s*HALF,0xe4a451)
      }
    }
    for(const d of [start,end])if(d>=a-.0001&&d<=z+.0001){
      b.box('cement',d,x+s*2.47,roof/2,3.833,roof,.126,0x5e574d)
    }
  }
  iGrid(a,z,1.524,(d,i)=>{
    for(let j=0;j<3;j++){
      const x=(tracks[j]+tracks[j+1])/2
      b.box('column',d,x,roof*.5,.254,roof+.406,.113,dark)
      if(i%3===0)b.box('column',d,x,roof-.16,3.93,.295,.154,old)
    }
  })
}

// A partition alongside the road tunnel on Park Avenue. Its faces
// follow the express tracks, which can be over 16 m apart in plan.
export function parkAvenue(b:Batch,a:number,z:number,roof:number){
  const c=b.course,u=trunk(c,(a+z)/2)
  if(!fourWide(c)||u<268||u>684)return
  for(const s of [-1,1]){
    const edge=(d:number)=>trackOffsets(c,d)[s>0?1:2]-s*2.128
    b.sweep('liner',a,z,[[0,-.88,.48],[0,roof]],0x8b8071,2.06,1,edge)
    for(const v of [.82,.936,1.052,1.241,2.818]){
      b.sweep('rubber',a,z,[[0,v-.054],[s*.088,v-.015],[s*.085,v+.047],[0,v+.062]],0x353133,1,.903,edge)
    }
    iGrid(a,z,4.572,(d,i)=>{
      const x=edge(d)
      b.box('column',d,x+s*.073,roof*.5,.146,roof,.19,0x39312e)
      if(i%5===0){
        b.box('steel',d,x+s*.139,2.663,.271,.248,.171,steel)
        b.box('light',d,x+s*.245,2.539,.109,.163,.149,0xf9d193)
      }
    })
  }
  for(const end of [268,684]){
    const d=chain(c,end)
    if(d<a-.001||d>z+.001)continue
    const rails=trackOffsets(c,d),x=(rails[1]+rails[2])/2
    b.box('liner',d,x,roof/2,rails[1]-rails[2]-4.251,roof+.83,.251,0x5d564b)
    for(const v of [1.08,1.346,1.614])b.box('paint',d,x,v,.255,.159,.301,0xd1a335)
  }
}

// The bridge pair dives under Broadway. The local pair is outside the
// ramp. Build a separate floor and roof for each so the lower tracks
// cannot poke through the upper invert, whichever service is selected.
function broadwayDive(b:Batch,a:number,z:number,roof:number,rails:number[]){
  const c=b.course,steel=0x403732
  const wall=2.358
  for(const [first,last] of [[0,0],[1,2],[3,3]]){
    const r=rails[first]+(first===0?wall:1.93),l=rails[last]-(last===3?wall:1.93)
    b.grade(d=>railElevation(c,d,first,(a+z)/2),()=>{
      b.sweep('bed',a,z,[[l,-.441],[r,-.441]],0x49443a,1.872,1.25)
      b.sweep('liner',a,z,[[l,roof,.52],[r,roof]],0x776d62,1.882,1.25)
      for(const s of [-1,1]){
        const x=s>0?r:l
        const exterior=first===0&&s>0||first===3&&s<0
        if(exterior||first===1){
          b.sweep('cement',a,z,[[x,-.53,.45],[x,roof]],exterior?0x7e776e:0x635d53,1.836,1)
          for(const v of [.56,.744,1.236,1.387,1.533,3.2])
            b.sweep('rubber',a,z,[[x-s*.033,v],[x-s*.115,v+.056],[x-s*.03,v+.101]],0x362f29,1,1)
          iGrid(a,z,7.5,(d,i)=>{
            b.box('steel',d,x-s*.097,2.5,.161,.253,.145,steel)
            b.box('lamp',d,x-s*.175,2.5,.059,.12,.132,i%2?0xd6ddf1:0xf5d59e)
          })
        }else b.sweep('liner',a,z,[[x-s*.014,-.49],[x-s*.014,roof]],0x6f665c,2,1)
      }
      iGrid(a,z,4.572,d=>{
        b.box('column',d,(l+r)/2,roof-.148,r-l,.296,.107,old)
        if(first===1)b.box('column',d,(l+r)/2,roof/2-.165,.189,roof,.153,steel)
      })
    })
  }
  const end=chain(c,throat)
  if(end<a-.001||end>z+.001)return
  // Only close off the diverging, unmodelled branch, below / above
  // the through level. No black cap spans the train's own route.
  const u=end-c.dir*.02
  if(c.line.code==='NYCN'||c.line.code==='NYCQ'){
    for(const x of [rails[0],rails[3]])b.box('gloom',u,x,roof/2+railElevation(c,u,0),4.29,roof+1,.12)
  }else{
    const x=(rails[1]+rails[2])/2
    b.box('gloom',u,x,roof/2+railElevation(c,u,1),7.72,roof+1,.12)
  }
}

// The express pair rises between the two locals north of Grand Central.
// The central tunnel roof gives way to a single room once the outer rails
// are far enough apart. Nothing spans the mouth of either running line.
function lexingtonApproach(b:Batch,a:number,z:number,roof:number){
  const c=b.course,mid=(a+z)/2,st=c.nearestScenery(mid)
  const at=(i:number)=>(d:number)=>trackOffsets(c,d,st,mid)[i]
  const upper=(d:number)=>railElevation(c,d,0,mid)
  const lower=(d:number)=>railElevation(c,d,1,mid)
  const maxHeight=7.21
  b.grade(upper,()=>{
    b.sweep('liner',a,z,[[-38,roof],[19,roof]],0x51493f,2,.88)
    for(const [i,s] of [[0,1],[3,-1]]){
      const wall=s*2.4
      b.sweep('cement',a,z,[[wall,-.42,.56],[wall,1.32],[wall,roof-.42],[wall-s*.386,roof,.47]],
        0x746d61,1.66,1,at(i))
      b.sweep('bed',a,z,[[-s*1.927,-.398],[wall,-.398]],0x5e5144,1.85,1,at(i))
      b.sweep('liner',a,z,[[-s*1.932,-maxHeight],[-s*1.932,-.403],[s*1.93,-.403]],0x423c38,1.445,1,at(i))
      for(const v of [.78,.928,1.73,1.854,2.006,2.16])
        b.sweep('rubber',a,z,[[wall,v-.052],[wall-s*.124,v],[wall,v+.052]],0x302c29,.773,1.45,at(i))
    }
    iGrid(a,z,4.572,(d,i)=>{
      const q=trackOffsets(c,d,st,mid),left=q[3]-2.35,right=q[0]+2.35
      b.box('column',d,(left+right)*.5,roof-.18,right-left,.35,.086,old)
      for(const j of [0,2]){
        const x=(q[j]+q[j+1])/2
        const h=roof+upper(d)-lower(d)
        b.box('column',d,x,roof-h/2-.21,.247,h+.13,.092,old)
        for(const k of [-1,1])b.box('column',d,x+k*.135,roof-h/2-.21,.044,h+.13,.288,dark)
      }
      if(i%2===0)b.box('lamp',d,(i%4===0?right-.226:left+.226),2.54,.099,.106,1.21,0xffe5c2)
    })
  })
  b.grade(lower,()=>{
    const middle=(c.line.code==='NYC4'||c.line.code==='NYC5')?-1.93:-5.79
    b.sweep('bed',a,z,[[-35,-.412],[19,-.412]],0x564942,1.84)
    iGrid(a,z,4.572,(d,i)=>{
      b.box('column',d,middle,roof/2-.14,.245,roof+.38,.089,dark)
      b.box('steel',d,middle,roof/2-.14,.074,roof+.38,.252,old)
      if(i%2===0){
        b.box('column',d,middle,2.55,.45,.14,.96,0x756b55)
        for(const k of [-1,1])b.box('lamp',d,middle+k*.242,2.55,.084,.067,.815,0xfff3d7)
      }
    })
    const gate=chain(c,lexJoin)
    if(gate>=a-.001&&gate<=z+.001){
      b.box('cement',gate,middle,roof+1.01,7.71,2.37,.31,0x6b6154)
      b.box('column',gate,middle,roof-.099,7.799,.19,.413,old)
    }
  })
}

function broadwayFork(b:Batch,a:number,z:number,roof:number){
  const d=chain(b.course,broadwayJoin)
  if(d<a||d>=z)return
  const x=-5.79
  // The Broadway express tracks continue away from the sharp 60 St curve.
  // A recessed opening closes the far sightline into the other branch.
  const k=b.course.dir
  const end=d-k*21
  b.box('liner',end,x,roof*.48,7.47,roof+.85,.28,0x0d0e0d)
  for(const s of [-1,1]){
    const side=x+s*3.8
    const lo=Math.min(d,end),hi=Math.max(d,end)
    b.sweep('liner',lo,hi,[[side,-.436],[side,roof]],0x39332f,1.54,1)
    b.box('column',d,side,roof/2,.197,roof,.335,steel)
    b.box('lamp',d,side-s*.149,2.56,.083,.076,.772,0xf2e2c5)
    for(const r of [-.7515,.7515]){
      const t=x+s*1.93+r
      b.sweep('steel',lo,hi,[[t-.045,-.14],[t-.035,0],[t+.035,0],[t+.045,-.14]],0x76685a,1,.768)
    }
  }
  b.box('column',d,x,roof-.139,7.71,.246,.523,old)
}

export function specialTunnel(b:Batch,a:number,z:number,roof:number){
  const c=b.course,d=(a+z)/2,u=trunk(c,d)
  const st=c.nearestScenery(d)
  if(st.nyc?.id==='D18'||st.nyc?.id==='D19'){
    const next=c.scenery[c.scenery.indexOf(st)+(d>st.d?1:-1)]
    if(next?.nyc?.id==='D18'||next?.nyc?.id==='D19'){
      // Follow the central PATH reserve behind the platform walls. The
      // outside tunnel walls, slabs and cable trays remain continuous.
      for(const k of [-1,1]){
        const edge=(v:number)=>{
          const width=-trackOffsets(c,v,st,d)[1]
          const gap=14.646+(13.244-14.646)*(width-19.34)/(24.76-19.34)
          return (k*gap-width)/2
        }
        b.sweep('liner',a,z,[[0,-.422,.42],[0,1.721],[0,roof-.172,.84],[k*.189,roof,.57]],
          0x575551,1.8288,1.52,edge)
        for(const v of [.627,.919,1.24])
          b.sweep('rubber',a,z,[[.016*k,v-.063],[.128*k,v],[.041*k,v+.063]],0x282827,.794,1.41,edge)
        iGrid(a,z,4.572,p=>b.box('steel',p,edge(p)+k*.029,1.04,.059,1.072,.092,0x393330))
      }
    }
  }
  if(fourWide(c)&&u>lexJoin&&u<lexLevel){
    lexingtonApproach(b,a,z,roof);return true
  }
  if(splitBroadway(c)&&c.line.code!=='NYCQ')broadwayFork(b,a,z,roof)
  if(fourWide(c)&&u>ghost18[0]&&u<ghost18[1]){
    abandoned(b,a,z,roof,trackOffsets(c,d));return true
  }
  if(splitBroadway(c)&&u>splitStart&&u<throat){
    broadwayDive(b,a,z,roof,trackOffsets(c,d));return true
  }
  return false
}

// The two non-revenue tracks at the upper Canal Street station start at
// buffers facing City Hall. The red lamps are on the ends of the tracks.
export function canalStops(b:Batch,rails:number[],a:number,z:number,f:number,y:number){
  const c=b.course,d=chain(c,stubEnd),k=c.dir
  const mid=(rails[1]+rails[2])/2
  const start=k===1?a:d-.35,end=k===1?d+.35:z
  b.sweep('liner',start,end,[[mid-3.58,-.386],[mid-3.58,f-.22],[mid+3.58,f-.22],[mid+3.58,-.386]],0x6c665f,1.6,.8)
  for(const x of [rails[1],rails[2]]){
    b.box('cement',d-k*.3,x,.214,3.54,1.121,.524,0x6e6860)
    for(const side of [-1,1]){
      const u=x+side*.747
      b.box('column',d+k*.886,u,.132,.164,.276,1.74,steel)
      b.rod('column',b.coord(d+k*.24,u,.212),b.coord(d+k*.74,u,.944),.102,old,.123)
      b.rod('column',b.coord(d+k*1.503,u,.212),b.coord(d+k*.788,u,.944),.102,old,.123)
      for(let j=0;j<6;j++)b.box('steel',d+k*(.2+j*.27),u,.266,.207,.055,.09,0x896745)
    }
    b.box('column',d+k*.731,x,.956,2.3,.359,.305,0x913025)
    b.box('paint',d+k*.901,x,.968,.714,.312,.093,0xce4024)
    b.pole('steel',d-k*.328,x,1.171,.044,2.353,steel)
    b.box('rubber',d-k*.328,x,2.026,.27,.456,.242,dark)
    for(const v of [1.926,2.124])b.box('red',d-k*.201,x,v,.133,.131,.025,0xe51119)
  }
  iGrid(start,end,4.572,d=>{
    b.box('column',d,mid,(y+f)/2,.373,y-f,.308,steel)
  })
}


// Two stub tracks end against the west wall. Yellow beam stops, the tiled
// end return and a centre recess are visible ahead of an arriving L.
export function eighthAvenueStops(b:Batch,rails:number[],f:number,roof:number){
  const d=chain(b.course,eighthEnd),k=b.course.dir
  const tile=ceramic(b,'square'),mortar=mortarLines(b)
  for(const [i,x] of rails.entries()){
    const s=i?-1:1,wall=d-k*1.68
    b.box('base',wall,x+s*.38,roof*.5,4.238,roof+.888,.261,0xf8f6f2)
    for(let j=1;j<32;j++)b.box(mortar,wall+k*.133,x+s*.38,j*.1524,4.23,.004,.006,0xb2aaa4)
    for(let j=-13;j<=13;j++)b.box(mortar,wall+k*.133,x+s*.38+j*.1524,roof/2,.004,roof,.006,0xb2aaa4)
    for(const h of [.21,roof-.211])b.box('column',wall+k*.173,x+s*.38,h,4.21,.17,.147,dark)
    const side=x+s*2.11
    b.sweep(tile,Math.min(d,wall),Math.max(d,wall),[[side,.21],[side,roof]],0xeee9dc,1.2192)
    for(const r of [-1,1]){
      const u=x+r*.747
      b.box('column',d+k*.944,u,.126,.211,.253,2.26,steel)
      b.rod('column',b.coord(d+k*.051,u,.149),b.coord(d+k*.878,u,.948),.12,0x927334,.178)
      b.rod('column',b.coord(d+k*1.875,u,.145),b.coord(d+k*.926,u,.958),.123,0xc89433,.185)
      for(let j=0;j<6;j++)b.box('steel',d+k*(.18+j*.305),u,.245,.227,.054,.077,old)
    }
    for(const h of [.68,.843,1.016,1.168])b.box('column',d+k*.988,x,h,2.612,.163,.322,h===1.168?0xf9c82a:0xe6a51f)
    b.box('steel',d+k*.985,x,1.277,2.617,.059,.389,0x705732)
    for(const r of [-1,1])for(const h of [.81,1.129])
      b.box('steel',d+k*1.158,x+r*.77,h,.081,.074,.036,steel)
    b.pole('column',d-k*.464,x,1.42,.064,2.87,old)
    b.box('rubber',d-k*.51,x,2.067,.417,.842,.24,dark)
    for(const h of [1.891,2.232]){
      b.box('red',d-k*.377,x,h,.196,.196,.043,0xd72b1a)
      b.box('steel',d-k*.318,x,h+.124,.336,.037,.197,old)
    }
    b.box('column',d-k*1.196,x,roof-.49,2.682,.134,.167,old)
    b.box('lamp',d-k*1.196,x,roof-.587,2.576,.067,.124,0xfff4de)
    b.box('paint',wall+k*.184,x-s*1.444,f+.447,.22,1.171,.138,0x745752)
  }
}
