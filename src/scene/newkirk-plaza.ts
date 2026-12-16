import {type Batch,PI,random} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import type {BayContext} from './nyc-bay.ts'
import {column,deck,steel} from './brighton-cut.ts'
import {directions} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {facing,green,navy,silver} from './sheepshead-plan.ts'
import {member} from './outdoor-frame.ts'
import {first,last,newkirk,foster,upper,rise,split,boxEnd,west,south,north} from './newkirk-plan.ts'
import {frontagePlan,shopRow} from './nyc-frontages.ts'
import {plate} from './union-signs.ts'

const edge=4.975,walk=13.218,tile=0xc19c85
const dark=0x202a2d,iron=0x314642,warm=0xffefd6
const rows=[4.642,7.712],span=5.742

export function newkirkColumns(ctx:BayContext){
  const {plan,deck,blocks,north}=ctx
  const origin=(plan.a+plan.z)/2,mid=(plan.rails[0]+plan.rails.at(-1)!)/2
  const side=(deck.left+deck.right)/2<mid?-1:1
  for(let i=-15;i<=15;i++){
    const d=origin+i*span*north
    for(const u of rows){
      const x=mid+side*u
      blocks.push({a:d-.139,z:d+.139,l:x-.127,r:x+.127})
    }
  }
}

function frame(b:Batch){
  const H=rise-.43
  for(const k of directions){
    for(const u of rows){
      const x=k*u
      b.box('column',0,x,H-.085,.091,.217,181.643,green)
      for(const y of [H-.189,H+.026])b.box('column',0,x,y,.219,.048,181.643,green)
      for(let i=-15;i<=15;i++){
        const d=i*span
        column(b,d,x,H-.126,0x19604e)
        if(i%3||i===-3)continue
        for(const s of directions){
          const p=facing(b,d,x,s)
          p.box('column',.112,0,1.598,.287,.427,.093,navy)
          p.sign(plate(b,'newkirk-column',172,256,(c,w,h)=>{
            c.fillStyle='#171d26';c.fillRect(0,0,w,h)
            c.fillStyle='#fff';c.font='bold 38px Arial';c.textAlign='center'
            c.fillText('Newkirk',86,115,161);c.fillText('Plaza',86,157)
          }),.164,0,1.598,.276,.413,1)
        }
      }
    }
    for(let j=-15;j<=15;j++){
      const d=j*span
      const open=Math.abs(d-split)<8.015
      if(!open){
        b.box('column',d,k*8.52,H,8.612,.174,.19,green)
        b.box('column',d,k*8.52,H-.104,8.612,.052,.254,green)
      }
      for(const v of [4.384,7.944]){
        const x=k*v
        b.box('column',d,x,H-.333,.254,.124,4.761,green)
        b.box('lamp',d,x,H-.425,.192,.057,4.661,warm)
        for(const s of directions)b.box('steel',d+s*2.36,x,H-.238,.126,.356,.086,silver)
      }
    }
    const p=b.coord(-90,k*8.591,H-.344)
    b.rod('column',p,b.coord(89.62,k*8.591,H-.344),.051,dark)
  }
  for(const [a,z] of [[-92,first],[last,90.535]]){
    for(const k of directions){
      const x=k*4.339
      b.sweep('column',a,z,[[x,H-.117],[x,H+.072],[k*8.943,H+.072],[k*8.943,H-.117]],
        green,1.823)
      for(let d=a+.174;d<z;d+=1.927)b.box('column',d,k*6.44,H-.133,4.213,.116,.164,steel)
    }
  }
}

function rail(b:Batch,a:number,z:number,x:number,k:number){
  const n=Math.ceil((z-a)/2.331)
  b.box('cement',(a+z)/2,x,.259,.272,.532,z-a,0xa99279)
  b.box('cement',(a+z)/2,x,.532,.318,.087,z-a,0xe1d4bc)
  for(const h of [.694,1.61,2.496,2.667])b.box('column',(a+z)/2,x,h,.083,.063,z-a,iron)
  for(let j=0;j<=n;j++){
    const d=a+j*(z-a)/n
    b.box('column',d,x,1.59,.114,2.224,.103,iron)
    b.pole('column',d,x,2.746,.089,.076,iron)
    if(j===n)continue
    for(let u=1;u<14;u++){
      const p=d+u*(z-a)/n/14
      b.box('column',p,x,1.595,.028,2.014,.031,dark)
    }
    // Swinging colour and tiny lamps along the ironwork are an original
    // interpretation of the woven strings of Urban Braids.
    for(const s of directions){
      const at=(t:number)=>b.coord(d+t*(z-a)/n,x+k*.057,2.016+s*.242*Math.cos(t*PI))
      for(let i=0;i<5;i++){
        const p=at(i*.2),q=at((i+1)*.2),h=2.016+s*.242*Math.cos(i*.2*PI)
        member(b,'column',p,q,.022,.022,s>0?0xae553d:0x5b8798)
        if(i%2===0)b.box('lamp',d+i*.2*(z-a)/n,x+k*.071,h,.033,.053,.047,
          s>0?0xffc079:0x80bacc)
      }
    }
  }
}

function elevatedWalks(b:Batch){
  const brick=exteriorSkin(b,'brick')
  for(const k of directions){
    for(const [s,q] of [[-1,foster],[1,newkirk]] as const){
      const d=s>0?last:first
      const face=(x:number)=>q.d+x*q.slope-s*(q.road+q.walk)*Math.hypot(1,q.slope)
      const l=k*edge,r=k*walk
      for(const [key,h,shade] of [[brick,0,tile],['cement',-.387,0x999185]] as const){
        b.ribbon(key,shade,12,(t,u)=>{
          const x=l+(r-l)*t,v=u?face(x)+s*.065:d
          return [b.coord(v,x,h),x/1.972,v/1.972]
        })
      }
      for(const x of [l,r]){
        const p=face(x),a=Math.min(d,p),z=Math.max(d,p)
        b.box('column',(a+z)/2,x,-.194,.136,.382,z-a,green)
        if(x===l)rail(b,a,z,x,k)
      }
      for(const x of [l+k*.393,r-k*.242]){
        const p=face(x)
        member(b,'cement',b.coord(p,x,.003),b.coord(d,x,.003),.199,.012,0xd9c8ab)
      }
      for(let i=1;i<=3;i++){
        const x=k*(edge+i*1.975)
        member(b,'cement',b.coord(face(x),x,.004),b.coord(d,x,.004),.052,.009,0xcdbb9e)
      }
    }
    const wing=split+8.101
    for(const [a,z,l] of [[south,wing,boxEnd],[wing,north,west]])
      b.sweep(brick,a,z,[[k*l,0],[k*walk,0]],tile,1.972)
  }
  for(const [a,z] of [[first,south],[north,last]]){
    b.sweep(brick,a,z,[[-walk,0],[walk,0]],tile,1.972)
    const d=a===first?first:last
    b.box('cement',d,0,.259,2*edge,.533,.259,0xb79c82)
    for(const h of [.672,1.651,2.635])b.box('column',d,0,h,2*edge,.074,.085,dark)
    for(let j=-31;j<=31;j++)b.box('column',d,edge*j/31,1.586,.041,2.147,.045,dark)
  }
}

// Two low runs of shop fronts face the walk and the railings, with
// apartment windows and fire escapes over the eastern row.
function shops(b:Batch,k:number,a:number,z:number,index:number){
  const h=k>0?10.317+(index%3)*.418:4.536+(index%2)*.526
  const d=(a+z)/2,w=z-a,l=k>0?14.734:15.831,x=k*(13.317+l/2)
  const p=b.coord(d,x,0),f=b.frame(d)
  const yaw=Math.atan2(-f.dz,f.dx)
  const seed=6612+index*582+k*256
  const site={east:0,south:0,x:p.x,z:p.z,base:p.y,w,l,yaw,h,seed,year:0,
    storeys:k>0?3:1,kind:'K',pitch:k>0?h/3:h,finish:0}
  const plan=frontagePlan(site,-k*f.dz,k*f.dx)
  b.box('cement',d,x,h/2-.126,l,h+.241,w,0x8b6247)
  b.box('base',d,x,h,l+.236,.229,w+.023,0x474343)
  const u=x-k*l/2
  const hasShops=shopRow(b,site,plan,index*4)
  const n=Math.max(1,Math.round(w/6.106)),step=w/n
  for(let i=0;i<n;i++){
    const d=a+(i+.5)*step
    if(!hasShops){
      b.box('paint',d,u-k*.036,1.583,.213,3.251,step-.24,navy)
      b.box('glass',d,u-k*.165,1.451,.077,2.584,step-.407,0x6f8588)
      for(let j=-2;j<=2;j++)b.box('steel',d+j*step/5,u-k*.232,1.389,.065,2.674,.08,0x848887)
      b.box('column',d,u-k*.267,3.047,.586,.576,step-.19,i%2?0x8a4631:0x326052)
    }
    if(k<0&&(i+index)%2===0){
      const x=u-k*.227
      const paint=[0x543c37,0x2d624f,0x973d37,0x254e70][(i+index)%4]
      b.sweep('column',d-step*.474,d+step*.474,[[x,3.491],[x+.944,3.114],[x+.944,2.858]],paint)
      for(let j=-2;j<=2;j++)member(b,'column',b.coord(d+j*step*.178,x,3.501),
        b.coord(d+j*step*.178,x+.942,3.126),.061,.061,0xd4b38d)
    }
    b.box('cement',d+step/2,u-k*.041,1.747,.186,3.561,.153,0x917c64)
    if(k>0){
      const brick=exteriorSkin(b,'brick')
      b.sweep(brick,d-step/2,d+step/2,[[u-.086,3.669],[u-.086,h+.245]],i%2?0x894535:0x9e6143,1.298)
      for(let j=0;j<2;j++)for(const s of [-1,0,1]){
        const v=d+s*(step/3),y=5.611+3.124*j
        b.box('cement',v,u-.129,y, .12,2.112,1.245,0xb8a381)
        b.box('paint',v,u-.209,y,.114,1.842,1.134,0x463c35)
        b.box('glass',v,u-.275,y,.062,1.666,.958,0x75919d)
        b.box('column',v,u-.311,y,.077,.061,1.032,0xae9f87)
        b.box('cement',v,u-.236,y-1.041,.348,.138,1.394,0xc7ad85)
      }
      if((i+index)%3===0){
        for(const h of [4.639,7.762]){
          b.box('column',d,u-.742,h,1.282,.173,3.893,dark)
          for(const t of [.09,1.027])b.box('column',d,u-1.283,h+t,.083,.068,3.831,dark)
          for(let j=-11;j<=11;j++)b.box('column',d+j*.168,u-1.283,h+.571,.041,1.007,.036,dark)
        }
        for(const s of directions)
          member(b,'column',b.coord(d+1.237,u-.857+.251*s,4.706),b.coord(d-1.237,u-.857+.251*s,7.795),.06,.085,dark)
        for(let j=0;j<=14;j++)b.box('column',d+1.237-2.474*j/14,u-.857,4.706+j*3.089/14,.543,.034,.176,dark)
      }
    }
  }
  b.box('column',d,u-k*.103,3.678,.443,.161,w,0xb8aa95)
  b.box('cement',d,u-k*.141,h+.227,.607,.455,w,0xa28b72)
  b.box('steel',d,u-k*.17,h+.526,.671,.145,w,silver)
  b.box('base',d+1.855,x,h+.436,3.275,.714,4.126,0x707372)
}

export function newkirkMall(state:Layout,b:Batch){
  run(state,b,deck,()=>frame(b))
  run(state,b,upper,()=>{
    elevatedWalks(b)
    const rng=random(1978)
    for(const k of directions){
      const a=k>0?-72.129:-83.814,z=k>0?68.024:55.923
      for(let i=0;i<6;i++)shops(b,k,a+(z-a)*i/6,a+(z-a)*(i+1)/6,i)
      for(const d of [-60.31,-43.836,12.118,36.218,51.923]){
        const x=k*(edge+.719)
        const p=facing(b,d,x,1)
        b.pole('column',d,x,2.063,.054,4.161,iron)
        b.pole('column',d,x,.392,.133,.824,iron)
        b.pole('steel',d,x,4.158,.154,.182,iron)
        b.pole('lamp',d,x,4.447,.214,.484,warm)
        b.pole('column',d,x,4.739,.291,.145,iron)
        b.pole('column',d,x,4.927,.085,.268,iron)
        const key=plate(b,'newkirk-walk',155,338,(c,w,h)=>{
          c.fillStyle='#97364a';c.fillRect(0,0,w,h)
          c.fillStyle='#c3c684'
          for(let j=0;j<=4;j++){
            c.beginPath();c.arc(105+j*9,56+j*42,37-3*j,0,PI*2);c.fill()
          }
          c.fillStyle='#fff';c.font='bold 31px Arial';c.textAlign='center'
          c.fillText('Newkirk',73,245,132);c.fillText('Plaza',73,282)
        })
        const t=k*(.391+rng()*.041)
        p.box('column',0,t,3.311,.617,1.372,.061,0x7e2940)
        for(const s of directions)p.sign(key,s*.04,t,3.31,.614,1.362,s)
        state.blocks.push(box(upper,d-.154,d+.154,x-.153,x+.153))
      }
    }
  })
}
