// The former N.Y. Central connection continues east past the 4.
// Its far end turns south over the 2/5, serving both side platforms.
import {HALF,type Batch} from './geometry.ts'
import {position,street,type Layout,type Line,type Flight} from './hub-plan.ts'
import {blade,box,line,room,run,skin,strip,type XY} from './hub-room.ts'
import {cuts} from './paid-wells.ts'
import {ceramic} from './irt-surfaces.ts'
import {fareControl} from './fare-control.ts'
import {gateArrow,plate,towardTransfer,transferFace} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {arrow,bullets,enamel,label} from './nyc-sign-graphics.ts'
import {jeromeTrim,riverPanel,tablet} from './hostos-finish.ts'
import {axisFor,bridge,ceiling,corner,depth,shafts,transfer,width} from './hostos-plan.ts'

const east=street(transfer)
const wall=0xf5efe3,ink=0x202426,steel=0xbcbcb6
const start=7.73,end=78.96,south=31.29,north=35.42,mid=(north+south)/2
const west=-11.55,far=37.72
const up='241 St & Dyre Av',down='Manhattan & Brooklyn'
const remote=(line:Line,q:Flight)=>position(line.axis,(q.o.a+q.o.z)/2,(q.o.l+q.o.r)/2).u>end

// Walk the perimeter counterclockwise. The interior is at negative
// local x, with the running-bond field continuing under the mosaic.
function tiles(state:Layout,b:Batch,a:XY,z:XY,copy?:string,rails=false){
  line(state,b,a,z,transfer,len=>{
    const field=ceramic(b,'subway')
    b.sweep(field,0,len,[[0,0,.61],[0,1.537,1.088],[0,ceiling,.743]],wall,1.2192)
    b.box('base',len/2,-.021,.074,.051,.149,len,0x514b43)
    const n=Math.max(1,Math.round(len/1.829)),pitch=len/n
    const trim=jeromeTrim(b)
    for(let i=0;i<n;i++)b.face(trim,(i+.5)*pitch,-.013,2.272,pitch+.001,.224,-HALF,0xd6c2a1)
    if(copy){
      const w=Math.min(copy.includes('|')?4.166:3.128,len-.14)
      b.face(tablet(b,copy),len*.5,-.022,copy.includes('|')?2.02:2.194,w,copy.includes('|')?.769:.435,-HALF)
    }
    if(!rails||len<.7)return
    b.pipe('chrome',.183,len-.183,-.106,.985,.026,steel)
    const posts=Math.ceil(len/1.691)
    for(let i=0;i<=posts;i++){
      const d=.183+i*(len-.366)/posts
      b.rod('steel',b.coord(d,-.105,.985),b.coord(d,0,.937),.016,steel)
      b.rod('column',b.coord(d,0,.937),b.coord(d,-.017,.937),.047,ink)
    }
  })
}

function direction(b:Batch,title:string,routes:string,side=0,lift=false){
  return plate(b,'hostos-dir-'+[title,routes,side,lift].join('-'),1472,218,transferFace(title,routes,side,false,lift))
}

// The new entrance ends at glass doors beyond the paid area. Keep
// EL100 separate from the two cars connecting the boarding levels.
function streetVestibule(state:Layout,b:Batch){
  const ctx=state.lines.get('222')!.ctx[0]
  const a=10.57,z=18.91,d=(a+z)/2,back=west-6.12
  state.rooms.push(box(bridge,a,z,west-.89,west+.73))
  state.blocks.push(box(bridge,a,z,west-1.86,west-.83))
  run(state,b,bridge,()=>{
    fareControl({...ctx,b,f:0,y:ceiling},{a,z,x:west,s:1,street:corner,
      lift:'EL100',upper:true,lanes:3,levelExit:true,openRear:true})
    b.sweep(ceramic(b,'subway'),a,z,[[back,0,.67],[back,1.741,1.31],[back,ceiling,.954]],0xf8f9f7,1.2192)
    for(const [y,h] of [[.059,.118],[1.128,.166]]){
      b.box('rubber',d,back+.017,y,.027,h,z-a,ink)
      for(const u of [a+.07,z-.07])b.box('rubber',u,back+1.412,y,2.824,h,.031,ink)
    }
    // Black framed, glazed fire doors. Short stainless push bars
    // continue around to a low guard on the street side.
    const x=back+2.59
    for(let j=0;j<=8;j++){
      const v=a+j*(z-a)/8
      b.box('column',v,x,ceiling/2,.091,ceiling,.073,ink)
      if(!j)continue
      const u=v-(z-a)/16
      b.box('glass',u,x,1.208,.047,2.314,.98,0xbad1d2)
      for(const h of [.082,2.253])b.box('column',u,x,h,.103,.139,1.041,ink)
      if(j<=3||j>=6)continue
      for(const k of [-1,1])b.pipe('chrome',u-.432,u+.432,x+k*.104,.988,.026,steel)
    }
    b.box('steel',d,back+.131,1.303,.242,2.606,2.788,steel)
    b.box('rubber',d,back+.268,1.095,.059,2.19,1.419,ink)
    for(const k of [-1,1]){
      b.box('steel',d+k*.343,back+.315,1.078,.049,2.157,.671,0xacaeab)
      b.box('column',d+k*.944,back+.294,1.401,.082,.594,.159,ink)
      b.box('light',d+k*.944,back+.339,1.503,.015,.046,.059,0xfffedd)
    }
    b.face(gateArrow(b,corner,0,true),d,back+.266,2.371,2.634,.386,HALF)
    b.face(wayfinding(b,'To street','','EL100'),d,x+.088,2.449,2.118,.297,HALF)
    b.face(gateArrow(b,corner,0,true),d,west+.127,2.419,2.254,.351,HALF)
    b.box('column',d,west+.083,2.419,.079,.373,2.276,ink)
  })
}

function mosaicAlcove(state:Layout,b:Batch){
  const {v,u}=shafts[0],edge=u-width/2
  state.blocks.push(box(bridge,9,v+3.692,edge-.17,edge))
  run(state,b,bridge,()=>{
    const d=v+1.846
    b.box('base',(9+v+3.692)/2,edge-.092,ceiling/2,.182,ceiling,v+3.692-9,0xbab8aa)
    const tile=ceramic(b,'subway')
    b.sweep(tile,9,v+3.693,[[edge-.192,0,.74],[edge-.192,2.12,1.07],[edge-.192,ceiling,.78]],wall,1.2192)
    b.box('rubber',d,edge+.008,.092,.069,.184,3.69,ink)
    b.face(riverPanel(b),d,edge+.011,1.339,3.677,2.327,HALF)
    strip(b,v+.027,v+3.657,edge+.287,ceiling-.052)
    const x=u+1.63
    b.box('rubber',d,x,2.418,.059,.384,2.532,ink)
    b.face(direction(b,'Woodlawn, 241 St & Dyre Av','425',-1,true),d,x+.037,2.418,2.51,.366,HALF)
    for(const k of [-1,1])b.box('steel',d+k*.919,x,2.705,.048,.238,.052,ink)
  })
}

export function transferHall(state:Layout,b:Batch){
  const {holes,above}=cuts(state,transfer,(l,q)=>!remote(l,q))
  for(const q of shafts)holes.push(box({...axisFor(q),h:transfer},0,depth,-width/2,width/2))
  const outline:XY[]=[
    [west,9],[6.52,9],[6.52,12.061],[far,12.061],[far,18.85],[29.5,18.85],
    [29.5,29.93],[start,29.93],[start,46.9],[-start,46.9],[-start,29.93],[west,29.93]
  ]
  state.rooms.push(box(bridge,9,29.93,west,6.52),box(bridge,12.061,29.93,5.94,29.5),
    box(bridge,12.061,18.85,28.94,far),box(bridge,29.36,46.9,-start,start))
  skin(state,b,outline,transfer,holes)
  skin(state,b,outline,transfer+ceiling,above,true)
  for(let i=0;i<outline.length;i++){
    const a=outline[i],z=outline[(i+1)%outline.length]
    if(i===7){
      tiles(state,b,a,[start,south])
      tiles(state,b,[start,north],z,'UP TOWN TRAINS →')
    }else if(i===11){
      tiles(state,b,a,[west,18.91],'LEX. 4TH AVE. JEROME AVE.|← UP AND DOWNTOWN →')
      tiles(state,b,[west,10.57],z)
    }else tiles(state,b,a,z,i===8?'← DOWN TOWN TRAINS     UP TOWN TRAINS →':
      i===9?'← DOWN-TOWN-TRAINS →|LEXINGTON AVE. AND STREET':undefined)
  }
  streetVestibule(state,b)
  mosaicAlcove(state,b)
  run(state,b,bridge,()=>{
    for(const x of [-9.128,-6.336,-1.438,1.176,6.004,10.26,15.31,20.17,25.12,28.364,33.52]){
      const a=x<6.52?9.31:12.298,z=x>29.5?18.634:Math.abs(x)<start?46.59:29.63
      strip(b,a,z,x,ceiling-.086)
    }
    for(const k of [-1,1]){
      for(const x of [6.75,6.864,6.978])b.pipe('column',13.04,46.9,k*x,ceiling-.077,.033,0x736e65)
      for(const d of [13.23,19.287,25.368,31.42,37.49,43.52]){
        // Stay outside the vertical projection of the Jerome stairs.
        b.box('column',d,k*1.453,ceiling-.072,2.906,.132,.194,0x68655c)
        b.box('steel',d,k*1.453,ceiling-.15,2.906,.034,.278,0x8d857b)
      }
    }
    // A short sightline across from the two cars. The direction shown
    // on each face corresponds to the boarding side at that end.
    blade(b,18.19,0,ceiling,2.832,direction(b,down,'25',0,true),direction(b,up,'25',0,true))
    blade(b,27.951,0,ceiling,2.871,direction(b,'Woodlawn','4',1),gateArrow(b,corner,1,true))
    blade(b,34.342,.322,ceiling,2.986,direction(b,'Manhattan','4',-1),direction(b,'Lower level','25'))
  })
  run(state,b,east,()=>{
    for(const [u,v] of [[10.23,21.16],[16.416,21.16],[22.602,21.16],[28.788,21.16]]){
      b.box('column',u,-v,ceiling-.093,16.94,.167,.141,0x68655c)
      b.box('steel',u,-v,ceiling-.182,16.94,.039,.265,0x706d68)
      state.blocks.push(box(east,u-.214,u+.214,-v-.214,-v+.214))
      b.box('column',u,-v,ceiling/2,.067,ceiling,.327,0x274369)
      for(const s of [-1,1]){
        b.box('column',u+s*.157,-v,ceiling/2,.332,ceiling,.053,0x204572)
        for(let i=0;i<8;i++)b.rivet(u+s*.184,-v-.11,.283+i*.318,0x42658c,0)
      }
      b.box('steel',u,-v,.163,.448,.326,.446,0x544f4a)
    }
    blade(b,-7.118,-14.79,ceiling,2.913,towardTransfer(b,'All trains','245'),gateArrow(b,corner,0,true))
    blade(b,8.621,-18.6,ceiling,2.815,direction(b,up,'25',1),direction(b,'Upper level','4'))
    blade(b,26.881,-23.57,ceiling,2.584,direction(b,down,'25',-1),direction(b,'Upper level','4'))
  })
  return [
    {axis:east,a:west+.7,z:29,lanes:[-19.36,-22.84]},
    {axis:bridge,a:11.24,z:45,lanes:[-.94,.92]}
  ]
}

function oldPassage(state:Layout,b:Batch){
  const q=box(east,start,end,-north,-south)
  room(state,b,q,ceiling,[],[],.841)
  for(const u of [start,end])state.rooms.push(box(east,u-.661,u+.661,-north,-south))
  tiles(state,b,[start,south],[end,south],undefined,true)
  tiles(state,b,[end,north],[start,north],undefined,true)
  run(state,b,east,()=>{
    b.face(tablet(b,'N.Y. CENTRAL LINE'),start+2.093,-south-.029,2.178,3.715,.593,-HALF)
    b.face(tablet(b,'← JEROME AVE. LINE'),end-2.708,-north+.029,2.173,3.618,.577,HALF)
    // Dark timber-coloured cross beams, uncovered conduit and bare,
    // transverse fixtures run across the older, lower-ceilinged tunnel.
    const n=46,step=(end-start)/n
    for(let i=0;i<n;i++){
      const d=start+step*(i+.5)
      b.box('column',d,-mid,ceiling-.154,north-south,.305,.145,0x656058)
      b.box('column',d,-mid,ceiling-.304,north-south,.061,.287,0x544b40)
      if(i%3!==1)continue
      const v=d+.476
      b.box('steel',v,-mid,ceiling-.169,1.612,.183,.369,0x706c62)
      for(const k of [-1,1])b.box('lamp',v+k*.063,-mid,ceiling-.287,1.473,.064,.093,0xffedd4)
      b.face('reflection',v,-mid,ceiling-.321,1.631,.597,0,0xfff3d3,HALF)
    }
    for(const [v,r] of [[south+.173,.04],[north-.433,.091],[north-.62,.05]]){
      b.pipe('column',start,end,-v,ceiling-.337,r,0x70665a)
      for(let u=start+.41;u<end;u+=4.572)b.pipe('steel',u,u+.059,-v,ceiling-.337,r+.012,0x494641)
    }
    const forth=direction(b,'241 St, Dyre Av & Manhattan','25'),back=gateArrow(b,corner,0,false,'4')
    for(const u of [start+.321,end-1.638])blade(b,u,-mid,ceiling-.266,2.978,forth,back)
  })
}

function stairTurn(state:Layout,b:Batch){
  const {holes}=cuts(state,transfer,remote)
  // The passenger turns right at a tiled dead end. Keep the outer
  // returns close to the three stair rails, with a narrow transverse
  // walk across the tracks separating the opposing pair and the single.
  const left=91.322,right=96.291,last=107.224,base=13.296
  const outline:XY[]=[[end,south],[left,south],[left,28.155],[80.442,28.155],
    [80.442,25.594],[left,25.594],[left,base],[last,base],[last,16.432],
    [right,16.432],[right,25.594],[last,25.594],[last,28.155],[right,28.155],
    [right,north],[end,north]]
  state.rooms.push(box(bridge,south,north,end,right),box(bridge,base,north,left,right),
    box(bridge,25.594,28.155,80.442,last),box(bridge,base,16.432,left,last))
  skin(state,b,outline,transfer,holes,false,.885)
  skin(state,b,outline,transfer+ceiling,[],true)
  for(let i=0;i<outline.length-1;i++){
    const a=outline[i],z=outline[i+1]
    const word=i===13?'← DOWN TOWN TRAINS →':undefined
    tiles(state,b,a,z,word,[0,1,5,9,13,14].includes(i))
  }
  run(state,b,east,()=>{
    strip(b,80.571,last-.149,-26.887,ceiling-.105,true)
    strip(b,left+.125,last-.149,-15.06,ceiling-.126,true)
    for(let u=end+.53;u<right;u+=3.048){
      b.box('column',u,-mid,ceiling-.098,north-south,.19,.181,0x666158)
      b.box('lamp',u+.296,-mid,ceiling-.229,1.665,.073,.192,0xffedd2)
    }
    b.face(tablet(b,'← UP TOWN TRAINS'),(left+right)/2,-base-.028,2.143,3.295,.515,-HALF)
    blade(b,89.695,-mid,ceiling,2.923,direction(b,'All trains','25',1),gateArrow(b,corner,0,false,'4'))
  })
  run(state,b,bridge,()=>{
    for(let v=17.024;v<31.29;v+=2.286){
      const u=(left+right)/2
      b.box('column',v,u,ceiling-.113,right-left,.214,.159,0x696056)
      b.box('steel',v,u,ceiling-.233,right-left,.042,.239,0x585245)
      b.box('lamp',v+.602,u,ceiling-.199,1.431,.049,.189,0xfff0d5)
    }
    for(const u of [left+.274,left+.432,right-.149]){
      b.pipe('column',base,north,u,ceiling-.303,.041,0x534e48)
    }
    const both=plate(b,'hostos-manhattan-pair',1152,169,(p,w,h)=>{
      enamel(p,w,h)
      arrow(p,74,94,54,-1.5)
      arrow(p,w-74,94,54,1.5)
      label(p,down,167,94,87,581)
      bullets(p,'25',893,94,55)
    })
    blade(b,29.673,93.793,ceiling,3.243,gateArrow(b,corner,-1,false,'4'),both)
    blade(b,16.958,93.726,ceiling,2.839,direction(b,down,'25'),direction(b,up,'25',-1))
  })
}

export function centralPassage(state:Layout,b:Batch){
  oldPassage(state,b)
  stairTurn(state,b)
  return [{axis:east,a:start+.29,z:94.249,lanes:[-mid-.661,-mid+.661],spacing:24}]
}
