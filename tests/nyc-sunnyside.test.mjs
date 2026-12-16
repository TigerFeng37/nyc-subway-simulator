import test from 'node:test'
import assert from 'node:assert/strict'
import {crossLevel} from './cross-level.mjs'
import {position} from '../src/scene/hub-plan.ts'
import {rail,hall,ascent} from '../src/scene/corona-plan.ts'
import {lincolnDoors,stairs,xStair,street} from '../src/scene/lincoln-avenue.ts'
import {viaductSites,offset,xStair as pier,entrances,curb} from '../src/scene/sunnyside-plan.ts'
import {platformDepartures} from '../src/nyc-platform-choice.ts'
import {passengerDoors} from '../src/scene/commuter-platform.ts'

const P=(d,x)=>position(rail,d,x)
const H=(d,x)=>position(hall,d,x)
const G=(d,x)=>position(rail,d,x,street)
function platforms({course,stop,ray,at,state,both,steps},dir){
  assert.equal(passengerDoors(course,stop).length,33)
  for(const {deck} of state.main.ctx){
    const side=deck.slot===0?1:-1
    for(const [k,x] of [[1,deck.left+.722],[-1,deck.right-.722]]){
      const service=platformDepartures(course,stop,deck,x)?.trains
      assert.deepEqual(service?.map(t=>[t.route,t.dir]),dir*k===side?[['7',side],['7X',side]]:undefined)
    }
    both('boarding aisle '+side,[P(-84,-side*6.119),P(84,-side*6.119)])
  }
  if(ray)for(const x of [-3.86,0,3.86]){
    const p=d=>at(position(rail,d,x,-1.097-1.673))
    ray(p(-87),p(87),'station structure clear of running rail')
  }
  const counts={}
  for(const g of [state.main.batch.group,steps.group])g.traverse(o=>{
    if(o.isInstancedMesh)counts[o.material.name]=(counts[o.material.name]??0)+o.count
  })
  return counts
}

for(const site of viaductSites)for(const service of ['7','7X'])for(const dir of [1,-1]){
  test(site.title+' • both platforms and all entrances on '+service+' '+dir,t=>{
    const data=crossLevel(t,site.id,service,dir),{both,allFlights}=data
    const counts=platforms(data,dir)
    assert.equal(counts['willets-omny'],site.id==='714'?12:6)
    assert.equal(counts['verdi-vendor'],{'714':4,'715':3,'716':2}[site.id])
    assert.equal(allFlights(),site.id==='715'?8:14)
    const B=(d,x)=>position(curb(site),d,x)
    for(const h of site.houses){
      const d=h.mid,arm=k=>d+k*(offset+ascent(hall.h)/2+.77)
      for(const k of [-1,1])if(!h.separate){
        both(h.title+' crossover',[P(arm(k),-pier),H(d+k*4.619,-pier),H(d+k*3.159,-pier),
          H(d+k*3.159,pier),H(d+k*4.619,pier),P(arm(k),pier)])
      }
      for(const {foot,top,x,k,s} of entrances(site,h)){
        const path=[B(d,0),B(d,x),B(foot-k*.93,x),H(top+k*1.129,x)]
        if(h.separate)path.push(H(top+k*1.129,s*2.058),H(d,s*2.058),H(d,s*pier),H(d+k*4.634,s*pier))
        else{
          const lane=h.lanes?.5245:0
          path.push(H(top+k*1.129,lane),H(d+k*3.134,lane),H(d+k*3.134,s*pier))
        }
        both(h.title+' entrance '+k+'/'+s,[...path,P(arm(k),s*pier)])
      }
    }
  })
}

for(const service of ['7','7X'])for(const dir of [1,-1]){
  test('52 Street • open crossunder and independent 53 St exits on '+service+' '+dir,t=>{
    const data=crossLevel(t,'713',service,dir)
    const {both,allFlights,state}=data
    const counts=platforms(data,dir)
    assert.equal(counts['willets-omny'],5)
    assert.equal(counts['verdi-vendor'],1)
    assert.equal(counts['bergen-hxt'],1)
    assert.equal(counts['bergen-heet'],1)
    assert.equal(allFlights(),8)
    const a=stairs[0].mid+ascent(hall.h)/2+.854
    const z=stairs[1].mid-ascent(hall.h)/2-.854
    both('52 St paid crossover',[P(a,-xStair),H(-17.577,-xStair),H(-17.577,xStair),P(a,xStair)])
    for(const {side,k,x,foot,top} of lincolnDoors){
      const start=G(foot+side*1.349,x)
      both('curb link',[G(foot+side*1.349,k*11.833),start])
      if(side<0){
        both('wood mezzanine and booth',[start,H(top+3.176,x),H(top+3.176,0),H(-17.577,0),H(-17.577,k*xStair),P(a,k*xStair)])
      }else{
        both('53 Street',[start,H(top-1.377,x),H(top-1.377,k*8.421),H(86.357,k*8.421),
          H(86.357,k*xStair),P(z,k*xStair)])
      }
    }
    assert.ok(!state.rooms.some(q=>q.axis===hall&&q.a<88&&q.z>88&&q.l<0&&q.r>0),'no public passage at 53 St')
  })
}
