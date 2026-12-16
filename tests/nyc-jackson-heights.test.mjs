import assert from 'node:assert/strict'
import test from 'node:test'
import {position,local} from '../src/scene/hub-plan.ts'
import {q,r,link,curb,el,ind} from '../src/scene/jackson-lifts.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {crossLevel} from './cross-level.mjs'
import {ride,liftMouth,multistop} from './paid-lift.mjs'

const at=axis=>(d,x)=>position(axis,d,x)
const Q=at(q),R=at(r),C=at(curb),L=at(link)
const G=at({...q,h:curb.h}),A=at({...q,h:r.h})

const runs=process.env.ATLAS_ALL?['7','7X','E','F','FX','M','R']:['7X','E']
for(const service of runs)for(const dir of [-1,1]){
  test('74 St–Roosevelt Av step-free connection from '+service+' direction '+dir,t=>{
    const data=crossLevel(t,service.startsWith('7')?'710':'G14',service,dir)
    const {state,both,nyc,at}=data
    const cars=Object.fromEntries(hubLifts(state).map(c=>[c.spec.code,c]))
    assert.equal(Object.keys(cars).length,4)
    const options={data,state,transfer:p=>{
      const t=at(p)
      return nyc.transfer(t.d,t.x,t.height)
    }}
    const east=multistop(data,cars.EL420,[q.h,curb.h,r.h,el.grid.h],[1,2],[3,1,2,0])
    const west=multistop(data,cars.EL421,[ind.grid.h,link.h,q.h],[1],[2,1,0])
    for(const c of [cars.EL422,cars.EL423]){
      ride(options,c,false,true)
      ride(options,c,true,true)
    }
    both('Street doors',[east[1],C(19.408,7.484)])
    both('IND link',[west[1],L(11.502,-6.127),L(11.502,6.562),liftMouth(cars.EL422,true)])
    both('Lower mezzanine',[west[2],Q(6.204,-9.747),Q(-3.631,-9.791),Q(-3.631,-13.358),east[0]])
    both('Upper mezzanine',[east[2],R(18.275,7.484),R(18.275,-4.934),R(-13.397,-4.934),liftMouth(cars.EL423)])
    both('Doubled back via Victor Moore station house',[
      Q(26.154,-9.684),Q(26.154,-14.291),G(17.346,-14.291),G(17.346,-17.812),
      G(17.346,-9.419),G(16.631,-9.419),A(26.428,-9.419),A(26.428,-13.358),A(20.69,-13.358)])
    both('Terminal gates',[G(17.346,-17.812),G(17.346,-19.673),G(9.321,-19.673),G(26.231,-19.673)])
    for(const [point,axis] of [[west[0],ind.grid],[east[3],el.grid],
      [liftMouth(cars.EL422),ind.grid],[liftMouth(cars.EL423,true),el.grid]]){
      const p=local(axis,point)
      both('Platform elevator approach',[point,position(axis,p.d,p.x-1.027*Math.sign(p.x))])
    }
  })
}
