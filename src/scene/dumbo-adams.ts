import {type Batch,HALF,PI} from './geometry.ts'
import {type Layout,type Room} from './hub-plan.ts'
import {box,run,side,strip} from './hub-room.ts'
import {fareControl} from './fare-control.ts'
import {label,plate} from './union-signs.ts'
import {porcelain} from './bmt-ceramic.ts'
import {ceramic} from './irt-surfaces.ts'

export function assistance(b:Batch,d:number,x:number,s:number){
  const key=plate(b,'dumbo-intercom',152,202,(p,w,h)=>{
    p.fillStyle='#989689';p.fillRect(0,0,w,h)
    for(const [i,text] of ['Customer','assistance','intercom','↓'].entries())
      label(p,text,w/2,22+i*24,21,w-13,'#252423','center')
    for(let j=0;j<7;j++)for(let n=0;n<7;n++)if(Math.hypot(j-3,n-3)<3.381){
      p.fillStyle='#383434';p.fillRect(56+6*j,121+6*n,3,3)
    }
    label(p,'Push for help',w/2,h-18,16,w-14,'#252423','center')
  })
  b.face(key,d,x-.201*s,1.626,.287,.382,-s*HALF)
  b.box('column',d,x-s*.211,1.378,.038,.082,.12,0x282622)
  b.box('steel',d,x-s*.23,1.378,.016,.05,.051,0xababa6)
}

// Ghost lettering from the original IND entrances, separate from the
// modern overhead exit boards and from the glazed violet tablets.
export function paintedName(b:Batch,text:string,s:number){
  return plate(b,'dumbo-lettering-'+text,768,110,(p,w,h)=>{
    p.fillStyle='#e1dccd';p.fillRect(0,0,w,h)
    label(p,text,w/2-s*36,h/2,64,w-107,'#534e49','center')
    label(p,s<0?'←':'→',s>0?w-45:45,h/2,67,72,'#57534e','center')
    p.fillStyle='#fcf9e875'
    for(let i=0;i<337;i++)p.fillRect(i*193%w,(i*103)%h,7,5)
    p.fillStyle='#655e553d'
    for(let i=0;i<7;i++)p.fillRect(i*110,0,2,h)
  })
}

export function bankLining(b:Batch,a:number,z:number,rise:number,span:number,west:boolean,paint:number){
  const incline=z-a,inset=3*incline/(Math.ceil(rise/.196)+6)
  const grade=(d:number)=>rise*Math.max(0,Math.min(1,(d-a-inset)/(incline-2*inset)))
  const crown=(d:number)=>Math.max(2.911,grade(d)+2.878)
  const tile=porcelain(b),repeat=Math.SQRT2*1.8288
  for(const k of [-1,1]){
    const x=k*(span-.137)
    // The east stair has diagonal ceramic courses. Keep joints in the
    // vertical plane, including the level returns beside the combs.
    b.ribbon(tile,0xf9f5e8,88,(t,j)=>{
      const d=a+t*incline,h=j?crown(d):grade(d)-.309
      const uv=west||k>0?[h/1.8288,d/1.8288]:[(d+h)/repeat,(d-h)/repeat]
      return [b.coord(d,x,h),uv[0],uv[1],j?1.167:.753]
    })
    const split=[a,a+inset,z-inset,z]
    for(let i=0;i<3;i++){
      const u=split[i],v=split[i+1]
      for(let p=0;p<7;p++){
        const x=k*(span-.232-p*.097),y=.284+Math.sin(.93*p)*.054
        b.rod('column',b.coord(u,x,crown(u)-y),b.coord(v,x,crown(v)-y),.039,
          p===2&&k<0?0x773431:0xaca696)
      }
    }
  }
  for(const x of west?[-.244,1.991]:[-.727]){
    for(let d=a+.61;d<z-.08;d+=1.981){
      const h=grade(d),height=crown(d)-h
      b.box('column',d,x,h+height/2,.116,height,.128,paint)
      for(const k of [-1,1])b.box('column',d+k*.066,x,h+height/2,.149,height,.026,paint)
    }
  }
}

// The east fare line looks into a subway under Adams Street. The
// underpass and the stair at its far end are beyond the paid boundary.
export function underpass(state:Layout,b:Batch,cap:Room,roof:number,target:string){
  const {axis,a,z}=cap
  const cross={...axis,s:axis.c,c:-axis.s,x:-axis.d,d:axis.x}
  run(state,b,cross,()=>{
    fareControl({...state.main.ctx[0],b,f:0,y:roof},{a:-4.481,z:4.481,x:-z,s:1,
      upper:true,openRear:true,street:target,lanes:3,highExit:false})
  })
  state.blocks.push(box(axis,z+.87,z+1.86,-4.481,4.481))
  const rear=z+6.12,q=box(axis,rear,rear+54,-1.918,1.918)
  side(state,b,box(axis,z,rear,-4.481,4.481),2,roof,[[q.l,q.r]],0)
  for(const k of [-1,1,2])side(state,b,q,k,roof,[],0)
  run(state,b,axis,()=>{
    b.face(paintedName(b,'RED CROSS BUILDING',1),rear-.027,-3.17,2.126,1.52,.22,0)
    b.sweep(ceramic(b,'paver'),rear,q.z,[[q.l,0],[q.r,0]],0x999387,2.4384)
    b.sweep('cement',rear,q.z,[[q.l,roof],[q.r,roof]],0x8b847b)
    strip(b,rear,q.z,0,roof-.139)
    for(let d=rear+.18;d<q.z;d+=2.134)b.box('cement',d,0,roof-.067,q.r-q.l,.158,.168,0xb9ae98)
    for(let i=0;i<12;i++){
      const d=q.z-3.342+i*.284,h=(i+1)*.165
      b.box('base',d,0,h-.084,3.74,.171,.288,0x8e8984)
      if(i===0||i===11)b.box('paint',d-.112,0,h+.004,3.74,.009,.058,0xe6b333)
    }
    const mark=plate(b,'dumbo-booth',540,180,(p,w,h)=>{
      p.fillStyle='#181a1c';p.fillRect(0,0,w,h)
      for(const [i,text] of ['24 hr booth','at other end','of mezzanine'].entries())
        label(p,text,14,31+i*53,53,w-142,'#f4f3ee','left')
      label(p,'↷',w-76,h*.5,132,108,'#f4f3ee','center')
    })
    b.face(mark,a+.023,-3.978,2.074,1.596,.532,PI)
  })
}
