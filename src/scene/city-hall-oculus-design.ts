import {HALF,PI,random} from './geometry.ts'

type Point=[number,number]
type Curve=(t:number)=>Point
type Bar={points:Point[];width:number;closed:boolean}
const sector=PI/4,ring=.758,stop=ring/Math.SQRT2,waist=.359
const medallion=.124
const polar=(a:number,r:number):Point=>[r*Math.cos(a),r*Math.sin(a)]
function rotate(a:number,x:number,y:number):Point{
  return [x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]
}

// A plan of the control-room light, measured in glass radii. The main
// frame is a cross with inward-bowed sides. Paired leaves and eight
// shallow scallops are carried by much finer lead, behind the frame.
function leadwork(){
  const bars:Bar[]=[]
  function bar(width:number,n:number,path:Curve,closed=false){
    bars.push({points:Array.from({length:n+1},(_,i)=>path(i/n)),width,closed})
  }
  const arc=(a:number,z:number,r:number,w:number,n:number,closed=false)=>
    bar(w,n,t=>polar(a+(z-a)*t,r),closed)
  const ray=(a:number,start:number,end:number,w:number)=>
    bar(w,Math.max(1,Math.ceil((end-start)*8)),t=>polar(a,start+(end-start)*t))
  for(const [r,w,n] of [[.101,.059,48],[ring,.046,128],[.998,.032,128]])
    arc(0,2*PI,r,w,n,true)

  const root=.102
  function edge(x:number,major:boolean){
    const t=(x-root)/((major?.493:.344)-root)
    return (major?.048+.129*t:.046+.091*t)*Math.sqrt(Math.max(0,1-t*t))
  }
  function leaf(a:number,major:boolean){
    // The four longer lobes enclose the spokes, the shorter ones
    // touch the iron bows. End the cross leads on the curved sides.
    for(const side of [-1,1])bar(.016,18,u=>{
      const x=root+((major?.493:.344)-root)*Math.sin(u*PI/2)
      return rotate(a,x,side*edge(x,major))
    })
    for(const x of major?[.195,.3,.407]:[.192,.283]){
      const y=edge(x,major)
      if(major){
        for(const s of [-1,1])bar(.005,1,t=>rotate(a,x,s*y*t))
      }else bar(.005,1,t=>rotate(a,x,y*(2*t-1)))
    }
  }
  for(let j=0;j<4;j++){
    const a=j*HALF,m=a+sector
    ray(a,.096,ring,.044)
    const bow=(u:number)=>waist+(stop-waist)*u*u
    bar(.042,40,t=>rotate(m,bow(2*t-1),stop*(2*t-1)))
    leaf(a,true)
    leaf(m,false)
    for(const side of [-1,1]){
      // Fine leads span the fans between the heavy bow and the two
      // curved lights. Each ends on an existing divider.
      for(const [u,v] of [[.149,.107],[.405,.287],[.672,.505]]){
        const angle=.5*sector,delta=2*v-1
        const end=rotate(m+side*angle,.562+(ring*Math.cos(angle)-.562)*delta**2,
          side*ring*Math.sin(angle)*delta)
        const start=rotate(m,bow(u),side*u*stop)
        bar(.006,3,t=>[start[0]+(end[0]-start[0])*t,start[1]+(end[1]-start[1])*t])
      }
      const web=(x:number,finish:Point)=>{
        const [u,v]=rotate(m,x,side*edge(x,false))
        bar(.007,2,t=>[u+t*(finish[0]-u),v+t*(finish[1]-v)])
      }
      web(.238,rotate(m+side*sector,.315,-side*edge(.315,true)))
      web(.302,rotate(m,bow(.245),side*stop*.245))
    }
  }

  for(let j=0;j<8;j++){
    const a=j*sector,center=a+sector/2,reach=ring*Math.sin(sector/2)
    // The scallops meet on the ring at 45 degree intervals. A small
    // rectangular grid bends into each crescent at its two pointed ends.
    const lip=(u:number)=>.562+(ring*Math.cos(sector/2)-.562)*u*u
    bar(.017,24,t=>rotate(center,lip(2*t-1),reach*(2*t-1)))
    for(const u of [-.6,-.2,.2,.6]){
      const x=lip(u),z=Math.sqrt(ring*ring-(u*reach)**2)
      bar(.0055,1,t=>rotate(center,x+(z-x)*t,u*reach))
    }
    const y=Math.sqrt(ring*ring-.652**2)
    bar(.006,6,t=>rotate(center,.652+(2*t-1)**2*.015,Math.min(y,reach*.89)*(2*t-1)))

    // The outer band has alternating round and quatrefoil panels, with
    // four pairs of rectangular panes between each pair of iron spandrels.
    for(const s of [-1,1])ray(a+s*medallion,ring,.998,.033)
    const start=a+medallion,end=a+sector-medallion
    arc(start,end,.882,.0065,16)
    for(let i=1;i<4;i++)ray(start+(end-start)*i/4,ring,.998,.0065)
    if(j%2){
      for(const sign of [-1,1])for(const edge of [-1,1])
        bar(.007,8,t=>rotate(a,.88+edge*(.114-.076*Math.sin(t*HALF)),sign*(.114-.072*Math.cos(t*HALF))))
    }else bar(.008,28,t=>rotate(a,.88+.099*Math.cos(t*2*PI),.095*Math.sin(t*2*PI)),true)
  }
  return bars
}

export const oculusBars=leadwork()

// Granular weathering sits on the glass itself. Layer several sizes of
// translucent deposits with heavier residue along the skirt of the well.
export function oculusGlass(p:CanvasRenderingContext2D,w:number,h:number){
  const rng=random(19041027)
  const unit=w/2
  p.save();p.translate(unit,h/2);p.scale(unit,-h/2)
  const well=p.createRadialGradient(-.12,.18,.02,0,0,1.035)
  for(const [v,color] of [[0,'#fffdf7'],[.5,'#dfded5'],[.752,'#c7c7bb'],[.84,'#a9a89e'],[1,'#656358']] as const)
    well.addColorStop(v,color)
  p.fillStyle=well;p.fillRect(-1,-1,2,2)
  // Vary the individual panes without a transparent layer or an outdoors.
  for(let j=0;j<8;j++){
    const a=j*sector
    p.beginPath();p.moveTo(0,0);p.arc(0,0,ring,a,a+sector);p.closePath()
    p.fillStyle=j%3?'#fdfbea1e':'#eddec724';p.fill()
    for(let k=0;k<8;k++){
      const u=a+medallion+(k%4)*(sector-2*medallion)/4,v=u+(sector-2*medallion)/4
      const r=k>=4?.882:ring,z=k>=4?1:.882
      p.beginPath();p.arc(0,0,r,u,v);p.arc(0,0,z,v,u,true);p.closePath()
      p.fillStyle=['#fffce84d','#39332e59','#b9c7b857','#f2efce33'][Math.floor(4*rng())]
      p.fill()
    }
  }
  for(let j=0;j<715;j++){
    const a=rng()*PI*2,r=j<360?.716+rng()*.288:Math.sqrt(rng())
    const x=r*Math.cos(a),y=r*Math.sin(a),size=.006+.078*rng()
    const stain=rng()<.66
    p.fillStyle=stain?(r>.726?'#1f1c18b5':'#39302763'):'#faf2dd6a'
    // Branching mineral deposits, heavier where water collects by
    // the curb. Break up each outline with small, irregular grains.
    for(let k=0;k<12;k++){
      const u=rng()*2*PI,dist=rng()*size,spot=(.04+rng()*.33)*size
      const cx=x+dist*Math.cos(u),cy=y+dist*Math.sin(u)
      p.beginPath();p.moveTo(cx+spot,cy)
      for(let m=1;m<9;m++){
        const angle=m*PI/4,v=spot*(.33+rng())
        p.lineTo(cx+v*Math.cos(angle),cy+v*Math.sin(angle))
      }
      p.closePath();p.fill()
    }
  }
  for(let i=0;i<21000;i++){
    p.fillStyle=rng()<.54?'#33362a46':'#fffdec64'
    p.fillRect(2*rng()-1,2*rng()-1,(1+2.5*rng())/unit,(1+1.8*rng())/unit)
  }
  // Mipmapped contact shadows stay aligned with the cast frame at distance.
  p.strokeStyle='#1e1a18'
  for(const {points,width} of oculusBars){
    p.lineWidth=width<.009?width*1.17:width*.93;p.beginPath()
    for(const [i,[x,y]] of points.entries()){
      if(!i)p.moveTo(x,y)
      else p.lineTo(x,y)
    }
    p.stroke()
  }
  p.restore()
}
