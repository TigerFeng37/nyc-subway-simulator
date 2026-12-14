import * as T from 'three'
import {canvasMap,type Surfaces} from './materials.ts'
import type {Batch} from './geometry.ts'
import {streetHeight} from '../nyc-land.ts'
import {merchant} from './nyc-shops.ts'

// Double-sided blade signs. Only the two outward faces of the light box
// carry artwork. Both read left to right from their own side of the street.
const legends=[
  ['#ac1820','#ffc038','STACK','BURGER'],['#25252a','#f79636','CRISP','CHICKEN'],
  ['#105342','#ed5e38','ROLL','BURRITO'],['#182749','#ff8821','DASH','COFFEE'],
  ['#205536','#e6b042','DELI','GROCERY'],['#214982','#fcaf46','LA ESQUINA','BODEGA'],
  ['#9f2b24','#ffe09a','24 HR','DELI'],['#1c4c38','#e7b031','CORNER','MARKET'],
  ['#10121f','#44e1ff','SMOKE','SHOP'],['#532027','#c69448','TOBACCO','EST. 1950'],
  ['#181424','#9bfb7e','SMOKE','SHOP'],['#372621','#dea868','FINE','CIGARS'],
  ['#994f50','#f5d5bc','NAILS','& SPA'],['#a02961','#ffcfe1','LILY','NAILS'],
  ['#256255','#ccf2da','NAIL','STUDIO'],['#4e243b','#eebc8e','CITY','NAILS']
]

const pool=new T.PlaneGeometry().rotateX(-Math.PI/2).translate(0,0,.5)
const transform=new T.Matrix4()
const blade='nyc-shop-blade',spill='nyc-shop-light'

export function shopLights(kit:Surfaces,night:number){
  if(!kit.has(blade))return
  const sign=kit.material(blade) as T.MeshStandardMaterial
  if(kit.has(spill)){
    const lights=kit.material(spill)
    lights.opacity=.095*T.MathUtils.smoothstep(night,.11,.9)
    lights.visible=lights.opacity>.0001
  }
  sign.emissiveIntensity=.065+night*1.48
}

export function prepareShopSigns(kit:Surfaces,night:number){
  if(kit.has(blade)||!kit.has('nyc-bay'))return
  const map=kit.keep(canvasMap(1024,1024,ctx=>{
    for(const [i,[field,trim,top,bottom]] of legends.entries()){
      ctx.save();ctx.translate((i%4)*256,Math.floor(i/4)*256)
      ctx.fillStyle=field;ctx.fillRect(0,0,256,256)
      ctx.strokeStyle=trim;ctx.lineWidth=6;ctx.strokeRect(12,12,232,232)
      ctx.beginPath()
      ctx.moveTo(35,132);ctx.lineTo(221,132);ctx.stroke()
      ctx.textAlign='center';ctx.fillStyle='#fff6e7'
      ctx.font='900 69px Arial, sans-serif';ctx.fillText(top,128,112,201)
      ctx.font='bold 62px Arial, sans-serif';ctx.fillStyle=trim;ctx.fillText(bottom,128,198,196)
      ctx.restore()
    }
  }))
  const board=new T.MeshStandardMaterial({map,emissive:0xffffff,roughness:.39})
  board.customProgramCacheKey=()=>blade
  board.onBeforeCompile=shader=>{
    const vary='varying float lettering;\n'
    shader.vertexShader=vary+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      float signId=floor(instanceColor.r*16.);
      vec2 tile=vec2(mod(signId,4.),3.-floor(signId*.25));
      vMapUv=tile*.25+.003+uv*.244;
      lettering=abs(normal.x);
    `)
    shader.fragmentShader=vary+shader.fragmentShader.replace('#include <color_fragment>',`
      diffuseColor.rgb=mix(vec3(.037,.042,.045),diffuseColor.rgb,lettering);
      totalEmissiveRadiance*=diffuseColor.rgb*lettering;
    `)
  }
  kit.set(blade,board)
  if(kit.structureLight){shopLights(kit,night);return}
  const mask=kit.keep(canvasMap(256,128,ctx=>{
    ctx.scale(1,.5)
    const shade=ctx.createRadialGradient(128,0,6,128,0,126)
    shade.addColorStop(0,'#fff');shade.addColorStop(.46,'#ffffff89');shade.addColorStop(1,'#fff0')
    ctx.fillStyle=shade;ctx.fillRect(0,0,256,256)
  }))
  kit.set(spill,new T.MeshBasicMaterial({map:mask,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
  shopLights(kit,night)
}

export type ShopStreet={d:number;width:number;axis:number}
export function shopWindow(b:Batch,point:T.Vector3,yaw:number,width:number,height:number,color:number,power:number){
  const span=width*.84
  b.kit.structureLight?.fixtures.add(b.group,{point,yaw,span,height,color,power,radius:Math.hypot(7.2,span*.5)})
}

export function shopDetails(b:Batch,id:number,door:T.Vector3,yaw:number,span:number,height:number,street?:ShopStreet){
  if(id===3||id===7||id===23)return
  if(b.kit.structureLight){
    // Use the same lit openings on the flat and recessed shop fronts.
    // A corner shop need not be parallel to the grade of the avenue.
    const point=door.clone()
    point.y+=height*.46
    const tint=id===20?0x82baff:id===22?0x94eec7:id>=merchant.nails?0xffa8c2:
      id===1||id===5||id===17?0xd3ecff:id>=merchant.chain&&id<merchant.deli?0xffdeac:0xffbf7a
    shopWindow(b,point,yaw,span,height*.53,tint,id>=merchant.chain?14:10)
  }
  if(!b.kit.has(blade))return
  const co=Math.cos(yaw),si=Math.sin(yaw)
  const part=(u:number,v:number,y:number,w:number,h:number,l:number,ink:T.Color|number,key='base')=>
    b.block(key,door.x+co*u+si*v,door.y+y,door.z-si*u+co*v,w,h,l,ink,yaw)
  if(id>=merchant.chain&&height>2.36){
    const size=Math.min(.767,height*.224)
    const u=span*.5-.118,h=height-size*.381
    const selection=(id-merchant.chain+.5)/legends.length
    for(const s of [-1,1])part(u,.221,h+s*size*.31,.058,.059,.393,0x302d29)
    part(u,.605,h,.124,size,size,new T.Color(selection,0,0),blade)
  }
  if(b.kit.structureLight||!street)return
  // An additive pool rests on the same sloping sidewalk as the storefront.
  // Orient its two axes to the local grade, then stop at the gutter.
  const c=b.course,{d,axis,width}=street,p=c.frame(d)
  const along=(door.x-p.x)*p.dx+(door.z-p.z)*p.dz
  const lateral=(door.z-p.z)*p.dx-(door.x-p.x)*p.dz-axis
  const length=Math.min(3.52,Math.abs(lateral)-width+.1)
  if(length<.71||Math.abs(lateral)>width+4.83||Math.abs(p.dx*si+p.dz*co)>.25)return
  const level=(s:number)=>c.frame(s).y+streetHeight(c,s)
  const y=level(d+along)+.201
  if(Math.abs(y-door.y)>.46)return
  const slope=(level(d+along+2)-level(d+along-2))*.25,w=span*1.43
  transform.set(co*w,0,si*length,door.x,
    (co*p.dx-si*p.dz)*slope*w,1,(si*p.dx+co*p.dz)*slope*length,y,
    -si*w,0,co*length,door.z,0,0,0,1)
  const glow=id===20?0x4c83ff:id===22?0x69dda2:id>=24?0xffbdcc:0xffca88
  b.add(pool,spill,transform,glow)
}
