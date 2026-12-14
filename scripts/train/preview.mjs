// Run from the repository root: node scripts/train/preview.mjs out R160 R211T
// Offline inspections of the shipped binary files. No browser, WebGL or
// external fonts required. The test signs and track exist only in this view.
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { deflateSync } from 'node:zlib'
import { Group, PerspectiveCamera, Vector3 } from 'three'
import { GLTFLoader, decode } from './headless-load.mjs'

const [directory='out', ...requested] = process.argv.slice(2)
const models = process.env.TRAIN_MODELS || 'public/models/trains'
const views=process.env.TRAIN_PREVIEW_VIEWS
const signs=process.env.TRAIN_SIGNS || 'artifacts/nyc-review-signs'
const lighting=JSON.parse(await readFile(new URL('../../src/train/saloon-lighting.json',import.meta.url),'utf8'))
const selected=name=>!views||views.split(',').includes(name)
// Standalone fallback for unprinted stock. See MTA Brand Colors / Subway,
// SIR & ADA (https://www.mta.info/document/168976).
const routes = {
  R46: ['N','CONEY ISLAND',0xf6bc26,5482], R68A: ['B','BRIGHTON BEACH',0xeb6800,5001],
  R160A: ['M','METROPOLITAN AV',0xeb6800,8525], R160B: ['F','JAMAICA-179 ST',0xeb6800,8888],
  R179: ['C','EUCLID AV',0x0062cf,3138],
  R62: ['3', 'HARLEM 148 ST', 0xd82233,1551], R62A: ['6', 'PELHAM BAY PARK', 0x009952,1961],
  R68: ['D', 'CONEY ISLAND', 0xeb6800,2704], R142: ['2', 'FLATBUSH AV', 0xd82233,6301],
  R142A: ['4', 'WOODLAWN', 0x009952,7591], R188: ['7', 'FLUSHING', 0x9a38a1,7861],
  R143: ['L', '8 AV', 0x7c858c,8281], R160: ['E', 'WORLD TRADE CTR', 0x0062cf,8713],
  R211A: ['A', 'INWOOD 207 ST', 0x0062cf,4060], R211T: ['G', 'CHURCH AV', 0x799534,4040],
  R211S: ['SIR', 'ST GEORGE', 0x08179c,100]
}

function png(w,h,rgb) {
  const u32 = value => { const b=Buffer.alloc(4); b.writeUInt32BE(value>>>0); return b }
  function chunk(type, data) {
    const b=Buffer.concat([Buffer.from(type),data])
    let crc=-1
    for (const byte of b) {
      crc ^= byte
      for(let i=0;i<8;i++) crc=(crc>>>1)^((crc&1)?0xedb88320:0)
    }
    return Buffer.concat([u32(data.length),b,u32(~crc)])
  }
  const header=Buffer.concat([u32(w),u32(h),Buffer.from([8,2,0,0,0])])
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),
    chunk('IDAT',deflateSync(rgb,{level:3})),chunk('IEND',Buffer.alloc(0))])
}

// Five-column bitmap signs used to verify orientation and UV coverage.
const glyphs=[
  '3e5149453e','00427f4000','4261514946','2141454b31','1814127f10',
  '2745454539','3c4a494930','0171090503','3649494936','064949291e',
  '7e0909097e','7f49494936','3e41414122','7f4141221c','7f49494941',
  '7f09090901','3e4149497a','7f0808087f','00417f4100','2040413f01',
  '7f08142241','7f40404040','7f020c027f','7f0408107f','3e4141413e',
  '7f09090906','3e4151215e','7f09192946','2649494932','01017f0101',
  '3f4040403f','1f2040201f','3f4038403f','6314081463','0304780403','6151494543'
].map(g=>Buffer.from(g,'hex'))

// Scalable route glyphs for the preview only. Coordinates describe stroke
// center lines, so the roller signs also work at high render resolutions.
const routesInk={
  B: [[.34,.74,.34,.26,.56,.26,.64,.3,.65,.41,.58,.49,.34,.49],[.55,.49,.66,.545,.67,.65,.61,.74,.34,.74]],
  N: [[.328,.74,.328,.26,.67,.74,.67,.26]],
  C: [[.68,.36,.61,.29,.5,.26,.37,.29,.31,.38,.29,.5,.31,.62,.37,.71,.5,.74,.61,.71,.68,.64]],
  M: [[.25,.74,.25,.26,.5,.7,.75,.26,.75,.74]],
  F: [[.34,.74,.34,.26,.67,.26],[.34,.49,.61,.49]],
  '3': [[.36,.34,.4,.284,.465,.26,.55,.26,.624,.292,.655,.349,.647,.398,.61,.452,.547,.479,.469,.485],
        [.47,.485,.547,.487,.613,.512,.66,.557,.67,.628,.64,.689,.574,.733,.49,.745,.398,.73,.34,.66]],
  '6': [[.635,.33,.601,.289,.547,.261,.476,.255,.41,.282,.366,.344,.335,.429,.335,.566,.35,.64,.396,.699,.458,.74,.547,.74,.625,.703,.668,.633,.671,.575,.646,.512,.588,.461,.528,.443,.462,.447,.399,.477,.347,.549]],
  D: [[.323,.742,.323,.258,.51,.258,.584,.269,.65,.312,.687,.371,.706,.464,.706,.541,.686,.628,.64,.696,.569,.733,.503,.742,.323,.742]],
  '2': [[.344,.382,.369,.314,.434,.267,.526,.255,.605,.284,.649,.33,.655,.406,.626,.464,.533,.531,.413,.617,.353,.69,.342,.742,.664,.742]],
  '4': [[.58,.754,.58,.259,.544,.259,.309,.581,.309,.597,.684,.597]],
  '7': [[.329,.264,.671,.264,.671,.282,.557,.436,.485,.581,.448,.743]],
  L: [[.372,.26,.372,.738,.667,.738]],
  E: [[.663,.26,.345,.26,.345,.74,.663,.74],[.344,.488,.61,.488]],
  A: [[.288,.746,.474,.259,.52,.259,.71,.746],[.37,.59,.626,.59]],
  G: [[.668,.361,.61,.295,.531,.26,.436,.267,.361,.314,.311,.413,.306,.557,.35,.659,.424,.722,.512,.741,.6,.719,.679,.656,.679,.537,.547,.537]],
  SIR: [[.36,.43,.331,.394,.282,.379,.223,.391,.201,.425,.209,.464,.241,.486,.335,.51,.365,.546,.357,.585,.311,.618,.251,.616,.202,.581],
        [.461,.385,.461,.615],
        [.573,.615,.573,.385,.702,.385,.747,.407,.753,.445,.73,.481,.701,.495,.573,.495],
        [.696,.495,.747,.53,.764,.615]]
}

const bullets=new Map()
function routePattern(route,line,led) {
  const key=route+(led?' LED':'')
  if(bullets.has(key))return bullets.get(key)
  const size=256, mask=new Uint8Array(size*size), color=led?0xff3626:0xffffff
  const radius2=route==='SIR' ? .00086 : .00245
  for(const path of routesInk[route]){
    for(let j=2;j<path.length;j+=2){
      const a=path[j-2], b=path[j-1], dx=path[j]-a, dy=path[j+1]-b
      for(let y=0;y<size;y++)for(let x=0;x<size;x++){
        const u=x/size-a,v=y/size-b
        const t=Math.min(1,Math.max(0,(u*dx+v*dy)/(dx*dx+dy*dy)))
        if((u-dx*t)**2+(v-dy*t)**2<radius2)mask[y*size+x]=1
      }
    }
  }
  const pattern=(u,v,bg=0x090f17)=>{
    const r=(u-.5)**2+(v-.5)**2
    if(r>.226)return bg
    const marked=mask[(v*size|0)*size+(u*size|0)]
    if(!led)return marked?color:line
    return marked||r>.19?color:0x0f0d10
  }
  bullets.set(key,pattern)
  return pattern
}

function testPattern(name,code,carNumber=routes[code][3]) {
  const [route,dest,line]=routes[code]
  const older=(code==='R46'||code.startsWith('R6')), newest=code.startsWith('R211')
  const ledRing=!older&&!newest
  const card=older&&name.startsWith('display_door')
  const aisle=name.startsWith('display_aisle')
  const lit=0xff3823
  const dark=0x090f17, white=0xf8fcff
  if(name.startsWith('sign_front_route')||name.startsWith('sign_end_route'))return routePattern(route,line,ledRing)
  const side=name.startsWith('sign_side_destination'), strip=name.startsWith('strip_map')
  const bullet=side||strip?routePattern(route,line,side&&ledRing):null
  const offset=strip ? .42 : side ? .25 : 0
  const light=card || (strip&&!newest)
  const number=name.startsWith('sign_car_number')
  const service='32D4AE'.includes(route) ? 'EXP' : 'LCL'
  const message=number ? String(carNumber) : name.startsWith('sign_front_service') ? service : dest
  const width=.89, height=message.length>9 ? .35 : .55
  return (u,v)=>{
    if(bullet && u<offset)return bullet(u/offset,(v-.5)*1.17+.5,light?white:dark)
    u=(u-offset)/(1-offset)
    const x=Math.floor(((u-.5)/width+.5)*(6*message.length-1))
    const y=Math.floor(((v-.5)/height+.5)*7)
    if(x>=0 && y>=0 && y<7) {
      const ch=message[x/6|0]
      if(ch && ch!==' ' && (glyphs[parseInt(ch,36)][x%6] & (1<<y)))
        return light ? dark : number||newest||older ? white :
          aisle ? newest ? 0xbfe8ff : lit : 0xffc962
    }
    if(light)return white
    return dark
  }
}

const kinds=['paint','steel','chrome','light','rubber','floor','glass','sign','gel']
const reflectance=[.095,.64,1,0,0,.32,0,0,.27]
const rgb=(r,g,b)=>r<<16|g<<8|b
const clamp=x=>Math.max(0,Math.min(1,x))
// Optional project sheets and review artwork. Keep the GLBs usable in
// isolation. A missing sheet leaves that insert at its unprinted color.
async function sheet(path,ledPitch=0) {
  const bytes=await readFile(path).catch(error=>{
    if(error.code!=='ENOENT')throw error
  })
  if(!bytes)return null
  const {width,height,data}=decode(bytes).image
  // Distant dot matrices are smaller than a preview pixel. Sample lit
  // cells instead of aliasing the review sheets' two-pixel grid lines.
  const texel=(u,size)=>{
    const x=Math.round(clamp(u)*(size-1))
    return ledPitch?Math.min(size-1,x+Math.max(0,2-x%ledPitch)):x
  }
  return (u,v)=>{
    const i=4*(texel(v,height)*width+texel(u,width))
    return rgb(data[i],data[i+1],data[i+2])
  }
}
const cards={
  ad_cove:await sheet('public/art/car-ads.png'),
  ad_poster:await sheet('public/art/posters.png'),
  rider_map:await sheet(join(signs,'rider_map.png')),
  smee_placards:await sheet(join(signs,'smee_placards.png')),
  door:await sheet(join(signs,'door_notices.png'))
}
cards.storm_notices=cards.door
cards.rider_map_screen=cards.rider_map
for(const name of ['ad_cove_wide','ad_screen','ad_screen_wide','ad_screen_poster','rider_art','rider_art_short','end_decals'])
  cards[name]=await sheet(join(signs,name+'.png'))
const digits=await sheet(join(signs,'car_digits.png'))
function plate(code,serial){
  if(!digits)return testPattern('sign_car_number',code,serial)
  const number=String(serial)
  return (u,v)=>{
    const x=5*(u-.5)+number.length/2
    if(x<0||x>=number.length)return 0x0b1016
    const i=Math.floor(x)
    return digits((Number(number[i])+x-i)/10,v)
  }
}
function hash(i) {
  const seed=Math.imul(i,2654435761)
  return Math.imul(seed^(seed>>>16),2246822519)>>>26
}
const channel=x=>Math.min(255,Math.round(255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055)))

// Perspective-correct Z buffer with a separate transparent pass for windows.
function render(scene,code,eye,aim,fov,inside,length,open,aspect,track) {
  const width=Number(process.env.TRAIN_PREVIEW_WIDTH || 1280)
  if(!Number.isInteger(width)||width<=0) throw Error('TRAIN_PREVIEW_WIDTH must be a positive integer')
  const height=Math.round(width/aspect)
  const w=2*width, h=2*height, n=w*h
  const cam=new PerspectiveCamera(fov,w/h,.03,100)
  cam.position.fromArray(eye)
  cam.lookAt(...aim)
  cam.updateMatrixWorld()
  const focus=cam.projectionMatrix.elements[5]*h*.5
  const rot=cam.matrixWorld.elements
  const z=new Float32Array(n), glass=new Float32Array(n)
  const normals=new Int8Array(n*3), colors=new Uint32Array(n), surface=new Uint8Array(n)
  const roughness=new Uint8Array(n)
  const near=.035
  const project=p=>{
    p.iz=1/p.d
    p.sx=w*.5+focus*p.x*p.iz
    p.sy=h*.5-focus*p.y*p.iz
    return p
  }
  function intersect(a,b) {
    const t=(near-a.d)/(b.d-a.d)
    const q={d:near}
    for(const key of ['x','y','u','v','nx','ny','nz','r','g','b']) q[key]=a[key]+t*(b[key]-a[key])
    return project(q)
  }
  function raster(a,b,c,override,kind,pattern,material) {
    const left=Math.max(0,Math.ceil(Math.min(a.sx,b.sx,c.sx)))
    const right=Math.min(w-1,Math.max(a.sx,b.sx,c.sx))
    const top=Math.max(0,Math.ceil(Math.min(a.sy,b.sy,c.sy)))
    const bottom=Math.min(h-1,Math.max(a.sy,b.sy,c.sy))
    if(right<left || bottom<top) return
    const bx=b.sx-a.sx, by=b.sy-a.sy, cx=c.sx-a.sx, cy=c.sy-a.sy
    const det=bx*cy-cx*by
    if(Math.abs(det)<1e-7) return
    const dx1=cy/det, dx2=-by/det
    const map=material.map?.image
    const normalMap=material.normalMap?.image.data
    const rough=material.roughnessMap?.image.data
    // Interpolate baked shading on the cast ends in linear light, using
    // the same perspective weights as the normals. Flat-coloured trim and
    // sign artwork still need only one colour conversion per triangle.
    const gradient=override==null&&!pattern&&
      (a.r!==b.r||a.r!==c.r||a.g!==b.g||a.g!==c.g||a.b!==b.b||a.b!==c.b)
    const base=override??rgb(channel(a.r),channel(a.g),channel(a.b))
    for(let y=top;y<=bottom;y++) {
      let s=(left-a.sx)*dx1-(y-a.sy)*cx/det
      let t=(left-a.sx)*dx2+(y-a.sy)*bx/det
      for(let x=left;x<=right;x++,s+=dx1,t+=dx2) {
        if(s<0||t<0||s+t>1) continue
        const i=y*w+x
        const r0=(1-s-t)*a.iz,r1=s*b.iz,r2=t*c.iz
        const depth=r0+r1+r2
        if(depth<=z[i]) continue
        if(kind===6) { if(depth>glass[i])glass[i]=depth; continue }
        z[i]=depth
        surface[i]=kind
        let nx=(r0*a.nx+r1*b.nx+r2*c.nx)/depth
        let ny=(r0*a.ny+r1*b.ny+r2*c.ny)/depth
        let nz=(r0*a.nz+r1*b.nz+r2*c.nz)/depth
        let color=gradient ? rgb(channel((r0*a.r+r1*b.r+r2*c.r)/depth),
                                 channel((r0*a.g+r1*b.g+r2*c.g)/depth),
                                 channel((r0*a.b+r1*b.b+r2*c.b)/depth)) : base
        if(pattern||map){
          const u=(r0*a.u+r1*b.u+r2*c.u)/depth
          const v=(r0*a.v+r1*b.v+r2*c.v)/depth
          if(pattern)color=pattern(u,v)
          else {
            const tx=Math.floor((u-Math.floor(u))*map.width)
            const ty=Math.floor((v-Math.floor(v))*map.height)
            const j=4*(ty*map.width+tx)
            color=rgb((color>>16)*map.data[j]/255,((color>>8)&255)*map.data[j+1]/255,(color&255)*map.data[j+2]/255)
            roughness[i]=rough[j+1]
            // Approximate the tangent basis of the box projection used in
            // nyc/textures.py. Preserve the smoothed normal on curved trim.
            const du=(normalMap[j]-127.5)/127.5, dv=(normalMap[j+1]-127.5)/127.5
            if(Math.abs(ny)>=Math.max(Math.abs(nx),Math.abs(nz))) { nz+=du;nx+=dv }
            else if(Math.abs(nx)>=Math.abs(nz)) { nz+=du;ny-=dv }
            else { nx+=du;ny-=dv }
            const scale=1/Math.sqrt(nx*nx+ny*ny+nz*nz)
            nx*=scale;ny*=scale;nz*=scale
          }
        }
        colors[i]=color
        normals[3*i]=nx*126
        normals[3*i+1]=ny*126
        normals[3*i+2]=nz*126
      }
    }
  }

  scene.updateMatrixWorld()
  scene.traverseVisible(o=>{
    if(!o.isMesh) return
    const a=o.geometry.attributes, indices=o.geometry.index
    const mv=cam.matrixWorldInverse.clone().multiply(o.matrixWorld)
    const position=new Vector3(), normal=new Vector3()
    const name=o.name||o.parent.name
    const sign=/^(sign_|display_door|display_aisle|display_ad|strip_map)/.test(name)
    const notice=o.parent.name.startsWith('door_') && o.material.name==='paint'
    // Embedded mta_roundel geometry supplies its own circular silhouette
    // and two paint colors. Only variable inserts receive a printed sheet.
    const panel=sign?cards[name.replace(/\d+$/,'')]:cards[name]
    const pattern=o.userData.carNumber!==undefined ? plate(code,o.userData.carNumber) :
      panel || (sign?testPattern(name,code):null)
    const kind=sign||name.startsWith('ad_screen')||name==='rider_map_screen'?7:Math.max(0,kinds.indexOf(o.material.name))
    const m=o.material.color,v=a.color
    let color=v?null:m.getHex()
    if(o.userData.inactiveHead)color=0x433e38
    if(name.startsWith('indicator_inner_'))color=open&&name.endsWith('_L')?0x3cff81:0x2f3436
    const points=[]
    for(let i=0;i<a.position.count;i++) {
      position.fromBufferAttribute(a.position,i).applyMatrix4(mv)
      normal.fromBufferAttribute(a.normal,i).transformDirection(o.matrixWorld)
      const p={x:position.x,y:position.y,d:-position.z,
        r:m.r*(v?.getX(i)??1),g:m.g*(v?.getY(i)??1),b:m.b*(v?.getZ(i)??1),
        nx:normal.x,ny:normal.y,nz:normal.z,u:a.uv?.getX(i)||0,v:a.uv?.getY(i)||0}
      if(p.d>=near) project(p)
      points.push(p)
    }
    const count=indices?.count??points.length
    for(let i=0;i<count;i+=3) {
      const j=indices?indices.getX(i):i
      const A=points[j],B=points[indices?indices.getX(i+1):i+1],C=points[indices?indices.getX(i+2):i+2]
      if(A.d<near&&B.d<near&&C.d<near)continue
      const art=notice && A.u>0 ? cards.door : pattern
      if(A.d>=near && B.d>=near && C.d>=near) {raster(A,B,C,color,kind,art,o.material);continue}
      const poly=[]
      let prev=C
      for(const p of [A,B,C]) {
        if((prev.d>=near)!==(p.d>=near))poly.push(intersect(prev,p))
        if(p.d>=near)poly.push(p)
        prev=p
      }
      if(poly.length>=3)raster(poly[0],poly[1],poly[2],color,kind,art,o.material)
      if(poly.length===4)raster(poly[0],poly[2],poly[3],color,kind,art,o.material)
    }
  })

  // Evaluate occlusion once per output pixel. Randomized sampling and
  // a depth-aware filter keep soft contact shadows on the correct surfaces.
  const taps=Array.from({length:64},(_,j)=>
    Array.from({length:18},(_,k)=>{
      const r=.009+.60*((k+.5)/18)**2, angle=k*2.4+j*.098
      return [r*Math.cos(angle),r*Math.sin(angle)]
    }))
  const shadow=new Float32Array(width*height)
  const ambient=new Float32Array(width*height)
  for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2) {
    const i=y*w+x, iz=z[i]
    if(!iz)continue
    const nx=normals[i*3]/126,ny=normals[i*3+1]/126,nz=normals[i*3+2]/126
    const ox=nx*rot[0]+ny*rot[1]+nz*rot[2], oy=nx*rot[4]+ny*rot[5]+nz*rot[6]
    const oz=nx*rot[8]+ny*rot[9]+nz*rot[10]
    const nd=(ox*(x-w*.5)+oy*(h*.5-y))/focus-oz
    const sign=nd>0?-1:1
    const radius=Math.min(540,focus*iz)
    const offsets=taps[hash(i)]
    let ao=0
    for(let k=0;k<offsets.length;k++){
      const dx=Math.round(radius*offsets[k][0]),dy=Math.round(radius*offsets[k][1])
      if(x+dx<0||x+dx>=w||y+dy<0||y+dy>=h)continue
      const q=z[i+dx+w*dy]
      if(!q)continue
      const dz=1/q-1/iz
      if(Math.abs(dz)>.54)continue
      const sx=dx/(q*focus), sy=dy/(q*focus)
      const length2=dz*dz+sx*sx+sy*sy
      const facing=sign*(ox*sx-oy*sy+nd*dz)-.001
      if(facing>0)ao+=Math.max(0,facing/Math.sqrt(.000001+length2)-.045)/(1+length2*16)
    }
    shadow[(y>>1)*width+(x>>1)]=ao
  }
  for(let y=0;y<height;y++)for(let x=0;x<width;x++) {
    const p=y*width+x, i=2*(y*w+x), iz=z[i]
    if(!iz)continue
    let sum=0,weight=0
    for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++) {
      if(x+dx<0 || x+dx>=width || y+dy<0 || y+dy>=height)continue
      const delta=z[i+2*(dx+dy*w)]-iz
      if(Math.abs(delta)>.024*iz*iz)continue
      const mix=1/(2+dx*dx+dy*dy)
      sum+=shadow[p+dx+dy*width]*mix
      weight+=mix
    }
    ambient[p]=1/(1+.19*sum/weight)
  }
  // The CPU proof shades in display space. Convert the same linear
  // per-car tint and relative wash used in Three.js to RGB multipliers.
  const profile=lighting[code]
  const wash=profile.tint.map(channel=>Math.pow(channel*profile.bounce,.38))
  const lens=profile.tint.map(channel=>Math.pow(channel*profile.lens,.45))
  const output=Buffer.alloc((width*3+1)*height)
  const samples=new Uint16Array(width*3)
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const i=y*w+x
    const u=(x-w*.5)/focus, v=(h*.5-y)/focus
    const rx=rot[0]*u+rot[4]*v-rot[8]
    const ry=rot[1]*u+rot[5]*v-rot[9]
    const rz=rot[2]*u+rot[6]*v-rot[10]
    const iz=z[i]
    let red,green,blue
    if(!iz) {
      const t=(-.042-eye[1])/ry
      const gx=eye[0]+t*rx,gz=eye[2]+t*rz
      let value=inside?190+64*ry:199+38*y/h+5*(x/w-.5)
      if(t>0 && !inside) {
        const offset=track?.radius ? Math.hypot(gx-track.origin,gz)-Math.abs(track.radius) : gx
        const dx=Math.max(0,Math.abs(offset)-1.05)
        const dz=Math.max(0,Math.abs(gz)-length*.5+.27)
        value-=86*Math.exp(-1.7*(dx*dx+dz*dz))
        const rail=Math.abs(Math.abs(offset)-.755)
        if(rail<.05) value=(rail<.033?156:82)+Math.min(55,t*1.35)
      }
      red=value-12;green=value-3;blue=value+6
    } else {
      const depth=1/iz, kind=surface[i], color=colors[i]
      let nx=normals[i*3]/126,ny=normals[i*3+1]/126,nz=normals[i*3+2]/126
      const dot=rx*nx+ry*ny+rz*nz
      if(dot>0){nx=-nx;ny=-ny;nz=-nz}
      const nd=Math.abs(dot)
      const worldY=eye[1]+depth*ry
      const occlusion=ambient[(y>>1)*width+(x>>1)]||1
      const ratio=1/Math.sqrt(1+u*u+v*v)
      const reflectY=(ry+2*nd*ny)*ratio
      const reflectX=(rx+2*nd*nx)*ratio
      const metal=reflectance[kind]*(roughness[i]?1+(180-roughness[i])*.003:1)
      const window=clamp(1-Math.abs(reflectY-.18)*6)
      const box=clamp(1-Math.abs(reflectX+.56)*7)
      const rim=(1-clamp(nd*ratio))**3
      const shade=inside ? .91+ny*.105+.053*nx : .925+ny*.135-.025*nx-.075*nz
      const bounce=inside ? .91+clamp((worldY-1.1)*.45)*.13 : clamp(worldY-.08)*.35+.65
      const linear=kind===7?1:kind===3?1.16:occlusion*bounce*(shade+
        metal*(reflectY*.33+window*.33+box*.27-.22))
      const spec=metal*(8+55*rim+window*29+box*24)*occlusion*bounce
      red=(color>>16)*linear+spec*.87
      green=(color>>8&255)*linear+spec*.99
      blue=(color&255)*linear+spec*1.12
      if(inside&&kind!==7){
        const gain=kind===3?lens:wash
        red*=gain[0];green*=gain[1];blue*=gain[2]
      }
    }
    if(glass[i]>iz) {
      const stripe=clamp(1-Math.abs(ry-.09)*15)
      const shine=inside ? .16 : .18+stripe*.16
      red=red*(1-shine)*.76+shine*128
      green=green*(1-shine)*.835+shine*167
      blue=blue*(1-shine)*.875+shine*182
    }
    const p=3*(x>>1)
    samples[p]+=Math.min(255,Math.max(0,red))
    samples[p+1]+=Math.min(255,Math.max(0,green))
    samples[p+2]+=Math.min(255,Math.max(0,blue))
    if(x===w-1 && y%2) {
      const start=(y>>1)*(3*width+1)+1
      for(let j=0;j<samples.length;j++) output[start+j]=(samples[j]+2)>>2
      samples.fill(0)
    }
  }
  return png(width,height,output)
}

async function load(file) {
  const bytes=await readFile(join(models,file))
  const {scene}=await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
  return scene
}

async function preview(code,files) {
  const cab=await load(files.cab), coach=await load(files.coach)
  for(const key of ['rider_guide','rider_notices','strip_map','display_door','display_aisle',
                    'display_ad','sign_front_route','sign_front_destination','sign_side_destination','sign_car_number',
                    'cab_screen','cab_speed','cab_velocity','cab_systems','ntt_cab_labels','ntt_placards','sign_end_route','sign_side_destination_in']){
    const matrix=/^R1(42A?|88|43|60[AB]?|79)$/.test(code)&&(key==='sign_front_route'||key==='sign_side_destination')
    const grid=(matrix||code==='R46'||code.startsWith('R6')||code.startsWith('R211')) ? 0 :
      key==='sign_front_route'&&!code.startsWith('R211') ? 12 :
      key==='display_aisle'||key.startsWith('sign_')&&key!=='sign_car_number' ? 8 : 0
    cards[key]=await sheet(join(signs,`${code}-${key}.png`),grid)
  }
  const {length:L, floor:F, width:W, doors, doorWidth}=cab.userData
  const end=L*.5, driver=W*.5-.51
  async function shot(name,scene,eye,target,fov,inside=false,open=false,aspect=16/9,track) {
    if(!selected(name))return
    const path=join(directory,code+'-'+name+'.png')
    await writeFile(path,render(scene,code,eye,target,fov,inside,L,open,aspect,track))
    console.log(path)
  }
  await shot('front',cab,[.04,1.85,-end-6.52],[0,1.85,-end],34)
  await shot('exterior',cab,[-5.05,2.78,-end-5.48],[0,1.66,-end+3.68],33)
  await shot('interior',coach,[.12,F+1.31,end-.72],[0,F+1.06,end-6.3],72,true)
  await shot('cab',cab,[driver,F+1.46,-end+1.04],[driver,F+.78,-end+.12],69,true)
  await shot('coach',coach,[-L*.85,3.4,-L*.2],[0,1.80,-L*.04],43)
  await shot('doorway',cab,[-W*.5-3.85,F+1.05,doors[0]],[-W*.5,F+1.05,doors[0]],36)
  // Optional close-ups on the outside of a 12° curve. Keep a separate
  // root for each GLB, as the simulator rotates the model inside the car.
  const smee=/^R(46|62A?|68A?)$/.test(code)
  if(views && code!=='R211T' && (selected('curve')||selected('curve-cabs'))){
    const {coupledPair,couplingPose,railPath}=await import('../fleet-study/curve.mjs')
    const {bindTrucks}=await import('../../src/train/trucks.ts')
    const {carLayout,carNumber,getTrainSpec}=await import('../../src/train/fleet.ts')
    const {createR211Guards,createR160Guards,createIrtGuards}=await import('../../src/train/r160-guards.ts')
    const {createSmeeGuards}=await import('../../src/train/smee-guards.ts')
    const spec=getTrainSpec(({R142:'Y',R142A:'N',R188:'T',R143:'I',R160:'E',R211A:'A',R211S:'S',R62:'H',R62A:'Mb',R68:'Z'})[code]??code)
    const track=couplingPose(spec,12)
    for(const name of ['curve','curve-cabs']){
      const driving=name==='curve-cabs'
      if(!selected(name)||(driving&&spec.count<8))continue
      const consist=Array.from({length:spec.count},(_,i)=>carLayout(spec,i))
      const indices=coupledPair(consist,driving?0:1)
      const layout=indices.map(i=>consist[i])
      const cars=track.cars.map(({x,z,yaw},i)=>{
        const model=(driving?cab:coach).clone()
        if(layout[i].reversed)model.rotation.y=Math.PI
        model.traverse(o=>{
          if(o.name.startsWith('sign_car_number'))o.userData.carNumber=carNumber(spec,indices[i])
          if(!code.startsWith('R62')&&o.name.startsWith('sign_front_'))o.visible=false
          if(o.name==='lamp_head')o.userData.inactiveHead=true
        })
        const car=new Group().add(model)
        car.rotation.y=yaw
        car.position.set(x,0,z)
        return car
      })
      const pair=new Group().add(...cars)
      const locate=bindTrucks(cars,layout),rail=railPath(track.origin,track.radius)
      track.cars.forEach(({yaw},i)=>locate(i,-yaw*track.radius,rail))
      const makeGuards=smee?createSmeeGuards:code.startsWith('R211')?createR211Guards:
        spec.coachLeft?createIrtGuards:createR160Guards
      const guards=makeGuards(cars,layout,spec)
      guards.update()
      await shot(name,pair,[-6.3,2.74,1.1],[-1.29,1.88,0],42,false,false,16/9,track)
      guards.dispose()
    }
  }
  if(code.startsWith('R160')){
    const pole=(coach.userData.doors.at(-1)+coach.userData.doors.at(-2))/2
    const split=code==='R160'
    await shot('hvac',coach,[split?-.268:-.143,F+1.575,pole+(split?.026:-.032)],
      [-.08,F+1.79,end-.22],84,true)
  }
  {
    await shot('bonnet',cab,[3.72,1.64,-end-4.33],[0,1.93,-end+.91],35)
    await shot('roof',cab,[-6.4,7.83,-end-5.2],[0,2.32,-end+4.80],42)
    await shot('end',coach,[4.17,2.39,end+4.9],[0,1.83,end-2.32],38)
    await shot('saloon',cab,[-.64,F+1.23,doors[0]],[.08,F+1.20,doors[0]+3.85],72,true)
    // Look up at the aisle display and the return grille beyond it.
    const z=doors.at(-1)-doorWidth/2-.22
    if(!code.startsWith('R160'))await shot('hvac',cab,[.52,F+1.32,z-1],[.03,F+2.05,z+.31],50,true)
  }
  for(const obj of cab.children) {
    const match=/^door_L\d+_([ab])$/.exec(obj.name)
    if(match) obj.position.z+=(match[1]==='a'?-1:1)*doorWidth*.5
  }
  const center=doors[1]
  await shot('jamb',cab,[.69,F+1.14,center],[-W*.5,F+1.04,center],64,true,true)
  await shot('open',cab,[-W*.5-2.88,F+1.35,center-.79],[-W*.5,F+1.08,center],53,false,true)
  if(code==='R211A'||code==='R211S'){
    // Look through the center loop at L7/L8, then step past the loop
    // to see the ledge in profile and the pair flanking the end door.
    const z=doors.at(-1)
    await shot('perch',cab,[W*.5-.15,F+1.33,z],[-W*.5,F+1.33,z],79,true,true,1)
    await shot('perch-detail',cab,[.15,F+1.30,z+.34],[-W*.5+.22,F+.94,z+1.37],66,true,true,1)
    await shot('perch-pair',cab,[0,F+1.17,z+.16],[0,F+.90,end],102,true,true)
    if(selected('coupled')){
      // Place both coaches at the simulation pitch. Use the same steel
      // lines as the moving train so each one meets the two end fittings.
      const {createR211Guards}=await import('../../src/train/r160-guards.ts')
      const pair=new Group(),next=coach.clone()
      coach.position.z=-end
      next.position.z=end
      pair.add(coach,next)
      for(const leaf of ['a','b']){
        coach.getObjectByName('door_L'+doors.length+'_'+leaf).position.z+=(leaf==='a'?-1:1)*doorWidth*.5
      }
      const layout=pair.children.map(()=>({cab:false,reversed:false}))
      const guards=createR211Guards(pair.children,layout,{series:code,length:L,floor:F})
      guards.update()
      await shot('coupled',pair,[-W*.5-4.9,F+1.05,.86],[-W*.5+.19,F+.87,0],35)
      guards.dispose()
    }
  }
  if(code==='R211T') {
    const next=coach.clone()
    next.position.z=L
    coach.add(next)
    await shot('gangway',coach,[.21,F+1.47,end-2.35],[0,F+1.12,end+3.21],72,true)
  }
}

await mkdir(directory,{recursive:true})
const manifest=JSON.parse(await readFile(join(models,'manifest.json'),'utf8'))
for(const code of requested.length?requested:Object.keys(manifest)) {
  if(!manifest[code])throw Error('No model pair for '+code)
  await preview(code,manifest[code])
}
