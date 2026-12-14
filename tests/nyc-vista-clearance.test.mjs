import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {pointAt} from '../src/lines.ts'
import {AdjacentTrack} from '../src/nyc-timetable.ts'
import {section,trackOffsets} from '../src/union.ts'
import {CityGround} from '../src/scene/city-ground.ts'
import {culverWalk} from '../src/scene/culver-walk.ts'
import {Batch} from '../src/scene/geometry.ts'
import {districts} from '../src/scene/nyc-districts.ts'
import {surveyOrigin} from '../src/scene/nyc-vistas.ts'
import {RailWorld} from '../src/scene/world.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'

// Route, direction, stop, eye above NAVD88 and above the local street.
// Each pose lists distance from center, lateral offset, azimuth, tilt,
// then expected east and south in survey metres. The Plaza views share
// one physical island with the two divisions' different floor offsets.
const views=[
  ['W',1,'R03',21.844,10.944,[
    [-46,-2.258,316,-4,6112.43,-3964.49],[23,-2.258,256,1,6066.24,-3913.23],
    [-85,-2.258,256,1,6138.54,-3993.47],[-49,-2.258,318,1,6114.44,-3966.72]]],
  ['7',-1,'718',23.607,16.307,[[-89,-1.98,282,2,4122.13,-1777.02]]],
  ['N',-1,'R09',23.644,16.344,[[-89,6.441,282,2,4122.13,-1777.02]]],
  ['F',1,'F22',31.664,29.564,[
    [-105.8,3.05,336.7,1,-585.78,6768.05],[-105.8,2.26,337,0,-585.24,6767.48]]]
]

test('platform cameras keep the surveyed viewpoint above the street and the correct boarding edge',()=>{
  for(const [route,dir,id,elevation,aboveStreet,poses] of views){
    const c=course(route,dir),st=c.stations.find(s=>s.nyc.id===id),plan=section(st)
    const origin=surveyOrigin(c,st.d),camera=new T.PerspectiveCamera(63,16/9)
    // Use the real camera placement without starting a WebGL renderer.
    const world=Object.assign(Object.create(RailWorld.prototype),{
      course:c,camera,mode:'platform',stations:new Map(),rot:{x:0,y:0},fov:0,
      sim:{stopped:true,current:st,position:st.d,speed:0,elapsed:0},
      train:{length:c.line.train.length,cars:[],update(){}}
    })
    for(const [u,x,azimuth,tilt,east,south] of poses){
      const d=st.d+u,label=route+' '+id+' at '+u
      assert.ok(d>plan.a&&d<plan.z&&x>plan.decks[0].left&&x<plan.decks[0].right,label)
      world.platformEye={index:st.index,d,x,yaw:-azimuth*Math.PI/180-c.frame(d).yaw,
        pitch:tilt*Math.PI/180,height:0}
      world.locate()
      const p=camera.position.clone().sub(origin)
      assert.ok(Math.hypot(p.x-east,p.z-south)<.05,label+' survey position')
      assert.ok(Math.abs(camera.position.y-elevation)<.001,label+' NAVD88')
      assert.ok(Math.abs(p.y-aboveStreet)<.001,label+' height above street')
      const look=camera.getWorldDirection(new T.Vector3())
      const bearing=(T.MathUtils.radToDeg(Math.atan2(look.x,-look.z))+360)%360
      assert.ok(Math.abs(bearing-azimuth)<.01,label+' azimuth')
      assert.ok(Math.abs(T.MathUtils.radToDeg(Math.asin(look.y))-tilt)<.01,label+' tilt')
    }
  }
})

test('the district mesh stays below all four Culver tracks from the viaduct through the portal',t=>{
  const kit=mockKit(t)
  const data=name=>{
    const b=gunzipSync(readFileSync(new URL('../public/data/nyc-'+name+'.bin',import.meta.url)))
    return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
  }
  const {blocks}=districts(new Int32Array(data('buildings')),data('districts'))
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
  for(const route of ['F','FX','G'])for(const dir of [1,-1]){
    const c=course(route,dir),st=c.scenery.find(s=>s.nyc.id==='F22')
    const ground=new CityGround(kit,c,[],blocks)
    ground.mesh.material.side=T.DoubleSide
    try{
      for(let u=220;u<=700;u+=10){
        const d=st.d-dir*u,q=pointAt(c.line.path,dir===1?d:c.length-d)
        ground.update(q.x,q.y,d,[])
        const rails=trackOffsets(c,d)
        assert.equal(rails.length,4)
        for(const x of rails){
          const p=c.place(d,x)
          ray.ray.origin.set(p.x,p.y+20,p.z)
          const hit=ray.intersectObject(ground.mesh,false)[0]
          assert.ok(hit&&hit.point.y<p.y-.38,route+' '+dir+' at '+u+' m, rail '+x)
        }
      }
    }finally{ground.dispose()}
  }
})

// A body rides the chord joining its two bogies. Its center moves inside a
// bend and the ends swing outside. Offset tracks have their own arc lengths.
function coachSweep(c,st,a,z){
  const {length,height,width,thresholdWidth}=c.line.train
  const half=Math.max(width,thresholdWidth)/2
  const car=new T.Box3(new T.Vector3(-half,.39,-length/2),new T.Vector3(half,height,length/2))
  const tracks=trackOffsets(c,st.d,st).map((x,index)=>x===0?null:new AdjacentTrack(c,{
    start:a-length,end:z+length,marks:[{st,id:'F22',index,d:st.d}]
  }))
  assert.equal(tracks.length,4)
  // Group the poses into 10 m intervals so a fixture needs a precise
  // triangle test only against nearby cars.
  const spans=[]
  for(let d=a-length/2;d<=z+length/2;d+=.5){
    if(!spans.length||d-spans.at(-1).start>=10)spans.push({start:d,bounds:new T.Box3(),poses:[]})
    const span=spans.at(-1)
    for(const [i,track] of tracks.entries()){
      const p=track?track.coach(track.distance(d),c.line.train):c.coach(d)
      // RailWorld.locate also rolls the player's car into the curve.
      for(const roll of track?[0]:[0,-Math.sign(c.curvature(d))*.036]){
        const pose=new T.Matrix4().makeRotationFromEuler(new T.Euler(p.pitch,p.yaw,roll,'YXZ'))
        pose.setPosition(p.x,p.y,p.z)
        const bounds=car.clone().applyMatrix4(pose)
        span.bounds.union(bounds)
        span.poses.push({bounds,local:pose.invert(),i,d})
      }
    }
  }
  const local=new T.Triangle(),bounds=new T.Box3()
  return (triangle,name)=>{
    bounds.setFromPoints([triangle.a,triangle.b,triangle.c])
    for(const span of spans)if(span.bounds.intersectsBox(bounds)){
      for(const p of span.poses){
        if(!p.bounds.intersectsBox(bounds))continue
        local.copy(triangle)
        for(const v of [local.a,local.b,local.c])v.applyMatrix4(p.local)
        if(car.intersectsTriangle(local))assert.fail([c.line.code,c.dir,name,'on track',p.i,
          'with coach',((st.d-p.d)*c.dir).toFixed(1),'m north of Smith–9 Sts'].join(' '))
      }
    }
  }
}

test('Culver solar panel, cabinets and walkway clear coach overhang in both directions',t=>{
  const kit=mockKit(t),matrix=new T.Matrix4(),size=new T.Vector3(),tri=new T.Triangle()
  for(const route of ['F','FX','G'])for(const dir of [1,-1]){
    const c=course(route,dir),st=c.scenery.find(s=>s.nyc.id==='F22')
    const [a,z]=[st.d-108*dir,st.d-323*dir].sort((x,y)=>x-y)
    const b=new Batch(c,kit),check=coachSweep(c,st,a,z)
    culverWalk(b,a,z,st.d,d=>trackOffsets(c,d,st))
    b.finish()
    try{
      // Check that the batch actually contains the inclined solar panel
      // and each steel lid, independent of where the cabinets are placed.
      let panels=0,lids=0
      for(const mesh of b.group.children){
        const {geometry:g,material:{name}}=mesh,indices=g.index.array
        for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
          if(mesh.isInstancedMesh){
            mesh.getMatrixAt(i,matrix)
            size.setFromMatrixScale(matrix)
            if(name==='column'&&size.x>.45&&size.y>1&&size.z<.15)panels++
            if(name==='steel'&&size.x>.45&&size.y<.1&&size.z>.45)lids++
          }
          for(let j=0;j<indices.length;j+=3){
            tri.setFromAttributeAndIndices(g.attributes.position,indices[j],indices[j+1],indices[j+2])
            if(mesh.isInstancedMesh)for(const v of [tri.a,tri.b,tri.c])v.applyMatrix4(matrix)
            check(tri,name)
          }
        }
      }
      assert.equal(panels,1,'solar panel')
      assert.equal(lids,4,'cabinet lids')
    }finally{b.dispose()}
  }
})
