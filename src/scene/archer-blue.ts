// A new arrangement of bent aluminium and coloured rings for the
// Parsons exit, based on the wall mounting and palette of Gilliam's
// Jamaica Center Station Riders, Blue. Keep the central opening real.
import {Shape,ExtrudeGeometry,Path} from 'three'
import {PI,type Batch} from './geometry.ts'
import {archerMaterial} from './archer-materials.ts'
import type {ArcherHall} from './archer-hall.ts'

function hoop(width:number,height:number,rim:number){
  const s=new Shape()
  s.absellipse(0,0,width,height,0,2*PI,false,0)
  const aperture=new Path()
  aperture.absellipse(0,0,width-rim,height-rim,0,2*PI,true,0)
  s.holes.push(aperture)
  return new ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:33}).translate(0,0,-.5)
}
function fin(){
  const s=new Shape()
  s.moveTo(-.132,-.871);s.quadraticCurveTo(-.167,-.044,.235,.827)
  s.lineTo(.101,.167);s.lineTo(.173,-.029);s.lineTo(.038,-.61);s.closePath()
  return new ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:17}).translate(0,0,-.5)
}
let forms:ReturnType<typeof geometry>|undefined
function geometry(){
  return {ring:hoop(1.425,.802,.269),small:hoop(.38,.29,.067),fold:fin()}
}

function relief(b:Batch,d:number,h:number){
  const {ring,small,fold}=forms??=geometry()
  for(const k of [-1,1]){
    b.box('steel',d+.186,k*.837,h+k*.44,.142,.167,.374,0x44362e)
    b.box('steel',d+.311,k*.901,h+k*.439,.083,.739,.127,0x223069,0,0,-.675)
  }
  b.face('shadow',d+.039,.017,h-.17,3.417,2.253,PI,0x221f2e)
  b.place(ring,'paint',d+.416,0,h,1,1,.255,0x1d4caa,PI,0,.505)
  b.place(ring,'steel',d+.275,0,h,.983,.953,.046,0x162951,PI,0,.505)
  b.box('paint',d+.396,0,h,.119,1.229,.143,0xa42c21,0,0,.169)
  for(const m of [-1,1]){
    const x=-m*.435
    b.place(small,'paint',d+.414,x,h+m*.192,.828,.944,.143,m>0?0x991d12:0xf4b338,PI,0,-.916)
    b.place(small,'paint',d+.329,x-.069,h+m*.229,.721,.737,.069,m>0?0x1a6154:0xc6472d,PI,0,-.859)
    b.place(fold,'paint',d+.632,-m*.894,h+m*.462,.939,.827,.077,m>0?0x4379cd:0x073d9c,PI+m*.219,.265,m>0?-1.25:1.894)
    b.place(fold,'paint',d+.598,m*.871,h-m*.171,.768,.735,.104,m>0?0x1c54b1:0x2c62bb,PI-m*.17,.114,m>0?-.619:2.457)
  }
}

export function blueLanding(hall:ArcherHall,at:number,wall:number,height:number){
  const {g,h}=hall
  g.plane(h,b=>b.sweep(archerMaterial(b,'bronze'),at-4.246,at+4.246,
    [[wall+.01,0],[wall+.01,height-h]],0xfff8ea,1.2192))
  g.cross(h,at,b=>{
    const width=8.492,rise=height-h
    b.box('cement',wall-.135,0,rise/2,width,rise,.255,0x908c7e)
    b.box('cement',wall+.095,0,rise-3.017,width,.199,.376,0x958b7d)
    for(const k of [-1,1]){
      b.box('base',wall+.021,k*1.871,rise-1.543,.762,.316,.074,0x443f3b)
      for(let j=0;j<4;j++)b.box('steel',wall+.079,k*1.871,rise-1.676+j*.081,.723,.034,.064,0xb0ada1)
    }
    for(let i=-3;i<=3;i++){
      b.box('column',wall+.164,i*1.199,rise-3.243,1.183,.142,.184,0x645b52)
      b.box('lamp',wall+.252,i*1.199,rise-3.263,1.087,.071,.106,0xffe9bd)
    }
    relief(b,wall,rise-1.491)
  })
  hall.block(at,wall-.117,8.492,.316)
}
