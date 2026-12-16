// IRT-BV lies entirely above the street. The six shop tracks are on
// the north side of the open fan. Each road below starts at a turnout
// on A, B or a preceding road and ends tangent to a straight layup.
import {parkedCar} from './broadway-yard-stock.ts'
import {green,ladder,rotate,stanchion,storeRoad,type Node,type Yard} from './broadway-el-yard-road.ts'
import {shop,shopDoor,shopFront,shopPlate} from './broadway-el-yard-shops.ts'
import {stopBeam} from './nyc-junction.ts'

const fans:[end:number,...Node[]][]=[
  [269.2,[-153.3,-71.4],[-141.1,-76.2],[-133.9,-81.5],[-128.2,-89.5],[-125.2,-98.8],[-125.2,-106]],
  [269.1,[-153.3,-71.4],[-145.9,-76.2],[-138.1,-82.6],[-133.8,-88],[-130.2,-95.4],[-128.8,-102.8],[-128.8,-106]],
  [269.1,[-145.9,-76.2],[-140.7,-81.4],[-136,-88.8],[-133.6,-95.5],[-132.4,-103.8],[-132.4,-106]],
  [269.2,[-163.1,-67.6],[-153.3,-74.8],[-146.4,-80.1],[-141.2,-86.1],[-137.8,-92.3],[-136,-99.8],[-136,-106]],
  [269.2,[-153.3,-74.8],[-145.8,-85.7],[-141.3,-94.6],[-139.5,-105.3],[-139.5,-108]],
  [269.1,[-145.8,-85.7],[-143.8,-93.4],[-143.2,-100],[-143.2,-106]],
  [285,[-173.5,-63.5],[-165.8,-69.3],[-159.8,-76.9],[-155.5,-81.6],[-151.4,-88],[-148.7,-95],[-147.5,-102.1],[-147.5,-107]],
  [283.5,[-159.8,-76.9],[-156.6,-83.5],[-155.1,-89.5],[-152.1,-97.8],[-151,-106.5],[-151,-113]],
  [281.6,[-155.1,-89.5],[-154.9,-100],[-154.9,-104]],
  [279.8,[-171.5,-75.4],[-161.9,-89.1],[-159.4,-96.8],[-158.4,-103.5],[-158.4,-108]],
  [278,[-171.5,-75.4],[-167,-85.4],[-163.2,-97.1],[-162,-106],[-162,-112]],
  [276.3,[-167,-85.4],[-165.6,-102.9],[-165.6,-108]],
  [274.4,[-196.1,-59.1],[-188.4,-64.4],[-181.7,-72.5],[-176.9,-77.9],[-173.2,-84.2],[-170.6,-91],[-169.4,-98.3],[-169.4,-105]],
  [272.6,[-181.7,-72.5],[-178.5,-79.1],[-176.7,-86.2],[-174,-93],[-172.9,-100.1],[-172.9,-105]],
  [270.9,[-176.7,-86.2],[-176.9,-100],[-176.9,-105]],
  [269.1,[-208.1,-54.5],[-200.8,-59.8],[-192.6,-67.6],[-183.7,-80.4],[-181.4,-87.4],[-180.4,-94.6],[-180.4,-102]],
  [267.3,[-192.6,-67.6],[-189.3,-75.4],[-187.7,-82.2],[-185.2,-88.7],[-184,-96.7],[-184,-102]],
  [265.5,[-187.7,-82.2],[-187.4,-96.2],[-187.4,-102]],
  [263.7,[-216.1,-51.3],[-208.6,-57.2],[-203.1,-64.7],[-194.5,-76.2],[-192.2,-82.4],[-191.3,-89],[-191.3,-99]],
  [262.1,[-203.1,-64.7],[-200,-71.8],[-198.6,-78.2],[-194.9,-96.5],[-194.9,-102]],
  [260.2,[-198.6,-78.2],[-198.7,-93],[-198.7,-102]]
]
export function vanCortlandt(yard:Yard){
  const {b,grid}=yard
  ladder(yard,[[-303.8,-14.36],[-213.8,-50.46],[-173.5,-66.66],[-163.1,-70.76],[-153.3,-74.56]],'A')
  ladder(yard,[[-303.8,-19.26],[-235.2,-46.46],[-216.1,-54.46],[-208.1,-57.66],[-196.1,-62.26],
    [-180.6,-69.46],[-175.7,-73.46],[-171.5,-78.56]],'B')
  ladder(yard,[[-235.2,-46.46],[-213.8,-50.46]])
  for(const [, ...line] of fans)ladder(yard,line.map(([v,x])=>[v,x-3.16]))
  b.onRail(grid,()=>{
    for(let v=-301;v< -213;v+=12.6)stanchion(b,v,-16.74-(v+303.8)*.398,5.66,9.78)
  })
  const west=(d:number)=>{
    const f=grid(0,-d)
    return rotate(f,f.dz,-f.dx)
  }
  b.onRail(west,()=>{
    b.grade(()=>-5.631,()=>gaelicPark(yard))
    // The ladder gets progressively wider as successive groups of
    // three peel off. Closely spaced transverse bents carry its deck.
    for(const [a,z,l,r] of [[48,62,-215,-194],[62,74,-209,-162],[74,86,-206,-144],
      [86,100,-202,-131],[100,264,-201,-117],[264,273,-191,-117],[273,282,-176,-145],[282,288,-159,-145]]){
      b.box('column',(a+z)/2,(l+r)/2,-.729,r-l,.672,z-a,0x504a44)
      b.sweep('bed',a,z,[[l,-.365],[r,-.365]],0x867f72,2.32,10)
      b.box('column',(a+z)/2,l,-1.16,.231,1.52,z-a,green)
      b.box('column',(a+z)/2,r,-1.16,.231,1.52,z-a,green)
      const n=Math.ceil((r-l)/11)
      for(let i=0;i<n;i++)stanchion(b,(a+z)/2,l+(i+.5)*(r-l)/n,5.984,(r-l)/n+.18)
    }
    for(let d=105;d<=263;d+=12.2)for(let i=0;i<7;i++)stanchion(b,d,-195+12*i,5.924,12.17)
    for(const [i,[end,...line]] of fans.entries()){
      const [v,x]=line.at(-1)!,a=3.16-x,z=3.16+end
      storeRoad(b,(a+z)/2,v,z-a,true)
      if(i<6)continue
      stopBeam(b,z,1,v)
      if([6,8,11,14,16,17,20].includes(i)){
        const pitch=b.course.line.train.length
        for(let j=0;j<(i===11||i===20?5:10);j++)parkedCar(b,z-2.87-(j+.5)*pitch,v)
      }
    }
    shop(b,114.6,274.4,-145.35,-117.4,12.62,false)
    shopFront(b,114.6,-145.35,-117.4,12.62)
    for(let i=0;i<6;i++)shopDoor(b,114.4,(fans[i].at(-1) as Node)[0],i+1,i===1||i===4)
    b.face(shopPlate(b,'240 STREET SHOP'),114.465,-131.617,8.47,14.66,1.797,0)
    for(const [d,v] of [[101,-177],[112,-146],[107,-191],[167,-200],[224,-146]]){
      b.pole('column',d,v,4.34,.103,9.34,0x535949)
      b.box('column',d,v,8.994,1.997,.127,.137,0x686659)
      for(const k of [-1,1])b.box('paint',d,v+k*.81,8.782,.427,.336,.643,0xc2c1aa)
    }
  })
}

// Gaelic Park's long touchline is parallel with yard road 21. Seen
// across the two leads when approaching the terminal from W 238 St.
function gaelicPark({b}:Yard){
  b.box('base',163.5,-247,-1.27,84,2.523,147,0x507944)
  for(let i=0;i<14;i++)
    b.box('base',98.8+i*9.95,-247,0,79.3,.029,9.957,i%2?0x477341:0x4b7948)
  const line=(d:number,x:number,w:number,len:number,c=0xe1e4d3)=>b.box('paint',d,x,.028,w,.027,len,c)
  const white=0xe1e4d3,yellow=0xe0be53
  line(163.5,-247,74,.162)
  for(const sign of [-1,1]){
    line(163.5,-247+sign*37,.149,138)
    line(163.5,-247+sign*33.8,.122,106,yellow)
    const end=163.5+sign*69,goal=163.5+sign*53
    for(const delta of [0,13,20,45])line(end-sign*delta,-247,74,.137)
    line(goal,-247,67.6,.153,yellow)
    line(goal-sign*16.41,-247,40.32,.136,yellow)
    line(end-sign*4.524,-247,14.2,.129,white)
    for(const k of [-1,1]){
      line(goal-sign*8.214,-247+k*20.16,.137,16.405,yellow)
      line(end-sign*2.26,-247+k*7.1,.156,4.526)
      b.pole('paint',end,-247+k*3.24,5.2,.086,10.43,white)
    }
    b.box('paint',end,-247,2.46,6.647,.154,.153,white)
  }
  for(let i=0;i<14;i++)
    b.box('steel',146.5,-291-i*.684,.167+i*.319,.808,.352,89,i%3===2?0x4b6b61:0x999991)
  for(const x of [-203.4,-290.68])for(const d of [99,163.5,227]){
    b.pole('column',d,x,10.4,.139,20.813,0x61615c)
    b.box('column',d,x,20.386,.287,1.519,4.757,0x545852)
    for(let j=-2;j<=2;j++)for(const h of [20,20.768])
      b.box('paint',d+j*.89,x+(x<-250?.321:-.321),h,.53,.678,.758,0xc7c5b2)
  }
  b.box('column',236,-236.3,5.608,11.28,4.952,.483,0x215d4d)
  for(const k of [-1,1]){
    b.pole('column',236,-236.3+k*3,1.831,.248,3.71,0x66645a)
    b.box('rubber',235.72,-236.3+k*2.673,4.998,3.27,1.927,.231,0x1e2422)
  }
  b.face(shopPlate(b,'GAELIC PARK'),235.7,-236.3,7.139,9.51,1.456,0)
}
