import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {Box3, Raycaster, Vector3} from 'three'
import {GLTFLoader} from '../scripts/train/headless-load.mjs'

const dir=process.env.TRAIN_MODELS ? pathToFileURL(process.env.TRAIN_MODELS+'/')
  : new URL('../public/models/trains/',import.meta.url)
const files=JSON.parse(await readFile(new URL('manifest.json',dir),'utf8'))
const irt=[-4.53,.43,5.39],irtLeft=[-5.39,-.43,4.53]
const short=[-4.7879,.0127,4.8133],standard=[-6.9,-2.3,2.3,6.9]
const techCab=[-6.02,-1.73,2.56,6.85],techCoach=[-6.735,-2.245,2.245,6.735]
// Independent fixtures from the NYCT plates and the photo fits in DIMENSIONS.md.
// Pitch, body width, threshold width, roof, floor, opening, cab row, optional coach row.
const specs={
  R62:[15.6464,2.621,2.704,3.623,1.111,1.27,short],
  R46:[22.86,2.972,3.048,3.696,1.156,1.27,[-7.86765,-2.3241,3.21945,8.763]],
  R68:[22.86,2.972,3.048,3.696,1.156,1.27,[-8.315325,-2.771775,2.771775,8.315325]],
  R142:[15.6464,2.68,2.68,3.623,1.137,1.372,irt],
  R142A:[15.6464,2.621,2.677,3.623,1.137,1.372,irt],
  R143:[18.4404,2.979,3.048,3.665,1.157,1.27,techCab,techCoach],
  R160:[18.4404,2.979,3.048,3.665,1.156,1.27,techCab,techCoach],
  R179:[18.44,3.011,3.011,3.665,1.138,1.27,techCab,standard],
  R211A:[18.35,3.048,3.048,3.658,1.146,1.473,[-6.405,-1.97,2.465,6.90],standard]
}
specs.R62A=specs.R62
specs.R68A=specs.R68
specs.R188=specs.R142A
specs.R160A=specs.R160B=specs.R160
specs.R211T=specs.R211S=specs.R211A
const profiles={
  R46:[.755,.078],R68:[.750,.081],R68A:[.750,.081],R143:[.740,.080],
  R160:[.740,.081],R160A:[.740,.081],R160B:[.740,.081],R179:[.735,.083],
  R211A:[.750,.094],R211T:[.750,.094],R211S:[.750,.094]
}
const ratios={sign_front_route:1,sign_front_service:4/3,sign_front_destination:4,
  sign_side_destination:4,sign_car_number:2.5,display_door:6,strip_map:2,display_aisle:6,display_ad:5}
function close(a,b) {
  assert.ok(Math.abs(a-b)<1e-5,`${a} expected near ${b}`)
}

function checkOpenDoorway(scene,s,z,height) {
  const {width,doorWidth,floor,code}=scene.userData
  const inward=new Vector3(-s,0,0)
  const blocked=(offset,h)=>new Raycaster(new Vector3(s*(width/2+.1),floor+h,z+offset),
    inward,0,.365).intersectObject(scene).length>0
  const label=`${code} side ${s} doorway at ${z}`
  assert.ok(!blocked(0,height-.035),`${label} obstructed under header`)
  for(const edge of [-1,1]){
    // Probe either side of the curved boundary, clear of the sill tracks.
    const at=(inset,h)=>blocked(edge*(doorWidth/2-inset),h)
    assert.ok(at(.020,height-.020)&&!at(.060,height-.060),`${label} upper corner ${edge}`)
    assert.ok(at(.004,.009)&&!at(.030,.009),`${label} sill corner ${edge}`)
  }
}

function checkR160Aisle(scene) {
  const {floor,doors,variant,width}=scene.userData
  // A fixed divider rises from the centre of each bench. Check both
  // runs of rail either side of the divider and the space below them.
  const rail=width/2-.581
  const bays=doors.slice(1).map((right,i)=>(right+doors[i])/2)
  for(const z of bays)for(const x of [-rail,rail])for(const dz of [-.7,.7]){
    const up=new Raycaster(new Vector3(x,floor+1.55,z+dz),new Vector3(0,1,0),0,.46)
    const hit=up.intersectObject(scene)[0]
    assert.ok(hit&&Math.abs(hit.point.y-floor-1.943)<.004,'fixed overhead rail')
  }
  scene.getObjectByName('body').traverse(mesh=>{
    if(!mesh.isMesh)return
    const p=mesh.geometry.attributes.position
    for(let i=0;i<p.count;i++){
      const y=p.getY(i)-floor
      if(y<1.55||y>1.92||Math.abs(Math.abs(p.getX(i))-rail)>.085)continue
      for(const z of bays){
        const dz=Math.abs(p.getZ(i)-z)
        assert.ok(dz<.025||dz>1.18,'no straps over the benches')
      }
    }
  })
  const screens=scene.children.filter(o=>o.name.startsWith('display_aisle'))
  assert.equal(screens.length,2)
  for(const side of [-1,1]){
    const screen=screens.find(o=>o.position.z*side>0)
    assert.ok(screen,'one display at each end')
    const p=screen.position,{position,normal}=screen.geometry.attributes
    close(p.x,0)
    close(p.y-floor,2.0833)
    close(p.z*side,5.1942)
    close(normal.getZ(0),-side)
    close(Math.abs(position.getX(1)-position.getX(0)),.768)
    close(position.getY(2)-position.getY(1),.082)
    checkVisibility(scene,screen)

    // A physical back closes the recess even with the GLB's double-sided
    // insert. The live screen sits behind the face of the HVAC housing.
    const end=new Vector3(0,0,side)
    const behind=p.clone().addScaledVector(end,.10)
    const rear=new Raycaster(behind,end.clone().negate(),0,.10).intersectObject(scene)[0]
    assert.ok(rear&&rear.object!==screen&&!rear.object.material.transparent,'opaque backing behind the display')
    close(rear.distance,.096)
    const jamb=side<0?doors[0]:doors.at(-1)
    const endPanel=side<0&&variant==='cab'?2.42:3.16
    for(const x of [-.40,.40]){
      const eye=new Vector3(x,p.y,p.z-side*.20)
      const rim=new Raycaster(eye,end,0,.20).intersectObject(scene)[0]
      close(rim.distance,.196)
      const ceilingAt=d=>{
        const origin=new Vector3(x,floor+1.87,p.z+side*d)
        return new Raycaster(origin,new Vector3(0,1,0),0,.35).intersectObject(scene)[0]?.point.y-floor
      }
      assert.ok(ceilingAt(-.18)>2.133,'high liner before each HVAC bay')
      for(const d of [.006,.082,.64,.80,1.62,2.12,endPanel]){
        assert.ok(Math.abs(ceilingAt(d)-2.0193)<.003,'continuous lowered soffit behind the display')
      }
      // The return grille follows the asymmetric doorway row of the cab.
      const grille=ceilingAt(Math.abs(jamb-p.z)-.46)
      assert.ok(grille>2.022&&grille<2.040,'recessed air return above the end doorway')
    }
  }
}

function checkR160Route(scene,sign) {
  const {floor,length}=scene.userData
  const {position,uv,normal}=sign.geometry.attributes
  const center=floor+2.258
  // The brow rises 32 mm out of the vertical storm lintel. The glass
  // must share that surface across its full width, down to the lower lip.
  const surface=(x,y)=>{
    const t=Math.min(1,Math.max(0,(y-floor-2.033)/.265))
    return -length/2+.225-.032*t*t*(3-2*t)*(1-(x/.509)**2)
  }
  close(sign.position.y,center)
  close(sign.position.z,surface(0,center))
  assert.ok(position.count>4)
  for(let i=0;i<position.count;i++){
    const p=new Vector3().fromBufferAttribute(position,i).add(sign.position)
    close(p.z,surface(p.x,p.y))
    assert.ok(normal.getZ(i)<-.97)
    close(uv.getX(i),Math.min(1,Math.max(0,.5-p.x/.35)))
    close(uv.getY(i),.5-(p.y-center)/.35)
  }
  // Sample paint, seal and glass from the outside. A flat case or a
  // projecting trim ring would be the first intersection on these rays.
  for(const x of [-.25,-.212,-.16,0,.16,.212,.25])for(const dy of [-.16,0,.16]){
    const y=center+dy,z=surface(x,y)
    const ray=new Raycaster(new Vector3(x,y,z-.12),new Vector3(0,0,1),0,.16)
    const hits=ray.intersectObject(scene)
    const gap=hits[0].point.z-z
    assert.ok(gap>-.0005&&gap<.002,`route lens seam at ${x},${dy} offset ${gap}`)
    if(Math.abs(x)<=.16){
      assert.equal(hits[0].object,sign)
      const backing=hits.find(h=>h.object!==sign)
      assert.ok(backing&&!backing.object.material.transparent,'dark backing for an inactive cab')
      close(backing.point.z-hits[0].point.z,.006)
    }
  }
}

// Measure each quarter light from the flat face of its cabin surround.
// On a raked end an axial distance alone would overstate the wall depth.
function checkEndWindows(scene,end) {
  const {code,length,floor}=scene.userData
  const irtEnd=['R142','R142A','R188'].includes(code)
  const flat=code.startsWith('R211')
  const rake=flat?0:irtEnd?.198:.214
  const jamb=flat?.58:irtEnd?(code==='R142'?1.049:1.040)
    :code==='R143'?1.173:code==='R179'?1.196:1.184
  for(const side of [-1,1]){
    const at=(x,material)=>{
      const eye=new Vector3(side*x,floor+1.34,end*(length/2-.65))
      const hit=new Raycaster(eye,new Vector3(0,0,end),0,.65).intersectObject(scene)[0]
      assert.equal(hit?.object.material.name,material,`${code} end ${end} at ${side*x}`)
      return hit.point
    }
    const normal=new Vector3(side*rake,0,end).normalize()
    const depth=at(.82,'glass').sub(at(jamb,'steel')).dot(normal)
    close(depth,3*.0254)
    if(flat){
      at(.662,'steel')
      at(.677,'rubber')
    }
  }
}

function checkR160(scene,cab) {
  const {length,floor,height}=scene.userData
  checkR160Aisle(scene)
  const face=(x,y,end=-1)=>new Raycaster(new Vector3(x,floor+y,end*(length/2+.1)),
    new Vector3(0,0,-end),0,.8).intersectObject(scene)
  const setback=(x,y,end=-1)=>length/2-Math.abs(face(x,y,end)[0].point.z)
  // Only the rib tips share the 3½-inch clearance on the NYCT elevation.
  // Check the steel, glass and rotating coupler separately on both ends.
  for(const end of [-1,1]){
    close(setback(0,-.006,end),.04445)
    close(setback(0,.643-floor,end),0)
    assert.ok(setback(1.40,-.006,end)>.34)
    const corner=setback(1.42,.53,end)
    assert.ok(corner>.48&&corner<.62)
    const leading=cab&&end===-1
    close(setback(.10,.56,end),leading?.384:.260)
    if(!leading){
      const light=face(.82,1.34,end)[0]
      assert.equal(light.object.material.name,'glass')
      // The wing starts 26 mm proud of the door. Follow its rake from
      // the jamb to the probe, including the 10 mm outer glazing step.
      close(setback(.82,1.34,end),.260-.026+.010+.214*(.82-.381))
    }
  }
  if(!cab)return
  // The common inserts behind the R160 lens must never show text
  // through a lamp pocket, the windshield or the back of the fascia.
  for(const name of ['sign_front_service','sign_front_destination']){
    const insert=scene.getObjectByName(name)
    for(const origin of [new Vector3(.87,floor+1.47,-length/2+1.07),
                         new Vector3(1.9,3.5,-length/2-2.8),new Vector3(-1.9,3.5,-length/2-2.8)]){
      const aim=insert.getWorldPosition(new Vector3()).sub(origin)
      const ray=new Raycaster(origin,aim.clone().normalize(),0,aim.length()-.001)
      assert.ok(ray.intersectObject(scene).some(hit=>!hit.object.name.startsWith('sign_')&&
        !hit.object.material.transparent),name+' needs an opaque cover')
    }
  }
  // Sample clear of the three storm-door barriers and the gasket.
  close(face(-.10,.54)[0].point.z-face(-.438,.54)[0].point.z,.166)
  const pane=face(1.18,1.043)
  assert.equal(pane[0].object.material.name,'glass')
  assert.ok(pane[1].distance-pane[0].distance>.05,'console clear of outboard glass')
  assert.ok(setback(1.18,1.30)-setback(.65,1.30)>.14,'swept windshield')
  const top=x=>new Raycaster(new Vector3(x,height+.1,-length/2+.550),
    new Vector3(0,-1,0),0,.6).intersectObject(scene)[0].point.y
  const crown=top(0)
  for(const s of [-1,1]){
    // A flat chamfer can reach the same endpoints. The midspan of each
    // curved cheek must stand proud of the straight chord between them.
    const inner=setback(s*.55,.18),middle=setback(s*.95,.18),outer=setback(s*1.35,.18)
    assert.ok(outer-inner>.23&&middle<(outer+inner)/2-.028,'bow below lamps')
    assert.ok(setback(s*1.094,.546)-setback(s*.742,.421)>.09,'canted lamp seat')
    const shoulder=top(s*.8),corner=top(s*1.2)
    assert.ok(crown-shoulder>.045&&crown-shoulder<.075)
    assert.ok(shoulder-corner>.16&&shoulder-corner<.19)
    for(const [x,y,name] of [[.742,.42,'lamp_head'],[1.094,.546,'lamp_marker']]){
      // The narrow flutes sit in front of each independently lit lens.
      assert.ok(face(s*x,y).some(hit=>hit.object.name===name),name)
    }
  }
}

function checkR211(scene,cab) {
  const {width,length,floor,height}=scene.userData
  // Measure the metal and glass in the exported model. Grooves and HVAC
  // recesses follow the local crown instead of a flat reference plane.
  const depth=(x,z)=>{
    const ray=new Raycaster(new Vector3(x,height+.1,z),new Vector3(0,-1,0),0,.65)
    return height-ray.intersectObject(scene)[0].point.y
  }
  const near=(got,want,tol)=>assert.ok(Math.abs(got-want)<tol,`${got} expected within ${tol} of ${want}`)
  for(const sign of [-1,1]){
    near(depth(sign*.044,0)-depth(sign*.044,6.5),.011,.0005)
    near(depth(sign*.088,0),.0013,.0001)
    near(depth(.8,sign*6.5)-depth(.8,8.58),.032,.001)
    // Ordinates scaled independently from the supplied front elevation.
    for(const [x,h,tol] of [[0,2.512,.001],[.38,2.487,.004],[.76,2.409,.005],
                             [1.15,2.245,.015],[1.33,2.122,.025]]){
      near(height-floor-depth(sign*x,8.58),h,tol)
    }
    const wall=(y,z)=>new Raycaster(new Vector3(sign*1.8,floor+y,z),
      new Vector3(-sign,0,0),0,.6).intersectObject(scene)[0].point.x*sign
    // The fixed skin is 14 mm behind the maximum envelope. Check the
    // outward flare as well as the lean of the upper window band.
    near(wall(.05,8.58),1.482,.001)
    near(wall(.75,8.58),1.510,.001)
    near(wall(1.50,8.58),1.4395,.001)
    const step=new Raycaster(new Vector3(sign*1.52,floor+.06,scene.userData.doors[1]),
      new Vector3(0,-1,0),0,.10).intersectObject(scene)[0]
    near(step.point.y,floor,.003)
  }
  // Each inboard-facing screen closes a continuous lowered HVAC bay.
  const displays=scene.children.filter(o=>o.name.startsWith('display_aisle'))
  assert.equal(displays.length,2)
  for(const side of [-1,1]){
    const screen=displays.find(o=>side*o.position.z>0)
    const normal=new Vector3().fromBufferAttribute(screen.geometry.attributes.normal,0)
    near(normal.z,-side,.001)
    near(screen.position.y-floor,2.156,.001)
    checkVisibility(scene,screen)
    const ceilingAt=d=>{
      const eye=new Vector3(.24,floor+1.8,screen.position.z+side*d)
      const hit=new Raycaster(eye,new Vector3(0,1,0),0,.65).intersectObject(scene)[0]
      return hit.point.y-floor
    }
    near(ceilingAt(-.18),2.25,.001)
    for(const d of [.006,.25,1.58,2.14])near(ceilingAt(d),2.062,.002)
    // The recessed blades lie above the brushed access panels.
    const grille=ceilingAt(.78)
    assert.ok(grille>2.063 && grille<2.09)
  }
  if(cab){
    const windshield=x=>new Raycaster(new Vector3(x,floor+1.30,-length/2-.1),
      new Vector3(0,0,1),0,.8).intersectObject(scene).find(h=>h.object.material.name==='glass').distance
    near(windshield(1.17)-windshield(.60),.13,.004)
    const hits=new Raycaster(new Vector3(1.14,floor+1.038,-length/2-.10),
      new Vector3(0,0,1),0,.8).intersectObject(scene)
    assert.equal(hits[0]?.object.material.name,'glass','console intrudes through the swept windshield')
    assert.ok(hits[1].distance-hits[0].distance>.025,'clearance behind the driver glass')
  }
  // Test all three live panels from the operator's seat, including the corners.
  const eye=new Vector3(width/2-.51,floor+1.46,-length/2+1.04)
  for(const name of ['cab_screen','cab_speed','cab_systems']){
    const panel=scene.getObjectByName(name)
    assert.equal(!!panel,cab,name)
    if(!panel)continue
    checkSign(panel,1.6)
    for(let i=0;i<4;i++){
      const target=new Vector3().fromBufferAttribute(panel.geometry.attributes.position,i)
      panel.localToWorld(target.multiplyScalar(.94))
      const ray=new Raycaster(eye,target.sub(eye).normalize(),0,1.6)
      assert.equal(ray.intersectObject(scene)[0]?.object.name,name,`Obstructed ${name} corner ${i}`)
    }
  }
}

function checkSign(mesh,ratio) {
  const {position,uv}=mesh.geometry.attributes
  assert.equal(position.count,4)
  assert.equal(mesh.geometry.index.count,6)
  const [a,b,c,d]=[0,1,2,3].map(i=>new Vector3().fromBufferAttribute(position,i))
  assert.deepEqual([0,1,2,3].map(i=>[uv.getX(i),uv.getY(i)]),[[0,1],[1,1],[1,0],[0,0]])
  close(a.distanceTo(b)/b.distanceTo(c),ratio)
  close(a.clone().add(c).distanceTo(b.clone().add(d)),0)
  close(b.clone().sub(a).dot(d.clone().sub(a)),0)
  assert.ok(d.y>a.y)
}

function checkVisibility(scene,sign) {
  const [a,b,c]=[0,1,2].map(i=>new Vector3().fromBufferAttribute(sign.geometry.attributes.position,i))
  const right=b.clone().sub(a),up=c.clone().sub(b),out=right.clone().cross(up).normalize()
  for(const u of [-.44,0,.44])for(const v of [-.44,0,.44]){
    const eye=sign.position.clone().addScaledVector(out,.34).addScaledVector(up,v).addScaledVector(right,u)
    const ray=new Raycaster(eye,out.clone().negate(),0,.4)
    const hit=ray.intersectObject(scene).find(h=>!h.object.material.transparent)
    assert.equal(hit?.object.name,sign.name,`Obstruction on ${sign.name} at ${u},${v}`)
  }
}

function checkFace(scene,mesh,center,out) {
  // Short ray from inside the car catches a sign buried in its own case.
  const eye=center.clone().addScaledVector(out,.08)
  const hit=new Raycaster(eye,out.clone().negate(),0,.09).intersectObject(scene)[0]
  assert.ok(hit?.object===mesh,`${mesh.name} obscured by ${hit?.object.name}`)
  close(hit.distance,.08)
}

function checkCards(scene,mesh,cols,rows,ratios) {
  assert.ok(mesh?.isMesh && !mesh.material.map,'Expected a blank insert')
  const {index,attributes:{position,uv}}=mesh.geometry
  assert.equal(uv.count,position.count)
  // Door paint shares the same primitive with the untextured red pictogram.
  // Never interpolate from a decal to the (0,0) sentinel across a triangle.
  const door=mesh.parent.name.startsWith('door_')
  const mapped=[]
  for(let i=0;i<index.count;i+=3){
    const tri=[index.getX(i),index.getX(i+1),index.getX(i+2)]
    if(door && tri.every(k=>uv.getX(k)===0 && uv.getY(k)===0))continue
    mapped.push(...tri)
  }
  assert.equal(mapped.length%6,0)
  if(door)assert.ok(mapped.length<index.count)
  const counts=Array(cols*rows).fill(0)
  for(let i=0;i<mapped.length;i+=6){
    const [a,b,c,d]=[0,1,2,5].map(k=>mapped[i+k])
    const x=k=>uv.getX(k)*cols,y=k=>uv.getY(k)*rows
    const col=Math.floor(x(a)),row=Math.floor(y(a)),cell=row*cols+col
    assert.ok(col>=0 && col<cols && row>=0 && row<rows)
    assert.ok(col<x(a) && x(a)<x(b) && x(b)<col+1)
    assert.ok(row<y(d) && y(d)<y(a) && y(a)<row+1)
    assert.ok(x(b)-x(a)>.98,'UV should span the tile except for the gutter')
    close(x(a),x(d))
    close(x(b),x(c))
    close(y(a),y(b))
    close(y(c),y(d))
    const [p,q,r,s]=[a,b,c,d].map(k=>new Vector3().fromBufferAttribute(position,k).applyMatrix4(mesh.matrixWorld))
    const right=q.sub(p),up=s.sub(p),out=right.clone().cross(up).normalize()
    const center=p.lerp(r,.5)
    assert.ok(up.y>0 && out.x*center.x+out.z*center.z<0,`Mirrored or inverted ${mesh.name}`)
    // Curved cove cards span several strips. Check every strip's proportions
    // and sample the visible face once at the middle of the tile.
    const ratio=right.length()/up.length()*(y(a)-y(d))/(x(b)-x(a))
    assert.ok(Math.abs(ratio/(ratios[cell]??ratios[0])-1)<.03,`Distorted ${mesh.name}`)
    if(y(d)<=row+.5 && row+.5<y(a)){
      counts[cell]++
      checkFace(scene,mesh,center,out)
    }
  }
  return counts
}

// One sheet with three square signs and smaller, separately tiled warnings.
// Check the assigned cells and lettering fronts, including signs on glazing.
function checkEndDecals(scene,expected){
  const m=scene.getObjectByName('end_decals')
  if(!expected)return assert.equal(m,undefined)
  assert.ok(m?.isMesh)
  const {attributes:{position,uv},index}=m.geometry
  const counts={}
  for(let i=0;i<index.count;i+=6){
    const ids=[0,1,2,5].map(k=>index.getX(i+k))
    const u=(uv.getX(ids[0])+uv.getX(ids[2]))/2
    const v=(uv.getY(ids[0])+uv.getY(ids[2]))/2
    const [cols,rows]=u<.5||v<.5?[2,2]:v<.75?[2,10]:[4,4]
    const tile=Math.floor(u*cols)+Math.floor(v*rows)*cols
    assert.ok([0,1,2,13,14,15].includes(tile))
    for(const id of ids){
      assert.equal(Math.floor(uv.getX(id)*cols),Math.floor(u*cols))
      assert.equal(Math.floor(uv.getY(id)*rows),Math.floor(v*rows))
    }
    const [a,b,c,d]=ids.map(j=>new Vector3().fromBufferAttribute(position,j).applyMatrix4(m.matrixWorld))
    const w=b.sub(a),h=d.sub(a),out=w.clone().cross(h).normalize(),center=a.lerp(c,.5)
    const ratio=tile===13?5:tile===14?1.6:1
    assert.ok(Math.abs(w.length()/h.length()/ratio-1)<.03,'distorted end decal '+tile)
    assert.ok(h.y>0&&out.x*center.x+out.z*center.z<0,'end decal orientation '+tile)
    const ray=new Raycaster(center.clone().addScaledVector(out,.04),out.negate(),0,.05)
    const hit=ray.intersectObject(scene).find(h=>!h.object.material.transparent)
    assert.equal(hit?.object.name,m.name,'obstruction on end decal '+tile+' by '+hit?.object.name)
    counts[tile]=(counts[tile]??0)+1
  }
  assert.deepEqual(counts,Object.fromEntries(Object.entries(expected).filter(([,n])=>n)))
}

// Measure fixed glass in the actual wall mesh, independently of the door
// metadata. End-wall glass runs across the car and moving leaves are separate.
function checkSideWindows(scene,side,doors){
  const {width,doorWidth,code,variant,floor}=scene.userData
  const [waist,slope]=profiles[code]??[0,0]
  const angle=Math.atan(slope),cos=Math.cos(angle),sin=Math.sin(angle)
  const depth=3*.0254
  const glass=scene.getObjectByName('body').children.find(m=>m.material.name==='glass')
  const {index,attributes:{position:p,normal}}=glass.geometry
  const passengerGlass=new Box3()
  const spans=[]
  for(let i=0;i<index.count;i+=3){
    const tri=[index.getX(i),index.getX(i+1),index.getX(i+2)]
    if(tri.some(j=>side*p.getX(j)<width/2-.19))continue
    // Undo the rotation about the belt. The untrimmed inner sheet is
    // 100 mm inboard of the body datum. Include the narrow end sashes.
    for(const j of tri){
      let x=width/2+(side*p.getX(j)-width/2)*cos+(p.getY(j)-floor-waist)*sin
      // The leading edge of the R211 crew sash follows the cab shoulder.
      // Its local normal records the sweep about the 434 mm jamb line.
      if(code.startsWith('R211')&&variant==='cab'&&p.getZ(j)<doors[0]){
        const sweep=normal.getZ(j)
        x=.434+(x-.434)/Math.sqrt(1-sweep*sweep)
      }
      close(.1+x-width/2,depth)
    }
    const z=tri.map(j=>p.getZ(j))
    if(z.every(v=>v>doors[0]&&v<doors[1])){
      for(const j of tri)passengerGlass.expandByPoint(new Vector3().fromBufferAttribute(p,j))
    }
    spans.push([Math.min(...z),Math.max(...z)])
  }
  const panes=[]
  for(const [a,b] of spans.sort((a,b)=>a[0]-b[0])){
    const last=panes.at(-1)
    if(last&&a<=last[1]+.002)last[1]=Math.max(last[1],b)
    else panes.push([a,b])
  }
  const legacyEnds=/^R6[28]/.test(code)
  const staggered=variant==='coach'&&doors.length===3&&!legacyEnds
  const bays=doors.slice(1).map((_,i)=>i+1)
  if(legacyEnds||variant==='cab'||staggered&&side>0)bays.unshift(0)
  if(legacyEnds||staggered&&side<0)bays.push(doors.length)
  assert.equal(panes.length,bays.length,code+' '+variant+' side '+side)
  for(const [i,[a,b]] of panes.entries()){
    const bay=bays[i]
    // A fully open sliding leaf must park behind metal, clear of the pane.
    if(bay>0)assert.ok(a>doors[bay-1]+doorWidth)
    if(bay<doors.length)assert.ok(b<doors[bay]-doorWidth)
    if(bay===0||bay===doors.length)assert.ok(b-a>.35&&b-a<.7,'narrow sash')
    else{
      assert.ok(b-a>.8,'passenger window')
      close((a+b)/2,(doors[bay-1]+doors[bay])/2)
      // A normal ray at seated eye level reaches the glass through the well.
      // Just beside it the retainer is visible, deeper than the lining
      // but proud of the pane, even below the window-mounted signs.
      const h=1.223-waist
      const outward=new Vector3(side*cos,sin,0)
      const at=z=>new Raycaster(
        new Vector3(side*(width/2-.12*cos-h*sin),floor+waist+h*cos-.12*sin,z),
        outward,0,.104).intersectObject(scene.getObjectByName('body'))[0]
      const pane=at(b-.048)
      assert.equal(pane?.object,glass,code+' clear lower light')
      close(pane.distance,.020+depth)
      const retainer=at(b+.019)
      assert.ok(retainer&&retainer.object!==glass&&retainer.distance>.060&&retainer.distance<.086,
        code+' deep glazing retainer on side '+side+' in bay '+bay)
    }
  }
  const signedBay=(side>0)===(doors.length===3)?1:doors.length-1
  const [lo,hi]=panes[bays.indexOf(signedBay)]
  const signs=scene.children.filter(o=>o.name.startsWith('sign_side_destination')&&side*o.position.x>0)
  assert.ok(signs.length)
  for(const sign of signs){
    close(sign.position.z,(lo+hi)/2)
    const box=new Box3().setFromObject(sign,true)
    assert.ok(box.min.z>lo&&box.max.z<hi,'destination fits its window')
  }
  const extent=passengerGlass.getSize(new Vector3())
  close(extent.x/extent.y,profiles[code]?.[1]??0)
  return passengerGlass
}

function checkPerches(scene) {
  const {floor,width,variant,doors,doorWidth}=scene.userData
  // Inspect both walls independently at each passenger end, including R7/R8.
  for(const end of variant==='cab'?[1]:[-1,1]){
    const door=end<0?doors[0]:doors.at(-1)
    const edge=door+end*doorWidth/2
    for(const side of [-1,1]){
      const z=edge+end*.62
      const towardWall=(y,z0=z)=>new Raycaster(
        new Vector3(side*.65,floor+y,z0),new Vector3(side,0,0),0,1
      ).intersectObject(scene)[0]
      const locker=towardWall(.36)
      assert.equal(locker?.object.material.name,'steel')
      const nose=towardWall(.69)
      assert.equal(nose?.object.material.name,'paint')
      assert.ok(side*(nose.point.x-locker.point.x)<-.01,'lip overhangs locker')
      const ledge=new Raycaster(new Vector3(side*(width/2-.29),floor+1,z),
        new Vector3(0,-1,0),0,.5).intersectObject(scene)[0]
      assert.equal(ledge?.object.material.name,'steel')
      assert.ok(ledge.point.y-floor>.68 && ledge.point.y-floor<.76,'waist-high wear plate')
      if(side*end<0)assert.equal(towardWall(1.25)?.object.name,'rider_map')
      else assert.ok(!towardWall(1.25)?.object.name.startsWith('rider_'),'maintenance hatch opposite map')
      assert.equal(towardWall(1.25,edge+end*.104)?.object.material.name,'chrome')
    }
    const grip=new Raycaster(new Vector3(-.4,floor+1.3,door+.128),
      new Vector3(1,0,0),0,.45).intersectObject(scene)[0]
    assert.equal(grip?.object.material.name,'chrome','loop opposite the end doorway')
  }
}

function checkAccess(scene) {
  const {code,floor,width,variant,doors,doorWidth,length}=scene.userData
  const frontPair=['R142','R142A','R188','R143','R160A','R160B'].includes(code)
  if(variant!=='cab'||(!code.startsWith('R211')&&!frontPair))return
  function checkMark(origin,direction) {
    const hit=new Raycaster(origin,direction,0,1.5).intersectObject(scene)[0]
    assert.equal(hit?.object.material.name,'paint')
    const colors=hit.object.geometry.attributes.color,i=hit.face.a
    assert.ok(colors.getZ(i)>2*colors.getY(i) && colors.getY(i)>colors.getX(i),'Missing wheelchair marking')
  }
  if(frontPair){
    const z=(-length/2+1.4+doors[0]-doorWidth/2)/2
    for(const offset of [-.23,.23]){
      checkMark(new Vector3(-.5,floor+.592,z+offset+.056),new Vector3(-1,0,0))
    }
    return
  }
  // R211A car 4199 has three steel-backed tip-ups on each wall just
  // beyond the first door. The symbol is on the yellow floor square.
  const z=doors[0]+doorWidth/2+.798
  for(const s of [-1,1]){
    for(const offset of [-.468,0,.468]){
      const face=new Raycaster(new Vector3(s*.5,floor+.532,z+offset),
        new Vector3(s,0,0),0,.85).intersectObject(scene)[0]
      assert.equal(face?.object.material.name,'steel','raised passenger seat')
    }
    const x=s*(width/2-.741)
    checkMark(new Vector3(x+s*.198,floor+1,z-s*.063),new Vector3(0,-1,0))
    const corner=new Raycaster(new Vector3(x,floor+1,z-s*.24),
      new Vector3(0,-1,0),0,1).intersectObject(scene)[0]
    assert.equal(corner?.object.material.name,'paint')
    const color=corner.object.geometry.attributes.color,i=corner.face.a
    assert.ok(color.getX(i)>color.getY(i)&&color.getY(i)>3*color.getZ(i),'yellow landing')
  }
}

for(const [code,[length,width,thresholdWidth,height,floor,doorWidth,cabDoors,coachDoors=cabDoors]] of Object.entries(specs)){
  for(const variant of ['cab','coach'])test(`${code} ${variant} GLB`,async()=>{
    const cab=variant==='cab',doors=cab?cabDoors:coachDoors
    const file=files[code][variant]
    assert.equal(file,`${code}-${variant}.glb`)
    const bytes=await readFile(new URL(file,dir))
    assert.ok(bytes.length<=15e6)
    assert.equal(bytes.readUInt32LE(4),2)
    assert.equal(bytes.readUInt32LE(8),bytes.length)
    const {scene,parser:{json}}=await new GLTFLoader().parseAsync(
      bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
    const banks=!cab&&doors===irt?{doorCentres:{L:irtLeft,R:irt}}:{}
    assert.deepEqual(scene.userData,{code,variant,length,width,thresholdWidth,height,floor,doorWidth,doors,...banks})
    assert.ok(json.materials.length<=8)
    assert.ok(json.materials.every(m=>m.pbrMetallicRoughness))
    assert.equal(json.images.length,6)
    assert.ok(json.images.every(im=>im.mimeType==='image/png' && im.bufferView!=null && !im.uri))
    const glass=json.materials.filter(m=>m.alphaMode==='BLEND')
    assert.equal(glass.length,1)
    assert.equal(glass[0].name,'glass')
    assert.ok(glass[0].doubleSided)
    for(const key of ['skins','cameras','animations','extensionsRequired'])assert.ok(!json[key])
    let triangles=0
    const axles=new Set()
    scene.updateMatrixWorld(true)
    scene.traverse(obj=>{
      if(!obj.isMesh)return
      const g=obj.geometry
      triangles+=g.index.count/3
      const {position,normal}=g.attributes
      // The lowest points on the wheel flanges sit 26 mm below rail level.
      // Group those vertices by longitudinal position to recover all four axles.
      // The single-material NTT wheelset is itself a mesh. The SMEE
      // version has a second polished material and imports as a group.
      if((obj.name.startsWith('wheelset_')||obj.parent.name.startsWith('wheelset_'))&&obj.material.name==='steel'){
        const p=new Vector3()
        for(let i=0;i<position.count;i++){
          p.fromBufferAttribute(position,i).applyMatrix4(obj.matrixWorld)
          if(p.y<-.0259)axles.add(Math.round(p.z*10000))
        }
      }
      if(['steel','floor'].includes(obj.material.name)){
        assert.equal(g.attributes.uv.count,position.count)
        for(const t of ['map','metalnessMap','roughnessMap','normalMap']){
          const {width,height}=obj.material[t].image
          assert.ok(width>0 && width<=2048 && height>0 && height<=2048)
        }
      }
      assert.equal(position.count,normal.count)
      for(let i=0;i<normal.count;i++)close(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i)),1)
      assert.ok(g.index.array.every(v=>v<position.count))
    })
    assert.ok(triangles<=(cab?120000:100000))
    const span=(length<16?36:length>22?54:44+7/12)*.3048/2
    const offset=41*.0254
    assert.deepEqual([...axles].sort((a,b)=>a-b),
      [-span-offset,-span+offset,span-offset,span+offset].map(z=>Math.round(z*10000)))
    scene.updateMatrixWorld(true)
    const bounds=new Box3().setFromObject(scene,true)
    close(bounds.min.x,-thresholdWidth/2)
    close(bounds.max.x,thresholdWidth/2)
    close(bounds.max.y,height)
    assert.ok(bounds.min.z>=-length/2-1e-5 && bounds.max.z<=length/2+1e-5)
    const floorRay=new Raycaster(new Vector3(.32,floor+.2,.71),new Vector3(0,-1,0))
    close(floorRay.intersectObject(scene)[0].point.y,floor)
    const old=code==='R46'||code.startsWith('R6'),newest=code.startsWith('R211'),open=code==='R211T'
    const r160=code.startsWith('R160')
    if(r160)checkR160(scene,cab)
    if(newest)checkR211(scene,cab)
    if(newest && !open)checkPerches(scene)
    const closedEnds=open?0:cab?1:2
    const cards=(name,...args)=>checkCards(scene,scene.getObjectByName(name),...args)
    // The three types of signing on the return of the destination box
    // use separate atlases. Check every fitted surface against its physical
    // dimensions and ray-test its visibility from the saloon.
    const short=code.startsWith('R62'),fixed=doors===irt,find=r160||code==='R179'
    const subwayLCD=newest&&code!=='R211S',retrofit=code==='R143'||code==='R160'
    function countCards(name,cols,rows,ratio,expected){
      if(!expected)return assert.equal(scene.getObjectByName(name),undefined,name)
      const counts=cards(name,cols,rows,[ratio])
      assert.equal(counts.reduce((a,b)=>a+b),expected,name)
      return counts
    }
    countCards('rider_art',1,2,44/9.5,!newest&&!retrofit&&!old?2:0)
    countCards('rider_art_short',1,2,2.6,newest?2:0)
    countCards('rider_map_screen',1,1,1,subwayLCD?2:0)
    countCards('rider_map',1,1,1,newest?closedEnds+(subwayLCD?0:2):2)
    countCards('rider_guide',1,1,1,old?2:0)
    countCards('ad_screen',1,4,3.5,code==='R160'?2:0)
    countCards('ad_screen_poster',2,2,1,subwayLCD?6:newest?4:code==='R143'?8:code==='R160'?10:0)
    countCards('ad_screen_wide',1,4,16/3,subwayLCD?12:retrofit?14:0)
    if(old){
      assert.ok(cards('ad_cove',2,4,[2]).every(n=>n>0))
      assert.ok(cards('ad_cove_wide',1,4,[46/11]).every(n=>n>0))
    }else{
      countCards('ad_cove',2,4,2,newest?(code==='R211S'&&!cab?6:0):retrofit?7:fixed?12:10)
      countCards('ad_cove_wide',1,4,46/11,subwayLCD||retrofit?0:newest?12:fixed?(cab?10:12):14)
    }
    const ntt=!old&&!newest
    const posters=short?8:old?code==='R46'?12:11+Number(cab):
      newest?(subwayLCD?2:4)-Number(cab):fixed?6:code==='R143'?2:
      (code==='R160'?0:10)+2*closedEnds
    countCards('ad_poster',2,2,1,posters)
    // Intercom, priority seat, car number and emergency placards.
    const accessible=newest?2+Number(cab):0
    assert.deepEqual(cards('rider_notices',1,4,[3]),ntt?[2,4,2+Number(cab),2]:[
      accessible,accessible,(open?(cab?1:2):closedEnds)+Number(cab)*2,closedEnds
    ])
    if(ntt)checkEndDecals(scene,{
      0:Number(cab),1:code==='R143'?0:closedEnds,2:closedEnds,
      13:closedEnds*(code==='R143'?1:3)+Number(cab)*2,15:Number(cab)*2
    })
    if(old&&!short)checkEndDecals(scene,{0:closedEnds,14:code.startsWith('R68')?2:0})
    if(newest||short)checkEndDecals(scene,null)
    const combined=code==='R143'||code==='R142'
    const rows=scene.children.filter(o=>o.name.startsWith('display_door')).sort((a,b)=>a.position.z-b.position.z)
    if(short){
      for(const [i,p] of rows.entries()){
        const direction=i?1:-1
        assert.ok(Math.abs(p.position.x)<.2 && Math.abs(p.position.z-direction*3.76)<.08,'R62 HVAC return')
        assert.ok(p.geometry.attributes.normal.getZ(0)*direction<-.4,'strip faces inboard')
      }
    }else if(fixed){
      for(const s of [-1,1]){
        const signed=scene.children.find(o=>o.name.startsWith('sign_side_destination')&&s*o.position.x>0)
        const pane=rows.find(o=>o.position.x*s>0)
        const badge=scene.children.find(o=>o.name.startsWith('strip_map')&&o.position.x*s>0)
        // Find the centre of the complete case, including the 2 mm joint
        // between the badge and station panel on the single-line versions.
        const mid=badge?(3*pane.position.z+badge.position.z)/4-s*.0005:pane.position.z
        close(mid,signed.position.z)
      }
    }else if(find||code==='R143'){
      assert.deepEqual(rows.map(o=>Math.sign(o.position.x)),[-1,1,-1])
      for(const [i,p] of rows.entries())assert.ok(Math.abs(p.position.z-(doors[i]+doors[i+1])/2)<.35)
    }
    checkAccess(scene)
    const aisleCount=old?0:2
    const sideRatio=r160?5.2:code.startsWith('R62')?3.5:doors===irt?5:newest?2.8:4
    for(const [name,ratio] of Object.entries(ratios)){
      const signs=scene.children.filter(o=>o.name.startsWith(name))
      const count=name.startsWith('sign_front')?Number(cab):name==='sign_side_destination'?(old?4:2):
        name==='sign_car_number'?4:name==='display_ad'?(code==='R143'?2:0):name==='display_aisle'?aisleCount:
        (newest||combined)&&name==='strip_map'?0:newest?8:find||code==='R143'?3:fixed||short?2:0
      assert.equal(signs.length,count,name)
      const aspect=name==='display_door'&&combined?8:name==='sign_side_destination'?sideRatio:(r160&&name==='display_aisle'?768/82:ratio)
      for(const sign of signs){
        if((r160||code==='R143'||code==='R179')&&name==='sign_front_route'){
          checkR160Route(scene,sign)
          continue
        }
        checkSign(sign,aspect)
        if(!name.startsWith('sign_')){
          checkFace(scene,sign,sign.position,new Vector3().fromBufferAttribute(sign.geometry.attributes.normal,0))
        }
        // The spare slots remain behind solid panels on these prototypes.
        if(name.startsWith('sign_') && name!=='sign_front_service' &&
          (name!=='sign_front_destination'||code.startsWith('R211')))checkVisibility(scene,sign)
      }
    }
    if(cab){
      if(doors===irt){
        // Sample both wings of the bonnet just above the quarter lights.
        const skin=x=>new Raycaster(new Vector3(x,floor+2.015,-length/2-.1),
          new Vector3(0,0,1),0,.55).intersectObject(scene)[0].point.z
        for(const side of [-1,1]){
          const setback=skin(1.20*side)-skin(.54*side)
          assert.ok(setback>.125 && setback<.155,'IRT wing setback '+setback)
        }
      }
      const route=scene.getObjectByName('sign_front_route')
      if(old || newest)assert.ok(route.position.x<-.7)
      else close(route.position.x,0)
    }
    if(open){
      for(const side of cab?[1]:[-1,1]){
        close(side>0?bounds.max.z:bounds.min.z,side*length/2)
        // The hard-shell trial set has full-height end cabinets flanking
        // the sliding passage. Verify 1.10 m clear between both grab irons.
        for(const x of [-.55,0,.55])for(const y of [.13,1.35,1.90]){
          const ray=new Raycaster(new Vector3(x,floor+y,side*(length/2-1.10)),new Vector3(0,0,side))
          assert.equal(ray.intersectObject(scene).length,0)
        }
        for(const x of [-.94,.94]){
          const ray=new Raycaster(new Vector3(x,floor+1.35,side*(length/2-1.10)),new Vector3(0,0,side))
          assert.equal(ray.intersectObject(scene)[0]?.object.material.name,'steel')
        }
      }
    }else if(!old){
      // Look out through the two fixed end windows and the connecting door.
      // The R143 single slider has glass where the paired leaves meet on other cars.
      for(const end of cab?[1]:[-1,1]){
        checkEndWindows(scene,end)
        for(const x of [-.82,-.19,0,.19,.82]){
          // Start inside each car, behind the recessed end door and fixed lights.
          const setback=newest?.525:doors===irt?.49:.48
          const eye=new Vector3(x,floor+1.34,end*(length/2-setback))
          const hit=new Raycaster(eye,new Vector3(0,0,end),0,.29).intersectObject(scene)[0]
          const expected=x===0&&code!=='R143'?'rubber':'glass'
          assert.equal(hit?.object.material.name,expected,`${code} ${variant} end ${end} at x=${x}`)
        }
      }
    }
    assert.equal(scene.children.filter(n=>n.name.startsWith('door_')).length,doors.length*4)
    for(const [side,s] of [['L',-1],['R',1]]){
      if(code.startsWith('R211')){
        assert.equal(scene.getObjectByName('indicator_'+side),undefined)
        const inside=scene.getObjectByName('indicator_inner_'+side)
        const p=inside.geometry.attributes.position
        for(let j=0;j<p.count;j++){
          assert.ok(s*p.getX(j)<width/2-.10,'indicator must be inside')
          assert.ok(p.getY(j)<floor+2,'no light across the header')
          assert.ok(doors.some(z=>Math.abs(Math.abs(p.getZ(j)-z)-doorWidth/2-.028)<.010))
        }
        for(const z of doors)for(const edge of [-1,1])for(const level of [.84,1.04,1.25,1.46,1.67,1.88]){
          const eye=new Vector3(s*.8,floor+level,z+edge*(doorWidth/2+.028))
          const ray=new Raycaster(eye,new Vector3(s,0,0),0,.8)
          assert.equal(ray.intersectObject(scene)[0]?.object.name,inside.name,'each interior jamb must be lit')
        }
      }
      const row=banks.doorCentres?.[side]??doors
      const passengerGlass=checkSideWindows(scene,s,row)
      const [waist,slope]=profiles[code]??[0,0]
      const angle=Math.atan(slope)
      for(const [i,z] of row.entries()){
        for(const [letter,a] of [['a',-1],['b',1]]){
          const name=`door_${side}${i+1}_${letter}`
          const leaf=scene.children.find(n=>n.name===name)
          assert.ok(leaf,name)
          close(leaf.position.x,s*(width/2-.05))
          close(leaf.position.y,floor+1.01)
          close(leaf.position.z,z+a*doorWidth/4)
          const b=new Box3().setFromObject(leaf,true)
          close(b.max.z-b.min.z,doorWidth/2)
          const pane=leaf.children.find(n=>n.material.name==='glass')
          assert.ok(pane)
          const opening=new Box3().setFromObject(pane,true)
          const size=opening.getSize(new Vector3())
          close(size.x/size.y,slope)
          // At the top of the glass the centre plane is 50 mm inboard
          // along the upper sheet normal, plus the inward lean at this height.
          const inset=.05/Math.cos(angle)+(opening.max.y-floor-waist)*slope
          close(Math.min(Math.abs(opening.min.x),Math.abs(opening.max.x)),width/2-inset)
          if(newest){
            // The fixed aperture compensates for the height shift caused
            // by the two glazing depths on the pitched sheet.
            for(const edge of ['min','max']){
              assert.ok(Math.abs(opening[edge].y-passengerGlass[edge].y)<.001,'R211 glass alignment')
            }
          }
          const paint=leaf.children.find(n=>n.material.name==='paint')
          assert.deepEqual(checkCards(scene,paint,1,2,[4,8]),[1,1])
          const ray=new Raycaster(new Vector3(s*(width/2+.25),floor+.54,leaf.position.z),
            new Vector3(-s,0,0),0,.48)
          const skin=ray.intersectObject(leaf)[0]
          assert.ok(skin)
          if(newest){
            const color=skin.object.geometry.attributes.color,k=skin.face.a
            const navy=color.getZ(k)>3*color.getX(k) && color.getZ(k)>color.getY(k)
            assert.equal(navy,cab && i===0,'blue only within the R211 cab wrap')
          }
          // The lower skin runs from the flat sill to the miter at
          // the waist. Its outer face sits 33 mm inside the side sheet.
          ray.ray.origin.y=floor+.32
          const flare=newest ? .040 : 0
          const miter=slope ? (.033*(1-Math.cos(angle))+waist*flare)/(waist-.033*Math.sin(angle)) : 0
          close(ray.intersectObject(leaf)[0].distance,skin.distance+.22*miter)
          ray.ray.origin.y=floor+.54
          leaf.position.z+=a*doorWidth/2
          leaf.updateMatrixWorld(true)
          assert.equal(ray.intersectObject(scene).length,0,`${name} obstructed when open`)
        }
        // Once both leaves have moved, measure the header from the floor
        // independently of the fixed animation pivot.
        const inches=code.startsWith('R62')?74.5:code==='R142A'||code==='R188'?74.94:75
        // Measure clear panel height along the two parts of the jamb.
        const origin=new Vector3(s*(width/2-.05*Math.cos(angle)),floor+waist-.05*Math.sin(angle),z)
        const up=new Raycaster(origin,new Vector3(-s*Math.sin(angle),Math.cos(angle),0),1.7-waist,2.1-waist)
        const height=newest?2.02:inches*.0254
        close(waist+up.intersectObject(scene)[0].distance,height)
        checkOpenDoorway(scene,s,z,height)
      }
    }
  })
}
