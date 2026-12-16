import {MeshStandardMaterial} from 'three'
import type {BayContext} from './nyc-bay.ts'
import {center,directions} from './outdoor-members.ts'
import {member,type Axis} from './outdoor-frame.ts'
import {wayfinding} from './union-stairs.ts'

const metal='outdoor-brighton-foil'
const green=0x365953,trim=0x57716b,edge=0x2c403a,ivory=0xc5c6b9

// A new folded-metal interpretation of the platform's marine theme.
// Separate rolled edges and a central crease change the glint across
// the plate as the viewer walks. The 13 forms are hung in six pairs
// and one single, clear of the boarding paths under the canopies.
export function brightonFoils({deck,f,b,y,north}:BayContext){
  if(!b.kit.has(metal))b.kit.set(metal,new MeshStandardMaterial({metalness:.62,roughness:.34}))
  b.ownSign(metal)
  const m=center(deck.left,deck.right)
  for(const [slot,u] of [-34.29,11.43,43.434,66.294].entries()){
    if(slot===3&&deck.uptown)continue
    for(const k of slot===3?[1]:directions){
      const x=m+k*(slot===3?.687:.766)
      const mid=deck.d+u*north,s=north*(slot%2?-1:1),roll=k*1.076
      const nose=(t:number)=>.35*Math.sin(3.371*t-.239)
      const height=f+2.546+.072*slot+(k>0?.118:0)
      const point=(t:number,v:number,w=0)=>b.coord(mid+(t-.5)*2.863*s,
        x+.184*roll*Math.sin(6.23*t)+v*Math.cos(5.81*t)*.41+w,height+nose(t)+v)
      const broad=(t:number)=>.013+.216*Math.sin(t*Math.PI)**.69*(.96-.28*Math.sin(6.151*t))
      for(const q of directions){
        b.ribbon(metal,q>0?0xf5faf6:0xc7d1d0,28,(t,a)=>[point(t,a*broad(t)*q,(1-a)*.088*k),t,a])
        b.ribbon(metal,0xe8e6d7,28,(t,a)=>[point(t,broad(t)*q,a*.031),t,a])
      }
      // Tapered swept wings and a forked tail use the same rolled
      // stock as the body. Each is tilted on its own plane.
      for(const [a,z,h,w] of [[.219,.396,-.428,.214],[.548,.731,.276,-.121],[.805,.982,.329,.171],[.824,1.031,-.244,-.208]]){
        b.ribbon(metal,0xf1f4e9,14,(t,j)=>{
          const p=a+(z-a)*t+.169*j*(1-t)
          return [point(p,h*t*t,w*t+.071*j*(1-t)),t,j]
        })
      }
      for(const t of [.192,.686]){
        const here=point(t,.048)
        const d=mid+(t-.5)*2.863*s
        const top=b.coord(d,x,y-.143)
        b.rod('steel',here,top,.013,ivory)
        b.box('column',d,x,y-.126,.222,.184,.119,green)
      }
      b.box('column',mid,x,y-.105,.099,.142,4.574,green)
    }
  }
}

// Projecting roof, standing seams, ridge vent and short rectangular
// louvers. The low roof is visible around the bend from Sheepshead Bay.
export function officeCap(ctx:BayContext,d:number,x:number,w:number,length:number,high:number,small:boolean){
  const {b}=ctx,h=high+3.419,depth=length/2+.561,half=w/2+.578
  const peak=small?1.137:.732,sheet=small?0x894338:0x825044
  const y=(t:number)=>h+peak*(1-t)
  b.box('paint',d,x,h+peak,2*half+.061,.179,.214,sheet)
  for(const s of directions){
    const end=d+s*depth
    b.ribbon('paint',sheet,12,(t,k)=>[b.coord(d+s*depth*t,x+half*(k?1:-1),y(t)),t*depth,k*w])
    b.box('column',end,x,h-.021,2*half,.149,.177,green)
    const n=Math.ceil(half/.28)
    for(let j=0;j<=n;j++){
      const v=x+half*(2*j/n-1)
      member(b,'paint',b.coord(d,v,y(0)),b.coord(end,v,y(1)),.044,.071,sheet)
    }
    const v=x+s*(w/2-.111)
    b.ribbon('paint',0x8c9687,2,(t,k)=>{
      const p=d+length*(t-.5)
      return [b.coord(p,v,h+(k?peak*(1-Math.abs(2*t-1)):0)),t,k]
    })
    for(const k of directions){
      const u=d+k*length*.311
      b.box('column',u,v,high+1.723,.129,1.474,1.421,edge)
      for(let j=0;j<11;j++)b.box('paint',u,v+s*.076,high+1.112+j*.116,.076,.056,1.29,trim)
      b.box('column',d+k*(length/2-.078),v,high+1.772,.173,3.479,.159,trim)
      b.pipe('steel',d-length/2,d+length/2,v,high+(k<0?.346:2.796),.036,edge)
    }
    for(const j of [-1,1]){
      const end=d+s*(length/2+.13)
      b.box('column',end,x+j*w*.387,high+2.911,w*.114,.214,.276,edge)
      b.box('lamp',end+s*.144,x+j*w*.387,high+2.894,w*.109,.097,.043,0xf9f0cd)
    }
  }
}

export function headHouse(q:Axis){
  const {b,box,at,sign}=q
  const h=2.398
  box('paint',-3.334,0,h,4.194,.187,9.932,green)
  box('column',1.089,0,2.468,4.192,.384,.119,green)
  for(const s of directions){
    // Close the returns at the top comb, retaining side windows.
    box('paint',1.03,s*1.488,.419,.888,.847,.137,green)
    box('glass',1.051,s*1.504,1.541,.719,1.417,.072,0x8aa2a6)
    for(const v of [1.086,1.509,1.857])box('column',1.049,s*v,1.556,.066,1.543,.101,trim)
    for(const y of [.826,1.681,2.265])box('column',1.053,s*1.503,y,.91,.059,.117,green)
    for(const y of [.318,2.103])box('column',-3.707,s*1.762,y,.057,.126,s>0?8.633:2.517,trim)
  }
  box('paint',1.086,0,2.137,2.147,.426,.139,0x15171a)
  sign(wayfinding(b,'No Entry'),1.004,0,2.137,2.071,.379,-1)
  sign(wayfinding(b,'To mezzanine','BQ'),1.163,0,2.137,2.071,.379,1)
  for(let j=0;j<4;j++){
    const d=-.117-j*2.23
    box('steel',d,.407,h-.161,1.527,.106,.247,trim)
    box('lamp',d,.407,h-.218,1.473,.061,.179,0xfff8dc)
  }
  // Service conduits turn into the soffit along the closed wall.
  for(let j=0;j<3;j++){
    const p=j*.091
    b.rod('steel',at(.872,1.721,1.843+p),at(-7.619,1.721,1.843+p),.024,ivory)
    b.rod('steel',at(-7.619,1.721,1.843+p),at(-7.804,1.721,2.341),.026,ivory)
  }
}
