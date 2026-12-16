// The two Jamaica Center fare areas are separate. The passages cross
// behind the end walls, allowing each to reach both sides of Archer.
import type {BayContext} from './nyc-bay.ts'
import {rect} from './atlas-deep-layout.ts'
import {Gallery,overhead} from './archer-gallery.ts'
import {ArcherHall} from './archer-hall.ts'
import {jamaicaArray} from './archer-gates.ts'
import {ArcherExit} from './archer-exits.ts'
import {jamaicaBuses} from './archer-buses.ts'
import {blueLanding} from './archer-blue.ts'

export const terminalHall=4.039
export const terminalWest=3.942

function parsons(hall:ArcherHall){
  const {g,h}=hall
  hall.room(97.85,112.418,-10.338,10.338)
  hall.room(112.418,135.25,-10.338,17.804)
  hall.room(135.25,155.86,-13.834,-1.177)
  const north=hall.room(135.25,155.86,-40.74,-13.834)
  const pavilion=new ArcherExit(hall,north,25*.3048)
  const mid=h+3.81
  const lower=pavilion.flight({foot:-20.24,cross:true,x:149.27,way:-1,width:3.604},h,mid)
  const landing=rect(146.75,151.681,-32.647,lower.finish)
  pavilion.landing(landing,mid)
  pavilion.flight({foot:146.75,x:-30.423,way:-1,width:3.604},mid)
  pavilion.flight({foot:152.422,x:-36.824,way:-1,width:1.698,motor:1,code:'ES439'})
  blueLanding(hall,149.27,-34.132,pavilion.top)
  pavilion.finish('pavilion')

  const south=new ArcherExit(hall,rect(112.418,135.25,0,17.804),26*.3048)
  const land=h+13*.3048
  const first=south.flight({foot:2.4,cross:true,x:128.63,way:1,width:2.362},h,land)
  south.landing(rect(125.879,130.162,first.finish,13.557),land)
  south.flight({foot:125.879,x:11.963,way:-1,width:2.362},land)
  south.flight({foot:132.094,x:15.145,way:-1,width:1.664,motor:1,code:'ES438'})
  south.lift('EL412',120.051,6.443,-1)
  south.finish('terminal')

  // Five vending machines on the public side of the Parsons array.
  hall.vendors(98.337,-5.341,-1,5)
  for(const u of [-4.835,4.835])hall.post(108.972,u)
  g.plane(h,b=>{
    overhead(b,101.792,0,1,'Parsons Blvd & York College','Jamaica Center','EJZ',3.19,4.57,true)
    overhead(b,114.045,-5.347,1,'North side of Archer Av','Subway')
    overhead(b,133.407,-5.209,1,'Parsons Blvd & Archer Av','Subway')
  })
  g.cross(h,127.185,b=>overhead(b,.637,0,1,'Bus terminal','Subway','EJZ',3.19,3.36,true))
  g.cross(h,148.236,b=>overhead(b,-12.16,0,-1,'Parsons Blvd','Subway'))
}

// N607. A narrow passage on the north side leads to the street stair
// across Archer. The long western branch reaches the bus boarding bays.
function oneFiftyThird(hall:ArcherHall){
  const {g,h}=hall
  hall.room(-96.065,-84.76,-17.927,22.452)
  hall.room(-84.76,-50.463,-17.927,-11.134)
  const north=hall.room(-50.463,-31.439,-29.388,-11.134)
  hall.room(-84.76,-64.125,11.075,20.37)
  const bus=hall.room(-64.125,-34.54,11.075,20.37)
  const west=hall.room(-116.223,-96.065,15.766,22.452)
  const rise=18*.3048
  const stairs=new ArcherExit(hall,north,rise)
  stairs.flight({foot:-15.614,cross:true,x:-38.819,way:-1,width:2.309})
  stairs.finish('open')
  const stop=new ArcherExit(hall,bus,rise)
  stop.flight({foot:-57.64,x:14.554,way:1,width:1.652,code:'ES440',motor:1})
  stop.flight({foot:-55.614,x:17.382,way:1,width:2.618})
  stop.finish('terminal')
  const last=new ArcherExit(hall,west,rise)
  last.flight({foot:-99.71,x:19.15,way:-1,width:3.823})
  last.finish('open')
  g.plane(h,b=>{
    overhead(b,-75.162,-14.412,1,'153 St • north side','Subway')
    overhead(b,-77.416,15.641,1,'153 St & Archer Av','Subway')
    overhead(b,-94.891,19.145,-1,'Archer Av • west exit','Subway')
  })
  for(const k of [-1,1])g.cross(h,-90.26,b=>overhead(b,k*9.519,0,k,
    k<0?'153 St • north side':'Bus boarding area','Subway'))
  hall.post(-91.332,-3.336);hall.post(-91.332,3.336)
}

export function centerExits(ctx:BayContext,east:boolean){
  const g=new Gallery(ctx)
  const h=east?terminalHall:terminalWest,edge=east?97.85:-84.76
  const hall=new ArcherHall(g,h)
  hall.portals.push(rect(edge,edge+(east?-2:2),-10.338,10.338))
  g.level(h,[rect(edge-.617,edge+.617,-10.04,10.04)])
  jamaicaArray(hall,east)
  if(east){
    parsons(hall)
    jamaicaBuses(new Gallery(ctx,ctx.station.street))
  }else oneFiftyThird(hall)
  hall.finish(false)
}
