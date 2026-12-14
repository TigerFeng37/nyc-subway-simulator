import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {Mesh,Raycaster,Texture,Vector3} from 'three'
import {GLTFLoader} from '../scripts/train/headless-load.mjs'
import {getTrainSpec} from '../src/train/fleet.ts'
import {RollingStock} from '../src/train/stock.ts'

// Trace the crown from the centre to the outer seam. The outer cab
// points are behind the nominal end of the straight side sheet.
const brow=[[.245,2.405],[.605,2.375],[.895,2.265],[1.18,2.185],[1.365,2.081]]
const coach=[[.005,2.47],[.50,2.45],[1.25,2.15],[1.15,1.70]]

for(const code of ['A','S','G']){
  const f=getTrainSpec(code)
  test(f.series+' retains the swept brow and coach end profiles at distance',async t=>{
    const loader=new GLTFLoader()
    const load=async role=>{
      const file=new URL('../public/models/trains/'+f.series+'-'+role+'.glb',import.meta.url)
      const bytes=readFileSync(file)
      return (await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')).scene
    }
    const stock=new RollingStock(f,await load('cab'),await load('coach'),new Texture(),new Texture())
    t.after(()=>stock.dispose())
    for(const model of [stock.cab,stock.coach]){
      const distant=model.clone()
      let nearCount=0,farCount=0
      distant.traverse(o=>{
        if(!(o instanceof Mesh))return
        nearCount+=o.geometry.index.count
        o.geometry=stock.distant.get(o.geometry)??o.geometry
        farCount+=o.geometry.index.count
      })
      assert.ok(farCount<nearCount*.55,'retain the distance triangle budget')
      for(const car of [model,distant])car.updateMatrixWorld()
      for(const end of [-1,1]){
        const points=model===stock.cab&&end<0?brow:coach
        for(const [x,y] of points)for(const side of [-1,1]){
          const ray=new Raycaster(new Vector3(x*side,f.floor+y,end*(f.length/2+.15)),new Vector3(0,0,-end),0,1)
          const surface=car=>ray.intersectObject(car.getObjectByName('body')).find(h=>!h.object.material.transparent)
          const near=surface(model),far=surface(distant)
          const label=`${model.userData.variant} end ${end}, x=${x*side}, y=${y}`
          assert.ok(near&&far,label+' missing end surface')
          assert.equal(far.object.material.name,near.object.material.name,label)
          assert.ok(Math.abs(far.distance-near.distance)<1e-5,label+' changed surface depth')
        }
      }
    }
  })
}
