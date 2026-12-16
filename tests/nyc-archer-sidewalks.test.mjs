// Reach every street landing through its real fare array, in either
// direction. Include the turns between flights, not just each run alone.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {fixture,close} from './atlas-station.mjs'
import {headroom} from './hub-rays.mjs'
import {levelRise} from '../src/nyc-grades.ts'
import {archerPlace} from '../src/nyc-archer-site.ts'
import {archerDaylight,firstDaylight} from '../src/scene/hub-light.ts'

function paths(t,id,route,dir){
  const scene=fixture(t,id,route,dir)
  const {nyc,plan,course,stop,f}=scene
  const ray=headroom(scene)
  const level=stop.nyc.level,k=-dir
  assert.ok(Number.isFinite(firstDaylight(course,stop.d)))
  const at=([v,u,h])=>({d:stop.d+v*k,x:(plan.left+plan.right)/2+u*k,height:h-levelRise(id,level)})
  const eye=p=>new Vector3().copy(archerPlace(course,stop.d,p.d,p.x,f+p.height+1.656))
  const walk=(from,to)=>{
    const start=at(from),end=at(to)
    let p=start
    const count=Math.ceil(Math.hypot(start.d-end.d,start.x-end.x)/.38)
    for(let i=0;i<count;i++){
      const next=nyc.walk(p.d,p.x,(end.d-start.d)/count,(end.x-start.x)/count,p.height)
      const why=route+' '+dir+' '+from+' to '+to+' step '+i+' at '+[(p.d-stop.d)*k,(p.x-(plan.left+plan.right)/2)*k].map(n=>n.toFixed(2))
      close(next.d,start.d+(end.d-start.d)*(i+1)/count,why)
      close(next.x,start.x+(end.x-start.x)*(i+1)/count,why)
      ray?.(eye(p),eye(next),why)
      p=next
    }
    close(p.height,end.height,'level on arrival '+to)
  }
  return (h,...points)=>{
    const path=points.map(([v,u,y])=>[v,u,h=y??h])
    const light=p=>archerDaylight(id,level,p[0],at(p).height)
    assert.equal(light(path[0]).outside,path[0][2]>15?1:0)
    assert.equal(light(path.at(-1)).outside,1)
    for(let i=1;i<path.length;i++){
      walk(path[i-1],path[i])
      walk(path[i],path[i-1])
    }
  }
}

for(const route of ['E','J','Z'])for(const dir of [1,-1]){
  test('G05 paid crossovers through Parsons and 153 St street gates '+route+' '+dir,t=>{
    const go=paths(t,'G05',route,dir)
    const east=[[88.9,0],[106.43,0],[106.43,-6.91],[149.862,-6.91]]
    go(4.039,...east,[149.862,-30.972,7.849],[137.892,-30.972,11.659])
    go(4.039,...east,[154.623,-6.91],[154.623,-37],[135.981,-37,11.659])
    go(4.039,[88.9,0],[128.63,0],[128.63,11.963,8.0014],[116.71,11.963,11.9638])
    go(4.039,[88.9,0],[133.94,0],[133.94,15.145],[113.92,15.145,11.9638])
    go(3.942,[-80.391,0],[-89,0],[-89,-13.535],[-38.819,-13.535],[-38.819,-28,9.4284])
    go(3.942,[-80.391,0],[-89,0],[-89,14.554],[-40,14.554,9.4284])
    go(3.942,[-80.391,0],[-89,0],[-89,17.382],[-42.862,17.382,9.4284])
    go(3.942,[-80.391,0],[-89,0],[-89,17.382],[-36.422,17.382,9.4284],
      [-36.422,16.563],[-34,16.563],[110,9.5267,11.9638],[113.615,9.5267])
    go(3.942,[-80.391,0],[-89,0],[-89,19.75],[-111.7,19.75,9.4284])
  })
}

for(const route of ['E','J','Z'])for(const dir of [1,-1]){
  test('G06 both fare areas, four corners, railroad lobby and all six bridge stairs '+route+' '+dir,t=>{
    const go=paths(t,'G06',route,dir)
    const north=[[17.856,-5.24],[17.856,-16.903]]
    for(const v of [4.071,28.48])go(3.964,...north,[v,-16.903],[v,-35.723,10.236])
    const west=[[.283,5.607],[.283,17.086]],east=[[6.815,5.414],[6.815,17.086]]
    go(3.964,...west,[-17.262,17.086,10.236])
    go(3.964,...east,[40.831,17.086,10.236])
    for(const k of [-1,1]){
      const x=7.834+k*.896
      go(3.964,...east,[x,17.086],[x,41.595,10.236])
    }
    for(const u of [49.61,59.602,73.833,87.669,97.058,118.4225]){
      go(22.388,[-5.02,29.646],[-.211,29.646],[-.211,u],[-21.076,u,16.758])
    }
  })
}


for(const dir of [1,-1]){
  test('G07 paid balcony to Metropolitan Avenue and 89 Avenue '+dir,t=>{
    const go=paths(t,'G07','E',dir)
    for(const u of [22.242,24.723]){
      go(0,[36.17,0],[25.616,0,3.9624],[25.616,4.093],[15.134,4.093],
        [15.134,u],[-16.456,u,11.8872])
    }
    for(const k of [-1,1])for(const u of [16.558,18.442,20.65]){
      const x=k*.839
      go(0,[54.432,x],[68.331,x,3.9624],[68.331,4.093],[97.73,4.093],
        [137.53,4.093],[137.53,u],[170.865,u,12.4968])
    }
  })
}

