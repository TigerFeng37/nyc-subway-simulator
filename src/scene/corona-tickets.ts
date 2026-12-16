import type {Batch} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {gates} from './willets-point-fares.ts'
import {label,plate} from './union-signs.ts'
import {drawMtaLogo} from '../nyc-brand.ts'
import {ticketMachine} from './verdi-gates.ts'
import {hall,cross,type Plan,cream,steel,white,coal,green,flushing,manhattan,forecourt,half} from './corona-plan.ts'

const boothColor=0xc8c0a7
const span=3.436

function office(state:Layout,b:Batch,site:Plan){
  const d=site.mid
  state.blocks.push(box(hall,d-1.033,d+1.033,-span/2,span/2))
  b.box('paint',d,0,.497,span,.994,1.977,boothColor)
  b.box('steel',d,0,1.014,span+.069,.102,2.141,steel)
  b.box('glass',d,0,1.653,span-.177,1.184,1.823,0xacc2b7)
  b.box('paint',d,0,2.274,span,.208,2.033,coal)
  b.box('steel',d,0,2.426,span+.081,.11,2.211,steel)
  const sign=plate(b,'corona-office-'+site.id,1316,112,(p,w,h)=>{
    p.fillStyle='#161819';p.fillRect(0,0,w,h)
    label(p,site.title,25,57,74,916,'white')
    label(p,'Station Agent',w-22,57,49,332,'white','right')
  })
  const seal=plate(b,'corona-mta',276,182,(p,w,h)=>{
    p.fillStyle='#d6cebc';p.fillRect(0,0,w,h)
    drawMtaLogo(p,79,75,65)
    label(p,'New York City Transit',13,161,23,252,'#172f4d')
  })
  const notice=plate(b,'corona-assistance',352,276,(p,w,h)=>{
    p.fillStyle='#f8f7eb';p.fillRect(0,0,w,h)
    p.fillStyle='#1f2121';p.fillRect(0,0,w,64)
    label(p,'Need help?',11,31,46,322,'white')
    for(const [i,text] of ['Station agents','can help you plan','your trip.'].entries())
      label(p,text,15,104+i*53,37,319,'#22241e')
  })
  for(const k of [-1,1]){
    for(const u of [-span/2+.062,0,span/2-.062])
      b.box('steel',d+k*.928,u,1.608,.074,1.234,.052,white)
    b.face(sign,d+k*1.038,0,2.272,span-.104,.193,k<0?0:Math.PI)
    b.box('paint',d,k*(span*.5-.058),1.718,.094,1.239,.086,green)
    b.box('paint',d+k*1.019,0,.215,span-.1,.085,.077,steel)
    b.box('paint',d+k*1.069,k*.832,.711,.384,.32,.096,0x1f4458)
    b.box('paint',d+k*.337,k*.829,1.314,.672,.466,.152,coal)
    b.box('steel',d+k*.311,k*.829,1.151,.083,.202,.076,steel)
    b.box('paint',d+k*1.089,-k*.83,.78,.387,.31,.024,cream)
    b.face(seal,d+k*1.008,k*1.227,.482,.737,.49,k<0?0:Math.PI)
    b.face(notice,d+k*1.104,-k*.83,.78,.393,.311,k<0?0:Math.PI)
  }
}

function screen(state:Layout,b:Batch,d:number,l:number,r:number,axis=hall){
  if(r<=l)return
  state.blocks.push(box(axis,d-.081,d+.081,l,r))
  const n=Math.ceil((r-l)/.139)
  for(let i=0;i<=n;i++){
    const w=i===n||i===0?.076:.027
    b.box('column',d,l+(r-l)*i/n,1.211,w,2.422,w,coal)
  }
  for(const y of [.122,.955,2.358])b.box('paint',d,(l+r)/2,y,r-l,.068,.075,coal)
  if(r-l>2.1){
    const mid=(l+r)/2
    for(const k of [-1,1]){
      const p=b.coord(d,mid+k*1.022,2.296)
      b.rod('column',p,b.coord(d,mid,1.24),.024,coal)
    }
  }
}

export function ticketHall(state:Layout,b:Batch,site:Plan){
  const {mid,id,title}=site
  // Street stairs meet the ends of the house. Fence the public aisles
  // back to the booth without cutting off either platform stair.
  const outer=site.outer-2.359
  run(state,b,cross,()=>{
    for(const k of [-1,1]){
      screen(state,b,k*outer,id==='707'?-mid:-mid+forecourt,-mid+half,cross)
      if(id!=='707')screen(state,b,k*outer,-mid-half,-mid-forecourt,cross)
    }
  })
  office(state,b,site)
  // MRNs 449–453 and 455, November 2026 MTA amenities inventory.
  const machines=id==='705'||id==='706'||id==='711'?2:3
  const machineD=id==='707'?mid+half-.439:mid-forecourt+.427
  for(let i=0;i<machines;i++){
    const x=id==='707'?(i-1)*1.131:-4.147-i*1.131
    state.blocks.push(box(hall,machineD-.303,machineD+.303,x-.426,x+.426))
    ticketMachine(b,machineD,x,id==='707'?1:-1)
    b.box('paint',machineD,x,.068,.883,.136,.713,coal)
  }
  const bank=(v:number,x:number,n:number,dir:number,label='Local')=>{
    const width=1.084*n
    gates(state,b,hall,v,x,n,width,dir,label,title,id==='706'&&dir>0,2.776)
    return width/2
  }
  for(const k of [-1,1]){
    if(id==='707'){
      const n=k<0?4:5,x=span/2+.137+n*.542
      const w=bank(mid,k*x,n,-1,'Local & Express')
      screen(state,b,mid,Math.min(k*(x+w),k*outer),Math.max(k*(x+w),k*outer))
      continue
    }
    const d=mid+k*forecourt
    if(id==='708'&&k>0){
      // The east side has independent two-lane controls.
      const x=5.684
      const w=bank(d,-x,2,k,manhattan)
      bank(d,x,2,k,flushing)
      screen(state,b,d,-outer,-x-w);screen(state,b,d,-x+w,x-w);screen(state,b,d,x+w,outer)
      const length=site.mid+half-d
      state.blocks.push(box(hall,d,d+length,-.116,.116))
      b.box('base',d+length/2,0,1.412,.186,2.817,length,boothColor)
    }else{
      const w=bank(d,0,id==='705'?(k<0?3:4):id==='711'?(k<0?2:3):5,k)
      screen(state,b,d,-outer,-w);screen(state,b,d,w,outer)
    }
  }
}
