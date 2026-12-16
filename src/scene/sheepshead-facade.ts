// The three frontages on Sheepshead Bay Road and Voorhies Avenue use
// separate portals. The middle opening at Neck Road is flanked by two
// smaller gates directly into the stair landings.
import {SphereGeometry} from 'three'
import {type Batch} from './geometry.ts'
import {type Layout,street} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {entryBoard,globePost} from './outdoor-vestibule.ts'
import {member} from './outdoor-frame.ts'
import {wayfinding} from './union-stairs.ts'
import {facing,main,annex,neck,south,ground,silver,navy,green,height,type House} from './sheepshead-plan.ts'
import {postcard} from './sheepshead-mosaic.ts'

const glass=0x829b9d,basalt=0x55554e,trim=0xd0c2a3
const bulb=new SphereGeometry(.157,12,8)
const directions=[-1,1]

// All of the jambs are outside the continuous path at the center.
export function leaves(b:Batch,h:House,x:number,width:number){
  const {front:d,out:k}=h,a=facing(b,d,x,k),n=width>3?5:3
  const paint=h===south?0x155878:h===annex?0x61797c:green
  for(const s of directions){
    const v=s*(width-.106)
    a.box('column',.111,v,1.251,.195,2.548,.212,paint)
    a.box('paint',.123,v,.237,.247,.479,.267,basalt)
    a.box('paint',.083,v,2.421,.289,.119,.239,trim)
    // Fold the outer pair of steel leaves back into the reveal.
    const u=v-s*.211
    a.box('glass',.422,u,1.386,.073,1.619,.823,glass)
    a.box('column',.433,u,.292,.094,.571,.899,paint)
    a.box('column',.422,u,2.271,.104,.218,.883,paint)
    for(const j of [0,.899])a.box('column',j,u,1.196,.111,2.392,.107,paint)
    for(const j of [1.019,1.349])a.box('steel',.418,u-s*.074,j,.044,.087,.839,silver)
    a.box('steel',.781,u-s*.113,1.157,.093,.426,.064,silver)
  }
  a.box('column',.072,0,2.438,width*2,.138,.25,paint)
  a.box('glass',.034,0,2.721,width*2,.414,.078,glass)
  for(let i=0;i<=n;i++){
    const v=width*(2*i/n-1)
    a.box('column',.103,v,2.735,.067,.455,.108,paint)
  }
  a.box('lamp',.308,0,2.392,1.831,.056,.253,0xffedd7)
}

function standard(state:Layout,b:Batch,h:House){
  const {front:d,out:k,open,half:w}=h,y=height(h)
  const isNeck=h===neck,name=isNeck?'Neck Road':'Sheepshead Bay'
  const m=h===main?0x5a6657:h===annex?0x539085:0x225243
  const a=facing(b,d,0,k)
  leaves(b,h,0,open)
  const key=entryBoard(b,name,isNeck?'Q':'BQ',h===main)
  a.box('column',.227,0,2.944,4.842,.741,.201,navy)
  a.sign(key,.336,0,2.941,4.773,.691,1)
  for(const s of directions){
    const end=isNeck?8.507:w
    const width=end-open
    const x=(end+open)/2*s
    a.box('cement',.094,x,y/2,width,y,.148,0xbc9974)
    a.box('cement',.217,x,.188,width,.411,.187,basalt)
    for(const u of [.413,2.414,2.516])a.box('paint',.195,x,u,width,.068,.117,trim)
    if(h===annex){
      // Perforated vertical stainless grilles beside the new station doors.
      a.box('rubber',.204,x,1.447,width-.38,1.803,.061,navy)
      const n=Math.ceil(width/.127)
      for(let i=0;i<n;i++)a.box('steel',.294,x+(width-.512)*(i/(n-1)-.5),1.447,.038,1.846,.103,silver)
      for(const level of [.546,1.869,2.321])a.box('steel',.353,x,level,width-.398,.044,.073,silver)
    }else{
      const center=d+k*.184
      run(state,b,street(0),()=>{
        const face=exteriorSkin(b,'brick')
        b.sweep(face,Math.min(s*open,s*end),Math.max(s*open,s*end),[[-center,.357],[-center,3.426]],0xa15f45,1.53)
      })
    }
    if(isNeck){
      const v=s*10.094
      leaves(b,h,v,1.587)
      a.box('paint',.217,v,2.718,2.78,.541,.139,navy)
      a.sign(s>0?entryBoard(b,name,'Q'):wayfinding(b,'No Entry'),.297,v,2.718,2.731,.488,1)
    }
    if(h!==annex){
      const v=s*(open+.316)
      globePost(a,.541,v,0,m)
      const east=-v*k
      state.blocks.push(box(ground,d+k*.35,d+k*.672,east-.181,east+.181))
    }
  }
  a.box('column',.073,0,3.563,w*2+.15,.404,.621,m)
  for(const v of [3.362,3.756])a.box('paint',.132,0,v,w*2+.252,.055,.689,0x476355)
  for(let i=-12;i<=12;i++)a.box('steel',.394,i*w/12,3.562,.055,.067,.038,silver)
  if(h===annex){
    // The ceramic souvenir panel occupies the east bay of the underpass.
    postcard(b,d-.484,w-2.589,4.178,3,true)
  }
}

function shell(b:Batch,d:number,x:number,h:number,s:number){
  const a=facing(b,d,x,-1)
  a.box('cement',.067,0,h,s*1.136,s*.897,.118,0xb1a08c)
  a.box('cement',.134,0,h,s*1.018,s*.793,.063,0x947962)
  for(let j=-5;j<=5;j++){
    const t=j*.184
    const p=a.at(.191,0,h-s*.252)
    const z=a.at(.191,s*.573*Math.sin(t),h+s*(.58*Math.cos(t)-.266))
    b.rod('cement',p,z,.052*s,trim)
  }
  a.box('cement',.182,0,h-.267*s,.283*s,.108*s,.127,trim)
}

// The small south house faces the north service road of the Belt Parkway.
function voorhies(state:Layout,b:Batch){
  const h=south,d=h.front,w=h.half,a=facing(b,d,0,-1)
  leaves(b,h,0,h.open)
  for(const k of directions){
    const v=k*5.876
    for(const x of [k*2.817,v,k*8.47]){
      a.box('cement',.294,x,1.692,.559,3.39,.485,0x7e3e2b)
      a.box('cement',.329,x,.221,.712,.444,.586,basalt)
      a.box('cement',.324,x,3.291,.763,.276,.653,trim)
      shell(b,d-.528,x,2.818,.477)
    }
    for(const x of [k*4.367,k*7.249]){
      a.box('cement',.268,x,1.656,1.818,1.83,.124,trim)
      a.box('glass',.353,x,1.653,1.679,1.641,.069,0x496366)
      for(const j of [-1,0,1])a.box('column',.409,x+j*.547,1.637,.048,1.687,.089,0x29636f)
      for(const y of [1.246,2.11])a.box('paint',.429,x,y,1.701,.061,.062,0x29636f)
      a.box('cement',.369,x,.738,1.972,.156,.356,trim)
    }
    const x=k*2.817
    a.box('column',.668,x,2.32,.14,.116,.405,navy)
    b.place(bulb,'lamp',d-.861,x,2.345,1.036,1.207,1.036,0xffe3a8)
    a.box('column',.861,x,2.533,.346,.103,.354,navy)
    globePost(a,.966,k*3.465,0,navy)
    state.blocks.push(box(ground,d-1.096,d-.824,k*3.465-.16,k*3.465+.16))
  }
  run(state,b,street(0),()=>{
    for(const k of directions){
      const l=k>0?h.open:-w,r=k>0?w:-h.open
      b.sweep(exteriorSkin(b,'brick'),l,r,[[-d+.224,.121],[-d+.224,3.687]],0xa75538,1.397)
    }
  })
  a.box('cement',.334,0,3.468,2*w+.41,.246,.671,trim)
  a.box('column',.223,0,3.658,2*w+.583,.186,.784,green)
  for(let i=-24;i<=24;i++)a.box('cement',.583,i*.368,3.27,.148,.251,.166,trim)
  a.box('column',.452,0,2.867,5.063,.749,.514,navy)
  a.sign(entryBoard(b,'Sheepshead Bay','BQ'),.721,0,2.867,4.989,.723,1)
  for(const k of directions)member(b,'cement',a.at(.413,0,4.165),a.at(.413,k*3.319,3.611),.453,.147,trim)
  shell(b,d-.343,0,3.776,.59)
}

export function portals(state:Layout,b:Batch){
  run(state,b,ground,()=>{
    if(state.main.id==='D38')standard(state,b,neck)
    else{
      standard(state,b,main)
      standard(state,b,annex)
      voorhies(state,b)
    }
  })
}
