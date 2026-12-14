import {HALF,PI} from './geometry.ts'
import {trackChevrons} from './irt-surfaces.ts'
import {plate,label} from './union-signs.ts'
import {helpPoint,litterBin} from './nyc-furniture.ts'
import {postPlaque} from './shuttle-signs.ts'
import {charcoal,grandBand,grille,iron,lightRun,panel,pavement,rib,screen,steel,wall} from './shuttle-finish.ts'
import {pitch,type Hall} from './shuttle-plan.ts'
import {warningPanels} from './tactile.ts'

export function island(h:Hall){
  const {b,grand,span,x,d,radius:r,end,f,dir}=h
  const [a,z]=span(-end,end)
  b.sweep('bed',a,z,[[x(-r-3.89),-.403],[x(r+3.89),-.403]],0x48433c,2.25,1)
  b.sweep('cement',a,z,[[x(-r),f-.19],[x(r),f-.19]],0x89847c,2)
  if(grand){
    // The infill over former track 3 can still be read in the lighter
    // aggregate. Black frames around the old apricot tile fields break
    // at the long edges of the poured strip.
    for(const s of [-1,1]){
      const strips=[[0,1.94,0xe2d9cb],[1.94,2.244,0x6c6963],[2.244,5.596,0xcaa994],
        [5.596,5.9,0x615d5b],[5.9,r,0xcabfad]]
      for(const [l,t,color] of strips)pavement(h,-end,end,l*s,t*s,color)
      for(let u=-end+6.096;u<end;u+=12.192){
        b.box('granite',d(u),x(s*3.92),f+.003,3.36,.006,.302,0x5a5656)
      }
    }
  }else{
    pavement(h,-end,end,-r,r,0x575452)
    // Two narrow pairs of metal lines in the charcoal paving trace the
    // center express roads. These are flush inlays rather than rails.
    for(const s of [-1,1])for(const rail of [-.718,.718]){
      const u=s*1.903+rail
      b.sweep('paint',a,z,[[x(u-.024),f+.005],[x(u+.024),f+.005]],0x9b9689)
      for(const dx of [-.041,.041])b.sweep('steel',a,z,[[x(u+dx),f+.006],[x(u+dx+.009),f+.006]],0x857e71)
    }
  }
  for(const s of [-1,1]){
    const side=s*dir,edge=x(s*r)
    b.sweep('cement',a,z,[[edge-side*.166,-.41,.41],[edge-side*.166,f-.164],[edge,f-.164],[edge,f]],0x887f72,2,1)
    const lo=grand&&s>0?-end+19.34:-end,hi=grand&&s<0?end-19.34:end
    const [aa,zz]=span(lo,hi)
    warningPanels(b,aa,zz,edge,-side,f+.009,d(lo+.44))
    b.sweep('paint',aa,zz,[[edge,f-.026],[edge,f+.009],[edge-side*.028,f+.009]],0xe6a122,1,1)
    b.sweep('steel',aa,zz,[[edge+side*.004,f-.138],[edge+side*.004,f-.045]],0x625f57)
    b.sweep('rubber',aa,zz,[[edge-side*.64,f+.007],[edge-side*.659,f+.007]],0x3c3b35)
    for(let u=lo+.44;u<hi;u+=1.524){
      b.box('steel',d(u),edge,f-.082,.022,.126,.042,0x413f3c)
      b.box('rubber',d(u),edge-side*.333,f+.011,.604,.003,.011,0x95671f)
    }
    if(grand&&s<0){
      grille(h,hi,end,-r+.067)
      h.block(hi,end,-r,-r+.14)
    }
  }
}

export function runningWalls(h:Hall){
  const {grand,end,radius:r,b,dir,f,y,d,x,span}=h
  for(const s of [-1,1]){
    const inner=r+3.791,v=s*inner,out=x(v),side=-s*dir
    const [a,z]=span(-end,end)
    wall(h,-end,end,v,-.412,y,grand?0xf6eee1:0xeee8dd)
    b.sweep('liner',a,z,[[out+side*.016,-.4],[out+side*.016,f-.038]],grand?0x615952:0x333230,1)
    trackChevrons(h,a,z,out,s*-dir)
    for(let i=-12;i<=12;i++){
      const u=i*pitch
      if(Math.abs(u)>end-.05)continue
      if(grand){
        b.box('base',d(u),out+side*.04,f+1.185,.039,2.374,.149,0xb89d7e)
        for(const k of [-.087,.087])b.box('paint',d(u+k),out+side*.042,f+1.181,.04,2.382,.017,0x906849)
        if(u+pitch<=end+.1)b.face(grandBand(b),d(u+pitch/2),out+side*.047,f+2.214,pitch-.117,.31,side*HALF)
      }else{
        b.box('column',d(u),out+side*.086,y*.5,.137,y,.196,0x2f3031)
        for(const k of [-1,1])b.box('column',d(u+k*.1),out+side*.071,y*.5,.216,y,.034,0x323332)
      }
      if(i%6===-2||i%6===2){
        b.box('rubber',d(u+2.11),out+side*.048,f+.843,.077,1.726,.768,0x292828)
        b.box('column',d(u+2.11),out+side*.094,f+.808,.066,1.631,.623,0x403a34)
        b.box('steel',d(u+2.365),out+side*.141,f+.834,.049,.152,.043,steel)
      }
    }
    if(grand){
      const danger=plate(b,'shuttle-gct-danger',408,184,(p,w,h)=>{
        p.fillStyle='#f4eddf';p.fillRect(0,0,w,h)
        label(p,'DANGER',w/2,58,85,w-18,'#9c3428','center')
        label(p,'KEEP OFF TRACKS',w/2,136,42,w-26,'#9c3428','center')
      })
      for(let i=-4;i<=4;i++)b.face(danger,d(i*13.716),out+side*.071,f+.087,.518,.236,side*HALF)
    }
  }
}

export function soffit(h:Hall){
  const {b,grand,span,x,d,radius:r,end,f,y}=h
  const [a,z]=span(-end,end)
  // Higher floor openings share the side beam lines with the landings.
  if(!grand){
    // A shallow jack arch between the old transverse beams rises across
    // each bay. Extrude a few short roof strips along its actual profile.
    for(let i=-11;i<=10;i++){
      for(let j=0;j<8;j++){
        const u=i*pitch+pitch*j/8,lo=Math.max(u,-end),hi=Math.min(u+pitch/8,end)
        if(hi<=lo)continue
        const h0=.161*Math.sin(PI*j/8),h1=.161*Math.sin(PI*(j+1)/8)
        b.box('cement',d((lo+hi)/2),x(0),y+.02+(h0+h1)*.5,r*2+7.66,.116,
          Math.hypot(hi-lo,h1-h0)+.025,0x9b9487,0,h.dir*Math.atan2(h1-h0,hi-lo))
      }
    }
  }else{
    const strips=[[-end,-40.34,-r-3.82,r+3.82],[-40.34,-31.48,-r-3.82,-3.13],
      [-40.34,-31.48,3.13,r+3.82],[-31.48,45.71,-r-3.82,r+3.82],
      [45.71,end,-r-3.82,-8],[45.71,end,8,r+3.82]]
    for(const [u,w,l,t] of strips)b.sweep('cement',...span(u,w),[[x(l),y],[x(t),y]],0xccc3b1,1.7)
  }
  for(const side of [-1,1]){
    const edge=x(side*(r-.56))
    b.sweep('column',a,z,[[edge-.126,y-.335],[edge-.126,y],[edge+.126,y],[edge+.126,y-.335]],grand?0x918979:charcoal)
    lightRun(h,-end,end,side*(r-.55),y-.428)
    const rail=x(side*(r+1.46))
    for(const off of [-.429,-.32,-.211,.49]){
      const at=rail+off
      b.sweep('rubber',a,z,[[at-.043,y-.24],[at-.043,y-.316],[at,y-.348],[at+.043,y-.316],[at+.043,y-.24]],0x342e28)
    }
    const v=side*(grand?6.52:3.06)
    b.sweep('column',a,z,[[x(v)-.083,y],[x(v)-.083,y-.309],[x(v)+.083,y-.309],
      [x(v)+.083,y]],grand?0xd0c6b5:iron,1,.75)
    for(const t of [.016,.308])b.sweep('column',a,z,[
      [x(v)-.215,y-t+.024],[x(v)-.215,y-t-.024],[x(v)+.215,y-t-.024],[x(v)+.215,y-t+.024]
    ],grand?0xc4bcab:iron,1,.75)
    if(grand){
      for(const [u,w] of [[-end,-40.34],[-31.48,45.71]])lightRun(h,u,w,side*3.824,y-.394)
      for(const offset of [-.09,0,.09]){
        b.sweep('steel',a,z,[[x(side*(r-.94)+offset-.034),y-.235],[x(side*(r-.94)+offset),y-.312],
          [x(side*(r-.94)+offset+.038),y-.235]],0x837e73)
      }
    }
  }
  if(!grand)for(let i=0;i<6;i++){
    const at=x(.194+i*.067)
    b.sweep('steel',a,z,[[at-.031,y-.316],[at,y-.389],[at+.031,y-.316]],i===0?0x874232:0x73695b)
  }
  for(let i=-12;i<=12;i++){
    const u=i*pitch
    if(Math.abs(u)>=end-.11||grand&&u>45.21)continue
    const gap=grand&&u>-40.63&&u<-31.38
    const tone=grand?0xcfc3ad:0x494641
    const beam=(l:number,t:number)=>{
      const mid=x((l+t)/2)
      b.box('column',d(u),mid,y-.159,t-l,.272,.065,tone)
      b.box('column',d(u),mid,y-.278,t-l,.055,.289,tone)
    }
    if(gap){beam(-r-3.797,-3.21);beam(3.21,r+3.797)}
    else beam(-r-3.797,r+3.797)
    for(const s of [-1,1]){
      const v=grand?5.01:1.759
      b.box('column',d(u+.256),x(v*s),y-.301,grand?2.13:2.3,.083,.153,iron)
      b.box('lamp',d(u+.256),x(v*s),y-.363,grand?2.05:2.23,.044,.108,grand?0xfff9ed:0xfff0cd)
    }
    if(grand&&!gap){
      b.box('paint',d(u),x(0),y-.194,5.585,.29,.36,0xded6c2)
      b.box('lamp',d(u+.287),x(0),y-.341,2.69,.048,.119,0xfff5e6)
    }
  }
  // Light spills on the floor at the same spacing as the ceiling bays.
  for(let i=-10;i<=10;i++)for(const sign of [-1,1]){
    if(grand&&i===-8)continue
    b.face('reflection',d(i*pitch+.27),x(sign*(r-1.006)),f+.013,1.654,3.72,0,0xffead5,-HALF)
  }
}

function tiledPost(h:Hall,u:number,v:number,i:number){
  const {b,d,x,f,y}=h
  const large=v< -5,s=large?.67:.338
  const colour=large?0x484542:0x933e35
  b.box('paint',d(u),x(v),(f+y)/2,s,y-f,s,0xe6decf)
  b.box('base',d(u),x(v),f+.186,s+.016,.372,s+.018,colour)
  if(large){
    for(let j=0;j<17;j++)b.box('base',d(u),x(v),f+.423+j*.1524,s+.004,.006,s+.004,0xa19b8d)
    for(const k of [-1,1])for(let j=-1;j<=1;j++){
      b.box('base',d(u+j*.168),x(v)+k*(s/2+.002),f+1.779,.006,2.813,.007,0xaba493)
      b.box('base',d(u)+k*(s/2+.002),x(v+j*.168),f+1.779,.007,2.813,.006,0xaba493)
    }
  }else{
    for(const k of [-1,1])b.box('paint',d(u),x(v)+k*.165,f+1.86,.022,2.85,.365,0xd6cdbc)
    b.box('paint',d(u),x(v),y-.412,.475,.217,.483,0xcac2b2)
  }
  h.box(u,v,s+.022)
  b.face('shadow',d(u),x(v),f+.014,s*2.15,s*2.15,0,0xffffff,-HALF)
  if(Math.abs(v)>5&&i%2===0)postPlaque(h,u,v,s,i)
}

export function columns(h:Hall){
  const {grand,b,d,x,f,y}=h
  for(let i=-12;i<=12;i++){
    const u=i*pitch
    if(grand){
      if(u>45.41)continue
      if(i%2===0)tiledPost(h,u,-6.514,i)
      if(u>-38.7&&u<43.6&&!(u>9&&u<20))tiledPost(h,u,6.514,i)
      if(u<-40.32||u>-31.4){
        for(const s of [-1,1]){
          if(u<-39&&s>0)continue
          if((i+s+11)%3!==0)tiledPost(h,u,s*2.78,i)
        }
      }
    }else{
      if(Math.abs(i)>10)continue
      rib(h,u,0)
      if(i%2===0)for(const s of [-1,1]){
        const v=3.06*s
        b.box('column',d(u),x(v),(f+y)/2,.373,y-f,.373,0x3a3a3a)
        b.box('paint',d(u),x(v),f+.125,.394,.25,.394,0x484745)
        b.box('steel',d(u),x(v),y-.319,.413,.097,.397,iron)
        postPlaque(h,u,v,.373,i)
        h.box(u,v,.395)
        b.face('shadow',d(u),x(v),f+.013,.866,.866,0,0xffffff,-HALF)
      }
    }
  }
  const positions=grand?[-25.146,-2.286,25.146]:[-34.29,-11.43,11.43,34.29]
  for(const [index,u] of positions.entries()){
    const v=grand?-2.78:0
    b.box('steel',d(u),x(v),f+1.147,.204,2.294,1.203,steel)
    b.box('paint',d(u),x(v),f+.107,.373,.214,1.265,charcoal)
    for(const s of [-1,1])panel(h,u,v+s*.116,s,screen(b,(index+Number(s>0))%4),1.045,1.88,1.238)
    h.box(u,v,1.269,.381)
  }
  for(const u of grand?[-20.574,29.718]:[-25.146,20.574]){
    const v=grand?2.782:0
    litterBin(b,d(u),x(v),f)
    h.box(u,v,.565)
  }
  const v=grand?-2.78:0
  helpPoint(b,d(2.286),x(v),f,h.dir)
  h.box(2.286,v,.363)
}
