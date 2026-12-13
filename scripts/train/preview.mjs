// Render NYC-style rolling stock without the game, a network or a live feed.
// node scripts/train/preview.mjs [outDir]  -> PNG views of an A and a B division consist.
import {existsSync,mkdirSync} from 'node:fs'
import {chromium} from 'playwright'
import {build} from 'vite'

const out=process.argv[2]||'preview'
mkdirSync(out,{recursive:true})
const fixture='train-fixture.js'
const [{output}]=await build({
  configFile:false,publicDir:false,logLevel:'warn',
  plugins:[{
    name:'train-fixture',
    resolveId:id=>id.endsWith(fixture)?id:null,
    load:id=>id.endsWith(fixture)?`
      import '@fontsource-variable/inter'
      export * as THREE from 'three'
      export {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
      export {buildTrain,preloadTrainAds} from './src/train/index.ts'
    `:null
  }],
  build:{write:false,lib:{entry:fixture,formats:['iife'],name:'trainFixture'}}
})

// Representative cars: 51 ft A division (numbered routes), 60 ft B division.
const specs={
  A:{code:'6',series:'R142-style',number:'7311',count:5,length:15.55,width:2.68,height:3.62,floor:1.1,gauge:1.435,wire:0,
    doors:[-4.75,0,4.75],doorWidth:1.27,body:0xc8cfd3,band:0x009952,accent:0x16191c,seat:0x4d6b93,back:0x4d6b93,deck:0x6e6a66,grip:0xd8dcdc},
  B:{code:'N',series:'R160-style',number:'8713',count:5,length:18.35,width:3.05,height:3.7,floor:1.1,gauge:1.435,wire:0,
    doors:[-6.6,-2.2,2.2,6.6],doorWidth:1.27,body:0xc8cfd3,band:0xf6bc26,accent:0x16191c,seat:0x6b7b8c,back:0x6b7b8c,deck:0x77716b,grip:0xd8dcdc},
}
const stops=['Pelham Bay Park','Buhre Av','Middletown Rd','Westchester Sq-E Tremont Av','Zerega Av','Castle Hill Av','Parkchester','St Lawrence Av','Morrison Av-Soundview','Elder Av','Whitlock Av','Hunts Point Av','Longwood Av','E 149 St','E 143 St-St Mary\'s St','Cypress Av','Brook Av','3 Av-138 St','125 St','116 St','110 St','103 St','96 St','86 St','77 St','68 St-Hunter College','59 St','51 St','Grand Central-42 St','33 St','28 St','23 St','14 St-Union Sq','Astor Pl','Bleecker St','Spring St','Canal St','Brooklyn Bridge-City Hall']
  .map((name,i)=>({name,en:name,code:String(600+i),d:i*900}))

const executablePath=process.env.CHROME||(existsSync(chromium.executablePath())?undefined:'/opt/pw-browsers/chromium')
const browser=await chromium.launch({executablePath,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  page.on('console',m=>{if(m.type()==='error')console.error('page:',m.text())})
  page.on('pageerror',e=>console.error('page error:',e.message))
  await page.route('**/*',route=>{
    const path=new URL(route.request().url()).pathname
    if(path==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Train preview</title><body style="margin:0;background:#000">'})
    if(path.startsWith('/art/'))return route.fulfill({path:'public'+path})
    return route.abort()
  })
  await page.goto('http://127.0.0.1/')
  await page.addStyleTag({content:output.find(file=>file.type==='asset')?.source??''})
  await page.addScriptTag({content:output.find(file=>file.type==='chunk').code})
  await page.evaluate(async({specs,stops})=>{
    const {THREE:T,RoomEnvironment,buildTrain,preloadTrainAds}=window.trainFixture
    await Promise.all([preloadTrainAds().catch(()=>{}),document.fonts.load('700 40px "Inter Variable"','ABC 123')])
    const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    renderer.setSize(1280,720)
    renderer.toneMapping=T.ACESFilmicToneMapping
    renderer.shadowMap.enabled=true
    document.body.appendChild(renderer.domElement)
    const scene=new T.Scene()
    scene.background=new T.Color(0x9fb0bf)
    scene.environment=new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.04).texture
    scene.add(new T.HemisphereLight(0xdfe8f0,0x3a3530,1.2))
    const sun=new T.DirectionalLight(0xffffff,2.2);sun.position.set(8,14,-6);scene.add(sun)
    const ground=new T.Mesh(new T.PlaneGeometry(400,400),new T.MeshStandardMaterial({color:0x55524e,roughness:.95}))
    ground.rotation.x=-Math.PI/2;scene.add(ground)
    for(const x of [-.7175,.7175]){
      const rail=new T.Mesh(new T.BoxGeometry(.07,.15,400),new T.MeshStandardMaterial({color:0x8a8a88,metalness:.8,roughness:.4}))
      rail.position.set(x,.075,0);scene.add(rail)
    }
    const camera=new T.PerspectiveCamera(50,1280/720,.05,500)
    const trains={}
    for(const [key,spec] of Object.entries(specs)){
      const train=buildTrain(spec,spec.code,'Pelham Bay Park','6123',stops,{type:key==='B'?'Express':'Local'})
      const group=new T.Group()
      train.cars.forEach((car,i)=>{car.position.z=i*spec.length;group.add(car)})
      group.visible=false
      scene.add(group)
      train.update(0,0,0,0,1,stops[3].name,false,40)
      trains[key]={train,group,spec}
    }
    window.view=(key,name,open=0)=>{
      const {train,group,spec}=trains[key]
      for(const t of Object.values(trains))t.group.visible=t.group===group
      train.update(0,0,open,0,2,stops[3].name,open>0,40)
      const L=spec.length
      camera.fov=50
      if(name==='front'){camera.position.set(-4.2,2.4,-L/2-7.5);camera.lookAt(0,1.9,-L/2+1.5)}
      if(name==='side'){camera.position.set(-9,2.1,L*.75);camera.lookAt(0,1.9,L*.75)}
      if(name==='rear'){const z=(spec.count-.5)*L;camera.position.set(3.6,2.4,z+7);camera.lookAt(0,1.9,z-1.5)}
      if(name==='interior'){train.setInteriorCar(1);camera.position.copy(train.passenger).add(new T.Vector3(0,0,L));camera.lookAt(camera.position.x,camera.position.y-.15,L-6)}
      if(name==='cab'){train.setInteriorCar(0);camera.fov=70;camera.position.copy(train.cab);camera.lookAt(train.cab.x,train.cab.y-.1,train.cab.z-8)}
      camera.updateProjectionMatrix()
      renderer.render(scene,camera)
    }
  },{specs,stops})
  for(const key of ['A','B'])for(const name of ['front','side','rear','interior','cab']){
    await page.evaluate(([k,n])=>window.view(k,n,n==='side'?1:0),[key,name])
    await page.screenshot({path:`${out}/${key}-${name}.png`})
  }
  console.log('Wrote previews to',out)
}finally{await browser.close()}
