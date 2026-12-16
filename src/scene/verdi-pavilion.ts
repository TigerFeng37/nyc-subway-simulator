// The glass-block walls and dark steel frame of the north house are
// deliberately separate from the 1904 plaster and fanlights.
import {type Batch,HALF,PI} from './geometry.ts'
import {type Layout} from './hub-plan.ts'
import {strip} from './hub-room.ts'
import {ceramic} from './irt-surfaces.ts'
import {arrow,bullets,label} from './nyc-sign-graphics.ts'
import {plate} from './union-signs.ts'
import {blockGlass,endGlass} from './verdi-finish.ts'
import {arrivalScreens,entryDoors,pendant,streetNumber} from './verdi-house.ts'
import {canopy,crown,radius} from './verdi-canopy.ts'
import {bronze,cream,direction,north,patina} from './verdi-plan.ts'

const {a,z,r}=north,mid=(a+z)/2,side=3.524
const dark=0x172425,sill=0x575b53

function windows(b:Batch,k:number){
  const x=k*r,g=blockGlass(b),brick=ceramic(b,'brick')
  const width=(z-a)/14
  const panel=plate(b,'verdi-level-'+k,1270,111,(p,w,h)=>{
    p.fillStyle='#131817';p.fillRect(0,0,w,h)
    label(p,direction(k>0),k>0?16:149,57,88,755)
    bullets(p,'123',k>0?949:1091,55,47)
    arrow(p,k>0?w-61:63,55,46,k>0?1.5:-1.5)
  })
  for(let j=0;j<14;j++){
    const lo=a+j*width,hi=lo+width,d=(lo+hi)/2
    const glass=j>=2&&j<=9
    b.box('base',d,x,.153,.158,.306,width+.012,sill)
    if(glass){
      b.sweep(g,lo,hi,[[x,.249],[x,2.382]],0xedf6f0,.788)
      b.box('glass',d,x,2.976,.036,1.045,width,0xe8e9e6)
      b.box('column',d,x,2.431,.15,.162,width,bronze)
    }else{
      b.sweep(brick,lo,hi,[[x,.269],[x,2.409]],0xfbe6c1,1.619)
      b.sweep(g,lo,hi,[[x,2.434],[x,side]],0xe0e5e0,.788)
    }
    if(j===3||j===8){
      b.box('rubber',d,x-k*.084,2.462,.068,.264,2.93,dark)
      b.face(panel,d,x-k*.123,2.462,2.876,.249,-k*HALF)
    }
    if(j===3||j===6||j===9){
      b.pole('column',d,x-k*.486,3.422,.016,.22,patina)
      pendant(b,d,x-k*.486,3.135)
    }
    b.box('column',lo,x,side/2,.145,side,.117,patina)
    b.box('column',d,x,side-.058,.184,.116,width,patina)
  }
  b.box('column',mid,x,2.392,.149,.086,z-a,patina)
  b.box('base',mid,k*(radius+r)/2,side+.055,r-radius,.105,z-a,cream)
  for(const d of [a+1.22,z-1.22])b.box('column',d,k*(r+radius)/2,side-.096,r-radius,.132,.123,patina)
  strip(b,a+.084,z-.063,x-k*.934,side-.016,true)
  // Shallow copper wings with standing seams and an upturned gutter.
  b.sweep('paint',a,z,[[x+k*.093,side+.139],[k*radius,4.918]],0x435c54)
  b.pipe('column',a,z,x+k*.081,side+.079,.112,bronze)
  for(let j=0;j<=40;j++){
    const d=a+j*(z-a)/40
    b.rod('column',b.coord(d,x+k*.081,side+.151),
      b.coord(d,k*radius,4.938),.019,0x536961,.036)
  }
}

function doors(state:Layout,b:Batch,d:number,s:number){
  const half=2.41,brick=ceramic(b,'brick')
  entryDoors(state,b,d,s,6,half*2,true)
  for(const k of [-1,1]){
    const l=k*half,u=k*r
    b.ribbon(brick,0xf9ebca,1,(t,j)=>{
      const x=l+t*(u-l),y=j?2.416:.179
      return [b.coord(d,x,y),y/1.686,x/.998]
    })
    endGlass(b,d,l,u,2.416,3.512)
    b.box('base',d,(l+u)/2,.119,r-half,.238,.178,sill)
    b.box('column',d,k*r,1.755,.189,3.51,.173,patina)
    b.ribbon('column',0x304442,1,(t,j)=>{
      const x=k*(radius+(r-radius)*(1-t))
      return [b.coord(d,x,j?3.64+t*1.281:3.531),t,j]
    })
    for(const j of [-1,1]){
      const x=k*(radius+r)/2
      b.rod('column',b.coord(d+j*.046,x-k*(r-radius)/2,4.94),
        b.coord(d+j*.046,x+k*(r-radius)/2,3.649),.057,patina,.122)
    }
  }
  for(let i=-3;i<=3;i++){
    const x=i*radius/3,h=crown(x)
    b.box('column',d,x,(h+2.414)/2,.088,h-2.414,.144,patina)
  }
  for(const h of [2.418,3.549,4.929])b.box('column',d,0,h,h>4?2*radius:r*2,.128,.192,patina)
  b.ribbon('glass',0xc9d9d8,32,(t,j)=>{
    const x=radius*Math.cos(t*PI)
    return [b.coord(d,x,j?crown(x):2.441),t,j]
  })
  streetNumber(b,d+s*.114,s,6.203,true)
  // Paired swept canopies with route roundels on the leading fascia.
  const far=d+s*1.918,w=4.563
  b.box('glass',(d+far)/2,0,3.062,w*2,.045,1.918,0xdadcd2)
  b.box('column',far,0,3.041,w*2,.288,.128,patina)
  for(let j=-5;j<=5;j++){
    const x=j*w/5
    b.box('column',(d+far)/2,x,3.068,.061,.128,1.929,bronze)
    if(j%2!==0)continue
    b.rod('steel',b.coord(d,x*.621,4.907),b.coord(far,x,3.159),.017,0xb6bdb4)
  }
  for(let j=-1;j<=1;j++){
    const number=plate(b,'verdi-roundel-'+j,161,161,(p,w,h)=>bullets(p,String(2+j),w/2,h/2,79))
    b.face(number,far+s*.071,j*1.47,3.053,.279,.279,s>0?PI:0)
  }
  for(const x of [-radius,radius]){
    b.pole('column',far-s*.112,x,2.969,.03,.146,bronze)
    pendant(b,far-s*.112,x,2.77)
  }
}

export function pavilion(state:Layout,b:Batch){
  canopy(b)
  windows(b,-1);windows(b,1)
  doors(state,b,a,-1);doors(state,b,z,1)
  arrivalScreens(state,b)
}
