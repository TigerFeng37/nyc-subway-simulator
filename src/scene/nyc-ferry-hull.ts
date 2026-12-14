// IC16019, 26.0 m overall, 8.0 m beam. The two narrow forefeet run
// aft to full transoms. Leave a clear air tunnel between the waterlines.
import {mix} from '../lines.ts'
import {black,blue,deck,part,rail,sides,white,type FerryMesh,type XYZ} from './ferry-mesh.ts'
import {draft,flag,grille,interior,logo,nameplate} from './nyc-ferry-paint.ts'

const hull=[
  // aft from midships, inboard chine, outboard chine, keel, sheer
  [-12.48,3.72,3.93,1.42,2.035],[-12.32,3.68,3.93,.53,2.034],
  [-12.24,3.65,3.93,0,2.031],[-12.08,3.54,3.93,-.54,2.026],
  [-11.45,3.33,3.93,-.89,2.006],[-10.1,2.98,3.93,-1.16,1.974],
  [-8.1,2.54,3.93,-1.35,1.931],[-5,2.21,3.93,-1.47,1.878],
  [-1,2.048,3.93,-1.49,1.847],[3,2.03,3.93,-1.45,1.836],
  [7,2.044,3.93,-1.35,1.83],[10.8,2.10,3.93,-.91,1.83],
  [11.66,2.15,3.93,0,1.83],[11.94,2.16,3.93,.35,1.83],[12.81,2.23,3.93,.58,1.83]
]

function catamaran(g:FerryMesh){
  for(const s of sides){
    const rows=hull.map(([z,inside,outside,keel,top]):XYZ[]=>{
      const pt=(x:number,y:number):XYZ=>[s*x,y,z]
      const water=Math.max(.31,keel+.04)
      return [pt(outside,top-.066),pt(outside,water),pt(outside-.035,Math.max(keel,.27)),
        pt(outside-.064,keel+.014),pt((inside+outside)/2,keel),pt(inside,keel+.021),
        pt(inside,Math.max(keel+.04,.51)),pt(inside,top-.13)]
    })
    g.strip(rows.map(r=>r.slice(0,2)),blue)
    g.strip(rows.map(r=>r.slice(1,4)),0x363f47)
    g.strip(rows.map(r=>r.slice(3,6)),0x212b31)
    g.strip(rows.map(r=>r.slice(5)),0x202c3f)
    for(const r of [rows[0],rows.at(-1)!])g.quad(r[0],r[3],r[5],r[7],blue)
    const list=hull.map(([z,,,,y]):XYZ[]=>[[s*3.89,y-.16,z],[s*3.987,y-.12,z],
      [s*3.987,y-.028,z],[s*3.924,y,z],[s*3.76,y,z]])
    g.strip(list,rail,part.metal)
    g.box(s*3.959,.645,6.54,.08,.118,12.34,rail,part.metal)
    g.tube([s*3.947,.405,-12.26],[s*3.947,.42,-4.71],.053,rail)
    for(const z of [-11.43,11.13])g.flank(s*3.927,z,.161,.165,.42,0xffffff,0,draft)
    // Deck skirting, mooring cleats and rectangular dock fenders.
    for(const z of [-10.91,-9.38,-7.94,9.42,10.97]){
      const top=z<0?1.98:1.83
      g.box(s*3.88,top+.049,z,.147,.13,.593,0x44494b)
      g.tube([s*3.88,top+.109,z-.282],[s*3.88,top+.109,z+.282],.044)
    }
    for(const z of [-10.71,-9.56,11.67]){
      const y=z<0?2:1.83
      g.box(s*3.34,y+.078,z,.263,.155,.345,0x525960)
      g.tube([s*3.34,y+.163,z-.258],[s*3.34,y+.163,z+.258],.058)
    }
    // Twin propulsion legs are below the opaque water on both reaches.
    g.tube([s*2.99,-1.09,7.01],[s*2.99,-1.65,11.57],.084,0x343b42)
    g.plate(s*2.99,.122,[[11.58,-.28],[12.07,-.18],[12.38,-1.9],[11.82,-1.9]],0x2d373e)
  }
  g.strip(hull.map(([z,,,,y])=>[[-3.92,y,z],[3.92,y,z]]),deck)
  // The underwing rises at the bow to the curved boarding platform.
  const tunnel:[number,number][]=[[-12.49,1.61],[-11.25,1.315],[-8,.997],[-3,.884],
    [7,.937],[11.46,1.103],[12.81,1.156]]
  g.strip(tunnel.map(([z,y])=>[[-3.82,y,z],[3.82,y,z]]),0x2c343d)
  for(const s of sides){
    const arc=Array.from({length:17},(_,i):XYZ[]=>{
      const x=i*.5-4,z=s*(13-(s<0?.74:.21)*(x/4)**2),y=s<0?2.036:1.831
      return [[x,y,s*12.22],[x,y,z],[x,y-.27,z],[x,y-.31,z-.042*s],[x,y-.31,s*12.2]]
    })
    g.strip(arc.map(r=>r.slice(0,2)),deck)
    g.strip(arc.map(r=>r.slice(1)),s<0?black:0x3a4751)
  }
  g.end(12.804,0,1.374,7.666,.432,blue)
  g.end(-12.475,0,1.677,7.77,.144,0x373d43)
  for(const k of sides)g.box(k*3.949,1.889,-11.965,.102,.281,.884,black)
}

// Profiles for the white sheer and the two tapered ends of the glazed
// ribbon. The last metres ahead of the cabin are open to the foredeck.
const profile=[
  // z, base, lower window, upper window, bulwark cap
  [-12.31,2.029,2.07,2.082,2.133],[-11.5,2.006,2.55,2.57,2.893],
  [-10.36,1.99,2.894,2.902,3.374],[-9.92,1.97,2.762,3.046,3.547],
  [-8.7,1.94,2.59,3.38,3.968],[-7.14,1.91,2.487,3.714,4.462],
  [-5.94,1.892,2.414,3.889,4.794],[-4.6,1.86,2.35,4.013,5.082],
  [-3,1.854,2.282,4.115,5.268],[-1.3,1.84,2.249,4.173,5.317],
  [.6,1.82,2.238,4.187,5.32],[2.6,1.82,2.253,4.161,5.32],
  [4.4,1.82,2.298,4.076,5.32],[5.9,1.82,2.36,3.912,5.32],
  [6.74,1.82,2.405,3.769,5.32],[7.42,1.82,2.892,3.55,5.32],
  [8.06,1.82,3.262,3.267,5.32]
]
function at(z:number){
  const i=Math.max(1,profile.findIndex(p=>p[0]>=z)),a=profile[i-1],b=profile[i]
  return a.map((v,j)=>mix(v,b[j],(z-a[0])/(b[0]-a[0])))
}
function saloon(g:FerryMesh,s:number){
  const x=s*3.806
  for(const [a,b] of [[1,2],[3,4]]){
    const strip=profile.map(p=>[[x,p[a],p[0]],[x,p[b],p[0]]] as XYZ[])
    g.strip(strip,white)
    g.strip(strip.map(row=>row.map(([u,y,z])=>[u-s*.116,y,z])),0xd3d8d8)
    for(const edge of [0,1])g.strip(strip.map(row=>{
      const [u,y,z]=row[edge]
      return [[u,y,z],[u-s*.116,y,z]]
    }),0xb8bfc2)
  }
  const fill=profile.map(([z,,a,b]):XYZ[]=>[[x-s*.033,a,z],[x-s*.033,b,z]])
  g.strip(fill.slice(0,3),white)
  g.strip(fill.slice(5),black)
  // Sills, individual rounded glass panels, and actual posts along the
  // length of the saloon. End panes follow the cut of the aluminium.
  const cuts=[-7.12,-5.98,-4.76,-3.53,-2.31,-1.08,.15,1.38,2.61,3.84,5.07,6.29,7.32]
  for(let i=0;i<cuts.length-1;i++){
    const start=cuts[i],end=cuts[i+1]
    const pane=Array.from({length:13},(_,j)=>{
      const t=mix(.018,.982,j/12)
      const z=mix(start,end,t),[,,bottom,top]=at(z)
      const inset=j===0||j===12?.046:0
      return [[x-s*.019,bottom+.071+inset,z],[x-s*.019,top-.082-inset,z]] as XYZ[]
    })
    const [u,v,w,h]=interior
    g.strip(pane,0xffffff,part.glazing,[u+w*i/12,v,w/12,h])
  }
  for(let i=2;i<profile.length-1;i++){
    const [z,,,a]=profile[i],[u,,,b]=profile[i+1]
    g.tube([x,a,z],[x,b,u],.021,0x9aa3aa)
  }
  g.plate(s*3.748,.116,[[8.054,1.822],[10.51,1.822],[10.51,4.44],[9.54,4.44],
    [9.229,4.878],[8.954,5.32],[8.054,5.32]],white)
  g.flank(s*3.818,9.179,3.156,1.53,2.148,0xffffff,0,logo)
  g.flank(s*3.819,-9.01,2.306,1.738,.271,0xffffff,part.name,nameplate)
  g.flank(s*3.822,7.278,4.853,.951,.505,0xffffff,0,flag)
  // Exhaust trunk and the slanted top of the two aft fins.
  g.plate(s*3.409,.784,[[7.682,4.46],[9.51,4.46],[9.109,4.86],
    [9.426,6.903],[8.72,6.903],[7.76,5.33]],white)
  g.flank(s*3.825,8.58,4.819,.754,.451,0xffffff,0,grille)
  g.plate(s*3.414,.817,[[8.687,6.884],[9.46,6.884],[9.49,6.969],[8.73,6.969]],0x515961)
  for(const y of [6.49,6.76]){
    g.tube([s*3.423,y,9.16],[s*3.423,y+.062,9.812],.092,0x495058,part.metal,10)
    g.end(9.815,s*3.423,y+.062,.163,.16,black)
  }
}

export function ferryHull(g:FerryMesh){
  catamaran(g)
  for(const s of sides)saloon(g,s)
  g.box(0,4.344,1.927,7.574,.214,18.135,0xb9c0c2)
  g.floor(4.455,0,1.927,7.461,18.131,deck)
  g.box(0,4.31,11.39,7.596,.162,.82,white)
  g.floor(4.395,0,11.39,7.588,.817,0x969e9f)
  // A dark non-slip strip along the edge of each access platform.
  for(const s of sides){
    g.box(s*3.861,4.303,10.993,.217,.201,1.582,white)
    g.box(s*3.73,4.449,9.533,.078,.103,2.808,white)
  }
}
