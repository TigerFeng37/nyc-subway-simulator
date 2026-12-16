import {MeshStandardMaterial} from 'three'
import {type Batch,HALF,random,tint} from './geometry.ts'
import {canvasMap} from './materials.ts'
import type {Wall} from './atlas-wall.ts'
import {diamond,frame,mosaic,porcelain,serif} from './bmt-ceramic.ts'

// The reconstruction uses the glazed, two-line 1999 tablets. Lettering,
// scattered cream tesserae and joints share one material on both platforms.
const pine='#163b31',cream='#f1dfa8',red='#973a2d',leaf='#73976a'
function tablet(b:Batch){
  return mosaic(b,'botanic-garden',900,408,(p,w,h)=>{
    frame(p,w,h,[[0,pine],[36,cream],[48,red],[60,leaf]])
    const rng=random(626)
    for(let x=60;x<w-60;x+=12)for(let y=60;y<h-60;y+=12){
      const r=rng()
      if(r>.24)continue
      p.fillStyle=r<.038?'#efe29c':r<.17?'#8fa974':'#608563'
      p.fillRect(x,y,12,12)
    }
    p.letterSpacing='6px'
    for(const [i,title] of ['BOTANIC','GARDEN'].entries()){
      serif(p,title,w/2,148+i*126,136,w-149,'#304d35')
      serif(p,title,w/2,144+i*126,136,w-149,'#fffdee')
    }
    p.letterSpacing='0px'
  },12)
}

function border(b:Batch){
  return mosaic(b,'botanic-frieze',720,108,(p,w,h)=>{
    for(const [inset,c] of [[0,pine],[12,cream],[18,red],[24,leaf]] as const){
      p.fillStyle=c;p.fillRect(0,inset,w,h-2*inset)
    }
    for(let x=60;x<w;x+=120){
      diamond(p,x,h/2,30,30,cream)
      diamond(p,x,h/2,12,12,'#f8efce')
    }
  },6)
}

export function gardenTile(b:Batch,a:number,z:number,x:number,s:number,f:number,y:number,names:number[]=[]){
  if(z-a<.01)return
  b.sweep(porcelain(b),a,z,[[x,f,.54],[x,f+.4,.89],[x,f+1.5,1.12],[x,y,.72]],0xf6f5ed,1.8288)
  b.box('base',(a+z)/2,x,f+.083,.057,.166,z-a,0x68675c)
  for(const [height,w,color] of [[.786,.117,0x214d3b],[.786,.059,0xf0d8a1],[.786,.026,0x953328]]){
    const u=x+s*(.019-w*.095)
    b.sweep('paint',a,z,[[u,f+height-w/2],[u,f+height+w/2]],color)
  }
  const frieze=border(b),count=Math.max(1,Math.round((z-a)/2.4384)),pitch=(z-a)/count
  for(let i=0;i<count;i++)b.face(frieze,a+pitch*(i+.5),x+s*.015,f+2.453,pitch,.36576,s*HALF)
  for(const d of names){
    if(d-a<1.2||z-d<1.2)continue
    b.face(tablet(b),d,x+s*.026,f+1.573,2.286,1.036,s*HALF)
  }
}

// Eastern Parkway, original bays. The blue-gray square drops a course
// below a recessed olive panel. Its letter is inlaid through the grout.
function franklinFrieze(b:Batch,letter:boolean){
  return mosaic(b,letter?'239-insert':'239-course',720,228,(p,w,h)=>{
    const olive='#8c7752',ochre='#ac956a',blue='#536580',ivory='#f8eccb'
    p.fillStyle=olive;p.fillRect(0,0,w,172)
    p.fillStyle=blue;p.fillRect(0,24,w,116)
    p.fillStyle=ivory;p.fillRect(64,51,w-128,90)
    p.fillStyle=ochre;p.fillRect(72,59,w-144,74)
    for(const x of [32,646]){
      p.fillStyle=olive;p.fillRect(x,26,42,120)
      p.fillStyle=blue;p.fillRect(x+8,37,26,91)
    }
    if(letter){
      p.fillStyle=olive;p.fillRect(246,25,228,h-25)
      p.fillStyle=ivory;p.fillRect(273,51,174,149)
      p.fillStyle=blue;p.fillRect(281,59,158,133)
      serif(p,'F',360,134,151,123,ivory)
    }
    for(let i=0;i<12;i++){
      const x=60*i
      p.fillStyle='#594e3c';p.fillRect(x,0,2,24)
      p.fillRect(x,146,2,26)
    }
  },8,'atlas-')
}

// The later extension uses upright rectangular glazed tiles below and
// above one blue row. Five wide blue tiles fit ten narrow ones.
function extension(b:Batch,letter:boolean){
  const key=letter?'atlas-239-west-name':'atlas-239-west'
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=b.kit.keep(canvasMap(400,720,(p,w,h)=>{
    const rng=random(239)
    p.fillStyle='#514d47';p.fillRect(0,0,w,h)
    for(let j=0;j<9;j++){
      const blue=j===1,width=blue?80:40
      for(let x=0;x<w;x+=width){
        const y=j*80,c=207+Math.floor(36*rng())
        const g=p.createLinearGradient(x,y,x+width,y+80)
        g.addColorStop(0,blue?'#3a63af':'rgb('+c+','+(c-5)+','+(c-17)+')')
        g.addColorStop(1,blue?'#2b5298':'rgb('+(c-9)+','+(c-16)+','+(c-30)+')')
        p.fillStyle=g;p.fillRect(x+.8,y+.8,width-1.6,78.4)
        p.fillStyle='#fff7dc71';p.fillRect(x+1,y+1,width-2,1.3)
      }
    }
    if(!letter)return
    p.textAlign='center';p.textBaseline='middle';p.fillStyle='#fcf9ed'
    p.font='bold 37px Helvetica,Arial,sans-serif';p.letterSpacing='4px'
    p.fillText('FRANKLIN',w/2,102,228);p.fillText('AVE',w/2,139,95)
    p.letterSpacing='0px'
    for(const x of [80,160,240,320]){
      p.fillStyle='#242539c9';p.fillRect(x-1,80,2,80)
    }
  }))
  return b.kit.set(key,new MeshStandardMaterial({map,bumpMap:map,bumpScale:.0036,roughness:.36,
    emissive:0xffffff,emissiveMap:map,emissiveIntensity:.12}))
}

export function franklinTile(w:Wall){
  const {ctx:{b,f,y},face,box,bays,s,x,a}=w
  bays(1.524,(d,i,free,width)=>{
    const west=i>=42,shade=tint(0xffffff,.91+.083*Math.cos(i*29))
    if(west){
      face(extension(b,free&&i%2===0),d,1.524,width+.004,2.7432,.021,shade)
    }else{
      face(franklinFrieze(b,free&&i%3===0),d,2.503,width+.004,.484,.027,shade)
      for(const side of [-1,1]){
        const u=d+side*(width/2-.109),v=x+s*.018
        if(width>.33)b.sweep(porcelain(b),u-.026,u+.026,[[v,f+.16],[v,f+2.455]],0x937e59,.615)
      }
    }
    const pos=d-width/2
    if(pos<a+.028)return
    const iron=0x3c3c38
    box('column',pos,(y-f+.156)/2,.153,y-f-.156,.127,iron)
    box('column',pos,y-f-.63,.171,.911,.159,iron)
    b.rod('column',b.coord(pos,x+s*.152,y-.928),b.coord(pos,x+s*.709,y-.194),.036,iron,.121)
    for(const k of [-1,1])for(const h of [y-1.033,y-.961])
      b.rivet(pos+k*.052,x+s*.159,h,0x625e57,s<0?Math.PI:0,.016)
  })
}
