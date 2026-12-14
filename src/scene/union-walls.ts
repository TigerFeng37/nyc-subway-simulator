import type {UnionId} from '../union.ts'
import {type Batch,HALF,tint} from './geometry.ts'
import {porcelain} from './bmt-ceramic.ts'
import {unionCeramics} from './union-bmt-ceramic.ts'
import {lexingtonWall} from './union-gallery-walls.ts'
import type {signs} from './signs.ts'

type Labels=ReturnType<typeof signs>
const panel=1.524,tile=.1524,dark=0x343430

// One wall post every five feet. The lower portion at the L was boxed
// into a light pilaster. The top of the iron and the diagonal brace are
// still visible above the green return. Broadway exposes the steel below.
function pilaster(b:Batch,d:number,x:number,s:number,f:number,y:number,under:number,l:boolean){
  const edge=x+s*.067,stone=l?0xdfdbca:0x454742
  const exposed=l?under-.163:f+.156
  if(l){
    const h=exposed-f-.155
    b.box('base',d,x+s*.043,f+.155+h/2,.086,h,.149,stone)
    b.box('base',d,x+s*.089,exposed-.033,.015,.066,.15,0xdad2bc)
  }
  const mid=(exposed+y)/2,depth=y-exposed
  b.box('column',d,edge,mid,.135,depth,.041,dark)
  b.box('column',d,x+s*.13,mid,.029,depth,.146,l?dark:stone)
  b.box('column',d,x+s*.144,under+.072,.043,.218,.144,dark)
  b.rod('column',b.coord(d,x+s*.134,under+.116),b.coord(d,x+s*.882,y-.163),.052,dark,.095)
  b.rod('column',b.coord(d,x+s*.142,under+.16),b.coord(d,x+s*.92,y-.162),.015,0x22231f,.141)
  b.box('column',d,x+s*.565,y-.121,1.116,.216,.067,dark)
  b.box('column',d,x+s*.581,y-.233,1.129,.058,.163,dark)
  b.box('steel',d,x+s*.217,y-.49,.04,.41,.06,0x403f3e)
  for(const k of [-1,1])b.box('paint',d+k*.034,x+s*.176,under+.04,.022,.031,.031,0x565146)
}

export function unionWall(b:Batch,id:UnionId,a:number,z:number,x:number,s:number,f:number,y:number,
                          _labels:Labels,uptown:boolean){
  if(id==='635')return lexingtonWall(b,a,z,x,s,f,y,uptown)
  const {badge,band}=unionCeramics(b,id)
  const l=id==='L03',green=l?0x798871:0x747b62
  const start=f+tile,under=f+15*tile,height=l?.451:.348,top=under+height
  const center=(a+z)*.5
  const surface=porcelain(b)
  const light=(d:number)=>.82+.36*Math.cos((d-center)*Math.PI/4.572)**2
  const ledge=x+s*.16
  b.sweep('cement',a,z,[[ledge,-.4,.18],[ledge,f-.17,.54],[x,f+.154]],0x726e62,1.8,1)
  b.sweep(surface,a,z,[[x,start,.63],[x,f+.54,.93],[x,f+1.64,1.24],[x,under,.85],[x,top,.7]],
    0xf9f5ed,tile*12,.88,undefined,light)
  b.sweep('cement',a,z,[[x,top,.51],[x,y,.56]],0x887f6e,2.2,1.04)
  for(const h of [.29,.41,.56,.74]){
    const u=ledge+s*.015
    b.sweep('rubber',a,z,[[u,h-.046],[u+s*.051,h-.036],[u+s*.051,h+.034],[u,h+.046]],0x3b342e)
  }
  for(const h of [y-.325,y-.46,y-.59]){
    const u=x+s*.086
    b.sweep('column',a,z,[[u,h-.051],[u+s*.065,h-.046],[u+s*.065,h+.045],[u,h+.051]],dark,1,1.2)
  }
  const edge=x+s*.015
  for(const level of [under-.073,top]){
    b.sweep(surface,a,z,[[edge,level],[edge,level+.076]],green,tile*12,1.1,undefined,light)
  }
  // Keep the historic artwork at the same geographic bays for both
  // driving directions. Advertising and names belong on the islands here.
  for(let i=Math.floor((a-center)/panel);center+i*panel<z-.001;i++){
    const t=center+i*panel,d=t+panel/2,lo=Math.max(a,t),hi=Math.min(t+panel,z)
    const index=b.course.dir>0?i:-1-i
    const decorated=(index%3+3)%3===1
    const shade=tint(0xffffff,.821+.166*Math.sin(50.146*index))
    if(hi-lo>.101)b.face(band,(lo+hi)/2,x+s*.022,under+height/2,hi-lo+.008,height,s*HALF,shade)
    if(t>=a+.02&&t<z-.05){
      pilaster(b,t,x,s,f,y,under,l)
      for(const k of [-1,1]){
        const e=t+k*.114
        b.sweep(surface,e-.039,e+.039,[[edge,start],[edge,under-.056]],green,tile*12)
      }
    }
    if(hi-lo<panel-.01)continue
    if(decorated){
      if(l)b.face(badge,d,x+s*.042,under+.226,.316,.442,s*HALF,shade)
      else{
        const y0=under-.009
        // The restored edging steps down around the road-junction plaque.
        b.box('base',d,x+s*.034,y0,.048,.476,.607,green)
        b.box('base',d,x+s*.061,y0+.061,.026,.423,.468,0xb3a679)
        b.face(badge,d,x+s*.084,y0+.066,.434,.446,s*HALF,shade)
      }
    }
    if(index%3===0)b.box('steel',t,ledge+s*.067,.525,.071,.593,.038,0x696158)
  }
}
