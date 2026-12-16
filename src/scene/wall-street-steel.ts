import {platformHelpPoint} from './nyc-help-points.ts'
import {HALF,PI,type Batch} from './geometry.ts'
import {type BayContext} from './nyc-bay.ts'
import {edgeBarriers,intervals} from './nyc-barriers.ts'
import {postPair} from './nyc-sign-placement.ts'
import {woodBench,litterBin} from './nyc-furniture.ts'
import {registerSeats} from './commuter-platform.ts'

const blue=0x344759,cap=0x4c6274,black=0x292827
function fan(b:Batch,d:number,x:number,y:number){
  // Flat safety basket with a second grid below the four blades.
  const z=y-.552
  b.pole('steel',d,x,y-.241,.038,.483,black)
  b.pole('column',d,x,z+.086,.122,.307,black)
  const p=(a:number,r:number,h=0)=>b.coord(d+r*Math.cos(a),x+r*Math.sin(a),z+h)
  for(let i=0;i<20;i++){
    const a=i*PI/10
    for(const r of [.147,.278,.403]){
      const h=r>.3?-.069:-.112
      b.rod('steel',p(a,r,h),p(a+PI/10,r,h),.008,black)
      if(r>.3)b.rod('steel',p(a,r,.094),p(a+PI/10,r,.094),.011,black)
    }
    b.rod('steel',p(a,.051,-.119),p(a,.403,-.069),.006,black)
    b.rod('steel',p(a,.403,-.069),p(a,.403,.094),.006,black)
    if(i%5===2)b.rod('column',p(a,.073),p(a+.25,.358),.023,0x494842,.123)
  }
}

export function williamStructure(ctx:BayContext){
  const {b,f,y,north,deck,blocks,openings}=ctx
  const {left,right,a,z}=deck
  const mid=(left+right)/2
  // Place the column near each railing, keeping both the boarding gap
  // and the staggered stair approach open. The iron chairs remain in
  // the original line, even where a stair has taken out the post.
  for(const s of [-1,1]){
    const outer=s>0?left:right
    const x=outer+s*.986,lamp=outer+s*.481
    b.sweep('column',a,z,[[x-.176,y],[x-.176,y-.326],[x+.176,y-.326],[x+.176,y]],0xbdb6a5)
    b.sweep('column',a,z,[[lamp-.142,y-.527],[lamp-.142,y-.348],[lamp+.142,y-.348],[lamp+.142,y-.527]],
      0x393736)
    for(let d=a;d<z-.117;d+=1.524){
      const w=Math.min(z-d,1.524)
      for(const k of [-1,1])b.box('lamp',d+w/2,lamp+k*.047,y-.529,.076,.051,w-.072,0xf7f6ed)
      b.box('column',d+.018,lamp,y-.475,.31,.19,.064,0x424240)
      b.face('reflection',d+w/2,lamp,y-.553,.64,w,0,0xfffaee,HALF)
    }
    for(const r of [.113,.195,.267])b.pipe('column',a,z,lamp+s*r,y-.246,.037,0x554c41)
    for(const [i,gap] of intervals(ctx,s).entries()){
      const d=(gap.a+gap.z)/2
      if(openings.some(o=>d>o.a-1.43&&d<o.z+1.43&&x>o.l-.91&&x<o.r+.91))continue
      b.box('column',d,x,(f+y)/2,.245,y-f,.261,blue)
      for(const k of [-1,1]){
        b.box('column',d+k*.139,x,(f+y)/2,.302,y-f,.037,blue)
        b.box('column',d,x+k*.13,(f+y)/2,.029,y-f,.292,blue)
        b.box('column',d+k*.165,x,y-.716,.328,.741,.036,cap)
        for(const m of [-1,1])for(let j=0;j<5;j++)
          b.rivet(d+k*.184,x+m*.113,y-.433-j*.147,0x647787,k*HALF,.017,.015)
      }
      b.box('column',d,x,y-.351,.372,.11,.369,0x3a4655)
      b.box('column',d,x,y-1.098,.333,.043,.346,blue)
      b.box('column',d,x,f+.045,.338,.089,.342,cap)
      if(i%2===0)postPair(b,deck.panels.pole,d,x,f+1.702,.318,.314,.339)
      blocks.push({a:d-.187,z:d+.187,l:x-.173,r:x+.173})
    }
  }
  // The transverse sign yokes occupy the bay centres, including above
  // the countdowns. Hang the shorter strip lights to one side of them.
  for(let i=-17;i<=16;i++){
    const d=deck.d+north*((i+.5)*4.572+.697)
    if(openings.some(o=>d>o.a-1.017&&d<o.z+1.017))continue
    b.box('column',d,mid,y-.324,2.449,.184,.292,0xa49988)
    for(const k of [-1,1])b.box('lamp',d+k*.052,mid,y-.437,2.305,.052,.079,0xfffcf4)
  }
  for(const v of [-55.23,-22.83,4.524,35.897,54.36,73.126]){
    const d=deck.d+north*v
    if(openings.every(o=>d<o.a-.927||d>o.z+.927))fan(b,d,mid,y)
  }
  for(const v of [-57.15,-24.133,6.878,51.296])platformHelpPoint(ctx,deck.d+north*v)
  const bench=deck.d+north*34.29
  woodBench(b,bench,mid,f,north)
  registerSeats(b,bench,mid,north)
  blocks.push({a:bench-1.28,z:bench+1.28,l:mid-.36,r:mid+.36})
  const bin=deck.d-north*2.176
  litterBin(b,bin,mid,f)
  blocks.push({a:bin-.29,z:bin+.29,l:mid-.29,r:mid+.29})
  edgeBarriers(ctx)
}
