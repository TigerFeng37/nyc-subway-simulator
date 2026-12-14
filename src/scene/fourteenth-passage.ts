// Walkable block between Seventh and Sixth Avenues. The wider east
// passage is level. All of the elevation change is in the railed ramp.
import {HALF,random,type Batch} from './geometry.ts'
import {street,type Axis,type Layout,type Line} from './hub-plan.ts'
import {box,run,blade} from './hub-room.ts'
import {lobby} from './paid-halls.ts'
import {incline} from './hub-paid.ts'
import {connector} from './union-gallery-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {plate} from './union-signs.ts'
import {blockTile} from './atlas-tiles.ts'
import {atlasStops} from '../nyc-atlas.ts'

// Original small glass fields in the six locations of the 2024
// installation. Coloured tesserae, porcelain buttons, wings and petals.
export function glassField(b:Batch,i:number){
  return plate(b,'fourteenth-glass-'+i,1088,428,(p,w,h)=>{
    const rng=random(14671+i*503)
    const ink=['#14213c','#173a67','#335882','#2974a7','#3488bd','#62aad6','#9ec7df','#c9dee8']
    const flame=['#732e43','#9f1e30','#c72831','#dc3d2b','#ed6731','#f9973a','#edbf5f','#fce397']
    p.fillStyle='#444555';p.fillRect(0,0,w,h)
    const red=i===3
    const oval=(x:number,y:number,a:number,c:number,r:number)=>((x*Math.cos(r)+y*Math.sin(r))/a)**2+
      ((x*Math.sin(r)-y*Math.cos(r))/c)**2
    for(let y=0;y<h+5;y+=6)for(let x=(y/6)%2*-3;x<w;x+=6){
      const u=x/w,v=y/h
      const dx=x-w*(.31+.336*(i%2)),dy=y-h*(.51+.106*Math.sin(3*i+1))
      const angle=Math.atan2(dy,dx),r=Math.hypot(dx,dy)
      const petal=angle*11+.011*r+i
      const wave=Math.cos(r*.079+Math.sin(angle*5-i)*2)
      const field=red?r>176+Math.cos(petal)*32:
        i%3===0?Math.cos(angle*4-r*.016)>1-r/470&&r<270:Math.abs(v-.5-.298*Math.sin(i+u*7))>.21
      const light=Math.min(7,Math.max(0,Math.floor(3.3+wave+.528*Math.cos(r*.22)+rng()*2.42-1.51*v)))
      let shade=(field===red?ink:flame)[light]
      if(i!==3){
        const xbird=dx*(i%2?1:-1),ybird=dy+38
        if(oval(xbird,ybird,102,44,-.214)<1||
          oval(xbird+24,ybird+69,112,29,.839)<1||
          oval(xbird+111,ybird+146,56,8,.231)<1||
          oval(xbird+126,ybird+124,42,8,-.029)<1||
          oval(xbird-78,ybird+32,36,30,0)<1||
          oval(xbird+105,ybird-32,66,11,-.32)<1)shade=rng()<.22?'#242939':'#10192a'
        if(oval(xbird-89,ybird+39,8,8,0)<1)shade='#eff4e1'
        if(oval(xbird-126,ybird+30,24,5,-.02)<1)shade='#deaa42'
      }
      p.fillStyle=shade
      p.fillRect(x+rng()*.72,y+rng()*.72,5.45,5.45)
      if(rng()>.914){p.fillStyle='#fffbeb57';p.fillRect(x+.69,y,4.872,1.49)}
    }
    for(let j=0;j<70;j++){
      const x=w*rng(),y=h*rng(),size=rng()*7+2
      p.fillStyle=j%3?'#f7f4d8':'#e8bf5a'
      p.beginPath();p.arc(x,y,size,0,Math.PI*2);p.fill()
      p.fillStyle='#54445a'
      for(const k of [-1,1])p.fillRect(x+k*size*.414-1,y-.79,1.93,1.57)
    }
  })
}

export function passage(state:Layout,b:Batch,line:Line,left:number,right:number,h:number,to:number){
  const cross=-2.624,half=3.172,y=2.941
  const a=-241.315,z=-204.628
  const toward=wayfinding(b,'6 Avenue','LFM'),back=wayfinding(b,'7 Avenue','123')
  const routes=[]
  for(const [d,end,v] of [[left,a,h],[z,right,to]]){
    const axis=street(v)
    const q=box(axis,d,end,cross-half,cross+half)
    const signs=[d+5.683,end-5.683]
    if(d===z)signs.push(-159.287,-119.684)
    lobby(state,b,line,q,y,{band:0,open:[{k:-2,d:cross,w:half*2},{k:2,d:cross,w:half*2}],
      lights:[cross-1.196,cross+1.196],breaks:signs})
    run(state,b,axis,()=>{
      for(const v of signs)blade(b,v,cross,y,3.524,toward,back)
      for(const k of [-1,1]){
        const x=cross+k*half
        for(let j=0;j<3;j++)b.pipe('steel',d,end,x-k*(.178+j*.138),y-.132,.039,0xb9b8af)
        for(let p=d+1.77;p<end;p+=3.048){
          b.box('steel',p,x-k*.356,y-.201,.682,.038,.054,0x8f918e)
          b.box('steel',p,x-k*.662,y-.091,.024,.204,.042,0x737774)
        }
        if(d===z){
          for(const p of [-195.714,-123.053]){
            b.box('steel',p,x-k*.039,1.147,.092,2.294,1.394,0x545452)
            b.box('column',p,x-k*.097,1.088,.047,2.176,1.196,0x848582)
            b.box('steel',p+.44,x-k*.158,1.003,.085,.095,.236,0xc4bdb3)
            b.box('paint',p,x-k*.124,1.646,.024,.132,.428,0x313234)
          }
          const u=k<0?-177.216:-134.218
          b.face(glassField(b,k<0?2:3),u,x-k*.023,1.45,5.61,2.208,-k*HALF)
        }
      }
    })
  }
  incline(state,b,line,street(h),a,z,cross,half*2,to,y,true)
  // One shared grade lets a pedestrian walk through the end of the
  // ramp, rather than turning around every time the floor level changes.
  routes.push({axis:street(h),a:left+1.76,z:right-.931,lanes:[-4.431,-3.105,-1.822,-.706],
    grade:(d:number)=>(to-h)*Math.min(1,Math.max(0,(d-a)/(z-a))),spacing:18.954})
  return routes
}

export function newsstand(state:Layout,b:Batch,axis:Axis,y:number){
  const d=60.324
  state.blocks.push(box(axis,d-3.554,d+3.554,-1.655,1.655))
  run(state,b,axis,()=>{
    b.box('column',d,0,1.24,3.235,2.48,6.984,0x222b2f)
    const rng=random(1414)
    const colors=[0x713741,0xdfd3b9,0xccb448,0xc9613c,0x466576,0x2d433c,0xdee2dd]
    const sign=plate(b,'7th-14th-news',1248,140,(p,w,h)=>{
      p.fillStyle='#1a222c';p.fillRect(0,0,w,h)
      p.fillStyle='#f4efe0';p.font='bold 105px Helvetica,Arial,sans-serif'
      p.fillText('NEWS',71,108)
      p.font='61px Helvetica,Arial,sans-serif';p.fillText('Magazines     Snacks     Drinks',395,94)
    })
    for(const k of [-1,1]){
      b.face(sign,d,1.637*k,2.343,6.687,.519,-k*HALF)
      for(const h of [.546,.936,1.31,1.687,2.05]){
        b.box('steel',d,k*1.629,h,.102,.054,6.65,0xaea898)
        if(h>2)continue
        for(let i=-10;i<=10;i++){
          const u=d+i*.294,v=.219+rng()*.094
          b.box('paint',u,1.628*k,h+v*.5,.027,v,.254,colors[Math.floor(colors.length*rng())])
          b.box('paint',u,1.65*k,h+v*.744,.017,.04,.199,0xcdcbbb)
        }
      }
      b.face(glassField(b,k>0?0:1),39.695,k*12.202,1.48,5.324,2.094,-k*HALF)
    }
    for(const [i,name] of ['MEN','WOMEN'].entries()){
      const u=47.771+i*4.698
      b.box('base',u,-12.203,1.075,.078,2.15,1.121,0x444544)
      b.face(blockTile(b,atlasStops['132'],name),u,-12.108,2.285,name.length*.166,.177,HALF)
    }
    for(const u of [24.323,51.374,72.32])blade(b,u,0,y,3.855,
      wayfinding(b,'Exit 14 St • 6 Av','LFM'),connector(b,'to-132'))
  })
}
