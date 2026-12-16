import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Matrix4,Raycaster,Vector3} from 'three'
import {fixture,close} from './atlas-station.mjs'

// Find the wall units from the actual button faces. A fare hall can share
// this batch, so match them to the platform's walking obstacles in 3D.
function checkMounts({batch,steps,nyc,f},count){
  const groups=[batch.group,steps.group]
  const positions=nyc.blocks.filter(o=>o.z-o.a<.35&&o.r-o.l<.35).map(o=>{
    const d=(o.a+o.z)/2,x=(o.l+o.r)/2
    return {d,x,p:batch.coord(d,x,f+1.03)}
  })
  let found=0
  const m=new Matrix4()
  for(const mesh of batch.group.children){
    if(mesh.material?.name!=='nyc-help-controls')continue
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,m)
      const face=new Vector3().setFromMatrixPosition(m)
      const at=positions.find(q=>q.p.distanceTo(face)<.09)
      if(!at)continue
      const {d,x}=at,normal=new Vector3(0,0,1).transformDirection(m)
      const deck=nyc.decks.find(o=>d>o.a&&d<o.z&&x>o.left&&x<o.right)
      assert.ok(deck)
      const frame=batch.frame(d)
      const facing=normal.z*frame.dx-normal.x*frame.dz
      if(!deck.island){
        const edge=deck.inward>0?deck.right:deck.left
        assert.ok(Math.abs(edge-x)<.42,'case projects too far from the platform wall')
        close(facing,-deck.inward,'controls face the platform')
      }else if(Math.abs(facing)>.9){
        assert.ok(nyc.openings.some(o=>d>o.a&&d<o.z&&Math.min(Math.abs(o.l-x),Math.abs(o.r-x))<.2),
          'island unit is against a stair or elevator enclosure')
      }else{
        assert.ok(Math.min(d-deck.a,deck.z-d)<.32,'terminal unit is against the end fence')
      }
      // The recessed plate is unobstructed from the aisle. Just beyond the
      // back of the case, a second short ray must hit the supporting wall.
      const eye=face.clone()
      eye.y+=.13
      const hit=(start,range)=>new Raycaster(eye.clone().addScaledVector(normal,start),
        normal.clone().negate(),0,range).intersectObjects(groups)[0]
      assert.equal(hit(.48,.52)?.object.material.name,'nyc-help-controls')
      assert.ok(hit(-.059,.058),'no backing behind Help Point')
      // Start inside the curved blue lens and stop before the steel back.
      // A raised station name tablet must not poke through the beacon.
      eye.y+=.64
      assert.ok(!hit(.055,.059),'wall trim or a sign crosses the upper case')
      found++
    }
  }
  assert.equal(found,count)
}

// Cross the old freestanding position and check the same route at chest
// height. This catches both a stale collision rectangle and a leftover post.
function cross({batch,nyc,f},deck,d){
  const x=deck.island?(deck.left+deck.right)/2:deck.inward>0?deck.right-1:deck.left+1
  const from=x-.47,to=x+.47
  const end=nyc.walk(d,from,0,to-from,0)
  close(end.x,to,'former Help Point blocked walking')
  close(end.height,0)
  const eye=batch.coord(d,from,f+1.16),v=batch.coord(d,to,f+1.16).sub(eye)
  const ray=new Raycaster(eye,v.clone().normalize(),0,v.length())
  const hit=ray.intersectObject(batch.group)[0]
  assert.ok(!hit,'obsolete Help Point geometry: '+hit?.object.material.name)
}

for(const dir of [-1,1])for(const [id,line,count] of [
  ['633','6',6],['635','6',dir>0?4:3],['F30','F',6],['101','1',2],['201','2',2]
]){
  test(id+' Help Points have backing and leave the aisle clear in direction '+dir,t=>{
    const scene=fixture(t,id,line,dir)
    checkMounts(scene,count)
    const deck=scene.nyc.decks[0]
    // Culver numbers bays from the same geographical end in both runs.
    cross(scene,deck,deck.d-(id==='F30'?dir:1)*6.858)
  })
}

for(const [id,line,dir,count] of [
  ['402','4',-1,4],['D42','F',1,8],['D27','Q',1,8],['D29','Q',-1,6],
  ['212','2',1,4],['214','2',-1,4]
]){
  test(id+' places Help Points clear of wall panels and steelwork',t=>{
    checkMounts(fixture(t,id,line,dir),count)
  })
}

for(const [id,line,offset] of [['230','2',6.878],['G07','E',39.84],['902','S',2.286]]){
  test(id+' clears the old custom Help Point site',t=>{
    const scene=fixture(t,id,line,1)
    const deck=scene.nyc.decks[0]
    cross(scene,deck,deck.d+(id==='902'?1:-1)*offset)
  })
}
