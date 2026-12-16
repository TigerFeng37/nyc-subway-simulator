// The landing over Grant Avenue's three stairs is the street house.
// Older IND platforms to the west have barred and lit galleries above
// the station. Here there are just windows, two door banks and daylight.
import {MeshStandardMaterial,RepeatWrapping} from 'three'
import type {Crossing} from './paid-station.ts'
import type {Wall} from './atlas-wall.ts'
import type {BayContext} from './nyc-bay.ts'
import {random,type Batch} from './geometry.ts'
import {plate,label} from './union-signs.ts'
import {canvasMap} from './materials.ts'
import {avenue,street,type Layout,type Line} from './hub-plan.ts'
import {run,box} from './hub-room.ts'
import {lobby} from './paid-halls.ts'
import {cuts,wells} from './paid-wells.ts'
import {controlRow,roof,newsstand} from './fulton-ticket.ts'

const level=4.421,axis=avenue(level),width=5.699
const gate=39.476,exit=50.117,start=-12.174
const frame=0x343f3a,pale=0xf2d451

// A 10-inch tile stands on end. Batch.sweep maps horizontal texture
// coordinates up the wall, so the long side lies across the canvas.
export function grantGlaze(b:Batch){
  const key='ind-grant-portrait'
  if(b.kit.has(key))return key
  const map=canvasMap(768,768,(p,w,h)=>{
    const r=random(571)
    p.fillStyle='#7c7a60';p.fillRect(0,0,w,h)
    for(let i=0;i<w;i+=64)for(let j=0;j<h;j+=32){
      const v=Math.floor(236+r()*18)
      p.fillStyle='rgb('+v+','+v+','+(v-4)+')';p.fillRect(i+.51,j+.51,62.98,30.98)
      p.fillStyle='#fffdf090';p.fillRect(i+1,j+1,62,.91)
      p.fillStyle='#716d6841'
      for(let n=0;n<28;n++)p.fillRect(i+2+58*r(),j+2+26*r(),.87,1.67)
    }
  })
  map.wrapS=map.wrapT=RepeatWrapping
  b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),bumpMap:map,bumpScale:.005,roughness:.41}))
  return key
}

export function grantMarker({ctx:{b},line,box,face,bays}:Wall){
  const green=0x245241,accent=0x8ab691
  line(2.165,2.572,accent,.011)
  line(2.241,2.495,green,.019,grantGlaze(b),3.048)
  const title=plate(b,'ind-grant-name',562,120,(p,w,h)=>{
    p.fillStyle='#c6d9bb';p.fillRect(0,0,w,h)
    label(p,'GRANT',w/2,h/2,85,w-28,'#274739','center')
  })
  bays(4.572,(d,i,free)=>{
    if(!free)return
    box('base',d,1.138,.123,2.045,.027,green)
    if(i%2)face(title,d+1.074,1.864,.815,.174,.042)
    for(let j=-4;j<=4;j+=2)box('paint',d+j*.127,2.386,.108,j===0?.254:.129,.027,accent)
  })
}

function access(ctx:BayContext,line:Line){
  const {b,deck,f}=ctx,x=(deck.left+deck.right)/2
  const bank=wells(ctx,line,level,roof,'Manhattan & Queens','A',undefined,'Exit Grant Av & Pitkin Av')
  for(const [v,k] of [[-5.061,1],[10.934,-1],[28.251,1]]){
    const q=bank.stairs(v,k,2.324)
    const l=(q.z-q.a-1.16)/2,dir=q.ascent!,foot=dir>0?q.a:q.z
    // Ochre rails continue past the middle landing. Dark balusters
    // below the pale handrail wrap the head on three sides.
    for(const s of [-1,1]){
      const edge=x+s*1.052
      for(const i of [0,1]){
        const d=foot+i*dir*(l+1.16),y=f+.926+level*i/2
        b.rod('paint',b.coord(d,edge,y),b.coord(d+dir*l,edge,y+level/2),.043,pale)
      }
      for(let d=q.a+.117;d<q.z;d+=.156)b.box('column',d,x+s*1.15,f+level+.54,.024,1.045,.025,frame)
      b.pipe('paint',q.a,q.z,x+s*1.15,f+level+1.061,.033,pale)
    }
  }
}

function clerestory(b:Batch,d:number,s:number){
  const x=s*(width-.083)
  b.box('rubber',d,x,2.138,.087,.965,2.916,frame)
  for(const j of [-1,0,1])for(const k of [-1,1]){
    const v=d+j*.927
    b.box('light',v,x-s*.046,2.138+k*.226,.054,.404,.894,k===1?0xb8ccd0:0x939ea0)
    b.box('glass',v,x-s*.081,2.138+k*.226,.023,.402,.894,0x849b99)
  }
  b.box('steel',d,x-s*.133,1.644,.28,.066,3.049,0xa6a795)
}

function house(state:Layout,b:Batch){
  const ctx=state.main.ctx[0],q=box(axis,start,exit,-width,width)
  lobby(state,b,state.main,q,roof,{...cuts(state,level),band:0})
  state.blocks.push(box(axis,gate-.858,exit+.35,-width,width))
  run(state,b,axis,()=>{
    b.box('base',(start+exit)/2,0,roof-.011,width*2,.019,exit-start,0xf6efd8)
    for(const s of [-1,1]){
      for(const d of [-8.382,4.572,20.574,34.29,44.966])clerestory(b,d,s)
      // Plaster, a pale field and a narrow green cornice below the
      // grid of flush fluorescent fittings.
      b.box('base',(start+exit)/2,s*(width-.041),2.775,.06,.151,exit-start,0x325b4d)
      for(const j of [1.12,3.992])for(let d=start+1.597;d<exit;d+=3.658){
        b.box('steel',d,s*j,roof-.063,.326,.058,1.293,0xafa996)
        b.box('strip',d,s*j,roof-.102,.219,.034,1.202,0xffffe9)
      }
      // Door pairs west onto Grant Avenue.
      for(const j of [-1,0,1]){
        const x=3.584*s+j*.913
        b.box('steel',exit-.098,x,1.139,.893,2.278,.123,0xa2a39a)
        b.box('light',exit-.165,x,1.512,.692,1.073,.019,0xc3cfd3)
        b.box('glass',exit-.184,x,1.512,.681,1.068,.024,0x798d8e)
        b.box('chrome',exit-.227,x,1.019,.686,.051,.064,0x818784)
      }
    }
    for(let d=start+.731;d<exit;d+=1.219)
      b.box('base',d,0,roof-.015,2*width,.027,.023,0x918b77)
    for(let i=-9;i<=9;i++)b.box('base',(start+exit)/2,i*.6096,roof-.016,.021,.027,exit-start,0x918b77)
    newsstand(state,b,axis,29.312,-width)
  })
  run(state,b,street(level),()=>controlRow(ctx,b,-gate,-1,
    {d:0,w:2*width,label:'Grant Av',short:4,booth:true,help:true,machine:true,routes:'A'}))
  return [{axis,a:start+1.217,z:gate-2.641,lanes:[-2.707,2.717],spacing:11.416}]
}

export const grantAvenue:Crossing={
  tracks:{A57:{service:'A',grid:avenue(0)}},access,
  parts:[{name:'Grant Avenue street house',make:house}]
}
