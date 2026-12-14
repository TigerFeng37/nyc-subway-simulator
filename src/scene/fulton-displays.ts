// Curved LED fascias, bright metallic columns and dark reveal joints
// break up the long transfer concourses. Graphics stay legible across
// the joints between display cabinets.
import {BufferGeometry,Float32BufferAttribute,RepeatWrapping} from 'three'
import {canvasMap} from './materials.ts'
import {HALF,PI,type Batch} from './geometry.ts'
import {label,plate} from './union-signs.ts'
import {blade,box,run,strip} from './hub-room.ts'
import {atriumRadius,cross,grade,hub,lex,middle,type Plan} from './fulton-plan.ts'
import {wayfinding} from './union-stairs.ts'

function ribbon(b:Batch,r:number,y:number,title:string,n:number,height:number,hot=false){
  const key='fulton-media-'+title
  if(!b.kit.has(key)){
    const map=canvasMap(2048,160,(p,w,h)=>{
      const violet=p.createLinearGradient(0,0,w,0)
      for(const [i,c] of (hot?
        ['#42113e','#d32b68','#911657','#870a6b','#42113e']:
        ['#081b3b','#1473a5','#2b9bcd','#12385e','#081b3b']).entries())violet.addColorStop(i/4,c)
      p.fillStyle=violet;p.fillRect(0,0,w,h)
      p.lineWidth=2
      for(let j=0;j<9;j++){
        p.strokeStyle=j%3?'#ffffff36':'#fffcf475'
        p.beginPath()
        for(let i=0;i<=w;i+=8)p.lineTo(i,h*.487+h*.612*Math.sin(PI*4*i/w+j*.127))
        p.stroke()
      }
      label(p,title,w/2,h/2,71,w*.66,'#fafafa','center',550)
      for(let i=0;i<=w;i+=256){p.fillStyle='#0f121755';p.fillRect(i,0,2,h)}
    })
    map.wrapS=RepeatWrapping
    b.kit.sign(key,map,1.271)
  }
  b.ownSign(key)
  const count=176,points:number[]=[],uv:number[]=[],indices:number[]=[]
  for(let i=0;i<=count;i++){
    const a=2*PI*i/count,x=hub+r*Math.sin(a),v=-middle-r*Math.cos(a)
    for(const k of [-1,1]){
      const p=b.coord(x,v,y+height*.5*k)
      points.push(p.x,p.y,p.z);uv.push(i*n/count,(1+k)*.5)
    }
    if(i){
      const j=i*2
      indices.push(j-2,j,j+1,j-2,j+1,j-1)
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(points,3))
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
  b.ownMesh(geo,b.kit.material(key))
}

function marker(b:Batch){
  return plate(b,'fulton-pavilion-lettering',1500,210,(p,w,h)=>{
    p.fillStyle='#111d28';p.fillRect(0,0,w,h)
    label(p,'Fulton Center',w/2,h*.481,146,w-88,'#f7fcff','center',400)
  })
}

export function concourseDetails(state:Plan,b:Batch){
  const top=grade-lex-.6
  const key=marker(b)
  const col=0x918d83
  run(state,b,cross(0),()=>{
    ribbon(b,atriumRadius-.228,grade-.379,'F U L T O N    C E N T E R',8,.615,true)
    ribbon(b,8.011,lex-.612,'Welcome to Fulton Center',5,.718)
    const north=wayfinding(b,'Nassau & William St','ACJZ23')
    const south=wayfinding(b,'Exit Dey St & Broadway')
    for(const u of [-115.931,-99.911,-83.967]){
      const v=u===-115.931?8.111:7.452
      // Looking grid south, the local lateral points grid west.
      const axis={...cross(0),c:-1,s:0,u,v:-v}
      run(state,b,axis,()=>blade(b,0,0,lex-1.008,3.768,south,north))
    }
  })
  for(const h of [0,lex]){
    const axis=cross(h),height=h?top:lex-1.011
    run(state,b,axis,()=>{
      // East and south outer walls. The top row of luminaires and the
      // diagonal joints on the reveal continue across both levels.
      for(let i=0;i<16;i++){
        const x=14.117+i*3.047
        b.box('steel',-74.042,x,height/2,.131,height,.043,col)
        if(i%4===2){
          b.box('rubber',-74.172,x,2.159,5.108,.822,.136,0x252521)
          b.face(key,-74.253,x,2.159,4.975,.762,0)
        }
        b.box('strip',-74.156,x,height-.21,.146,.116,2.88,0xfaf1df)
      }
      for(const u of [-94.064,-82.744])for(const k of [-1,1]){
        b.box('column',u+k*4.297,62.935,height/2,.196,height,.169,col)
        b.box('steel',u+k*4.297,62.828,.281,.2,.56,.184,0xbbbbb4)
      }
      for(const u of [-113.281,-83.498]){
        for(const x of [24.706,44.267]){
          b.pole('paint',u,x,height*.5,.389,height,0xddd9cc)
          b.pole('steel',u,x,.422,.402,.844,col)
          b.pole('steel',u,x,height-.183,.419,.366,col)
          b.pole('strip',u,x,height-.386,.407,.057,0xffedd3)
          state.blocks.push(box(axis,u-.395,u+.395,x-.395,x+.395))
        }
      }
      for(const u of [-87.4,-93.491]){
        const width=5.821
        const x=62.741
        b.box('base',u,x,1.839,.371,3.661,width,0x19262d)
        for(let i=0;i<11;i++){
          const d=u+(i-5)*.513
          b.box('steel',d,x-.237,1.828,.135,3.656,.034,col)
          b.box('glass',d,x-.229,1.862,.049,3.498,.471,0x86999c)
          b.box('paint',d,x-.221,2.204,.014,1.269,.459,i%3===0?0x945647:0x645340)
          b.box('lamp',d,x-.318,3.51,.09,.061,.489,0xfbecc4)
        }
        state.blocks.push(box(axis,u-width/2,u+width/2,x-.317,x+.219))
      }
      b.face(key,-90.503,62.343,3.034,4.661,.647,-HALF)
      // Soffit edge light and polished sleeves at the narrow opening.
      for(const r of h?[12.62,13.202]:[9.05,9.72]){
        for(let i=0;i<72;i++){
          const a=(i+.5)*PI/36
          const d=hub+r*Math.sin(a),x=-middle-r*Math.cos(a)
          const y=height-.019
          b.box('steel',d,x,y-.012,r*.0878,.052,.191,0x625d59,HALF-a)
          b.box('strip',d,x,y-.051,r*.0874-.034,.031,.117,0xfbf0dc,HALF-a)
        }
      }
      for(const x of h?[21.385,50.644]:[20.732,49.138])strip(b,-89.987,-76.091,x,height-.054,true)
    })
  }
}
