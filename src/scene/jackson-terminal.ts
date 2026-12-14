// The southeast corner of Roosevelt and 74 Street. Glass blocks wrap
// the tall end of the Victor A Moore terminal. The bus lanes have their
// own shallow curved roofs, running in a different direction from the el.
import {CylinderGeometry,MeshStandardMaterial,DoubleSide,RepeatWrapping} from 'three'
import type {Layout,Axis} from './hub-plan.ts'
import {line,run,at} from './hub-room.ts'
import {type Batch,random,HALF} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {member} from './outdoor-frame.ts'
import {plate,label} from './union-signs.ts'
import {bullets} from './nyc-sign-graphics.ts'
import {soffitLights} from './underdeck-lights.ts'

const charcoal=0x304142,green=0x38544d,trim=0x92a89f,stone=0x79756b
const axle=new CylinderGeometry(.5,.5,1,16).rotateZ(Math.PI/2)

function prism(b:Batch,violet:boolean){
  const key='jackson-height-'+(violet?'violet':'clear')
  b.ownSign(key)
  if(!b.kit.has(key)){
    const map=b.kit.keep(canvasMap(512,512,p=>{
      const rng=random(4478)
      for(let i=0;i<8;i++)for(let j=0;j<8;j++){
        const x=i*64,y=j*64
        p.fillStyle='#34434b';p.fillRect(x,y,64,64)
        p.fillStyle='#c5cfcb';p.fillRect(x+2,y+2,60,60)
        const fade=p.createLinearGradient(x,y,x+41,y+63)
        fade.addColorStop(0,violet?'#abb7c7':'#81979d')
        fade.addColorStop(.37,violet?'#b796b5':'#b8d3cf')
        fade.addColorStop(.78,violet?'#865e8c':'#93b1ae')
        fade.addColorStop(1,violet?'#9babb5':'#788e94')
        p.fillStyle=fade;p.fillRect(x+4,y+4,57,57)
        if(violet){
          const spot=p.createRadialGradient(206,218,15,206,218,208)
          spot.addColorStop(0,'#fa58c9dc')
          spot.addColorStop(1,'#e973ad00')
          p.fillStyle=spot;p.fillRect(x+4,y+4,57,57)
        }
        for(let n=0;n<23;n++){
          p.fillStyle=rng()<.5?'#f2ffe924':'#43464a1c'
          p.fillRect(x+5+rng()*46,y+7+rng()*42,4+rng()*6,4+rng()*7)
        }
      }
    }))
    map.wrapS=map.wrapT=RepeatWrapping
    b.kit.set(key,new MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,
      emissiveIntensity:violet?.35:.21,roughness:.31,metalness:.09,side:DoubleSide}))
  }
  return key
}

function glazing(b:Batch,len:number,h:number,y:number){
  const color=prism(b,true),clear=prism(b,false)
  const n=Math.max(1,Math.round(len/2.175)),step=len/n
  for(const [lo,hi] of [[h,.495],[.495,2.918],[2.918,y]]){
    b.sweep(lo===.495?color:clear,0,len,[[0,lo],[0,hi]],0xeeeae0,1.63)
  }
  for(let j=0;j<=n;j++){
    const d=j*step
    b.box('column',d,0,(y+h)/2,.232,y-h+.13,.193,charcoal)
    if(j===n)continue
    for(const k of [-1,1]){
      if(j%3!==1)member(b,'steel',b.coord(d,k*.083,.08),b.coord(d+step,k*.083,2.93),.041,.052,green)
    }
  }
  for(const v of [h+.12,-.04,.508,2.964,y-.041])
    b.box('column',len/2,0,v,.265,.156,len+.129,charcoal)
}

// The bus bays open onto two banks of metal doors below a lit lintel
// and a narrow cantilevered canopy. These are outside the paid area.
function entrance(b:Batch,d:number,x:number,h:number){
  const board=plate(b,'jackson-terminal-doors',1710,162,(p,w,y)=>{
    p.fillStyle='#070a0c';p.fillRect(0,0,w,y)
    p.fillStyle='#efeedd';p.fillRect(0,12,w,3)
    label(p,'Subway',36,91,119,483)
    label(p,'74 St – Broadway',518,89,65,548)
    bullets(p,'EFMR7',1397,87,52,117)
  })
  b.box('cement',d,x+1.086,h,2.315,.213,9.21,0xaaa699)
  b.box('paint',d,x+.195,h+1.63,.188,3.116,7.635,0x131e20)
  for(const k of [-1,1]){
    for(const v of [-1,0,1]){
      const t=d+1.871*k+1.152*v
      b.box('column',t,x+.327,h+1.343,.146,2.514,1.147,green)
      b.box('paint',t,x+.402,h+1.431,.04,2.106,1.014,0x1c3132)
      b.box('glass',t,x+.447,h+1.432,.049,2.082,.952,0x4c7770)
      b.box('steel',t,x+.485,h+1.118,.061,.087,1.11,trim)
      b.box('steel',t+k*.377,x+.511,h+1.141,.088,.48,.036,trim)
    }
    for(const t of [d+k*.083,d+k*3.73])b.box('column',t,x+.323,h+1.547,.424,3.226,.184,charcoal)
  }
  b.box('column',d,x+.424,h+2.899,.244,.631,7.249,charcoal)
  b.face(board,d,x+.561,h+2.899,6.149,.582,HALF)
  b.box('glass',d,x+1.218,h+3.369,2.487,.081,8.264,0x8eaaa6)
  b.box('column',d,x+2.462,h+3.326,.105,.167,8.295,trim)
  for(let j=-3;j<=3;j++){
    const t=d+j*1.341
    b.box('column',t,x+1.281,h+3.281,2.478,.135,.09,green)
    b.box('lamp',t,x+1.551,h+3.185,.199,.035,.164,0xffda9b)
    member(b,'steel',b.coord(t,x+.103,h+4.423),b.coord(t,x+2.393,h+3.378),.042,.042,trim)
  }
}

// A partial bow along the east side picks up the curved roof. The
// station's transfer stair reaches the inside flank of this wall.
export function atrium(state:Layout,b:Batch,axis:Axis,a:number,z:number,l:number,r:number,y:number){
  const h=20.271-axis.h
  const n=10
  for(const x of [l,r])line(state,b,at(axis,a,x),at(axis,z,x),axis.h,
    len=>glazing(b,len,h,y))
  const edge=(x:number)=>z+1.156*(1-(2*(x-l)/(r-l)-1)**2)
  run(state,b,axis,()=>{
    entrance(b,(a+z)/2,r,h)
    for(let i=0;i<n;i++){
      const x=l+i*(r-l)/n,v=l+(i+1)*(r-l)/n
      const height=(t:number)=>y+1.081*(1-(2*(t-l)/(r-l)-1)**2)
      const d=(z+a)/2
      member(b,'column',b.coord(d,x,height(x)),b.coord(d,v,height(v)),z-a+2.911,.145,trim)
      member(b,'column',b.coord(d,x,height(x)-.109),b.coord(d,v,height(v)-.109),z-a+2.055,.087,green)
      b.box('cement',edge((x+v)/2)-.716,(x+v)/2,-.198,v-x+.012,.393,1.56,stone)
      b.box('column',edge((x+v)/2)-.16,(x+v)/2,(height(v)+y)/2,v-x+.086,Math.max(.145,height(v)-y+.074),.349,green)
    }
    for(let j=0;j<=3;j++){
      const d=a+j*(z-a)/3
      for(let i=0;i<2;i++)b.box('lamp',d,(-1+i*2)*.097+(l+r)/2,y-.269,.126,.095,2.256,0xfff3cb)
      b.box('column',d,(l+r)/2,y-.114,r-l+.297,.209,.208,charcoal)
    }
  })
  const mid=(l+r)/2
  line(state,b,at(axis,z+1.15,mid+4.624),at(axis,z+1.15,mid-4.624),axis.h,
    len=>entrance(b,len/2,0,h))
  for(let i=0;i<n;i++){
    const x=l+i*(r-l)/n,v=l+(i+1)*(r-l)/n
    line(state,b,at(axis,edge(x),x),at(axis,edge(v),v),axis.h,len=>glazing(b,len,h,y))
  }
}

// Two 40 ft low-floor buses on the terminal bays. The front marker is
// its own amber display. Axles, mirrors and curb doors face the island.
function cityBus(b:Batch,d:number,x:number,number:string,destination:string,blue:boolean){
  const color=blue?0x265486:0xe0e5df,accent=blue?0xe1bd35:0x1d4778
  const board=plate(b,'jackson-bus-'+number,805,126,(p,w,h)=>{
    p.fillStyle='#131817';p.fillRect(0,0,w,h)
    label(p,number,105,61,102,183,'#ffbb57','center')
    label(p,destination,501,64,76,542,'#fbb94e','center')
    p.fillStyle='#151b1855'
    for(let i=0;i<805;i+=5)p.fillRect(i,0,1,h)
    for(let i=0;i<h;i+=5)p.fillRect(0,i,w,1)
  })
  b.box('rubber',d,x,.418,2.32,.41,11.822,0x343635)
  b.box('column',d,x,.978,2.499,.975,12.147,color)
  b.box('column',d,x,1.191,2.528,.305,12.182,accent)
  b.box('paint',d,x,2.047,2.513,1.331,12.157,0x22303b)
  b.box('column',d,x,2.815,2.541,.368,12.183,color)
  b.box('column',d+2.221,x,3.134,2.13,.351,6.288,0xaeb6b4)
  for(const u of [-3.392,3.576]){
    b.place(axle,'rubber',d+u,x,.522,2.594,1.049,1.049,0x212323)
    b.place(axle,'column',d+u,x,.522,2.606,.592,.592,0x959e9c)
  }
  for(let i=-5;i<=5;i++){
    b.box('base',d+i*1.064,x,2.064,2.542,1.242,.071,0x1a2025)
  }
  for(const k of [-1,1]){
    b.box('column',d-6.061,x+k*.989,.781,.386,.215,.168,0x4c545a)
    b.box('light',d-6.137,x+k*.989,.781,.288,.126,.047,0xf0dfb1)
    b.box('column',d-5.762,x+k*1.382,2.467,.383,.067,.067,0x262c2e)
    b.box('base',d-5.762,x+k*1.552,2.301,.096,.308,.208,0x212323)
    b.box('paint',d+6.113,x+k*.966,1.042,.176,.454,.087,0xaa4935)
  }
  for(const u of [-4.909,1.476]){
    b.box('base',d+u,x-1.272,1.538,.079,2.207,1.258,0x162027)
    for(const k of [-1,1])b.box('glass',d+u+.299*k,x-1.324,1.542,.044,1.906,.535,0x597071)
  }
  b.box('base',d-6.112,x,2.714,2.197,.35,.096,0x161b20)
  b.face(board,d-6.169,x,2.714,2.044,.298,0)
}

export function terminal(state:Layout,b:Batch,axis:Axis){
  // Railway chainage runs east along Roosevelt. The bus lanes lie on
  // the Broadway side of the wedge, pointing back toward the main door.
  run(state,b,{...axis,h:20.346},()=>{
    b.box('cement',45,20.523,-.083,19.186,.162,28.061,0x777062)
    b.box('cement',54.812,28.741,.044,2.455,.107,22.929,0xb5aaa0)
    b.box('cement',45.434,21.313,.047,1.793,.151,25.611,0xb9aa91)
    b.box('cement',50.446,13.613,.034,2.972,.131,29.456,0xb2a996)
    for(const [i,x] of [13.539,21.47,28.808].entries()){
      for(const d of [39.831,47.811,55.821]){
        if(i===2&&d>53)continue
        b.box('column',d,x,2.312,.332,4.635,.355,charcoal)
        b.box('cement',d,x,.372,.593,.647,.671,0x7e756b)
        for(const k of [-1,1])
          member(b,'column',b.coord(d,x,3.481),b.coord(d,x+k*2.344,4.619),.236,.168,green)
      }
    }
    for(let lane=0;lane<3;lane++){
      const d=lane===2?42.811:47.537,w=lane===2?15.421:24.867,x=13.596+lane*7.517
      const height=(a:number)=>4.544+.727*(1-(a/3.66)**2)
      for(let i=0;i<8;i++){
        const u=3.707*(i-4)/4,v=u+.927
        member(b,'glass',b.coord(d,x+u,height(u)),b.coord(d,x+v,height(v)),w,.092,0xa0bfb4)
        for(let j=0;j<=5;j++){
          const row=d+w*(j/5-.5)
          member(b,'column',b.coord(row,x+u,height(u)-.127),b.coord(row,x+v,height(v)-.127),.169,.18,trim)
        }
      }
      for(const k of [-1,1]){
        b.box('column',d,x+k*3.68,4.423,.162,.321,w+.684,green)
        b.box('lamp',d,x+k*3.68,4.212,.094,.069,w-.176,0xf5e2b2)
      }
    }
    b.box('column',61.756,15.964,2.039,8.316,4.197,5.067,green)
    for(let j=0;j<4;j++)b.box('glass',59.177,12.999+1.977*j,2.117,1.692,2.053,.149,0x75949a)
    cityBus(b,46.75,17.473,'Q33','LGA TERM A',false)
    cityBus(b,43.75,25.184,'','NOT IN SERVICE',true)
  })
}

// Exposed box beams and cross braces beneath both separate mezzanines.
export function underpass(state:Layout,b:Batch,axis:Axis,a:number,z:number,l:number,r:number){
  run(state,b,axis,()=>{
    const m=(l+r)/2,w=r-l
    b.box('cement',(a+z)/2,m,-.192,w+.371,.381,z-a+.197,0x80776b)
    // The actual track bed covers the paid hall between the two
    // stair rows, including the transverse girders.
    b.box('cement',(a+z)/2,0,3.123,12.346,.321,z-a+.129,0x867c71)
    for(const x of [l,r]){
      const west=a<-48
      const ends=x>0&&west?[[a,z]]:x>0?[[a,18.294],[27.114,z]]:
        west?[[a,-104.412],[-95.053,z]]:[[a,-4.811],[12.792,z]]
      for(const [lo,hi] of ends){
        if(hi<=lo)continue
        const length=hi-lo,n=Math.ceil(length/2.18)
        b.box('column',(hi+lo)/2,x+Math.sign(x)*.131,1.454,.152,3.028,length,green)
        for(let i=0;i<n;i++){
          const d=lo+length*(i+.5)/n
          b.box('column',d,x+Math.sign(x)*.229,1.608,.158,1.081,length/n-.193,0x72847f)
        }
      }
    }
    const n=Math.ceil((z-a)/13.74)
    for(let i=0;i<=n;i++){
      const d=a+.526+(z-a-1.052)*i/n
      b.box('column',d,m,-.529,w+.827,.436,.553,green)
      if(i<n)soffitLights(b,d+(z-a-1.052)/(2*n),m,-.383,20.5-axis.h)
      for(const x of [l+2.073,r-2.073]){
        b.kit.structureLight?.fixtures.column(b.group,b.coord(d,x,-3.86),.264)
        b.box('column',d,x,-2.31,.453,4.19,.436,green)
        for(const k of [-1,1])member(b,'column',b.coord(d,x,-2.187),b.coord(d,x+k*1.719,-.641),.283,.262,green)
      }
    }
  })
}

