import {AdditiveBlending,DoubleSide,MeshBasicMaterial,MeshStandardMaterial} from 'three'
import type {Line} from './hub-plan.ts'
import type {BayContext} from './nyc-bay.ts'
import {type Batch,HALF} from './geometry.ts'
import {type Surfaces,canvasMap} from './materials.ts'
import type {solarPosition} from './solar.ts'

const pane='broadway-median-light',wash='broadway-track-light'
const iron=0x2b363c

// Both stations have large, open light wells over the middle track.
// The screen above the trusses follows the sky and the patch of light
// across the ties shifts away from the sun. No extra shadow camera.
export function medianDaylight(kit:Surfaces,sun:ReturnType<typeof solarPosition>){
  if(!kit.has(pane))return
  const sky=sun.skyLight+.012
  const brightness=sky*2.41+sun.direct*.71
  kit.material(pane).color.setRGB(.842*brightness,.931*brightness,1.174*brightness)
  for(const k of [-1,1]){
    const key=wash+k
    if(!kit.has(key))continue
    const light=kit.material(key)
    light.opacity=.417*sky+.421*sun.direct
    const offset=k/(1.68+Math.max(0,sun.y))
    light.map!.offset.set((sun.x*.875+sun.z*.483)*offset*.267,(sun.x*.483-sun.z*.875)*offset*.149)
  }
}

// Whitewashed five-foot jack arches. Build from the fixed position
// of the girders so ceiling cuts don't change the vault's phase.
export function plaster(b:Batch,y:number,d:number,a:number,z:number,l:number,r:number){
  const key='broadway-plaster'
  b.ownSign(key)
  if(!b.kit.has(key))b.kit.set(key,new MeshStandardMaterial({
    roughness:.862,side:DoubleSide,emissive:0x444038,emissiveIntensity:.723
  }))
  const arc=(v:number)=>Math.cos(Math.PI*(v-d)/1.524)**4
  b.grade(v=>-.038-.115*arc(v),()=>{
    b.sweep(key,a,z,[[l,y],[r,y]],0xefece5,1.52,.184,undefined,v=>1.09-.2*arc(v))
  })
}

export function roofLight(ctx:BayContext,line:Line){
  const {b,y,north,id}=ctx,x=line.axis.x
  const middle=line.axis.d+(id==='117'?15.23:55.713)*north
  const count=id==='117'?7:4
  const pitch=3.048,a=middle-count*pitch/2,z=middle+count*pitch/2,half=3.892
  ctx.openings.push({a,z,l:x-half,r:x+half,opening:'up'})
  b.ownSign(pane)
  if(!b.kit.has(pane))b.kit.set(pane,new MeshBasicMaterial())
  const key=wash+north
  b.ownSign(key)
  if(!b.kit.has(key)){
    const map=b.kit.keep(canvasMap(224,416,(p,w,h)=>{
      p.clearRect(0,0,w,h)
      for(let i=0;i<2;i++)for(let j=0;j<4;j++){
        const g=p.createRadialGradient(69+i*86,55+j*102,0,69+i*86,55+j*102,82)
        g.addColorStop(0,'#e3ecffa3');g.addColorStop(.63,'#bcccf78c');g.addColorStop(1,'#bcccf700')
        p.fillStyle=g;p.fillRect(i*93,5+j*103,128,113)
      }
      p.fillStyle='#00000082';p.fillRect(108,0,8,h)
      for(let j=1;j<4;j++)p.fillRect(0,j*h/4-6,w,12)
      p.clearRect(0,0,w,3);p.clearRect(0,h-3,w,3);p.clearRect(0,0,4,h);p.clearRect(w-4,0,4,h)
    }))
    b.kit.set(key,new MeshBasicMaterial({map,transparent:true,opacity:.34,
      depthWrite:false,blending:AdditiveBlending}))
  }
  b.face(key,middle,x,-.101,10.364,z-a+2.9,0,0xffffff,-HALF)
  const top=y+1.686
  b.box(pane,middle,x,top,half*2+.11,.089,z-a+.19,0xe8f0fe)
  for(const k of [-1,1]){
    b.box(pane,middle,x+k*half,y+.703,.119,2.017,z-a+.218,0x3b4148)
    b.box(pane,k<0?a:z,x,y+.703,half*2+.19,2.017,.13,0x51555c)
    for(const h of [y+.109,top-.327])
      b.box('column',middle,x+k*(half-.059),h,.19,.184,z-a,iron)
    b.box('column',middle,x+k*1.93,top-.176,.22,.161,z-a,iron)
    // Cable bundles on the sides leave the incoming light clear.
    for(let i=0;i<3;i++)b.pipe('column',a,z,x+k*(half+.096*i),y-.269,.045,iron)
    for(let j=0;j<=count*6;j++){
      const d=a+j*pitch/6
      b.box('column',d,x+k*half/2,top-.173,half,.085,.043,iron)
    }
  }
  b.box('column',middle,x,top-.187,.115,.236,z-a,iron)
  for(let j=0;j<=count;j++){
    const d=a+j*pitch
    for(const h of [y+.14,y+1.397])b.box('column',d,x,h,half*2,.136,.167,iron)
    for(const s of [-1,1]){
      b.box('column',d,x+s*1.93,y+.725,.151,1.565,.192,iron)
      for(const side of [-1,1]){
        b.rod('column',b.coord(d,x+s*1.93,y+.147),b.coord(d,x+s*(1.93+side*1.784),y+1.423),.075,iron,.094)
      }
      b.rod('column',b.coord(d,x+s*1.933,y-.759),b.coord(d,x+s*2.702,y+.136),.058,iron,.097)
      b.rod('steel',b.coord(d,x+s*.116,y+.117),b.coord(d,x+s*.116,y+1.412),.054,iron,.086)
    }
  }
}
