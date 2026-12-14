import {RiverFaces,type PlanPoint,flutes,ribbon,office,vents,skeleton} from './east-manhattan-facades.ts'

// Broad stone piers at 55 Water, a small north wing and the raised plaza
// between them. The chiller and penthouse sit above the architectural top.
function waterStreet(e:RiverFaces){
  e.at(-1608,3535.75,2.291)
  const frame=0xd6c7ab
  e.box(-4,12.11,100.07,116.75,0x8e7f69,vents,4,36,3.5,-.5)
  e.box(12.11,64.34,29.54,52.47,frame,flutes,5.64,1,31.48,31.7)
  e.box(12.11,23.41,99.62,51.14,0x444036,ribbon,2.43,2,3.5,-33.44)
  const face=(a:PlanPoint,b:PlanPoint,step:number)=>{
    // One surface for alternating stone piers and deep bronze ribbons.
    const at=(t:number):PlanPoint=>[a[0]+(b[0]-a[0])*t/step,a[1]+(b[1]-a[1])*t/step]
    e.wall(23.41,200.98,at(0),at(.39),frame)
    for(let i=0;i<step;i++){
      e.wall(23.41,200.98,at(i+.39),at(i+.97),0x1e2530,ribbon,3,46)
      e.wall(23.41,200.98,at(i+.97),at(Math.min(step,i+1.39)),frame)
    }
  }
  const loop:PlanPoint[]=[[-46.3,-58.98],[53.27,-58.88],[53.27,-7.8],[-46.05,-8.47]]
  loop.forEach((p,i)=>face(p,loop[(i+1)%4],i%2?9:17))
  e.box(200.98,207.18,99.58,51.22,frame,flutes,5.86,1,3.5,-33.4)
  e.box(207.18,211.2,99.64,51.26,frame,0,1,1,3.5,-33.4)
  e.box(211.2,218.4,29.33,29.06,0x767474,vents,1.82,19,-12.03,-33.1)
  e.box(218.4,222.4,29.11,9.62,0x93908a,vents,2.73,14,-12.03,-33.1)
}

function maidenLane(e:RiverFaces){
  // Heavily chamfered green glass office building at 180 Maiden Lane.
  e.at(-1305,3311.25,.738)
  const base:PlanPoint[]=[[4.82,-28.19],[28.51,-4.89],[28.69,22.85],[21.87,29.76],[-18.57,29.34],
    [-27.61,19.36],[-29.57,-4.05],[-8.22,-26.94]]
  const tower:PlanPoint[]=[[7,-27.02],[27.28,-6.82],[28.68,6.21],[7.23,28.61],[-5.39,29.7],
    [-28.03,9.12],[-29.57,-4.05],[-8.22,-26.94]]
  e.prism(-3,14.12,base,0x203e40,office,1.68,3)
  e.prism(14.12,168.7,tower,0x285051,office,1.68,38)
  e.prism(168.7,183.76,[[12.84,-4.01],[12.85,.88],[-2.63,16.26],[-6.73,16.32],[-16.01,7.2],
    [-15.99,3.17],[-.74,-12.71],[3.78,-12.78]],0x313e43,vents,3.6,36)
  // Seaport Residences. Open slab edges, bare lift core and only a
  // partial curtain wall as photographed during the construction pause.
  e.at(-1248.7,3279.13,-.81)
  e.box(-2,10.57,38.7,15,0x6a6662)
  e.box(10.57,192.67,37.68,14.79,0x8e8a84,skeleton,4.29,54)
  e.box(10.57,198.42,13.74,15.88,0xc1b8a5,0,1,1,1.48,0)
  e.box(10.57,178.96,18.62,15.91,0x355764,office,1.61,50,15.51,0)
  for(let i=0;i<53;i++){
    const y=10.74+i*3.365
    e.box(y,y+.261,2.23,17.56,0xafab9b,0,1,1,24.07,0)
  }
  e.box(192.67,197.56,36.9,14.44,0xaea895,skeleton,4.27,1)
}

export function financialDistrict(e:RiverFaces){
  waterStreet(e);maidenLane(e)
}
