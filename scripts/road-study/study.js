import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {models,warning} from '../../src/scene/road-fleet.ts'
import {Surfaces} from '../../src/scene/materials.ts'
import {VehiclePool} from '../../src/scene/vehicle-pool.ts'
import {updateVehicleLights} from '../../src/scene/vehicle-lights.ts'
import {Film} from '../../src/scene/post.ts'

const $=id=>document.getElementById(id)
const types=[
  ['Everyday',[['sedan','Sedan',0x355e88],['hatch','Hatchback',0xab2028],['suv','SUV',0xa2a4a1],['taxi','NYC taxi'],
    ['pickup','Pickup',0x36594f],['van','Cargo van'],['truck','Box truck',0xe9ede7],['tanker','Tanker',0x315f82]]],
  ['Emergency',[['patrol','NYPD patrol SUV'],['ambulance','FDNY ambulance']]],
  ['Maintenance',[['coned','Con Edison truck'],['verizon','Verizon van'],['mta','MTA service truck']]]
]
async function start(){
  const view=$('view'),kit=new Surfaces(),scene=new T.Scene()
  const camera=new T.PerspectiveCamera(32,1,.05,320)
  const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true})
  view.prepend(renderer.domElement)
  const film=new Film(renderer),controls=new OrbitControls(camera,renderer.domElement)
  controls.enablePan=false
  controls.maxPolarAngle=Math.PI/2+.065
  film.screenReflections=false
  const sky=await new HDRLoader().loadAsync('data:image/vnd.radiance;base64,'+$('env').textContent)
  const asphalt=await new T.TextureLoader().loadAsync('data:image/jpeg;base64,'+$('asphalt').textContent)
  const pmrem=new T.PMREMGenerator(renderer)
  scene.environment=pmrem.fromEquirectangular(sky).texture
  pmrem.dispose();sky.dispose()
  scene.background=new T.Color()
  scene.fog=new T.FogExp2(0xacc4d2,.021)
  asphalt.wrapS=asphalt.wrapT=T.RepeatWrapping
  asphalt.colorSpace=T.SRGBColorSpace
  asphalt.repeat.set(24,24);asphalt.anisotropy=8
  const floor=new T.Mesh(new T.PlaneGeometry(254,254).rotateX(-Math.PI/2),
    new T.MeshStandardMaterial({color:0xaaa9a7,map:asphalt,roughness:.91}))
  const hemi=new T.HemisphereLight(0xeaf5ff,0xd3c4b5,.81)
  const sun=new T.DirectionalLight(0xfff4dc,2.36)
  sun.position.set(-36,48,-42)
  const group=new T.Group(),matrix=new T.Matrix4()
  scene.add(sun,sun.target,hemi,floor,group)
  const choices=[],nav=document.querySelector('nav')
  for(const [category,list] of types){
    const title=document.createElement('h2')
    title.textContent=category
    nav.append(title)
    for(const [kind,name,color] of list){
      const i=choices.length,button=document.createElement('button')
      const number=document.createElement('span')
      number.textContent=String(i+1).padStart(2,'0')
      button.append(number,name)
      button.onclick=()=>select(i)
      nav.append(button)
      $('choose').add(new Option(name,i))
      choices.push({kind,name,color,button})
    }
  }
  let current,pool,night=0,paused=false,dirty=true,clock=0,distance=7,previous=performance.now()
  const modes=Array.from($('sky').children)
  function skyMode(i){
    night=[0,.57,1][i]
    modes.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
    scene.background.set([0xb5cbd8,0x958795,0x172335][i])
    scene.fog.color.copy(scene.background)
    sun.color.set([0xfff4dc,0xffc692,0xaebeff][i])
    sun.intensity=[2.19,.72,.068][i]
    hemi.intensity=[.816,.47,.116][i]
    scene.environmentIntensity=[.465,.247,.076][i]
    film.exposure=[.808,.925,1.12][i]
    dirty=true
  }
  modes.forEach((b,j)=>b.onclick=()=>skyMode(j))
  function arrange(){
    const {kind}=current,m=models[kind]
    const h=kind==='truck'||kind==='tanker'?3.2:kind==='ambulance'?2.87:m.roof
    const scale=Math.max(m.end*2,h*1.43)
    distance=Math.max(3.2*h,scale*1.37,scale/(.416*camera.aspect))
    controls.target.set(0,h*.476,0)
    controls.minDistance=Math.max(.52,scale*.25)
    controls.maxDistance=distance*3
    camera.position.set(-.742,.271,-.614).normalize().multiplyScalar(distance).add(controls.target)
    controls.update()
    dirty=true
  }
  function select(i){
    current=choices[i];$('choose').value=i
    const {name,kind}=current,m=models[kind]
    for(const choice of choices)choice.button.setAttribute('aria-current',String(choice===current))
    $('name').textContent=name
    $('details').textContent=`${(m.end*2).toFixed(2)} m long   ·   ${(m.w*2).toFixed(2)} m cab width   ·   ${(m.rear-m.axle).toFixed(2)} m wheelbase`
    pool?.dispose()
    pool=new VehiclePool(group,kit,kind,1)
    arrange()
  }
  $('choose').onchange=e=>select(Number(e.target.value))
  $('reset').onclick=arrange
  $('side').onclick=()=>{camera.position.set(-distance,.23,0).add(controls.target);controls.update()}
  $('rear').onclick=()=>{camera.position.set(.61,.278,.742).multiplyScalar(distance).add(controls.target);controls.update()}
  $('pause').onclick=e=>{paused=!paused;e.target.textContent=paused?'Resume':'Pause';dirty=true}
  for(const id of ['running','brake','turn'])$(id).onchange=()=>{dirty=true}
  controls.addEventListener('change',()=>{dirty=true})
  function resize(){
    const w=view.clientWidth,h=view.clientHeight
    const s=Math.min(devicePixelRatio,2,2080/w,1400/h)
    renderer.setSize(Math.round(w*s),Math.round(h*s),false)
    renderer.domElement.style.cssText='width:100%;height:100%'
    film.resize(renderer.domElement.width,renderer.domElement.height,true,4)
    camera.aspect=w/h;camera.updateProjectionMatrix()
    if(current)arrange()
  }
  function draw(now){
    const delta=Math.min(.12,(now-previous)/1000)
    previous=now
    if(!paused)clock+=delta
    if(dirty||(!paused&&(warning(current.kind)||+$('turn').value))){
      const running=$('running').checked
      pool.add(matrix,current.color??0xf1f2ee,0,+$('brake').checked,+$('turn').value,!running)
      pool.finish()
      updateVehicleLights(kit,clock,night)
      film.render(scene,camera)
      dirty=false
    }
    requestAnimationFrame(draw)
  }
  window.addEventListener('resize',resize)
  resize();skyMode(0);select(0)
  draw(performance.now())
  $('loading').remove()
}
start().catch(error=>{$('loading').textContent='This viewer needs WebGL 2. '+error.message;console.error(error)})
