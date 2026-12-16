// One shaft on each side, each built on a single vertical axis. At the
// bottom the entrance is set back from the tile. At the top it sits
// between the rails. The recess, cutouts and car all use the same door.
import type {Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {type Layout,type Line,local,mapped,position} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {installLift} from './hub-lift.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {accessibility,bullets,label,red} from './nyc-sign-graphics.ts'
import {plate} from './union-signs.ts'
import {mottField} from './hostos-finish.ts'
import {type Shaft,axisFor,ceiling,corner,depth,east,shafts,transfer,upper,width} from './hostos-plan.ts'

const steel=0xb8bcb9,black=0x181b1f,rim=0x879193
const half=width/2,door=1.202

export function elevatorCut(ctx:BayContext,line:Line){
  const q=shafts.find(s=>s.up===ctx.deck.uptown)!
  const axis=axisFor(q),footprint=box(axis,0,depth,-half,half)
  const cut=mapped(axis,footprint,line.axis)
  if(ctx.id==='222'){
    ctx.fare(q.u-east,corner,width,q.code,true)
    // Leave the station roof in place to the edge of the pocket.
    ctx.openings.push({...cut,opening:'up',entry:false})
    return
  }
  const o={...cut,opening:'down' as const,ascent:ctx.north,entry:false}
  ctx.openings.push(o)
  line.flights.push({ctx,o,from:upper,to:transfer,lift:q.code})
}

function legend(b:Batch,q:Shaft,level:number){
  return plate(b,'hostos-'+q.code+'-'+level,890,166,(p,w,h)=>{
    p.fillStyle='#11151b';p.fillRect(0,0,w,h)
    const exit=level!==1
    if(exit){
      p.fillStyle=red;p.fillRect(0,0,191,h)
      label(p,'Exit',8,78,100,176)
    }
    const x=exit?309:132
    accessibility(p,x-58,75,47)
    if(level===1){
      const name=q.up?'241 Street & Dyre Avenue':'Manhattan & Brooklyn'
      label(p,name,x,45,67,w-x-178)
      bullets(p,'25',w-91,41,34)
      label(p,q.up?'Woodlawn':'Utica Avenue',x,122,65,411)
      bullets(p,'4',x+467,121,34)
    }else if(level===0){
      label(p,'Upper level',x,45,63,w-x-116)
      bullets(p,'4',w-76,43,34)
      const name=q.up?'Manhattan & Brooklyn':'241 St & Dyre Av'
      label(p,name,x,123,60,w-x-182)
      bullets(p,'25',w-99,119,34)
    }else if(q.up){
      bullets(p,'25',x+85,43,37)
      label(p,'& Utica Av',x,121,71,351)
      bullets(p,'4',x+412,119,38)
    }else{
      label(p,'Woodlawn',x,31,55,221)
      bullets(p,'4',x+253,31,26)
      label(p,'241 St',x,82,51,136)
      bullets(p,'2',x+167,82,25)
      label(p,'& Dyre Av',x+205,82,51,209)
      bullets(p,'5',x+463,82,25)
      label(p,'Manhattan & Brooklyn',x,134,51,w-x-137)
      bullets(p,'25',w-76,134,25)
    }
  })
}

function jambs(b:Batch,q:Shaft,level:number,f:number,y:number){
  const reversed=level===2&&q.through
  const k=reversed?-1:1,d=reversed?depth:0,back=reversed?0:depth
  const amt=y-f
  b.box(level===2?'glass':'steel',back-k*.012,0,f+amt/2,width-.133,amt,.023,level===2?0x85969a:rim)
  b.box('steel',d+.052*k,0,f+2.533,width-.114,.689,.108,steel)
  if(amt>2.9)b.box('glass',d+k*.027,0,f+(amt+2.855)/2,width-.13,amt-2.855,.028,0x75939c)
  for(const s of [-1,1]){
    const mid=s*(door+width)/4,span=(width-door)/2
    b.box('glass',d+k*.088,mid,f+1.198,span-.053,2.014,.032,0x769496)
    b.box('steel',d+k*.082,mid,f+.099,span,.198,.158,steel)
    b.box('steel',d+k*.093,s*(door/2+.071),f+1.116,.085,2.218,.179,steel)
    for(const h of [.24,.316,2.021,2.097]){
      b.rod('chrome',b.coord(d,s*(half-.198),f+h),b.coord(d+k*.118,s*(half-.198),f+h),.024,steel)
    }
    // Riveted posts are tied to the glazed sides of both upper housings.
    // At EL102 one of them also carries a red standpipe.
    if(level===2){
      const x=s*(half+.123)
      const post=q.up?depth-.657:.063
      b.box('column',post,x,f+amt/2,.063,amt,.304,0x224677)
      for(const dz of [-.136,.136]){
        b.box('column',post+dz,x,f+amt/2,.263,amt,.044,0x234d7c)
        for(let i=0;i<10;i++)b.rivet(post+dz-k*.021,x-.071,f+.298+.317*i,0x42618a,0,.015,.014)
      }
      if(!q.up&&s===-1){
        const side=x-.144
        b.pole('paint',.268,side,f+1.631,.069,3.262,0xb53227)
        b.pipe('paint',-.131,.348,side,f+3.262,.083,0xaf3028)
        for(const h of [.302,1.01,1.935,2.953])b.pole('column',.268,side,f+h,.082,.061,0x89342e)
      }else if(!q.up){
        b.pole('steel',-.143,x,f+amt/2,.016,amt,steel)
        for(const h of [.53,1.749,2.893]){
          b.box('steel',-.157,x,f+h,.246,.024,.038,steel)
          for(const end of [-1,1])b.box('paint',-.178,x+end*.121,f+h,.024,.041,.027,0xba322b)
        }
      }
    }
  }
  const sign=legend(b,q,level),panel=plate(b,'hostos-id-'+q.code,206,49,(p,w,h)=>{
    p.fillStyle='#11151b';p.fillRect(0,0,w,h)
    label(p,q.code,w/2,h/2,41,w-8,'#fff','center')
  })
  b.box('rubber',d-.031*k,0,f+2.474,2.17,.418,.06,black)
  flushPanel(b,sign,d,0,f+2.474,2.15,.403,-k*.064)
  flushPanel(b,panel,d,0,f+2.224,.223,.053,-k*.012)
  const control=k*(level===2?.876:-.876)
  b.box('steel',d+k*.026,control,f+1.426,.301,1.039,.079,0xa5a6a1)
  b.box('rubber',d-k*.018,control,f+1.778,.151,.136,.015,black)
  b.box('rubber',d-k*.022,control,f+1.066,.145,.269,.033,black)
  for(const sign of [-1,1]){
    const h=f+1.067+.059*sign
    b.rod('chrome',b.coord(d-k*.041,control,h),b.coord(d-k*.064,control,h),.039,0xe8e0ce)
    if(level!==1)b.box('light',d-k*.034,control+.031*sign,f+1.778,.016,.086,.012,
      0xff4234,0,0,(level===0?1:-1)*sign*.771)
  }
  const access=plate(b,'hostos-elevator-info',220,308,(p,w,h)=>{
    p.fillStyle='#15181a';p.fillRect(0,0,w,h)
    accessibility(p,32,43,23)
    label(p,'Elevator',64,43,42,142)
    p.fillStyle='#eff1eb';p.fillRect(8,79,w-16,3)
    for(const [i,copy] of ['Accessible','travel','information','mta.info'].entries())
      label(p,copy,12,114+i*49,29,w-24)
  })
  flushPanel(b,access,d,control,f+1.412,.169,.237,-k*.027)
  b.box('steel',d,0,f+.004,1.236,.009,.222,steel)
  for(const n of [-1,0,1])b.box('rubber',d+.038*n,0,f+.011,1.17,.005,.011,black)
}

export function elevatorBank(state:Layout,b:Batch){
  const lower=state.lines.get('222')!
  for(const q of shafts){
    const axis=axisFor(q),stop=upper+3.61
    const ctx=lower.ctx.find(c=>c.deck.uptown===q.up)!
    const edge=ctx.deck.inward>0?ctx.deck.right:ctx.deck.left
    const rear=local(axis,position(lower.axis,lower.axis.d,edge)).d
    state.rooms.push(box(axis,rear-.92,.023,-half,half))
    run(state,b,axis,()=>{
      // Preserve the platform floor to the joint. Only the recessed
      // part has a new slab, wall returns and lintel.
      b.box('cement',rear/2,0,-.084,width,.169,-rear+.004,0xacaba0)
      b.box('cement',rear/2,0,3.692,width,.177,-rear,0xc1c0b6)
      for(const s of [-1,1]){
        mottField(b,rear,0,s*half,-s,0,3.61)
        const x=s*(half-.058)
        for(const d of [.053,depth/2,depth-.053]){
          b.box('steel',d,x,stop/2,.102,stop,.091,steel)
          b.box('chrome',d,x+s*.049,stop/2,.016,stop,.027,0xb7bcbf)
        }
        b.box('glass',depth/2,x,stop/2,.029,stop,depth-.074,0x8da5a8)
        for(const h of [0,transfer,upper]){
          b.box('steel',depth/2,x,h+.096,.133,.19,depth,rim)
          for(const end of [.257,2.201])for(const d of [.184,depth/2-.074,depth/2+.074,depth-.184]){
            b.rod('chrome',b.coord(d,x+.061,h+end),b.coord(d,x-.061,h+end),.025,steel)
          }
          b.box('steel',depth/2,x,h+2.796,.126,.112,depth,steel)
        }
        for(const [a,z] of [[3.61,transfer],[transfer+ceiling,upper]]){
          b.box('cement',depth/2,x,(a+z)/2,.089,z-a,depth,0x7e7b72)
          const d=s>0?depth:0
          b.box('cement',d,0,(a+z)/2,width,z-a,.104,0x737167)
        }
      }
      for(const h of [0,transfer])b.box('lamp',-.403,0,h+2.733,width-.197,.071,.203,0xf0f6ff)
      jambs(b,q,0,0,3.61)
      jambs(b,q,1,transfer,transfer+ceiling)
      jambs(b,q,2,upper,stop)
    })
    installLift(state,b,{axis,code:q.code,width:width-.275,depth,door,through:q.through,rise:upper,
      intermediate:[{height:transfer}],startLevel:state.main.id==='222'?0:2,
      labels:[q.up?'241 St & Dyre Av 2/5':'Manhattan 2/5','Transfer mezzanine',q.up?'Woodlawn 4':'Manhattan 4']})
  }
}
