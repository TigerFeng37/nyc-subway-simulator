// Under the outbound tracks the blue textured panes and solid painted
// panels form a light well. The western end retains old exposed girders.
import {MeshStandardMaterial} from 'three'
import {canvasMap} from './materials.ts'
import type {BayContext} from './nyc-bay.ts'
import {HALF,type Batch} from './geometry.ts'
import {across,bay,center,directions,girder,knee,spans} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {plazaGround,plazaLayout,upperRise} from './outdoor-plaza-access.ts'

const olive=0x5d695f,black=0x2b3634,cream=0xc5bca8,aluminum=0xc3c5bf

// The lower station has rebated steel panels below grey-green six-light
// sash. Keep the glass translucent so daylight varies with the sky.
function sash(b:Batch){
  const key='outdoor-plaza-window'
  b.ownSign(key)
  if(!b.kit.has(key)){
    const map=b.kit.keep(canvasMap(256,448,(p,w,h)=>{
      p.fillStyle='#829b9e9c';p.fillRect(0,0,w,h)
      for(let j=0;j<3;j++)for(let i=0;i<2;i++){
        const x=i*w/2,y=j*h/3
        p.fillStyle=(j+i)%2?'#a8bbc32e':'#344d5927';p.fillRect(x,y,w/2,h/3)
        p.strokeStyle='#313936';p.lineWidth=6.7;p.strokeRect(x,y,w/2,h/3)
        p.strokeStyle='#94958a';p.lineWidth=1.9;p.strokeRect(x+4,y+4,w/2-8,h/3-8)
      }
      p.strokeStyle='#50564e';p.lineWidth=25;p.strokeRect(0,0,w,h)
    }))
    b.kit.set(key,new MeshStandardMaterial({map,roughness:.28,metalness:.19,
      transparent:true,depthWrite:false,emissiveMap:map,emissive:0x333632}))
  }
  return key
}

export function plazaWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,north}=ctx
  const bottom=-.24,top=upperRise-.931
  const glass=sash(b)
  // Set the west-end opening back from the abandoned track support.
  const opening=s===north?19.872:6.01
  const lo=north>0?a+opening:a,hi=north>0?z:z-opening
  const sill=2.083,head=3.956
  b.sweep('paint',a,z,[[x,bottom,.537],[x,1.093,.77],[x,sill,.932]],olive)
  b.sweep('paint',lo,hi,[[x,head],[x,top]],0x4d5952)
  for(const y of [1.264,sill,head,top])girder(b,lo,hi,x,y,.182,.106,olive)
  const count=Math.round((hi-lo)/(bay/4)),step=(hi-lo)/count
  for(let j=0;j<count;j++){
    const d=lo+step*(j+.5),v=x+s*.043
    const pane=s===north&&j%23===7
    // Every other weather bay exposes solid closure plates at the crest.
    b.box('column',d-step/2,x,center(1.321,head),.135,head-1.321,.101,olive)
    b.box('paint',d,v,1.675,.091,.574,step-.189,0x71766b)
    b.box('paint',d,v+s*.041,1.675,.056,.466,step-.313,0x525e57)
    if(pane)b.box('paint',d,v,center(sill,head),.157,head-sill,step-.056,cream)
    else{
      b.face(glass,d,v,center(sill,head),step-.041,head-sill,s*HALF)
      b.box('paint',d,x-s*.051,center(sill,head),.046,head-sill,.047,black)
    }
    if(j%23===1){
      b.box('paint',d,v+s*.072,1.688,.129,.551,.673,0x2b6451)
      b.box('steel',d,v+s*.139,1.803,.043,.139,.198,0x506356)
    }
  }
  for(let d=a+.132;d<z;d+=bay){
    b.box('column',d,x,center(bottom,top),.276,top-bottom,.256,olive)
    for(const h of [bottom+.292,1.399,top-.344])b.box('column',d,x,h,.417,.244,.398,olive)
    knee(b,d,x,x+s*1.005,top,.693,olive,true)
    for(let j=0;j<3;j++)b.box('steel',d+.139,x+s*.127,top-.338-j*.087,.038,.033,.029,aluminum)
  }
  if(s===north){
    // The former BMT structure continues west beside the present station.
    const rail=x-s*4.819
    const l=north>0?a:z-23.071,r=north>0?a+23.071:z
    for(const k of directions)girder(b,l,r,rail+k*.916,upperRise-.47,.336,.982,olive)
    for(let d=l+.754;d<r;d+=3.048)across(b,d,Math.min(x,rail-s*1.434),Math.max(x,rail-s*1.434),
      upperRise-1.136,.344,.543,olive)
  }
}

// Newer floor construction sits directly above the continuous light line.
export function plazaLower(ctx:BayContext){
  const {b,deck,y,openings,plan:{a,z,left:l,right:r}}=ctx
  const holes=openings.filter(o=>o.opening!=='down').map(o=>o.opening==='both'?o:
    o.ascent===1?{...o,z:o.z+.147}:{...o,a:o.a-.147})
  spans(a,z,l,r,holes,(a,z,l,r)=>{
    b.sweep(exteriorSkin(b,'board'),a,z,[[l,y+.089],[r,y+.089]],0xb3ac93,3.694)
  })
  const {mid}=plazaLayout(ctx)
  for(const s of directions){
    const edge=(s>0?deck.left:deck.right)+s*.504
    const u=edge+s*.693
    girder(b,a,z,u,y-.139,.253,.415,black)
    b.sweep('steel',a,z,[[edge-.161,y-.081],[edge-.161,y-.301],[edge+.161,y-.301],
      [edge+.161,y-.081]],0x525249)
    for(let d=a+.08;d<z-.271;d+=3.048){
      const length=Math.min(3.017,z-d)
      b.box('lamp',d+length/2,edge,y-.313,.159,.046,length,0xfff5df)
      b.face('reflection',d+length/2,edge,y-.35,.849,length,0,0xffffff,-HALF)
    }
    for(let i=0;i<4;i++){
      const v=u+s*(.197+i*.068)
      spans(a,z,v-.061,v+.061,holes,(a,z,l,r)=>{
        if(r-l>.099)b.sweep('rubber',a,z,[[v-.021,y-.101],[v,y-.131],[v+.021,y-.101]],0x363b36)
      })
    }
    for(const h of [y+.414,y-.074])girder(b,a,z,s>0?l+.157:r-.157,h,.391,.463,olive)
  }
  // A suspended trunk flanked by smaller control boxes. Stop short of
  // each well so the upper stair receives light from both canopies.
  spans(a,z,mid-.165,mid+.165,holes,(a,z,l,r)=>{
    if(r-l<.285)return
    b.sweep('paint',a,z,[[mid-.131,y-.137],[mid-.131,y-.249],
      [mid+.131,y-.249],[mid+.131,y-.137]],0x9a9788)
    b.pipe('steel',a,z,mid-.297,y-.042,.041,aluminum)
    for(let d=a+.618;d<z-.259;d+=2.286){
      b.box('steel',d,mid,y-.073,.038,.323,.046,black)
      b.box('paint',d,mid,y-.266,.331,.039,.051,aluminum)
      b.box('paint',d+.209,mid+.216,y-.193,.136,.129,.281,cream)
    }
  })
  for(let d=a+.136;d<z;d+=bay){
    spans(d-.144,d+.144,l,r,holes,(a,z,l,r)=>{
      if(z-a<.172)return
      across(b,d,l,r,y-.088,.214,.337,olive)
      if(r>mid-1&&l<mid+1)
        for(let x=l+.293;x<r-.294;x+=.469)b.box('steel',d+.058,x,y-.132,.052,.054,.078,0x8c897b)
    })
  }
}

// The hall hangs under the lower island. In that stretch the knee braces
// have to remain outside the pedestrian clearway and both bridge mouths.
export function plazaBents(ctx:BayContext){
  const {b,deck,plan:{rails,a,z,left:l,right:r},openings}=ctx
  if(deck.level===0)return
  const {at,mid}=plazaLayout(ctx)
  const ground=plazaGround,ink=0x40514b
  for(const rail of rails)for(const s of directions)
    girder(b,a,z,rail+s*.823,-.745,.359,.711,ink)
  for(const x of [l+.178,r-.178])girder(b,a,z,x,-.656,.407,.934,ink)
  for(const u of [-86.583,-72.867,-59.151,-45.435,-31.719,-18.003,-3.849,9.867,23.583,37.299,
    51.015,65.934,77.698,89.344]){
    const d=at(u)
    const hall=u>=-4&&u<=66.2
    const y=hall?-.847:-1.338
    spans(d-.303,d+.303,l,r,openings.filter(q=>q.opening!=='up'),(a,z,l,r)=>{
      if(z-a>.136)across(b,d,l,r,y,.489,hall?.321:.649,ink)
    })
    for(const s of directions){
      const x=mid+s*5.602
      b.box('cement',d,x,ground+.176,1.185,.367,1.19,0x988e77)
      b.box('column',d,x,center(y,ground),.193,y-ground,.499,ink)
      for(const k of directions)b.box('column',d+k*.224,x,center(y,ground),.494,y-ground,.077,ink)
      for(const h of [ground+.427,ground+.661,y-.371])
        b.box('column',d,x,h,.662,.231,.697,olive)
      knee(b,d,x,x+s*1.715,y-.216,1.22,ink)
      if(!hall)knee(b,d,x,x-s*1.929,y-.203,1.221,ink)
    }
  }
}
