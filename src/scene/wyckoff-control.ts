import {type Batch,HALF} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {box,line,run} from './hub-room.ts'
import {vending} from './queens-fares.ts'
import {plate,label,controlEntry,exitSign} from './union-signs.ts'
import {cornice,edge,front,hall,high,ivory,metal,navy,rear,street} from './wyckoff-plan.ts'
import {gatesAt} from './wyckoff-landings.ts'
import {lightHeight} from './wyckoff-light.ts'

// The street gates are seen from inside fare control. Tall paired
// leaves replace the earlier waist-high turnstiles in the main array.
function paddles(b:Batch){
  const x=gatesAt,green=0x4be2ac
  const lanes=[12.546,13.818,14.784,15.75,16.716,17.682,18.648,19.92]
  for(const [i,d] of lanes.entries()){
    b.box('steel',d,x,.491,1.482,.982,.222,metal)
    b.box('rubber',d,x,1.017,1.523,.166,.236,navy)
    b.box('chrome',d,x,.103,1.538,.166,.249,0x808882)
    b.box('steel',d,x,1.24,.134,1.071,.222,metal)
    for(const k of [-1,1]){
      b.box('base',d,x+k*.782,.706,.035,.425,.179,navy)
      b.box('lamp',d,x+k*.806,.867,.021,.068,.079,i===3?0xdf574c:green)
      b.box('lamp',d,x+k*.651,1.11,.116,.022,.144,i===3?0xdf574c:green)
      b.box('rubber',d,x+k*.481,1.116,.185,.043,.173,0x14181b)
      b.box('light',d,x+k*.481,1.146,.145,.012,.136,0x1f5673)
    }
    if(i===0)continue
    const span=(d-lanes[i-1])/2-.126
    for(const k of [-1,1]){
      const u=(d+lanes[i-1])/2+k*(span/2+.007)
      b.box('glass',u,x,.918,.048,1.588,span,0x689ba2)
      for(const h of [.172,1.172,1.695])b.box('chrome',u,x,h,.052,.033,span,0xd3dfdd)
    }
  }
  for(const [a,z] of [[front,lanes[0]],[lanes.at(-1)!,21.579],[25.739,rear(x)]]){
    const n=Math.ceil((z-a)/.123)
    for(let i=0;i<=n;i++)
      b.box('steel',a+(z-a)*i/n,x,1.323,.043,2.646,.025,metal)
    for(const h of [.081,1.371,2.654])b.box('column',(a+z)/2,x,h,.104,.099,z-a,metal)
  }
  const entrance=controlEntry(b,'LM','',11),exit=exitSign(b,'Myrtle Av & Wyckoff Av',12)
  for(const d of [14.106,18.332]){
    b.box('rubber',d,x,2.593,.136,.425,3.672,navy)
    b.face(exit,d,x+.074,2.593,3.656,.411,HALF)
    b.face(entrance,d,x-.074,2.593,3.656,.411,-HALF)
  }
  b.box('column',16.236,x,2.856,.213,.156,10.32,metal)
  for(const d of [11.231,15.967,21.326])
    b.box('column',d,x,(cornice+2.892)/2,.084,cornice-2.892,.105,metal)
}

function serviceCentre(b:Batch){
  const x=gatesAt-.511,d=23.655,blue=0x164e9a
  const name=plate(b,'wyckoff-service',1450,186,(p,w,h)=>{
    p.fillStyle='#104691';p.fillRect(0,0,w,h)
    p.beginPath();p.arc(116,93,72,0,Math.PI*2);p.fillStyle='white';p.fill()
    label(p,'MTA',116,98,71,127,'#124a8f','center',900)
    label(p,'Customer Service Center',232,94,95,w-259)
  })
  b.box('column',d,x,.502,2.146,1.004,4.152,blue)
  b.box('steel',d,x,1.014,2.371,.093,4.235,ivory)
  b.box('glass',d,x,1.607,2.116,1.158,4.131,0x668891)
  for(const s of [-1,1]){
    b.box('lamp',d,x+s*.682,2.221,.153,.043,3.876,0xf1f4fe)
    for(const j of [-2,-1,0,1,2])b.box('steel',d+j*1.022,x+s*1.057,1.64,.071,1.19,.081,metal)
    b.face(name,d,x+s*1.174,2.507,4.214,.563,s*HALF)
    b.box('paint',d,x+s*1.082,.817,.041,.116,4.16,0x57a9cb)
  }
  b.box('base',d,x,2.507,2.332,.584,4.371,blue)
  for(const s of [-1,1]){
    b.box('base',d+s*.943,x+.263,1.319,.114,.371,.558,navy)
    b.box('base',d+s*.943,x+.262,1.104,.148,.211,.139,navy)
    b.box('steel',d+s*.943,x+1.07,1.432,.061,.204,.215,metal)
  }
}

export function fareArray(state:Layout,b:Batch){
  line(state,b,edge(42.897),edge(46.979),street,(length,axis)=>{
    vending(state,b,axis,length/2,.692,1,4)
  })
  run(state,b,hall,()=>{
    paddles(b)
    serviceCentre(b)
    // The ceiling is held on round columns set just off the stairs.
    for(const [d,x,h] of [[11.228,56.817,cornice],[20.667,56.809,lightHeight],
      [20.664,62.185,lightHeight],[31.475,56.69,cornice],[32.17,66.935,cornice]]){
      b.pole('column',d,x,h/2,.247,h,ivory)
      b.pole('cement',d,x,.136,.26,.272,0xb8b8ac)
      b.pole('column',d,x,h-.133,.279,.265,0xc9cbbf)
      for(const level of [street,high]){
        state.blocks.push(box({...hall,h:level},d-.235,d+.235,x-.235,x+.235))
      }
    }
    const h=high-street
    for(const d of [21.056,22.165]){
      b.box('column',d,59.516,h-.163,5.771,.301,.281,ivory)
      b.box('steel',d,59.513,h-.437,4.092,.197,.273,metal)
      for(const k of [-1,1]){
        b.box('lamp',d,59.513+k*1.025,h-.545,1.734,.041,.211,0xfff7df)
        b.box('column',d,59.513+k*1.481,h-.29,.072,.25,.084,metal)
      }
    }
    for(const i of [0,1,2,3,4]){
      const x=53.111+i*2.936
      for(let d=29.432;d<rear(x)-1.747;d+=3.551){
        b.box('column',d,x,cornice-.172,.327,.237,2.843,metal)
        b.box('lamp',d,x,cornice-.305,.238,.039,2.619,0xfff5dd)
      }
    }
  })
}
