// Link Apartments QPN. NYC footprint BIN 4624843 has a 61.75 m
// frontage and a 310 ft roof. The tower steps in from the base. The
// vertical glass section of the podium picks up the station entrance.
import type {BayContext} from './nyc-bay.ts'
import {plazaGround,plazaLayout} from './outdoor-plaza-access.ts'
import {ceramic} from './irt-surfaces.ts'
import {random} from './geometry.ts'

const brick=0x565258,frame=0x27262b,steel=0x42434a
const panes=[0x56767c,0x629193,0x678388,0x3d5561,0x546574,0x425865,0x728d95]
export function linkApartments(ctx:BayContext,front:number){
  const {b}=ctx,{h,at,x,rect}=plazaLayout(ctx),g=plazaGround
  const west=-9.635,east=52.115,rear=front-17.827
  const low=h+3.398,band=g+38.365,ledge=band+3.046,roof=g+94.488
  const rng=random(4624843)
  const box=(key:string,u:number,v:number,y:number,w:number,t:number,l:number,c:number)=>
    b.box(key,at(u),x(v),y,w,t,l,c)
  const wall=(l:number,r:number,v:number,bottom:number,top:number)=>{
    const {a,z}=rect(l,r,0,.1)
    b.sweep(ceramic(b,'subway'),a,z,[[x(v),bottom],[x(v),top]],brick,1.713)
  }
  function windows(l:number,r:number,v:number,lo:number,top:number,n:number,floors:number){
    const pitch=(top-lo)/floors
    wall(l,r,v,lo,top)
    for(let j=0;j<floors;j++){
      const y=lo+pitch*(j+.497)
      for(let i=0;i<n;i++){
        // Pair a narrow opening with a broader one. On the next
        // storey the grouping slips over by a bay or two.
        const span=(r-l)/n,k=(i+j%3)%5
        const w=span*(k===0?.383:k===1?.814:k===2?.526:.706)
        const d=l+span*(i+.5+(k===0?.096:k===1?-.041:0)),t=pitch*.669
        box('paint',d,v+.023,y,.176,t+.159,w+.146,frame)
        box('steel',d,v+.121,y,.033,t,w,panes[Math.floor(rng()*panes.length)])
        if(k===1||i===0)box('paint',d+.084,v+.142,y,.048,t,.046,frame)
        if(rng()>.738){
          const drop=t*(.177+rng()*.583)
          box('paint',d,v+.151,y+(t-drop)/2,.026,drop,w-.072,0x919998)
        }
      }
    }
  }
  function curtain(l:number,r:number,v:number,lo:number,top:number,n:number,floors:number){
    const y=(top+lo)/2,d=(l+r)/2
    box('steel',d,v,y,.119,top-lo,r-l,0x46647c)
    for(let i=0;i<=n;i++){
      box('paint',l+(r-l)*i/n,v+.108,y,.097,top-lo,.067,frame)
    }
    for(let j=0;j<=floors;j++)box('paint',d,v+.127,lo+(top-lo)*j/floors,.098,.073,r-l,steel)
  }
  const prism=(l:number,r:number,v:number,lo:number,top:number,glazed=false)=>{
    box('paint',(l+r)/2,(v+rear)/2-.144,(lo+top)/2,v-rear-.29,top-lo,r-l,brick)
    for(const s of [-1,1]){
      const d=s<0?l:r,span=v-rear
      if(glazed)box('steel',d+s*.067,v-span/2,(lo+top)/2,span,top-lo,.135,0x576e87)
      else for(let i=0;i<7;i++)for(let j=0;j<9;j++){
        box('steel',d+s*.061,rear+span*(i+.5)/7,lo+(top-lo)*(j+.5)/9,
          span/7-.391,2.194,.143,panes[Math.floor(rng()*panes.length)])
      }
      for(let i=0;i<=10;i++)box('paint',d+s*.141,rear+span*i/10,(lo+top)/2,.098,top-lo,.081,steel)
      if(glazed)for(let j=0;j<=15;j++)
        box('paint',d+s*.148,v-span/2,lo+(top-lo)*j/15,span,.094,.085,steel)
    }
    box('cement',(r+l)/2,(v+rear)/2,top-.011,v-rear+.117,.111,r-l+.127,steel)
  }
  // Continue the entrance wall into the adjoining storefronts without
  // putting a facade across the opening or behind the stairs.
  box('paint',(west+29.619)/2,front-4.231,(g+low)/2,8.148,low-g,29.619-west,steel)
  box('cement',(west+29.765)/2,front+2.035,g-.132,4.222,.251,29.765-west,0xa59e97)
  curtain(west,29.761,front,g,low,27,3)
  for(let i=0;i<=9;i++)box('paint',west+4.359*i,front+.119,(g+low)/2,.362,low-g,.561,0x959a9d)
  box('paint',21.24,rear+4.195,(g+low)/2,8.221,low-g,east-west,brick)
  prism(west,east,front,low,band)
  windows(west,36.872,front,low,band,21,9)
  windows(44.387,east,front,low,band,4,9)
  curtain(36.872,44.387,front+.094,low,band,6,9)
  const l=west+.418,r=east-7.467,v=front-1.711
  prism(l,r,v,band,roof,true)
  curtain(l,r,v-.104,band,ledge,21,1)
  windows(l,r,v,ledge,roof-3.225,25,15)
  wall(l,r,v-.229,roof-3.225,roof)
  for(let i=0;i<25;i++){
    const d=l+(r-l)*(i+.5)/25
    box('paint',d,v-.034,roof-1.657,.421,2.971,.593,brick)
  }
}
