// Smith–9 Sts. The Gowanus Canal, the Ninth Street lift bridge and the
// upper steel railroad truss share an axis at this end of the station.
import {ninthStreet} from './outdoor-ninth.ts'
import {citySpans} from '../nyc-land.ts'
import type {BayContext} from './nyc-bay.ts'
import {type Batch,HALF,tint} from './geometry.ts'
import {center,directions,girder,across,spans} from './outdoor-members.ts'
import {lattice} from './nyc-bridge-steel.ts'
import {plate} from './union-signs.ts'

const steel=0x6a8973,edge=0x415e54,cream=0xc4c0af,deckColor=0x657576

export function smithTablet(b:Batch){
  return plate(b,'outdoor-smith-tablet',496,262,(p,w,h)=>{
    p.fillStyle='#224335';p.fillRect(0,0,w,h)
    p.strokeStyle='#e8e5ce';p.lineWidth=5;p.strokeRect(9,9,w-18,h-18)
    p.strokeStyle='#668678';p.lineWidth=3;p.strokeRect(16,16,w-32,h-32)
    p.fillStyle='#ede9d2';p.textAlign='center';p.font='bold 116px Georgia,serif'
    p.fillText('SMITH',w/2,116,w-53)
    p.font='bold 122px Georgia,serif';p.fillText('9',92,231,81)
    p.font='bold 67px Georgia,serif';p.fillText('TH',183,193,109)
    p.font='bold 123px Georgia,serif';p.fillText('ST.',339,231,197)
  })
}

function canalTruss(ctx:BayContext,d:number,reach:number){
  const {b,plan:{left:l,right:r,rails}}=ctx
  const a=d-reach,z=d+reach,pitch=2*reach/8,roof=8.073,portal=5.448
  const acrossBay=[l-.409,...rails.slice(1).map((m,i)=>(m+rails[i])/2).reverse(),r+.409]
  for(const [j,x] of acrossBay.entries()){
    const outer=j===0||j===acrossBay.length-1
    const low=outer?.36:.273
    const h=outer?roof:roof-.223
    const width=outer?.541:.388
    girder(b,a+pitch-.27,z-pitch+.27,x,h,.437,.442,steel)
    girder(b,a,z,x,-.238,width,.873,edge)
    if(!outer)b.sweep('cement',a,z,[[x-.282,-.186],[x-.282,.432],[x+.282,.432],
      [x+.282,-.186]],0xa09886,1.72)
    for(let i=0;i<=8;i++){
      const p=a+i*pitch
      const y=i%2===0?low:h
      if(i>0&&i<8){
        b.box('column',p,x,center(low,h),.272,h-low,.269,steel)
        b.box('column',p,x,center(low,h),.089,h-low,.361,edge)
      }
      b.box('column',p,x,y,width+.042,1.009,1.023,steel)
      for(const k of directions){
        const side=x+k*(width/2+.046)
        for(let n=-2;n<=2;n++)for(const y0 of [y-.39,y+.395])
          b.box('paint',p+.196*n,side,y0,.034,.048,.053,0x928c72)
      }
      if(i===8)break
      const q=p+pitch,t=i%2===0?h:low
      b.rod('column',b.coord(p,x,y),b.coord(q,x,t),.169,steel,.274)
      for(const s of directions){
        const u=x+s*.132
        b.rod('column',b.coord(p,u,y),b.coord(q,u,t),.197,s===1?edge:steel,.073)
      }
      if(j>0&&i>0&&i<7){
        const next=acrossBay[j-1]
        b.rod('column',b.coord(p,x,roof-.173),b.coord(q,next,roof-.166),.112,steel,.146)
        b.rod('column',b.coord(p,next,roof-.173),b.coord(q,x,roof-.166),.102,steel,.136)
      }
    }
    if(outer)continue
    // Sag between the galvanized conduit hangers over the inner rail curb.
    for(let i=0;i<8;i++){
      const u=a+i*pitch
      for(const h of [2.306,2.415,2.509]){
        const v=b.coord(u,x,h),m=b.coord(u+pitch/2,x,h-.251)
        b.rod('rubber',v,m,.032,0x343937)
        b.rod('rubber',m,b.coord(u+pitch,x,h),.032,0x343937)
      }
      b.box('steel',u,x,2.34,.322,.428,.095,0x848270)
    }
  }
  for(let i=1;i<8;i++){
    const p=a+i*pitch
    across(b,p,l-.513,r+.513,roof,.443,.321,steel)
    across(b,p,l-.481,r+.481,portal,.291,.279,steel)
    for(let j=0;j<10;j++){
      const u=l+(r-l)*j/10,v=l+(r-l)*(j+1)/10
      const low=j%2===0?portal:roof,high=j%2===0?roof:portal
      b.rod('column',b.coord(p,u,low),b.coord(p,v,high),.072,edge,.135)
      b.box('column',p,u,low,.457,.415,.308,steel)
      if(i===1||i===7)for(const k of directions)for(const s of directions)
        b.box('paint',p+k*.169,u+s*.121,low,.039,.047,.037,0xa69273)
    }
  }
}

// The X-braced trestle bents leave both the road and the waterway clear.
function trestle(ctx:BayContext,d:number,ground:number,crossing:boolean,entry=false){
  const {b,plan:{left:l,right:r}}=ctx
  const low=ground+.63,high=-1.227,w=crossing?5.438:4.114
  const u=(d-ctx.deck.d)*ctx.north
  const legs=entry?[l-.561,r+.561]:[l+1.437,r-1.437]
  if(entry){
    // Splay the tower line at the curb. Past the crossing the legs
    // straddle the diagonal escalator enclosure and street lobby.
    const outer=ctx.north>0?1:0
    legs[outer]=center(l,r)+ctx.north*(u<110?16.36:u>123?17.65:13.36)
    if(u>149)legs[1-outer]=center(l,r)-ctx.north*15.147
  }
  const tone=crossing?0x728488:0x6f7270
  const bay=lattice(b)
  for(const x of legs){
    for(const k of directions){
      const u=d+k*w/2
      b.box('column',u,x,center(low,high),.562,high-low,.581,tone)
      b.box('cement',u,x,ground+.624,1.807,1.269,1.83,0x877e6e)
      b.box('column',u,x,high-.473,.933,1.156,1.033,tone)
      b.box('steel',u,x,low+.591,.891,.201,.826,edge)
    }
    for(let j=0;j<4;j++){
      const a=low+(high-low)*j/4,z=low+(high-low)*(j+1)/4
      b.box('column',d,x,z,.368,.393,w+.671,tone)
      b.box('column',d,x,z-.208,.541,.064,w+.673,deckColor)
      for(const k of directions)b.rod(bay,b.coord(d+k*w/2,x,a),b.coord(d-k*w/2,x,z),.246,0x9ea5a5,.438)
    }
  }
  for(const k of directions){
    const u=d+k*w/2
    spans(u-.33,u+.33,legs[0]-.361,legs[1]+.361,ctx.openings,(a,z,left,right)=>{
      if(z-a>.44)across(b,u,left,right,high-.513,.619,.937,tone)
    })
    if(crossing)continue
    across(b,u,legs[0],legs[1],high-6.712,.454,.508,tone)
    for(const x of legs){
      const m=center(l,r)
      b.rod('column',b.coord(u,x,high-.39),b.coord(u,m,high-6.732),.192,tone,.351)
      b.rod('column',b.coord(u,x,high-6.73),b.coord(u,m,high-.393),.219,tone,.239)
    }
  }
}

export function smithStructure(ctx:BayContext,ground:number){
  const {b,deck,north,plan}=ctx
  const span=citySpans(b.course).find(p=>p.kind==='gowanus')
  const d=span?center(span.shore,span.farShore):deck.d+north*69.22
  const reach=22.86
  canalTruss(ctx,d,reach)
  ninthStreet(ctx,ground)
  for(const k of directions)trestle(ctx,d+k*reach,ground,true,k===north)
  for(const u of [114.34,137.8,162.38])trestle(ctx,deck.d+north*u,ground,true,true)
  for(let s=20.84;s> -103;s-=20.08)trestle(ctx,deck.d+north*s,ground,false)
  const a=Math.min(d+north*reach,deck.d-north*97),z=Math.max(d+north*reach,deck.d-north*97)
  for(const s of directions){
    const x=s>0?plan.right:plan.left
    girder(b,a,z,x+s*.167,-.778,.466,.942,0x83908c)
    for(let u=a+.77;u<z;u+=2.54){
      const y=-1.441
      b.box('column',u,x+s*.446,y,.07,.68,.063,edge)
      b.rod('column',b.coord(u,x,y+.6),b.coord(u,x+s*.456,y-.337),.046,deckColor,.092)
    }
    b.sweep('column',a,z,[[x+s*.44,-1.818],[x+s*.44,-1.761],[x+s*.476,-1.761],
      [x+s*.476,-1.818]],deckColor)
  }
}

export function smithExterior(ctx:BayContext,a:number,z:number,x:number,s:number){
  const {b,f}=ctx
  const outside=x-s*.109
  const top=f+2.903,v=f+1.667
  const n=Math.max(1,Math.round((z-a)/4.572)),pitch=(z-a)/n
  b.sweep('cement',a,z,[[outside,-.477],[outside,f+.798],[x,f+.798]],0xc9c4b0,2.38)
  for(let i=0;i<n;i++){
    const d=a+(i+.5)*pitch
    b.box('cement',d-pitch*.43,outside,center(-.146,top),.262,top+.146,.213,tint(cream,1.071))
    b.box('cement',d,outside,top,.234,.359,pitch+.022,cream)
    b.box('cement',d,outside,v-.716,.221,.178,pitch+.015,cream)
    if(i%5===1&&pitch>1.558){
      b.box('cement',d,x+s*.029,v, .14,.933,1.688,0x969a88)
      b.face(smithTablet(b),d,x+s*.121,v,1.274,.682,s*HALF)
    }
  }
}
