// The new East 18th Street building has a tilted standing-seam cap,
// a glazed transfer bridge and long glazed stair covers over each island.
import type {Batch} from './geometry.ts'
import {type Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {member} from './outdoor-frame.ts'
import {directions} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {entryBoard,globePost} from './outdoor-vestibule.ts'
import {plate} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {porcelain} from './bmt-ceramic.ts'
import {facing,silver} from './sheepshead-plan.ts'
import {centerHall,wing,top,cross,lobby,accessW,alloy,center,middle,cutIn,bridgeEnd as low} from './brighton-church-plan.ts'

const trim=0x222a30,sky=0x7fadaf,dark=0x393c39,wall=0xc9b491,brick=0x9a8877
const high=(d:number)=>4.577-(d-lobby)*.112

function portal(state:Layout,b:Batch){
  const {a,z,r}=wing,l=cutIn,x=-lobby
  const face=facing(b,l,x,-1)
  const W=accessW
  b.box('paint',(l+r)/2,x,-.236,z-a,.428,r-l,alloy)
  for(const s of directions){
    const u=s*W
    face.box('column',.022,u,1.527,.127,3.127,.157,trim)
    face.box('column',.126,s*(W+.165),1.487,.239,3.016,.523,alloy)
    face.box('glass',.03,s*(W-.468),1.319,.996,2.629,.072,sky)
    face.box('column',.037,s*(W-.933),1.323,.128,2.624,.123,trim)
    face.box('column',.195,s*(W-.948),.158,.137,.327,.598,trim)
    face.box('glass',.451,s*(W-.934),1.216,.063,2.006,1.069,sky)
    face.box('column',.461,s*(W-.947),2.203,.146,.143,1.071,trim)
    face.box('steel',.512,s*(W-1.017),1.038,.049,.059,.918,silver)
    state.blocks.push(box(cross,l-.991,l+.168,x+s*(W-1.064),x+s*W))
    const start=s<0?-z:x+W,end=s<0?x-W:-a
    const d=(start+end)/2
    b.box('cement',l-.062,d,1.567,end-start,3.179,.128,brick)
    for(let i=0;i<=29;i++){
      b.box('paint',l-.146,d,i*.101+.057,end-start,.009,.017,0x68574a)
      for(let t=start+.128+i%2*.181;t<end;t+=.389)
        b.box('paint',l-.143,t,i*.101+.098,.011,.095,.013,0x6e6353)
    }
  }
  face.box('column',0,0,2.289,2*W,.167,.164,trim)
  face.box('glass',0,0,2.666,2*W,.698,.084,sky)
  face.box('column',.021,0,2.675,.118,.721,.161,trim)
  face.box('column',.734,0,3.091,5.76,.214,1.925,alloy)
  face.box('rubber',1.615,0,3.419,5.89,.716,.216,trim)
  const sign=entryBoard(b,'Church Avenue','BQ',true)
  face.sign(sign,1.731,0,3.477,5.023,.56,1)
  const caption=plate(b,'church-agent-location',644,62,(p,w,h)=>{
    p.fillStyle='#151918';p.fillRect(0,0,w,h);p.fillStyle='white';p.font='bold 47px Arial'
    p.fillText('Agent at Church Avenue',19,49)
  })
  face.sign(caption,1.734,-1.572,3.162,2.538,.17,1)
  for(const s of directions){
    face.box('rubber',.77,s*2.88,3.421,.114,.719,1.817,trim)
    face.sign(wayfinding(b,'Subway','BQ'),.77,s*2.942,3.462,1.689,.445,s,true)
    face.box('lamp',.933,s*1.646,2.981,.252,.027,.224,0xfff5d2)
  }
  face.box('lamp',.933,0,2.981,.252,.027,.224,0xfff5d2)
  for(let i=0;i<7;i++){
    const d=a+(z-a)*i/6,h=high(d)-3.09
    face.box('column',.081,-d-x,3.123+h/2,.137,h,.134,trim)
  }
  b.ribbon('glass',sky,1,(t,j)=>{
    const d=a+(z-a)*t
    return [b.coord(l-.065,-d,j?high(d):3.061),t,j]
  })
  globePost(face,.773,-(W+.49),0,alloy)
  state.blocks.push(box(cross,l-.935,l-.605,x-W-.631,x-W-.344))
}

function fence(b:Batch){
  const p=facing(b,lobby,cutIn,1)
  for(const k of directions){
    const start=k>0?4.832:-8.275,end=k>0?8.377:-4.823
    for(const h of [.139,1.732,1.926])p.box('paint',(start+end)/2,0,h,.089,.074,end-start,0xe7dfcd)
    for(let t=start+.04;t<end;t+=.131){
      p.box('paint',t,0,1.086,.063,2.123,.044,0xeae7d7)
      p.box('paint',t,0,2.11,.094,.113,.071,0xebeadc)
    }
    for(let t=start+.183;t<end-.211;t+=.391){
      for(let j=0;j<12;j++){
        const angle=(v:number)=>2*Math.PI*v/12
        const at=(v:number)=>p.at(t+.181*Math.cos(angle(v)),.004,.358+.173*Math.sin(angle(v)))
        b.rod('paint',at(j),at(j+1),.015,0xede3d1)
      }
    }
  }
}

function waiting(state:Layout,b:Batch){
  const {l,r,z}=centerHall,a=low
  const key=exteriorSkin(b,'tin')
  const ends=[a,z]
  for(const k of directions){
    const d=ends[k>0?1:0]
    const h=high(d)
    const openings=k<0?[[-8.121,-4.504],[-4.157,4.08],[4.451,7.913]]:[[-8.361,8.361]]
    for(const [u,v] of openings){
      if(k<0&&u*v>0)continue
      b.box('column',d,(u+v)/2,.408,v-u,.808,.198,alloy)
      b.box('glass',d,(u+v)/2,h/2+.346,v-u,h-.811,.064,sky)
      const n=Math.round((v-u)/1.696)
      for(let j=0;j<=n;j++)b.box('column',d,u+(v-u)*j/n,h/2,.09,h,.143,trim)
      for(const y of [.82,h-.247])b.box('column',d,(u+v)/2,y,v-u,.106,.156,trim)
    }
    b.box('column',d,0,h-.107,r-l,.187,.326,trim)
    b.box('column',d,0,-.418,r-l,.795,.292,dark)
    for(let i=-9;i<=9;i++)b.box('column',d,i*.884,-.419,.068,.682,.373,alloy)
  }
  for(const [x,p,q] of [[r,a,z],[l,wing.z,z]]){
    b.box('paint',(p+q)/2,x,1.451,.193,2.928,q-p,alloy)
    b.sweep(porcelain(b),p,q,[[x-Math.sign(x)*.108,.187],[x-Math.sign(x)*.108,2.88]],0xfff9e9,1.826)
    b.ribbon('glass',sky,1,(t,j)=>{
      const d=p+(q-p)*t
      return [b.coord(d,x,j?high(d):2.864),t,j]
    })
    for(let d=p;d<q;d+=1.417)b.box('column',d,x,3.348,.157,1.213,.114,trim)
  }
  for(const k of directions){
    const x=center(k)
    // Glassed stair covers sit in front of the full-height bridge.
    for(const s of directions){
      const v=x+s*1.731
      b.box('column',middle,v,.531,.141,1.061,11.975,alloy)
      b.box('glass',middle,v,1.878,.064,1.652,11.979,sky)
      for(const h of [1.064,2.694])b.box('column',middle,v,h,.149,.123,11.979,trim)
      for(let j=0;j<=8;j++)b.box('column',middle-5.988+j*1.497,v,1.297,.164,2.822,.087,trim)
      for(const h of [.233,.416,.605,.817])
        b.box('column',middle,v,h,.171,.014,11.979,dark)
      state.blocks.push(box(top,middle-6.056,middle+5.80,v-.078,v+.078))
    }
    b.box('column',middle,x,2.874,3.909,.246,12.216,alloy)
    b.box('paint',middle,x,2.736,3.677,.098,12.09,wall)
    b.box('lamp',middle,x,2.673,.16,.048,11.125,0xfff9e3)
    b.box('glass',middle-6.013,x,1.365,3.427,2.757,.142,sky)
    const p=facing(b,a-.054,x,1)
    p.box('rubber',0,0,2.596,2.846,.436,.136,trim)
    p.sign(wayfinding(b,k>0?'Manhattan & The Bronx':'Brighton Beach & Coney Island','BQ'),.078,0,2.593,2.788,.389,1)
    p.box('column',0,0,(high(a)+2.848)/2,3.956,high(a)-2.828,.23,alloy)
    const door=facing(b,-4.138,x,-1)
    door.box('column',.014,0,2.551,2.464,.517,.238,trim)
    door.sign(wayfinding(b,k>0?'Manhattan & The Bronx':'Brighton Beach & Coney Island','BQ'),.142,0,2.553,2.327,.467,1)
  }
  // The destination screen uses each side's own service-aware clock.
  for(const {deck} of state.main.ctx){
    const h=deck.uptown?2.167:1.763
    const p=facing(b,a,0,1)
    p.box('rubber',.177,0,h,2.186,.489,.207,trim)
    p.sign(deck.panels.clock,.289,0,h,2.013,.366,1)
  }
  const cap=(u:number,v:number,p:number,q:number)=>{
    const pt=(d:number,x:number,h=0)=>b.coord(d,x,high(d)+h)
    b.ribbon(key,0x697073,2,(t,j)=>{
      const d=p+t*(q-p)
      return [pt(d,j?u:v),j*(v-u)/2.17,t*(q-p)/2.17]
    })
    for(const x of [u,v])member(b,'column',pt(p,x),pt(q,x),.207,.422,alloy)
    for(let x=u+.621;x<v-.289;x+=1.318){
      member(b,'column',pt(p,x,-.166),pt(q,x,-.166),.116,.288,trim)
      member(b,'lamp',pt(p+.239,x,-.324),pt(q-.239,x,-.324),.101,.044,0xfff6df)
    }
    for(const d of [p,q]){
      b.box('column',d,(u+v)/2,high(d),v-u,.435,.176,alloy)
    }
  }
  cap(l-.138,r+.477,a-.437,z+.293)
  cap(cutIn-.359,l-.069,wing.a-.041,wing.z+.151)
  // A short steel spine runs between the leftmost lift and the gate line.
  b.box('column',wing.z,-8.37,1.731,.211,3.459,.213,alloy)
  b.box('steel',wing.z,-8.37,.173,.292,.359,.299,silver)
}

export function churchAccessible(state:Layout,b:Batch){
  run(state,b,cross,()=>portal(state,b))
  run(state,b,top,()=>{
    waiting(state,b)
    fence(b)
  })
}
