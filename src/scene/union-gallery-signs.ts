import type {Connection} from '../nyc-selection.ts'
import {passageBoard} from './nyc-sign-passages.ts'
import {type Batch,HALF} from './geometry.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {exitBoard,plate,transferFace} from './union-signs.ts'
import {bulletsOf} from './nyc-sign-atlas.ts'
import {arrow,bullets,center,height,lines,panel,textLine,top} from './nyc-sign-graphics.ts'
import type {GalleryPlan} from './union-gallery-layout.ts'
import type {Opening} from './nyc-bay.ts'

const frame=0x202224

// The descending face of the low board splits the two platform edges.
// A change of travel direction swaps both local/express and the stair yaw.
export function descentSign(b:Batch,ascent:number,uptown:boolean){
  const right=(ascent*b.course.dir<0)!==uptown
  return plate(b,'635-stair-split-'+right,1344,218,panel((p,w)=>{
    for(const side of [-1,1]){
      const local=(side>0)===right
      const routes=local?'6':'45',len=routes.length*6
      arrow(p,side<0?6:w-6,center,4.8,side*1.5)
      bullets(p,routes,side<0?12+len/2:w-12-len/2,center,2.6,6)
      const room=w/2-13.5-len
      textLine(p,local?'Local':'Express',side<0?12.5+len:w/2+1,top,room,4.25,side<0?'left':'right')
    }
  }))
}

function direction(b:Batch,uptown:boolean,down:boolean){
  const title=uptown?'Uptown':'Downtown'
  return plate(b,'635-stair-'+title+'-'+down,1344,218,transferFace(title,'456',0,down))
}

function transfer(b:Batch,north:boolean,exit:boolean){
  const face=exit?exitBoard(north?'15 Street & Union Sq East':'14 Street & 4 Avenue'):
    transferFace('',north?'NQRW':'NQRWL')
  return plate(b,'635-bridge-'+north+'-'+exit,1536,224,face)
}

// NYCT §1.14. Only route symbols on the common approach to both
// directions. At either end of the shuttle there is just one destination.
function approach(link:Connection){
  const {routes}=passageBoard(link)
  const count=bulletsOf(routes).length
  const end=link==='to-902'?'Grand Central':link==='to-901'?'Times Square':''
  return {routes,count,end,feet:end?6:count+1}
}

function concourseFace({routes,count,end}:ReturnType<typeof approach>,side=0,down=false){
  return panel((p,w)=>{
    const right=side>0
    arrow(p,right?w-6:6,center,5,side,!side&&down)
    const x=right?w-12-count*12:12
    bullets(p,routes,x+6*count,center,5,12)
    if(end)lines(p,['42 Street Shuttle','to '+end],right?.5:24.5,w-25)
  })
}

export function concoursePair(b:Batch,front:Connection,back?:Connection){
  const a=approach(front),z=back&&approach(back)
  const feet=Math.max(a.feet,z?.feet??0)
  // One 12-inch module per arrow or disc. The shorter message in a
  // shared housing starts on the same grid with blank enamel at right.
  function face(info:ReturnType<typeof approach>){
    const suffix=info.end?'-'+info.end:''
    return plate(b,'nyc-transfer-'+info.routes+suffix+'-'+feet,192*feet,218,concourseFace(info))
  }
  return {width:feet*.3048,height:height*.0254,front:face(a),back:z?face(z):undefined}
}

export function connector(b:Batch,destination:Connection,side=0,down=destination==='L03'){
  const {routes,name}=passageBoard(destination)
  const shared=['to-127','to-R16','to-725','to-631','to-723','to-901','to-902'].includes(destination)
  const paint=shared?concourseFace(approach(destination),side,down):transferFace(name,routes,side,down)
  return plate(b,'602-to-'+destination+'-'+side+(down?'-down':''),1344,210,paint)
}

// Transverse boards stay level on a curved walk. Longitudinal boards use
// two mounting points measured on the *same* tangent as their housing.
function board(b:Batch,d:number,x:number,y:number,top:number,w:number,h:number,
               front:string,back:string,direction:number,across=false){
  const p=b.frame(d)
  const block=(key:string,along:number,v:number,z:number,width:number,height:number,depth:number,paint:number)=>{
    const c=b.coord(d,x+z,v)
    b.block(key,c.x+p.dx*along,c.y,c.z+p.dz*along,width,height,depth,paint,p.yaw)
  }
  if(across){
    block('rubber',0,y,0,.042,h+.012,w+.012,frame)
    for(const s of [-1,1]){
      const k=s*direction
      b.face(s===1?front:back,d,x-k*.025,y,w,h,-k*HALF)
      block('steel',s*Math.min(.762,w/2-.153),(y+top)/2,0,.0254,top-y,.0254,frame)
    }
  }else{
    block('rubber',0,y,0,w+.012,h+.012,.042,frame)
    for(const s of [-1,1]){
      if(s===1||back)flushPanel(b,s===1?front:back,d,x,y,w,h,-s*direction*.025)
      block('steel',0,(y+top)/2,s*Math.min(.762,w/2-.153),.0254,top-y,.0254,frame)
    }
  }
}

export function gallerySigns(b:Batch,g:GalleryPlan,h:number,shafts:Opening[]){
  const top=h+2.91,gate=h+2.242
  for(const q of shafts){
    const x=(q.l+q.r)/2,up=q.ascent!
    const uptown=Math.abs(x-g.u)<Math.abs(x-g.x)
    // The 4 5 6 sign hangs inside the well. Its lower edge clears both
    // pitches and remains below the sight line to the next corridor.
    const foot=up>0?q.a:q.z,w=Math.min(q.r-q.l-.13,2.12)
    board(b,foot+up*1.32,x,h+1.41,top,w,w*208/1280,direction(b,uptown,true),'',-up)
  }
  for(const north of [true,false]){
    const d=g.at(north?15:65.6)
    const west=transfer(b,north,false),east=transfer(b,north,true)
    board(b,d,g.x+g.dir*2.16,gate,top,2.764,.403,west,east,g.dir,true)
    board(b,d,g.u-g.dir*1.74,gate,top,2.764,.403,west,east,g.dir,true)
  }
  for(const portal of g.portals){
    const d=(portal.a+portal.z)/2
    board(b,d,g.west+g.dir*3.936,gate,top,2.52,.394,connector(b,portal.station),connector(b,'635'),g.dir,true)
  }
  const sign=(s:number,x:number,w:number,forward:string,reverse:string)=>
    board(b,g.at(s),x,gate,top,w,w*.161,forward,reverse,g.dir)
  sign(-12,g.x,2.32,transfer(b,true,true),direction(b,false,false))
  sign(43.4,g.x,2.25,transfer(b,false,false),direction(b,false,false))
  sign(32,g.u,2.25,direction(b,true,false),transfer(b,true,true))
  sign(40,(g.link.l+g.link.r)/2,2.58,transfer(b,false,true),transfer(b,true,true))
}
