import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {Raycaster,Vector3} from 'three'
import {GLTFLoader} from '../scripts/train/headless-load.mjs'

const dir=process.env.TRAIN_MODELS ? pathToFileURL(process.env.TRAIN_MODELS+'/')
  : new URL('../public/models/trains/',import.meta.url)
const near=(n,target,epsilon=.0001)=>assert.ok(Math.abs(n-target)<epsilon,n+' expected near '+target)
const sides=[-1,1]

function checkCab(scene,face,trace) {
  const {length,floor,width,code}=scene.userData
  const bomb=code==='R142'
  // See the notes on upper and lower apertures in IRT.md. The live
  // lenses must face the observer and stay clear of the red pressings.
  for(const marker of [false,true]){
    const light=scene.getObjectByName(marker?'lamp_marker':'lamp_head')
    assert.ok(light?.isMesh)
    assert.equal(light.material.name,marker?'gel':'light')
    const n=light.geometry.attributes.normal
    for(let i=0;i<n.count;i++)assert.ok(n.getZ(i)<-.8,'reversed front lamp')
    const y=(bomb?.511:.506)+(marker?.133:-.133)
    const dx=(bomb?.919:.885)+(marker?-.015:.015)
    for(const s of sides){
      const hit=face(s*dx,y,-1)
      assert.equal(hit.object,light,'lamp behind the bezel')
      assert.ok(Math.abs(hit.point.z)>length/2-.14)
    }
  }
  // The larger Bombardier storm-door light starts lower in the leaf.
  const leaf=y=>trace([.085,floor+y,-length/2+.52],[0,0,-1],.39)[0]
  assert.equal(leaf(1.00).object.material.name,bomb?'glass':'steel')
  assert.equal(leaf(1.32).object.material.name,'glass')
  near(leaf(.68).point.z+length/2,bomb?.237:.260)
  // Check a cone of sight below the upper wiper pivot. The instruments,
  // parked wiper, mask and guard rail must all stay clear of these rays.
  const eye=[width/2-.51,floor+1.47,-length/2+1.07]
  for(const x of [-.052,0,.12])for(const y of [-.24,-.055,0]){
    const hits=trace(eye,[x,y,-1],1.25)
    assert.deepEqual([...new Set(hits.map(h=>h.object.material.name))],['glass'])
  }
  // A continuous inner liner covers the joint over the sloping door
  // return. The black front cap must never show through the head lining.
  for(const y of [2.018,2.024,2.07]){
    const top=trace([.19,floor+y,-length/2+.48],[0,0,-1],.42)[0]
    assert.equal(top.object.material.name,'paint')
    near(length/2+top.point.z,.131,.007)
  }
}

function checkEnds(scene,face) {
  const {variant,length}=scene.userData
  for(const end of sides){
    const driving=variant==='cab'&&end<0
    const eyes=scene.getObjectByName('guard_eyes_'+(end<0?1:2))
    assert.ok(eyes?.isMesh)
    const pins=eyes.userData.cableEyes
    assert.equal(pins.length,9)
    for(let i=0;i<9;i+=3){
      const [x,y,setback]=pins.slice(i,i+3)
      assert.ok(x>1.13&&x<1.32&&setback>.18&&setback<.42)
      near(y,(driving?[.127,.675,1.211]:[.113,.639,1.159])[i/3])
      for(const s of sides){
        const hit=face(s*x,y,end)
        assert.equal(hit.object,eyes)
        near(length/2-Math.abs(hit.point.z),setback,.015)
      }
    }
    // The outside face has a separately recessed fixed light on each
    // wing, with a working cable socket inboard of its rubber channel.
    if(!driving)for(const s of sides){
      near(length/2-Math.abs(face(s*.487,1.54,end).point.z),.232,.002)
      const sash=face(s*.81,1.34,end)
      assert.equal(sash.object.material.name,'glass')
      assert.ok(length/2-Math.abs(sash.point.z)>.34)
    }
  }
}

function checkShoulders(scene,trace) {
  const {height,length}=scene.userData
  function dip(x,z){
    const top=trace([x,height+.12,z],[0,-1,0],.62)[0]
    assert.equal(top.object.material.name,'steel')
    return height-top.point.y
  }
  for(const end of sides){
    const z=end*(length/2-.65)
    // Nonlinear shoulder and a genuine fluted centre sheet. The outer
    // end of each equipment bay has a curved grating, its inboard end a
    // smooth cover and a recessed band of louvres down the centerline.
    const a=dip(.45,z),b=dip(.8,z),c=dip(1.15,z)
    assert.ok(a<b&&b<c&&b<(a+c)/2-.025)
    near(dip(0,0),.003)
    near(dip(.36,end*4.8),0,.0025)
    const depths=Array.from({length:12},(_,i)=>dip(.07,end*(5+i*.012)))
    assert.ok(Math.max(...depths)-Math.min(...depths)>.013)
    const grate=Array.from({length:13},(_,i)=>dip(.012,end*(6.46+i*.020)))
    assert.ok(Math.max(...grate)-Math.min(...grate)>.011)
  }
}

function checkSides(scene,trace){
  const {code,variant,floor,width,doors,doorCentres,doorWidth}=scene.userData
  for(const s of sides){
    const side=s<0?'L':'R'
    const pilot=scene.getObjectByName('pilot_'+side)
    const row=doorCentres?.[side]??doors
    for(const [i,z] of row.entries()){
      const dir=i===0?-1:i===1?s:1
      const hit=trace([s*(width/2+.1),floor+1.755,z+dir*(doorWidth/2+.225)],[-s,0,0],.22)[0]
      assert.equal(hit.object,pilot,'door pilot displaced along car')
    }
    const waist=trace([s*(width/2+.1),floor+.75,row[0]+1],[-s,0,0],.22)[0]
    assert.equal(waist.object.material.name,variant==='cab'&&code!=='R188'?'paint':'steel')
  }
  const {index,attributes:{uv}}=scene.getObjectByName('ntt_placards').geometry
  const slots=Array(6).fill(0)
  for(let i=0;i<index.count;i+=6){
    const j=index.getX(i)
    slots[Math.floor(3*uv.getX(j))+3*Math.floor(2*uv.getY(j))]++
  }
  assert.deepEqual(slots.slice(0,3),[code==='R188'&&variant==='cab'?2:0,variant==='cab'?2:0,4])
}

for(const code of ['R142','R142A','R188'])for(const variant of ['cab','coach']){
  test(code+' '+variant+' IRT exterior',async()=>{
    const b=await readFile(new URL(code+'-'+variant+'.glb',dir))
    const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
    scene.updateMatrixWorld(true)
    const {floor,length}=scene.userData
    const trace=(p,d,max)=>new Raycaster(new Vector3(...p),new Vector3(...d).normalize(),0,max).intersectObject(scene)
    const face=(x,y,end)=>trace([x,floor+y,end*(length/2+.11)],[0,0,-end],.66)[0]
    if(variant==='cab')checkCab(scene,face,trace)
    checkEnds(scene,face)
    checkShoulders(scene,trace)
    checkSides(scene,trace)
  })
}
