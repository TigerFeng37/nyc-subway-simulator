// The 1928 Main Street wall has three glazed ligatures for every M.
// Keep the border continuous through the wider intervals between tablets.
import type {Wall} from './atlas-wall.ts'
import {type Batch,random} from './geometry.ts'
import {frame,mosaic,porcelain,serif} from './bmt-ceramic.ts'

const dark='#292535',gold='#d9b864'
export const bond=1.8288,repeat=4.572,navy=0x30394c,white=0xfffaf2

export function mainFrieze(b:Batch){
  return mosaic(b,'flushing-polygons',1584,154,(p,w,h)=>{
    const rng=random(1928)
    const palette=['#a57258','#c28764','#a69262','#819a86','#839991','#718594','#69686e']
    const fill=(x:number,y:number,w:number,h:number,tone:string)=>{
      p.fillStyle=tone;p.fillRect(x,y,w,h)
    }
    const shape=(color:string,...points:number[])=>{
      p.fillStyle=color;p.beginPath()
      for(let i=0;i<points.length;i+=2)p.lineTo(points[i],points[i+1])
      p.closePath();p.fill()
    }
    fill(0,0,w,h,dark)
    for(const y of [1,h-19]){
      for(let i=0;i<88;i++)fill(i*18+1,y,16,17,i%2?'#324658':'#718479')
    }
    for(const center of [-396,0,396,792,1188]){
      p.save()
      p.translate(center+198,0)
      for(const k of [-1,1]){
        p.save();p.scale(k,1)
        for(let i=0;i<7;i++){
          const x=1+20*i,top=21+Math.max(0,i-3)*9
          fill(x,top,18,64-top,palette[Math.floor(rng()*palette.length)])
          fill(x,91,18,64-top,palette[Math.floor(rng()*palette.length)])
          fill(x,68,18,18,i%2?'#b88d58':'#d4c9a0')
        }
        p.restore()
      }
      // A yellow three-spoke joint interrupts the checked centre line.
      if(center!==396){
        p.translate(198,0)
        for(const k of [-1,1]){
          p.save();p.scale(k,1)
          shape('#ab4f3c',3,91,58,59,58,133,3,133)
          shape('#366057',31,41,58,24,58,57)
          shape('#ffca45',3,86,17,77,59,101,59,125)
          p.restore()
        }
        shape('#f4c847',-8,21,8,21,8,75,0,81,-8,75)
      }
      p.restore()
    }
    serif(p,'M',w/2,h/2+4,98,102,'#f9e9bb')
  },8.8)
}

function tablet(b:Batch){
  return mosaic(b,'main-street-tablet',1200,306,(p,w,h)=>{
    frame(p,w,h,[[0,'#786145'],[3,dark],[45,gold],[51,'#372c3b']])
    // The small vertical joints extend across both side margins.
    for(let i=1;i<8;i++){
      p.fillStyle='#b5ad9077'
      for(const y of [0,h-45])p.fillRect(i*w/8,y,2,45)
    }
    serif(p,'MAIN STREET',w/2,h/2+9,198,1053,'#f6eccb')
  },7.7)
}

export function mainStreetTile(w:Wall){
  const {ctx:{b,deck,north,f,y},a,z,x,s,illumination}=w
  const strip=mainFrieze(b),sign=tablet(b),sheet=porcelain(b)
  const base=f+.375,h=f+2.158
  b.sweep(sheet,a,z,[[x,-.492,.37],[x,base,.89]],navy,bond,1,undefined,illumination)
  b.sweep(sheet,a,z,[[x,base,.88],[x,h,1.11],[x,y,.72]],white,bond,1,undefined,illumination)
  w.line(.353,.389,0x313145)
  const cap=h+.448
  for(let i=Math.floor((a-deck.d)/repeat);deck.d+repeat*i<z;i++){
    const start=deck.d+i*repeat,lo=Math.max(start,a),hi=Math.min(z,start+repeat)
    if(hi-lo<.001)continue
    b.ribbon(strip,0xffffff,4,(t,k)=>{
      const d=lo+t*(hi-lo),u=(d-start)/repeat
      return [b.coord(d,x+s*.019,k?cap:h),s>0?u:1-u,k,illumination(d)]
    })
    const d=start+repeat/2,index=north>0?i:-i-1
    if((index+18)%4===0&&d>a+1.57&&d<z-1.57){
      w.box('base',d,1.572,3.056,.779,.023,navy)
      w.face(sign,d,1.572,3.048,.777,.028)
    }
  }
  // Cross ribs inset above the old glazed work are independent of the
  // centre posts. Outer rails can reach the bumping blocks underneath.
  const ledge=cap+.167
  b.sweep('column',a,z,[[x,ledge],[x+s*.193,ledge],[x+s*.381,ledge+.429],[x+s*.381,y]],0x474342)
  for(let d=a+.57;d<z;d+=1.524)
    b.box('column',d,x+s*.207,(y+ledge)/2,.39,y-ledge,.07,0x353836)
}
