import {PI,random,type Batch} from './geometry.ts'
import type {Axis,Layout} from './hub-plan.ts'
import {box,corners,run,skin} from './hub-room.ts'
import {installLift} from './hub-lift.ts'
import {member} from './outdoor-frame.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {accessBay} from './union-stairs.ts'
import {label,plate} from './union-signs.ts'
import {bullets} from './nyc-sign-graphics.ts'
import {belt} from './hudson-yard-rise.ts'
import {liftFrame} from './hudson-yard-signs.ts'
import {inox} from './hudson-yard-finish.ts'
import {tympanum} from './hudson-yard-mosaics.ts'
import {cap,head,lip,north,south,otherHead,otherLip,plaza,ramp,branch,entry,second,
  streetDepth,streetHalf,streetLift,upper,steel,shine,light,dark} from './hudson-yard-plan.ts'

const height=plaza.h-upper.h

function stair(state:Layout,b:Batch,d:number,z:number,x:number,width:number){
  const h=height/2,len=stairRun(h)
  const mid={...upper,h:upper.h+h}
  const {main}=state,ctx=main.ctx[0]
  for(const a of [d,z-len]){
    const y=a===d?0:h
    const bank=accessBay(b,a+len*.5,x,y,y+cap,1,ctx.labels,steel,false,false,false,true)
    bank.stair(0,1,width,'',h,0,false,undefined,'openBelow')
    main.flights.push({axis:upper,o:bank.openings[0],ctx,from:upper.h+y,to:upper.h+y+h})
  }
  const landing=box(mid,d+len,z-len,x-width/2,x+width/2)
  state.rooms.push(box(mid,d+len-.195,z-len+.195,x-width/2,x+width/2))
  skin(state,b,corners(landing),mid.h,[],false,1.31)
  for(const k of [-1,1]){
    const u=x+k*(width/2-.135)
    b.pipe('steel',d+len,z-len,u,h+.936,.031,shine)
    b.box('steel',(z+d)/2,u,h+.377,.106,.863,z-d-len*2,steel)
  }
}

function canopy(state:Layout,b:Batch,axis:Axis,d:number,x:number,r:number,small=false){
  const landing=box(axis,d,d+4.51,x-r,x+r)
  state.rooms.push({...landing,a:d-.195})
  skin(state,b,corners(landing),axis.h,[],false,1.662)
  run(state,b,axis,()=>{
    // Inclined steel ellipse with gently bowed glazing and a diagonal
    // secondary lattice. The curb stays high on the descending side.
    const rx=r+1.148,rz=small?3.043:5.233,center=d+3.415-rz
    function p(u:number,v:number){
      const level=3.388+1.248*u+.756*(1-u*u-v*v)
      return b.coord(center+u*rz,x+v*rx,level)
    }
    const ring=(t:number)=>p(Math.cos(t*PI*2),Math.sin(t*PI*2))
    for(let i=0;i<52;i++){
      b.rod('steel',ring(i/52),ring((i+1)/52),.117,steel)
      b.ribbon('glass',0xc6e9fa,7,(t,j)=>{
        const a=2*PI*(i+j)/52
        return [p(t*Math.cos(a),t*Math.sin(a)),t,j]
      })
    }
    for(const k of [-1,1]){
      const count=small?3:6
      for(let i=-count;i<=count;i++){
        const offset=i/(count+.56),t=Math.sqrt(1-offset**2)
        const curve=(v:number)=>p((offset+v)*Math.SQRT1_2,k*(offset-v)*Math.SQRT1_2)
        for(let j=0;j<9;j++)b.rod('steel',curve(t*(j*2/9-1)),curve(t*((j+1)*2/9-1)),.034,steel)
      }
      const base=b.coord(d-.74,x+k*(r+.236),.117)
      for(const i of [-.56,.624])b.rod('steel',base,p(i,k*Math.sqrt(1-i*i)),.124,shine)
      for(const h of [.167,.951])b.box('steel',d+2.243,x+k*(r-.051),h,.106,.097,4.52,steel)
      b.box('glass',d+2.243,x+k*(r-.051),.554,.037,.773,4.52,0xb3d4da)
      b.box('base',d+2.243,x+k*(r-.038),.079,.212,.158,4.52,dark)
    }
    // Light through the canopy. The back edge of the curb meets the
    // top of the mosaic and frames a few bays of the park-facing towers.
    const back=d-(small?streetDepth+.284:7.593)
    b.box('light',d,x,7.143,2*r+8,.076,31.831,0xe7f6ff)
    b.box('light',back,x,4.309,2*r+6,6.231,.099,0xb7dcf4)
    b.box('steel',back,x,1.124,2*r+6,.232,.187,steel)
    const rng=random(small?157:431)
    for(const k of [-1,1]){
      const s=k<0?back:d+5.476
      const start=x-r-1.861,m=Math.ceil(2*r+3.722)
      for(let i=0;i<m;i++){
        const u=start+i+.5
        if(Math.abs(u-x)<r*.264&&k>0)continue
        const floor=k>0?0:1.246
        for(let j=0;j<4;j++){
          const y=floor+.888+j*1.788
          b.box('light',s-k*.134,u,y,.992,1.779,.054,
            rng()<.09?0xd4d9c5:j<2?0x698498:0x8eb4cd)
          b.box('column',s-k*.173,u,y-.854,1,.08,.059,dark)
        }
        b.box('steel',s-k*.172,u-.487,floor+3.579,.049,7.158,.086,steel)
      }
    }
    for(const k of [-1,1]){
      const u=x+k*(r+1.861)
      b.box('light',d,u,2.438,.153,9.63,31.813,0x779abe)
      for(let j=0;j<20;j++)b.box('column',d+5.732-j*1.152,u-.147*k,3.066,.149,8.631,.087,dark)
      for(let j=0;j<4;j++)b.box('steel',d,u-.135*k,.182+j*2.047,.151,.15,31.813,0x96adbd)
    }
    const key=plate(b,'hudson-park-entry',1252,105,(p,w,h)=>{
      p.fillStyle='#121419';p.fillRect(0,0,w,h)
      p.fillStyle='white';p.fillRect(0,4,w,3)
      label(p,'34 Street–Hudson Yards Subway Station',19,59,65,w-128)
      bullets(p,'7',w-52,57,39)
    })
    const w=Math.min(6.237,r*1.92),y=2.811
    b.box('rubber',d+1.064,x,y,w+.081,w*.089,.159,dark)
    b.face(key,d+1.152,x,y,w,w*105/1252,PI)
    b.face(key,d+.979,x,y,w,w*105/1252,0)
    for(const k of [-1,1])b.pole('column',d+1.063,x+k*w*.424,3.386,.046,1.16,dark)
    for(let i=-2;i<=2;i++){
      const u=x+i*r*.394
      b.pole('steel',d+4.378,u,.48,.167,.96,steel)
      b.pole('chrome',d+4.378,u,.936,.173,.097,shine)
    }
    b.box('light',d+5.476,x,2.715,2*r+5.82,9.32,.197,0xabcee5)
    b.box('glass',d+4.525,x,.576,2*r,1.154,.037,0xb4cbd4)
    b.box('steel',d+4.519,x,1.168,2*r,.093,.121,steel)
    b.box('base',d+4.918,x,0,2*r+4,.129,1.373,0xbabdbd)
    for(const k of [-1,1]){
      b.box('base',d+4.747,x+k*r*.755,.229,r*.672,.459,.387,0x666c6e)
      for(let i=0;i<37;i++){
        const u=x+k*r*(.451+rng()*.625),z=d+4.599+rng()*.238
        const h=.532+rng()*.513
        b.rod('paint',b.coord(z,u,.422),b.coord(z+.093,u+rng()*.235-.12,h),.038,rng()>.6?0x7e9d41:0x537045)
      }
    }
  })
}

function elevator(state:Layout,b:Batch){
  const axis=streetLift,depth=streetDepth,r=streetHalf,door=1.331
  const upperAxis={...axis,h:plaza.h}
  installLift(state,b,{axis,code:'EL603',rise:height,through:true,width:r*2-.308,depth,door})
  state.blocks.push(box(axis,0,depth,-r,r),box(upperAxis,0,depth,-r,r))
  run(state,b,axis,()=>{
    const y=height+3.28
    for(const k of [-1,1]){
      const u=k*(r-.036),d=k>0?depth:0
      b.box('glass',depth/2,u,y/2,.057,y,depth,0xc1d3d2)
      for(const v of [0,depth/2,depth])b.box('steel',v,u,y/2,.14,y,.177,steel)
      for(let j=0;j<7;j++)b.box('steel',depth/2,u,(j+.5)*y/7,.127,.068,depth,steel)
      liftFrame(b,d,0,k>0?height:0,3.28,2*r,door,k,'EL603',k>0?'upper mezzanine':'street')
      b.box('steel',d,0,k>0?height/2:(3.28+y)/2,2*r,height,.111,steel)
    }
    b.box('steel',depth/2,0,y,2*r,.119,depth,steel)
  })
  canopy(state,b,upperAxis,depth,0,r,true)
}

function approach(state:Layout,b:Batch,primary:boolean){
  const a=primary?head:otherHead,z=primary?lip:otherLip,x=primary?south:north
  const r=primary?ramp:branch,n=primary?4:3,s=primary?0:-1.172
  const title=primary?entry:second
  run(state,b,upper,()=>{
    for(let i=0;i<n;i++){
      const u=x+s+(i-(n-1)/2)*1.675
      belt(state,b,upper,a,z,u,height,(primary?626:630)+i,primary?i<2:i===1,title)
    }
    const offset=primary?4.621:2.463
    stair(state,b,a,z,x+offset,primary?2.542:3.636)
    if(primary)stair(state,b,a,z,x-offset,2.542)
    const end=z-7.591
    tympanum(b,a,end,x,r,cap,height+1.071,primary?1:2)
    for(const k of [-1,1]){
      const u=x+k*r
      b.ribbon(inox(b),steel,21,(t,j)=>{
        const y=height*t
        return [b.coord(a+(z-a)*t,u,y+(j?cap: -1.257)),(j*5.38+y)/1.524,t*12.91]
      })
      for(let i=0;i<13;i++){
        const t=(i+.411)/13,d=a+(z-a)*t
        b.box('steel',d,u-k*.017,t*height+1.286,.047,5.771,.021,dark)
        if(i%2)continue
        b.box('chrome',d,u-k*.068,t*height+2.511,.14,.327,.293,steel)
        b.box('lamp',d,u-k*.144,t*height+2.517,.059,.17,.176,light)
      }
      member(b,'steel',b.coord(a,u,cap),b.coord(end,u,height+1.071),.167,.114,steel)
    }
  })
  canopy(state,b,plaza,z,x,r)
}

export function boulevardPark(state:Layout,b:Batch){
  elevator(state,b)
  approach(state,b,true)
  approach(state,b,false)
}
