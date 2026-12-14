import {Color,ExtrudeGeometry,Float32BufferAttribute,Path,Shape,type Vector3} from 'three'
import type {Batch} from './geometry.ts'

// Letter blocks share a 79-unit pitch in the 1024 x 216 faience panel.
// Cut both the glaze and the moulded faces from these same Roman capitals
// so the lettering stays registered when seen edge-on from a moving car.
function letter(char:string,x:number){
  const outline=new Shape()
  const trace=(path:Path,points:number[])=>{
    path.moveTo(x+points[0],points[1])
    for(let j=2;j<points.length;j+=2)path.lineTo(x+points[j],points[j+1])
    path.closePath()
  }
  switch(char){
    case 'C':
      outline.moveTo(x+33,45)
      outline.lineTo(x+32,19);outline.lineTo(x+29,19)
      outline.bezierCurveTo(x+24,34,x+17,39,x+5,39)
      outline.bezierCurveTo(x-13,39,x-20,21,x-20,0)
      outline.bezierCurveTo(x-20,-26,x-11,-39,x+6,-39)
      outline.bezierCurveTo(x+17,-39,x+26,-32,x+32,-22)
      outline.lineTo(x+35,-24)
      outline.bezierCurveTo(x+30,-37,x+18,-45,x+3,-45)
      outline.bezierCurveTo(x-22,-45,x-36,-25,x-36,0)
      outline.bezierCurveTo(x-36,25,x-19,45,x+3,45)
      outline.bezierCurveTo(x+15,45,x+25,36,x+30,45)
      outline.closePath()
      break
    case 'I':
      trace(outline,[-16,43,16,43,16,40,7,37,7,-37,16,-40,16,-43,-16,-43,-16,-40,-7,-37,-7,37,-16,40])
      break
    case 'T':
      trace(outline,[-35,43,35,43,36,22,33,22,28,34,21,37,7,37,7,-37,16,-40,16,-43,
        -16,-43,-16,-40,-7,-37,-7,37,-21,37,-28,34,-33,22,-36,22])
      break
    case 'Y':
      trace(outline,[-37,43,-8,43,-8,40,-15,37,3,4,21,37,14,40,14,43,37,43,37,40,29,36,
        7,-4,7,-37,16,-40,16,-43,-16,-43,-16,-40,-7,-37,-7,-5,-30,37,-37,40])
      break
    case 'H':
      trace(outline,[-36,43,-9,43,-9,40,-16,37,-16,5,16,5,16,37,9,40,9,43,36,43,36,40,
        29,37,29,-37,36,-40,36,-43,9,-43,9,-40,16,-37,16,-2,-16,-2,-16,-37,-9,-40,-9,-43,
        -36,-43,-36,-40,-29,-37,-29,37,-36,40])
      break
    case 'A': {
      trace(outline,[-37,-43,-37,-40,-31,-37,-1,44,4,44,33,-37,38,-40,38,-43,10,-43,10,-40,18,-37,
        11,-16,-16,-16,-24,-37,-16,-40,-16,-43])
      const hole=new Path()
      trace(hole,[-14,-10,9,-10,-2,22])
      outline.holes.push(hole)
      break
    }
    case 'L':
      trace(outline,[-30,43,0,43,0,40,-9,37,-9,-34,-5,-37,16,-37,23,-34,30,-22,33,-22,28,-43,
        -30,-43,-30,-40,-23,-37,-23,37,-30,40])
  }
  return outline
}

const blocks=Array.from('CITY HALL',(c,i)=>c===' '?null:letter(c,(i-4)*79))
  .filter((c):c is Shape=>!!c)

export function inscription(p:CanvasRenderingContext2D){
  for(const shape of blocks){
    const {shape:outside,holes}=shape.extractPoints(9)
    p.beginPath()
    for(const points of [outside,...holes]){
      p.moveTo(points[0].x,-points[0].y)
      for(const pt of points.slice(1))p.lineTo(pt.x,-pt.y)
      p.closePath()
    }
    p.fillStyle='#182a40';p.fill('evenodd')
  }
}

export function cityHallLetters(b:Batch,point:(u:number,v:number,depth:number)=>Vector3){
  const g=new ExtrudeGeometry(blocks,{depth:3.6,curveSegments:9,bevelSegments:1,
    bevelThickness:.84,bevelSize:.95,steps:1})
  const p=g.getAttribute('position'),colors=[]
  const face=new Color(0x172435),edge=new Color(0x465060),side=new Color(0x151813)
  for(let i=0;i<p.count;i++){
    const z=p.getZ(i)
    const v=point(.5+p.getX(i)/1024,.5+p.getY(i)/216,.001+z*.00185)
    p.setXYZ(i,v.x,v.y,v.z)
    const color=z>3.6?face:z>2?edge:side
    colors.push(color.r,color.g,color.b)
  }
  g.setAttribute('color',new Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  b.ownMesh(g,b.kit.material('paint',true)).name='Old City Hall • raised lettering'
}
