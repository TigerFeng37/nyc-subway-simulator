// The pale concrete walkway, feeder rail and little solar panel at the
// Carroll Street end of the Culver Viaduct. Generate them on the same
// smoothed frames as the trackwork, including on a reverse trip.
import * as T from 'three'
import {random,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {interval} from './tunnels.ts'

// Sloped back of the small controller box under the panel.
const shoulder=new T.BoxGeometry()
const pos=shoulder.getAttribute('position')
for(let i=0;i<pos.count;i++)if(pos.getY(i)>0)pos.setY(i,pos.getZ(i))
shoulder.computeVertexNormals()
function equipmentPlate(b:Batch,sloped:boolean){
  const key=sloped?'Culver • 603':'Culver • B1-712'
  if(!b.kit.has(key)){
    const map=canvasMap(256,148,(g,w,h)=>{
      const randomSpot=random(603)
      g.fillStyle=sloped?'#e1c7a2':'#23211f';g.fillRect(0,0,w,h)
      g.strokeStyle=sloped?'#f6e2d1':'#11110f';g.lineWidth=7;g.strokeRect(3,3,w-6,h-6)
      g.fillStyle=sloped?'#57483e':'#f8f2e8'
      g.textAlign='center'
      g.font='bold 48px Arial'
      if(sloped){
        g.font='bold 27px Arial';g.fillText('CAUTION',128,42)
        g.font='bold 95px Arial';g.fillText('603',128,129)
      }else{
        g.fillText('B1-712',128,59)
        g.fillText('PK JB',128,118)
      }
      for(let j=0;j<440;j++){
        g.fillStyle=j%2?'#5c4d3873':'#a2978026'
        g.fillRect(w*randomSpot(),h*randomSpot(),1+randomSpot()*4,1+randomSpot()*1.5)
      }
      for(const x of [12,244])for(const y of [14,134]){
        g.fillStyle='#4f493c';g.fillRect(x-4,y-4,8,8)
        g.fillStyle='#cec3af';g.fillRect(x-2,y-3,4,5)
      }
    })
    b.kit.set(key,new T.MeshStandardMaterial({map:b.kit.keep(map),roughness:.63,metalness:.15}))
  }
  b.ownSign(key)
  return key
}

export function culverWalk(b:Batch,a:number,z:number,station:number,rails:(d:number)=>number[]){
  const {dir}=b.course,start=station-dir*108.33,end=station-dir*322
  const lo=Math.max(a,Math.min(start,end)),hi=Math.min(z,Math.max(start,end))
  if(hi-lo<.01||rails((lo+hi)*.5).length!==4)return
  const curb=0xcabb9c,stain=0x776451,bracket=0x8c8377,cover=0xd3d2c5
  for(const [i,j] of [[0,1],[1,2],[2,3]]){
    const centre=(d:number)=>{
      const track=rails(d)
      return (track[i]+track[j])*.5
    }
    // The inter-track gap is 810 mm. The walk, sole plates, posts and
    // equipment cabinets stay inside a central 566 mm envelope.
    const top=i===1?.233:.096
    b.sweep('cement',lo,hi,[[-.265,-.38,.3],[-.27,top-.075,.76],[-.25,top],[.25,top],
        [.27,top-.075,.73],[.265,-.38,.3]],curb,1.86,.98,centre)
    for(const side of [-1,1]){
      b.sweep('cement',lo,hi,[[side*.262,top-.092],[side*.274,top-.033]],stain,1,.96,centre)
    }
    interval(lo,hi,3.05,d=>{
      b.box('base',d,centre(d),top+.004,.487,.01,.016,stain)
    })
    if(i!==1)continue
    const first=station-dir*124.38,last=station-dir*276.78
    const u=Math.max(lo,Math.min(first,last)),v=Math.min(hi,Math.max(first,last))
    if(v-u<.01)continue
    b.sweep('column',u,v,[[-.084,2.162],[-.084,2.334],[.084,2.334],[.084,2.162],[-.084,2.162]],
      cover,1.81,1,centre)
    b.sweep('steel',u,v,[[-.09,2.16],[.091,2.16]],bracket,1.6,1,centre)
    for(let j=0;j<=40;j++){
      const d=first-dir*j*3.81
      if(d<lo||d>=hi)continue
      const x=centre(d)
      b.box('column',d,x,1.21,.083,1.952,.079,cover)
      b.box('steel',d,x,top+.043,.257,.086,.277,bracket)
      for(const side of [-1,1]){
        b.rod('steel',b.coord(d+side*.109,x,top+.075),b.coord(d,x,top+.298),.021,bracket)
        b.box('steel',d+side*.112,x+side*.093,top+.096,.032,.031,.031,bracket)
      }
      b.box('base',d,x,2.154,.149,.05,.142,bracket)
      if(j%4===0)b.box('paint',d,x,1.16,.116,.276,.118,0x334b6f)
    }
  }
  const lateral=(d:number)=>{
    const track=rails(d)
    return dir===1?(track[0]+track[1])/2:(track[2]+track[3])/2
  }
  const pos=(u:number)=>station-dir*u
  const panel=pos(117.25)
  if(panel>=lo&&panel<hi){
    const x=lateral(panel),h=1.797,batter=dir*.256
    b.pole('steel',panel,x,.652,.045,1.284,bracket)
    b.box('column',panel,x,h,.566,1.234,.089,0xd4cfc1,0,batter)
    const face=(dx:number,dv:number,w:number,hgt:number,offset:number,color:number)=>{
      const depth=Math.cos(batter)*offset+Math.sin(batter)*dv
      const y=h+Math.cos(batter)*dv-Math.sin(batter)*offset
      b.box('paint',panel-depth,x+dx,y,w,hgt,.014,color,0,batter)
    }
    face(0,0,.509,1.187,-.054*dir,0x091225)
    for(let j=-5;j<6;j++)face(0,j*.1,.51,.0028,-.067*dir,0x505766)
    for(let j=-2;j<3;j++)face(j*.102,0,.0021,1.188,-.067*dir,0x797d86)
    for(const side of [-1,1]){
      face(side*.266,0,.023,1.228,-.067*dir,0xd4d2c2)
      b.box('steel',panel+side*.093,x,.138,.133,.078,.135,bracket)
      b.rod('rubber',b.coord(panel,x+side*.044,1.26),b.coord(panel+side*.071,x+side*.05,.126),.008,0x282622)
    }
  }
  // The middle of the curve is too tight for these cabinets once the
  // coach ends swing out. Keep the full tops on the straighter approach.
  for(const [n,height] of [[114.717,.627],[121.07,.434],[131.42,.59],[142.84,.614]]){
    const d=pos(n)
    if(d<lo||d>=hi)continue
    const x=lateral(d)
    const sloped=n===121.07,plate=n===114.717||sloped
    const color=sloped?0xd6c3a7:n===114.717?0x7e6f60:0xaba392
    const base=sloped?.24:.68,top=base+height
    const yaw=dir===1?Math.PI:0
    const front=d+dir*.276
    b.box('grime',d,x,.116,.519,.067,.599,0x534f46)
    b.box('column',d,x,(base+.107)*.5,.262,base-.105,.242,0x867f72)
    b.box('rubber',d,x,base+.004,.50,.044,.521,0x413b30)
    b.box('column',d,x,base+height/2,.513,height,.526,color)
    b.box('base',front,x,base+height*.5,.482,height-.043,.024,color)
    for(const side of [-1,1]){
      b.box('steel',front+dir*.018,x-dir*.231,base+height*(.51+side*.29),.026,.081,.029,bracket)
      b.box('column',d,x+side*.13,top,.093,.071,.506,color)
    }
    b.box('steel',d,x,top,.56,.063,.589,0x998e7a,0,dir*.113)
    if(sloped){
      b.place(shoulder,'base',d,x,top+.135,.371,.287,.502,color,dir===1?0:Math.PI)
      b.box('column',d,x,top+.134,.398,.061,.604,color,0,-dir*.52)
      b.face(equipmentPlate(b,true),d+dir*.032,x,top+.155,.334,.201,yaw,0xffffff,.52-Math.PI*.5)
    }else{
      b.box('steel',front+dir*.027,x+dir*.122,base+.38*height,.154,.037,.043,0x463a2e)
      b.box('steel',front+dir*.031,x+dir*.16,base+.313*height,.043,.098,.04,0x6d634f)
      if(plate)b.face(equipmentPlate(b,false),front+dir*.018,x+dir*.021,base+height*.709,.346,.183,yaw)
      else for(let j=0;j<5;j++)b.box('base',front+dir*.016,x,base+height-.103-j*.031,.24,.014,.026,0x5f594e)
    }
    for(const side of [-1,1]){
      const p=b.coord(d+dir*.335,x+side*.145,base-.014),q=b.coord(d+dir*.435,x+side*.153,.153)
      b.rod('rubber',b.coord(d,x+side*.102,base+.053),p,.015,0x302f2b)
      b.rod('rubber',p,q,.015,0x2c2b2a)
      b.rod('rubber',q,b.coord(d+dir*.824,x+side*.116,.085),.015,0x2c2b2a)
      b.box('steel',d+dir*.714,x+side*.124,.113,.076,.039,.032,0x958978)
    }
  }
}
