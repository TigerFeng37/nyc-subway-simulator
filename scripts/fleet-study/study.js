import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RectAreaLightUniformsLib} from 'three/addons/lights/RectAreaLightUniformsLib.js'
import {saloonLighting} from '../../src/train/saloon-lighting.ts'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {loadStock,makeTrain,getTrainSpec} from '../../src/train/index.ts'
import {carNumber,nycRoute} from '../../src/train/fleet.ts'
import {interiorMounts} from './interior-mounts.mjs'
import {coupledPair,couplingPose,gangwayPose,railPath} from './curve.mjs'
import {bulletSvg,routeColor} from '../../src/nyc-brand.ts'
import {R160_PAGE_SECONDS} from '../../src/train/r160-led.ts'
import {R46_PAGE_SECONDS} from '../../src/train/nyc-displays.ts'
import {R211_PAGE_SECONDS} from '../../src/train/r211-led.ts'
import {atlasRoutes,atlasStops} from '../../src/nyc-atlas.ts'
import {AD_SECONDS} from '../../src/train/interior-media.ts'
import {MATRIX_SECONDS} from '../../src/train/r143-matrix.ts'
import {STATION_SECONDS} from '../../src/train/r211-panels.ts'

const codes=['T','N','Y','H','Mb','R46','Z','R68A','I','R160A','R160B','E','R179','A','G','S']
// Service excerpts for comparing paper masks, LED strips and advancing FIND panels.
const stops={
  "N":"8 Av|Fort Hamilton Pkwy|New Utrecht Av|18 Av|20 Av|Bay Pkwy|Kings Hwy|Av U|86 St|Coney Island–Stillwell Av",
  "B":"7 Av|Prospect Park|Church Av|Newkirk Plaza|Kings Hwy|Sheepshead Bay|Brighton Beach",
  "M":"Essex St|Marcy Av|Hewes St|Lorimer St|Flushing Av|Myrtle Av|Central Av|Knickerbocker Av|Myrtle–Wyckoff Avs|Seneca Av|Forest Av|Fresh Pond Rd|Middle Village–Metropolitan Av",
  "F":"Forest Hills–71 Av|75 Av|Kew Gardens–Union Tpke|Briarwood|Sutphin Blvd|Parsons Blvd|169 St|Jamaica–179 St",
  "C":"High St|Jay St–MetroTech|Hoyt–Schermerhorn Sts|Lafayette Av|Clinton–Washington Avs|Franklin Av|Nostrand Av|Kingston–Throop Avs|Utica Av|Ralph Av|Rockaway Av|Broadway Junction|Liberty Av|Van Siclen Av|Shepherd Av|Euclid Av",
  "3": "72 St|96 St|110 St–Malcolm X Plaza|116 St|125 St|135 St|145 St|Harlem–148 St",
  "6": "St Lawrence Av|Parkchester|Castle Hill Av|Zerega Av|Westchester Sq–E Tremont Av|Middletown Rd|Buhre Av|Pelham Bay Park",
  "D": "71 St|79 St|18 Av|20 Av|Bay Pkwy|25 Av|Bay 50 St|Coney Island–Stillwell Av",
  "2": "Franklin Av–Medgar Evers College|President St–Medgar Evers College|Sterling St|Winthrop St|Church Av|Beverly Rd|Newkirk Av–Little Haiti|Flatbush Av–Brooklyn College",
  "4": "176 St|Burnside Av|183 St|Fordham Rd|Kingsbridge Rd|Bedford Pk Blvd–Lehman College|Mosholu Pkwy|Woodlawn",
  "7": "74 St–Broadway|82 St–Jackson Hts|90 St–Elmhurst Av|Junction Blvd|103 St–Corona Plaza|111 St|Mets–Willets Point|Flushing–Main St",
  "L": "Graham Av|Lorimer St|Bedford Av|1 Av|3 Av|14 St–Union Sq|6 Av|8 Av",
  "E": "42 St–Port Authority|34 St–Penn Station|23 St|14 St|W 4 St–Washington Sq|Spring St|Canal St|World Trade Center",
  "G": "Bergen St|Carroll St|Smith–9 Sts|4 Av–9 St|7 Av|15 St–Prospect Park|Fort Hamilton Pkwy|Church Av",
  "A": "125 St|145 St|168 St|175 St|181 St|190 St|Dyckman St|Inwood–207 St",
  "SIR": "Jefferson Av|Dongan Hills|Old Town|Grasmere|Clifton|Stapleton|Tompkinsville|St George"
}
// Short journeys for the display study. These don't change the playable timetable.
// Kings Hwy on the Culver line and Kings Hwy on the Brighton line are two
// different stops. Only the second has the photographed exit diagram.
const fullLine=(route,reverse=false)=>{
  const names=atlasRoutes[route].map(id=>atlasStops[id].name.replaceAll('-','–'))
  return (reverse?names.toReversed():names).join('|')
}
const programs={
  I:[
    {id:'eighth',route:'L',path:stops.L},
    {id:'canarsie',route:'L',path:fullLine('L')},
    {id:'jamaica',route:'J',path:fullLine('J',true)},
    {id:'broad',route:'Z',express:true,path:fullLine('Z')}
  ],
  Y:[
    {id:'flatbush',route:'2',express:true,path:stops[2]},
    {id:'dyre',route:'5',express:true,path:fullLine('5',true)},
    {id:'south-ferry',route:'1',path:fullLine('1')},
    {id:'pelham',route:'6',path:fullLine('6',true)},
    {id:'city-hall',route:'6',express:true,path:fullLine('6X')}
  ],
  H:[
    {id:'lenox',route:'3',express:true,path:stops[3]},
    {id:'new-lots',route:'3',express:true,path:fullLine('3')}
  ],
  N:[
    {id:'woodlawn',route:'4',express:true,path:stops[4]},
    {id:'utica',route:'4',express:true,path:fullLine('4')}
  ],
  Mb:[
    {id:'pelham',route:'6',path:stops[6]},
    {id:'city-hall',route:'6',express:true,path:fullLine('6X')},
    {id:'south-ferry',route:'1',path:fullLine('1')},
    {id:'grand-central',route:'S',path:fullLine('S')}
  ],
  T:[
    {id:'main',route:'7',path:stops[7]},
    {id:'yards',route:'7',express:true,path:fullLine('7X')}
  ],
  A:[
    {id:'inwood',route:'A',express:true,path:stops.A},
    {id:'rockaway',route:'A',path:stops.C.slice(stops.C.indexOf('Lafayette Av'))+
      '|Grant Av|80 St|88 St|Rockaway Blvd|Aqueduct–N Conduit Av|Howard Beach–JFK Airport|Broad Channel|Beach 67 St|Beach 60 St|Beach 44 St|Beach 36 St|Beach 25 St|Far Rockaway–Mott Av'},
    {id:'euclid',route:'C',path:stops.C},
    {id:'brighton',route:'B',express:true,path:stops.B},
    {id:'culver',route:'F',path:'Kings Hwy|Avenue U|Avenue X',at:true},
    {id:'brighton-line',route:'Q',express:true,at:true,platform:true,car:6,
      path:'Kings Hwy|Avenue M|Avenue J|Avenue H|Newkirk Plaza|Cortelyou Rd|Beverley Rd|Church Av|Parkside Av|Prospect Park|7 Av|Atlantic Av–Barclays Ctr|DeKalb Av|Canal St|14 St–Union Sq|34 St–Herald Sq|Times Sq–42 St|57 St–7 Av|Lexington Av/63 St|72 St|86 St|96 St'}
  ],
  G:[
    {id:'church',route:'G',path:stops.G},
    {id:'court',route:'G',path:'Myrtle–Willoughby Avs|Flushing Av|Broadway|Metropolitan Av|Nassau Av|Greenpoint Av|21 St|Court Sq'}
  ],
  S:[
    {id:'george',route:'SIR',path:stops.SIR},
    {id:'tottenville',route:'SIR',express:true,path:"Great Kills|Eltingville|Annadale|Huguenot|Prince's Bay|Pleasant Plains|Richmond Valley|Arthur Kill|Tottenville"}
  ]
}
const byId=id=>document.getElementById(id)
const status=byId('status'),picker=byId('series'),canvas=byId('stage')
const run=byId('run'),carIndex=byId('carIndex'),doors=byId('doors')
const buttons=attr=>[...document.querySelectorAll('[data-'+attr+']')]
const viewButtons=buttons('view'),carButtons=buttons('car')
const perchButton=viewButtons.find(b=>b.dataset.view==='perch')
const passageButton=viewButtons.find(b=>b.dataset.view==='passage')
const routeButton=viewButtons.find(b=>b.dataset.view==='route')
const deskButton=viewButtons.find(b=>b.dataset.view==='desk')
const ledButton=viewButtons.find(b=>b.dataset.view==='led')
const bend=byId('bend'),cabEnds=buttons('end')
const notch=byId('notch'),speed=byId('speed')
const splitBench=series=>/^R(142|143|160|179|188)/.test(series)
const smee=series=>/^R(46|62A?|68A?)$/.test(series)

function bytes(block){
  const raw=block.textContent.trim()
  return Uint8Array.fromBase64?Uint8Array.fromBase64(raw):Uint8Array.from(atob(raw),c=>c.charCodeAt(0))
}

// Each selection inflates only its two GLBs and optional lighting grid.
const files=new Map(),models=new Map()
async function unpack(path,source=path){
  const stream=new Blob([bytes(models.get(source))]).stream().pipeThrough(new DecompressionStream('gzip'))
  const data=await new Response(stream).arrayBuffer()
  const type=path.endsWith('.bin')?'application/octet-stream':'model/gltf-binary'
  files.set(path,URL.createObjectURL(new Blob([data],{type})))
}
function release(path){
  if(files.has(path))URL.revokeObjectURL(files.get(path))
  files.delete(path)
}
async function load(spec,pilot){
  const paths=['cab','coach'].map(type=>'/models/trains/'+spec.series+'-'+type+'.glb')
  const lighting='/models/trains/lighting/'+spec.series+'.bin'
  if(models.has(lighting))paths.push(lighting)
  try{
    const results=await Promise.allSettled(paths.map(path=>unpack(path,
      pilot&&path.endsWith('.glb')?path.replace('R211A-','R211A-pilot-'):path)))
    for(const result of results)if(result.status==='rejected')throw result.reason
    return await loadStock(spec)
  }finally{paths.forEach(release)}
}

function track(scene){
  const root=new T.Group()
  const geometry=new T.BoxGeometry()
  const steel=new T.MeshStandardMaterial({color:0x686561,metalness:.72,roughness:.49})
  const head=new T.MeshStandardMaterial({color:0xadb0b1,metalness:.88,roughness:.29})
  const timber=new T.MeshStandardMaterial({color:0x544c45,roughness:.94})
  const strips=[]
  function strip(g,material,scale,overrun){
    // Always sweep the straight rest coordinates. Dragging back and forth
    // must not round off the rail heads or deform the contact shadow.
    strips.push({g,rest:g.attributes.position.clone(),scale,overrun})
    const mesh=new T.Mesh(g,material)
    root.add(mesh)
    return mesh
  }
  function pair(mat,y,w,h){
    for(const s of [-1,1]){
      const rail=strip(new T.BoxGeometry(w,h,1,1,1,80).translate(s*.752,y,0),mat,1,1.3)
      rail.castShadow=rail.receiveShadow=true
    }
  }
  pair(head,-.018,.069,.036)
  pair(steel,-.091,.023,.11)
  pair(steel,-.152,.144,.025)
  // Reserve enough sleepers for a full eight-car, 600-foot train.
  const ties=new T.InstancedMesh(geometry,timber,320)
  const clips=new T.InstancedMesh(geometry,steel,640)
  for(const m of [ties,clips]){m.castShadow=m.receiveShadow=true;root.add(m)}
  const ground=new T.Mesh(new T.PlaneGeometry(230,230),new T.ShadowMaterial({opacity:.20}))
  ground.rotation.x=-Math.PI/2
  ground.position.y=-.272
  ground.receiveShadow=true
  const paper=document.createElement('canvas')
  paper.width=192;paper.height=768
  const ctx=paper.getContext('2d')
  ctx.filter='blur(17px)'
  ctx.fillStyle='#141518'
  ctx.fillRect(42,35,108,698)
  strip(new T.PlaneGeometry(4.9,1,1,80).rotateX(-Math.PI/2).translate(0,-.270,0),
    new T.MeshBasicMaterial({map:new T.CanvasTexture(paper),transparent:true,opacity:.54,depthWrite:false}),1.13,0)
  scene.add(root,ground)
  const matrix=new T.Matrix4()
  let lastLength,lastRadius
  return (length,origin=0,radius=0)=>{
    if(length===lastLength&&radius===lastRadius)return
    lastLength=length
    lastRadius=radius
    // Use the same arc length and frame for both rails, ties and clips.
    function pose(x,y,s){
      if(!radius)return matrix.makeTranslation(x,y,s)
      const angle=s/radius
      return matrix.makeRotationY(angle).setPosition(
        origin-(radius-x)*Math.cos(angle),y,(radius-x)*Math.sin(angle))
    }
    for(const {g,rest,scale,overrun} of strips){
      const p=g.attributes.position
      for(let i=0;i<rest.count;i++){
        const m=pose(rest.getX(i),rest.getY(i),rest.getZ(i)*(length*scale+overrun)).elements
        p.setXYZ(i,m[12],m[13],m[14])
      }
      p.needsUpdate=true
      g.computeVertexNormals()
      g.computeBoundingSphere()
    }
    ties.count=Math.round((length+1)/.612)
    clips.count=ties.count*2
    for(let i=0;i<ties.count;i++){
      const z=(i-(ties.count-1)/2)*.612
      ties.setMatrixAt(i,pose(0,-.219,z).scale(new T.Vector3(2.49,.106,.213)))
      for(const j of [0,1])clips.setMatrixAt(i*2+j,pose(j?-.752:.752,-.166,z).scale(new T.Vector3(.274,.025,.177)))
    }
    for(const obj of [ties,clips]){obj.instanceMatrix.needsUpdate=true;obj.computeBoundingSphere()}
  }
}

function studio(scene,renderer){
  const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment()
  const studio=pmrem.fromScene(room,.032,.1,100,{size:256})
  scene.environment=studio.texture
  scene.environmentIntensity=.66
  room.dispose()
  pmrem.dispose()
  const key=new T.DirectionalLight(0xfff6e8,2.15)
  key.position.set(-5,9,-4)
  key.castShadow=true
  key.shadow.mapSize.set(2048,2048)
  Object.assign(key.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.01,far:32})
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias=.014
  key.shadow.bias=-.00025
  key.shadow.radius=4
  const rim=new T.DirectionalLight(0xc6ddff,1.36)
  rim.position.set(4,3,2)
  const sky=new T.HemisphereLight(0xf0f5ff,0xb1a097,.93)
  scene.add(key,key.target,rim,sky)
  // Elongated highlights follow the actual position of the coves in the
  // inspection views. In the driving sim the car shares a local point light
  // and baked bounce instead of two extra area lights per visible vehicle.
  RectAreaLightUniformsLib.init()
  const strips=[new T.RectAreaLight(),new T.RectAreaLight()]
  scene.add(...strips)
  return {saloon(f,inside,cab,reverse){
    const profile=saloonLighting(f.series)
    for(const [i,lamp] of strips.entries()){
      lamp.visible=inside
      lamp.color.fromArray(profile.tint)
      lamp.intensity=profile.fill*2.0
      lamp.width=.158
      lamp.height=f.length-2*f.endSetback-(cab?1.4:0)
      lamp.rotation.x=-Math.PI/2
      lamp.position.set((i?1:-1)*(f.width/2-.424),f.floor+1.976,cab?(reverse?-.70:.70):0)
    }
  },lighting(tunnel,full){
    // Remove only the exterior studio lighting. The car keeps its own
    // diffuser strength, bounce and display materials at the same exposure.
    key.intensity=tunnel?.08:2.15
    rim.intensity=tunnel?.035:1.36
    sky.intensity=tunnel?.092:.93
    scene.environmentIntensity=tunnel?.138:full?.255:.66
    scene.background=tunnel?new T.Color(0x0b1017):null
  },focus(z){
    key.position.z=z-(z===0?4:7.5)
    key.target.position.z=z
  },dispose:()=>studio.dispose()}
}

const directions={scale:[-1,0,0],angle:[-.65,.132,-.76],front:[0,0,-1],left:[-1,.025,0],right:[1,.025,0],roof:[-.22,1,0]}
const interiorViews=['inside','bulkhead','window','reveal','armrest','maps','rack','seats','display','vestibule','perch','hvac','desk','passage']
// Fit both sides of the projected box to the frame in perspective.
// A side profile needs a much smaller stand-off than a three-quarter view.
function frame(camera,controls,f,view,car,rear,mount){
  const inside=interiorViews.includes(view)
  document.body.classList.toggle('inside',inside)
  byId('hint').textContent=inside?'Drag to look around · Scroll to zoom':'Drag to orbit · Scroll to zoom · Right-drag to pan'
  // Give the painted inserts and rivets sufficient depth precision on the
  // telephoto side views. Close-up interiors need the nearer clipping plane.
  camera.near=inside?.012:view==='train'?.42:.16
  camera.far=view==='train'?460:350
  camera.fov=inside?Math.min(87,68+Math.max(0,1.45-camera.aspect)*16):view==='front'?19:24
  camera.updateProjectionMatrix()
  controls.enablePan=controls.enableZoom=!inside
  // OrbitControls keeps the one-finger rotation active if a disabled
  // dolly gesture returns early. Let the interior pinch handler own it.
  controls.touches.TWO=inside?null:T.TOUCH.DOLLY_PAN
  controls.minDistance=inside?.035:.24
  controls.maxDistance=inside?.035:220
  controls.minPolarAngle=.01
  controls.maxPolarAngle=inside?Math.PI-.01:Math.PI*.57
  const target=controls.target
  if(view==='train'){
    // Telephoto view from the adjacent track. Fit the leading cheek
    // and the far end with the same perspective as the elevated 3 train.
    const length=f.count*f.length,side=11.65,lead=59.53
    const left=Math.atan((side+f.width/2)/lead)
    const right=Math.atan((side-f.width/2)/(lead+length))
    const yaw=(left+right)/2
    camera.position.set(-side,2.24,-length/2-lead)
    target.copy(camera.position).add(new T.Vector3(Math.sin(yaw),-.006,Math.cos(yaw)).setLength(lead+f.length))
    camera.fov=T.MathUtils.radToDeg(2*Math.atan(Math.max(.036,Math.tan((left-right)/2)/(.865*camera.aspect))))
    camera.updateProjectionMatrix()
  }else if(view==='passage'){
    // Eye and focus are in the joint frame so this also works while
    // changing the relative angle between the two gangway halves.
    camera.position.set(.519,f.floor+1.34,-2.57)
    target.copy(camera.position).add(new T.Vector3(-.634,-.713,3.80).setLength(.035))
    camera.fov=Math.min(98,83+Math.max(0,1.3-camera.aspect)*25)
    camera.updateProjectionMatrix()
  }else if(view==='desk'){
    const x=(f.width/2-.100+.368)/2
    camera.position.set(x,f.floor+1.47,-f.length/2+1.07)
    const ntt=f.series.startsWith('R1')||f.series.startsWith('R2')
    const sideDesk=/^R(143|160|179)/.test(f.series)
    target.copy(camera.position).add(new T.Vector3(.023,sideDesk?-.844:ntt?-.710:-.478,-.735).setLength(.035))
    camera.fov=Math.min(102,(sideDesk?82:ntt?78:63)+Math.max(0,1.3-camera.aspect)*36)
    camera.updateProjectionMatrix()
  }else if(view==='truck'){
    target.set(-f.width/2+.38,.633,-f.truckSpacing/2)
    camera.position.copy(target).add(new T.Vector3(-1,.04,-.28).setLength(Math.max(5.2,9.45/camera.aspect)))
  }else if(view==='route'){
    // Sight across the crown from above. Use the sign's local centre so
    // the rear-cab rotation below applies to both the lens and the eye.
    target.copy(car.getObjectByName('sign_front_route').position)
    const right=f.series.startsWith('R211')
    const offset=right?new T.Vector3(-.52,.135,-1):new T.Vector3(1.35,.51,-1)
    camera.position.copy(target).add(offset.setLength(Math.max(right?1.54:1.68,1.52/camera.aspect)))
  }else if(view==='led'){
    // The merged mesh keeps the first side panel's original pivot.
    const led=car.getObjectByName('sign_side_destination')
    led.getWorldPosition(target)
    const normal=new T.Vector3().fromBufferAttribute(led.geometry.attributes.normal,0)
    camera.position.copy(target).addScaledVector(normal,Math.max(1.5,4.15/camera.aspect))
  }else if(view==='bonnet'&&f.series.startsWith('R211')){
    // A low angle shows the raked glazing, the cheek and the cab stripe.
    target.set(0,1.93,-f.length/2+.91)
    camera.position.copy(target).add(new T.Vector3(.71,-.055,-1).setLength(Math.max(10.4,11.8/camera.aspect)))
  }else if(view==='bonnet'){
    // Look over the cap at the step, keeping the side return in view.
    target.set(0,2.34,-f.length/2+.21)
    camera.position.copy(target).add(new T.Vector3(.32,.87,-1).setLength(Math.max(7.8,9.4/camera.aspect)))
  }else if(view==='coupled'&&f.series.startsWith('R211')){
    // Sight down the narrow gap from the platform, just off perpendicular.
    target.set(-f.width/2+.19,f.floor+.87,0)
    camera.position.copy(target).add(new T.Vector3(-1,.035,.17).setLength(Math.max(8.4,5.05/camera.aspect)))
  }else if(view==='coupled'){
    // See the angle of the near cheek and the drawbar contact below it.
    target.set(-f.width/2+.32,1.92,0)
    camera.position.copy(target).add(new T.Vector3(-1,.115,-.19).setLength(Math.max(9.2,5.6/camera.aspect)))
  }else if(view==='doorway'){
    // The leading pair moves with the cab wrap. Keep the entire opening
    // visible when the canvas is narrower than the doorway is tall.
    target.set(-f.width/2,f.floor+1.05,f.doors[0])
    const halfHeight=Math.max(1.25,(f.doorWidth/2+.24)/camera.aspect)
    camera.position.copy(target)
    camera.position.x-=halfHeight/Math.tan(camera.fov*Math.PI/360)
  }else if(view==='bulkhead'){
    const end=mount.end
    const cab=end<0&&!!car.getObjectByName('cab_screen')
    const wall=end*(f.length/2-(cab?1.4:f.endSetback))
    // Stand between the last pole and the wall. A longer setback puts
    // the R160 and R211 multi-branch posts between us and the end door.
    const setback=smee(f.series)?1.74:Math.min(1.99,Math.abs((cab?f.doors[0]:f.doors.at(-1))-wall)-.254)
    camera.position.set(.06,f.floor+1.16,wall-end*setback)
    target.set(0,f.floor+1.108,wall).sub(camera.position).setLength(.035).add(camera.position)
    const halfHeight=Math.max(!cab&&smee(f.series)?1.37:1.18,(f.width/2+.035)/camera.aspect)
    camera.fov=T.MathUtils.radToDeg(2*Math.atan(halfHeight/setback))
    camera.updateProjectionMatrix()
  }else if(view==='vestibule'){
    const x=.69
    camera.position.set(-mount.side*x,f.floor+1.04,mount.center.z)
    target.copy(camera.position)
    target.x+=mount.side*.035
    const halfHeight=Math.max(1.36,(f.doorWidth/2+.23)/camera.aspect)
    camera.fov=T.MathUtils.radToDeg(2*Math.atan(halfHeight/(x+f.width/2-.22)))
    camera.updateProjectionMatrix()
  }else if(view==='reveal'||view==='armrest'){
    // Look obliquely along the jamb so the distance from the liner to
    // the glass is visible. Keep the elbow ledges in the long-car view.
    const {center:{z},side,direction}=mount,eye=camera.position
    const x=f.width/2-.10,y=f.floor
    const focus=new T.Vector3()
    let fov
    if(view==='armrest'){
      eye.set(side*.575,y+.904,z+direction*.419)
      focus.set(side*(x-.007),y+.688,z)
      fov=39
    }else if(f.series==='R211A'&&mount.side<0&&mount.bay===2){
      // Look past the L6 window toward L7 and the passenger end door.
      // The pilot and the in-service build use the same camera.
      // Fit the sash corners, seat rim and quarter light in the 4:3
      // delivery view. Turn toward the recess on narrow phone screens.
      const portrait=T.MathUtils.clamp((1.30-camera.aspect)/.74,0,1)
      const yaw=.497+.102*portrait,down=.178-.073*portrait
      eye.set(.63,y+1.397,z-2.967)
      focus.copy(eye).add(new T.Vector3(-Math.sin(yaw),-Math.tan(down),Math.cos(yaw)))
      fov=38.1
    }else if(f.length>22){
      eye.set(-side*.12,y+1.105,z+side*1.22)
      focus.set(side*1.063,y+.951,z+side*.101)
      fov=60
    }else{
      eye.set(side*(x-1.066),y+1.395,z+side*1.02)
      focus.set(side*(x-.112),y+1.258,z-side*.16)
      fov=65
    }
    target.subVectors(focus,eye).setLength(.035).add(eye)
    camera.fov=Math.min(94,fov+Math.max(0,1.32-camera.aspect)*34)
    camera.updateProjectionMatrix()
  }else if(view==='window'||view==='maps'||view==='rack'||
           view==='display'&&!car.getObjectByName('display_door')){
    const {center,normal,width}=mount
    const rack=view==='rack',windowView=view==='window'
    const distance=windowView?.292:.85
    const sliced=rack&&splitBench(f.series)
    const halfHeight=sliced?.8:rack?.92:windowView?.26:width*.68
    const halfWidth=sliced?(f.doors[1]-f.doors[0]-f.doorWidth)*.55:rack?1.89:width*.61
    if(rack){
      // Stay just inside the aisle stanchions, below the continuous grab
      // rail. A centred, level view preserves the shape of printed cards.
      const side=mount.side
      center.y=f.floor+1.397
      center.x=side*(f.width/2-.206)
      camera.position.set(side*.087,center.y,center.z)
      if(sliced)center.y=camera.position.y=f.floor+1.465
    }else camera.position.copy(center).addScaledVector(normal,distance)
    const range=camera.position.distanceTo(center)
    camera.fov=T.MathUtils.radToDeg(2*Math.atan(Math.max(halfHeight,halfWidth/camera.aspect)/range))
    target.subVectors(center,camera.position).setLength(.035).add(camera.position)
    camera.updateProjectionMatrix()
  }else if(view==='display'||view==='seats'||view==='perch'||view==='hvac'){
    // Stock batching preserves the first pair of display pivots, even when
    // the FIND unit is offset from the nearest door or is on the other wall.
    const panel=car.getObjectByName('display_door')
    const focus=new T.Vector3(),eye=camera.position
    if(view==='hvac'&&f.series.startsWith('R160')){
      // Stand just beside the last centre pole, facing the passenger end.
      // Its position shifts with the cab car's asymmetric door layout.
      const pole=(f.doors.at(-1)+f.doors.at(-2))/2
      const screen=Math.abs(car.getObjectByName('display_aisle').position.z)
      // The refurbished car has three branches around the centre post.
      const split=f.series==='R160'
      const z=pole+(split?.026:-.032)
      const distance=screen-z
      const rise=Math.min(.51,.68*distance)
      eye.set(split?-.268:-.143,f.floor+2.0833-rise,z)
      focus.set(-.08,eye.y+.23,f.length/2-.22)
      const halfHeight=Math.max(.864,1.13/(distance*camera.aspect))
      camera.fov=Math.min(106,T.MathUtils.radToDeg(2*Math.atan(halfHeight)))
    }else if(view==='hvac'){
      // Look up at the step in the ceiling just before the last door.
      // Step back on narrow screens, keeping the nearest aisle post clear.
      const z=smee(f.series)?f.doors.at(-1)-f.doorWidth/2-.30:Math.abs(car.getObjectByName('display_aisle').position.z)
      const distance=T.MathUtils.clamp(.84/camera.aspect,1,1.65)
      eye.set(.52,f.floor+1.32,z-distance)
      focus.set(.03,f.floor+2.05,z+.31)
      const halfHeight=Math.tan(T.MathUtils.degToRad(25))*Math.max(1,(16/9)/camera.aspect)
      camera.fov=Math.min(89,T.MathUtils.radToDeg(2*Math.atan(halfHeight)))
    }else if(view==='perch'){
      // Look past the centre loop toward the cabinet beside the last left door.
      const z=f.doors.at(-1)
      eye.set(.12,f.floor+1.33,z+.33)
      focus.set(-f.width/2+.23,f.floor+.94,z+1.38)
      const halfHeight=Math.tan(T.MathUtils.degToRad(33))/Math.min(1,camera.aspect)
      camera.fov=Math.min(92,T.MathUtils.radToDeg(2*Math.atan(halfHeight)))
    }else if(view==='display'&&panel){
      focus.copy(mount.center)
      const normal=mount.normal
      // Look from between the sidewall and the overhead handrail on FIND cars.
      // Preserve the visible span of the panel when moving the eye inboard.
      const distance=f.series.startsWith('R62')?.30:f.series.startsWith('R211')?.88:f.series==='R179'?.259:.326
      eye.copy(focus).addScaledVector(normal,distance)
      const halfWidth=f.series.startsWith('R62')?.81:f.series.startsWith('R211')?.89:1.18
      camera.fov=T.MathUtils.radToDeg(2*Math.atan(Math.max(.29,halfWidth/camera.aspect)/distance))
    }else{
      const z=mount.center.z
      const long=f.length>22
      focus.set(mount.side*(f.width/2-.42),f.floor+.8,z)
      eye.set(mount.side*(long?-.45:.14),f.floor+1.37,z+(long?1.15:.64))
      camera.fov=long?71:89
    }
    camera.updateProjectionMatrix()
    target.subVectors(focus,eye).setLength(.035).add(eye)
  }else if(view==='nose'&&/^(R46|R68A?)$/.test(f.series)){
    // Low three-quarter view of the compound dome. Turn towards the
    // storm door as the viewer narrows to keep both corner posts visible.
    const portrait=T.MathUtils.clamp((1.74-camera.aspect)/.92,0,1)
    const yaw=.448+.197*portrait, pitch=-.076
    camera.position.set(-2.656,2.449,-f.length/2-3.29)
    target.copy(camera.position).add(new T.Vector3(Math.sin(yaw),Math.tan(pitch),Math.cos(yaw)).setLength(4.33))
    camera.fov=T.MathUtils.radToDeg(2*Math.atan(Math.max(.426,.414/camera.aspect)))
    camera.updateProjectionMatrix()
  }else if(view==='nose'){
    target.set(0,1.98,-f.length/2+.6)
    camera.position.copy(target).add(new T.Vector3(-.73,.21,-1).setLength(Math.max(9.35,10/camera.aspect)))
  }else if(inside){
    const place=mount.aisle,heading=place<0?1:-1
    const z=place>0?f.doors.at(-1)-.18:place<0?f.doors[0]+.23:.71
    camera.position.set(-heading*.172,f.floor+1.49,z)
    target.copy(camera.position).add(new T.Vector3(heading*.001,-.003,heading*.035))
  }else{
    const back=new T.Vector3(...directions[view]).normalize()
    const right=new T.Vector3().crossVectors(camera.up,back).normalize()
    const up=new T.Vector3().crossVectors(back,right)
    // One common camera and rail datum across all classes in Scale view.
    if(view==='scale'){
      f={...f,length:22.86,width:3.048,height:3.696}
      byId('hint').textContent='Same camera distance for all cars · Switch class to compare'
    }
    const samples=[]
    for(const s of [-1,1])for(const t of [-1,1])for(const r of [-1,1]){
      samples.push(new T.Vector3(s*f.width/2,t*(f.height+.27)/2,r*f.length/2))
    }
    const half=Math.tan(camera.fov*Math.PI/360)
    function fit(axis,span){
      const reach=sign=>Math.max(...samples.map(p=>p.dot(back)+sign*p.dot(axis)/span))
      const lo=reach(-1),hi=reach(1)
      target.addScaledVector(axis,(hi-lo)*span/2)
      return (lo+hi)/2
    }
    target.set(0,(f.height-.27)/2,0)
    const distance=Math.max(fit(right,half*camera.aspect*.88),fit(up,half*.88))
    camera.position.copy(target).addScaledVector(back,distance)
  }
  if(rear){
    camera.position.applyAxisAngle(camera.up,Math.PI)
    target.applyAxisAngle(camera.up,Math.PI)
  }
  camera.userData.maxFov=Math.max(100,camera.fov)
  controls.update()
}

function caption(stock,train,visible,route,destination){
  const f=stock.spec,{left,right}=train.layout[visible[0]]
  byId('bullet').innerHTML=bulletSvg(route)
  byId('title').textContent=f.series+' · '+(visible.length>2?visible.length+' cars':visible.map(i=>carNumber(f,i)).join(' / '))
  byId('caption').textContent=(f.width<2.7?'A Division':f.series==='R211S'?'Staten Island Railway':'B Division')+
    '  /  '+(f.length>22?'75':f.length<16?'51':'60')+' ft'+(f.series==='R160'?' · Refurbished':'')+'  /  '+destination
  for(const dim of ['length','width','height'])byId(dim).textContent=f[dim].toFixed(3)+' m'
  byId('opening').textContent=Math.round(f.doorWidth*1000).toLocaleString('en-US')+' mm'
  const staggered=left.some((value,i)=>value!==right[i])
  byId('banks').textContent=staggered?'Staggered doors':'Opposing doors'
  const plan=byId('plan')
  plan.setAttribute('aria-label',left.length+' doors per side, '+byId('banks').textContent)
  const scale=208/22.86, span=scale*f.length
  plan.innerHTML='<rect x="'+(108-span/2)+'" y="5" width="'+span+'"  height="22" rx="4" fill="none" stroke="currentColor" stroke-width="1.4"/>'+
    [right,left].map((bank,i)=>bank.map(z=>'<rect x="'+(108+scale*(z-f.doorWidth/2))+'" y="'+(i?23:1)+'" width="'+scale*f.doorWidth+'" height="8" rx="1" fill="'+routeColor(route)+'"/>').join('')).join('')
}

async function start(){
  document.title='NYC Subway Sim · Fleet study'
  for(const node of document.querySelectorAll('[data-model]'))models.set(node.dataset.model,node)
  for(const node of document.querySelectorAll('[data-lighting]'))models.set(node.dataset.lighting,node)
  for(const node of document.querySelectorAll('[data-art]')){
    files.set(node.dataset.art,URL.createObjectURL(new Blob([bytes(node)],{type:'image/png'})))
    node.remove()
  }
  T.DefaultLoadingManager.setURLModifier(url=>files.get(url)??url)
  for(const code of codes){
    const {series}=getTrainSpec(code)
    if(models.has('/models/trains/'+series+'-cab.glb'))picker.add(new Option(series,code))
  }
  const family=['R160','R211'].find(name=>Array.from(picker.options).every(option=>option.text.startsWith(name)))
  const couplings=document.body.dataset.study==='couplings'
  const legacyStudy=document.body.dataset.study==='smee'
  const modernStudy=document.body.dataset.study==='ntt'
  const interiors=document.body.dataset.study==='interiors'
  if(interiors){
    picker.value='I'
    document.title='NYC Subway Sim · Passenger interiors'
    if(models.has('/models/trains/R211A-pilot-cab.glb')){
      programs.A.splice(1,0,{...programs.A[0],id:'pilot-4060',title:'A · 4060 pilot · Yellow rails',pilot:true})
    }
  }else if(legacyStudy){
    picker.value='H'
    document.title='NYC Subway Sim · R62, R46 and R68'
  }else if(modernStudy){
    picker.value='A'
    document.title='NYC Subway Sim · New Technology Trains'
  }else if(couplings){
    picker.value='A'
    document.title='NYC Subway Sim · R160 and R211 couplings'
  }else if(family){
    picker.value=family==='R211'?'A':'E'
    document.title='NYC Subway Sim · '+family
  }
  if(!picker.value)picker.selectedIndex=0
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(24,1,.012,350)
  camera.position.set(-10,4,-12)
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.01
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  const environment=studio(scene,renderer)
  const tunnel=byId('tunnel'),bulkhead=byId('bulkhead-view')
  tunnel.hidden=!interiors
  byId('reveal-view').hidden=!interiors
  const location=byId('positions')
  let dark=false,position=0,locations=0
  // Only the straight-on ad inspection cuts away the chrome upright
  // between the two bench halves. A near-plane cut through the whole
  // shell would open the ceiling and floor on portrait screens.
  renderer.localClippingEnabled=interiors
  let cutaway
  function showUpright(){
    if(!cutaway)return
    cutaway.clippingPlanes=null
    cutaway.clipIntersection=false
    cutaway=undefined
  }
  function inspectRack(body,mount,spec){
    if(!splitBench(spec.series))return
    const chrome=body?.children.find(o=>o.material?.name==='chrome')?.material
    if(!chrome)return
    const {side,center:{z}}=mount
    const plane=(x,y,z,k)=>new T.Plane(new T.Vector3(x,y,z),k)
    chrome.clippingPlanes=[
      plane(0,0,1,-z-.039),plane(0,0,-1,z-.039),
      plane(side,0,0,.45-spec.width/2),plane(-side,0,0,spec.width/2-.81),
      plane(0,1,0,-spec.floor-1.943)
    ]
    chrome.clipIntersection=true
    cutaway=chrome
  }
  const fitTrack=track(scene)
  const controls=new OrbitControls(camera,canvas)
  let stock,train,car=couplings?1:0,view=interiors?'inside':couplings?'coupled':legacyStudy||modernStudy?'nose':family==='R211'?'bonnet':family==='R160'?'nose':'angle'
  let motion=0,openness=0,goal=0,prev=0
  let station,calls,step,clock=0,route
  let visible=[],trailing=false
  function setStop(){
    station=calls[step].name
    byId('stop').textContent=station
    byId('advance').title='Next stop · '+calls[(step+1)%calls.length].name
  }
  function update(v){
    const desk=view==='desk'
    const handle=desk?notch.valueAsNumber:-4
    if(desk){
      const label=handle===-9?'EB':handle<0?'B'+(-handle):handle?'P'+handle:'N'
      byId('position').value=label
      notch.setAttribute('aria-valuetext',label)
      byId('mph').value=speed.value
    }
    train.update(desk?speed.valueAsNumber*1.609344:0,handle,v,v,clock,station,Boolean(goal),65)
  }
  function draw(){
    if(train)renderer.render(scene,camera)
  }
  function animate(now){
    motion=0
    if(!train)return
    openness+=Math.sign(goal-openness)*Math.min(Math.abs(goal-openness),(now-prev)/1250)
    prev=now
    const v=openness*openness*(3-2*openness)
    update(v)
    renderer.shadowMap.needsUpdate=true
    draw()
    if(openness!==goal)motion=requestAnimationFrame(animate)
  }
  function place(){
    const f=stock.spec
    environment.focus(view==='train'?-(f.count-1)*f.length/2:0)
    if(view==='train'){
      const path=railPath()
      for(const [i,obj] of train.cars.entries()){
        const z=(i-(f.count-1)/2)*f.length
        obj.rotation.y=0
        obj.position.set(0,0,z)
        train.placeTrucks?.(i,-z,path)
      }
      fitTrack(f.length*f.count)
    }else if(visible.length===2){
      const {cars,origin,radius}=(train.openGangway?gangwayPose:couplingPose)(f,bend.valueAsNumber)
      const rail=railPath(origin,radius)
      visible.forEach((i,j)=>{
        const {x,z,yaw}=cars[j]
        train.cars[i].rotation.y=yaw
        train.cars[i].position.set(x,0,z)
        train.placeTrucks?.(i,radius?-yaw*radius:-z,rail)
      })
      fitTrack(2*f.length,origin,radius)
      byId('degrees').value=bend.value+'°'
      bend.setAttribute('aria-valuetext',radius?bend.value+' degrees':'Straight')
    }else{
      const obj=train.cars[visible[0]]
      obj.rotation.y=0
      obj.position.set(0,0,0)
      train.placeTrucks?.(visible[0],0,railPath())
      fitTrack(f.length)
    }
    update(openness*openness*(3-2*openness))
    renderer.shadowMap.needsUpdate=true
  }
  function setView(next){
    if(!train)return
    if(view!==next)position=0
    view=next
    const coupled=view==='coupled'||view==='passage'
    // Grazing reflections along a full train cover most of each side
    // sheet. Turn the softbox away from the roof in the long-lens view.
    const full=view==='train'
    document.body.classList.toggle('full-train',full)
    environment.lighting(dark,full)
    scene.environmentRotation.y=full?-.35:0
    // White enamel, translucent seat edges and satin wall panels pick up
    // both the studio sky and the baked fluorescent bounce in the saloon.
    renderer.toneMappingExposure=interiorViews.includes(view)?.74:full?.86:.90
    byId('drive').hidden=view!=='desk'
    const board=stock.cab.getObjectByName('display_door')
    document.body.classList.toggle('hide-call',view==='desk'||view==='passage'||
      interiors&&(!board||['window','maps','bulkhead','rack','seats','reveal','armrest','vestibule'].includes(view)))
    const showEnds=car===0&&['front','nose','bonnet','route','train'].includes(view)
    const rear=showEnds&&trailing&&view!=='train'
    byId('cab-ends').hidden=!showEnds
    byId('curve').hidden=!coupled
    const selectedEnd=view==='train'?'train':rear?'rear':'lead'
    for(const button of cabEnds){
      if(button.dataset.end==='train')button.hidden=false
      button.setAttribute('aria-pressed',String(button.dataset.end===selectedEnd))
    }
    carIndex.hidden=view!=='display'||run.hidden
    visible=view==='train'?train.cars.map((_,i)=>i):coupled?coupledPair(train.layout,car):
      [rear?train.cars.length-1:carIndex.hidden?car:+carIndex.value]
    const kind=carIndex.hidden?car:train.layout[visible[0]].cab?0:1
    for(const b of carButtons)b.setAttribute('aria-pressed',String(+b.dataset.car===kind))
    caption(stock,train,visible,route,calls.at(-1).name)
    for(const [i,obj] of train.cars.entries()){
      obj.visible=visible.includes(i)
      if(!obj.visible){obj.removeFromParent();continue}
      if(!obj.parent)scene.add(obj)
    }
    place()
    for(const b of viewButtons)b.setAttribute('aria-pressed',String(b.dataset.view===view))
    const bank=['doorway','vestibule','perch'].includes(view)?'left':'right'
    const selected=visible[0]
    const reverse=rear||!carIndex.hidden&&train.layout[selected].reversed
    environment.saloon(stock.spec,interiorViews.includes(view)&&view!=='desk'&&!coupled,
      train.layout[selected].cab,reverse)
    const layout=train.layout[selected]
    const mounts=interiorMounts(train.cars[selected],view,layout,train.openGangway)
    if(view==='reveal'&&stock.spec.series==='R211A')mounts.unshift(...mounts.splice(-2))
    locations=mounts.length
    location.hidden=!interiors||locations<2
    if(position>=locations)position=0
    // Keep the general fleet study's traditional second-door viewpoint.
    const index=!interiors&&view==='vestibule'?2:!interiors&&view==='seats'?1:position
    const mount=mounts[index]
    showUpright()
    if(view==='rack')inspectRack(train.cars[selected].getObjectByName('body'),mount,stock.spec)
    if(!location.hidden){
      byId('place').textContent=mount.label+' · '+(position+1)+' / '+locations
      if(mount.center){
        const plan=byId('plan'),scale=208/22.86
        const x=108+scale*mount.center.z,y=16-mount.side*7
        plan.insertAdjacentHTML('beforeend','<circle cx="'+x+'" cy="'+y+'" r="4" fill="#ffcb49" stroke="#20242a" stroke-width="1.5"/>')
      }
    }
    frame(camera,controls,{...stock.spec,doors:layout[bank]},view,train.cars[selected],reverse,mount)
    draw()
  }
  function show(which){
    if(!train)return
    car=which
    if(view==='train'&&car!==0)view='nose'
    routeButton.hidden=car!==0||smee(stock.spec.series)
    if(routeButton.hidden&&view==='route')view='nose'
    bulkhead.hidden=!interiors||car!==0&&train.openGangway
    if(bulkhead.hidden&&view==='bulkhead')view='inside'
    deskButton.hidden=car!==0
    const cluster=deskButton.parentElement
    cluster.dataset.count=viewButtons.filter(b=>!b.hidden).length
    if(interiors){
      const views=viewButtons.filter(b=>!b.hidden&&getComputedStyle(b).display!=='none').length
      cluster.style.setProperty('--views',views)
      cluster.dataset.views=views
    }
    if(deskButton.hidden&&view==='desk')view='inside'
    renderer.shadowMap.needsUpdate=true
    setView(view)
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    camera.aspect=w/h
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(4200000/(w*h))))
    renderer.setSize(w,h,false)
    setView(view)
  }
  function clear(){
    showUpright()
    cancelAnimationFrame(motion)
    motion=0
    train?.dispose()
    stock?.dispose()
    train=stock=undefined
  }
  function setDoors(open){
    goal=Number(open)
    doors.setAttribute('aria-pressed',String(Boolean(goal)))
    doors.textContent=goal?'Close doors':'Open doors'
  }
  async function select(){
    const code=picker.value,spec=getTrainSpec(code)
    if(legacyStudy&&spec.series==='R62A')spec.count=10
    const choices=programs[code]
    const change=stock?.spec.code!==code
    if(change){
      position=0
      run.hidden=!choices
      run.replaceChildren(...(choices??[]).map(p=>new Option(p.title??p.route+' · '+p.path.split('|').at(-1),p.id)))
      carIndex.replaceChildren(...Array.from({length:spec.count},(_,i)=>new Option('Car '+(i+1),i)))
    }
    const program=choices?.find(p=>p.id===run.value)
    const pilot=!!program?.pilot
    const reload=change||pilot!==(stock.cab.userData.interior==='pilot-4060')
    if(interiors&&spec.series==='R211A'&&!pilot)spec.number='4070'
    route=program?.route??nycRoute(code)
    status.hidden=false
    status.textContent='Preparing '+spec.series+'…'
    run.disabled=picker.disabled=true
    if(reload)clear()
    else{
      cancelAnimationFrame(motion)
      motion=0
      train?.dispose()
    }
    try{
      if(reload)stock=await load(spec,pilot)
      calls=(program?.path??stops[route]).split('|').map((name,i)=>({name,en:name,code:route+i}))
      step=0
      clock=program?.platform?STATION_SECONDS:0
      if(program){
        setDoors(!!program.at)
        carIndex.value=String(program.car??(reload?car:0))
      }
      setStop()
      const type=program?.express||spec.series==='R46'?'Express':undefined
      train=makeTrain(stock,calls.at(-1).name,route,calls,{calls,route,type})
      // The R211T bends its gangways toward visible neighbours. Hide every
      // detached car before the first update, then show just the selected one.
      for(const obj of train.cars)obj.visible=false
      for(const obj of train.cars)obj.traverse(m=>{
        if(m.isMesh){m.castShadow=!m.material.transparent;m.receiveShadow=true}
      })
      openness=goal
      update(goal)
      perchButton.hidden=spec.series!=='R211A'&&spec.series!=='R211S'
      passageButton.hidden=!train.openGangway
      byId('armrest-view').hidden=!interiors||spec.length<=22
      if(view==='armrest'&&spec.length<=22)view='reveal'
      if(view==='perch'&&perchButton.hidden||view==='passage'&&passageButton.hidden)view='seats'
      const hasStrip=!!stock.cab.getObjectByName('display_door')
      byId('display-view').textContent=hasStrip?'Route board':'System map'
      byId('map-view').hidden=!hasStrip
      if(!hasStrip&&view==='maps')view='display'
      byId('window-view').textContent=spec.series==='R143'?'LED matrix':smee(spec.series)?'Inside sign':spec.series==='R160'?'Window LCD':'Art card'
      ledButton.textContent=smee(spec.series)?'Side sign':'Side LED'
      show(car)
      status.hidden=true
    }catch(e){
      clear()
      console.error(e)
      status.textContent='Unable to display '+spec.series+'. '+e.message
    }finally{run.disabled=picker.disabled=false}
  }
  byId('advance').onclick=()=>{
    if(!train)return
    step=(step+1)%calls.length
    setStop()
    update(openness*openness*(3-2*openness))
    draw()
  }
  // Keep exterior paging independent of FIND, even after orbiting the car.
  setInterval(()=>{
    if(!train||document.hidden)return
    const interval=stock.spec.series==='R46'?R46_PAGE_SECONDS:
      stock.spec.series.startsWith('R211')?R211_PAGE_SECONDS:smee(stock.spec.series)?0:R160_PAGE_SECONDS
    const inside=interiorViews.includes(view)
    const find=inside&&/^R(160|179|211)/.test(stock.spec.series)
    const flashing=inside&&/^R(62|142|143|188)/.test(stock.spec.series)&&!goal
    const media=inside&&/^R(143|160$|211)/.test(stock.spec.series)
    if(!find&&!flashing&&!interval&&!media)return
    clock+=.5
    const intervalAd=stock.spec.series==='R143'?MATRIX_SECONDS:AD_SECONDS
    if(!flashing&&!(media&&clock%intervalAd===0)&&!(find&&clock%5===0)&&!(interval&&clock%interval===0))return
    update(openness*openness*(3-2*openness))
    draw()
  },500)
  picker.onchange=run.onchange=select
  carIndex.onchange=()=>setView(view)
  for(const delta of [-1,1])byId(delta<0?'previous-place':'next-place').onclick=()=>{
    if(!train||locations<2)return
    position=(position+delta+locations)%locations
    setView(view)
  }
  tunnel.onclick=()=>{
    dark=!dark
    tunnel.setAttribute('aria-pressed',String(dark))
    environment.lighting(dark,false)
    renderer.shadowMap.needsUpdate=true
    draw()
  }
  byId('reset').onclick=()=>{
    if(view==='coupled'||view==='passage')bend.value='0'
    if(view==='desk')notch.value=speed.value='0'
    setView(view)
  }
  notch.oninput=speed.oninput=()=>{
    if(!train||view!=='desk')return
    update(openness*openness*(3-2*openness))
    renderer.shadowMap.needsUpdate=true
    draw()
  }
  bend.oninput=()=>{
    if(!train||view!=='coupled'&&view!=='passage')return
    place()
    draw()
  }
  byId('straight').onclick=()=>{bend.value='0';bend.oninput()}
  for(const b of cabEnds)b.onclick=()=>{
    trailing=b.dataset.end==='rear'
    setView(b.dataset.end==='train'?'train':view==='train'?'nose':view)
  }
  for(const b of viewButtons)b.onclick=()=>setView(b.dataset.view)
  for(const b of carButtons)b.onclick=()=>{
    carIndex.value=b.dataset.car
    show(+b.dataset.car)
  }
  doors.onclick=()=>{
    if(!train)return
    setDoors(!goal)
    prev=performance.now()
    if(!motion)motion=requestAnimationFrame(animate)
  }
  const forward=new T.Vector3()
  controls.addEventListener('change',()=>{
    if(cutaway&&Math.abs(camera.getWorldDirection(forward).x)<.9999)showUpright()
    draw()
  })
  const inside=()=>document.body.classList.contains('inside')
  function zoom(fov){
    camera.fov=T.MathUtils.clamp(fov,20,camera.userData.maxFov)
    camera.updateProjectionMatrix()
    draw()
  }
  canvas.addEventListener('wheel',event=>{
    if(!inside())return
    event.preventDefault()
    zoom(camera.fov+event.deltaY*.036)
  },{passive:false})
  // Keep the eye inside the car when pinching. OrbitControls normally
  // moves the eye through the nearest seat, pole or wall.
  let pinch=0
  function spacing([a,b]){
    return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))
  }
  canvas.addEventListener('touchstart',e=>{
    if(inside()&&e.touches.length===2)
      pinch=spacing(e.touches)*Math.tan(T.MathUtils.degToRad(camera.fov/2))
  },{passive:true})
  canvas.addEventListener('touchmove',e=>{
    if(inside()&&e.touches.length===2&&pinch)
      zoom(T.MathUtils.radToDeg(2*Math.atan(pinch/spacing(e.touches))))
  },{passive:true})
  for(const event of ['touchend','touchcancel'])canvas.addEventListener(event,()=>{pinch=0},{passive:true})
  new ResizeObserver(resize).observe(canvas)
  window.addEventListener('pagehide',e=>{
    if(e.persisted)return
    clear()
    for(const path of files.keys())release(path)
    controls.dispose()
    environment.dispose()
    renderer.dispose()
  })
  resize()
  await select()
}

start().catch(e=>{
  console.error(e)
  status.hidden=false
  status.textContent='The fleet study needs WebGL 2. '+e.message
})
