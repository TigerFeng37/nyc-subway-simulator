import {type Coachwork,type Point,alloy,paint,trim,panel as f} from './vehicle-parts.ts'
import {type Profile,mix,sides,span} from './vehicle-profile.ts'
import {stamp} from './vehicle-livery.ts'

const lens=0x303d48,led=0xe3edf5,black=0x151a1e

// Ribbons laid along the bumper curve, following its return into the
// fender. Each control point specifies x / lower edge / upper edge.
type Curve=[number,number,number][]
function lighting(g:Coachwork,p:Profile,k:number){
  const nose=k<0,heavy=p.heavy,wagon=p.wagon
  const {ground,fascia}=p
  const high=p.sill(nose?p.begin:p.stop)
  const y=high-(nose?heavy?.219:wagon?.191:.134:heavy?.222:.177)
  function at(u:number,y:number,d:number):Point{
    const a=fascia(k,u,y,d)
    a[0]+=u*d*.652
    return a
  }
  function strip(s:number,curve:Curve,d:number,c:number,finish=0){
    g.sheet(c,finish,curve.map(([u,lo,hi])=>[at(u*s,lo,d),at(u*s,hi,d)]))
  }
  function inset(a:number,b:number,bottom:number,top:number,d:number,color:number,texture?:number){
    g.sheet(color,0,span(8).map(t=>{
      const u=t*2-1
      return [at(u*a,bottom,d),at(u*b,top,d)]
    }),texture)
  }
  const baseline=ground+.06
  const start=heavy?.537:wagon?.543:p.hatch?.435:.487
  if(nose){
    // Upper and lower intake, surround, slats and recessed licence mount.
    const h=y+(heavy?.144:wagon?.099:.057)
    const l=heavy?y-.298:wagon?y-.168:p.hatch?y-.118:y-.053
    const a=heavy?.49:wagon?.397:p.hatch?.456:.338
    inset(a,start+.018,l-.021,h+.022,.011,heavy||p.hatch?alloy:trim)
    inset(a-.02,start,l,h,.019,trim,stamp.grille)
    if(heavy)for(let i=1;i<5;i++){
      const v=mix(l,h,i/5),r=start-.052+.012*i
      inset(r,r,v-.014,v+.014,.026,alloy)
    }
    else inset(start,start+.023,h-.002,h+.014,.022,alloy)
    const bottom=wagon?.511:heavy?.658:p.hatch?.568:.643,top=wagon?.586:heavy?.655:p.hatch?.623:.471
    inset(bottom+.021,top,baseline,l-.043,.01,0x595e61)
    inset(bottom,top-.023,baseline+.021,l-.061,.016,black,stamp.grille)
    if(p.saloon||p.hatch)for(let i=1;i<=4;i++){
      const v=i/5,r=mix(bottom,top-.035,v)
      const py=mix(baseline+.016,l-.058,v)
      inset(r,r,py-.006,py+.006,.02,trim)
    }
  }else{
    // Plate pocket and lower protective valance.
    inset(.262,.318,y-.303,y-.069,.014,0x373c40)
    inset(.251,.307,y-.291,y-.093,.019,0x818689)
    inset(.364,.38,y-.079,y-.064,.024,alloy)
    inset(.097,.139,y-.095,y-.073,.028,black)
    const bottom=y-.337
    inset(.691,.676,bottom,bottom+.009,.012,0x494d50)
    inset(.691,.692,bottom-.031,bottom-.003,.014,0xc5c5c4)
    inset(.778,.651,ground+.019,ground+.128,.012,trim)
    if(heavy)inset(.783,.79,ground+.083,ground+.162,.021,alloy)
  }
  const plateY=nose?heavy?.498:wagon?.465:.427:y-.191
  const z=fascia(k,0,plateY,.029)[2]
  g.end(0,plateY,z,.342,.179,black)
  g.end(0,plateY,z+.004*k,.305,.152,paint,0,stamp.plates)
  for(const s of sides){
    const band=(curve:Curve,d:number,c:number,finish=0)=>strip(s,curve.map(([u,l,h])=>[u,y+l,y+h]),d,c,finish)
    const reflector=nose?0xea8220:0xb91012
    const corner=nose?p.begin:p.stop
    if(nose){
      const rise=heavy?.057:wagon?.042:.053
      const low=heavy?-.189:wagon?-.092:-.061
      const top=heavy?.144:wagon?.097:.064
      band([[start,-.014,top],[start+.066,low,top+.004],[.79,low+.016,top+.034],
        [.903,low+rise,top+.051],[.956,low+rise+.017,top+.049],
        [.987,.024,top+.049],[1,.043,top+.032]],.013,black)
      band([[start+.063,-.024,top-.01],[.69,-.029,top+.009],[.79,-.016,top+.015],
        [.903,.012,top+.036],[.956,.023,top+.029],[.987,.038,top+.024]],.02,lens)
      // Narrow segmented optics on the saloon, stacked reflectors on
      // work trucks and a hooked signature on the crossover.
      const n=heavy?2:p.saloon?4:3
      for(let i=0;i<n;i++){
        const a=mix(start+.038,.898,i/n),b=mix(start+.038,.898,(i+.921)/n)
        const h=(u:number)=>heavy?.059:mix(.018,.068,(u-start)*2.21)
        const rh=heavy?.054:wagon?.037:.023
        band([[a,h(a)-rh,h(a)+rh],[b,h(b)-rh,h(b)+rh]],.022,0x8192a1,f.chrome)
        band([[a+.005,h(a)-rh*.736,h(a)+rh*.736],[b-.005,h(b)-rh*.736,h(b)+rh*.736]],
          .025,0x495864,f.head)
      }
      if(heavy){
        band([[.587,low+.043,-.014],[.806,low+.05,-.006],[.936,low+.082,.008]],.021,lens)
        band([[.603,low+.055,low+.081],[.807,low+.069,low+.097],[.943,low+.108,low+.144]],.024,led,f.daytime)
        band([[.611,-.063,-.048],[.831,-.039,-.024],[.948,-.019,-.003]],.024,alloy,f.chrome)
      }else if(wagon){
        band([[.609,-.06,-.039],[.798,-.045,-.021],[.856,-.027,-.004],[.888,-.021,.081],
          [.903,.082,.099]],.024,led,f.daytime)
      }else{
        band([[start+.023,-.021,-.01],[start+.086,low+.019,low+.031],[.789,low+.034,low+.05],
          [.897,low+rise+.01,low+rise+.021],[.94,low+rise+.033,low+rise+.046]],.023,led,f.daytime)
      }
      band([[.922,.014,.045],[.956,.028,.064],[.987,.052,.082],[.998,.061,.092]],.021,reflector,f.indicator)
      const a=baseline
      strip(s,[[.664,a+.008,a+.032],[.77,a+.009,a+.134],[.887,a+.029,a+.165],
        [.946,a+.076,a+.175],[.974,a+.151,a+.176]],.012,black)
      strip(s,[[.76,a+.053,a+.077],[.866,a+.073,a+.1],[.916,a+.091,a+.112]],.02,alloy,f.chrome)
      strip(s,[[0,a-.041,a-.016],[.629,a-.042,a-.011],[.903,a-.034,a+.016],[.952,a-.031,a+.038]],.014,trim)
    }else{
      const a=wagon?.392:p.hatch?.489:.356
      const bottom=wagon?-.091:-.066
      if(p.bed){
        band([[.794,-.286,.13],[.896,-.291,.136],[.956,-.284,.137],[.987,-.21,.124]],.009,0x581216)
        band([[.817,-.078,.11],[.909,-.081,.108],[.963,-.068,.107]],.016,reflector,f.tail)
        band([[.823,-.164,-.087],[.917,-.174,-.089],[.965,-.16,-.08]],.017,0xdddbce,f.indicator)
        band([[.821,-.264,-.176],[.927,-.266,-.188],[.964,-.238,-.173]],.017,reflector,f.tail)
      }else{
        band([[a,.012,.091],[a+.065,bottom,.104],[.833,bottom+.01,.116],[.903,bottom,.124],
          [.956,bottom+.009,.133],[.987,bottom+.029,.142],[1,-.016,.141]],.012,0x4f1016)
        band([[a+.013,.047,.068],[.689,.037,.083],[.871,.051,.097],[.956,.067,.108],
          [.987,.075,.12],[1,.084,.115]],.017,reflector,f.tail)
        band([[a+.145,-.039,-.023],[.881,bottom+.022,bottom+.049],[.943,bottom+.026,.076],
          [.987,bottom+.04,.093],[1,.018,.096]],.017,reflector,f.tail)
        band([[a+.098,-.005,.012],[.7,-.012,.018],[.737,-.01,.015]],.021,0xe8ddd0)
        band([[.737,-.006,.018],[.875,-.01,.027],[.943,.007,.05]],.02,0x9f311a,f.indicator)
        band([[.641,-.33,-.313],[.695,-.33,-.319],[.838,-.114,-.109]],.01,0x333638,f.paint)
      }
      const h=ground+.168
      strip(s,[[.722,h,h+.025],[.89,h+.011,h+.043],[.955,h+.019,h+.043]],.016,reflector,f.marker)
    }
    const length=nose?.115:.212
    g.sheet(reflector,f.marker,[0,.45,1].map(t=>{
      const h=y+(nose?.07:.091)+.021*t
      return [p.side(s,corner-k*length*t,h,.011),p.side(s,corner-k*length*t,h+.029*(1-.77*t),.011)]
    }))
  }
}

export function fascia(g:Coachwork,p:Profile){
  lighting(g,p,-1)
  if(!p.truck)lighting(g,p,1)
}
