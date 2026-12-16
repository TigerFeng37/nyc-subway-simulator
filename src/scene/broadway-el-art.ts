import {HALF,type Batch} from './geometry.ts'
import {label,plate} from './union-signs.ts'
import {black,green,ivory} from './broadway-el-plan.ts'

// Holup's pair of two-by-four reliefs. Draw each limb in raking light
// with a lip and dark return, then put the expansion joints over it.
export function nature(b:Batch,d:number,x:number,right:boolean,stone:boolean){
  const key=plate(b,'broadway-tree-'+right,824,412,(p,w,h)=>{
    p.fillStyle='#b7b4aa';p.fillRect(0,0,w,h)
    for(let j=0;j<1200;j++){
      p.fillStyle=j%2?'#d5d0c8':'#918e87'
      p.fillRect((j*67)%w,Math.floor(433*Math.sin(j*5.617)**2),1.8,1.4)
    }
    if(right){p.translate(w,0);p.scale(-1,1)}
    p.lineCap='round'
    function limb(x:number,y:number,end:number,up:number,diam:number,n:number){
      const u=x+(end-x)*.54+(n%2?-23:14),v=y+(up-y)*.625
      for(const [dy,shade] of [[5,'#57595a'],[-4,'#f1ebda'],[0,'#a5a59e']] as const){
        p.lineWidth=diam;p.strokeStyle=shade
        p.beginPath();p.moveTo(x,y+dy);p.quadraticCurveTo(u,v+dy,end,up+dy);p.stroke()
      }
      if(n===0)return
      limb(end,up,end+(right?119:153),up-67,diam*.67,n-1)
      limb(u,v,u+52-21*n,v-141,diam*.58,n-1)
    }
    limb(-12,390,203,right?298:233,44,4)
    limb(489,431,657,320,38,3)
    for(let j=0;j<4;j++)for(let i=0;i<2;i++){
      p.strokeStyle='#6c6964';p.lineWidth=4;p.strokeRect(j*206,i*206,205,205)
      p.strokeStyle='#dcd9d1';p.lineWidth=2;p.strokeRect(j*206+3,i*206+3,201,201)
    }
  })
  const c=stone?green:0x67543c
  b.box('column',d,x,1.539,.183,1.145,2.178,c)
  b.box('base',d,x+.119,1.539,.078,1.018,2.046,black)
  b.face(key,d,x+.164,1.539,2.015,1.008,HALF)
  for(const y of [.967,2.102])b.box('column',d,x+.087,y,.179,.058,2.189,c)
}

// Original leaded panels. A passing train on the Broadway Bridge, the
// brick street wall, birds and the sun recur across the separate lights.
function kingsbridge(b:Batch,i:number){
  return plate(b,'broadway-kingsbridge-'+i,1002,356,(p,w,h)=>{
    p.strokeStyle='#242628';p.lineWidth=4
    const poly=(color:string,...xy:number[])=>{
      p.beginPath()
      for(let j=0;j<xy.length;j+=2)p.lineTo(xy[j],xy[j+1])
      p.closePath();p.fillStyle=color;p.fill();p.stroke()
    }
    const ellipse=(x:number,y:number,a:number,c:number,color:string,angle=0)=>{
      p.beginPath();p.ellipse(x,y,a,c,angle,0,2*Math.PI)
      p.fillStyle=color;p.fill();p.stroke()
    }
    const night=i===3,bridge=i%2===1
    const sky=night?['#212d65','#34589d','#5167a7']:['#65c2ce','#3f91bb','#b9d9bf']
    p.fillStyle=sky[1];p.fillRect(0,0,w,h)
    const sun=i<2?166:785
    for(let j=0;j<17;j++){
      const a=j*2*Math.PI/17,r=a+.374
      poly(sky[j%3],sun,97,sun+1050*Math.cos(a),97+1050*Math.sin(a),sun+1050*Math.cos(r),97+1050*Math.sin(r))
    }
    ellipse(sun,97,73,73,night?'#eff2be':'#f4ce35')
    if(night)ellipse(sun-21,71,55,55,sky[0])
    const row=['#e2a553','#e66d39','#c0503c','#d6bc6b','#a6393c']
    for(let j=0;j<11;j++){
      const x=j*98-14,y=bridge?182+22*Math.cos(j*12.1):93+81*Math.sin(i*.727+j*1.03)
      poly(row[(i+j)%5],x,y+10,x+98,y,x+98,h,x,h)
      poly('#ae5542',x-4,y+9,x+101,y-2,x+101,y+11,x-4,y+21)
      for(let a=0;a<3;a++)for(let t=y+32;t<h;t+=48){
        p.fillStyle=(j+a)%2?'#ede39a':'#366788'
        p.fillRect(x+9+a*29,t,16,28);p.strokeRect(x+9+a*29,t,16,28)
      }
    }
    if(bridge){
      poly('#1c7668',0,235,w,220,w,h,0,h)
      for(let j=0;j<=5;j++)ellipse(190*j,354,92,97,'#2a6786')
      poly('#629891',0,222,w,201,w,236,0,258)
      for(let j=0;j<5;j++){
        const x=j*225-45,a=161-5*j
        poly('#e7e3c7',x,a,x+220,a-5,x+220,a+53,x,a+58)
        for(let t=0;t<7;t++){
          p.fillStyle='#41718e';p.fillRect(x+t*29+11,a+10,21,25);p.strokeRect(x+t*29+11,a+10,21,25)
        }
      }
    }else{
      for(let j=0;j<8;j++){
        const u=(j+1)*124-76,v=338-19*Math.cos(j*2.571)
        ellipse(u,v,86,33,j%2?'#609541':'#9ab93e',j%2?-.62:.54)
      }
      const x=i<2?701:252
      poly('#426aa6',x,160,x-129,74,x-63,191,x-176,216,x+11,213,x+81,146)
      ellipse(x+24,156,43,41,'#284f9b')
      poly('#fbca45',x+61,146,x+105,153,x+61,162)
      ellipse(x+46,141,5,5,'#f1ead4')
      poly('#74b3c9',x-17,174,x-159,103,x-78,188)
    }
    for(const j of [0,334,668,1002]){
      p.fillStyle='#223831';p.fillRect(j-9,0,18,h)
    }
  })
}

export const glassBays=(east:boolean)=>east?[-20.68,43.48]:[-36.25,24.23]
export function localGlass(b:Batch,k:number,x:number){
  const name=plate(b,'broadway-231-sign',638,100,(p,w,h)=>{
    p.fillStyle='#101419';p.fillRect(0,0,w,h)
    label(p,'231 Street',w/2,h/2,79,w-69,'#fff','center')
  })
  for(const [j,d] of glassBays(k>0).entries()){
    const image=kingsbridge(b,j+(k>0?2:0))
    b.box('paint',d,x,1.41,.144,2.827,4.33,ivory)
    b.box('column',d,x,1.421,.211,1.584,4.134,green)
    for(const s of [-1,1])b.face(image,d,x+s*.112,1.421,3.961,1.406,s*HALF)
    for(const t of [-2.125,2.125])b.box('column',d+t,x,1.423,.239,2.842,.104,green)
    b.box('base',d,x-k*.081,2.439,.069,.402,2.352,black)
    b.face(name,d,x-k*.121,2.439,2.283,.365,-k*HALF)
  }
}
