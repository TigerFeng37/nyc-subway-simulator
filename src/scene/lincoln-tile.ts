// Later 66 Street work used new, historically styled reliefs. The north
// extension at 50 Street has a visibly different blue tile and block trim.
import {PI} from './geometry.ts'
import {type BayContext} from './nyc-bay.ts'
import {type Wall} from './atlas-wall.ts'
import {porcelain} from './bmt-ceramic.ts'
import {plate} from './union-signs.ts'
import {label} from './nyc-sign-graphics.ts'
import {mural} from './lincoln-murals.ts'
import {cornice,field,seal,tablet} from './lincoln-glaze.ts'
import {pitch,stage} from './lincoln-plan.ts'

const half=pitch/2
const performance=[-13,-11,-10,-8,-6,-4,-2,1,3,14,16]
const ochre=0xc7a368,teal=0x426455,slate=0x52627b,pale=0xf8f4e9
const old50=(i:number)=>i<3&&i>=-16
const plain66=(i:number)=>i===5||i===10||i===13||i===16

export function lincolnCore(id:string,north:number){
  if(id===stage)return north> -49&&north<67
  if(id==='126')return north> -73&&north<14
}

function panel(w:Wall,d:number,i:number,wide:number,old:boolean){
  const {ctx:{b,id,deck,f},box,face,s,x,illumination}=w
  const lc=id===stage
  const full=wide>pitch-.019,center=wide>.93
  const modern=!old&&!lc
  // Move the first shadow-play panel to either side of the 50 St
  // gates. Keep both older 50th St tablets in the original portion.
  const art=lc?performance.indexOf(i):i===(deck.uptown?-8:-7)?0:
    i===(deck.uptown?0:-2)?1:-1
  const sheet=lc?field(b,'opal'):porcelain(b,true)
  const panelWidth=wide-.997,frame=lc?.131:.107
  const bottom=.823,top=3.018,height=top-bottom
  const name=lc?i%5===0||i===-12||i===-1||i===6||i===11:modern?i%4===0:i===-5
  const sparse=modern&&(i%4===2||i%4===3)
  if(center&&!sparse&&panelWidth>.41){
    const border=lc?ochre:slate
    box('base',d,(top+bottom)/2,panelWidth+2*frame,height+.203,.034,border,.041)
    // The field sits flush with the edge bands on the real wall.
    if(art>=0&&full){
      face(mural(b,lc,art+(deck.uptown?0:2)),d,(bottom+top)/2,panelWidth,height,.068)
    }else{
      const u=x+s*.066
      b.sweep(sheet,d-panelWidth/2,d+panelWidth/2,
        [[u,f+bottom,.84],[u,f+1.631,1.055],[u,f+top,.958]],pale,lc?1.479:1.829,.795,undefined,illumination)
      if(lc)box('base',d,1.657,panelWidth,.038,.014,0xc38932,.073)
      if(full&&name){
        const recent=lc?!plain66(i):modern
        const width=lc?2.164:modern?1.895:1.718,h=width*(recent?.348:.311)
        if(!modern){
          box('base',d,top-h/2,width+.067,h+.032,.074,lc?0x84452f:teal,.094)
          box('paint',d,top-h-.014,width+.043,.045,.087,lc?0xa8633a:teal,.098)
        }
        face(tablet(b,lc,recent),d,top-h/2,width,h,modern?.076:.137)
      }else if(full&&(i%5===2||i%5===-3)&&art<0)w.name(d,2.206,2.723)
    }
  }else if(sparse&&full&&(i===6||i===11||i===15)){
    box('steel',d,1.184,1.087,2.379,.062,0x484641,.047)
    box('paint',d,1.169,.958,2.324,.049,0xb1aa97,.102)
    box('rubber',d,1.557,.627,.39,.018,0x2a2927,.135)
    for(let j=0;j<6;j++)box('steel',d,1.404+j*.063,.671,.026,.021,0x807d73,.147)
    box('chrome',d+.343,.999,.057,.248,.037,0xe2e2df,.153)
    const key=plate(b,'lincoln-restricted',337,103,(p,w,h)=>{
      p.fillStyle='#181818';p.fillRect(0,0,w,h)
      label(p,'Restricted area',168,51,42,311,'#fff','center')
    })
    face(key,d,1.967,.536,.162,.137)
  }
  if(!modern){
    const key=cornice(b,lc)
    const count=Math.max(1,Math.round(wide/1.142))
    for(let j=0;j<count;j++)face(key,d+wide*((j+.5)/count-.5),3.172,wide/count,.298,.089)
  }else if(!sparse&&full){
    box('base',d,2.924,wide,.079,.017,slate,.066)
  }
}

function badge(w:Wall,v:number,i:number){
  const {ctx:{b,id},box,face}=w,lc=id===stage
  const modern=!lc&&!old50(i),high=modern?.719:.874
  const height=modern?2.794:2.892
  if(modern&&i%4===3)return
  // The plain pre-Lincoln Center plaques remain around the entrances.
  const recent=lc?!plain66(i):modern
  const tone=lc?0xa85c3d:teal
  box('base',v,height,high+.025,high+.027,.105,tone,.145)
  face(seal(b,lc,recent),v,height,high,high,.201)
  if(modern)return
  for(const k of [-1,1]){
    box('paint',v+k*(high/2+.012),height,.031,high+.038,.105,tone,.166)
    box('paint',v,height+k*(high/2+.004),high+.061,.032,.118,tone,.162)
  }
}

export function lincolnWall(w:Wall){
  const {a,z,bays,x,ctx:{b,f,y,id,deck,north},illumination}=w
  const lc=id===stage
  const body=field(b,'norman')
  b.sweep(body,a,z,[[x,f,.683],[x,f+.846,.922],[x,f+2.211,1.062],[x,y,.826]],
    lc?0xfff3e9:0xf6f1e8,1.524,1.524,undefined,illumination)
  w.line(0,.089,0x373432,.042)
  w.line(3.341,y-f,0xaaa397,.067,'cement')
  bays(pitch,(d,i,_free,width)=>{
    const old=lc||old50(i)
    panel(w,d,i,width,old)
    if(old){
      for(const h of [3.025,3.324])w.box('paint',d,h,width,.043,.045,lc?0xac6945:teal,.109)
      w.box('base',d,3.173,width,.321,.056,lc?0x74412c:teal,.053)
    }
  })
  for(let i=-18;i<=18;i++){
    const d=deck.d+north*i*pitch
    if(d>a+.519&&d<z-.519)badge(w,d,i)
  }
}

export function lincolnDetails(ctx:BayContext){
  const {b,id,deck:{left,right,inward,a,z,d},north,y}=ctx
  const lc=id===stage,rear=inward>0?right:left
  const x=rear-inward*1.586
  const edge=inward>0?left:right
  const length=Math.abs(rear-edge)-2.451
  // The 1990s restoration left ornate plaster around the old covered
  // lamp sockets. Long fluorescent cases run across rather than down
  // the platform. The extension at 50 Street has exposed services.
  const rib=lc?cornice(b,true,true):''
  for(let i=-18;i<=18;i++){
    const v=d+i*pitch*north
    if(v<a+.491||v>z-.491)continue
    const extended=!lc&&i>=3
    if(lc&&i>-11&&i<15){
      const mid=rear-inward*length/2
      b.box('cement',v,mid,y-.251,length,.078,.355,0xe4d8c2)
      const count=Math.ceil(length/1.268)
      for(let j=0;j<count;j++){
        const u=rear-inward*(j+.5)*length/count
        b.face(rib,v,u,y-.295,length/count,.31,0,0xeadcc2,PI/2)
      }
      for(const k of [-1,1])b.box('column',v+k*.152,mid,y-.288,length,.048,.052,0xd4c7af)
      const at=v+half*north
      b.box('paint',at,x,y-.169,.53,.143,.514,0xc9bda5)
      b.pole('paint',at,x,y-.257,.238,.059,0xe9dcba)
      b.pole('base',at,x,y-.303,.144,.044,0xaf9f83)
      b.pole('paint',at,x,y-.333,.093,.027,0x786454)
    }
    if(extended){
      for(const [u,rad] of [[.29,.091],[.548,.097],[.828,.136]]){
        b.pipe('column',v-half,v+half,rear-inward*u,y-.399,rad,0x736c61)
        b.pipe('steel',v-.054,v+.054,rear-inward*u,y-.399,rad+.027,0x837867)
      }
      continue
    }
    const mid=(edge+rear)/2+.579*inward
    for(const n of [0,1]){
      const at=v+n*north*half
      if(at<a+.33||at>z-.33)continue
      const span=lc?2.154:1.687
      b.box('column',at,mid,y-.427,span+.117,.128,.249,0x615b4f)
      for(const k of [-1,1]){
        b.box('steel',at,mid+k*span*.363,y-.265,.032,.343,.03,0x625b50)
        b.box('strip',at+.055*k,mid,y-.513,span,.036,.086,0xfff9ef)
      }
    }
  }
}
