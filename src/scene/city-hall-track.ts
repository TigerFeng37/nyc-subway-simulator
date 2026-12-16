import type {CityHallLoop} from '../nyc-city-hall.ts'
import {bridgeLength} from '../nyc-disused.ts'
import {oldIslandEnds} from './disused-ends.ts'
import {PI,random,type Batch,type ProfilePoint} from './geometry.ts'

function roadbed(b:Batch,loop:CityHallLoop,a:number,z:number){
  const {start,finish}=loop
  const dirty=random(640)
  b.sweep('bed',a,z,[[-2.57,-.286,.44],[-1.49,-.31,.74],[-.31,-.318],
    [-.13,-.429,.37],[.13,-.429,.37],[.31,-.318],[1.49,-.31,.76],[2.56,-.286,.4]],0x8d7e70,1.86,.83)
  b.sweep('steel',a,z,[[-.115,-.389],[.115,-.389]],0x38332e,1,.67)
  // Keep the running faces at standard gauge. The check rail follows
  // the inside of the tight curve, with a flared throat at either end.
  for(const sign of [-1,1]){
    const x=sign*.7515
    b.sweep('grime',a,z,[[x-.071,-.151],[x-.069,-.132],[x-.012,-.111],[x-.012,-.04],
      [x+.012,-.04],[x+.012,-.111],[x+.069,-.132],[x+.071,-.151]],0x84593a,1.8,.67)
    b.sweep('chrome',a,z,[[x-.036,-.043,.4],[x-.032,-.004],[x-.025,0],[x+.025,0],[x+.032,-.004],
      [x+.036,-.043,.4]],0xcec8b7,1,.58)
  }
  const lead=start-12,end=finish+116
  b.sweep('steel',Math.max(a,lead),Math.min(z,end),[[-.672,-.135],[-.672,-.011],[-.614,-.011],[-.614,-.104],[-.556,-.135]],
    0x947b65,.84,.55,d=>.093*Math.max(0,1-Math.min(d-lead,end-d)/1.62))
  // The covered rail is on the wall side through the former platform.
  b.sweep('grime',a,z,[[-1.278,-.061],[-1.212,-.047],[-1.212,.066],[-1.163,.066],[-1.163,.028]],
    0x766455,1,.78)
  b.sweep('column',a,z,[[-1.305,-.018,.36],[-1.305,.159],[-1.093,.159],[-1.093,.122]],0x948579,1,.78)
  for(let i=Math.ceil((a-loop.edge-.073)/.61);i<(z-loop.edge-.073)/.61;i++){
    const d=loop.edge+i*.61+.073
    const tilt=b.frame(d).pitch
    b.box('sleeper',d,0,-.235,2.635,.163,.218,dirty()<.4?0x6b5040:0x755843,0,tilt)
    for(const x of [-.7515,.7515]){
      b.box('steel',d,x,-.151,.306,.022,.201,0x5c4b3d,0,tilt)
      if(d>start-6&&d<finish+6)for(const s of [-1,1])
        b.box('grime',d,x+s*.091,-.12,.052,.06,.045,0xa37454,0,tilt)
    }
    if(i%4===0)b.box('column',d,-1.263,-.069,.19,.182,.153,0x604c41,0,tilt)
  }
}

function profile(r:number):ProfilePoint[]{
  const points:ProfilePoint[]=[[-2.49+r,-.362,.35],[-2.49+r,1.24,.92]]
  for(let i=0;i<=18;i++){
    const a=i*PI/18
    points.push([-(2.49-r)*Math.cos(a),2.2+(2.12-r)*Math.sin(a),1-.41*Math.sin(a)])
  }
  return [...points,[2.49-r,1.24,.92],[2.49-r,-.362,.35]]
}

// Cast arch rings, twin cable runs, insulators, a raised bench and
// alternating service lamps continue round both blind curves.
function runningTunnel(b:Batch,a:number,z:number){
  const seam=profile(.036),ring=profile(0)
  b.sweep('liner',a,z,ring,0x887762,2.93,.94,undefined,
    d=>.7+.3*Math.cos((d-1.25)*PI/7.5)**2)
  for(let i=0;i<(z-a)/3.75;i++){
    const u=a+3.75*i
    b.sweep('column',u,Math.min(u+.133,z),seam,0x584e40)
    for(const sign of [-1,1]){
      b.box('column',u+.066,sign*2.18,1.193,.053,1.781,.055,0x52463d)
      for(const h of [.414,1.828])b.box('steel',u+.066,sign*2.305,h,.324,.056,.062,0x625953)
    }
  }
  b.sweep('cement',a,z,[[1.972,-.344,.57],[1.972,.225],[2.491,.225]],0x948471,1.75,.88)
  for(const s of [-1,1]){
    for(const y of [.533,.704,.864,1.938]){
      b.sweep('rubber',a,z,[[2.336*s,y-.076],[2.232*s,y-.056],[2.216*s,y+.024],[2.279*s,y+.069],[2.347*s,y+.069]],
        0x3a3532,2,.98)
    }
    b.sweep('steel',a,z,[[2.33*s,1.48],[2.287*s,1.488],[2.287*s,1.538],[2.33*s,1.57]],0x67625a,1,.89)
  }
  for(let n=Math.ceil((a-1.25)/7.5);n*7.5+1.25<z;n++){
    const d=n*7.5+1.25,s=n%2===0?-1:1
    b.box('column',d,s*2.195,2.998,.336,.206,.766,0x39362c)
    b.box('lamp',d,s*2.054,2.915,.119,.076,.604,n%3?0xffce8e:0xffe4b7)
    for(const k of [-1,1])b.box('steel',d+.293*k,s*2.088,2.91,.144,.097,.025,0x5e594b)
    if(n%3===0){
      b.box('column',d,-s*2.268,1.369,.22,1.336,.711,0x5b5449)
      b.box('steel',d,-s*2.145,1.414,.049,1.15,.631,0x797366)
      b.box('paint',d,-s*2.116,1.703,.014,.096,.218,0xb4a179)
    }
  }
}

export function cityHallTrack(b:Batch,loop:CityHallLoop,a:number,z:number){
  b.onRail(d=>loop.frame(d),()=>{
    roadbed(b,loop,a,z)
    if(a!==loop.start)runningTunnel(b,a,z)
  })
}

// Two local mouths and the through pair leave Brooklyn Bridge. The
// express tracks bend towards Fulton above the lower return arc.
export function expressBore(b:Batch,loop:CityHallLoop,rails:readonly number[]){
  const reach=194,mid=(rails[0]+rails[3])/2
  const express=(u:number)=>{
    const a=Math.min(.51,Math.asin(Math.max(0,Math.min(.6,(u-16)/110))))
    const x=110*(1-Math.cos(a))+Math.max(0,u-16-110*Math.sin(a))*Math.tan(a)
    return loop.project(u,x,a)
  }
  b.onRail(express,()=>{
    // The 6 approaches use a separate alignment, but the view from
    // Brooklyn Bridge should show the same platform ends as a 4 or 5.
    // Taper the east room to clear the rising return arc beneath it.
    const end=bridgeLength,roof=4.46
    const stop={kind:'bridge',first:0,a:0,z:end,length:end,dir:1} as const
    const axes=(d:number)=>[10.368,rails[1]-mid,rails[2]-mid,-10.368+2.411*(d/end)**1.64]
    b.sweep('liner',end,reach,[[-4.26,-.395],[-4.26,roof],[4.26,roof],[4.26,-.395],[-4.26,-.395]],0x62605d,2.28,1.73)
    b.sweep('liner',0,end,[[-4.26,roof],[4.26,roof]],0x62605d,2.28,.9144)
    b.sweep('bed',0,end,[[-4.26,-.395],[4.26,-.395]],0x47413d,2.28,.9144)
    oldIslandEnds(b,stop,0,end,roof,axes)
    for(const s of [-1,1]){
      const side=(d:number)=>axes(d)[s>0?0:3]-s*1.602
      b.sweep('liner',0,end,[[0,-.418],[0,roof],[1,roof]],0x51453b,2.28,.9144,side,
        undefined,undefined,d=>s*4.224-side(d))
      const w=Math.abs(side(end))-4.26
      b.box('liner',end,s*(4.26+w/2),roof*.455,w+.085,roof+.44,.105,0x504035)
    }
    for(const offset of [rails[1]-mid,rails[2]-mid]){
      for(const sign of [-1,1]){
        const u=offset+.752*sign
        b.sweep('steel',0,reach,[[u-.037,-.153],[u-.037,0],[u+.037,0],[u+.037,-.153]],0x968575,1,1.1)
      }
      for(let d=.19;d<reach;d+=.625)b.box('sleeper',d,offset,-.222,2.636,.158,.225,0x564337)
    }
    for(let d=.16;d<reach;d+=4.572){
      b.box('column',d,0,2.009,.193,4.611,.165,0x403b38)
      b.box('lamp',d,3.908,2.694,.098,.139,.763,0xffdfad)
    }
    b.box('liner',reach,0,1.978,8.52,4.96,.167,0x1b1816)
    for(const s of [-1,1]){
      const x=-mid*s,w=Math.abs(x)-2.49-4.26
      b.box('liner',.098,s*(4.26+w/2),4.912,w,1.073,.202,0x8f8571)
      b.box('column',-.033,s*(4.26+w/2),3.813,w,.301,.167,0x49433d)
      b.ribbon('liner',0x726c5c,36,(t,k)=>{
        const a=t*PI,y=k?5.51:2.2+2.12*Math.sin(a)
        return [b.coord(0,x-2.49*Math.cos(a),y),t*2,y/2.62]
      })
      b.box('cement',.086,s*(Math.abs(x)+3.59),2.531,2.21,6.02,.193,0x897462)
    }
    b.box('liner',.072,0,4.979,8.531,1.045,.156,0x695b4c)
  })
}
