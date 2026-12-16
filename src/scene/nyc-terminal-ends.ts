import {trackOffsets} from '../union.ts'
import {HALF,PI} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Terminal} from './nyc-terminal-plan.ts'
import {porcelain} from './bmt-ceramic.ts'

const silver=0x979890,iron=0x404741
const housed=new Set(['101','201','S31','S09','L29','H15','S01','A65'])
const skyline=new Set(['401','601','R01','H11','M01'])

function rail(ctx:BayContext,q:Terminal,d:number,l:number,r:number,h:number,paint:number){
  const {b}=ctx
  const width=r-l,x=(l+r)/2
  if(width<.03)return
  const n=Math.max(1,Math.ceil(width/1.37))
  for(let i=0;i<=n;i++){
    const u=l+i*width/n
    b.pole('column',d,u,h+.586,.039,1.173,paint)
    b.box('steel',d,u,h+.051,.153,.093,.171,iron)
  }
  for(const y of [.278,.724,1.147]){
    b.box('paint',d,x,h+y,width,.053,.059,y<.4?iron:paint)
  }
  if(q.id==='247'||q.id==='701'){
    for(let i=0;i<n*8;i++)b.box('steel',d,x-width/2+i*width/(n*8),h+.718,.021,.818,.022,silver)
  }
}

function headwall(ctx:BayContext,q:Terminal,d:number,l:number,r:number,h:number){
  const {id,b,f,plan:{site}}=ctx
  const x=(l+r)*.5,w=r-l,at=(n:number)=>d-q.k*n
  const light=['142','247','701','E01','R45','A02'].includes(id)
  b.box('cement',d,x,(h-.411)*.5,w,h+.691,.244,light?0xd7d0bc:0x655d51)
  if(light){
    const tile=id==='142'||id==='701'?0xd5d2ca:0xeee7d9
    b.box('base',at(.131),x,(h+.336)*.5,w,h-.336,.046,tile)
    const pitch=id==='142'?.3048:.1524
    for(let u=.336;u<h;u+=pitch)b.box('base',at(.16),x,u,w,.006,.007,0xaca595)
    for(let i=1;i<w/pitch;i++)b.box('base',at(.16),l+i*pitch,(h+.336)*.5,.005,h-.336,.008,0xa6a091)
    if(id!=='142'){
      b.box('paint',at(.181),x,f+2.348,w,.229,.041,site.band)
      for(const j of [-1,1])b.box('column',at(.19),x,f+2.348+j*.135,w,.038,.032,site.border)
    }
  }else{
    for(let i=1;i<w/1.524;i++)b.box('column',at(.182),l+1.524*i,h*.5,.146,h,.133,iron)
    for(const y of [.43,.559,.683,2.734,2.846])b.box('rubber',at(.19),x,y,w,.066,.116,0x282727)
  }
  b.box('cement',at(.114),x,.11,w,.663,.373,0x665949)
  for(const j of [-1,1]){
    const u=x+j*w*.262
    b.box('column',at(.334),u,h-.655,2.57,.174,.253,0x49453d)
    b.box('lamp',at(.35),u,h-.75,2.467,.057,.138,0xfff3d6)
    b.face('reflection',at(.37),u,h-.793,2.635,.762,0,0xffebc1,HALF)
  }
  if(q.concourse){
    b.box('column',at(.204),x,f+2.259,3.06,.683,.087,0x1c1c1b)
    b.face(ctx.deck.panels.name,at(.251),x,f+2.259,2.982,.617,q.k>0?0:PI)
    return
  }
  const panel=id==='142'?0x79837d:0x534e43
  for(const j of [-1,1]){
    const u=x+j*(w/2-.948)
    b.box('column',at(.253),u,1.756,.749,1.414,.154,0x332f2c)
    b.box('steel',at(.346),u,1.756,.689,1.342,.045,panel)
    for(let i=0;i<6;i++)b.box('base',at(.373),u,1.268+i*.05,.486,.021,.013,0x262423)
    b.box('paint',at(.378),u,2.099,.339,.127,.025,0xbc9b51)
  }
}

function concourse(ctx:BayContext,q:Terminal){
  const {b,f,y,plan:{left,right,decks}}=ctx
  const {k,edge,end}=q
  const flushing=q.id==='701',flatbush=q.id==='247'
  const wall=end+k*(flushing?12.23:flatbush?4.56:6.4)
  const front=end+k*.224
  const w=right-left,x=(left+right)/2
  const top=flushing?y+2.159:y+.074
  const span=(u:number,v:number)=>[Math.min(u,v),Math.max(u,v)] as const
  const pavement=(start:number,finish:number,l:number,r:number)=>{
    const [a,z]=span(start,finish)
    b.sweep('cement',a,z,[[l,.176],[l,f-.09],[r,f-.09],[r,.176]],0x6b6761)
    b.sweep(porcelain(b),a,z,[[l,f],[r,f]],flatbush?0xbeb1a8:0xc6bdb5,3.658)
  }
  // The two Flatbush side platforms join just behind the two stops. Both
  // Flushing islands similarly open into one high eastern entrance hall.
  for(const deck of decks)pavement(edge,front,deck.left,deck.right)
  if(!flushing)pavement(front,wall,left,right)
  b.sweep('bed',...span(edge,front),[[left,-.384],[right,-.384]],0x49423b,1.84)
  const tracks=trackOffsets(b.course,end,q.st)
  if(flatbush){
    const l=Math.min(...decks.map(d=>d.right)),r=Math.max(...decks.map(d=>d.left))
    rail(ctx,q,front+.085*k,l,r,f,0xb17e38)
    b.box('cement',front,(l+r)/2,(f+.109)*.5,r-l,f+.209,.18,0x7c7063)
  }else{
    for(const center of tracks){
      rail(ctx,q,front+.11*k,center-1.492,center+1.492,f,silver)
      b.box('cement',front,center,(f+.109)*.5,3.063,f+.209,.18,0x7c7063)
    }
  }
  const [a,z]=span(edge,flushing?front:wall)
  b.sweep('cement',a,z,[[left,y-.157],[left,top],[right,top],[right,y-.157]],0x898070)
  if(flushing)b.box('cement',edge,x,(top+y)/2,w,top-y,.243,0xbab7a6)
  for(const s of [-1,1]){
    const side=s<0?left:right
    b.sweep(porcelain(b),a,z,[[side,.149],[side,top-.034]],0xe2dcca,flushing?3.658:1.829)
    b.sweep('paint',a,z,[[side-s*.018,f+.158],[side-s*.018,f+.696]],flatbush?0x465466:0x5b6373)
  }
  for(let d=a+.632;d<z;d+=1.524){
    b.box('column',d,x,top-.117,w,.23,.101,0x837b69)
    for(let u=left+1.724;u<right-1.1;u+=3.048){
      b.box('column',d,u,top-.275,2.76,.152,.221,0x59554b)
      b.box('lamp',d,u,top-.357,2.61,.062,.146,0xffefdc)
    }
  }
  // At Main Street the full-width hall beyond the buffers belongs to the station model.
  if(flushing)return
  headwall(ctx,q,wall,left,right,top)
  if(!flatbush){
    const gate=wall-k*2.418
    const runs=Math.floor((w-3.6)/1.21)
    for(let j=0;j<=runs;j++){
      const u=x+(j-runs*.5)*1.21
      b.box('steel',gate,u,f+.486,.247,.977,1.358,silver)
      b.box('rubber',gate,u,f+1.013,.255,.124,1.39,0x292c2c)
      b.box('paint',gate-k*.434,u,f+1.094,.173,.044,.252,0x4e6b96)
      if(j===runs)continue
      for(let p=0;p<3;p++){
        const a=p*Math.PI*2/3
        b.rod('steel',b.coord(gate,u+.18,f+.761),b.coord(gate+.136*Math.cos(a),u+.863,
          f+.761+.119*Math.sin(a)),.026,0xbcc5c0)
      }
    }
  }
}

function outside(ctx:BayContext,q:Terminal){
  const {plan:{left,right},id,b,f}=ctx
  const d=q.end,k=q.k
  const l=Math.min(q.edge,d),r=Math.max(q.edge,d)
  if(id==='501'){
    // Both Dyre Avenue tails extend a train length beyond the crew room.
    // At the fence the tracks have already closed up to their running pitch.
    const xs=trackOffsets(b.course,d,q.st)
    const a=xs.at(-1)!-2.417,z=xs[0]+2.417
    b.box('cement',d+k*.316,(a+z)*.5,-.222,z-a,.591,.684,0x70695b)
    rail(ctx,q,d+k*.357,a,z,.065,0x586058)
    return
  }
  const mid=(left+right)/2
  // Extend the end deck only under the track area. There is already
  // a walking bridge to each of the houses beyond the buffers.
  if(housed.has(id)){
    for(const x of ctx.plan.rails){
      b.sweep('cement',l,r,[[x-1.624,-.634],[x-1.624,-.391],[x+1.624,-.391],[x+1.624,-.634]],0x6a6151)
    }
    return
  }
  const width=right-left
  b.box('cement',d+k*.264,mid,-.129,width,.676,.619,0x6b675b)
  rail(ctx,q,d+k*.237,left,right,.185,0xc2a44f)
  if(!skyline.has(id))return
  const span=Math.min(21.72,width)
  const wall=d+k*2.016
  b.box('cement',wall,mid,.134,span,.956,3.197,0x6d675d)
  const paint=id==='H11'?0x39605b:id==='401'?0x7c3934:0x6b7365
  if(id==='R01'||id==='401'){
    const h=3.24
    b.box('column',wall,mid,.569+h/2,span-.221,h,.214,paint)
    for(let u=mid-span*.5+1.132;u<mid+span*.5-.816;u+=1.8288){
      b.box('column',wall-k*.14,u,f+1.384,1.675,1.669,.169,0x323435)
      b.box('base',wall-k*.241,u,f+1.384,1.528,1.497,.076,0x365364)
      for(const v of [-.5,0,.5])b.box('paint',wall-k*.29,u+v,f+1.384,.047,1.532,.048,paint)
      b.box('paint',wall-k*.284,u,f+1.386,1.572,.052,.048,paint)
      b.box('steel',wall-k*.291,u,f+.623,1.657,.064,.186,0x848375)
    }
    b.box('column',wall,mid,h+.674,span+.327,.165,2.675,0x49443a)
    b.box('steel',wall-k*1.316,mid,h+.64,span+.408,.268,.193,paint)
  }
}

export function terminalEnds(ctx:BayContext,q:Terminal){
  const {b,y}=ctx
  if(q.id==='901'||q.id==='902')return // shallow fenced pits open onto the shuttle halls
  if(!q.buffers.length)return
  if(q.id==='E01'){
    // The passenger way to Cortlandt St leaves between the stop beams.
    for(const h of q.buffers){
      const x=trackOffsets(b.course,h.d,q.st)[h.index]
      headwall(ctx,q,h.d+q.k*.335,x-2.323,x+2.323,y+.14)
    }
    return
  }
  if(q.concourse)concourse(ctx,q)
  else if(!Number.isFinite(q.end)){
    for(const h of q.buffers){
      const x=trackOffsets(b.course,h.d,q.st)[h.index]
      if(q.id==='D43'){
        b.box('cement',h.d+q.k*.367,x,.051,3.557,.916,.616,0x655746)
        rail(ctx,q,h.d+q.k*.386,x-1.736,x+1.736,.49,0xb39746)
      }else headwall(ctx,q,h.d+q.k*.264,x-2.29,x+2.29,y+.13)
    }
  }else if(q.st.outside)outside(ctx,q)
  else{
    const xs=trackOffsets(b.course,q.end,q.st)
    const walk=q.id==='G05'?3.42:2.73
    headwall(ctx,q,q.end+q.k*.094,xs.at(-1)!-walk,xs[0]+walk,y+.31)
  }
}
