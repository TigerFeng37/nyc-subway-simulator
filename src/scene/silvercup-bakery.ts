import * as T from 'three'
import {type Batch,random,tint} from './geometry.ts'
import {canvasMap} from './materials.ts'

// One continuous bay keeps the courses the same size up all four floors.
// The joints below the parapet, brick repairs, and sill wash are visible
// particularly clearly behind the two levels of the bridge approach.
const floors=[3.69,9.6,14.82,19.73],height=23.62
export const bakeryBrick=0xaa8159
function masonry(b:Batch){
  const key='silvercup-buff-brick',kit=b.kit
  if(!kit.has(key)){
    const rng=random(4821)
    const map=canvasMap(512,1536,(g,w,h)=>{
      g.fillStyle='#9f998c';g.fillRect(0,0,w,h)
      const dx=w/37,dy=h/318
      for(let j=0;j<318;j++)for(let i=-1;i<37;i++){
        const l=75+22*rng()+(j%6===0?-3:0)
        g.fillStyle='hsl('+(24+12*rng())+' '+(12+18*rng())+'% '+l+'%)'
        g.fillRect(dx*(i+j%2*.5),dy*j,dx-.66,dy-.59)
      }
      const band=(x:number,y:number,a:number,d:number,alpha:number)=>{
        const wash=g.createLinearGradient(x,y,x,y+d)
        wash.addColorStop(0,'rgba(42,32,22,'+alpha+')')
        wash.addColorStop(1,'rgba(42,32,22,0)')
        g.fillStyle=wash;g.fillRect(x,y,a,d)
      }
      for(let i=0;i<65;i++){
        const x=w*rng(),y=h*rng(),r=18+115*rng()
        const spot=g.createRadialGradient(x,y,0,x,y,r)
        spot.addColorStop(0,rng()<.67?'#4d361c29':'#f0e7ce44');spot.addColorStop(1,'#917d5400')
        g.fillStyle=spot;g.fillRect(x-r,y-r,2*r,2*r)
      }
      for(const y of floors){
        const sill=h*(1-(y-(y<4?1.58:1.3))/height)
        for(const center of [.24,.5,.76]){
          band(w*center-46,sill,92,14,.55)
          for(const s of [-1,1])for(let i=0;i<9;i++){
            band(w*center+39*s+rng()*12-7,sill,rng()*7+1,34+rng()**2*125,.034+.083*rng())
          }
        }
      }
      for(let i=0;i<76;i++)band(rng()*w,0,1+rng()*8,13+rng()**2*370,.05+.09*rng())
      band(0,0,w,22,.58);band(0,0,w,166,.22)
      band(0,h,w,-.38*h,.53)
      const side=g.createLinearGradient(0,0,w,0)
      for(const [offset,shade] of [[0,.61],[.035,.18],[.078,0],[.934,0],[.98,.16],[1,.41]])
        side.addColorStop(offset,'rgba(33,23,14,'+shade+')')
      g.fillStyle=side;g.fillRect(0,0,w,h)
    })
    kit.set(key,new T.MeshStandardMaterial({map:kit.keep(map),roughness:.94}))
  }
  b.ownSign(key)
  return key
}

// The east wall has both replacements with a horizontal meeting rail
// and the older square glass blocks. Each retains a dark inset reveal.
function industrialGlass(b:Batch,kind:'sash'|'lit'|'block'){
  const key=kind==='sash'?'silvercup-sashes':'silvercup-'+kind+'-glass',kit=b.kit
  if(!kit.has(key)){
    const rng=random(173),lit=kind==='lit'
    const map=canvasMap(128,256,(g,w,h)=>{
      const sky=g.createLinearGradient(0,0,0,h)
      sky.addColorStop(0,'#453f39');sky.addColorStop(.21,'#b3bbc2')
      sky.addColorStop(.46,'#d9e0e6');sky.addColorStop(.64,'#828689')
      sky.addColorStop(.68,'#616365');sky.addColorStop(1,'#998f83')
      g.fillStyle=sky;g.fillRect(0,0,w,h)
      for(let i=0;i<18;i++){
        g.fillStyle='rgba(29,29,31,'+(.42*rng())+')'
        g.fillRect(w*rng(),h*(.42+.42*rng()),w*(.05+.18*rng()),h)
      }
      if(lit){
        g.fillStyle='#ffecbb86';g.fillRect(0,0,w,h)
        g.fillStyle='#fffbe5';g.fillRect(11,72,w-31,6)
        for(let i=5;i<w;i+=9){
          g.fillStyle=i%2?'#fff7cf4c':'#29262023';g.fillRect(i,13,4,h-21)
        }
      }
      if(kind==='block'){
        for(let j=0;j<12;j++)for(let i=0;i<6;i++){
          const x=6+i*19,y=9+j*20
          g.fillStyle='hsl('+(175+rng()*40)+' 8% '+(55+25*rng())+'%)'
          g.fillRect(x,y,19,20)
          g.fillStyle='#f9fffe88';g.fillRect(x+3,y+3,12,2);g.fillRect(x+3,y+5,2,10)
          g.strokeStyle='#292c2dab';g.lineWidth=2;g.strokeRect(x,y,19,20)
        }
      }
      const hood=g.createLinearGradient(0,0,0,65)
      hood.addColorStop(0,'#17110bba');hood.addColorStop(1,'#17110b00')
      g.fillStyle=hood;g.fillRect(0,0,w,65)
      g.fillStyle='#202322';g.fillRect(0,0,w,10);g.fillRect(0,h-9,w,9)
      g.fillRect(0,0,7,h);g.fillRect(w-7,0,7,h)
      g.fillStyle='#908674';g.fillRect(6,h-8,w-12,2)
    })
    kit.set(key,new T.MeshStandardMaterial({map:kit.keep(map),metalness:.15,roughness:.37,
      emissive:lit?0xffcf87:0,emissiveMap:lit?map:null,emissiveIntensity:0}))
  }
  b.ownSign(key)
  return key
}

export function bakeryFaces(b:Batch){
  const rng=random(1022),stone=masonry(b),glass=industrialGlass(b,'sash')
  const prism=industrialGlass(b,'block'),lamp=industrialGlass(b,'lit')
  // Factory triplets on 22nd Street give way to grouped, wide sashes
  // above the stage roofs on the west. Some openings have been infilled.
  function facade(x:number,z:number,w:number,yaw:number,bays:number,west=false){
    const span=w/bays,cs=Math.cos(yaw),sn=Math.sin(yaw)
    function block(a:number,y:number,d:number,width:number,h:number,depth:number,col:T.Color|number,key='base'){
      b.block(key,x+cs*a+sn*d,y,z-sn*a+cs*d,width,h,depth,col,yaw)
    }
    for(let i=0;i<=bays;i++){
      const edge=i*span-w*.5,cx=edge+span*.5
      block(edge,height*.5,.087,.42,height,.236,tint(0x9e7852,.85+.2*rng()))
      block(edge,height-.11,.157,.5,.217,.246,0x9d8465)
      if(i===bays)break
      block(cx,height*.5,-.037,span,height,.135,tint(bakeryBrick,.92+.13*rng()),stone)
      for(let f=west?1:0;f<4;f++){
        if(!west&&bays===11&&i===6&&f===0)continue
        const y=floors[f],h=f===0?3.15:2.57,joined=west&&i>2,count=span>6.5?3:2
        const width=joined?span*.269:1.16,step=joined?width+.13:span/(count+.84)
        const filled=(west&&i===2)||(!west&&i>=6&&i<=8&&f===1)
        const blocks=!joined&&!filled&&(west||i>7&&f===3||(i===3||i===8)&&f===2)
        const lit=!blocks&&!filled&&rng()<.28
        for(let j=0;j<count;j++){
          const a=cx+step*(j-(count-1)*.5)
          const glow=lit&&rng()<.73
          const color=filled?0x896848:blocks?0x9d9b90:glow?0x7a8080:rng()<.5?0x71808c:0x7d7d78
          block(a,y,.049,width+.125,h,.055,0x443328)
          block(a,y,.086,width,h-.1,.049,tint(color,.56+.77*rng()),filled?'base':glow?lamp:blocks?prism:glass)
          if(!filled&&!blocks){
            block(a,y+.065,.145,width,.077,.088,0x393933)
            if(joined)block(a,y,.141,.065,h,.082,0x423d35)
            if(rng()<.18){
              const drop=.27+rng()*.78
              block(a,y+(h-drop)*.5-.06,.121,width-.12,drop,.019,tint(0xa59b87,.37+rng()*.46))
            }
          }
          block(a,y+h*.5,.122,width+.23,.163,.267,0x775b46)
          block(a,y-h*.5,.148,width+.21,.123,.31,0x978675)
        }
      }
    }
    block(0,.26,.117,w,.52,.202,0xaca697)
    block(0,1.62,.117,w,.24,.199,0xd4cfbf)
    block(0,height+.026,.02,w+.26,.112,.479,0x756f61)
  }
  facade(4.75,11,85.5,0,11)
  facade(4.75,-7.3,85.5,Math.PI,11,true)
  facade(47.5,1.85,18.3,Math.PI/2,3)
  // Red entrance canopy on the 22nd Street side.
  b.block('base',12.52,1.8,11.11,4.41,3.63,.19,0x2a2723)
  b.block('base',12.52,3.77,12.48,4.62,.28,3.09,0x861d17)
  for(const s of [-1,1]){
    b.block('base',12.52+s*2.23,1.81,13.94,.087,3.63,.087,0x382d28)
    b.block(glass,12.52+s*.57,1.49,11.24,1.02,2.65,.09,0x4a4e4d)
  }
  return b.kit.material(lamp) as T.MeshStandardMaterial
}
