import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {Box3,Raycaster,Triangle,Vector3} from 'three'
import {GLTFLoader} from '../scripts/train/headless-load.mjs'

const models=process.env.TRAIN_MODELS||'public/models/trains'
const classes=['R142','R142A','R188','R143','R160','R160A','R160B','R179','R211A','R211T','R211S']
const sides=[-1,1]
const loader=new GLTFLoader()

function checkPassage(scene){
  const {variant,length,floor,doors}=scene.userData
  for(const end of variant==='cab'?[1]:sides){
    // A through-walk must stay clear across the whole opening, including
    // the narrow point beside the handholds on the stainless lining.
    const limit=length/2
    const [lo,hi]=end>0?[limit-1.12,limit]:[-limit,1.12-limit]
    const aisle=new Box3(new Vector3(-.565,floor+.030,lo),new Vector3(.565,floor+1.90,hi))
    const tri=new Triangle()
    scene.traverse(mesh=>{
      if(!mesh.isMesh)return
      const {index,attributes:{position}}=mesh.geometry
      for(let i=0;i<index.count;i+=3){
        tri.setFromAttributeAndIndices(position,index.getX(i),index.getX(i+1),index.getX(i+2))
        tri.a.applyMatrix4(mesh.matrixWorld)
        tri.b.applyMatrix4(mesh.matrixWorld)
        tri.c.applyMatrix4(mesh.matrixWorld)
        if(aisle.intersectsTriangle(tri))assert.fail('obstructed R211T passage at '+end+' by '+mesh.name)
      }
    })
    // Approach from the saloon, past both sides of the oval grip. These
    // are the ordinary passenger and window camera offsets in the simulator.
    const door=end<0?doors[0]:doors.at(-1)
    for(const [x,h] of [[.185,1.48],[.12,1.40],[-.12,1.40]]){
      const eye=new Vector3(x,floor+h,door-end*.32)
      const walk=new Raycaster(eye,new Vector3(0,0,end),0,limit-Math.abs(eye.z))
      assert.equal(walk.intersectObject(scene).length,0,'clear past the end post')
    }
  }
}

function checkCeiling(scene){
  const {code,floor}=scene.userData
  const screens=scene.children.filter(o=>o.name.startsWith('display_aisle'))
  assert.equal(screens.length,2,'one message display in each end housing')
  const low=code.startsWith('R211')?2.062:2.0193
  for(const side of sides){
    const sign=screens.find(o=>o.position.z*side>0)
    assert.ok(sign && sign.geometry.attributes.normal.getZ(0)*side<-.99,'inward-facing message')
    // Hanging boxes would expose the high saloon roof behind the sign.
    // Check the actual underside of the pack, well beyond the fascia.
    const ceiling=d=>{
      const eye=new Vector3(.177,floor+1.90,sign.position.z+side*d)
      return new Raycaster(eye,new Vector3(0,1,0),0,.45).intersectObject(scene)[0]?.point.y-floor
    }
    assert.ok(ceiling(-.17)>2.13,'high access panel before the step')
    assert.ok(Math.abs(ceiling(.16)-low)<.004,'continuous lowered liner')
    const back=sign.position.clone().add(new Vector3(0,0,side*.066))
    const hit=new Raycaster(back,new Vector3(0,0,-side),0,.066).intersectObject(scene)[0]
    assert.ok(hit&&hit.object!==sign&&!hit.object.material.transparent,'opaque display back')
  }
}

function checkDoorScreens(scene){
  const {doors,floor}=scene.userData
  const screens=scene.children.filter(o=>o.name.startsWith('display_door'))
  assert.equal(screens.length,doors.length*2)
  assert.ok(!scene.children.some(o=>o.name.startsWith('strip_map')),'one continuous LCD per doorway')
  for(const s of sides)for(const z of doors){
    const screen=screens.find(o=>o.position.x*s>0&&Math.abs(o.position.z-z)<.001)
    assert.ok(screen&&Math.abs(screen.position.y-floor-2.102)<.002,'centred above door')
    const {position,normal}=screen.geometry.attributes
    const [a,b,c]=[0,1,2].map(i=>new Vector3().fromBufferAttribute(position,i))
    const right=b.sub(a),up=c.sub(a).sub(right)
    assert.ok(Math.abs(right.length()-1.5)<1e-5&&Math.abs(up.length()-.25)<1e-5)
    const out=new Vector3().fromBufferAttribute(normal,0)
    assert.ok(s*out.x<-.60&&out.y<-.76,'aimed down into the saloon')
    function cast(u,v,d){
      const eye=screen.position.clone().addScaledVector(right,u).addScaledVector(up,v).addScaledVector(out,d)
      return new Raycaster(eye,out.clone().multiplyScalar(-Math.sign(d)),0,.065).intersectObject(scene)[0]
    }
    // The gasket masks the four corners. The illuminated area just
    // inside the seal stays clear, even under the centre lamp cover.
    for(const [u,v] of [[-.49,-.47],[0,.47],[.49,.47],[.49,-.47],[-.49,.47]]){
      assert.equal(cast(u,v,.06)?.object.name,screen.name,'LCD clear of trim')
    }
    for(const hit of [cast(.499,.49,.06),cast(0,0,-.03)]){
      assert.ok(hit&&hit.object!==screen&&!hit.object.material.transparent,'solid corner and opaque backing')
    }
  }
}

function checkR211Panels(scene){
  const {code,doors,doorWidth,floor,variant}=scene.userData
  const island=code==='R211S',cab=variant==='cab'
  // The wall panels share one indexed mesh per atlas. The two triangles
  // of each insert still carry its own four mounting points.
  function panels(name){
    const mesh=scene.getObjectByName(name)
    if(!mesh)return []
    const {index,attributes:{position}}=mesh.geometry
    const at=i=>new Vector3().fromBufferAttribute(position,index.getX(i)).applyMatrix4(mesh.matrixWorld)
    const list=[]
    for(let i=0;i<index.count;i+=6){
      const a=at(i),c=at(i+2)
      list.push({center:a.clone().lerp(c,.5),diagonal:a.distanceTo(c)/.0254})
    }
    return list
  }
  const art=panels('rider_art_short')
  for(const sign of scene.children.filter(o=>o.name.startsWith('sign_side_destination'))){
    const board=art.find(({center})=>center.x*sign.position.x>0)?.center
    assert.ok(board&&Math.abs(board.z-sign.position.z)<.001,'artwork backs the exterior sign')
    assert.ok(Math.abs(board.x)<Math.abs(sign.position.x)&&Math.abs(board.y-sign.position.y)<.025)
  }
  const screens=panels('ad_screen_poster'),maps=panels(island?'rider_map':'rider_map_screen')
  const banners=panels('ad_screen_wide'),posters=panels('ad_poster')
  for(const side of sides){
    const bank=side<0?'L':'R'
    // Identify the leaf adjacent to the panel, independently of pitch.
    const slots=list=>list.filter(({center:p})=>p.x*side>1.1&&p.z>doors[0]&&p.z<doors.at(-1))
      .map(({center:p})=>{
        const i=doors.findIndex(z=>Math.abs(z-p.z)<1.6)
        assert.ok(i>=0&&Math.abs(Math.abs(p.z-doors[i])-1.34)<.04,'wall case inside the door pocket')
        return 2*i+(p.z>doors[i]?2:1)
      }).sort()
    const left=side<0
    assert.deepEqual(slots(maps),island?(left?[3]:[6]):(left?[6]:[3]),bank+' network map')
    assert.deepEqual(slots(screens),island?(left?[4,6]:[3,5]):(left?[3,4,5]:[4,5,6]),bank+' square LCDs')
    const printed=left?[7]:cab?[]:[2]
    if(island)printed.push(left?5:4)
    assert.deepEqual(slots(posters),printed.sort(),bank+' paper cases')
    if(!island){
      for(const [i,door] of doors.slice(1).entries()){
        const bay=banners.filter(({center:p})=>p.x*side>0&&p.z>doors[i]&&p.z<door)
        const z=(door+doors[i])/2
        assert.equal(bay.length,2,'two horizontal LCDs per seating bay')
        assert.ok((bay[0].center.z-z)*(bay[1].center.z-z)<0,'one above each half of the bench')
      }
    }
    // The red pilots at the tops of the door jambs belong to the same
    // live bank as the two exterior indicators on this wall.
    const pilot=scene.getObjectByName('pilot_'+bank)
    for(const z of doors)for(const edge of sides){
      const eye=new Vector3(side,floor+1.905,z+edge*(doorWidth/2+.104))
      assert.ok(new Raycaster(eye,new Vector3(side,0,0),0,.36).intersectObject(pilot).length,bank+' jamb pilot')
    }
  }
  for(const {diagonal} of [...screens,...(island?[]:maps)])assert.ok(Math.abs(diagonal-26.49)<.001)
  for(const {diagonal} of banners)assert.ok(Math.abs(diagonal-47.8)<.001)
}

function checkFittings(scene){
  const {code,doors,doorCentres,doorWidth,floor,width,variant}=scene.userData
  const body=scene.getObjectByName('body')
  const newest=code.startsWith('R211')
  const hit=(material,start,dir,range)=>{
    const p=new Vector3(...start)
    p.y+=floor
    return new Raycaster(p,new Vector3(...dir),0,range).intersectObject(body)
      .filter(h=>h.object.material.name===material)
  }
  const inner=width/2-.1
  for(const s of sides){
    const row=doorCentres?.[s<0?'L':'R']??doors
    // An upright ray crosses both faces of each tube. Count separate
    // handholds above the roll, ignoring the lower seat support.
    const bars=z=>{
      const grips=hit('chrome',[s*(inner-.260),.38,z],[0,1,0],.98)
      return grips.filter((h,i)=>!i||h.distance-grips[i-1].distance>.055).length
    }
    const guard=row[1]+doorWidth/2+.084
    assert.equal(bars(guard),newest?5:4,'individual sloping grips beside the door')
    const post=hit('chrome',[s*.45,1.49,guard],[s,0,0],.61)[0]
    assert.ok(post && inner-s*post.point.x>.44,'post rises above the guard')
    const seat=(z,depth)=>hit('gel',[s*(inner-depth),.70,z],[0,-1,0],.38)[0]
    const z=(row[1]+row[2])/2+.32
    const front=seat(z,.436)?.point.y-floor
    const rear=seat(z,.169)?.point.y-floor
    assert.ok(front>.42&&front<.47&&front-rear>.008,'rolled nose above sloping pan')

    if(newest){
      // Two plus three places on an uninterrupted blue R211 bench. The
      // fine mould seam is recessed through the pan instead of painted on.
      const span=row[2]-row[1]-doorWidth-2*.096
      const joint=(row[1]+row[2])/2-s*span/10
      const level=d=>seat(joint+d,.262).point.y
      const dip=(level(-.006)+level(.006))/2-level(0)
      assert.ok(dip>.0018&&dip<.0022,'2 mm joint in the blue bench')
      const jamb=row[0]+doorWidth/2
      if(variant==='cab'){
        assert.equal(bars(jamb+1.517),2,'short screen beside raised seats')
      }else{
        const pan=seat(jamb+.311,.436)
        const c=pan.object.geometry.attributes.color,i=pan.face.a
        assert.equal(c.getX(i)>c.getZ(i),s>0,'gold R2 priority seat opposite the L2 intercom')
      }
      const pan=seat(row.at(-1)-doorWidth/2-.311,.436)
      const c=pan.object.geometry.attributes.color,i=pan.face.a
      assert.equal(c.getX(i)>c.getZ(i),s<0,'gold L7 priority seat opposite the R7 intercom')
    }
  }

  // The outer poles on staggered IRT coaches are centred on opposite
  // openings. A loop is open in profile and has two continuous sides.
  const end=doorCentres?(doorCentres.L.at(-1)+doorCentres.R.at(-1))/2:doors.at(-1)
  const grip=(z,mat='chrome')=>hit(mat,[-.24,1.31,z],[1,0,0],.48).length>0
  function oval(z,span,mat){
    assert.ok(grip(z-span,mat)&&grip(z+span,mat)&&!grip(z,mat),'open longitudinal loop')
  }
  if(newest)oval(end,.128)
  else if(code==='R160')oval(end,.111,'paint')
  else assert.ok(grip(end),'straight doorway upright')
  if(newest && variant==='cab'){
    oval(doors[0],.128)
    const bay=doors[0]+doorWidth/2+.12
    const through=new Raycaster(new Vector3(0,floor+1.3,bay),new Vector3(0,0,1),0,1.70)
    assert.equal(through.intersectObject(scene).length,0,'clear aisle between folding seats')
  }
  if(code==='R179')oval((doors[1]+doors[2])/2,.111)
}

for(const code of classes)for(const variant of ['cab','coach']){
  test(`${code} ${variant} passenger fittings`,async()=>{
    const bytes=await readFile(resolve(models,`${code}-${variant}.glb`))
    const {scene}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
    scene.updateMatrixWorld(true)
    checkCeiling(scene)
    checkFittings(scene)
    if(code.startsWith('R211')){
      checkDoorScreens(scene)
      checkR211Panels(scene)
    }
    if(code==='R211T')checkPassage(scene)
  })
}
