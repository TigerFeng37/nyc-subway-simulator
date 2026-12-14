// Low buildings between the Roosevelt Ave platforms and the courts.
// Measured roof elevations matter here. The Unisphere sits just above
// the roofline of the Casey Stengel Depot on the Flushing approach.
import * as T from 'three'
import {type Batch,type Shade,random,tint} from './geometry.ts'
import {flat,lamp} from './willets-paving.ts'
import {span} from './willets-beams.ts'
import {runningBond} from './nyc-running-bond.ts'
import {canvasMap} from './materials.ts'

type Anchor=[x:number,z:number,yaw:number]
const tyre=new T.CylinderGeometry(.485,.485,1,10).rotateZ(Math.PI/2)
const shade=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
function site(b:Batch,[x,z,yaw]:Anchor){
  const sn=Math.sin(yaw),cs=Math.cos(yaw)
  function at(u:number,v:number,y:number){return new T.Vector3(x+u*cs+v*sn,y,z-u*sn+v*cs)}
  function box(u:number,v:number,y:number,w:number,d:number,h:number,col:Shade,key='base'){
    const p=at(u,v,y)
    b.block(key,p.x,y,p.z,w,h,d,col,yaw)
  }
  function contact(u:number,v:number,y:number,w:number,d:number){
    if(b.kit.has('shadow'))b.add(shade,'shadow',new T.Matrix4().makeRotationY(yaw)
      .scale(new T.Vector3(w,1,d)).setPosition(at(u,v,y)),0xffffff)
  }
  return {box,at,contact}
}

function shop(b:Batch,a:Anchor,w:number,d:number,roof:number,clad:number,style:'shop'|'depot'|'garage'='shop'){
  const garage=style==='garage'
  const {box,contact}=site(b,a)
  const rng=random(Math.round(a[0]*31))
  const bottom=2.61,h=roof-bottom
  const skin=garage?0xdddcd5:clad
  box(0,0,bottom+h/2-.16,w-.28,d-.28,h-.32,clad)
  box(0,0,roof-.275,w+.1,d+.1,.39,garage?0xc8c8c1:0x373941)
  for(const k of [-1,1]){
    box(0,k*d/2,roof-.07,w+.12,.19,.371,skin)
    box(k*w/2,0,roof-.07,.186,d,.374,skin)
    if(style==='shop')box(0,k*d/2,roof-1.1,w,.302,.178,0x656560)
    box(0,k*d/2,bottom+.59,w,.195,1.18,0x6f6960)
    if(style==='depot')continue
    // Bands of paired industrial sash, vertical piers and dark overhangs
    // break the reflected strip along each of the long walls.
    const bays=Math.max(3,Math.round(w/(garage?5.48:8)))
    for(let i=0;i<bays&&(!garage||k>0);i++){
      const u=w*((i+.5)/bays-.5),length=w/bays
      box(u-length*.5,k*d/2,roof-h/2,.439,.487,h-.06,tint(skin,.78+rng()*.22))
      const rows=garage?1:Math.max(1,Math.floor((h-1)/4))
      for(let j=0;j<rows;j++){
        const y=roof-2.88-j*3.79
        box(u,k*d/2,y,length-.61,.218,2.08,tint(0x42535e,.61+.35*rng()),'paint')
        box(u,k*(d/2+.121),y+.44,length-.62,.07,.093,0x242d37)
        for(const n of [-1,0,1])
          box(u+n*(length-.61)*.25,k*(d/2+.121),y,.071,.08,2.08,0x898b88)
      }
      if(i%2===0)contact(u,k*d/2,3.034,length*4.3,5.7)
    }
    if(garage&&k<0){
      for(let j=-3;j<=3;j++){
        const v=j*5.81
        box(-w/2,v,6.07,.191,4.86,6.22,0x242a2a)
        box(-w/2-.16,v,10.17,.45,5.07,2.17,0xbab6ac)
        for(let q=0;q<4;q++)box(-w/2-.44,v,9.4+q*.45,.12,4.92,.112,0x676d6c)
      }
    }else if(!garage){
      box(k*w/2,0,roof-2.73,.164,d-1.37,2.06,0x364149,'paint')
      for(let v=2;v<d-1;v+=1.87)box(k*(w/2+.12),v-d/2,roof-2.77,.122,.072,2.14,0x9a9a95)
      for(let i=-1;i<=1;i++){
        box(k*(w/2+.113),i*d*.269,5.81,.164,d*.19,5.201,i?0x727579:0x3a4145)
        for(let j=0;j<6;j++)box(k*(w/2+.21),i*d*.269,4+j*.77,.062,d*.19,.065,0x4d5355)
      }
    }
  }
  // Tar and gravel repairs, roof drains, packaged air conditioners.
  for(let i=0;i<w/5;i++){
    const u=(rng()-.5)*(w-6),v=(rng()-.5)*(d-8)
    box(u,v,roof-.071,1+rng()*4,1+rng()*6,.028,tint(garage?0xc7c9c7:0x424449,.78+rng()*.22))
  }
  const rows=Math.max(1,Math.round(d/17)),per=Math.floor(w/11)
  for(let j=0;j<rows;j++)for(let i=0;i<per;i++){
    if(rng()<.4)continue
    const u=w*((i+.5)/per-.5),v=d*((j+.5)/rows-.5)
    const unit=i%4===0,l=unit?3.6:1.25,r=unit?2.39:1.09,y=unit?1.19:.55
    contact(u-.45,v-.23,roof-.032,l*2.4,r*2.75)
    box(u,v,roof+y*.5-.043,l,r,y,0x919590)
    box(u,v,roof+y,l+.111,r+.113,.091,0xc7c6bc)
    box(u,v,roof+y+.081,l*.713,r*.74,.073,0x565c5a)
    if(unit)for(let k=-3;k<=3;k++)box(u+k*.303,v,roof+y+.139,.062,1.75,.055,0xa4a49d)
  }
}

const grille=new T.PlaneGeometry()
const roundel=new T.CircleGeometry(1,34)
const depot:Anchor=[12332.5,-2110.5,.376]
const maintenance:Anchor=[12450.7,-2098.16,.8266]
function stengel(b:Batch){
  shop(b,depot,142.1,45.1,13.31,0x76423a,'depot')
  const {box,at,contact}=site(b,depot)
  const brick=runningBond(b,19.8,10.3)
  const rng=random(183)
  // A narrow continuous clerestory runs under the red brick parapet.
  // The concrete band wraps around the vehicle entrance on 126 St.
  for(const k of [-1,1]){
    const v=k*22.54,u=k*71.05
    for(let j=-3;j<=3;j++){
      const x=20.275*j
      box(x,v,8.25,20.29,.31,10.19,tint(0x8e5048,.92+rng()*.13),brick)
      contact(x,v,3.034,31,5.72)
    }
    for(let j=-1;j<=1;j++)box(u,j*15.01,8.25,.29,15.02,10.18,0x8f5147,brick)
    for(const y of [3.41,8.72,13.44]){
      const h=y===3.41?.68:y===8.72?1.203:.179
      const c=y===8.72?0xb2a58a:0x736960
      box(0,v,y,142.36,.37,h,c)
      box(u,0,y,.37,45.47,h,c)
    }
    box(-4.81,v,8.74,127.37,.412,1.07,0x29343a,'paint')
    for(let j=0;j<73;j++){
      const x=58.21-j*1.74
      box(x,v+k*.221,8.74,.085,.097,1.1,0x544e44)
      if(j%8===0){
        box(x,v+k*.53,8.73,.91,.706,.79,0xb3aea0)
        box(x,v+k*.899,8.73,.74,.054,.61,0x514c43)
      }
    }
    for(const y of [5.13,8.15,12.92])box(0,v,y,142.41,.533,.094,0x5c382f)
    for(let j=-3;j<=3;j++)box(u,j*5.71,11.01,.384,.055,4.36,0x69463b)
    box(u,9.64,5.84,.42,13.49,5.69,0x282629)
    box(u+k*.767,9.64,8.67,1.75,14.63,.24,0x443c31)
    for(const p of [3.09,9.16,15.35]){
      box(u+k*.221,p,5.84,.47,.518,5.65,0x553e30)
      box(u+k*.58,p,3.71,.25,.143,1.56,0xc4993f)
    }
  }
  // Two round medallions on the street corner.
  const badge='Casey Stengel • gate'
  if(!b.kit.has(badge)){
    const map=canvasMap(256,256,g=>{
      g.fillStyle='#183f80';g.fillRect(0,0,256,256)
      g.fillStyle='#f1f0e6';g.font='900 117px Helvetica, Arial, sans-serif'
      g.textAlign='center';g.fillText('MTA',127,169,230)
    })
    b.kit.set(badge,new T.MeshStandardMaterial({map:b.kit.keep(map),roughness:.58}))
  }
  b.ownSign(badge)
  for(const [u,v,yaw,t] of [[71.41,-18.1,Math.PI/2,0],[66.91,-23,Math.PI,1]]){
    const m=new T.Matrix4().makeRotationY(depot[2]+yaw).scale(new T.Vector3(2,2,1))
    b.add(roundel,t?badge:'paint',m.setPosition(at(u,v,7.23)),t?0xffffff:0xd0cbbb)
  }
  // Round exhaust stacks and the small ventilation fans on the light roof.
  for(let j=0;j<16;j++){
    const u=64-j*8.4,v=(rng()-.5)*28
    b.rod('paint',at(u,v,13.15),at(u,v,14.37),.461,0x91908a)
    b.rod('paint',at(u,v,14.33),at(u,v,14.57),.668,0xccc8bf)
  }
}

function facility(b:Batch){
  // The service hall continues beyond the short track-aligned footprint.
  // Surveyed returns resolve a lower shed and two office/stair towers.
  shop(b,maintenance,205.8,44.21,14.72,0xaaa49d,'garage')
  const {box,contact}=site(b,maintenance)
  const rng=random(631),masonry=runningBond(b,19.8,10.3)
  box(-26,-15.76,15.53,153.66,12.88,2.21,0xb9b1a8)
  for(let j=-5;j<=5;j++){
    const w=18.71,u=w*j
    const color=j>2?0x877d77:j< -1?0xd5c3a8:0xa77368
    box(u,-22.09,8.93,w,.413,11.45,tint(color,.93+.1*rng()),masonry)
    contact(u,-22.26,2.943,29,5.63)
    if(j<=2)box(u,-22.09,15.48,w,.61,2.19,0xc8bda4)
    if(j< -1)for(const y of [4.04,8.65,13.7])box(u,-22.39,y,w,.138,1.161,0x915852)
    if(j< -1)for(let i=-3;i<=3;i++){
      box(u+i*2.61,-22.49,13.71,2.459,.13,.94,tint(0x272d39,.59+.62*rng()),'paint')
      box(u+i*2.61,-22.52,9.73,2.5,.123,.105,0x524044)
    }
    else if(j<3){
      for(let row=0;row<3;row++)for(let i=-4;i<=4;i++){
        const n=u+i*1.97,h=5.4+3.8*row
        box(n,-22.304,h,1.968,.067,1.18,tint(0x916159,.85+.31*rng()))
        if(rng()>.73)box(n,-22.41,h,1.72,.14,1.17,0x382d2c,'paint')
      }
    }else for(let i=-1;i<=1;i++){
      box(u+i*6.12,-22.32,7.57,.93,.125,7.799,0xa17062)
      for(const y of [6.44,10.17])box(u+i*6.12,-22.41,y,.342,.081,2.37,0x3f3637)
    }
  }
  box(102.91,0,8.91,.321,44.16,11.54,0x89837f)
  for(let i=-4;i<=4;i++){
    box(103.11,i*4.78,7.63,.247,.807,7.936,0xa27368)
    box(103.25,i*4.78,8.46,.09,.34,5.1,0x403735)
  }
  for(const [x,w] of [[-77.32,4.52],[50.76,5.23]]){
    box(x,-21.21,11.47,w,3.49,17.72,0xc3b69e)
    box(x,-23.01,10.98,w*.632,.197,15.83,0x233039,'paint')
    for(let j=0;j<12;j++)box(x,-23.129,3.87+j*1.29,w*.64,.08,.087,0x46413e)
    box(x,-23.19,10.97,.183,.09,15.79,0x49443e)
  }
  for(let i=0;i<25;i++){
    const q=94.12-7.89*i
    box(q,-14.22,16.3,5.81,6.1,2.44,0xcfc9ba)
    box(q,-14.22,17.87,4.2,3.14,.761,0xa9a698)
    box(q,7.22,14.83,7.51,8.14,.481,0x636f7a)
    for(const j of [-1,0,1])box(q,7.22+j*2.472,15.12,7.49,.131,.124,0xb8b7b2)
  }
}

// White and blue 40-foot buses in the two distinct parking grids.
// A single material per body part is shared with the surrounding shops.
function bus(b:Batch,a:Anchor,blue:boolean,y=2.92){
  const {box,at,contact}=site(b,a)
  const color=blue?0x295176:0xdddeda
  contact(0,0,y+.023,5.1,18.23)
  box(0,0,y+.78,2.51,12.13,.93,color)
  box(0,0,y+1.235,2.55,12.15,.276,blue?0xe5b328:0x204774)
  box(0,0,y+2.008,2.51,12.09,1.28,0x222f3a,'paint')
  box(0,0,y+2.807,2.53,12.104,.367,color)
  box(0,0,y+3.008,2.41,11.92,.169,0xe0ded6)
  box(0,-1.31,y+3.22,1.922,5.201,.32,0xc0c4c0)
  box(0,-3.12,y+3.387,1.51,1.38,.083,0x555d5d)
  box(0,6.109,y+2.678,1.981,.086,.29,0x151a1a)
  for(const v of [-3.47,3.66])b.add(tyre,'base',new T.Matrix4().makeRotationY(a[2])
    .scale(new T.Vector3(2.562,1,1)).setPosition(at(0,v,y+.48)),0x252526)
  for(const k of [-1,1]){
    for(let j=-5;j<=5;j+=2)box(k*1.261,j,y+2,.055,.124,1.279,0x10181e)
    box(k*1.274,4.99,y+1.556,.052,1.319,2.246,0x151d21)
    box(k*.947,6.093,y+.8,.389,.125,.148,0xe8dfa4)
    box(k*1.025,-6.083,y+1,.139,.11,.353,0xb2432d)
  }
}

// Parking and inspection lanes east of the depot, across 126 Street.
// This is the foreground that slides across the window just as the
// Unisphere comes out from behind the tennis stadium.
function eastLot(b:Batch){
  const yaw=.376,{box,at,contact}=site(b,[12402,-2261,yaw]),rng=random(126685)
  const asphalt=b.kit.has('asphalt')?'asphalt':'bed'
  const pavement=(corners:number[][],y:number,color:number)=>{
    flat(b,corners.map(([u,v])=>{
      const p=at(u,v,y)
      return [p.x,p.z]
    }),y,color,asphalt)
  }
  pavement([[-22,0],[131,-6],[88,72],[68,84],[45,96],[9,125],[-17,123],[-17,92],[-22,89]],3.015,0x85827b)
  pavement([[-23,.1],[-.4,.1],[-.4,118],[-17,118],[-17,91],[-23,88]],3.03,0x767478)
  const yellow=0xb69e5d
  for(const u of [-17.3,-6.85]){
    box(u,43,3.105,.353,86,.179,0xb1a89b)
    box(u,43,3.196,.352,85,.012,yellow)
  }
  for(const i of [-4,-3,-2,-1,0,1,2,3,4,5,6])box(-12+i*.86,3.15,3.055,.488,4.56,.022,0xc7c6b8)
  for(let i=0;i<7;i++)box(-11.78,10.92+i*10.7,3.053,.128,3.16,.022,0xb5ac79)
  // Faded yellow stripes, concrete wheel stops and oil-darkened bays.
  for(let i=0;i<22;i++){
    const v=6.6+i*3.276
    box(21.2,v,3.032,39.87,.116,.019,tint(yellow,.71+rng()*.46))
    if(i===21)continue
    box(1.93,v+1.63,3.09,.216,2.63,.166,0xafa99d)
    if(rng()>.48)contact(11+rng()*13,v+1.54,3.047,8+rng()*6,2.411)
  }
  for(let i=0;i<8;i++){
    box(53.04,4.801+i*3.29,3.036,13.9,.112,.021,yellow)
    box(19,88.643+i*3.34,3.036,39.77,.113,.021,yellow)
  }
  for(const v of [8.24,41.01,57.39,63.94,70.48]){
    const p=at(8.55,v,0)
    bus(b,[p.x,p.z,yaw+Math.PI/2],false,3.038)
  }
  for(let j=0;j<7;j++){
    if(j===4)continue
    const p=at(53.04,6.47+j*3.29,0)
    bus(b,[p.x,p.z,yaw-Math.PI/2],j===1,3.038)
  }
  for(const start of [75.44,90.31,105.21]){
    for(let j=0;j<(start>100?3:4);j++)for(let n=0;n<(start>100?2:3);n++){
      if(rng()<.18)continue
      const p=at(7.11+n*12.97+.65*rng(),start+j*3.34,0)
      bus(b,[p.x,p.z,yaw+Math.PI*.5],rng()>.41,3.038)
    }
  }
  for(const [v,blue] of [[26,false],[42,false],[65,true]] as const){
    const p=at(-4.09,v,0)
    bus(b,[p.x,p.z,yaw],blue,3.05)
  }
  // Mesh fence, painted barrier arms, gatehouse and light standards.
  const key='Stengel mesh'
  if(!b.kit.has(key)){
    const map=canvasMap(128,128,g=>{
      g.clearRect(0,0,128,128)
      g.lineWidth=5;g.strokeStyle='#373a40'
      g.beginPath()
      for(const s of [-1,1])for(let i=-4;i<=8;i++){
        g.moveTo(0,i*32);g.lineTo(128,i*32+s*128)
      }
      g.stroke()
    })
    map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(140,4)
    b.kit.set(key,new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide}))
  }
  b.ownSign(key)
  for(const u of [-18.4,.31]){
    for(const h of [3.45,5.69])box(u,40.5,h,.075,81,.079,0x686970)
    for(let i=0;i<=27;i++){
      box(u,i*3,4.536,.104,.104,3,0x585b5a)
      if(i%3===0)box(u,i*3,3.391,.254,.254,.695,0x9f9c92)
    }
    const m=new T.Matrix4().makeRotationY(yaw+Math.PI/2)
    b.add(grille,key,m.scale(new T.Vector3(81,2.38,1)).setPosition(at(u,40.5,4.47)),0xffffff)
  }
  box(-3.72,10.28,4.555,3.663,3.041,3.03,0x35536b)
  box(-3.72,10.28,5.17,3.739,3.143,1.152,0x1b2c32,'paint')
  for(const u of [-5.56,-3.73,-1.88])box(u,10.28,5.159,.102,3.253,1.222,0xd3cfc3)
  box(-3.72,10.28,6.116,4.408,3.549,.22,0xa4a6a6)
  for(const u of [-6.374,-.98]){
    box(u,9.124,3.79,.18,.185,1.547,0xb89430)
    box(u,9.124,4.14,.19,.194,.252,0x393535)
  }
  for(const v of [19,72]){
    box(-15.1,v,4.21,4.21,.115,.135,0xd6d3c3)
    for(let j=0;j<5;j++)box(-16.71+j*.82,v,4.209,.337,.12,.146,0x904139)
  }
  for(const [u,v] of [[-18.4,42],[.31,73],[60.9,33],[109,18]]){
    const p=at(u,v,0)
    lamp(b,p.x,p.z,16.66,3.04,yaw)
  }
}

function shed(b:Batch){
  const {box,at}=site(b,[12040,-2018.82,.379])
  box(0,0,3.31,55.42,7.72,1.31,0x7d7469)
  for(let i=-25;i<=25;i+=5)for(const k of [-1,1]){
    box(i,k*3.4,5.21,.189,.183,3.14,0x45423a)
    span(b,'paint',at(i,0,7),at(i,k*3.96,6.5),.092,.101,0x747163)
  }
  for(const k of [-1,1])span(b,'base',at(0,0,7.19),at(0,k*3.96,6.68),55.74,.162,0x676258)
}

export function coronaDepot(b:Batch){
  const road=b.kit.has('asphalt')?'asphalt':'bed'
  flat(b,[[11843,-1946],[12013,-2013],[12185,-2078],[12475,-2187],[12562,-2105],
    [12514,-2019],[12376,-1963],[12121,-1853],[11850,-1911]],2.896,0x746f69,'stone')
  flat(b,[[12023,-2011],[12375,-2162],[12512,-2166],[12402,-2015],[12301,-1979],[12215,-2056],
    [12175,-2047],[12039,-1997]],2.92,0x918f8a,road)
  flat(b,[[12122,-1895],[12195,-1920],[12266,-1954],[12316,-1984],[12331,-1974],
    [12182,-1907],[12094,-1887]],2.968,0x837c72,road)
  shop(b,[12156.5,-2055.5,.376],84.8,26.1,16.22,0xa39783)
  stengel(b)
  facility(b)
  eastLot(b)
  shop(b,[12080.25,-2116.75,.37],19.1,23.6,10.23,0xaaa496)
  const sub=site(b,[12080.25,-2116.75,.37])
  sub.box(0,-9.1,12.157,16.05,4.26,4.11,0xaa9f8c)
  sub.box(0,-9.1,14.22,16.45,4.61,.37,0x6f6e66)
  shop(b,[12190.5,-1916,.368],26.6,9.6,12.01,0xdfdacb)
  shop(b,[12153.1,-1907.2,.374],44.03,8.15,8.85,0xaea99e)
  shed(b)
  const rng=random(46229),row=site(b,[12340,-2060.3,.376])
  for(let j=0;j<3;j++)bus(b,[12241.55+j*3.26,-2088.8-j*1.29,.376],false)
  for(let k=0;k<3;k++){
    for(let i=0;i<6;i++){
      const p=row.at(-28+i*12.92,(k-1)*3.36,0)
      if(rng()<.12)continue
      bus(b,[p.x,p.z,.376+Math.PI*(rng()>.5?.5:-.5)],rng()<.15)
    }
  }
  for(let i=0;i<12;i++){
    const x=12297+2.21*i,z=-2026.21+2.65*i
    if(i===3||i===4)continue
    bus(b,[x,z,-.89],rng()<.148)
  }
  for(const [x,z] of [[12006,-2021],[12103,-2033],[12215,-2076],[12293,-2040],[12363,-2049]]){
    lamp(b,x,z,12.22,2.913,.376)
  }
}
