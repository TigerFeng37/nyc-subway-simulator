import {railUse} from '../nyc-rail-use.ts'
import {weatheredRail} from './rail-oxide.ts'
import {trackOffsets} from '../union.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Crossing,Terminal} from './nyc-terminal-plan.ts'
import {type Batch} from './geometry.ts'

const oxide=0x854939,timber=0x634b39,metal=0x474845

// The diverging rails are laid over the same continuously varying track
// offsets as the straight rails. Ramp the angle up at the switch points,
// keeping the central part of the crossing nearly straight.
function chord(t:number){
  const r=.247
  if(t<r)return .5*t*t/(r*(1-r))
  if(t>1-r)return 1-.5*(1-t)**2/(r*(1-r))
  return (t-.5*r)/(1-r)
}

function runningRails(b:Batch,a:number,z:number,x:(d:number)=>number,rust?:string,dy=0,step=.831){
  const rail=(b.course.line.train.gauge+.068)*.5
  for(const k of [-1,1]){
    const u=rail*k
    b.sweep(rust??'grime',a,z,[[u-.068,dy-.147],[u-.067,dy-.132],[u-.013,dy-.117],
      [u-.013,dy-.049],[u-.034,dy-.043],[u-.034,dy-.016],[u+.034,dy-.016],
      [u+.034,dy-.043],[u+.013,dy-.049],[u+.013,dy-.117],[u+.068,dy-.132],[u+.068,dy-.147]],
      rust?0xc2a995:0x956b50,.691,step,x)
    b.sweep(rust??'chrome',a,z,[[u-.034,dy-.017],[u-.031,dy-.003],[u-.021,dy],[u+.021,dy],
      [u+.031,dy-.003],[u+.034,dy-.017]],rust?0xffffff:0xe3e1df,1,step,x)
  }
}

export function turnout(ctx:BayContext,q:Pick<Terminal,'st'>,cross:Crossing){
  const {b}=ctx,{a,z,i,j,single}=cross
  const axis=(d:number)=>trackOffsets(b.course,d,q.st,(a+z)*.5)
  const offset=(d:number,back:boolean)=>{
    const xs=axis(d),t=chord((d-a)/(z-a))
    return back?xs[i]*t+xs[j]*(1-t):xs[i]*(1-t)+xs[j]*t
  }
  // Long ties under the frogs bridge the normally separate sleeper beds.
  for(let d=Math.ceil(a/.625)*.625;d<z;d+=.625){
    const xs=axis(d),mid=(xs[i]+xs[j])*.5,gap=Math.abs(xs[i]-xs[j])
    b.box('sleeper',d,mid,-.248,gap+1.483,.132,.198,timber)
    if(Math.abs(d-(a+z)/2)<(z-a)*.204)b.box('grime',d,mid,-.172,gap-.685,.024,.173,0x615046)
  }
  const mid=(a+z)*.5,count=axis(mid).length
  const service=[i,j].some(k=>railUse(b.course,q.st,mid,k,count)!=='running')
  const rust=service?weatheredRail(b.kit):undefined
  for(const back of single?[false]:[false,true]){
    const path=(d:number)=>offset(d,back)
    runningRails(b,a,z,path,rust,.0021)
    for(const k of [-1,1]){
      const s=back?-k:k
      const x=.632*s
      for(const [u,v] of [[.231,.347],[.642,.755]]){
        const lo=a+(z-a)*u,hi=a+(z-a)*v
        b.sweep(rust??'steel',lo,hi,[[x-.028,-.121],[x-.027,-.026],[x+.027,-.026],[x+.027,-.121]],
          rust?0xcab9a5:0x8c7257,1,.683,path)
      }
      const d=k<0?a+3.56:z-3.56,center=path(d)
      b.box('steel',d,center,-.079,2.428,.055,.142,0x767065)
      const motor=center+s*1.237
      b.box('column',d,motor,.058,.468,.217,.842,metal)
      b.box('steel',d,motor,.176,.421,.039,.693,0x887e60)
      b.box('paint',d,motor,.205,.273,.013,.149,0xf2bf45)
      for(const u of [-.29,.29])b.box('steel',d+u,center,-.078,1.825,.036,.051,0xa09a86)
    }
  }
}

// A steel A-frame bolted to the rail feet with a separate end marker.
// d is the rail end. All longitudinal offsets are measured back toward
// the arriving train, regardless of which direction the player selected.
export function stopBeam(b:Batch,id:string,d:number,x:number,k:number,storage=false){
  const ix=(u:number)=>d-k*u
  const color=storage?0x8b4031:id==='S09'||id==='S31'?0xda7536:
    ['142','701','247','401','E01','R45','L29','D43','101','601','D01','Q05'].includes(id)?0xe7ad27:0xbd3928
  const at=ix(1.058)
  const rail=(b.course.line.train.gauge+.068)*.5
  for(const s of [-1,1]){
    const u=x+s*rail
    b.box('column',ix(1.109),u,.167,.184,.273,2.287,0x414443)
    b.box('steel',ix(1.109),u,.314,.223,.037,2.328,0x795c3c)
    b.rod('column',b.coord(ix(.153),u,.304),b.coord(at,u,.974),.099,oxide,.176)
    b.rod('column',b.coord(ix(2.012),u,.303),b.coord(at,u,.974),.093,color,.149)
    b.box('column',at,u,.592,.169,.578,.211,0x554137)
    for(let j=0;j<6;j++){
      const t=ix(.171+j*.373)
      b.box('steel',t,u,.353,.308,.051,.079,0x79756a)
      for(const v of [-.115,.115])b.pole('column',t,u+v,.392,.026,.036,0x463934)
    }
  }
  for(let i=0;i<3;i++){
    b.box('column',at,x,.783+.155*i,2.469,.153,.32,i===0?0x76543a:color)
    for(const s of [-1,1])b.box('steel',ix(1.226),x+s*.763,.796+.153*i,.067,.062,.047,0x56493b)
  }
  b.box('steel',at,x,1.186,2.475,.039,.34,0x64513f)
  b.box('rubber',ix(1.254),x,.963,.779,.332,.074,0x2a2823)
  b.box('paint',ix(1.302),x,.962,.645,.241,.027,color)
  b.pole('steel',ix(.255),x,1.184,.044,2.464,metal)
  b.box('rubber',ix(.255),x,2.15,.358,.673,.237,0x191916)
  for(const y of [2.004,2.282]){
    b.box('rubber',ix(.388),x,y,.268,.219,.079,0x423731)
    b.box('red',ix(.445),x,y,.162,.155,.024,0xff4c26)
    b.box('steel',ix(.496),x,y+.12,.312,.034,.257,0x4b493b)
  }
}

export function yardRoads(ctx:BayContext,q:Terminal){
  const {id,b,plan:{left,right,a,z}}=ctx
  if(id!=='S09'&&id!=='H15')return
  const k=q.k,staten=id==='S09'
  const sides=staten?[-k]:[-1,1]
  for(const side of sides){
    const limit=side<0?left:right
    const n=staten?3:2
    for(let j=0;j<n;j++){
      const x=limit+side*(3.76+j*3.86)
      const end=q.edge+k*(staten?3.32-j*.658:2.62-j*.64)
      const far=(k<0?z:a)-k*(staten?35:58)
      const lo=Math.min(end,far),hi=Math.max(end,far)
      b.sweep('stone',lo,hi,[[x-1.944,-.513,.43],[x-1.686,-.278],[x+1.686,-.278],[x+1.944,-.513,.43]],
        0x8a7c69,2.12,2)
      runningRails(b,lo,hi,()=>x,weatheredRail(b.kit),0,2.52)
      for(let d=lo+.245;d<hi;d+=.681)b.box('sleeper',d,x,-.21,2.568,.127,.196,timber)
      stopBeam(b,id,end,x,k,true)
    }
    const fence=limit+side*1.896
    b.sweep('column',a,z,[[fence-.021,1.628],[fence+.021,1.675]],metal)
    for(let d=a;d<z;d+=3.048){
      b.pole('steel',d,fence,.673,.048,2.036,metal)
      for(let j=0;j<8&&d+j*.381<z;j++)b.pole('column',d+j*.381,fence,.68,.012,1.96,0x4e504e)
    }
    for(const h of [.04,.72,1.33])b.sweep('column',a,z,[[fence,h-.019],[fence,h+.018]],0x464b47)
    const post=limit+side*(n*3.86+2.521)
    for(let d=a+5;d<z;d+=24.384){
      b.pole('steel',d,post,3.397,.102,7.882,0x827560)
      b.rod('steel',b.coord(d,post,7.233),b.coord(d,post-side*1.083,7.233),.057,metal)
      b.box('column',d,post-side*.929,7.079,.687,.189,.327,metal)
      b.box('lamp',d,post-side*.929,6.973,.619,.053,.28,0xffe0ab)
    }
  }
}
