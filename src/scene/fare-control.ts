import {clamp} from '../lines.ts'
import {registerAlcove} from './union-gallery-layout.ts'
import {HALF,type Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {ceramic} from './irt-surfaces.ts'
import {controlEntry,exitSign,label,plate} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {atlasStops} from '../nyc-atlas.ts'
import {bulletsOf,displayedRoutes} from './nyc-sign-atlas.ts'
import {serviceInfo} from './nyc-sign-content.ts'

export type FareHall={
  passage?:boolean
  a:number;z:number;x:number;s:number;street:string;lift?:string;upper?:boolean
  lanes?:number;highExit?:boolean|'paired';levelExit?:boolean;modern?:boolean;openRear?:boolean
  // A staffed wide gate can lead to an accessible street landing.
  wideGate?:(ctx:BayContext,a:number,z:number,x:number,s:number,panel:string)=>void
  gateBank?:(ctx:BayContext,lo:number,hi:number,hall:number,s:number,panel:string)=>void
}
const steel=0xbdbdb6,black=0x181c20,ink=0x292e30,stile=0x444643,gate=0x374544
const aluminium=0x898d8d,lit=0xe8f5fa

function decals(b:Batch){
  const panel=plate(b,'nyc-gate-screen',160,210,(p,w,h)=>{
    p.fillStyle='#151d23';p.fillRect(0,0,w,h)
    label(p,'OMNY',80,33,31,120,'#fbf8ec','center')
    for(let i=0;i<4;i++){
      p.strokeStyle='#68e9c0';p.lineWidth=5
      p.beginPath();p.arc(41,95,25+i*15,-.65,.65);p.stroke()
    }
    label(p,'Tap here',80,163,23,120,'#dde7ec','center')
  })
  const emergency=plate(b,'nyc-emergency-exit',500,210,(p,w,h)=>{
    p.fillStyle='#9f2720';p.fillRect(0,0,w,h)
    label(p,'Emergency Exit',250,42,53,463,'#fff','center')
    p.fillStyle='#f8f2e5';p.fillRect(0,81,w,7)
    label(p,'Push bar to open',250,119,41,460,'#fff','center')
    label(p,'Alarm will sound',250,169,36,409,'#fff','center')
  })
  const caution=plate(b,'nyc-fast-gate',448,212,(p,w,h)=>{
    p.fillStyle='#eda624';p.fillRect(0,0,w,h)
    label(p,'CAUTION',224,43,62,396,'#272421','center')
    label(p,'Please proceed quickly',224,116,31,417,'#272421','center')
    label(p,'through gate',224,158,31,340,'#272421','center')
  })
  return {panel,emergency,caution}
}

// The paid area opens into a recessed hall. The gates stand a step back
// from the wall. The stair in the unpaid area disappears behind a riser.
export function fareControl(ctx:BayContext,{a,z,x:entrance,s,street,lift,upper,lanes,highExit,levelExit,gateBank,wideGate,
  modern=ctx.id==='634'&&!!lift,openRear=false}:FareHall){
  const {id,b}=ctx
  const raised=id==='630'&&street.startsWith('51')
  const height=raised?1.127:0,run=raised?2.016:0
  const x=entrance-s*run,y=ctx.y+height,f=ctx.f+height
  const h=y-f,w=z-a,mid=(a+z)/2,depth=6.12
  if(id!=='635'&&!upper){
    registerAlcove(b,{a,z,l:entrance+s*.94,r:x-s*.936},
      raised?u=>height*clamp(s*(entrance-u)/run,0,1):undefined)
  }
  if(raised){
    // At 51 Street the gate array sits above the platform. Broad steps
    // and return rails connect the paid mezzanine and the local trains.
    const center=(entrance+x)/2
    for(let j=0;j<7;j++){
      const u=entrance-s*(j+.5)*.288,v=ctx.f+height*(j+1)/7
      b.box('cement',mid,u,v-.084,.292,.168,w,0x948d84)
      b.box('steel',mid,u+s*.121,v-.012,.047,.027,w,steel)
      for(const k of [.051,.092])b.box('base',mid,u+s*k,v+.004,.014,.008,w,ink)
      if(!j||j===6)b.box('paint',mid,u-s*.012,v+.004,.046,.008,w,0xe5ad3a)
    }
    for(let j=0;j<=6;j++){
      const d=a+.143+(w-.286)*j/6
      const p=(t:number,h:number)=>b.coord(d,entrance-s*run*t,ctx.f+height*t+h)
      for(const t of [0,.5,1]){
        b.rod('steel',p(t,0),p(t,1.02),.032,steel)
        b.rod('chrome',p(t,.079),p(t,.146),.055,aluminium)
      }
      for(const h of [.56,1.02])b.rod('chrome',p(0,h),p(1,h),.026,steel)
      for(const t of [0,1]){
        const end=b.coord(d,entrance-s*(run*t+(t?.2:-.2)),ctx.f+t*height+1.02)
        b.rod('chrome',p(t,1.02),end,.027,steel)
      }
      ctx.blocks.push({a:d-.053,z:d+.053,l:Math.min(x,entrance)-.2,r:Math.max(x,entrance)+.2})
    }
    for(const d of [a,z])b.box('base',d,center,(ctx.f+y)/2,run,y-ctx.f,.14,0xc0ad91)
    b.box('cement',mid,center,y+.038,run,.076,w,0xa79c8b)
    b.box('column',mid,entrance,(ctx.y+y)/2,.263,height,w,0x7d7060)
  }
  const hall=x-s*1.52,back=x-s*depth
  const {panel,emergency,caution}=decals(b)
  const plaster=ceramic(b,id==='631'||id==='635'?'square':'subway')
  const light=y-.254
  b.sweep(ceramic(b,'granite'),a,z,[[x+s*.012,f-.001],[x-s*3,f,1.15],[back,f,.6]],0xb0aca0,1.2192,.7)
  b.sweep('cement',a,z,[[x+s*.025,y,.5],[back,y]],0xb7b5ae,2,1)
  if(!openRear){
    b.sweep(plaster,a,z,[[back,f,.47],[back,f+1,1.1],[back,y,.64]],0xedeae0,1.2192,.7)
    for(const [v,t,color] of [[.16,.31,0x574f43],[2.13,.108,0x2d534c],[2.25,.046,0xa4875e]]){
      b.sweep('paint',a,z,[[back+s*.028,f+v-t/2],[back+s*.028,f+v+t/2]],color)
    }
  }
  for(const d of [a,z]){
    b.box('base',d,(x+back)/2,(f+y)/2,depth+.1,h,.128,0xc0baac)
    b.box('column',d,x,(f+y)/2,.255,h,.229,gate)
    b.box('steel',d,x,f+.168,.306,.336,.286,aluminium)
    for(const v of [.48,1.22,1.88])b.box('paint',d,hall,f+v,.142,.05,.164,ink)
  }
  for(let i=0;i<2;i++){
    const u=x-s*(.91+3.04*i)
    b.sweep('column',a,z,[[u-.14,light+.154],[u-.14,light],[u+.14,light],[u+.14,light+.154]],stile)
    for(let first=a+.09;first<z-.12;first+=1.524){
      const len=Math.min(z-.08-first,1.524)
      b.box('lamp',first+len*.5,u,light-.027,.183,.051,len-.03,i?0xfff6dc:lit)
    }
  }
  // Escape gate and fixed pickets frame the moving heads. Keep the
  // wider wheelchair lane at the end of the pilot installation on 23 St.
  const pitch=modern?1.023:.872
  // A high-entry gate may be the only paid entrance at a narrow side exit.
  const count=lanes===0&&highExit?0:Math.max(2,Math.min(lanes??(modern?6:5),Math.floor((w-2.68)/pitch)))
  const paired=highExit==='paired'&&w>4.06+count*pitch
  const low=mid-count*pitch/2+(highExit?.024:.24)-(paired?.614:0),hi=low+count*pitch
  const bars=(start:number,end:number,isDoor=false)=>{
    const width=end-start,center=(start+end)/2
    const ht=isDoor?2.053:Math.min(2.377,h-.17)
    if(width<.06)return
    const num=Math.round(width/.115)
    for(let j=0;j<=num;j++){
      const end=j===num||!j
      b.box('column',start+j*width/num,hall,f+ht/2,end?.076:.028,ht,end?.074:.029,gate)
    }
    for(const height of [.078,.214,ht-.188,ht-.033])
      b.box('column',center,hall,f+height,.059,.062,width+.045,gate)
    if(isDoor){
      b.box('paint',center,hall+s*.066,f+1.008,.13,.091,width-.153,0xe4ae34)
      b.box('steel',center,hall+s*.031,f+1.589,.036,.27,.603,aluminium)
      b.face(emergency,center,hall+s*.054,f+1.589,.59,.248,s*HALF)
      for(const k of [-1,1])b.box('steel',center+k*.367,hall+s*.068,f+1,.111,.19,.102,steel)
    }
  }
  bars(a,low-1.24)
  if(wideGate)wideGate(ctx,low-1.24,low-.114,hall,s,panel)
  else bars(low-1.24,low-.114,true)
  const rotor=(center:number)=>{
    // Place the floor flange and top drive inside the fixed picket cage.
    b.pole('steel',center,hall,f+1.11,.057,2.22,aluminium)
    for(const y of [.063,2.204]){
      b.pole('column',center,hall,f+y,.122,.118,gate)
      b.box('column',center,hall,f+y,1.132,.123,1.144,gate)
    }
    for(let j=0;j<12;j++){
      const angle=Math.PI*(.5+j/11)
      b.pole('column',center+.523*Math.cos(angle),hall+.523*Math.sin(angle),f+1.135,.019,2.11,gate)
      const h=f+.22+j*.158
      for(let k=0;k<3;k++){
        const theta=k*2*Math.PI/3
        b.rod('chrome',b.coord(center,hall,h),b.coord(center+.464*Math.cos(theta),hall+.464*Math.sin(theta),h),.019,steel)
      }
    }
  }
  if(highExit&&z-hi>1.274){
    const center=hi+.716
    rotor(center)
    // Some part-time entrances use two adjoining cages.
    if(paired)rotor(center+1.228)
    bars(center+.577+(paired?1.228:0),z)
  }else bars(hi+.117,z)
  const reader=(d:number,u:number,v:number)=>{
    b.box('rubber',d,u,f+v,.138,.236,.188,black)
    b.face(panel,d,u+s*.072,f+v,.14,.18,s*HALF)
    b.box('light',d,u+s*.075,f+v+.107,.014,.01,.137,0x69d2b6)
  }
  if(gateBank)gateBank(ctx,low,hi,hall,s,panel)
  else for(let i=0;i<=count;i++){
    const d=low+i*pitch
    b.face('shadow',d,hall,f+.007,.908,1.811,0,0xffffff,-HALF)
    b.box('steel',d,hall,f+.08,1.314,.142,.245,aluminium)
    b.box('steel',d,hall,f+.516,1.211,.913,.212,steel)
    b.box('paint',d,hall,f+1.006,1.29,.114,.235,modern?0x2a3034:aluminium)
    b.box('chrome',d,hall,f+.882,1.244,.021,.224,steel)
    if(modern){
      b.box('steel',d,hall-s*.191,f+1.423,.34,1.438,.156,steel)
      b.box('rubber',d,hall+s*.009,f+1.547,.054,.268,.144,black)
      for(const k of [-1,1])b.box('light',d+k*.024,hall+s*.039,f+1.521,.011,.019,.065,0x23f18d,0,k*.674)
      b.box('light',d,hall+s*.039,f+1.58,.01,.102,.016,0x23f18d)
      reader(d,hall+s*.611,1.045)
      if(i){
        const dl=d-pitch/2
        for(const k of [-1,1]){
          const leaf=dl+k*pitch*.214
          b.box('glass',leaf,hall,f+1.035,.033,1.919,pitch*.417,0xe5faff)
          for(const v of [.274,1.091,1.825])
            b.box('paint',leaf,hall+s*.021,f+v,.009,.016,.333,0xb4c8cc)
        }
        b.face(caution,dl+.217,hall+s*.032,f+1.421,.291,.138,s*HALF)
      }
    }else{
      reader(d,hall-s*.437,1.158)
      if(!i)continue
      // The three 120 degree arms are inclined out of the pedestal.
      b.box('rubber',d-.123,hall,f+.819,.36,.23,.166,black)
      for(let j=0;j<3;j++){
        const angle=2*Math.PI*j/3
        b.rod('chrome',b.coord(d-.18,hall,f+.819),
          b.coord(d-.519-.208*Math.cos(angle),hall+.386*Math.sin(angle),f+.545+.274*Math.cos(angle)),.025,steel)
      }
      b.box('rubber',d,hall+s*.612,f+.804,.052,.157,.16,ink)
      b.box('strip',d,hall+s*.64,f+.804,.01,.016,.082,0x50bf82)
    }
  }

  const plan=ctx.deck.panels.plan
  const all=!!upper||ctx.deck.island||id==='635'||id==='901'||id==='902'
  const transfer:Record<string,string>={'635':'456LNQRW','901':'S4567','902':'NQRWS1237'}
  const routes=transfer[id]??(plan&&!all?displayedRoutes(plan):atlasStops[id].routes).join('')
  const direction=all?'':plan?.edges[0].heading??serviceInfo(id,ctx.deck.uptown)[0].via.split(/ via|\|Local/)[0]
  const feet=bulletsOf(routes).length>6?10:7
  const sign=exitSign(b,street,feet),entry=controlEntry(b,routes,direction,feet)
  const boardY=f+Math.min(h-.353,2.436),boardX=x-s*.314,boardWidth=feet*.3048
  b.box('column',mid,boardX,boardY,.042,.358,boardWidth+.012,black)
  for(const k of [-1,1]){
    b.face(k===s?sign:entry,mid,boardX+k*.025,boardY,boardWidth,.346,k*HALF)
    b.box('column',mid+k*.762,boardX,(boardY+y)/2,.0254,y-boardY,.0254,black)
  }
  const stairsAt=a+1.62
  if(levelExit||openRear)return
  for(let i=0;i<15;i++){
    const u=hall-s*(.975+i*.251),v=f+.164*(i+1)
    b.box('base',stairsAt,u,v-.083,.277,.166,2.148,0x95938e)
    b.box('steel',stairsAt,u+s*.119,v-.014,.056,.038,2.151,steel)
    if(i===0||i===14)b.box('paint',stairsAt,u+s*.071,v+.004,.061,.009,2.146,0xe4b044)
  }
  for(const k of [-1,1]){
    const d=stairsAt+k*1.115
    b.box('base',d,back+s*1.945,(f+y)/2,3.95,h,.125,0xd7d1c4)
    b.rod('chrome',b.coord(d-k*.109,hall-s*.891,f+1.034),
      b.coord(d-k*.109,back+s*.506,y-.117),.029,steel)
  }
  if(lift){
    const d=z-1.72,u=back+s*.219
    b.box('steel',d,u,f+1.259,.345,2.518,2.342,0xb0b0ab)
    b.box('rubber',d,u+s*.181,f+1.1,.04,2.2,1.353,ink)
    for(const t of [-1,1])b.box('steel',d+t*.327,u+s*.203,f+1.081,.04,2.143,.639,0xbebfb9)
    b.box('column',d+.91,u+s*.179,f+1.162,.045,.29,.152,ink)
    b.box('strip',d+.91,u+s*.206,f+1.238,.015,.043,.04,lit)
    const key=wayfinding(b,'To street','',lift)
    b.face(key,d,u+s*.19,f+2.367,1.785,.244,s*HALF)
  }
}
