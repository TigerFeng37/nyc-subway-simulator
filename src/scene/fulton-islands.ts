import {platformHelpPoint} from './nyc-help-points.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Wall} from './atlas-wall.ts'
import {porcelain} from './bmt-ceramic.ts'
import {blockTile} from './atlas-tiles.ts'
import {litterBin,woodBench} from './nyc-furniture.ts'
import {registerSeats} from './commuter-platform.ts'
import {plate,label} from './union-signs.ts'

export function expressFinish({ctx:{id,b},stop,line,face,bays}:Wall){
  const utica=id==='A48',color=utica?0x8b302d:0x9581a6,border=utica?0x4e201f:0x533b6c
  const t=porcelain(b)
  line(1.993,2.587,border,.018,t)
  line(2.072,2.508,color,.026,t)
  if(!utica)line(.124,.296,border,.021,t)
  const marker=utica?blockTile(b,stop,'UTICA'):plate(b,'pitkin-euclid',681,107,(p,w,h)=>{
    p.fillStyle='#e7ddc5';p.fillRect(0,0,w,h)
    label(p,'EUCLID',w/2,h/2,94,617,'#302736','center')
  })
  bays(4.572,(d,i,free)=>{
    if(free&&(utica||!(i%2)))face(marker,d,1.769,utica?.762:1.229,utica?.1524:.202,.036)
  })
}

export function expressFurniture(ctx:BayContext){
  const {b,deck,f,id,blocks,openings,north}=ctx,x=(deck.left+deck.right)/2
  const u=id==='A48'
  function add(v:number,r:number,kind:string){
    const d=deck.d+v*north
    const pad=r+.336
    if(openings.some(q=>q.l<x+.447&&q.r>x-.447&&d>q.a-pad-2.001&&d<q.z+pad+2.001))return
    if(blocks.some(q=>q.l<x+.447&&q.r>x-.447&&d>q.a-pad&&d<q.z+pad))return
    if(kind==='call')return platformHelpPoint(ctx,d)
    else if(kind==='bin')litterBin(b,d,x,f)
    else{
      woodBench(b,d,x,f,deck.inward)
      registerSeats(b,d,x,deck.inward)
    }
    blocks.push({a:d-r,z:d+r,l:x-.382,r:x+.382})
  }
  if(id==='A57'){
    for(const v of [-60.198,-24.384,61.722])add(v,.211,'call')
    for(const v of [-70.866,-43.434,-17.526,41.91,73.914])add(v,1.28,'seat')
    for(const v of [-52.578,51.054])add(v,.29,'bin')
    return
  }
  for(const v of u?[-62.484,6.858,63.246]:[-51.054,41.91])add(v,.211,'call')
  for(const v of u?[-55.626,-8.382,15.24,41.91,71.628]:[-66.294,15.24,29.718,54.102])add(v,1.28,'seat')
  for(const v of u?[-69.342,48.006]:[-57.912,8.382,62.484])add(v,.29,'bin')
}
