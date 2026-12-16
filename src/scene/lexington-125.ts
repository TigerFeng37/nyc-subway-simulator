// East 125 Street. North is +v. At mezzanine height the public
// passage wraps around the shaft of P3, between two distinct paid
// peninsulas. P2 and P3 share a landing, P4 is beside EL126.
import {HALF,PI,type Batch} from './geometry.ts'
import type {BayContext,Rect} from './nyc-bay.ts'
import {rect} from './atlas-deep-layout.ts'
import {registerLevel} from './atlas-levels.ts'
import {bank} from './atlas-stack-bank.ts'
import {link} from './atlas-stack-stairs.ts'
import {slab} from './atlas-sas-layout.ts'
import {porcelain} from './bmt-ceramic.ts'
import {ceramic} from './irt-surfaces.ts'
import {plate,transferFace} from './union-signs.ts'
import {label} from './nyc-sign-graphics.ts'
import {harlemPanel} from './atlas-stack-ceramic.ts'
import {booth} from './atlas-stack-gates.ts'
import {ticketMachine} from './verdi-gates.ts'
import {harlemLift} from './lexington-lift.ts'
import {mezzanineArt,stairPanels,wellSteel} from './lexington-harlem-art.ts'
import {facing,fareBank,streetLift,streetStair} from './lexington-fares.ts'

const south=-24.61,middle=-13.585,north=14.88,gate=7.45
const sw=6.357,nw=4.201
const height=4.124,ceiling=3.172
const street='125 Street & Lexington Av'
const tile=0xfaf6e5,steel=0x8b8a7d

function slabAndLights(b:Batch,room:Rect,cut:Rect[]=[]){
  const {l,r,a,z}=room
  slab(room,cut,(a,z,l,r)=>{
    b.sweep(ceramic(b,'paver'),a,z,[[l,0],[r,0]],0xc2bba9,1.829)
    b.sweep('cement',a,z,[[l,-.162],[r,-.162]],0x8e8f87)
  })
  b.sweep('cement',a,z,[[l,ceiling],[r,ceiling]],0xaaa99b)
  // Pairs of fluorescent strips mounted to joists stop either side
  // of the shaft. No strip should pass through the moving car.
  slab(room,cut,(a,z,l,r)=>{
    for(let d=a+.437;d<z-.22;d+=1.856){
      b.box('column',d,(l+r)/2,ceiling-.091,r-l,.181,.214,steel)
      const count=Math.ceil((r-l)/3.099),w=(r-l)/count
      for(let i=0;i<count;i++){
        const x=l+(i+.5)*w
        b.box('steel',d,x,ceiling-.192,w-.122,.089,.215,0x41443f)
        for(const k of [-1,1])b.box('lamp',d+k*.052,x,ceiling-.238,w-.194,.038,.057,0xfff9de)
      }
    }
  })
}

function side(b:Batch,a:number,z:number,x:number,sign:number){
  b.sweep(porcelain(b),a,z,[[x,0,.72],[x,1.24],[x,ceiling,.891]],tile,1.829)
  b.box('base',(a+z)/2,x,.107,.069,.214,z-a,0x57493d)
  const u=x+sign*.018
  b.box('paint',(a+z)/2,u,2.558,.027,.269,z-a,0xaa905e)
  b.box(porcelain(b),(a+z)/2,u+sign*.007,2.559,.028,.19,z-a,0x668079)
  for(let d=a+.418;d<z;d+=2.44){
    b.box('paint',d,u+sign*.014,2.558,.028,.269,.283,0xa58b58)
    b.box('paint',d,u+sign*.019,2.558,.031,.184,.183,0x48695a)
  }
}

function end(b:Batch,d:number,l:number,r:number){
  if(r-l<.02)return
  b.box(porcelain(b),d,(l+r)/2,ceiling/2,r-l,ceiling,.119,tile)
  b.box('base',d,(l+r)/2,.107,r-l,.214,.158,0x59463c)
  b.box('paint',d,(l+r)/2,2.558,r-l,.234,.164,0x627a65)
}

function toTrains(b:Batch,d:number,k:number){
  const y=2.484
  const key=plate(b,'lexington-125-trains',1080,219,transferFace('To trains','456',0,true))
  b.box('rubber',d+k*.544,0,y,2.211,.468,.167,0x181919)
  b.face(key,d+k*.634,0,y,2.165,.431,k>0?PI:0)
  for(const s of [-1,1])b.box('steel',d+k*.544,s*.782,2.82,.044,.686,.048,steel)
}

function customerService(ctx:BayContext){
  const {b}=ctx
  booth(ctx,-10.942,-5.992,1,0,'R258')
  const key=plate(b,'lexington-service',1089,193,(p,w,h)=>{
    p.fillStyle='#173485';p.fillRect(0,0,w,h)
    label(p,'Customer Service Center',39,68,92,w-84)
    label(p,'125 Street',39,152,58,547,'#b6e5ff')
    label(p,'R258',836,152,57,167)
  })
  b.box('column',-10.942,-5.992,2.604,1.757,.451,2.194,0x1c347b)
  b.face(key,-11.051,-5.105,2.606,2.096,.376,HALF)
  b.face(key,-9.83,-5.992,2.606,1.675,.349,PI)
  b.face(key,-12.05,-5.992,2.606,1.675,.349,0)
  b.box('paint',-10.942,-5.992,.479,1.529,.946,1.887,0x153277)
  for(const d of [-11.738,-10.146])b.box('steel',d,-5.172,1.477,.133,1.081,.098,0xb1b7b6)
  b.box('steel',-10.942,-5.053,.955,.476,.064,1.782,0xb8bbb7)
}

// M1–M4 are on the public side, with their last risers near the
// four mapped sidewalk coordinates. EL125 stands southeast of M4.
function publicHall(ctx:BayContext){
  const {b}=ctx
  const west=-12.703,east=12.759
  const p3=rect(middle,-5.609,-1.086,1.086)
  slabAndLights(b,rect(middle,gate,west,east),[p3])
  for(const k of [-1,1])side(b,middle,-5.609,k*1.086,k)
  end(b,-5.609,-1.086,1.086)
  for(const [x,at,k] of [[west,-11.38,-1],[east,8.96,1]]){
    const top=k<0?16.64:18.29
    slabAndLights(b,rect(gate,top,x,k*nw))
    side(b,middle,top,x,-k)
    side(b,north,top,k*nw,k)
    end(b,top,Math.min(k*nw,x),at-1.141)
    end(b,top,at+1.141,Math.max(k*nw,x))
    const foot=k<0?-11.18:9.16
    end(b,middle,Math.min(k*sw,x),foot-1.153)
    end(b,middle,foot+1.153,Math.max(k*sw,x))
  }
  streetLift(ctx,10.997,11.482,'EL125')
  for(const [d,x] of [[-7.463,-11.519],[-7.463,-10.52],[6.296,5.662]])ticketMachine(b,d,x,Math.sign(d))
  customerService(ctx)
}

function rooms(ctx:BayContext,x:number,shaft:Rect){
  const {b,deck,north:axis,f}=ctx
  const at=(v:number)=>deck.d+axis*v
  const offset=(u:number)=>x+axis*u
  const room=(a:number,z:number,l:number,r:number)=>rect(at(a),at(z),offset(l),offset(r))
  const cut=rect((shaft.a-deck.d)*axis,(shaft.z-deck.d)*axis,(shaft.l-x)*axis,(shaft.r-x)*axis)
  facing(b,deck.d,x,f+height,axis,false,()=>{
    slabAndLights(b,rect(south,middle,-sw,sw))
    slabAndLights(b,rect(gate,north,-nw,nw),[cut])
    for(const k of [-1,1]){
      side(b,south,middle,k*sw,-k)
      side(b,gate,north,k*nw,-k)
    }
    for(const [d,w,u] of [[south,sw,1.086],[north,nw,1.082]]){
      end(b,d,-w,-u)
      end(b,d,u,w)
    }
    toTrains(b,south,1)
    toTrains(b,middle,-1)
    toTrains(b,north,-1)
    mezzanineArt(b,south,sw,nw)
    publicHall(ctx)
  })
  facing(b,at(middle),x,f+height,axis,false,()=>{
    // Split the eight southern lanes around the P3 stair return.
    fareBank(b,ceiling,-sw,-1.086,4,-2.893,street,'To trains',true)
    fareBank(b,ceiling,1.086,sw,4,2.893,street,'To trains')
  })
  facing(b,at(gate),x,f+height,-axis,false,()=>{
    fareBank(b,ceiling,-nw,nw,4,.146,street,'To trains',true,true)
  })
  for(const [v,u,k,corner,code] of [
    [middle,-11.18,-1,'SW','S1/M1'],[middle,9.16,-1,'SE','S2/M2'],
    [16.64,-11.38,1,'NW','S3/M3'],[18.29,8.96,1,'NE','S4/M4']
  ] as const){
    facing(b,at(v),offset(u),f+height,k*axis,false,()=>{
      streetStair(b,2.267,'125 St & Lexington Av, '+corner+' corner',code)
    })
  }
  harlemPanel(ctx,at(-19.115),offset(sw),axis,height)
  const blocks=[]
  for(const [a,z,w] of [[south,middle,sw],[gate,north,nw]]){
    for(const k of [-1,1])blocks.push(room(a,z,k*w,k*w))
  }
  blocks.push(room(gate,gate+.699,-nw,nw))
  for(const k of [-1,1]){
    blocks.push(room(middle-.701,middle,k*1.086,k*sw))
    blocks.push(room(south,south,k*1.086,k*sw))
    blocks.push(room(north,north,k*1.082,k*nw))
  }
  registerLevel(ctx,height,[room(south,middle,-sw,sw),room(gate,north,-nw,nw)],blocks)
}

// NYC DCP East Harlem FEIS Figure 14-25. The five inter-level
// stairs remain independent of the three stairs to the fare arrays.
export function harlem(ctx:BayContext){
  const {deck}=ctx
  const x=(deck.left+deck.right)/2
  const lower=deck.level===1
  for(const p of [-62.8,-41.925,1.633,39.836,60.6]){
    const o=link(ctx,p,p<0?1:-1,2.016,x,[lower?'Uptown & The Bronx':'Downtown & Brooklyn','456'])
    wellSteel(ctx,o,!lower)
  }
  const cut=harlemLift(ctx,x,height,ceiling)
  if(lower)return
  for(const [at,k,w] of [[south,1,2.172],[middle,-1,2.172],[north,-1,2.164]]){
    const o=bank(ctx,x,0,at,k,height,[w],street)
    stairPanels(ctx,o,height)
    wellSteel(ctx,o,false)
  }
  rooms(ctx,x,cut)
}
