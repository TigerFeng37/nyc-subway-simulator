import {HALF,PI,type Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {botanical,crest,enamel,moulding,tablet} from './irt-ceramics.ts'
import {eastWall} from './east-midtown.ts'
import {ceramic} from './irt-surfaces.ts'

const bay=4.572
const bronze=0x916d45,black=0x212325,ivory=0xd8d2bf
// Separating the original section and the 20th century extensions also
// sets where the ornate cast posts give way to the replacement piers.
export function irtOriginal({id,deck,north}:BayContext,d:number){
  const v=(d-deck.d)*north
  if(id==='636'||id==='638')return (deck.uptown?v:-v)<4.9
  if(id==='637')return deck.uptown?v>1:v>-21
  if(id==='639')return Math.abs(v)<45
  return Math.abs(v)<48
}

const glazes:Record<string,[border:number,lower:number,trim:number]>={
  '631':[0x907b52,0x595048,0x654d32],
  '632':[0xb7a676,0xb39662,0x707054],
  '633':[0x314469,0x55524f,0xaa8e52],
  '634':[0x6e6c50,0xc69687,0x57372d],
  '636':[0x586944,0xae8665,0x2e3d51],
  '637':[0x153b67,0xb07d5c,0x91a7ba],
  '638':[0x7d99b0,0x97774f,0xa68961],
  '639':[0x41644c,0xc6a681,0xe3bc80],
  '640':[0x872922,0x341e20,0x993736]
}

const vintage:Record<string,string>={
  '632':'33ᴿᴰ ST','633':'28ᵀᴴ ST','634':'23ᴿᴰ ST','636':'ASTOR PL',
  '637':'BLEECKER ST','638':'SPRING ST','639':'CANAL ST'
}
function heritage(b:Batch,id:string,north:number){
  const up=vintage[id],down=id==='634'?'22ᴺᴰ ST':id==='632'?'32ᴺᴰ ST':''
  return enamel(b,'irt-guide-'+id+'-'+north,768,84,(c,w,h)=>{
    c.fillStyle='#977c57';c.fillRect(0,0,w,h)
    c.fillStyle='#201e1a';c.fillRect(6,6,w-12,h-12)
    c.fillStyle='#e7e2d3';c.textBaseline='middle';c.textAlign='center'
    c.font='600 59px Georgia,serif'
    c.fillText(!down?up:north>0?down+'   '+up:up+'   '+down,w/2,45,536)
    for(const k of [-1,1]){
      c.save();c.translate(384,42);c.scale(k,1)
      c.fill(new Path2D('M274 -6H317V-18L362 0L317 18V6H274Z'))
      c.restore()
    }
  })
}

function shop(ctx:BayContext,d:number,x:number,s:number){
  const {b,f}=ctx
  b.box('column',d,x+s*.067,f+1.28,.131,2.56,3.914,black)
  for(let j=0;j<37;j++){
    b.box('steel',d,x+s*.144,f+.045+.0625*j,.054,.054,3.533,j%4===1?0x645e57:0x554f4a)
  }
  for(const k of [-1,1]){
    b.box('column',d+k*1.825,x+s*.114,f+1.194,.247,2.388,.121,0x302f2a)
    b.box('chrome',d+k*1.002,x+s*.208,f+.324,.068,.055,.223,0x90877e)
  }
  b.box('paint',d,x+s*.177,f+2.447,.344,.368,3.941,0x272928)
  b.box('column',d,x+s*.216,f+.083,.128,.155,3.571,black)
}

function cornice(ctx:BayContext,a:number,z:number,x:number,s:number,h:number){
  const {b,id}=ctx
  const [tone]=glazes[id]
  const key=moulding(b,id)
  b.sweep('paint',a,z,[[x,h-.153,.56],[x+s*.081,h-.122],[x+s*.081,h+.019],
    [x+s*.124,h+.074],[x+s*.124,h+.18,.72],[x,h+.182]],tone,1,.712)
  const n=Math.ceil((z-a)/1.196)
  for(let i=0;i<n;i++){
    const p=a+(i+.5)*(z-a)/n
    const w=b.coord(p-(z-a)/n*.5,x,h).distanceTo(b.coord(p+(z-a)/n*.5,x,h))
    b.face(key,p,x+s*.089,h-.043,w+.002,.134,s*HALF)
  }
}

function pilaster(ctx:BayContext,d:number,x:number,s:number,v:number,core:boolean){
  const {b,f,id,y}=ctx
  const [border,,trim]=glazes[id]
  const feature=core&&(id==='632'||id==='636'||id==='634')
  const size=feature?.609:id==='631'?.723:id==='640'?.463:.409
  const top=v-(feature?.069:.024)
  if(id==='634'||id==='632'){
    const color=id==='634'?0x8a795a:0xaaa278
    b.box('base',d,x+s*.041,f+1.695,.076,1.815,.356,color)
    for(const k of [-1,1]){
      b.box('paint',d+k*.207,x+s*.064,f+1.678,.087,1.667,.044,border)
      b.box('paint',d+k*.129,x+s*.079,f+1.646,.03,1.608,.032,trim)
    }
    if(id==='634')for(let i=-2;i<=2;i++){
      b.box('column',d+i*.044,x+s*.089,f+1.594,.019,1.326,.023,0x5d5745)
      for(let j=0;j<6;j++)b.box('paint',d+i*.044,x+s*.106,f+1.02+j*.217,.013,.047,.027,0xd0b987,0,PI/4)
    }
    b.box('paint',d,x+s*.122,f+.837,.064,.072,.571,color)
  }else if(id==='636'&&!core){
    b.box('base',d,x+s*.034,f+1.667,.054,1.784,.578,ivory)
    for(const k of [-1,1])b.box('paint',d+k*.341,x+s*.075,f+1.667,.026,1.787,.099,trim)
  }
  if(id==='640'){
    for(const k of [-1,1])b.box('paint',d+k*.264,x+s*.079,v+.286,.029,.631,.072,border)
    b.box('paint',d,x+s*.078,v+.598,.031,.079,.602,border)
  }
  // Sheet bronze profile projects past the cream courses underneath.
  if(feature||id==='640')b.box('paint',d,x+s*.116,top,.124,size+.036,size+.042,feature?bronze:trim)
  const p=x+s*(feature||id==='640'?.181:.146)
  b.face(crest(b,id,core),d,p,top,size,size,s*HALF)
  if(core&&id==='633'){
    b.face(crest(b,id,core),d+.55,p,top,size,size,s*HALF)
    b.box('column',d+.273,x+s*.084,top,.142,.409,.171,0x696252)
    for(let k=-2;k<=2;k++)b.box('rubber',d+.273+k*.029,p+s*.022,top,.021,.339,.017,0x3c3730)
  }
  if(id==='631'||id==='640'){
    b.box('column',d,x+s*.075,(f-.4)/2,.189,f+.4,.229,black)
    b.box('column',d,x+s*.128,y-.209,.315,.409,.214,0x534338)
  }
}

// Small openings in the tiled infill are the remaining trackside
// evidence of the original local platforms at Brooklyn Bridge.
function bridgeVent(ctx:BayContext,d:number,x:number,s:number,ears:boolean){
  const {b,f}=ctx,trim=0x873b2c
  b.box('rubber',d,x+s*.069,f+.735,.093,1.497,.854,0x24221f)
  b.box('steel',d,x+s*.113,f+.732,.034,1.418,.749,0x696455)
  for(let i=0;i<22;i++)
    b.box('column',d,x+s*.149,f+.047+i*.064,.071,.025,.728,0x908b75,0,0,-s*.512)
  b.box('paint',d,x+s*.097,f+1.51,.043,.081,ears?1.223:.938,trim)
  for(const k of [-1,1]){
    b.box('paint',d+k*.431,x+s*.099,f+.751,.052,1.54,.092,trim)
    if(!ears)continue
    const u=d+k*.545
    b.box('paint',u,x+s*.096,f+1.572,.081,.317,.303,trim)
    b.box('tile',u,x+s*.142,f+1.594,.017,.136,.134,ivory)
  }
}

export function irtWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {id,deck,b,f,y,north}=ctx
  if(id==='629'||id==='630')return eastWall(ctx,x,s,a,z)
  const [border,,trim]=glazes[id]
  const station42=id==='631',bridge=id==='640'
  const marble=id==='634'
  const field=station42||bridge?'square':'subway'
  const foot=bridge||station42?0:marble?.817:id==='633'?.31:.692
  const high=f+(bridge?2.293:station42?2.445:2.67)
  const original=irtOriginal(ctx,(a+z)/2)
  const falloff=(d:number)=>1.08+.18*Math.cos((d-deck.d)*PI*2/bay)
  b.sweep('liner',a,z,[[x,-.438,.412],[x,f]],0x675c4f,1.9,.87)
  b.sweep(ceramic(b,field),a,z,[[x,f+foot,.62],[x,f+foot+.084],[x,f+1.84,1.11],[x,high],[x,y,.49]],
    station42?0xf4f1ec:0xfffdf5,1.2192,.746,undefined,falloff)
  if(foot){
    const key=marble?'marble':id==='633'?'granite':'brick'
    const tone=marble?0xf9e4d7:id==='633'?0x827e76:0xf2e4d2
    b.sweep(ceramic(b,key),a,z,[[x+s*.046,f,.441],[x+s*.046,f+.16],[x+s*.046,f+foot]],
      tone,marble?1.389:1.2192,.746,undefined,falloff)
    b.sweep('paint',a,z,[[x+s*.062,f+.017],[x+s*.062,f+.106]],0x4c4039,1,.86)
    b.sweep('paint',a,z,[[x+s*.045,f+foot-.046],[x+s*.07,f+foot-.036],
      [x+s*.07,f+foot+.022],[x,f+foot+.04]],marble?0x775548:0x99836a,1,.81)
    if(id!=='633'&&!marble)b.sweep('base',a,z,[[x+s*.02,f+foot+.107],[x+s*.02,f+foot+.165]],border,1,.77)
  }
  cornice(ctx,a,z,x,s,high+.25)
  b.sweep('paint',a,z,[[x+s*.018,high-.049],[x+s*.018,high+.031]],border,1,.73)
  b.sweep('paint',a,z,[[x+s*.021,high+.051],[x+s*.021,high+.078]],trim,1,.72)
  if(bridge||station42){
    for(const v of [.283,.424,2.258])b.sweep('paint',a,z,[[x+s*.036,f+v],[x+s*.036,f+v+.077]],border,1,.711)
    if(bridge){
      // The 1990s work cut back the old platform lips flush with the
      // new wall. The dark plinth steps at the old end of the room.
      const foot=deck.d-north*11.43,cut=Math.max(a,Math.min(z,foot))
      for(const [lo,hi] of [[a,cut],[cut,z]]){
        if(hi<=lo)continue
        const deep=((lo+hi)/2-foot)*north<0
        const dx=x+s*(deep?.092:.031)
        b.sweep('liner',lo,hi,[[dx,-.41,.257],[dx,f-.131,.43],[dx,f],[x,f]],deep?0x473e37:0x716454,1.31,.864)
        b.sweep('paint',lo,hi,[[dx+s*.007,f],[dx+s*.007,f+.065]],border,1,.711)
      }
    }
  }
  // The original bays are laid out from a fixed survey centre so a
  // break in the wall for a fare hall cannot restart the tile pattern.
  const start=Math.ceil((a-deck.d)/bay-.5)
  for(let i=start;;i++){
    const u=deck.d+(i+.5)*bay
    if(u>z)break
    const core=irtOriginal(ctx,u)
    const n=(i+.5)*north-.5
    const j=((n%9)+9)%9
    const edge=u-bay/2
    if(edge>a+.39&&edge<z-.39)pilaster(ctx,edge,x,s,high,core)
    if(u-a<1.425||u>z-1.425)continue
    const free=Math.min(u-a,z-u)
    if((marble||id==='636')&&n===-3&&free>2.04){
      shop(ctx,u,x,s);continue
    }
    if(bridge&&n<0&&n>=-16&&(j===1||j===4||j===8)){
      bridgeVent(ctx,u,x,s,j!==8)
      continue
    }
    if(j===0||j===3||j===6||id==='637'&&core&&j===1){
      const w=bridge||station42?2.988:id==='633'&&core?1.974:marble?1.754:2.14
      const h=core&&id==='637'?w*.5:core&&id==='633'?w*.469:w*(bridge||station42?.1875:.28125)
      const level=bridge||station42?f+1.741:high-h/2-.079
      const off=core&&id==='637'?.065:.079
      if(!(core&&(id==='633'||id==='637'))){
        b.box('paint',u,x+s*.027,level,.052,h+.053,w+.077,trim)
        for(const k of [-1,1]){
          if(!deck.island)b.box('base',u+k*(w/2+.088),x+s*.02,high-.129,.027,.214,.126,border)
        }
      }
      b.face(tablet(b,id,core),u,x+s*off,level,w,h,s*HALF)
      if(!deck.island&&!core||marble){
        b.face(heritage(b,id,north*s),u,x+s*.062,level-h*.5-.212,1.583,.175,s*HALF)
      }
    }else if(j===2||j===7||deck.island&&j===5){
      const w=2.231,h=.468
      b.box('column',u,x+s*.043,f+1.738,.082,h+.032,w+.039,black)
      b.face(deck.panels.name,u,x+s*.096,f+1.738,w,h,s*HALF)
    }else if(id==='633'&&(j===5||j===1)&&free>1.72){
      b.box('paint',u,x+s*.047,f+1.457,.073,1.912,3.168,0x434644)
      b.face(botanical(b),u,x+s*.102,f+1.457,3.104,1.865,s*HALF)
    }else if(j===8&&!deck.island||j===1&&station42){
      b.box('paint',u,x+s*.116,f+1.548,.19,1.48,1.477,black)
      b.box('steel',u,x+s*.217,f+1.548,.019,1.363,1.369,ivory)
      const panel='ad'+(Math.abs(n+Number(id))%4)
      if(b.kit.has(panel))b.face(panel,u,x+s*.232,f+1.548,1.342,1.342,s*HALF)
    }
  }
  if(original&&!deck.island||marble){
    for(const v of [.485,.579,.688]){
      const u=x+s*(v-.281)
      b.sweep('column',a,z,[[u-.037,y-.307],[u-.037,y-.373],[u,y-.394],[u+.037,y-.373],[u+.037,y-.307]],0x43423f,1,.893)
    }
  }
}
