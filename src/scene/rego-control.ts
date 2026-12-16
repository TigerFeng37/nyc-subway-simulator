// Keep the public walk separate from each paid platform. The free
// crossovers at Rego Park, Newtown and Elmhurst are at different ends.
import {regoHalf as half,regoRoof as roof} from '../nyc-rego-site.ts'
import type {Layout,Axis} from './hub-plan.ts'
import {crossAxis} from './hub-curve.ts'
import {box,run,blade} from './hub-room.ts'
import {HALF,type Batch} from './geometry.ts'
import {queensBank,vending} from './queens-fares.ts'
import {booth} from './atlas-stack-gates.ts'
import {wayfinding} from './union-stairs.ts'
import {partition} from './queens-screen.ts'
import {mosaic} from './bmt-ceramic.ts'
import {label} from './union-signs.ts'

const rail='MR'
const ends:Record<string,[string,string]>={
  G09:['67 Av','67 Dr'],G10:['63 Dr','64 Av & 64 Rd'],G11:['59 Av & Woodhaven Blvd','92 St'],
  G12:['Broadway & Justice Av','54 Av'],G13:['82 St & Britton Av','Elmhurst Av & 45 Av']
}
function arrows(b:Batch,axis:Axis,state:Layout){
  const {id}=state.main
  const [west,east]=ends[id]
  const choices:Record<string,number[]>={
    G09:[-51.641,-18.711,18.711,51.641],G10:[8.635,32.76,57.48],
    G11:[-12.208,18.823,45.063,71.44],G12:[16.162,55.084,94.362,119.27],G13:[-63.911,-36.793,25.413,56.28]
  }
  run(state,b,axis,()=>{
    for(const v of choices[id])blade(b,v,0,roof-.091,3.579,
      wayfinding(b,'Exit '+east),wayfinding(b,'Exit '+west))
    if(id!=='G13'&&id!=='G10')return
    const named=id==='G13'?['BRITTON AVE.','ELMHURST AVE.']:['63RD DRIVE','64TH ROAD']
    for(const k of [-1,1]){
      const text=named[k>0?1:0]
      const key=mosaic(b,'avenue-'+text,741,173,(p,w,h)=>{
        p.fillStyle=id==='G13'?'#302f75':'#225574';p.fillRect(0,0,w,h)
        label(p,text,w/2,67,98,w-68,'#fff9e3','center')
        p.fillStyle='#fff9e3';p.fillRect(99,132,545,9)
        p.beginPath();p.moveTo(43,136);p.lineTo(128,119);p.lineTo(128,153)
        p.moveTo(w-43,136);p.lineTo(w-128,119);p.lineTo(w-128,153);p.fill()
      },14,'queens-')
      for(const s of [-1,1]){
        const v=id==='G13'?k*45.43:k<0?32.311:47.68
        b.face(key,v,s*(half-.03),1.883,2.145,.502,-s*HALF)
      }
    }
  })
}

export function regoControl(state:Layout,b:Batch,axis:Axis){
  const {main}=state,{id}=main,[west,east]=ends[id]
  const bank=(d:number,k:number,n:number,wheels=0,code='')=>
    queensBank(state,b,axis,d,-half,half,k,k<0?west:east,rail,roof,n,code,wheels)
  function agent(d:number,code:string){
    run(state,b,axis,()=>booth({...main.ctx[0],b},d,0,1,0,code))
    state.blocks.push(box(axis,d-1.081,d+1.081,-.911,.911))
  }
  function screen(a:number,z:number,x:number){
    run(state,b,axis,()=>partition(b,a,z,x,0,roof))
    state.blocks.push(box(axis,a,z,x-.069,x+.069))
  }
  function across(v:number,l:number,r:number){
    run(state,b,crossAxis(axis,v),()=>partition(b,l,r,0,0,roof))
    state.blocks.push(box(axis,v-.066,v+.066,l,r))
  }
  function separated(s:number,a:number,z:number,wire:number,middle?:number,count=0){
    const x=s*wire
    if(middle===undefined){screen(a,z,x);return}
    const margin=5.476
    screen(a,middle-margin,x)
    screen(middle+margin,z,x)
    queensBank(state,b,crossAxis(axis,middle),x,-margin,margin,-s,id==='G12'?'Broadway':'Broadway & Elmhurst Av',
      rail,roof,count,'',0,s>0?'Forest Hills':'Manhattan & Brooklyn')
  }
  function outer(s:number,wire:number,d:number,k:number,n:number,wheels:number,out=0){
    const l=s<0?-half:wire,r=s<0?-wire:half
    const title=id==='G10'&&d<0?'63 Rd':k<0?west:east
    queensBank(state,b,axis,d,l,r,k,title,rail,roof,n,'',wheels,
      s>0?'Forest Hills':'Manhattan & Brooklyn',out)
  }
  arrows(b,axis,state)
  switch(id){
    case 'G09':
      bank(-65.203,-1,4,0,'N331')
      bank(65.745,1,0,4)
      vending(state,b,axis,-70.047,half-.644,-1,2)
      return
    case 'G11':
      bank(-18.946,-1,7,0,'N329')
      bank(78.133,1,3)
      vending(state,b,axis,-24.65,6.381,-1,3)
      return
    case 'G10':
      // Standalone 63 Road booths and stairs, then the cross-platform
      // pair of broad stairs immediately west of the staffed control.
      across(-62.601,-half,half)
      across(-38.053,-half,half)
      state.blocks.push(box(axis,-62.58,-38.077,-half,half))
      for(const s of [-1,1]){
        screen(-94.8,-62.601,s*4.14)
        outer(s,4.14,-81.16,-1,0,s>0?2:1)
        separated(s,12.068,66.303,4.235)
        outer(s,4.235,12.068,-1,s<0?3:0,s>0?2:0,s>0?2:0)
        outer(s,4.235,66.303,1,0,2)
      }
      bank(-12.591,1,3,0,'N330')
      vending(state,b,axis,4.105,-5.939,1,3)
      return
    case 'G12':
      // Two abandoned Manhattan stairs face a narrowed western end.
      // The only paid cross-passage is east of the two middle banks.
      across(-32.316,-half,4.207)
      state.blocks.push(box(axis,-74.4,-32.316,-half,4.207))
      for(const s of [-1,1]){
        separated(s,10.308,61.042,4.258,35.049,s<0?5:3)
        outer(s,4.258,10.308,-1,2,0)
      }
      across(61.042,-4.258,4.258)
      queensBank(state,b,axis,85.62,-half,half,1,east,rail,roof,0,'',2,'',2)
      agent(35.049,'N327')
      vending(state,b,axis,27.441,-3.421,1,3)
      return
    default:
      // Under the western street flight the last pair of stairs is
      // connected on the paid side. The middle passage is public.
      across(-81.295,-half,half)
      for(const s of [-1,1]){
        separated(s,-68.045,66.281,4.079,0,5)
        outer(s,4.079,-68.045,-1,0,2,s<0?2:0)
        outer(s,4.079,66.281,1,0,s>0?3:2,s>0?2:0)
      }
      agent(0,'N325A')
      vending(state,b,axis,-8.451,-3.264,1,3)
  }
}
