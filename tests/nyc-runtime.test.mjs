import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {FrontSide,Group,Mesh,Raycaster,RepeatWrapping,ShaderLib,Texture,Vector3} from 'three'
import {GLTFLoader} from '../scripts/train/headless-load.mjs'
import {getTrainSpec,makeTrain} from '../src/train/index.ts'
import {saloonLighting} from '../src/train/saloon-lighting.ts'
import {interiorMounts} from '../scripts/fleet-study/interior-mounts.mjs'
import {RollingStock} from '../src/train/stock.ts'
import {stockChoices} from '../src/train/fleet.ts'
import {mph} from '../src/lines.ts'
// Base equipment keys in src/train/fleet.ts; stockChoices adds the alternatives.
const fleetKeys=['G','M','Mb','H','T','C','Y','Z','N','F','A','I','S','E']

test('the HUD and cab convert simulator speeds to whole mph',()=>{
  assert.deepEqual([0,1.609344,50.4,80.4672,100].map(mph),[0,1,31,50,62])
})

const dir=process.env.TRAIN_MODELS?pathToFileURL(process.env.TRAIN_MODELS+'/'):new URL('../public/models/trains/',import.meta.url)
const loader=new GLTFLoader()
async function parse(name){
  const bytes=readFileSync(new URL(name+'.glb',dir))
  return (await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')).scene
}
const stops=['Bedford Av','1 Av','3 Av','14 St–Union Sq'].map((name,i)=>({name,en:name,code:'I'+i}))
function stats(car){
  let triangles=0,draws=0
  car.traverseVisible(m=>{
    if(!(m instanceof Mesh))return
    draws++
    triangles+=(m.geometry.index?.count??m.geometry.getAttribute('position').count)/3
  })
  return {triangles,draws}
}

test('NYC rolling stock shares geometry, animates both cabs and keeps the selected saloon detailed',async t=>{
  const ctx=new Proxy({},{get:()=>()=>ctx})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  globalThis.Path2D=class {}
  t.after(()=>{delete globalThis.document;delete globalThis.Path2D})
  const checked=new Set()
  for(const code of [...fleetKeys,...Object.values(stockChoices).flat()]){
    const f=getTrainSpec(code)
    if(checked.has(f.series))continue
    checked.add(f.series)
    const cab=await parse(f.series+'-cab'),coach=await parse(f.series+'-coach')
    const profile=saloonLighting(f.series)
    for(const model of [cab,coach]){
      const lens=model.getObjectByName('body').children.find(o=>o.material.name==='light').material
      assert.deepEqual(lens.emissive.toArray(),profile.tint)
      assert.equal(lens.emissiveIntensity,profile.lens,'glTF diffuser strength')
    }
    const raw=stats(cab)
    const stock=new RollingStock(f,cab,coach,new Texture(),new Texture())
    for(const model of [cab,coach]){
      const body=model.getObjectByName('body')
      const strips=body.children.find(m=>m.material.name==='light')
      assert.ok(strips.material.emissive.r>0,'passenger ceiling lights remain on')
      if(model===cab){
        // The same cut-off must reach the lights, liner and floor, even
        // for a single diffuser face crossing the whole compartment.
        for(const name of ['light','paint','floor','gel']){
          const part=body.children.find(m=>m.material.name===name)
          const shader={...ShaderLib.standard,uniforms:{}}
          part.material.onBeforeCompile(shader)
          assert.equal(shader.uniforms.cabPartition.value,1.40-f.length/2)
          assert.deepEqual(shader.uniforms.coachGlow.value.toArray(),profile.tint.map(x=>x*profile.bounce))
          if(name==='gel')assert.ok(part.geometry.attributes.saloonLight.array.some(x=>x>0),'seats receive cove light')
        }
        assert.ok(strips.geometry.getAttribute('saloonLight').array.every(x=>x===0))
      }
      const floor=body.children.find(m=>m.material.name==='floor').geometry
      const mask=floor.getAttribute('saloonLight')
      assert.ok(mask.normalized&&mask.array instanceof Uint8Array)
      assert.ok(mask.array.some(x=>x>0)&&mask.array.some(x=>x===0))
      const steel=body.children.find(m=>m.material.name==='steel').geometry
      const light=steel.getAttribute('saloonLight'),pos=steel.getAttribute('position')
      assert.equal(light.count,pos.count)
      assert.equal(stock.distant.get(steel).getAttribute('saloonLight'),light)
      if(model===cab&&/^(R46|R62A?|R68A?)$/.test(f.series)){
        // The painted end casting occupies the bottom band of the atlas.
        // Keep every triangle through the LOD switch, even at rolled edges.
        const uv=steel.getAttribute('uv')
        const casting=geometry=>{
          const indices=geometry.index.array,faces=[]
          for(let j=0;j<indices.length;j+=3){
            const i=indices[j]
            if(pos.getZ(i)<-f.length/2+.59&&uv.getY(i)>=1152/1792)
              faces.push(i,indices[j+1],indices[j+2])
          }
          return faces
        }
        const full=casting(steel)
        assert.ok(full.length>3000)
        assert.deepEqual(casting(stock.distant.get(steel)),full)
      }
      let falloff=0
      for(let i=0;i<pos.count;i++){
        const taper=Math.max(0,pos.getY(i)-f.floor-f.waist)*f.sideSlope
        if(pos.getY(i)<f.floor-.02||Math.abs(pos.getX(i))>f.width/2-.04-taper||
           (model===cab&&pos.getZ(i)<-f.length/2+1.3))assert.equal(light.getX(i),0)
        const depth=f.width/2-Math.abs(pos.getX(i))-taper
        if(pos.getY(i)>f.floor+.90&&pos.getY(i)<f.floor+1.85&&
           Math.abs(pos.getZ(i))<f.length/2-2&&depth>.042&&depth<.055){
          assert.ok(light.getX(i)>0&&light.getX(i)<.28,'soft falloff inside the window')
          falloff++
        }
      }
      assert.ok(falloff>30,f.series+' recessed metal receives partial light')
    }
    const player=makeTrain(stock,stops.at(-1).name,'01',stops)
    const traffic=makeTrain(stock,stops[0].name,'02',stops,{lowDetail:true,direction:-1})
    const [lead,middle]=player.cars,rear=player.cars.at(-1)
    assert.equal(player.cars.length,f.count)
    assert.equal(rear.children[0].rotation.y,Math.PI)
    assert.equal(middle.getObjectByName('body').children[0].geometry,traffic.cars[1].getObjectByName('body').children[0].geometry)
    // The viewer reads separate physical bays after GLB primitive batching.
    for(const [i,car] of [lead,middle].entries()){
      const fixtures=view=>interiorMounts(car,view,player.layout[i],player.openGangway)
      const map=fixtures('display')
      const n=/^R211/.test(f.series)?8:/^R(143|160|179)/.test(f.series)?3:2
      assert.equal(map.length,n,f.series+' boards or maps')
      assert.equal(fixtures('window').length,2)
      if(f.series==='R143')assert.deepEqual(map.map(q=>q.label),['Left','Right','Left'])
      if(f.series.startsWith('R62'))assert.deepEqual(map.map(q=>q.label),['End 1','End 2'])
      const racks=fixtures('rack')
      assert.equal(racks.length,2*(f.doors.length-1))
      const windows=fixtures('reveal')
      assert.equal(windows.length,racks.length)
      assert.equal(windows[0].signed,false,f.series+' clear window first')
      assert.equal(windows.filter(p=>p.signed).length,2,f.series+' signed windows')
      if(f.length>22){
        const pockets=fixtures('armrest')
        assert.equal(pockets.length,12)
        for(const w of windows){
          const pair=pockets.filter(p=>p.bay===w.bay&&p.side===w.side)
          assert.deepEqual(pair.map(p=>p.direction),[-1,1])
          assert.ok(Math.abs(pair[0].center.z+pair[1].center.z-2*w.center.z)<1e-6)
        }
      }
      if(/^R(142|143|160|179|188)/.test(f.series)){
        for(let j=0;j<racks.length;j+=2){
          assert.equal(racks[j].signed,false,f.series+' uninterrupted ad rack')
          assert.equal(racks[j+1].signed,true,f.series+' ad rack beside board')
          assert.equal(racks[j].side,-racks[j+1].side)
        }
      }
      assert.equal(fixtures('vestibule').length,2*f.doors.length)
      for(const q of [...map,...fixtures('window'),...fixtures('maps')]){
        assert.ok(Math.abs(q.normal.length()-1)<1e-5)
        const axis=Math.abs(q.normal.x)>Math.abs(q.normal.z)?'x':'z'
        assert.ok(q.center[axis]*q.normal[axis]<0,f.series+' inward face')
      }
    }
    const near=stats(lead)
    let aisleMap
    if(f.series.startsWith('R160')){
      // Both end panels in each car share a single live texture. Check
      // winding after batching, including the reversed trailing cab.
      aisleMap=lead.getObjectByName('display_aisle').material.map
      assert.deepEqual([aisleMap.image.width,aisleMap.image.height],[1152,123])
      for(const car of [lead,middle,rear]){
        car.updateMatrixWorld()
        const pair=car.getObjectByName('display_aisle')
        assert.equal(pair.material.map,aisleMap)
        assert.equal(pair.material.side,FrontSide)
        assert.equal(pair.geometry.index.count,12)
        for(const side of [-1,1]){
          const eye=new Vector3(.07,f.floor+2.0833,side*4.9)
          const ray=new Raycaster(eye,new Vector3(0,0,side),0,.4)
          assert.ok(ray.intersectObject(car)[0]?.object===pair,'LED readable from the aisle')
          ray.ray.origin.z=side*5.28
          ray.ray.direction.z=-side
          assert.equal(ray.intersectObject(pair).length,0,'LED blank from the HVAC side')
        }
      }
      for(const x of [-.32,0,.32]){
        const ray=new Raycaster(player.cab,new Vector3(x,Math.tan(-.127),-1).normalize(),0,1.3)
        assert.equal(ray.intersectObject(lead)[0]?.object.material.name,'glass','driver can see through the cab')
      }
    }
    const short=f.series.startsWith('R62')
    const classic=short||f.series.startsWith('R68')||f.series==='R46'
    {
      for(const train of [player,traffic])for(const [i,car] of train.cars.entries()){
        if(!train.layout[i].cab)continue
        const front=i===0,tail=i===f.count-1
        for(const sign of ['sign_front_route','sign_front_destination']){
          assert.equal(car.getObjectByName(sign).visible,front||tail||short)
        }
        assert.equal(car.getObjectByName('lamp_head').material.emissiveIntensity>1,front)
        assert.equal(car.getObjectByName('lamp_marker').material.emissiveIntensity>1,tail)
        // R211T clones each saloon material to deform the gangway.
        const light=model=>model.getObjectByName('body').children.find(o=>o.material.name==='light').material
        assert.deepEqual(light(car).emissive,light(cab).emissive)
        assert.equal(light(car).emissiveIntensity,light(cab).emissiveIntensity)
      }
      if(f.series.startsWith('R211')){
        // Cast from outside, using the actual single-sided lit materials.
        // Each LED and both tail lenses must follow the swept housing.
        for(const [car,name,end] of [[lead,'lamp_head',-1],[rear,'lamp_marker',1]]){
          car.updateMatrixWorld()
          for(const s of [-1,1])for(const u of end===1?[.286]:[-.382,-.287,-.192,-.097,-.002,.093]){
            const x=1.086+.7071*u,y=.532+.7071*u
            const eye=new Vector3(s*(.434+(x-.434)*Math.cos(.222)),f.floor+y,end*(f.length/2+.1))
            const ray=new Raycaster(eye,new Vector3(0,0,-end),0,.85)
            const first=ray.intersectObject(car).find(hit=>hit.object.material.name!=='gel')
            assert.equal(first?.object.name,name,`${f.series} lens at ${s*x}, ${y}`)
          }
        }
      }
    }
    assert.equal(near.triangles,raw.triangles)
    assert.ok(near.draws<raw.draws*.6,f.series+' '+near.draws+' draws of '+raw.draws)
    const leaf=(car,side,part='a')=>car.getObjectByName('door_'+side+'1_'+part)
    // The two door finishes share one draw but keep the source physical
    // response. UVs select the black gasket or polished window reveal.
    const trim=leaf(lead,'L').children.find(o=>o.material.name==='door_trim')
    const lookup=trim.material.metalnessMap
    assert.equal(lookup,trim.material.roughnessMap)
    assert.deepEqual([...lookup.image.data],[0,186,5,255,0,54,212,255])
    // The R160A has a bright strip only on its trailing door leaf.
    assert.deepEqual(new Set(trim.geometry.attributes.uv.array),new Set(f.series==='R160A'?[64]:[64,192]))
    const second=leaf(lead,'R','b').children.find(o=>o.material.name==='door_trim')
    assert.deepEqual(new Set(second.geometry.attributes.uv.array),new Set([64,192]))
    assert.equal(trim.material,second.material)
    for(const car of [lead,middle])for(const side of ['L','R']){
      const part=leaf(car,side).children.find(o=>o.material.name==='steel')
      const {normal,saloonLight}=part.geometry.attributes
      let inside=0,outside=0
      for(let i=0;i<normal.count;i++){
        const inward=normal.getX(i)*(side==='L'?1:-1)
        if(inward<-.9){assert.equal(saloonLight.getX(i),0);outside++}
        if(inward>.9){assert.ok(saloonLight.getX(i)>.42);inside++}
      }
      assert.ok(inside&&outside,f.series+' both faces of door '+side)
      for(const panel of leaf(car,side).children.filter(m=>m.material.name!=='glass')){
        const shader={...ShaderLib.standard,uniforms:{}}
        panel.material.onBeforeCompile(shader)
        assert.deepEqual(shader.uniforms.coachGlow.value.toArray(),profile.tint.map(x=>x*profile.bounce))
        assert.ok(panel.geometry.attributes.saloonLight.normalized)
      }
    }
    const offset=leaf(lead,'L').position.z
    // The first pair of leaf pivots survives batching. On a reversed car it
    // corresponds to the last doorway on the opposite side of the train.
    function checkBanks(consist,left,right){
      for(const [i,car] of consist.cars.entries()){
        const layout=consist.layout[i]
        const reversed=car.children[0].rotation.y===Math.PI
        assert.equal(reversed,layout.reversed)
        assert.equal(car.userData.carType,layout.type)
        for(const side of ['L','R']){
          const onLeft=(side==='L')!==reversed
          const row=onLeft?layout.left:layout.right
          const seam=reversed?-row.at(-1):row[0]
          const a=leaf(car,side).position.z,b=leaf(car,side,'b').position.z
          assert.ok(Math.abs((a+b)/2-seam)<1e-5,f.series+' '+i+' '+side+' door center')
          const travel=(onLeft?left:right)*f.doorWidth
          assert.ok(Math.abs(b-a-f.doorWidth/2-travel)<1e-5,f.series+' '+i+' '+side+' door travel')
        }
      }
    }
    checkBanks(player,0,0)
    checkBanks(traffic,0,0)
    assert.ok(leaf(lead,'L') instanceof Group)
    assert.equal(leaf(lead,'L').children.find(m=>m.material.name==='nyc_door_notices').material.vertexColors,true)
    assert.equal(lead.getObjectByName('mta_roundel').material.name,'nyc_mta_roundel')
    // Paper keeps a fixed image under the local light. Each type of LCD
    // selects one of four atlas cells without another texture upload.
    const panel=name=>middle.getObjectByName(name)?.material
    const media=['ad_screen_wide','ad_screen_poster','ad_screen'].filter(k=>panel(k))
    const refit=['R143','R160','R211A','R211T'].includes(f.series)
    assert.equal(media.includes('ad_screen_poster'),refit||f.series==='R211S')
    assert.equal(media.includes('ad_screen_wide'),refit)
    assert.equal(media.includes('ad_screen'),f.series==='R160')
    assert.equal(!!panel('display_ad'),f.series==='R143')
    assert.equal(!!panel('display_door'),!classic||short)
    const printed=['ad_cove_wide','ad_cove','ad_poster','rider_map','rider_art','rider_art_short'].filter(k=>panel(k))
    for(const key of printed){
      const paper=panel(key)
      assert.equal(paper.emissiveMap,paper.map)
      assert.ok(paper.roughness>.65)
      assert.deepEqual(paper.emissive.toArray(),profile.tint.map(x=>x*(.43*profile.bounce)))
    }
    const versions=Object.fromEntries([...media,...printed].map(k=>[k,panel(k).map.version]))
    for(const elapsed of [0,14.999,15,30,45,60]){
      player.update(0,0,0,0,elapsed,stops[0].name,true,25)
      const tile=Math.floor(elapsed/15)%4
      for(const key of media){
        const lcd=panel(key),map=lcd.map
        assert.equal(lcd.isMeshBasicMaterial,true)
        assert.equal(lcd.toneMapped,false)
        assert.equal(map.wrapT,RepeatWrapping)
        assert.equal(map,lead.getObjectByName(key).material.map)
        assert.deepEqual(map.offset.toArray(),key==='ad_screen_poster'?[tile%2/2,Math.floor(tile/2)/2]:[0,tile/4])
      }
      for(const key of printed)assert.deepEqual(panel(key).map.offset.toArray(),[0,0])
      for(const [key,version] of Object.entries(versions))assert.equal(panel(key).map.version,version)
    }
    const screen=lead.getObjectByName('cab_screen').material.map
    const version=screen.version,aisleVersion=aisleMap?.version
    player.update(32,-2,1,0,40,'1 Av',false,25)
    assert.ok(screen.version>version)
    if(aisleMap)assert.ok(aisleMap.version>aisleVersion,'refresh both end panels at departure')
    assert.equal(leaf(lead,'L').position.z,offset-f.doorWidth/2)
    assert.equal(leaf(rear,'R').position.z,offset-f.doorWidth/2)
    assert.equal(leaf(rear,'L').position.z,offset)
    checkBanks(player,1,0)
    const lamp=(car,side)=>car.getObjectByName('indicator_inner_'+side).material.color.getHex()
    if(f.series.startsWith('R211')){
      for(const car of [lead,middle,rear])for(const s of ['L','R']){
        assert.equal(car.getObjectByName('indicator_inner_'+s).material,car.getObjectByName('indicator_edge_'+s).material)
      }
      assert.equal(lamp(lead,'L'),0x3cff81)
      assert.equal(lamp(lead,'R'),0x2f3436)
      assert.equal(lamp(rear,'R'),0x3cff81)
      assert.equal(lamp(rear,'L'),0x2f3436)
      player.update(0,0,.5,0,45,'1 Av',true,25)
      assert.equal(lamp(lead,'L'),0xff3222)
      assert.equal(lamp(rear,'R'),0xff3222)
    }
    {
      const pilot=(car,side)=>car.getObjectByName('pilot_'+side).material.color.getHex()
      assert.equal(pilot(lead,'L'),0xff2415)
      assert.equal(pilot(lead,'R'),0x531d18)
      assert.equal(pilot(rear,'R'),0xff2415)
      assert.equal(pilot(rear,'L'),0x531d18)
    }
    if(classic){
      assert.equal(lead.getObjectByName('cab_velocity').material.name,'nyc_cab_velocity')
      assert.equal(rear.getObjectByName('cab_velocity').material.name,'paint')
      assert.equal(middle.getObjectByName('sign_side_destination_in').material.name,'nyc_sign_side_destination_in')
      if(short){
        assert.equal(middle.getObjectByName('storm_notices').material.name,'nyc_door_notices')
        assert.equal(middle.getObjectByName('sign_end_route').material.map,lead.getObjectByName('sign_front_route').material.map)
      }
    }
    if(panel('display_door')){
      const opposite=traffic.cars[1].getObjectByName('display_door').material.map
      assert.ok(opposite.image.width<panel('display_door').map.image.width)
      const first=opposite.version
      traffic.updateDetail(new Vector3(300,2,0))
      traffic.update(0,0,0,0,36,'1 Av',false,25)
      assert.equal(opposite.version,first,'skip distant saloon uploads')
      traffic.updateDetail(new Vector3())
      traffic.update(0,0,0,0,38,'3 Av',false,25)
      assert.ok(opposite.version>first,'light passing-train boards in view')
    }
    traffic.update(0,0,0,1,40,'1 Av',true,25)
    checkBanks(traffic,0,1)
    assert.equal(leaf(traffic.cars[0],'L').position.z,offset)
    player.update(0,0,0,0,90,'1 Av',true,25)
    if(f.series.startsWith('R211'))assert.equal(lamp(lead,'L'),0x2f3436)
    assert.equal(leaf(lead,'L').position.z,offset)
    player.setInteriorCar(1)
    player.updateDetail(new Vector3(300,2,0))
    const far=stats(lead)
    assert.ok(far.triangles<near.triangles*.55,f.series+' '+far.triangles+' distant triangles of '+near.triangles)
    assert.ok(far.draws<near.draws)
    for(const key of ['rider_notices','rider_guide','rider_map','rider_map_screen','end_decals','ad_cove_wide','ad_screen','ad_screen_wide','ad_screen_poster','rider_art','rider_art_short','display_ad','display_door']){
      const nearPanel=middle.getObjectByName(key),farPanel=lead.getObjectByName(key)
      if(nearPanel)assert.equal(nearPanel.visible,true,key)
      if(farPanel)assert.equal(farPanel.visible,false,key)
    }
    player.updateDetail(new Vector3())
    assert.deepEqual(stats(lead),near)
    let released=0
    const common=middle.getObjectByName('body').children[0].geometry
    common.addEventListener('dispose',()=>released++)
    player.dispose();traffic.dispose()
    assert.equal(released,0)
    stock.dispose();stock.dispose()
    assert.equal(released,1)
    t.diagnostic(f.series+' cab meshes '+raw.draws+' → '+near.draws+', triangles '+near.triangles+' → '+far.triangles)
  }
  assert.equal(checked.size,16)
})
