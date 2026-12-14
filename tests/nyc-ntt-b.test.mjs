import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {Raycaster,Vector3} from 'three'
import {GLTFLoader} from '../scripts/train/headless-load.mjs'

const dir=process.env.TRAIN_MODELS ? pathToFileURL(process.env.TRAIN_MODELS+'/')
  : new URL('../public/models/trains/',import.meta.url)

// Each cab file includes both types of end. Probe the exported triangles
// after forming, independent of generator station counts and triangulation.
for(const code of ['R143','R160','R160A','R160B','R179']){
  test(code+' cast cab, cooling packs and intermediate end',async()=>{
    const bytes=await readFile(new URL(code+'-cab.glb',dir))
    const {scene}=await new GLTFLoader().parseAsync(
      bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
    scene.updateMatrixWorld(true)
    const {floor,length,height}=scene.userData
    const r179=code==='R179',r143=code==='R143'
    const face=(x,y,end=-1)=>new Raycaster(new Vector3(x,floor+y,end*(length/2+.1)),
      new Vector3(0,0,-end),0,.81).intersectObject(scene)
    const setback=(x,y,end=-1)=>face(x,y,end)[0].distance-.1
    const color=(x,y)=>{
      const hit=face(x,y)[0]
      return new Vector3().fromBufferAttribute(hit.object.geometry.attributes.color,hit.face.a)
    }

    // Dark moulding over the crown on the R143/160, silver on the R179.
    // The R143 alone carries the flag below the agency marking.
    assert.equal(color(.305,height-floor-.044).x>.3,r179,'bonnet return')
    for(const [y,red] of [[1.153,r143],[1.835,!r143]]){
      const c=color(-.905,y)
      assert.equal(c.x>.2&&c.y<c.x*.2,red,'flag position at '+y)
    }

    const centres=r179?[[.723,.467],[1.086,.533]]:r143?[[.745,.417],[1.104,.531]]:
      [[.742,.421],[1.094,.546]]
    for(const [i,name] of ['lamp_head','lamp_marker'].entries()){
      const lamps=scene.getObjectByName(name)
      assert.ok(lamps?.isMesh&&!Array.isArray(lamps.material))
      const {normal}=lamps.geometry.attributes
      for(let k=0;k<normal.count;k++)assert.ok(normal.getZ(k)<-.75,name+' faces out')
      const [x,y]=centres[i]
      for(const side of [-1,1]){
        // The clear optical flutes are separate from the switched emitter.
        const lens=face(side*x,y).find(h=>h.object===lamps||h.object.material.name!=='gel')
        assert.equal(lens?.object.name,name)
      }
    }
    // Recessed web in a common canted pocket versus two separate cans.
    assert.equal(setback(.905,.495)<.32,r179,'lamp recess')
    const eye=new Vector3(.875,floor+1.47,-length/2+1.07)
    const view=new Raycaster(eye,new Vector3(0,0,-1),0,1.1).intersectObject(scene)
    assert.equal(view[0].object.material.name,'glass','clear sightline at the desk')

    // Check the permanent eyes at the coordinates used by the runtime
    // spans. Only the pins project 8–10 mm ahead of the attachment axis.
    for(const s of [-1,1]){
      for(const [x,y] of [[1.41855,.15587],[1.41870,.69099],[1.38160,1.22818]]){
        assert.ok(Math.abs(setback(s*x,y,1)-.562)<.002,'intermediate pin')
      }
      assert.ok(Math.abs(setback(s*1.477,.12)-.560)<.002,'cab pin')
      assert.equal(setback(s*.894,.050,1)>.37,r179,'return below the fixed light')
    }
    for(const end of [-1,1]){
      assert.ok(Math.abs(setback(0,-.006,end)-.04445)<.0001,'anticlimber rib')
      const depth=(x,offset)=>{
        const top=new Vector3(x,height+.1,end*(length/2-.66-offset))
        return new Raycaster(top,new Vector3(0,-1,0),0,.5).intersectObject(scene)[0].distance-.1
      }
      // Ribbed roof between two recessed units. The open intake faces
      // the car end on both units, followed by curved service covers.
      assert.ok(depth(.041,4.99)-depth(0,4.99)>.005,'pressed roof channels')
      const gaps=[.454,.50,.73,.94].map(x=>depth(x,.590)-depth(x,3.073))
      assert.ok(Math.max(...gaps)>.014,'recessed intake')
    }
  })
}
