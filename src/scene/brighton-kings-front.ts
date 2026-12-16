// Painted steel at the Brighton embankment. Doors and overhead signs
// use the same clear openings as the ground-level walking polygons.
import {SphereGeometry} from 'three'
import type {Batch} from './geometry.ts'
import {type Layout,street} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {entryBoard,globePost} from './outdoor-vestibule.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {directions} from './outdoor-members.ts'
import {frontagePlan,shopRow} from './nyc-frontages.ts'
import {plate} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {leaves} from './sheepshead-facade.ts'
import {facing,ground,navy,green,silver,type House} from './sheepshead-plan.ts'
import {highway,highwayNorth,mNorth,avenueMhouse,avenueUhouse,mPass,west,quentin} from './brighton-kings-plan.ts'

const trim=0xc6b598,gray=0x52524c,glass=0x66949b,teal=0x34685d
const globe=new SphereGeometry(.119,13,8)

export function frontage(state:Layout,b:Batch,h:House){
  const {front:d,out:k,open:w,half}=h
  const king=h===highway||h===highwayNorth
  const x=h===mNorth?mPass:0,a=facing(b,d,x,k)
  const j=h===highwayNorth?0x3e6561:h===avenueUhouse?0x2a513e:teal
  const door=h!==highwayNorth&&h!==mNorth
  const ranges=door?[[-half,west-1.702],[west+1.113,-w],[w,half]]:
    [[-half,x-w],[x+w,half]]
  const steel=h===highwayNorth,brick=exteriorSkin(b,'brick')
  const tone=king?0x956b5a:h===avenueUhouse?0xad7654:0x825d53
  const threshold=king?'Kings Highway':h.name
  leaves(b,h,x,w)
  const key=entryBoard(b,threshold,king?'BQ':'Q',h===highway)
  const sign=h===mNorth?3.869:h===highway?5.877:4.76
  a.box('rubber',.251,0,2.814,sign,.686,.217,navy)
  a.sign(key,.366,0,2.818,sign-.062,.659,1)
  if(door){
    const u=west-.2945
    leaves(b,h,u,1.4075)
    const panel=facing(b,d,u,k)
    panel.box('rubber',.228,0,2.769,2.852,.522,.169,navy)
    panel.sign(wayfinding(b,'No Entry'),.317,0,2.766,2.706,.464,1)
  }
  for(const [l,r] of ranges){
    if(r-l<.057)continue
    const span=r-l,center=(l+r)/2,front=facing(b,d,center,k)
    front.box('cement',.071,0,1.676,span,3.357,.124,trim)
    front.box('base',.177,0,.238,span,.505,.261,gray)
    front.box('cement',.176,0,.519,span,.079,.285,trim)
    front.box('cement',.197,0,2.479,span,.135,.308,trim)
    if(steel){
      front.box('column',.207,0,1.475,span-.126,1.831,.183,0x1e302d)
      const n=Math.round(span/.148)
      for(let i=0;i<n;i++)front.box('steel',.309,(i+.5)*span/n-span/2,1.479,.059,1.852,.063,silver)
      for(const y of [.736,2.18])front.box('steel',.356,0,y,span-.098,.108,.068,gray)
    }else run(state,b,street(0),()=>{
      const v=-d-k*.137
      b.sweep(brick,l,r,[[v,.483],[v,3.372]],tone,1.348)
    })
    for(let v=l+.148;v<r-.129;v+=3.775){
      const u=facing(b,d,v,k)
      u.box('column',.207,0,1.722,.184,3.469,.214,j)
      u.box('paint',.214,0,.294,.241,.603,.331,gray)
      u.box('paint',.251,0,3.117,.312,.121,.335,j)
    }
    if(!steel&&span>3.896){
      const closed=h===mNorth
      const width=closed?3.173:Math.min(2.344,span-.677)
      const u=closed?facing(b,d,-9.481,k):front
      u.box('column',.203,0,1.413,width+.249,1.759,.197,j)
      if(closed){
        u.box('paint',.317,0,1.384,width,1.659,.121,0x575a52)
        for(let i=0;i<22;i++)u.box('steel',.388,0,.576+i*.074,width,.028,.046,0x696b60)
        u.box('rubber',.42,0,1.429,1.035,.286,.062,navy)
        u.sign(wayfinding(b,'No Entry'),.459,0,1.431,1.015,.268,1)
      }else{
        u.box('glass',.326,0,1.464,width,1.464,.058,glass)
        for(let i=-5;i<=5;i++)u.box('steel',.383,i*width/10,1.461,.035,1.473,.044,j)
        for(const level of [.736,1.745,2.17])u.box('column',.381,0,level,width+.03,.06,.078,j)
        u.box('cement',.403,0,.659,width+.327,.113,.369,trim)
      }
    }
  }
  const edge=facing(b,d,0,k)
  edge.box('column',.187,0,3.379,2*half,.424,.369,j)
  for(const y of [3.19,3.56])edge.box('column',.255,0,y,2*half,.047,.455,j)
  for(let i=-14;i<=14;i++)
    for(const y of [3.266,3.488])edge.box('steel',.386,i*half/14,y,.04,.042,.039,silver)
  if(h===mNorth){
    const man=wayfinding(b,'Manhattan','Q')
    a.box('rubber',-.493,0,2.349,1.965,.356,.099,navy)
    a.sign(man,-.439,0,2.35,1.933,.335,1)
  }
  for(const k2 of directions){
    const v=k2*(w+.336)
    if(!steel){
      globePost(a,.667,v,0,j)
      const u=x-k*v
      state.blocks.push(box(ground,d+.518*k,d+.815*k,u-.154,u+.154))
    }
    // Pendant lights below the riveted fascia.
    const q=x-v*k*1.487,t=d+1.665*k
    b.pole('column',t,q,2.919,.022,.573,navy)
    b.pole('paint',t,q,2.645,.162,.095,j)
    b.place(globe,'lamp',t,q,2.578,1.171,1.176,1.168,0xffebb9)
  }
}

// Low retail lots on either side of the station lot. Their street walls
// follow East 16th Street. Roof equipment stays below the track fence.
// Use the same storefront atlas and low-detail fallback as nearby lots.
function shops(b:Batch,a:number,z:number,x:number,h:number,seed:number,first:number){
  const d=(a+z)/2,w=z-a,l=x-13.479
  const p=b.coord(d,x-l/2,0),f=b.frame(d)
  const yaw=Math.atan2(-f.dz,f.dx)
  const site={east:0,south:0,x:p.x,z:p.z,base:p.y,w,l,yaw,h,seed,year:0,storeys:1,kind:'K',pitch:h,finish:0}
  const plan=frontagePlan(site,f.dz,-f.dx)
  b.box('cement',d,x-l/2,(h-.38)/2,l,h+.38,w,seed%2?0xa28e71:0x766251)
  b.box('base',d,x-l/2,h+.048,l+.235,.114,w+.04,0x4b4c4a)
  b.box('column',d,x+.098,h+.23,.278,.447,w+.046,0x846e5e)
  b.box('steel',d,x+.111,h+.458,.336,.065,w+.055,silver)
  const hasShop=shopRow(b,site,plan,first)
  const n=Math.round(w/9.54),span=w/n
  for(let j=0;j<n;j++){
    const u=a+(j+.5)*span
    if(!hasShop){
      b.box('column',u,x+.117,1.878,.17,3.771,span-.114,navy)
      b.box('glass',u,x+.218,1.554,.123,2.694,span-.38,glass)
      b.box('paint',u,x+.231,3.382,.387,.722,span-.216,j%2?teal:0xa66541)
      for(let k=-2;k<=2;k++)b.box('steel',u+k*(span-.382)/5,x+.307,1.574,.086,2.739,.076,gray)
    }
    b.box('cement',u-span/2,x+.036,1.967,.123,3.967,.066,gray)
    const y=h+.114,v=16.831+(j%2)*3.865
    b.box('base',u,v,y+.105,1.424,.174,1.769,navy)
    b.box('column',u,v,y+.511,1.194,.745,1.585,0x848986)
    for(let m=0;m<=6;m++)b.box('steel',u,v-.61,y+.254+m*.082,.055,.041,1.398,gray)
    b.box('steel',u,v,y+.876,1.261,.076,1.621,silver)
    b.pole('column',u+span*.322,v+1.12,y+.456,.124,1.044,0x636363)
    b.pole('steel',u+span*.322,v+1.12,y+1.023,.188,.087,silver)
  }
}

// Mid-century flat-roofed house facing E 16th Street at Quentin Road.
// The lettering sits on individual rails above the coping, with an open
// back between letters, distinct from the modern MTA board underneath.
function quentinHouse(state:Layout,b:Batch){
  const start=-51.752,end=-37.71,x=25.325,w=2.793
  const brick=exteriorSkin(b,'brick'),tone=0xede3c2
  const shell=0x767a71
  const axis=street(0),u=-quentin
  run(state,b,ground,()=>{
    shops(b,-82.57,start-.053,24.964,4.29,249728323,12)
    shops(b,end+.037,-14.76,25.047,4.519,249728208,16)
    shops(b,-14.72,20.018,25.142,4.371,249728005,18)
    for(const [a,z] of [[start,quentin-w],[quentin+w,end],[quentin-w,quentin+w]]){
      const y=a===quentin-w?2.891:.124
      b.sweep(brick,a,z,[[x+.128,y],[x+.128,4.051]],tone,1.434)
    }
    for(const d of [start,end]){
      run(state,b,axis,()=>{
        const edge=-d+(d===start?.027:-.027)
        b.sweep(brick,12.651,x+.131,[[edge,-.139],[edge,3.989]],tone,1.432)
      })
      b.box('cement',d,19.113,3.593,12.733,.965,.194,0xb19f85)
    }
    b.box('cement',-44.731,19.076,3.896,13.02,.268,14.179,shell)
    b.box('cement',-44.731,19.064,4.106,13.292,.189,14.304,0xc3ac90)
    b.box('base',-44.731,19.063,4.214,13.34,.051,14.344,0x706755)
    for(const [a,z] of [[start,quentin-w],[quentin+w,end]]){
      const d=(a+z)/2
      b.box('base',d,x+.123,.289,.223,.596,z-a,gray)
      b.box('cement',d,x+.177,.593,.247,.128,z-a,trim)
      for(const v of [a+.66,z-.66]){
        b.box('cement',v,x+.138,2.039,.329,3.922,.389,0xd8caaa)
        b.box('base',v,x+.143,.339,.387,.699,.445,shell)
      }
      const r=z-a-2.166
      b.sweep(exteriorSkin(b,'glass-block'),d-r/2,d+r/2,[[x+.251,1.119],[x+.251,2.884]],0x83acac,1.524)
      for(const y of [1.084,2.931])b.box('cement',d,x+.224,y,.363,.15,r+.319,trim)
      for(const q of directions)b.box('column',d+q*(r/2+.038),x+.237,2.007,.091,1.797,.136,teal)
    }
  })
  run(state,b,axis,()=>{
    const a=facing(b,x,u,1)
    leaves(b,{...highway,front:x},u,w)
    a.box('column',.288,0,2.869,6.219,.743,.295,teal)
    a.box('rubber',.429,0,2.891,5.972,.636,.218,navy)
    a.sign(entryBoard(b,'Kings Highway','BQ'),.544,0,2.892,5.936,.619,1)
    for(const k of directions){
      a.box('column',.193,k*2.879,1.627,.192,3.242,.385,teal)
      for(const y of [2.478,3.246])a.box('paint',.374,k*2.917,y,.312,.102,.481,green)
      a.box('column',.21,k*2.346,4.611,.077,.931,.089,navy)
      b.rod('steel',a.at(.21,k*2.346,5.033),a.at(-.99,k*2.346,4.236),.026,silver)
    }
    for(const y of [4.381,4.972])a.box('column',.199,0,y,5.176,.074,.092,navy)
    for(let i=0;i<6;i++){
      const v=(i-2.5)*.855,letter='SUBWAY'[i]
      const key=plate(b,'quentin-letter-'+letter,156,178,(p,w,h)=>{
        p.fillStyle='#223831';p.fillRect(0,0,w,h)
        p.font='900 146px Arial';p.textAlign='center';p.textBaseline='middle'
        p.lineWidth=8;p.strokeStyle='#659f96';p.strokeText(letter,w/2,h/2+7,w-14)
        p.fillStyle='#fff7d4';p.fillText(letter,w/2,h/2+7,w-14)
      })
      a.box('column',.356,v,4.71,.793,.906,.197,green)
      a.sign(key,.459,v,4.71,.789,.903,1)
    }
  })
}

export function kingsEntry(state:Layout,b:Batch){
  const id=state.main.id
  run(state,b,ground,()=>{
    if(id==='D35'){
      frontage(state,b,highway)
      frontage(state,b,highwayNorth)
    }else if(id==='D34'){
      frontage(state,b,avenueMhouse)
      frontage(state,b,mNorth)
    }else frontage(state,b,avenueUhouse)
  })
  if(id==='D35')quentinHouse(state,b)
}
