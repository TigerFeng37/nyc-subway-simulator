// The Port Authority mezzanine has glazed concession fronts, corridor
// offices and several separate control areas on the paid side. The
// artwork below describes retail types without asserting current tenants.
import {HALF,random,type Batch} from './geometry.ts'
import {porcelain} from './bmt-ceramic.ts'
import {plate,label,crewDoor} from './union-signs.ts'
import {booth} from './atlas-stack-gates.ts'
import {avenue,broadway,upper,type Axis,type Layout,type Stop} from './times-plan.ts'

const dark=0x22292b,metal=0x9ea39e,charcoal=0x333838,bronze=0xb2a683
const red='#a63724',cream='#f5edcf',ink='#152735',yellow='#e4b64b'
type Use='dispatch'|'records'|'refreshments'|'coffee'|'closed'
type Wing=[side:number,start:number,end:number,depth:number,usage:Use]
type Window='records'|'refreshments'|'coffee'

function shopSign(b:Batch,use:Window){
  return plate(b,'times-brand-'+use,1264,146,(p,w,h)=>{
    const [bg,fg,title]=use==='records'?[red,cream,'MUSIC  &  RECORDS']:
      use==='coffee'?['#253a36',cream,'COFFEE BAR']:[ink,yellow,'NEWS   &   SNACKS']
    p.fillStyle=bg;p.fillRect(0,0,w,h)
    p.fillStyle=fg
    const width=use==='coffee'?708:940
    label(p,title,w/2,h*.52,93,width,fg,'center')
    for(const s of [-1,1]){
      const x=w/2+s*(width/2+60)
      for(const v of [0,1,2])p.fillRect(x,50+v*19,s*((w-width)/2-92),9)
    }
  })
}

// Window reflections, shelf labels, spines and stacks of goods are on
// separate real recesses behind the front metal mullions and spill light.
function stock(b:Batch,use:Window){
  return plate(b,'times-counter-'+use,1200,480,(p,w,h)=>{
    const rng=random(1642+use.length),lp=use==='records',coffee=use==='coffee'
    p.fillStyle=coffee?'#483b33':'#272c2d';p.fillRect(0,0,w,h)
    const swatches=['#e5a948','#86393f','#356448','#6e838a','#237295','#283545','#efefd6','#b13d23']
    const select=()=>swatches[Math.floor(rng()*swatches.length)]
    const rows=lp?4:coffee?3:5,ht=h/rows
    for(let i=0;i<rows;i++){
      const y=Math.floor(i*ht),a=ht-19
      for(let x=2;x<w-17;){
        const size=lp?a:coffee?61:Math.round(22+44*rng())
        const l=a*(lp?1:coffee?.74:.58+.42*rng())
        const bg=coffee?i>0?'#c38b58':'#f1dfb5':select()
        p.fillStyle=bg;p.fillRect(x,y+ht-14-l,size-4,l)
        if(lp){
          p.fillStyle=select();p.fillRect(x+5,y+12,a-14,a-20)
          p.beginPath();p.arc(x+a/2,y+ht/2,a*(.18+.22*rng()),0,Math.PI*2)
          p.fillStyle=select();p.fill()
          p.fillStyle=cream
          for(let k=0;k<3;k++)p.fillRect(x+12,y+16+k*6,a*(.36+.27*rng()),3)
        }else if(coffee){
          p.fillStyle=ink;p.fillRect(x+4,y+ht-24-l,size-12,11)
          p.fillStyle=red;p.fillRect(x+9,y+ht*.5,size-23,29)
          p.fillStyle=cream;p.fillRect(x+16,y+ht*.54,size-35,8)
        }else{
          const start=y+ht-l
          p.fillStyle=select();p.fillRect(x+5,start,size-12,l*.537)
          p.fillStyle=cream;p.fillRect(x+7,start+5,size-15,6)
          p.fillStyle='#11131161';p.fillRect(x+size-11,start-13,7,l)
          p.fillStyle=cream;p.fillRect(x+5,start+l*.46,size-18,3)
        }
        x+=size+1
      }
      const g=p.createLinearGradient(0,y,0,y+ht)
      g.addColorStop(0,'#130f0fe6');g.addColorStop(.45,'#34212717');g.addColorStop(1,'#13182770')
      p.fillStyle=g;p.fillRect(0,y,w,ht)
      p.fillStyle='#858177';p.fillRect(0,y+ht-12,w,10)
      for(let j=0;j<11;j++){
        p.fillStyle=cream;p.fillRect(j*105+7,y+ht-11,37,8)
        p.fillStyle=ink;p.fillRect(j*105+9,y+ht-7,23,3)
      }
    }
    for(let i=0;i<10;i++){
      const x=rng()*w
      const g=p.createLinearGradient(x,0,x+132,164)
      g.addColorStop(0,'#b5e5ff19');g.addColorStop(.3,'#f4fea916')
      g.addColorStop(.48,'#e4efe445');g.addColorStop(.77,'#f4efe733');g.addColorStop(1,'#f5fad100')
      p.fillStyle=g;p.fillRect(x,0,152,h)
    }
  })
}

function room(state:Layout,b:Batch,axis:Axis,side:number,start:number,end:number,wall:number,
              depth:number,use:Use,ceiling:number){
  const length=end-start,d=(end+start)/2,s=side
  const x=wall+s*depth,tile=porcelain(b)
  const xc=wall+s*depth/2
  const office=use==='dispatch'
  state.blocks.push({axis,a:start-.081,z:end+.081,l:Math.min(wall,x+s*.186),r:Math.max(wall,x+s*.186)})
  const top=office?ceiling:2.76
  for(const a of [start,end]){
    b.box('tile',a,xc,ceiling*.5,depth,ceiling,.149,0xe2e0d5)
    b.box('base',a,xc,.106,depth,.212,.186,0x514d47)
  }
  b.sweep(tile,start,end,[[x,0,.521],[x,1.311],[x,top]],office?0xf0efe4:0x484b47,1.8288)
  b.box('base',d,x+s*.028,.088,.074,.176,length,0x353334)
  for(const a of [start+.168,end-.168]){
    b.box('column',a,x+s*.071,top/2,.218,top,.162,dark)
    b.box('steel',a,x+s*.178,.127,.027,.254,.217,metal)
  }
  if(office){
    for(let v=start+1.369,i=0;v<end-1.067;v+=7.174,i++){
      const width=i%3===0?2.628:1.227
      b.box('column',v,x+s*.033,1.136,.083,2.273,width,dark)
      const pairs=i%3===0?2:1
      for(let j=0;j<pairs;j++){
        const at=v+(j-(pairs-1)*.5)*width/pairs
        b.box('steel',at,x+s*.084,1.098,.037,2.19,width/pairs-.065,0x737975)
        for(let n=0;n<6;n++)b.box('column',at,x+s*.113,.383+n*.048,.039,.029,.662,0x454845)
        b.box('chrome',at+.472,x+s*.145,1.022,.081,.138,.079,metal)
      }
      b.face(crewDoor(b),v,x+s*.115,1.677,.3048,.108,s*HALF)
      if(v+4.52>=end-.43)continue
      const at=v+3.277
      b.box('column',at,x+s*.055,1.545,.111,1.153,2.428,dark)
      b.box('steel',at,x+s*.112,1.545,.039,1.024,2.303,0x4e5c63)
      for(let j=0;j<=13;j++){
        b.box('paint',at,x+s*.142,1.02+j*.075,.038,.052,2.291,0x727c78,0,0,.284)
      }
      b.box('glass',at,x+s*.173,1.545,.038,1.045,2.28,0x4a666a)
      b.box('steel',at,x+s*.198,1.545,.072,1.037,.054,metal)
      b.box('steel',at,x+s*.129,.967,.236,.07,2.511,metal)
    }
    return
  }
  b.box('column',d,x-.043*s,(ceiling+2.19)*.5,.347,ceiling-2.19,length,0x77766c)
  if(use==='closed'){
    const n=Math.ceil(length/4.51)
    for(let j=0;j<n;j++){
      const l=(length-.188)/n,a=start+.094+l*(j+.5)
      for(let i=0;i<39;i++){
        const v=.147+i*.058
        b.box('steel',a,x+s*.112,v,.061,.058,l,0x8c9089)
        b.box('base',a,x+s*.149,v+.02,.016,.011,l,0x686c67)
      }
      b.box('column',a-l*.5,x+s*.119,1.25,.158,2.496,.185,charcoal)
      b.box('steel',a,x+s*.142,.182,.127,.115,.827,metal)
      b.box('column',a,x+s*.21,.155,.056,.077,.099,dark)
    }
    return
  }
  const n=Math.max(1,Math.round(length/4.567)),run=(length-.463)/n
  const board=shopSign(b,use)
  b.box('column',d,x+s*.122,2.365,.263,.474,length-.046,dark)
  b.face(board,d,x+s*.271,2.361,Math.min(5.16,length-.285),.43,s*HALF)
  for(let i=0;i<n;i++){
    const a=start+.2315+run*(i+.5)
    b.face(stock(b,use),a,x+s*.022,1.268,run-.024,1.67,s*HALF)
    for(let j=0;j<4;j++){
      const at=a+run*(j/4-.5)
      b.box('column',at,x+s*.124,1.241,.168,1.79,.074,dark)
      b.box('steel',at,x+s*.213,1.242,.035,1.79,.029,bronze)
    }
    b.box('steel',a,x+s*.149,.407,.296,.109,run,metal)
    b.box('column',a,x+s*.088,.247,.163,.317,run,charcoal)
    b.box('glass',a,x+s*.078,1.266,.026,1.574,run-.06,0x7895a6)
    b.box('lamp',a,x+s*.194,2.103,.132,.047,run-.084,0xffe1b7)
  }
  // Glazed entry recess with two vertical door pulls.
  const door=d-run*.084
  for(const q of [-1,1]){
    b.box('column',door+q*.574,x+s*.197,1.078,.129,2.118,.083,dark)
    b.box('steel',door+q*.11,x+s*.313,1.178,.062,.601,.049,metal)
  }
  b.box('glass',door,x+s*.239,1.084,.048,2.08,1.114,0x395666)
}

function service(state:Layout,b:Batch,axis:Axis,id:Stop,d:number,x:number,s:number,code:string){
  const ctx={...state.lines.get(id)!.ctx[0],b}
  booth(ctx,d,x,s,0,code)
  state.blocks.push({axis,a:d-1,z:d+1,l:x-.916,r:x+.916})
  const key=plate(b,'times-assistance',1344,218,(p,w,h)=>{
    p.fillStyle='#af2319';p.fillRect(0,0,w,h)
    p.fillStyle='#fffbdf';p.fillRect(0,20,w,2)
    label(p,'Customer Assistance',w/2,h*.566,131,w-75,'#fffefa','center')
  })
  const x1=x+s*1.012,h=id==='A27'?3.142:4.815
  b.box('column',d,x1,2.503,2.13,.365,.082,charcoal)
  for(const t of [-1,1]){
    b.box('column',d,x1+t*.778,(2.503+h)/2,.0254,h-2.503,.0254,dark)
    b.face(key,d+t*.048,x1,2.503,2.09,.345,t<0?0:Math.PI)
  }
}

export function indOffices(state:Layout,b:Batch){
  const axis=avenue(upper)
  b.onRail(d=>state.frame(axis,d),()=>{
    const wings:Wing[]=[
      [-1,-59.6,-23.174,6.432,'dispatch'],[-1,-22.94,-12.09,6.432,'closed'],
      [-1,-11.898,-4.51,6.432,'refreshments'],[-1,6.614,16.22,6.432,'records'],
      [-1,16.517,29.18,6.432,'closed'],[-1,29.424,44.663,6.432,'dispatch'],
      [-1,44.936,56.449,6.432,'coffee'],[1,106.874,156.82,6.764,'dispatch'],
      [1,169.527,184.387,6.764,'closed'],[1,184.578,194.621,6.764,'refreshments'],
      [1,194.83,225.814,6.764,'dispatch']
    ]
    for(const [s,a,z,w,use] of wings)room(state,b,axis,s,a,z,s>0?-284.197:-258.781,w,use,3.142)
    for(const [d,x,s,code] of [
      [-62.94,-259.268,-1,'N063'],[63.32,-259.268,-1,'N062A'],
      [87.68,-283.662,1,'N062B'],[160.02,-283.662,1,'N061'],[241.42,-259.268,-1,'N060']
    ] as [number,number,number,string][])service(state,b,axis,'A27',d,x,s,code)
  })
}

export function seventhBooths(state:Layout,b:Batch){
  const axis=avenue(upper)
  b.onRail(d=>state.frame(axis,d),()=>{
    service(state,b,axis,'127',33.01,16.164,-1,'R147')
    service(state,b,axis,'127',70.96,-16.177,1,'R145')
    service(state,b,axis,'127',-76.37,-13.652,1,'R143')
    room(state,b,axis,-1,-21.823,-9.81,16.46,3.617,'closed',4.815)
    room(state,b,axis,1,-21.823,-9.81,-16.46,3.617,'dispatch',4.815)
    room(state,b,axis,1,75.581,87.628,-16.46,3.618,'coffee',4.815)
  })
}

export function broadwayBooths(state:Layout,b:Batch){
  const axis=broadway(upper)
  b.onRail(d=>state.frame(axis,d),()=>{
    service(state,b,axis,'R16',88.491,14.492,-1,'R148')
    service(state,b,axis,'R16',-29.512,12.294,-1,'A021')
    room(state,b,axis,1,54.51,77.529,-14.72,2.212,'dispatch',4.815)
    room(state,b,axis,-1,20.67,39.98,14.72,2.212,'closed',4.815)
  })
}
