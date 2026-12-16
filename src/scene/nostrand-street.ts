import {HALF,PI,random,type Batch} from './geometry.ts'
import type {Axis,Layout} from './hub-plan.ts'
import {block,box,corners,run,skin} from './hub-room.ts'
import {streetStair} from './eastern-street.ts'
import {tree} from './streetscape.ts'
import {treePit} from './understory.ts'
import {streetLight,fireHydrant} from './street-fixtures.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {parkedCar} from './parked-car.ts'
import {label,plate} from './union-signs.ts'
import {drawBullet} from '../nyc-brand.ts'
import {ceiling,flatbush,nostrand,bergenDoors,presidentDoors} from './nostrand-plan.ts'

function railPlate(b:Batch,president:boolean,east:boolean){
  const id=president?'president':east?'bergen-east':'bergen-west'
  return plate(b,'nostrand-stair-'+id,900,393,(p,w,h)=>{
    p.fillStyle='#111516';p.fillRect(0,0,w,h)
    p.fillStyle='#fffffe';p.fillRect(0,27,w,5)
    label(p,president?'President St Station':'Bergen St Station',23,101,91,w-48)
    const subtitle=president?'Medgar Evers College':east?'Manhattan & The Bronx':'Flatbush Av & New Lots Av'
    label(p,subtitle,23,194,73,w-48)
    drawBullet(p,'2',89,309,66)
    drawBullet(p,president?'5':'3',231,309,66)
  })
}

function road(state:Layout,b:Batch,axis:Axis,a:number,z:number,w:number,president:boolean){
  const mid=(a+z)/2
  const at=president?22.46:-7.71,slope=president?-.031:-.815
  const crossing=president?4.273:2.909
  b.box('base',mid,0,.008,2*w,.016,z-a,0x605f5b)
  for(const k of [-1,1]){
    const edge=k*w
    const ref=at+slope*edge
    for(const [lo,hi] of [[a,ref-crossing],[ref+crossing,z]]){
      b.box('cement',(lo+hi)/2,edge,.053,.198,.103,hi-lo,0xb7b4a8)
      b.box('paint',(lo+hi)/2,edge-k*2.283,.023,.113,.014,hi-lo,0xeeeccd)
    }
    const last=president?31:40
    // Follow the non-orthogonal curb through the Flatbush junction.
    const street=(x:number)=>at+slope*x
    b.ribbon('base',0x635f59,1,(t,i)=>{
      const x=edge+k*(last-w)*(k>0?t:1-t)
      return [b.coord(street(x)+(i?crossing:-crossing),x,.017),t*12,i*3]
    })
    for(const s of [-1,1]){
      const u=street(edge)+s*crossing,v=street(k*last)+s*crossing
      b.rod('cement',b.coord(u,edge,.049),b.coord(v,k*last,.049),.081,0xc1bdb1,.115)
    }
    for(let j=0;j<7;j++){
      const d=ref-crossing+.39+(2*crossing-.78)*j/6
      b.box('paint',d+slope*k*1.258,edge+k*1.258,.033,2.134,.014,.42,0xe6e1d3)
    }
    const lamps=president?[15.71,35.024,52.111]:[-44.193,-27.431,-8.717,9.202,29.566]
    for(const d of lamps){
      if(Math.abs(d-ref)<crossing+2.7)continue
      const x=edge+k*.83
      streetLight(b,d,x,0,k,8.192)
      block(state,box(axis,d-.18,d+.18,x-.18,x+.18))
    }
    for(const t of [-1,1]){
      const d=ref+t*(crossing+3.397),x=edge+k*.837
      fireHydrant(b,d,x,0,k)
      block(state,box(axis,d-.236,d+.236,x-.236,x+.236))
    }
    const colors=[0x44434b,0x918f86,0x62504b,0x285061,0x8f999d,0x81211c]
    if(b.kit.has('cityTree'))for(let i=0,d=a+4.681+k*.74;d<z-2.417;i++,d+=6.672){
      if(Math.abs(d-ref)<crossing+7.419||i%4===1)continue
      parkedCar(b,d,edge-k*1.178,.039,b.frame(d).yaw+(president||k>0?0:PI),colors[i%6],i%3===1,.297)
    }
    if(!president){
      b.box('base',mid,k*1.771,.021,3.353,.009,z-a,0xaf5447)
      b.box('paint',mid,k*3.468,.027,.139,.01,z-a,0xf8f7e8)
      b.box('paint',mid,k*.099,.029,.093,.013,z-a,0xf7c233)
      for(let d=a+6.714;d<z-4.75;d+=8.04)b.box('paint',d,k*6.859,.022,.152,.012,3.046,0xeae8d9)
      const stop=k>0?-31.764:16.147,x=4.489*k
      b.box('cement',stop,x,.119,1.741,.199,23.67,0xb4afa3)
      b.box('paint',stop,x-.759*k,.229,.157,.025,23.66,0xf3c233)
      for(let i=-5;i<=5;i++){
        const d=stop+i*2.292
        b.pole('steel',d,x+.695*k,.719,.053,1.041,0x64757c)
      }
      b.pipe('steel',stop-11.46,stop+11.46,x+.695*k,1.211,.046,0x68767d)
    }
    for(const d of [a+3.625,z-4.531]){
      b.box('base',d,edge-k*.441,.033,.432,.021,1.058,0x2f302b)
      for(let j=0;j<9;j++)b.box('steel',d-.46+j*.114,edge-k*.441,.049,.406,.023,.046,0x7b7974)
    }
  }
  for(const k of [-1,1]){
    const d=at+k*4.857
    for(let x=-w+.484;x<w-.149;x+=.974)
      b.box('paint',d+x*slope,x,.041,.549,.014,2.924,0xf2f0de)
    const sign=plate(b,'nostrand-corner-'+president,776,112,(p,w,h)=>{
      p.fillStyle='#1d5840';p.fillRect(0,0,w,h)
      label(p,president?'President St':'Bergen St',w/2,h/2,83,w-53,'#fff','center')
    })
    const x=k*(w+1.073),corner=d+slope*x
    b.pole('column',corner,x,1.819,.045,3.638,0x676862)
    b.box('column',corner,x,3.409,.091,.312,1.997,0x225345)
    for(const s of [-1,1])b.face(sign,corner,x+s*.051,3.409,1.951,.273,s*HALF)
    b.box('column',corner,x,2.567,.348,.499,.455,0x3b413b)
    b.box('paint',corner,x,2.567,.379,.462,.426,0xe0a131)
    block(state,box(axis,corner-.159,corner+.159,x-.159,x+.159))
  }
}

export function front(b:Batch,d:number,x:number,k:number,i:number,president:boolean,side:number){
  const rng=random(48717+i),h=3+Math.floor(rng()*2),w=6.291
  const stone=0xb9a88f,ink=0x333836,brick=[0x824c3c,0x9f6345,0x95604a,0xa57a5e][i%4]
  const top=3.46+3.089*h
  b.box('cement',d,x+k*3.88,top/2,7.76,top,w,brick)
  const skin=exteriorSkin(b,'brick'),u=x-k*.018
  b.sweep(skin,d-w/2,d+w/2,[[u,3.41],[u,top]],brick,1.2192)
  if(side){
    const edge=d+side*(w/2+.021),wall=x+k*3.88
    b.ribbon(skin,brick,1,(t,j)=>[b.coord(edge,x+k*7.76*t,j*top),j*top/1.2192,t*7.76/1.2192])
    for(let level=0;level<h;level++)for(const t of [-1,0,1]){
      const v=wall+2.19*t,y=5.032+level*3.089
      b.box('column',edge+side*.082,v,y,1.135,1.915,.168,ink)
      b.box('glass',edge+side*.183,v,y,.984,1.741,.064,0x537181)
      b.box('column',edge+side*.221,v,y,.997,.079,.069,ink)
      b.box('cement',edge+side*.127,v,y-.973,1.34,.107,.363,stone)
      b.box('cement',edge+side*.096,v,y+1.005,1.306,.149,.266,stone)
    }
    for(const y of [3.43,top-.38,top])b.box('cement',edge+side*.128,wall,y,7.76,.268,.37,stone)
    b.box('column',edge+side*.069,wall,1.45,5.9,2.521,.178,ink)
    for(let j=-2;j<=2;j++)b.box('glass',edge+side*.176,wall+j*1.113,1.574,1.049,1.966,.072,0x697a78)
  }
  for(const y of [3.43,top-.38,top])b.box('cement',d,x-k*.128,y,.37,.268,w,stone)
  for(let j=0;j<h;j++)for(const s of [-1,0,1]){
    const u=d+s*1.758,y=j*3.089+5.032
    b.box('column',u,x-k*.05,y,.136,1.893,1.062,ink)
    b.box('glass',u,x-k*.136,y,.036,1.761,.934,j%2?0x57656e:0x2c454e)
    b.box('column',u,x-k*.168,y+.036,.063,.091,.987,ink)
    b.box('cement',u,x-k*.14,y-.976,.31,.128,1.22,stone)
    b.box('cement',u,x-k*.11,y+.989,.264,.154,1.275,stone)
  }
  b.box('column',d,x-k*.108,1.317,.244,2.626,w-.36,ink)
  for(let j=-2;j<=2;j++)b.box('glass',d+j*1.122,x-k*.236,1.46,.074,1.982,1.046,0x648485)
  const door=d+k*1.122
  b.box('glass',door,x-k*.258,1.093,.078,2.186,.986,0x385762)
  b.box('steel',door,x-k*.309,1.064,.043,.075,.958,0x928e7f)
  b.box('steel',door,x-k*.307,.191,.047,.355,.965,0x605c56)
  b.box('chrome',door-.391,x-k*.337,1.163,.035,.478,.034,0xc2bfb2)
  b.box('column',d,x-k*.284,2.214,.166,.076,5.869,ink)
  b.box('light',d,x-k*.389,2.49,.218,.059,4.993,0xf8e7ba)
  const titles=['LAUNDRY','COFFEE','MARKET','DELI','PHARMACY','CLEANERS','BAKERY','GROCERY','PIZZA']
  const title=!president&&side===-1&&k>0?'BERGEN BAGELS':titles[(i+(k<0?3:0))%titles.length]
  const tone=[0x402a29,0x215244,0x333e57,0x8a3225][i%4]
  const key=plate(b,'nostrand-shop-'+title,875,118,(p,w,h)=>{
    p.fillStyle='#'+tone.toString(16);p.fillRect(0,0,w,h)
    label(p,title,w/2,h/2,85,w-62,'#f9ede0','center')
  })
  b.box('column',d,x-k*.317,2.878,.664,.691,w-.092,tone)
  b.face(key,d,x-k*.654,2.878,4.629,.623,-k*HALF)
}

function frontage(state:Layout,b:Batch,axis:Axis,president:boolean,a:number,z:number,w:number){
  road(state,b,axis,a,z,w,president)
  for(const k of [-1,1]){
    const line=k*(president?21.403:k>0?23.87:35.21)
    const x=k*(w+2.067),at=president?22.46:-7.71-.815*line
    for(let i=0,d=a+2.25;d<z;d+=6.291,i++){
      if(Math.abs(d-at)<7.799)continue
      front(b,d,line,k,i,president,Math.abs(d-at)<14.09?Math.sign(at-d):0)
    }
    for(const d of president?[13.12,42.41,51.16]:[-41.55,-15.478,23.14,31.279]){
      const pos=b.coord(d,x,0),seed=Math.round(d*1241)
      if(b.kit.has('cityTree'))tree(b,pos.x,pos.y,pos.z,11.472,random(seed),true)
      b.box('base',d,x,.019,1.648,.036,2.142,0x746855)
      treePit(b,d,x,seed)
      b.face('shadow',d,x,.042,4.982,5.613,0,0xcccccc,-HALF)
      block(state,box(axis,d-.631,d+.631,x-.541,x+.541))
    }
    state.rooms.push(box(axis,a+1.962,z-1.947,k*(w+.459),line-k*.961))
    block(state,box(axis,a,z,line,line-k*.741))
  }
}

export function localStreet(state:Layout,b:Batch){
  const president=state.main.id==='241',axis=president?nostrand:flatbush
  const doors=president?presidentDoors:bergenDoors
  const y=president?ceiling:state.main.ctx[0].y-state.main.ctx[0].f
  const cuts=doors.map(({axis:base,stair})=>streetStair(state,b,stair,base,{...base,h:axis.h},y,
    railPlate(b,president,stair.x>0),president?'25':'23',true))
  const a=president?7:-49,z=president?58:36,w=president?9.63:12.57
  const r=president?30:40
  skin(state,b,corners(box(axis,a,z,-r,r)),axis.h,cuts,false,1.386)
  run(state,b,axis,()=>frontage(state,b,axis,president,a,z,w))
}
