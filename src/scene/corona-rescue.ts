import {type Batch,HALF,PI} from './geometry.ts'
import {run} from './hub-room.ts'
import type {Layout} from './hub-plan.ts'
import {plate,label} from './union-signs.ts'
import {slab} from './willets-point-steel.ts'
import {rail,walk,rescue,junctionIsland,green,teal,steel,coal,white} from './corona-plan.ts'

// The Manhattan side of the bridge has a non-public emergency stair.
// Model the inclined cover and risers behind closed doors. Neither end
// adds a regular route between the fare lines.
export function emergencyStair(state:Layout,b:Batch){
  const {head,foot,width:w}=rescue
  const x=-junctionIsland,h=walk.h,c=2.837
  const a=head+.91,z=foot-.91,pitch=(z-a)/32,step=h/32
  const key=plate(b,'junction-emergency',632,163,(p,W,H)=>{
    p.fillStyle='#b42124';p.fillRect(0,0,W,H)
    label(p,'Emergency exit only',W/2,85,61,W-34,'white','center')
  })
  run(state,b,rail,()=>{
    slab(b,head,a,x-w/2,x+w/2,h,.21,teal)
    slab(b,a,z,x-w/2,x+w/2,h,.206,teal,-h)
    for(let i=0;i<32;i++){
      const d=a+(i+.5)*pitch,y=h-step*(i+.5)
      b.box('steel',d,x,y,w-.107,step,pitch,steel)
      b.box('paint',d+pitch*.35,x,y+step*.5,w-.129,.011,.068,coal)
    }
    const bay=(p:number,q:number,y:number,dy:number)=>{
      slab(b,p,q,x-w/2-.102,x+w/2+.102,y+c,.142,green,dy)
      for(const k of [-1,1]){
        const u=x+k*w/2
        const wall=(lo:number,hi:number,color:number,material:string,thickness=.094)=>{
          const at=(v:number,n:number)=>b.coord(p+(q-p)*v,u,y+v*dy+(n?hi:lo))
          b.ribbon(material,color,1,(v,n)=>[at(v,n),v,n])
          for(const t of [lo,hi])b.rod('column',b.coord(p,u,y+t),b.coord(q,u,y+dy+t),thickness/2,green)
        }
        wall(0,1.079,teal,'paint')
        wall(1.079,c-.064,0xabc3be,'glass')
        b.rod('steel',b.coord(p,u-k*.129,y+1.052),b.coord(q,u-k*.129,y+dy+1.052),.038,steel)
        const n=Math.ceil((q-p)/1.323)
        for(let i=0;i<=n;i++)b.box('column',p+(q-p)*i/n,u,y+dy*i/n+c/2,.132,c,.088,green)
      }
    }
    bay(head,a,h,0);bay(a,z,h,-h);bay(z,foot,0,0)
    // Masonry apron below the descending stair. A ribbed equipment
    // alcove on the platform side closes the underside of the canopy cut.
    for(const k of [-1,1]){
      const u=x+k*w/2
      b.box('column',(a+head)/2,u,h/2,.091,h,a-head,teal)
      b.ribbon('paint',teal,1,(v,n)=>[b.coord(a+(z-a)*v,u,n?h*(1-v):0),v,n])
      for(let i=0;i<9;i++){
        const u0=(i+.5)/9
        b.box('column',a+(z-a)*u0,u,h*(1-u0)/2,.117,h*(1-u0),.093,green)
      }
      b.box('column',head,x+k*(w/2-.117),h/2,.154,h,.184,green)
    }
    b.box('column',head,x,h/2,w,h,.108,teal)
    for(const k of [-1,1]){
      const d=k<0?head:foot,y=k<0?h:0
      b.box('column',d,x,y+c/2,w,c,.111,green)
      b.box('paint',d+k*.073,x,y+1.119,w-.438,2.234,.079,teal)
      b.box('paint',d+k*.119,x,y+1.768,.343,.533,.022,coal)
      b.box('glass',d+k*.134,x,y+1.772,.282,.462,.015,white)
      b.box('steel',d+k*.159,x,y+1.025,w-.676,.081,.081,steel)
      b.face(key,d+k*.126,x,y+1.297,.883,.228,k<0?0:PI)
    }
    b.box('steel',head-.081,x,1.442,1.176,2.762,.074,steel)
    for(let i=0;i<23;i++)b.box('paint',head-.126,x,1.718+i*.041,.921,.026,.032,teal)
    b.box('steel',head-.133,x+.432,.973,.091,.226,.082,teal)
    b.face(key,z,x+w/2+.077,1.629,.771,.211,HALF)
  })
}
