import {HALF,type Batch} from './geometry.ts'
import {type Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {label,plate} from './union-signs.ts'
import {drawMtaLogo} from '../nyc-brand.ts'
import {green,teal,steel,coal} from './corona-plan.ts'
import {hall,east,north,south,roof} from './woodside-plan.ts'

function board(b:Batch){
  return plate(b,'woodside-lirr-boards',1200,634,(p,w,h)=>{
    p.fillStyle='#101924';p.fillRect(0,0,w,h)
    p.fillStyle='#164986';p.fillRect(0,0,w,100)
    drawMtaLogo(p,55,52,39)
    label(p,'Long Island Rail Road',119,55,63,w-170,'white')
    for(const [i,[to,t]] of [
      ['Manhattan via Port Washington Branch','1'],
      ['Mets–Willets Point & Port Washington','2'],
      ['Penn Station & Grand Central','3'],
      ['Jamaica & Eastern Long Island','4']
    ].entries()){
      const y=139+i*106
      p.fillStyle=i%2?'#343a44':'#152234';p.fillRect(0,y-26,w,106)
      label(p,to,31,y+28,48,w-213,'#ffcc68')
      label(p,t,w-71,y+28,69,106,'white','center')
    }
    p.fillStyle='#164986';p.fillRect(0,544,w,90)
    label(p,'Woodside  •  Q70 to LaGuardia Airport',32,591,52,w-64,'white')
  })
}

export function hallFittings(state:Layout,b:Batch){
  run(state,b,hall,()=>{
    const key=board(b)
    for(const [d,x,k] of [[-3.77,-15.173,1],[36.833,-19.743,-1],[4.619,-24.027,1]]){
      for(const s of [-1,1])b.box('column',d,x+s*1.014,1.438,.093,2.864,.11,teal)
      b.box('steel',d,x,.95,2.096,.14,.162,green)
      b.box('rubber',d,x,1.675,2.787,1.541,.174,coal)
      b.face(key,d+k*.093,x,1.675,2.708,1.431,k<0?0:Math.PI)
      b.face(key,d-k*.093,x,1.675,2.708,1.431,k>0?0:Math.PI)
      state.blocks.push(box(hall,d-.115,d+.115,x-1.394,x+1.394))
    }
    const tickets=plate(b,'woodside-railroad-vendor',410,870,(p,w,h)=>{
      p.fillStyle='#a6b3ba';p.fillRect(0,0,w,h)
      p.fillStyle='#22509c';p.fillRect(0,0,w,109)
      drawMtaLogo(p,51,52,41)
      label(p,'LIRR Tickets',114,54,46,267,'white')
      p.fillStyle='#27374e';p.fillRect(52,174,306,242)
      p.fillStyle='#5988c0';p.fillRect(69,192,271,208)
      label(p,'Welcome',208,253,28,206,'white','center')
      label(p,'Touch screen to start',206,319,20,236,'white','center')
      p.fillStyle='#1e2e34';p.fillRect(51,511,121,36);p.fillRect(197,470,152,124)
      p.fillRect(42,704,321,89)
      p.fillStyle='#66b47b';p.fillRect(216,541,99,7)
    })
    for(let i=0;i<3;i++){
      const d=15.418+i*1.139,x=north+.748
      b.box('steel',d,x,1.082,.759,2.159,1.097,steel)
      b.box('column',d,x,.124,.871,.251,1.131,teal)
      b.face(tickets,d,x+.388,1.184,1.028,1.961,HALF)
      state.blocks.push(box(hall,d-.564,d+.564,x-.387,x+.394))
    }
    for(const [d,x] of [[-19.471,1.312],[7.313,north+.841],[36.481,north+.841],
      [19.291,south-.844],[4.058,south-.844],[27.699,-26.657]]){
      for(let i=0;i<2;i++){
        const u=d+i*3.291
        b.box('column',u,x,.427,.531,.074,3.119,coal)
        for(let j=0;j<6;j++)b.box('paint',u,x+.246,.544+j*.063,.043,.046,3.105,teal)
        for(let j=0;j<=5;j++){
          const at=u+(j-2.5)*.596
          b.box('steel',at,x,.658,.453,.04,.047,steel)
          b.box('steel',at,x-.186,.552,.046,.219,.059,steel)
        }
        for(const k of [-1,1]){
          b.box('column',u+k*1.066,x,.22,.228,.461,.104,green)
          b.box('steel',u+k*1.066,x,.054,.411,.117,.187,green)
        }
        state.blocks.push(box(hall,u-1.561,u+1.561,x-.273,x+.286))
      }
    }
    // Service frontage closes the east end just beyond EL417X.
    const near=east-5.277
    b.box('base',near,(north+south)/2,roof/2,south-north,roof,.21,0xbcbaa8)
    for(let x=north+.675;x<south;x+=1.212)b.box('column',near-.117,x,roof/2,.057,roof,.044,teal)
    for(const h of [.134,2.885])b.box('column',near-.136,(north+south)/2,h,south-north,.217,.125,green)
    for(const x of [-24.54,-10.449,1.564,6.647]){
      b.box('column',near-.144,x,1.142,1.266,2.289,.162,green)
      b.box('steel',near-.244,x,1.088,1.121,2.176,.062,0x7a8583)
      b.box('steel',near-.294,x+.422,.981,.189,.037,.117,steel)
      b.box('rubber',near-.282,x,1.715,.638,.346,.052,coal)
    }
    state.blocks.push(box(hall,near-.268,east,north,south))
  })
}
