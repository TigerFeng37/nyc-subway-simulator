// Original print and digital artwork. The dimensions here are the UV
// atlases, not the size of a single card. Digital slots advance by moving
// the texture origin, so the signs don't upload images every 15 seconds.
import {Sheet} from './ntt-sheet.ts'
import {endDecals} from './end-decals.ts'

export const AD_SECONDS=15
export const mediaSizes={
  end_decals:[1024,1024],
  rider_art_short:[1040,800],rider_art:[1408,608],
  ad_cove_wide:[1472,1408],ad_screen_wide:[1920,1440],
  ad_screen_poster:[1536,1536],ad_screen:[1260,1440]
} as const
export type Media=keyof typeof mediaSizes

// A pair of panoramic car cards. Recompose for the shorter R211 frames
// so the circular sun, train wheels and plants keep their proportions.
function artCard(p:Sheet,w:number,h:number,night:boolean){
  const y0=night?h:0,s=h/300,end=w/s
  const ink=night?'#151f54':'#133f51',sky=night?'#49589c':'#ffbf80'
  const far=night?'#7b76b0':'#f78167',mid=night?'#373775':'#bc565c'
  const water=night?'#14708c':'#4eb8b4',light=night?'#ffe58a':'#fff1ba'
  const coral=night?'#ed6672':'#f15242'
  const rect=(x:number,y:number,a:number,b:number,c:string)=>p.box(x*s,y0+y*s,a*s,b*s,c)
  const dot=(x:number,y:number,r:number,c:string)=>p.dot(x*s,y0+y*s,r*s,c)
  const line=(xy:number[],color:string,width:number)=>p.line(xy.map((v,i)=>s*v+(i%2?y0:0)),color,s*width)
  rect(0,0,end,300,sky)
  const sun=end*.7
  dot(sun,94,73,light)
  if(night){
    dot(sun+27,80,58,sky)
    for(let i=0;i<68;i++){
      const x=(i*97)%Math.floor(end),y=15+i*61%103
      if(Math.abs(x-sun)>78)dot(x,y,i%4===0?2:1,'#ffe1cd')
    }
  }else for(const [x,y] of [[end*.14,51],[end*.46,64],[end*.83,40]]){
    rect(x-55,y,117,5,light);rect(x-22,y-7,58,10,light);dot(x+6,y-8,10,light)
  }
  // Manhattan waterfront, stepped towers, water tanks and lit windows.
  for(let layer=0;layer<2;layer++){
    const c=layer===0?far:mid
    for(let i=0;i*34<end;i++){
      const x=i*34,t=73+(i*37+layer*13)%78+layer*26
      rect(x,t,35,210-t,c)
      if(i%4===0){rect(x+6,t-10,20,13,c);rect(x+12,t-15,8,8,c)}
      if(i%5===1){
        rect(x+7,t-19,2,20,c);rect(x+19,t-19,2,20,c);rect(x+4,t-21,20,13,c)
        line([x+4,t-22,x+14,t-27,x+24,t-22],c,3)
      }
      if(layer)for(let j=0;j<4;j++)for(let k=0;t+10*k<191;k++)
        if((k*7+j*5+i)%5<2)rect(x+4+7*j,t+5+k*10,3.3,5,light)
    }
  }
  const spire=end*.39
  for(let i=0;i<5;i++)rect(spire-31+6*i,113-17*i,62-12*i,97+17*i,ink)
  rect(spire-2,21,4,54,ink)
  for(let i=-1;i<=1;i++)rect(spire+8*i-1,80,2,107,light)
  rect(0,207,end,69,water)
  for(let i=0;i<75;i++){
    const x=6+i*113%(end-42)
    rect(x,212+i*73%53,9+i%27,1+i%3,i%3===0?light:sky)
  }
  // Suspension bridge and a small elevated train in the foreground.
  const span=end*.53,left=end*.13
  for(let i=0;i<2;i++){
    const x=left+span*i
    for(let j=0;j<2;j++)rect(x+29*j-6,75,12,155,ink)
    rect(x-9,79,47,12,ink);rect(x-7,101,44,7,ink)
    for(let j=0;j<2;j++)rect(x+29*j-5,70,10,8,ink)
  }
  for(let i=-7;i<=27;i++){
    const x=left+14+span*i/20
    if(x<2||x>end-2)continue
    const y=84+84*(1-((i-10)/10)**2)
    const height=i<0||i>20?84+11*Math.min(Math.abs(i),Math.abs(20-i)):y
    line([x,height,x,190],ink,1.5)
    if(i<27&&x+span/20<end)line([x,height,x+span/20,
      i<0?height-11:i>=20?height+11:84+84*(1-((i-9)/10)**2)],ink,4)
  }
  rect(0,187,end,11,ink)
  for(let i=0;i<4;i++){
    const x=end*.18+i*101
    rect(x,166,99,21,light);rect(x,183,99,4,coral)
    for(let j=0;j<12;j++)rect(x+3+j*8,170,5,j%4?7:12,ink)
  }
  for(let i=0;i<3;i++){
    const x=end*.77+i*33,y=47+i%2*14
    line([x-10,y-5,x,y,x+9,y-6],ink,2.6)
  }
  // Overlapping banks of dark leaves and warm flowers.
  for(let i=0;i<Math.ceil(end/12);i++){
    const x=8+12*i,y=270-(i*13)%21
    dot(x,y+19,23,i%3===0?mid:ink)
    if(x<end*.15||x>end*.81){
      const ty=y-23-(i*13)%54
      line([x,283,x-6,ty],ink,4)
      for(const side of [-1,1])line([x-3,ty+24,x-4+12*side,ty+13],ink,7)
      for(let j=0;j<6;j++)dot(x-6+8*Math.cos(j*1.047),ty+8*Math.sin(j*1.047),6,coral)
      dot(x-6,ty,5,light)
    }
  }
  rect(0,269,end,31,ink)
  p.text(night?'Last light on the East River':'First crossing',s*17,y0+285*s,13*s,245*s,light,600,true)
  p.text('MTA Arts & Design',w-98*s,y0+285*s,13*s,154*s,light,600)
}

// Four fictional campaigns sharing the same artwork at three sizes.
// Leave a clear margin all around for the lip of the printed holder.
const campaigns=[
  ['#073582','#55d5e7','#fff5bd','HARBOR WEEKENDS','An island away.','Take the ferry to the harbor trails.'],
  ['#fdd438','#f27433','#201743','NIGHT AT THE MUSEUM','Stay out late.','Fridays until 10 at the City Museum.'],
  ['#07503d','#7ac899','#ffefaf','BOROUGH FARM STANDS','Picked yesterday.','Find your neighborhood market.'],
  ['#80333b','#f68170','#fff2cf','THE LAST LOCAL','One slow train.','A fast new comedy. Now on stage.']
]
function campaign(p:Sheet,i:number,x:number,y:number,w:number,h:number){
  const [bg,accent,ink,tag,title,copy]=campaigns[i]
  const square=w===h,sz=square?w*.56:h
  const tx=x+(square?.065*w:.124*h),ty=y+(square?h*.54:h*.10)
  const cx=x+(square?w*.5:w-h*.76),cy=y+(square?h*.264:h*.5)
  const a=sz/200
  const disc=(u:number,v:number,r:number,fill:string)=>p.dot(cx+u*a,cy+v*a,r*a,fill)
  const rect=(u:number,v:number,b:number,k:number,fill:string)=>p.box(cx+u*a,cy+v*a,b*a,k*a,fill)
  p.box(x,y,w,h,bg)
  disc(0,0,87,accent)
  if(i===0){
    disc(26,-40,24,ink)
    for(let j=0;j<3;j++)rect(-87+10*j,43+j*10,174-20*j,5,ink)
    rect(-68,17,136,17,bg);rect(-62,26,124,12,bg)
    rect(-55,-13,110,28,ink);rect(-34,-30,72,20,ink)
    for(let j=-4;j<=4;j++)rect(j*11-3,-7,7,11,bg)
    rect(-5,-58,4,35,bg);rect(-5,-57,23,10,'#fc6541')
  }else if(i===1){
    for(let j=-2;j<=2;j++)rect(j*24-7,-17,14,55,ink)
    rect(-72,-29,144,10,ink);rect(-72,40,144,10,ink);rect(-80,52,160,8,ink)
    for(let j=0;j<9;j++)rect(-65+7*j,-32-j*4,130-j*14,5,ink)
    disc(0,-44,8,bg)
  }else if(i===2){
    for(const [u,v,c] of [[-34,12,'#e84939'],[33,21,'#ff903d'],[12,-32,'#ff5a3b']] as const){
      disc(u,v,39,c);disc(u-17,v-9,6,ink)
      for(let j=0;j<3;j++)disc(u-9+j*8,v-33+(j%2)*6,8,bg)
    }
  }else{
    disc(0,-15,55,ink);rect(-55,-16,110,69,ink)
    rect(-47,-21,94,44,bg);rect(-2,-20,4,44,ink)
    disc(0,-43,14,bg)
    for(const side of [-1,1]){
      disc(36*side,37,8,bg);rect(33*side-8,52,16,12,ink)
    }
  }
  const max=square?w*.88:w-h*1.62
  p.text(tag,tx,ty+sz*.093,sz*.111,max,ink,750,true)
  p.text(title,tx,ty+sz*.395,sz*.355,max,ink,800,true)
  p.text(copy,tx,ty+sz*.70,sz*.133,max,ink,530,true)
}

export function mediaArt(key:Media){
  if(key==='end_decals')return endDecals()
  const [w,h]=mediaSizes[key],p=new Sheet()
  if(key==='rider_art'||key==='rider_art_short'){
    artCard(p,w,h/2,false);artCard(p,w,h/2,true)
  }else{
    const cols=key==='ad_screen_poster'?2:1,rows=4/cols
    for(let i=0;i<4;i++)campaign(p,i,(i%cols)*w/cols,Math.floor(i/cols)*h/rows,w/cols,h/rows)
  }
  return p.ops
}

// A fixed printed rider campaign for the SMEE end lockers. This frame is
// independent of the selected line, the destination and the station clock.
export function courtesyPoster(){
  const p=new Sheet(),navy='#122944',paper='#f8eed4',gold='#ffc449'
  p.box(0,0,1024,1024,paper)
  p.box(0,0,1024,344,navy)
  p.text('A little more room',49,99,105,925,paper,750,true)
  p.text('for everyone.',49,228,105,925,gold,750,true)
  for(let i=0;i<3;i++){
    const x=156+352*i
    p.box(x-109,539,218,171,'#8fc1ce')
    p.box(x-116,688,232,41,navy)
    if(i===1)continue
    p.dot(x,448,56,navy)
    p.box(x-74,513,148,169,i===0?'#c7594d':'#188678')
    for(const s of [-1,1]){
      p.box(x+s*38-23,655,46,136,navy)
      p.box(x+s*38-23,776,64,22,navy)
    }
    p.box(x-69,586,138,93,gold)
    p.box(x-54,604,108,8,navy)
  }
  p.text('Your bag fits on your lap.',51,867,61,901,navy,700,true)
  p.text('Leave the seat beside you free for another rider.',53,954,35,832,navy,500,true)
  p.dot(940,948,44,navy)
  p.ops.push(['logo',940,948,40])
  return p.ops
}
