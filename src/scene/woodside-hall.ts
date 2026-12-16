import {HALF,type Batch,random} from './geometry.ts'
import {mapped,type Layout,type Room} from './hub-plan.ts'
import {box,run,corners,skin,blade} from './hub-room.ts'
import {across,girder,spans} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {tubes,column,brace} from './willets-point-steel.ts'
import {wayfinding} from './union-stairs.ts'
import {plate} from './union-signs.ts'
import {pickets} from './verdi-gates.ts'
import {gates} from './willets-point-fares.ts'
import {queensBank,vending} from './queens-fares.ts'
import {green,paint,teal,steel,coal,cream} from './corona-plan.ts'
import {concourse,hall,cross,rail,curb,west,east,north,south,fare,roof} from './woodside-plan.ts'

// A pair of photographic-style porcelain panels by Track 4. Use an
// original drawing of the neighborhood and its railway in a sepia grid.
function murals(b:Batch){
  for(const i of [0,1]){
    const key=plate(b,'woodside-community-'+i,1316,497,(p,w,h)=>{
      const rnd=random(712+i)
      p.fillStyle='#ded1af';p.fillRect(0,0,w,h)
      for(let j=0;j<10;j++){
        const x=j*132,top=rnd()*114+36
        p.fillStyle=['#3b3936','#b6a28a','#86765d','#5d5b50'][Math.floor(rnd()*4)]
        p.fillRect(x,top,128,435)
        for(let k=0;k<21;k++){
          p.fillStyle=rnd()>.5?'#e4d6b4':'#2b2925'
          p.fillRect(x+16+(k%3)*37,top+17+Math.floor(k/3)*44,18,31)
        }
      }
      p.fillStyle='#3f3b36';p.fillRect(0,218,w,55)
      for(let j=0;j<4;j++){
        const x=j*347-36
        p.fillStyle='#d9cfaf';p.fillRect(x,97,334,113)
        for(let k=0;k<11;k++){
          p.fillStyle='#3f3226';p.fillRect(x+7+k*29,117,23,k%5===0?87:49)
        }
        p.fillRect(x+48,252,27,241);p.fillRect(x+95,252,31,241)
        for(let k=0;k<3;k++){
          const m=x+157+k*66
          p.fillStyle=['#413729','#b4a797','#635c52'][k]
          p.beginPath();p.ellipse(m,336,19,24,-.076,0,Math.PI*2);p.fill()
          p.beginPath();p.ellipse(m,451,36,99,.07,0,Math.PI*2);p.fill()
        }
      }
      for(let k=0;k<7300;k++){
        p.fillStyle=rnd()<.5?'#2b27362e':'#fbf6ce26'
        p.fillRect(rnd()*w,rnd()*h,3,3)
      }
      for(let j=1;j<7;j++){p.fillStyle='#272728';p.fillRect(j*w/7,0,3,h)}
    })
    const d=-13.427+i*6.087
    b.box('column',d,north+.166,1.659,.158,2.276,5.953,teal)
    b.face(key,d,north+.254,1.658,5.786,2.173,HALF)
  }
}

// The wrought-iron panels are raised off the steel pickets. Each bay
// moves from branches and fields to a train running on the viaduct.
function grille(b:Batch,d:number,a:number,z:number){
  const total=Math.floor((z-a)/1.951),width=(z-a)/total
  pickets(b,d,a,z,0,roof-.207)
  for(let j=0;j<total;j++){
    const x=a+j*width
    b.box('paint',d,x,1.389,.086,2.758,.184,teal)
    const pos=(s:number,t:number)=>b.coord(d-.088,x+width*s,t)
    const line=(s:number,t:number,u:number,v:number,c=0xc0b8a3,r=.028)=>
      b.rod('steel',pos(s,t),pos(u,v),r,c,.044)
    for(const y of [.438,2.418])line(0,y,1,y,steel,.043)
    if(j%4<2){
      for(const i of [0,1]){
        const p=i*.489+.235
        line(p,.449,p,1.689,0x97774b,.054)
        for(let k=0;k<5;k++){
          const q=.894+k*.219,v=p+(k%2?.208:-.197)
          line(p,q,v,q+.338)
          line(v,q+.338,v-.032,q+.502,0x85b4ab)
          line(v,q+.338,v+.066,q+.448,0x85b4ab)
        }
      }
    }else{
      for(const h of [1.147,1.404,2.008])line(0,h,1,h)
      for(let i=0;i<=5;i++)line(.094+i*.162,1.451,.094+i*.162,1.973)
      line(.147,.476,.147,1.131)
      line(.147,.476,.494,1.131)
      line(.852,.476,.852,1.131)
      line(.852,.476,.52,1.131)
    }
  }
}

function control(state:Layout,b:Batch){
  const {d,x}=fare
  queensBank(state,b,hall,d,x,south,-1,'61 St & LIRR','7',roof,4,'Station Agent',2)
  vending(state,b,hall,-10.913,.026,-1,3)
  const center=10.992,w=3.892
  run(state,b,cross,()=>{
    gates(state,b,cross,x,-center,4,w,1,'All trains','LIRR & 61 St',false,roof)
    for(const [l,r] of [[-east,-center-w/2],[-center+w/2,-d]]){
      state.blocks.push(box(cross,x-.091,x+.09,l,r))
      grille(b,x,l,r)
    }
    for(const u of [1.224,23.427]){
      blade(b,x+1.657,-u,roof,3.152,wayfinding(b,'Manhattan & Flushing','7'),wayfinding(b,'Exit 61 St • LIRR'))
    }
  })
  run(state,b,hall,()=>{
    for(const u of [8.904,32.19]){
      blade(b,u,0,roof,3.039,wayfinding(b,'Flushing–Main St','7'),wayfinding(b,'34 St–Hudson Yards','7'))
    }
    for(const u of [-2.219,22.389]){
      blade(b,u,-11.122,roof,3.897,wayfinding(b,'LIRR Tracks 1, 2 & 3'),
        wayfinding(b,'Exit 61 St & Track 4'))
    }
    murals(b)
  })
}

function exterior(state:Layout,b:Batch){
  // The transfer to the railroad projects north of the subway. Seen
  // from the Manhattan track, this is the outside of the bridge roof.
  run(state,b,hall,()=>{
    const a=west-.122,z=east+.114,r=-9.556,top=roof+.083
    b.sweep(exteriorSkin(b,'roof'),a,z,[[north-.138,top],[r,top+.156]],0x5f6866,3.069)
    for(const x of [north,-9.917]){
      girder(b,a,z,x,top+.165,.194,.326,green)
      b.pipe('steel',a,z,x-.257,top+.243,.098,steel)
    }
    for(const d of [a,z])across(b,d,north,r,top+.162,.245,.317,teal)
    for(let d=a+.633;d<z;d+=3.048){
      b.rod('steel',b.coord(d,north+.073,top+.018),b.coord(d,r,top+.173),.02,0x7c827b,.057)
    }
    for(const d of [-20.018,-7.23,10.13,29.337,39.671]){
      const x=-24.613+(d<6?3.064:0)
      b.box('column',d,x,top+.185,2.063,.298,2.501,teal)
      b.box('steel',d,x,top+.51,1.687,.549,1.972,steel)
      for(const k of [-1,1])for(let j=0;j<6;j++)
        b.box('paint',d,x+k*.859,top+.378+j*.068,.127,.031,1.724,coal)
      b.box('steel',d,x,top+.828,1.939,.169,2.279,0x7c887d)
      b.pipe('steel',d-1.551,d+2.618,x+1.817,top+.313,.092,0x919388)
    }
  })
  run(state,b,rail,()=>{
    for(const x of [-8.028,0,8.028]){
      for(const s of [-1,1])for(const [a,z] of [[-87.5,west],[east,87.5]])
        girder(b,a,z,x+s*.789,-1.952,.313,1.137,teal)
    }
    for(let i=-6;i<=6;i++){
      const d=i*13.716
      if(d>west-4.337&&d<east+6.712)continue
      across(b,d,-9.74,9.74,-2.616,.673,.506,green)
      for(const k of [-1,1]){
        const x=k*7.716
        column(b,d,x,curb.h,-2.849-curb.h,true,.409)
        brace(b,d,x,-2.969,-k*1.227)
        if(i!==-4&&i!==5)continue
        for(const s of [-1,1])b.rod('column',b.coord(d,x,-10.677),b.coord(d+s*6.842,x,-3.083),.104,green,.157)
      }
    }
  })
}

export function stationHouse(state:Layout,b:Batch,holes:Room[],above:Room[]){
  const outline=corners(concourse)
  state.rooms.push(concourse)
  skin(state,b,outline,hall.h,holes,false,.876)
  skin(state,b,outline,hall.h-.316,holes,true,.659)
  skin(state,b,outline,hall.h+roof,above,true,.93)
  for(const q of holes)run(state,b,q.axis,()=>{
    const h=hall.h-q.axis.h-.157
    for(const x of [q.l,q.r])b.box('steel',(q.a+q.z)/2,x,h,.082,.314,q.z-q.a,green)
    for(const d of [q.a,q.z])b.box('column',d,(q.l+q.r)/2,h,q.r-q.l,.314,.076,green)
  })
  run(state,b,hall,()=>{
    const a=west,z=east
    for(const x of [north+.284,-24.042,-19.638,-14.147,-9.755,-6.701,-1.813,1.703,6.591,south-.334])
      girder(b,a,z,x,roof-.152,.287,.275,green)
    for(const x of [-27.462,-21.943,-16.771,-12.316,-6.03,0,6.016,8.791])
      tubes(b,a,z,x,2.789,2.438)
    const openings=above.map(q=>mapped(q.axis,q,hall))
    const y=roof+.021
    spans(a,z,-9.58,south,openings,(u,v,x,w)=>{
      b.sweep('bed',u,v,[[x,y],[w,y]],0x654e3c,1.881)
    })
    const transverse=openings.map(({a,z,l,r})=>({a:l,z:r,l:a,r:z}))
    for(let d=a+.079;d<z;d+=3.048){
      spans(north,south,d-.064,d+.064,transverse,
      (l,r)=>across(b,d,l,r,roof-.077,.134,.102,paint))
    }
    for(const q of openings){
      const {l,r}=q
      for(const x of [l,r]){
        const d=(q.a+q.z)/2
        b.box('column',d,x,roof-.15,.113,.287,q.z-q.a,green)
      }
    }
    for(const d of [-23.318,-6.174,4.572,19.812,34.747,44.173])for(const x of [-27.671,-9.274,8.816]){
      if(d<0&&x>0||d===19.812&&x< -22)continue
      column(b,d,x,0,roof,true,.252)
      state.blocks.push(box(hall,d-.153,d+.153,x-.153,x+.153))
    }
  })
  for(const k of [-1,1])for(const along of [true,false]){
    const a=along?west:north,z=along?east:south
    const x=along?(k>0?south:north):(k>0?-west:-east)
    run(state,b,along?hall:cross,()=>{
      const d=(a+z)/2,count=Math.ceil((z-a)/1.332),width=(z-a)/count
      b.box('column',d,x,-.154,.119,.351,z-a,teal)
      b.box('base',d,x,.539,.179,1.077,z-a,cream)
      b.box('glass',d,x,1.936,.047,1.818,z-a,0x77999e)
      for(let i=0;i<=count;i++)b.box('column',a+i*width,x,1.531,.166,3.062,.083,green)
      for(const h of [.112,.934,1.129,2.382,2.892])b.box('paint',d,x,h,.182,.119,z-a,h<.75?coal:green)
      b.box('paint',d,x,roof-.037,.307,.284,z-a,teal)
    })
  }
  control(state,b)
  exterior(state,b)
}
