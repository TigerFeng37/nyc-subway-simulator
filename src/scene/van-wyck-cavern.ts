// The roof changes section just beyond the north end of the hung
// balcony. Over the Manhattan track the former window bays are closed.
import {type Batch,HALF,PI} from './geometry.ts'
import {drawBullet} from '../nyc-brand.ts'
import {archerMaterial} from './archer-materials.ts'
import type {Gallery} from './archer-gallery.ts'
import {plate,label,exitBoard} from './union-signs.ts'
import {registerSeats} from './commuter-platform.ts'
import {helpPoint,litterBin,woodBench} from './nyc-furniture.ts'
import {rect} from './atlas-deep-layout.ts'

export const galleryStart=8.862,galleryEnd=93.5,balconyEdge=-2.012,mezz=3.9624
export const outsideWall=7.457
// The balcony pulls in towards the Jamaica track between the broad
// stair landings, exposing the upper wall to a rider on the island.
export const balcony=[
  [galleryStart,18.91,1.817],[18.91,35.689,balconyEdge],[35.689,55.943,1.817],
  [55.943,69.68,balconyEdge],[69.68,76.568,1.817],[76.568,galleryEnd,balconyEdge]
]
const pitch=3.048,roof=7.1524,web=0x37353a,ink=0x1c1b1b
const sides=[-1,1],a=-galleryEnd,z=galleryEnd
const strip=0xfff7e9
const brick=(b:Batch)=>archerMaterial(b,'amber')

function endRooms(g:Gallery,d:number,inward:number){
  // Twin equipment rooms face down the island. Their doors sit behind
  // the last passenger door of a ten-car consist.
  const width=6.317
  g.cross(0,d,b=>{
    const s=-inward
    b.sweep(brick(b),-width/2,width/2,[[0,0,.63],[0,1.64,1.27],[0,3.51,.83],[0,d<0?roof:3.697,.54]],0xfffaf5,1.2192)
    b.box('column',0,0,2.797,.317,.386,width,web)
    b.box('steel',0,s*.091,3.178,.091,.162,1.552,0xafa99c)
    b.box('lamp',0,s*.151,3.161,.042,.08,1.257,strip)
    // The narrow brick return between the doors and the warning sign.
    helpPoint(b,s*2.3,s*.08,0,-s,'wall')
    const stop=plate(b,'van-wyck-end',436,418,(p,w,h)=>{
      p.fillStyle='#c53725';p.fillRect(0,0,w,h)
      p.strokeStyle='#fff';p.lineWidth=20
      p.beginPath();p.arc(w/2,143,109,0,PI*2);p.stroke()
      p.fillStyle='#fff';p.fillRect(128,127,180,31)
      label(p,'Do not enter',w/2,304,57,w-25,'white','center')
      label(p,'No Exit',w/2,377,69,w-54,'white','center')
    })
    for(const k of sides){
      const x=k*1.133
      b.box('column',x,0,1.135,.128,2.27,1.983,0x794529)
      for(const j of sides){
        const u=x+j*.461
        b.box('paint',u,s*.064,1.094,.056,2.188,.899,0xd58450)
        b.box('steel',u,s*.101,.089,.037,.169,.892,0x979084)
        b.box('rubber',u-j*.352,s*.115,1.127,.046,.201,.069,web)
        if(k<0)for(let i=0;i<5;i++)b.box('column',u,s*.103,.31+i*.029,.024,.017,.51,0x614732)
        else b.box('steel',u,s*.102,.93,.025,.352,.906,0x9b9285)
      }
      b.face(stop,k*2.693,s*.031,1.384,.429,.403,s*HALF)
    }
  })
  // The rest of the portal closes down to the two concrete bores.
  g.plane(0,b=>{
    const right=d>0?balconyEdge:outsideWall
    b.box('cement',d-inward*.121,(right-outsideWall)/2,5.34,outsideWall+right,3.729,.212,0x53453e)
    b.box('column',d+inward*.058,0,3.629,14.915,.298,.225,web)
  })
  g.ctx.blocks.push(g.bounds(rect(d-inward*.38,d+inward*.19,-width/2,width/2)))
}

function rib(b:Batch,d:number){
  const edge=balcony.find(([a,z])=>d>=a&&d<z)?.[2]
  const half=2.311
  for(const k of sides){
    const flat=k>0&&edge!==undefined
    const x=flat?outsideWall:half
    b.box('column',d,k*x/2,roof-.217,x,.439,.168,web)
    b.box('steel',d,k*x/2,roof-.435,x,.043,.258,0x474348)
    if(flat){
      // The clevis picks up a single rod at each cross girder.
      b.pole('column',d,edge+.082,5.297,.038,3.187,0x222224)
      b.pole('steel',d,edge+.082,4.342,.071,.41,0x333237)
      b.box('column',d,edge+.082,4.101,.191,.262,.14,0x332f2f)
      b.box('column',d,4.184,roof-.186,.163,.372,.192,web)
      for(const u of [2.078,6.476])b.box('lamp',d+pitch/2,u,roof-.113,.198,.078,2.784,strip)
      continue
    }
    const rise=roof-4.147
    b.box('column',d,k*(half+rise/2),roof-.198-rise/2,rise*Math.SQRT2,.365,.173,web,0,0,-k*PI/4)
    b.box('steel',d,k*(half+rise/2-.057),roof-.406-rise/2,rise*Math.SQRT2,.046,.216,0x6f6962,0,0,-k*PI/4)
    b.box('column',d,k*(half+rise+outsideWall)/2,3.925,outsideWall-half-rise,.438,.188,web)
    b.pole('column',d,k*3.226,4.681,.028,2.415,web)
  }
  b.box('steel',d,0,6.303,1.497,.085,.098,web)
  for(const k of sides)b.box('column',d,k*.636,6.542,.059,.402,.049,web)
}

function trackWall(b:Batch,k:number){
  const x=k*outsideWall
  b.sweep('base',a,z,[[x,-1.584,.46],[x,.173,.6]],0x2c2524)
  b.sweep(brick(b),a,z,[[x,.169,.69],[x,1.506,1.31],[x,3.604,.71],[x,4.109,.32]],
    0xfff6ed,1.2192,1.524,undefined,d=>.91+.2*Math.sin((d-galleryStart)*PI/pitch)**2)
  for(let d=galleryStart-pitch*33;d<z;d+=pitch){
    if(d<a)continue
    b.box('column',d,x-k*.203,-.683,.49,1.741,.367,0x352f30)
    b.sweep(brick(b),d-.181,d+.181,[[x-k*.496,.171,.63],[x-k*.496,1.605,1.126],[x-k*.496,3.796,.57]],0xebd3c0,1.2192)
    for(const side of sides)b.box('column',d+side*.179,x-k*.233,1.912,.51,3.654,.035,0x985c3b)
  }
  b.box('column',0,x-k*.241,3.749,.51,.306,z-a,0x302e2e)
  if(k>0)return
  // Blocked daylight panels, set behind the sloping trusses.
  for(let d=galleryStart-pitch*33;d<z;d+=pitch){
    if(d<a)continue
    b.box('steel',d,-5.568,5.497,.119,3.202,.151,web)
  }
  b.sweep(archerMaterial(b,'slat'),a,z,[[-5.656,3.731,.376],[-5.656,roof,.133]],0x786f62,1.627)
}

function localDiagram(b:Batch){
  return plate(b,'van-wyck-queens-transfer-map',968,911,(p,w,h)=>{
    p.fillStyle='#f2eee7';p.fillRect(0,0,w,h)
    p.fillStyle='#121319';p.fillRect(0,0,w,138)
    label(p,'Subway connections',51,66,76,w-93)
    const stops=[
      ['Jackson Hts–Roosevelt Av','FMR7'],['Forest Hills–71 Av','FMR'],
      ['Kew Gardens–Union Tpke','F'],['Briarwood','F'],['Jamaica-Van Wyck',''],
      ['Sutphin Blvd–Archer Av','JZ'],['Jamaica Center–York College','JZ']
    ]
    p.fillStyle='#144c94';p.fillRect(94,140,22,h-187)
    for(const [i,[name,lines]] of stops.entries()){
      const y=203+i*103
      p.fillStyle=i===4?'#c83824':'#18191b';p.beginPath();p.arc(105,y,i===4?28:19,0,PI*2);p.fill()
      label(p,name,163,y,42,512,i===4?'#b14428':'#18191a')
      for(const [j,route] of [...lines].entries())drawBullet(p,route,729+j*58,y,26)
    }
  })
}

function fascia(b:Batch,k:number){
  const key=plate(b,'van-wyck-girder',1342,154,(p,w,h)=>{
    p.fillStyle='#111315';p.fillRect(0,0,w,h)
    label(p,'Jamaica-Van Wyck',w/2,h/2,131,w-48,'#fff','center')
  })
  const x=k*3.215
  b.box('column',0,x,3.164,.468,.521,z-a,0x332e2d)
  b.box('steel',0,x-k*.232,2.902,.119,.089,z-a,0x786f66)
  for(let d=a+.026;d<z-.13;d+=1.524){
    const len=Math.min(z-d,1.483)
    for(const j of sides)b.box('lamp',d+len/2,x+j*.086,2.881,.132,.062,len,strip)
  }
  for(let i=-7;i<=7;i++){
    const d=i*pitch*4
    b.box('rubber',d,x-k*.245,3.164,.066,.383,3.174,ink)
    b.face(key,d,x-k*.287,3.164,3.146,.354,-k*HALF)
    if(Math.abs(i)===2||i===5){
      const name=i<0?'Metropolitan Av':'89 Av'
      const exit=plate(b,'van-wyck-exit'+k+i,746,152,exitBoard(name,'',k*(i<0?-1:1),i>0))
      b.face(exit,d+2.69,x-k*.257,3.164,1.874,.373,-k*HALF)
    }
  }
}

export function vanWyckCavern(g:Gallery){
  g.plane(0,b=>{
    b.sweep('bed',a,z,[[-outsideWall,-1.544],[outsideWall,-1.544]],0x44413d,2.3)
    const slat=archerMaterial(b,'slat')
    for(const k of sides){
      const end=k>0?galleryStart:z
      trackWall(b,k)
      // A lower slatted soffit sits above each rail. The new gallery
      // occupies just the southern part of the Jamaica side.
      b.sweep(slat,a,end,[[k*3.239,3.582,.89],[k*outsideWall,3.582,.328]],0x8d8479,1.2192)
      b.sweep(slat,a,end,[[0,roof,.581],[k*2.31,roof,.809]],0xd9c9a1,1.2192)
      b.sweep('liner',a,end,[[k*2.31,roof,.32],[k*5.41,4.035,.14],[k*outsideWall,4.035,.23]],0x584840)
      fascia(b,k)
    }
    for(let d=galleryStart-pitch*33;d<z;d+=pitch)if(d>a)rib(b,d)
    // Open service ladder and conduit raceway down the centre of the roof.
    for(const u of [-.615,-.251,.251,.615])b.box('column',0,u,6.411,.047,.208,z-a,web)
    for(let d=a+.173;d<z;d+=.387)b.box('column',d,0,6.369,1.316,.037,.051,ink)
    for(let u=-.501;u<.51;u+=.107)b.pipe('rubber',a,z,u,6.457,.043,0x302d32)
  })
  for(const k of sides)endRooms(g,k*93.121,-k)
}

export function vanWyckIsland(g:Gallery){
  const {panels}=g.ctx.deck
  const block=(v:number,w:number,l:number)=>g.ctx.blocks.push(g.bounds(rect(v-l/2,v+l/2,-w/2,w/2)))
  g.plane(0,b=>{
    for(const d of [-57.146,45.873]){
      const top=d<galleryStart?6.304:mezz-.279
      b.box('rubber',d,0,2.587,2.486,.541,.142,ink)
      for(const k of sides){
        b.box('steel',d,k*.888,(top+2.813)/2,.064,top-2.813,.054,web)
        b.face(k>0?panels.clockReverse:panels.clock,d+k*.078,0,2.587,2.443,.499,k>0?PI:0)
      }
    }
    for(const d of [-72.2,-38.46,-5.736,17.01,50.102,74.868]){
      for(const k of sides){
        woodBench(b,d,k*.334,0,k)
        registerSeats(b,g.d+g.k*d,g.x+g.k*k*.334,g.k*k)
      }
      block(d,1.287,2.474)
      litterBin(b,d-1.922,0,0);block(d-1.922,.571,.568)
    }
    for(const v of [-81.445,-25.115,3.248]){
      for(const k of sides){
        b.box('steel',v+k*.815,0,1.065,.134,2.13,.117,0x96938c)
        b.box('steel',v+k*.815,0,.054,.246,.108,.266,0x524e4b)
        b.face(localDiagram(b),v,k*.053,1.351,1.491,1.398,k*HALF)
      }
      b.box('steel',v,0,1.354,.061,1.519,1.654,0xbab7ab)
      block(v,.303,1.797)
    }
  })
}
