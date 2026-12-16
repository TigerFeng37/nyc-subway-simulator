import type {Batch} from './geometry.ts'
import type {Axis,Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {label,plate} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {iron,steel,directions,red} from './broadway-96-plan.ts'

// The central lane stays open in both directions. Its two adjoining
// cabinets carry the arms for the neighboring lanes, clear of that path.
export function gates(state:Layout,b:Batch,axis:Axis,d:number,k:number,address:string,clocks=true,
  local?:{entry:string;compact?:boolean;side?:number}){
  const routes=local?'1':'123',last=local?.compact?1:2
  const cut=(2-last)*1.004
  const sign=wayfinding(b,'Exit '+address)
  const reader=plate(b,'broadway-96-reader',160,218,(p,w,h)=>{
    p.fillStyle='#08111e';p.fillRect(0,0,w,h)
    label(p,'OMNY',80,35,33,139,'#fafaf8','center')
    p.lineWidth=5;p.strokeStyle='#50dcc4'
    for(let j=0;j<4;j++){
      p.beginPath();p.arc(48,106,22+j*14,-.64,.64);p.stroke()
    }
    label(p,'Tap here',80,182,25,136,'#faf9f7','center')
  })
  const emergency=plate(b,'broadway-96-emergency',512,136,(p,w,h)=>{
    p.fillStyle='#ad231e';p.fillRect(0,0,w,h)
    label(p,'Emergency Exit',256,37,55,491,'#fff','center')
    label(p,'Push bar to open',256,101,39,484,'#fff','center')
  })
  const entry=wayfinding(b,local?.entry??'96 Street',routes)
  run(state,b,axis,()=>{
    b.box('steel',d,0,2.427,8.486-2*cut,.527,.421,steel)
    for(const s of [-1,1])b.box('base',d+s*.216,0,2.427,8.395-2*cut,.454,.022,iron)
    flushPanel(b,entry,d,0,2.427,2.922,.423,k*.234)
    flushPanel(b,sign,d,0,2.427,2.894,.423,-k*.234)
    for(const s of [-1,1]){
      const left=s*.596,right=s*(4.224-cut)
      state.blocks.push(box(axis,d-.704,d+.704,left,right))
      const deck=state.main.ctx.find(ctx=>ctx.deck.uptown===((local?.side??s)>0))!.deck
      if(clocks){
        const x=s*(2.649-cut*.433),width=2.101-cut*.666
        b.box('rubber',d,x,2.429,width,.449,.494,0x17191a)
        for(const side of [-1,1])flushPanel(b,deck.panels.clock,d,x,2.429,width-.067,.387,side*.253)
      }else flushPanel(b,wayfinding(b,local&&s<0?'Downtown':directions(s>0),routes),d,s*2.75,2.424,2.28,.388,k*.238)
      for(let j=0;j<=last;j++){
        const x=s*(.713+j*1.004)
        b.box('steel',d,x,.498,.245,.993,1.319,steel)
        b.box('steel',d,x,1.038,.243,.122,1.28,0x8f928e)
        b.box('base',d,x,.106,.257,.199,1.333,iron)
        b.box('steel',d+k*.359,x,1.217,.212,.433,.319,steel)
        b.box('base',d+k*.52,x,1.214,.19,.298,.048,iron)
        flushPanel(b,reader,d+k*.52,x,1.214,.164,.253,k*.034)
        b.box('column',d-k*.687,x,.798,.17,.246,.078,iron)
        b.box('light',d-k*.729,x,.797,.08,.073,.014,j?0xf44735:0x5eed85)
        b.pole('steel',d,x,1.568,.036,1.024,steel)
        if(j===last)continue
        const leg=b.coord(d,x+s*.127,.711)
        for(const [t,h] of [[.43,.44],[-.409,.48],[0,1.062]])
          b.rod('steel',leg,b.coord(d+t,x+s*.704,h),.023,0xc7cac5)
        b.pipe('steel',d-.046,d+.048,x+s*.146,.715,.095,0x858681)
        b.rod('steel',b.coord(d,x,2.077),b.coord(d,x+s*.124,2.181),.036,steel)
      }
      const ux=s*(3.439-cut)
      for(let i=-5;i<=5;i++)b.pole('steel',d,ux+.119*i,1.067,.016,2.13,steel)
      for(const u of [2.804,4.107,4.226])b.box('steel',d,s*(u-cut),1.084,.056,2.173,.137,steel)
      for(const h of [.117,.98,2.068])b.box('steel',d,ux,h,1.294,.089,.097,steel)
      b.box('base',d-k*.078,ux,1.193,.973,.268,.051,iron)
      flushPanel(b,emergency,d,ux,1.191,.941,.248,-k*.112)
      b.box('column',d-k*.083,ux,.966,1.094,.077,.082,red)
    }
  })
}

export function turn(b:Batch,title:string,k:number){
  return plate(b,'broadway-96-turn-'+title+k,1056,214,(p,w,h)=>{
    p.fillStyle='#101114';p.fillRect(0,0,w,h)
    p.fillStyle='#fff';p.fillRect(0,21,w,3)
    label(p,title,k>0?28:178,121,85,830)
    p.save();p.translate(k>0?952:87,121);p.scale(k,1)
    p.beginPath()
    for(const [x,y] of [[-62,-12],[15,-12],[-12,-40],[5,-58],[62,0],[5,58],[-12,40],[15,12],[-62,12]])
      p.lineTo(x,y)
    p.fill();p.restore()
  })
}
