// Original plywood figures for the paid hall, inspired by the mounting
// and stained-glass palette in the 1999 and 2005 station photographs.
import {ExtrudeGeometry,MeshStandardMaterial,Shape} from 'three'
import type {Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {type Axis,type Layout,type Room,inside,position} from './hub-plan.ts'
import {box,run} from './hub-room.ts'

const ink='#152039'
const colors=[
  ['#232963','#235393','#4fc4ae','#b9dbeb','#306aaa'],
  ['#6f281d','#aa3f30','#f2ac29','#ffe48a','#dc721e'],
  ['#183456','#206859','#8fbe48','#dbeebc','#508fb0'],
  ['#54235d','#9e376c','#ec7552','#ffcca3','#99448e']
]
const width=512,height=888
// A continuous cut line. The projected texture follows the board as
// the spine shifts and the knees bend, including the back of each cut.
function cutout(variation:number){
  const shape=new Shape()
  shape.moveTo(188,0)
  for(const [x,y] of [
    [120,0],[109,11],[125,22],[88,48],[44,104],[31,143],[49,170],[92,194],
    [136,205],[153,231],[172,285],[163,352],[135,401],[70,494],[51,540],
    [61,584],[90,643],[118,707],[136,798],[114,831],[68,858],[65,885],
    [182,885],[195,851],[187,794],[200,699],[185,631],[158,563],[222,490],
    [253,439],[277,477],[345,555],[328,635],[332,726],[357,802],[350,839],
    [363,885],[478,885],[475,857],[432,827],[413,796],[414,708],[443,602],
    [451,541],[417,467],[341,369],[318,326],[331,269],[360,194],[422,182],
    [465,146],[477,112],[460,78],[409,37],[383,24],[398,11],[391,0],[321,0]
  ])shape.lineTo(x,-y)
  shape.bezierCurveTo(357,-14,374,-40,404,-105)
  shape.quadraticCurveTo(388,-126,350,-120)
  shape.lineTo(286,-145)
  shape.bezierCurveTo(310,-101,302,-48,253,-45)
  shape.bezierCurveTo(204,-45,198,-102,221,-145)
  shape.lineTo(152,-122)
  shape.lineTo(105,-127)
  shape.bezierCurveTo(139,-60,140,-16,188,0)
  const obj=new ExtrudeGeometry(shape,{depth:1,bevelEnabled:false,curveSegments:6})
  const {position:p,uv,normal}=obj.attributes
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=-p.getY(i),z=p.getZ(i)
    if(Math.abs(normal.getZ(i))>.5)uv.setXY(i,x/width,1-y/height)
    else uv.setXY(i,.005,.005)
    const push=Math.sin(Math.PI*y/height)
    const lean=[-.078,.048,.079,-.039][variation]
    const bent=[-.084,.132,.05,-.012][variation]
    const u=(x/width-.5)*1.637*(1-bent*Math.sin(y*.008))
    p.setXYZ(i,u+lean*push+(x<256?-1:1)*bent*push*push,.5-y/height,z-.5)
  }
  obj.computeVertexNormals()
  return obj
}
const shapes:ExtrudeGeometry[]=[]
function grain(b:Batch,n:number){
  const key='jamaica-brace-'+n
  b.ownSign(key)
  if(b.kit.has(key))return key
  const [dark,base,accent,light,trim]=colors[n]
  const image=canvasMap(width,height,p=>{
    p.lineJoin='round'
    p.fillStyle=ink;p.fillRect(0,0,width,height)
    function pane(path:string,top:string,low:string,edge=5){
      const g=p.createLinearGradient(45,0,415,176)
      g.addColorStop(0,low);g.addColorStop(.48,top);g.addColorStop(1,low)
      const outline=new Path2D(path)
      p.fillStyle=g;p.fill(outline);p.lineWidth=edge;p.strokeStyle=ink;p.stroke(outline)
    }
    function half(){
      pane('M128 4H185Q133 55 149 126Q97 112 44 152Q48 91 128 26L117 14Z',light,trim)
      pane('M128 23Q71 80 48 145Q95 89 140 86Q148 50 164 19Z',accent,base)
      pane('M135 18Q144 44 139 89Q104 111 111 153L140 140Q176 66 169 21Z',trim,light)
      pane('M46 151Q78 102 153 121L222 145L191 230L118 197Q73 186 46 151Z',light,base)
      pane('M54 157Q129 139 171 125L222 146L184 183L125 176Z',accent,trim,4)
    }
    half();p.save();p.translate(width,-15);p.scale(-1,1);half();p.restore()
    pane('M122 169L237 126L294 142L378 152L331 247L313 339L303 387H146L181 289L156 216Z',trim,dark)
    pane('M121 173L230 141L266 222L359 163Q317 240 279 272Q220 267 169 225Z',light,accent)
    pane('M163 222Q247 315 337 222L308 331L199 354Z',base,dark)
    pane('M171 281Q259 352 327 262L318 304L276 359L170 339Z',accent,trim)
    pane('M214 82Q221 43 258 48Q307 59 294 110L269 166L237 155Q212 118 214 82Z',light,base)
    pane('M227 127L234 88L276 76L287 96L280 103L266 144L254 159Z',accent,trim,3)
    pane('M163 351L316 317L405 451L448 542L438 602L408 716L412 804L471 859L471 882L371 882L355 841L360 801L333 726L332 634L345 557L253 438L222 490L159 562L182 629L195 698L183 800L189 847L177 881L72 881L73 861L139 802L111 677L57 543L77 490Z',trim,base)
    pane('M176 344L299 337L185 457L85 554L63 535L117 438Z',accent,base)
    pane('M258 418L252 364L316 329L406 473L438 540L394 536Z',light,accent)
    pane('M62 546L153 552L190 702L167 809L144 797L108 673Z',trim,dark)
    pane('M81 573L113 597L154 736L150 771L130 709Z',accent,base,3)
    pane('M350 568L443 546L406 736L408 820L363 813L332 670Z',base,dark)
    pane('M348 587L391 559L350 680L370 758L363 782L338 666Z',light,accent,3)
    pane('M139 787L185 794L190 854L168 881H70L85 853Z',base,dark)
    pane('M359 802L409 784L477 860L475 880H366Z',trim,dark)
    p.fillStyle=ink;p.fillRect(0,875,width,13)
  },.75)
  const map=b.kit.keep(image)
  return b.kit.set(key,new MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,
    roughness:.53,emissiveIntensity:.18}))
}

// Pairs are staggered down the paid area. Keep the tips of their
// elbows outside the centre aisles and on the transverse beam line.
function brace(state:Layout,b:Batch,axis:Axis,d:number,k:number,n:number,y:number){
  const u=k*2.831
  const geometry=shapes[n]??=cutout(n)
  b.place(geometry,grain(b,n),d,u,y/2,1,y,.032)
  state.blocks.push(box(axis,d-.062,d+.062,u-.813,u+.813))
  for(const s of [-1,1]){
    b.box('steel',d,u+s*.331,y-.039,.058,.09,.05,0x887453)
    b.box('steel',d,u+s*.461,.035,.152,.06,.071,0x333944)
  }
}

export function supports(state:Layout,b:Batch,q:Room,y:number){
  const {axis}=q,paint=0x415b82
  run(state,b,axis,()=>{
    for(let i=0,d=-111.724;d<q.z-.61;d+=4.572,i++){
      b.box('cement',d,0,y-.141,q.r-q.l,.267,.334,0xe8e4db)
      b.box('paint',d,0,y-.28,q.r-q.l,.029,.346,0xcdc8bd)
      for(const x of [-10.077,-3.743,3.743,10.077]){
        if(state.blocks.some(t=>inside(t,position(axis,d,x),.644)))continue
        state.blocks.push(box(axis,d-.226,d+.226,x-.226,x+.226))
        b.box('paint',d,x,y/2,.434,y,.434,paint)
        b.box('steel',d,x,.09,.481,.18,.481,0x293d4b)
        for(const s of [-1,1])b.box('paint',d,x+s*.209,y/2,.029,y,.455,0x31486a)
        if(Math.abs(x)>4)continue
        const k=Math.sign(x)
        if((i===20||i===28)&&k>0||(i===24||i===31)&&k<0)
          brace(state,b,axis,d,k,[20,28,24,31].indexOf(i),y-.273)
      }
    }
  })
}
