// Northern elevator bank, the two levels that open onto the cavern,
// and the public route to both east corners of 181 Street.
import {type Batch,HALF,PI} from './geometry.ts'
import {type Layout} from './hub-plan.ts'
import {box,run,blade,skin,corners} from './hub-room.ts'
import {lobby} from './paid-halls.ts'
import {plate,label,gateArrow} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {helpPoint} from './nyc-furniture.ts'
import {globe} from './broadway-96-entry.ts'
import {flipped} from './broadway-local-plan.ts'
import {streetStair} from './broadway-local-halls.ts'
import {vending,queensBank} from './queens-fares.ts'
import {agent} from './broadway-local-control.ts'
import {arcade} from './fort-george-house.ts'
import {levels} from './fort-george-plan.ts'
import {porcelain} from './bmt-ceramic.ts'

const green=0x365755,ink=0x171b1e,steel=0xbbb9a8
const {grid,mezz,lobby:axis,street}=levels('111')
const east=13.984,west=5.536,y=3.093,control=-5.748
const ne=19.431,se=10.674,center=5.795
export const northHead=3.26,southHead=-58.7
const northWidth=2.709,southWidth=3.069

function band(b:Batch){
  return plate(b,'181-elevator-trim',936,162,(p,w,h)=>{
    p.fillStyle='#e6dab8';p.fillRect(0,0,w,h)
    for(const v of [0,132,151]){
      p.fillStyle='#31506b';p.fillRect(0,v,w,10)
      p.fillStyle='#c48e49';p.fillRect(0,v+10,w,6)
    }
    for(let i=0;i<8;i++){
      const x=i*117
      p.lineWidth=8;p.strokeStyle='#b58334';p.strokeRect(x+9,27,100,94)
      p.strokeStyle='#31506b';p.lineWidth=4;p.strokeRect(x+18,36,82,76)
      p.save();p.translate(x+59,74);p.rotate(.786)
      p.fillStyle='#854a33';p.fillRect(-20,-20,40,40)
      p.fillStyle='#e8ce79';p.fillRect(-12,-12,24,24);p.restore()
    }
  })
}

export function threeLevels(state:Layout,b:Batch){
  for(const q of [grid,mezz,axis])run(state,b,q,()=>{
    for(let i=0;i<4;i++){
      const d=center+(i-1.5)*3.611
      const key=plate(b,'181-landing-'+q.h,106,131,(p,w,h)=>{
        p.fillStyle='#212125';p.fillRect(0,0,w,h)
        label(p,q===grid?'P':q===mezz?'B':'M',w/2,64,110,w-28,'#ffffff','center')
      })
      b.box('rubber',d+1.097,east-.087,1.594,.077,.214,.191,ink)
      b.face(key,d+1.097,east-.129,1.594,.168,.188,-HALF)
    }
    for(let j=0;j<9;j++){
      const d=center+(j-4)*1.79
      b.face(band(b),d,east-.034,2.644,1.79,.277,-HALF)
    }
    for(const j of [-2,-1,0,1,2]){
      const d=center+j*3.611
      b.box('granite',d,east-.051,.117,.081,.234,j===2||j===-2?1.571:1.649,0x676562)
      b.box('steel',d,east-.114,1.175,.112,.676,.249,steel)
      for(const h of [1.066,1.213])b.box('base',d,east-.174,h,.022,.074,.079,ink)
    }
  })
}

function shops(state:Layout,b:Batch){
  run(state,b,axis,()=>{
    for(const [j,d] of [-24.351,-31.592].entries()){
      const x=7.502
      state.blocks.push(box(axis,d-3.527,d+3.527,7.174,x+.485))
      b.box('base',d,x,1.447,.527,2.912,6.934,0x343636)
      b.box('glass',d,x+.305,1.521,.137,1.974,6.773,0x384747)
      for(let i=0;i<5;i++)b.box('steel',d+(i-2)*1.691,x+.362,1.541,.112,1.966,.076,steel)
      for(let i=0;i<6;i++){
        b.box('column',d,x+.419,.631+i*.297,.203,.047,6.757,0x585950)
        for(let t=0;t<23;t++)b.box('paint',d+(t-11)*.293,x+.482,.761+i*.297,.09,.209,.188,
          [0x9a4338,0xced1bc,0xbd9245,0x607fa7,0xd8c49b][(t*3+i*4)%5])
      }
      b.box('column',d,x+.378,2.693,.137,.518,6.995,j?0x1e4f4a:0x8f3532)
      const sign=plate(b,'181-retail-'+j,788,94,(p,w,h)=>{
        p.fillStyle=j?'#174641':'#7e272c';p.fillRect(0,0,w,h)
        label(p,j?'BAGS   •   ACCESSORIES':'NEWS   •   CANDY   •   SODA',w/2,48,71,w-27,'#f2e7bf','center')
      })
      b.face(sign,d,x+.448,2.685,4.161,.458,HALF)
    }
    for(const d of [-17.166,-35.913,-47.701]){
      blade(b,d,10.693,y,2.71,wayfinding(b,'Trains','1'),gateArrow(b,'181 St|SE corner',0,false))
    }
  })
}

export function lobby181(state:Layout,b:Batch){
  const top=street.h
  const north=streetStair(state,b,axis,northHead,ne,northWidth,top,y,'181 St|NE corner')
  const south=streetStair(state,b,flipped(axis),-southHead,-se,southWidth,top,y,'181 St|SE corner')
  const options={band:0xb99b64,lights:[7.947,11.952]}
  const entrance={d:9.76,w:east-west},arc={d:ne,w:3.376},pass={d:10.693,w:6.582}
  lobby(state,b,state.main,box(axis,control,13.87,west,east),y,{...options,
    open:[{k:1,d:center,w:14.444},{k:-2,...entrance}]})
  lobby(state,b,state.main,box(axis,-14.084,control,west,21.119),y,{...options,lights:[7.947,11.952,18.432],
    open:[{k:2,...entrance},{k:2,...arc},{k:-2,...pass}]})
  lobby(state,b,state.main,box(axis,control,4.327,ne-1.688,ne+1.688),y,
    {open:[{k:-2,...arc}],above:[north],lights:[ne],band:0xb99b64})
  lobby(state,b,state.main,box(axis,-59.548,-14.084,7.402,east),y,{...options,
    open:[{k:2,...pass}],above:[south],lights:[9.364,12.131]})
  queensBank(state,b,axis,control,west,east,-1,'181 St & St Nicholas Av','1',y,5)
  agent(state,b,axis,-7.712,6.487,1)
  vending(state,b,axis,-10.788,20.491,-1,3)
  shops(state,b)
  run(state,b,axis,()=>{
    const toward=gateArrow(b,'181 St|NE corner',0,false)
    blade(b,-7.592,18.711,y,2.65,toward,wayfinding(b,'Elevators|Trains','1'))
    helpPoint(b,-11.745,west+.125,0,-1)
    state.blocks.push(box(axis,-11.88,-11.583,west,west+.438))
    for(const d of [-33.522,-38.716,-43.911,-49.102]){
      b.box('column',d,east-.112,1.519,.214,3.034,.251,green)
      b.face(band(b),d,east-.124,2.412,2.394,.31,-HALF)
    }
  })
}

function stand(b:Batch){
  const f=15.13
  b.box('stone',-53,22.7,10.711,13.302,21.423,32.611,0xa88165)
  for(let i=-4;i<5;i++)for(let y=5.1;y<21;y+=3.603){
    const v=-53+i*3.364
    b.box('base',v,16.02,y,.131,2.32,1.797,0x463b32)
    b.box('glass',v,15.974,y,.117,2.108,1.596,0x31404d)
    b.box('steel',v,15.911,y,.036,.082,1.604,0xc2aa8d)
    b.box('stone',v,15.964,y-1.227,.411,.228,2.043,0xd0b599)
  }
  b.box('base',-54.774,f,1.431,1.999,2.938,9.064,0x393434)
  b.box('steel',-54.774,f-.509,2.985,3.859,.132,9.336,0xa8a59a,0,0,.154)
  b.box('paint',-54.774,f-2.217,2.548,.158,.41,9.412,0x992f36)
  b.box('stone',-54.774,f-1.417,.463,.969,.923,8.862,0x80715d)
  for(let j=0;j<12;j++){
    const d=-58.619+j*.701
    for(const h of [.993,1.174])b.box('paint',d,f-1.43,h,.682,.169,.606,j%3?0xb8b4ad:0xdbddd5)
    const tone=[0x363838,0xbb8766,0x212933,0x764237][j%4]
    b.box('base',d,f-1.37,1.957,.39,.505,.433,tone,0,0,.2)
    b.rod('steel',b.coord(d-.208,f-1.37,2.182),b.coord(d,f-1.37,2.638),.021,0x625047)
    b.rod('steel',b.coord(d+.208,f-1.37,2.182),b.coord(d,f-1.37,2.638),.021,0x625047)
  }
}

export function east181(state:Layout,b:Batch){
  const openings=state.main.flights.filter(o=>o.to===street.h)
    .map(({axis:a,o})=>({...o,axis:{...a!,h:street.h}}))
  const [north,south]=openings
  const seWalk=box(street,-67.67,-39,7.04,15.321)
  const neWalk=box(street,-10.347,18.327,7.04,22.418)
  state.rooms.push(seWalk,neWalk)
  skin(state,b,corners(seWalk),street.h,[south])
  skin(state,b,corners(neWalk),street.h,[north])
  state.blocks.push(box(street,-59.515,-50.128,13.056,15.823))
  run(state,b,street,()=>{
    const x=se
    for(const s of [-1,1]){
      const u=x+s*southWidth*.5
      b.box('column',-54.692,u,1.072,.137,.107,8.063,green)
      b.box('column',-54.692,u,.157,.121,.153,8.024,green)
      for(let j=0;j<58;j++)b.box('column',-58.674+j*.138,u,.571,.038,.956,.039,green)
      b.pole('column',-50.744,u,1.229,.074,2.447,green)
      globe(b,-50.744,u,2.654,.201)
      b.box('column',-58.637,u,.55,.122,1.091,.157,green)
    }
    b.box('column',-50.703,x,.644,3.081,1.279,.164,green)
    b.face(wayfinding(b,'181 Street Station','1'),-50.799,x,.816,2.641,.64,0)
    b.face(wayfinding(b,'181 Street Station','1'),-50.61,x,.816,2.641,.64,PI)
    stand(b)
    // The other stair opens inside the corner building. Preserve a
    // clear turning space between its head and the easement doorway.
    const q=porcelain(b)
    b.box(q,1.031,21.118,1.442,.152,2.934,15.596,0xf2f0e9)
    b.box(q,8.794,18.038,1.442,6.256,2.934,.156,0xf2f0e9)
    b.box(q,-6.733,18.038,1.442,6.256,2.934,.15,0xf2f0e9)
    b.box('cement',1.039,18.061,2.899,6.258,.187,15.712,0xc4c1b1)
    b.box('base',1.039,18.061,13.441,6.258,20.902,15.712,0x966348)
    b.box('lamp',5.771,18.374,2.715,3.116,.062,.14,0xfffce9)
    b.face(wayfinding(b,'181 Street','1'),5.869,21.029,1.844,2.427,.41,-HALF)
    for(const d of [-4.195,.811])b.box('column',d,17.413,1.427,.18,2.926,.294,green)
    for(const d of [-64.32,-44.19,-3.317,12.513]){
      b.pole('column',d,7.627,4.153,.079,8.31,0x777975)
      state.blocks.push(box(street,d-.155,d+.155,7.477,7.777))
    }
    b.box('base',-24.671,-.439,-.236,14.971,.202,87.49,0x444142)
    b.box('paint',-24.671,.018,-.123,.145,.012,87.49,0xc8a646)
  })
  arcade(state,b,street,5.734,15.05,-1,'181')
}
