import type {Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Layout,Axis,Line} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {panel} from './mixed-station.ts'
import {wayfinding} from './union-stairs.ts'
import {lobby} from './paid-halls.ts'
import {gates} from './broadway-96-control.ts'
import {agent} from './broadway-local-control.ts'
import {cross,directions,flipped,full,platformY} from './broadway-local-plan.ts'
import {edge,streetStair} from './broadway-local-halls.ts'
import {collegeCab} from './broadway-local-college.ts'
import {collegeTower} from './broadway-local-heights-tile.ts'

export type HeightsStop='113'|'114'|'115'
type Flight=[end:number,offset:number,width:number]
type Control={d:number;a:number;z:number;extent:number;stairs:Flight[];booth?:number}
export function westSideControl(id:HeightsStop,k:number):Control{
  if(id==='115'){
    if(k>0)return {d:5.391,a:-1.332,z:18.32,extent:23.488,stairs:[[17.86,20.382,3.557]]}
    return {d:-3.452,a:-20.056,z:12.952,extent:27.452,booth:1.057,
      stairs:[[-19.47,16.742,2.312],[12.489,16.716,2.243]]}
  }
  if(id==='114'){
    if(k>0)return {d:-1.715,a:-22.179,z:19.283,extent:23.12,booth:1.86,
      stairs:[[-21.75,20.7,2.358],[18.75,21.01,2.318]]}
    return {d:-1.016,a:-7.342,z:18.241,extent:19.345,booth:-4.19,stairs:[[17.72,16.429,2.924]]}
  }
  return {d:k*1.936,a:k>0?-15.558:-7.391,z:k>0?7.391:15.558,extent:20.76,booth:k*5.05,
    stairs:[[-k*15.084,17.513,2.273]]}
}
export const side157=(k:number)=>k>0?-8.81:11.68
export const end157=35.876
const numbers={'113':'157','114':'145','115':'137'}
const bands={'113':0x457262,'114':0x445c70,'115':0x912f40}

export function heightsAccess(ctx:BayContext,line:Line){
  const {deck,north}=ctx,id=ctx.id as HeightsStop
  if(id==='115'&&deck.uptown)collegeTower(ctx)
  const {d}=westSideControl(id,deck.uptown?1:-1)
  // At 145 St each platform center is 33 m off the station midpoint.
  const lift=id==='115'?deck.uptown?'EL519':'EL520':undefined
  ctx.fare((line.axis.d-deck.d)*north+d,numbers[id]+' St & Broadway',full,lift,true)
}

export function heights(state:Layout,b:Batch,axis:Axis,street:number,id:HeightsStop){
  const name=numbers[id]+' St',band=bands[id]
  for(const k of [-1,1]){
    const {a,z,d,stairs,extent,booth}=westSideControl(id,k)
    const x=edge(state,k),u=x+k*.907
    const above=stairs.map(([end,offset,w])=>{
      const s=Math.sign(end),sign=(end>0?'N':'S')+(k>0?'E':'W')+' corner'
      return streetStair(state,b,s>0?axis:flipped(axis),s*end,k*offset*s,w,street,platformY,name+'|'+sign)
    })
    const open=[{k:-k,d,w:full}]
    if(id==='113'){
      // The two pairs both emerge on one corner. Keep the second stair
      // and its short approach in the cross street, below the sidewalk.
      const arm=cross(axis,side157(k),0,k),half=1.881
      open.push({k,d:side157(k),w:2*half})
      const well=streetStair(state,b,arm,end157,0,2.329,street,platformY,name+'|'+(k>0?'SE':'NW')+' corner')
      lobby(state,b,state.main,box(arm,extent,end157+.438,-half,half),platformY,
        {open:[{k:-2,d:0,w:2*half}],above:[well],lights:[0],band})
    }
    if(id==='115')above.push(collegeCab(state,b,axis,k,street))
    const hall=box(axis,a,z,x,k*extent)
    lobby(state,b,state.main,hall,platformY,{above,open,lights:[k*(extent-1.121),k*14.407],band})
    gates(state,b,cross(axis,d,u,k),0,1,name+' & Broadway',true,{entry:directions(k),side:k})
    if(booth!==undefined)agent(state,b,axis,booth,k*(extent-.908),-k,id==='114'&&k>0)
    run(state,b,axis,()=>{
      const up=wayfinding(b,'Exit '+name+'|'+(k>0?'NE':'NW')+' corner')
      const down=wayfinding(b,'Exit '+name+'|'+(k>0?'SE':'SW')+' corner')
      if(stairs.length>1)panel(b,d,16.611*k,platformY,2.535,up,down)
      if(id==='115'){
        const cab=wayfinding(b,'Exit 137 St','',k>0?'EL519':'EL520')
        panel(b,d-1.71,k*(k>0?15.794:20.466),platformY,2.64,up,cab)
      }
      if(id==='113'){
        const out=k>0?down:up
        panel(b,-k*1.112,k*18.792,platformY,2.572,out,out)
      }
    })
  }
}
