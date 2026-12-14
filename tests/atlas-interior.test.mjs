import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {atlasRoutes,atlasStops} from '../src/nyc-atlas.ts'
import {cityDecks,citySites} from '../src/nyc-decks.ts'
import {atlasPalette,indGlaze} from '../src/nyc-palette.ts'
import {sites} from '../src/union.ts'
import {Batch} from '../src/scene/geometry.ts'
import {Surfaces} from '../src/scene/materials.ts'
import {atlasColumn,atlasDetails,atlasFloor,atlasSoffit,atlasWall} from '../src/scene/atlas-interior.ts'
import {initial,legend,marker} from '../src/scene/atlas-tiles.ts'
import {bandRows,interiorStyle} from '../src/scene/atlas-wall.ts'
import {vaultHeight,vaultRise} from '../src/scene/atlas-vault.ts'

function surfaces(t){
  const ctx=new Proxy({},{get:()=>()=>ctx})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  // The East 53 St post markers now include the painted transfer arrow.
  const previous=globalThis.Path2D
  globalThis.Path2D??=class{}
  t.after(()=>{if(!previous)delete globalThis.Path2D})
  const kit=new Surfaces()
  for(const key of ['name','pole','ad0','ad1','ad2','ad3','column','bed','cement','stone','liner','tile','porcelain']){
    kit.set(key,new T.MeshStandardMaterial())
  }
  t.after(()=>{kit.dispose();delete globalThis.document})
  return kit
}

test('NYCT interior families preserve chart fields, marker pairs and historical spellings',()=>{
  const categories=new Set()
  for(const [id,s] of Object.entries(atlasStops)){
    for(const field of [s.band,s.border])if(field)assert.ok(Number.isInteger(indGlaze[field]),id+' '+field)
    const {post,noPosts,band,border}=atlasPalette(s)
    for(const color of [post,band,border])assert.ok(Number.isInteger(color)&&color>=0&&color<=0xffffff,id)
    assert.equal(typeof noPosts,'boolean')
    if(s.structure!=='Subway'||sites[id])continue
    categories.add(interiorStyle(s))
    for(const label of [legend(s),initial(s),marker(s,-1),marker(s,0)])assert.ok(label.trim(),id)
  }
  assert.deepEqual(categories,new Set(['dual','deep','classic','panels','blockwork','exposed','canarsie','ind','stainless']))
  const {A17,A14,F05,G32,F25,D14}=atlasStops
  assert.equal(bandRows(A14),0)
  assert.equal(bandRows(F05),2)
  assert.equal(bandRows(F25),3)
  assert.equal(bandRows(D14),6)
  assert.equal(marker(A17,1),'110')
  assert.match(legend(A17),/CATHEDRAL/)
  assert.equal(legend(F05),'VAN WYCK BLVD.')
  assert.equal(marker(G32,-1),'WILLOUGHBY')
  assert.equal(marker(G32,2),'MYRTLE')
  assert.equal(atlasPalette(F05).band,indGlaze['Corn Yellow'])
})

test('raised ceilings align with hanger tops and return to low portal extensions',()=>{
  const plan={a:-80,z:80,left:-8,right:8}
  assert.ok(vaultHeight('111',plan,0,0)>4.5)
  assert.equal(vaultHeight('111',plan,-60,1),0)
  assert.equal(vaultHeight('112',plan,0,0),4.29)
  assert.equal(vaultHeight('112',plan,67,-1),0)
  assert.equal(vaultHeight('A05',plan,0,0),0)
  assert.ok(vaultHeight('A05',plan,0,-4)>1.5)
  assert.ok(vaultHeight('A05',plan,0,4)>1.5)
  assert.equal(vaultHeight('A48',plan,0,3),0)
  assert.ok(vaultHeight('A48',plan,50,3)>1.41)
  assert.equal(vaultHeight('Q04',plan,5,2),vaultRise('Q04'))
})

// Exercise the production cross sections with a short longitudinal sample.
// Use an opening offset from the centerline to check clipping of individual
// arch chords, rows of ironwork and light rails. No browser context required.
test('all generated interiors and exterior floors batch with valid geometry and release station artwork',t=>{
  const kit=surfaces(t)
  const routeOf=Object.fromEntries(Object.entries(atlasRoutes).flatMap(([r,ids])=>ids.map(id=>[id,r])))
  let inside=0,outside=0
  for(const [id,s] of Object.entries(atlasStops)){
    if(sites[id])continue
    const station={st:{outside:s.structure!=='Subway'}}
    const site=citySites[id],f=site.floor,y=f+3.61
    const course={dir:1,frame:d=>({x:0,y:0,z:-d,dx:0,dz:-1,yaw:0})}
    const b=new Batch(course,kit)
    const plan={...cityDecks(id,routeOf[id],1,false),site,a:-18.43,z:18.43}
    const deck={...plan.decks[0],a:plan.a,z:plan.z,d:0,uptown:false,panels:{name:'name',pole:'pole'}}
    const {a,z,left,right}=deck
    const mid=(left+right)/2+.287
    const cut={a:-3.419,z:3.595,l:mid-.925,r:mid+.925,opening:'up'}
    const ctx={id,f,y,station,b,plan,deck,north:-1,blocks:[],openings:[cut]}
    atlasFloor(ctx,a,z,left,right,()=>1)
    if(station.st.outside)outside++
    else{
      inside++
      atlasWall(ctx,plan.left,1,a,-2)
      atlasWall(ctx,plan.left,1,2,z)
      atlasWall(ctx,plan.right,-1,a,z)
      assert.equal(atlasSoffit(ctx),vaultRise(id)>0,id)
      if(!site.noPosts)for(const side of deck.island?[-1,1]:[deck.inward]){
        const x=side>0?left+site.inset:right-site.inset
        for(let i=0;i<4;i++)atlasColumn(ctx,(i-1.5)*6.1,x,side,i)
      }
      for(const post of ctx.blocks){
        if(deck.island||deck.inward>0)assert.ok(post.l>=left+.69,id+' left doorway')
        if(deck.island||deck.inward<0)assert.ok(post.r<=right-.69,id+' right doorway')
      }
      atlasDetails(ctx)
    }
    b.finish()
    b.group.updateMatrixWorld(true)
    assert.ok(b.group.children.length>0,id)
    const keys=new Set()
    for(const m of b.group.children){
      const attrib=m.instanceMatrix??m.geometry.getAttribute('position')
      assert.ok(attrib.array.every(Number.isFinite),id+' '+m.material.name)
      keys.add(m.material.name)
    }
    if(id==='J20')assert.ok(keys.has('bmt-running-bond'))
    if(id==='G35'||id==='A14')assert.ok(keys.has('atlas-'+id+'-tablet'))
    if(vaultRise(id))for(const d of [-2.721,.09,3.34]){
      const eye=b.coord(d,mid,y-.095)
      const ray=new T.Raycaster(eye,new T.Vector3(0,1,0),0,vaultRise(id)+.31)
      assert.equal(ray.intersectObject(b.group).length,0,id+' shaft blocked at '+d)
    }
    b.dispose()
    for(const key of keys)if(key.startsWith('atlas-'))assert.ok(!kit.has(key),key+' leaked')
  }
  assert.equal(inside,251)
  assert.equal(outside,213)
})
