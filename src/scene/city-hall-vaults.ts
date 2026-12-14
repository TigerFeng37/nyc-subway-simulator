import {floor,spring,wall,trackWall} from './city-hall-shapes.ts'
import {hall,type CityHallLoop} from '../nyc-city-hall.ts'
import {PI,type Batch} from './geometry.ts'
import {endWall} from './city-hall-portals.ts'
import {lunette,dado,wallTablet} from './city-hall-walls.ts'
import type {CityHallTiles} from './nyc-terminal-faience.ts'
import {ceilingShapes,mid,span,rise} from './city-hall-ceiling.ts'

const pitch=hall.span/hall.bays

function ribReturns(b:Batch,d:number,t:CityHallTiles,bay:number){
  const point=(s:number,t:number,r:number)=>{
    const a=t*PI
    return b.coord(d+s,mid-(span-r)*Math.cos(a),spring+(rise-r)*Math.sin(a))
  }
  for(const side of [-1,1]){
    const green=hall.glass.includes(side>0?bay:bay-1)
    b.ribbon(t.border,green?0x256749:0xb57547,52,(u,k)=>[point(side*.221,u,.14-k*.98),u*6.11,k*1.4,k?.32:.91])
    b.ribbon(t.border,0x6b3b23,52,(u,k)=>[point(side*.223,u,.157-k*.037),u*6.11,.76+k*.18])
  }
}

export function cityHallVaults(b:Batch,loop:CityHallLoop,tiles:CityHallTiles){
  const {start,finish}=loop,vault=ceilingShapes()
  for(let i=0;i<=hall.bays;i++){
    const a=start+i*pitch
    b.place(vault.rib,tiles.trim,a,0,0,1,1,1)
    ribReturns(b,a,tiles,i)
    if(i===hall.bays)break
    const d=loop.bay(i),light=hall.glass.includes(i)
    b.place(light?vault.glass:vault.tiles,light?tiles.glass:tiles.ordinary,d,0,0,1,1,1)
    if(light){
      b.place(vault.lead,'steel',d,0,0,1,1,1,0x635948)
      b.place(vault.divider,tiles.trim,d,0,0,1,1,1,0xfbe2bb)
    }
    lunette(b,tiles,d,trackWall,-1,light)
    if(i!==hall.stairs)lunette(b,tiles,d,wall,1,light)
    if(light&&i!==hall.stairs)wallTablet(b,tiles,d)
  }
  const landing=loop.bay(hall.stairs)
  dado(b,tiles,start,finish,trackWall,-1)
  dado(b,tiles,start,landing-pitch/2,wall,1)
  dado(b,tiles,landing+pitch/2,finish,wall,1)
  endWall(b,tiles,start,1)
  endWall(b,tiles,finish,-1)
  // The narrow painted edge sits on the coping. Keep the front of the
  // slab behind the paint to avoid shimmer when looking down the curve.
  const {edge}=hall
  b.sweep('cement',start,finish,[[edge+.16,-.408,.34],[edge+.16,.87,.55],[edge+.012,.91,.4],[edge+.012,floor,.73]],
    0x8b7864,2.9,.34)
  const strips=[edge+.092,edge+.34,3.01,4.49,wall-.36,wall],light=[.87,1,1,.86,.63,.31]
  for(let i=0;i+1<strips.length;i++)b.ribbon(tiles.floor,0xf2decb,240,(t,k)=>{
    const d=start+(finish-start)*t,x=strips[i+k]
    const illumination=.71+.29*Math.sin(PI*t*hall.bays)**2
    return [b.coord(d,x,floor),t*hall.bays,(x-edge)/(wall-edge),light[i+k]*illumination]
  })
  for(let j=0;j<2;j++)b.ribbon(tiles.edge,0xffffff,240,(t,k)=>{
    const d=start+(finish-start)*t
    return [b.coord(d,edge+(j?k*.123:0),floor+(j?.004:.004-.103*(1-k))),t*hall.bays,(j+k)/2]
  })
  for(let i=1;i<hall.bays*2;i++){
    const d=start+i*pitch*.5
    for(const x of [2.032,2.185])b.pole('steel',d+.261,x,floor+.005,.021,.009,0x8a7053)
  }
}
