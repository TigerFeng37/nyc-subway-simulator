import {avenue,type Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {random,type Batch} from './geometry.ts'
import {tree} from './streetscape.ts'
import {slab} from './willets-point-steel.ts'
import {green,steel,type Plan,white} from './corona-plan.ts'

// A short, walkable section of Corona Plaza, between Roosevelt Avenue
// and the market row. Keep the aisle between the two entrances clear.
function bed(b:Batch,d:number,x:number,seed:number){
  b.box('base',d,x,.289,1.657,.58,5.324,0xc6bdad)
  b.box('paint',d,x,.604,1.427,.05,5.109,0x705544)
  for(let k=-1;k<=1;k++)b.box('paint',d+k*1.427,x,.293,1.669,.582,.019,0x645648)
  const r=random(seed)
  const center=b.coord(d,x,.576)
  if(b.kit.has('cityTree'))tree(b,center.x,center.y,center.z,6.833+r(),r,true,4.742)
  for(let i=0;i<76;i++){
    const p=d+4.961*(r()-.5),u=x+1.298*(r()-.5)
    const h=.674+.236*r()
    b.pole('paint',p,u,(h+.581)/2,.033,h-.581,0x476338)
    for(let k=0;k<3;k++){
      const a=r()*6.28
      b.rod('paint',b.coord(p,u,h-.063),b.coord(p+.17*Math.cos(a),u+.17*Math.sin(a),h+.078),
        .043,k%2?0x758234:0x3b793e,.079)
    }
    if(i%2)b.pole('paint',p,u,h+.063,.052,.064,i%3?0xb03242:0xdf9933)
  }
}

function stall(b:Batch,d:number,x:number,index:number){
  const fabric=index%2?0x127663:0x285739
  for(const k of [-1,1]){
    for(const s of [-1,1]){
      b.pole('steel',d+k*1.415,x+s*1.415,1.203,.024,2.401,steel)
      b.rod('steel',b.coord(d+k*1.415,x+s*1.415,2.364),b.coord(d,x,3.174),.026,steel)
    }
    const side=1.531*k
    b.box('paint',d+side,x,2.307,3.11,.251,.048,white)
    b.box('paint',d,x+side,2.307,.051,.251,3.11,white)
    b.box('paint',d+side*.955,x+.47,1.257,1.916,1.852,.052,fabric)
    const top=(v:number)=>3.177-v*.763
    b.ribbon('paint',white,1,(t,i)=>[b.coord(d+side*t,x+(2*i-1)*1.547*t,top(t)),t,i])
    b.ribbon('paint',white,1,(t,i)=>[b.coord(d+(2*i-1)*1.547*t,x+side*t,top(t)),t,i])
  }
  b.box('paint',d,x+1.418,1.32,.049,1.799,2.853,fabric)
  b.box('paint',d,x-.72,.469,.871,.906,2.697,fabric)
  b.box('steel',d,x-.72,.932,.942,.081,2.756,steel)
  for(let k=-1;k<=1;k++){
    const t=d+k*.839
    b.box('paint',t,x-.74,1.057,.64,.198,.756,0xa97440)
    const color=[0xe9b53f,0xa62d2d,0x72a539][(index+k+1)%3]
    for(let i=0;i<15;i++)b.pole('paint',t+(i%5-2)*.139,x-.74+.146*(Math.floor(i/5)-1),
      1.17+(i%2)*.041,.066,.123,color)
  }
}

export function plaza(state:Layout,b:Batch,site:Plan){
  const q=avenue(site.street)
  const face=site.outer+2.682
  // Stop short of the top of the public landing and both long flights.
  state.rooms.push(box(q,3.34,47.1,face,24.972),box(q,3.34,8.273,10.941,face+1.132),
    box(q,31.544,47.1,10.941,face+1.132))
  run(state,b,q,()=>{
    slab(b,3.17,47.225,10.681,25.096,-.015,.374,0xb2aca1)
    for(let j=0;j<24;j++)b.box('paint',3.71+j*1.877,17.883,-.018,14.375,.008,.024,0x756f63)
    for(let j=0;j<7;j++)b.box('paint',25.244,12.232+j*1.87,-.018,.024,.008,43.923,0x877f70)
    for(const d of [11.91,22.869,37.328]){
      const x=15.621
      bed(b,d,x,Math.floor(d*471))
      state.blocks.push(box(q,d-2.674,d+2.674,x-.844,x+.844))
    }
    for(let i=0;i<5;i++){
      const d=10.651+i*6.928,x=22.236
      stall(b,d,x,i)
      state.blocks.push(box(q,d-1.562,d+1.562,x-1.534,x+1.527))
    }
    for(const d of [4.223,46.303])for(let i=0;i<6;i++){
      const x=14.341+1.855*i
      state.blocks.push(box(q,d-.082,d+.082,x-.085,x+.085))
      b.pole('column',d,x,.441,.089,.879,green)
      b.pole('steel',d,x,.164,.161,.325,steel)
    }
  })
}
