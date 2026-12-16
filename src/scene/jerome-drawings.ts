// Original neighborhood vignettes. The horizon, garden and red stream
// pass from one light to the next along the 167 Street eastern arcade.
import {type Studio,gold,sun,red,pink,violet,sea,blue,night,snow,leaf,fir,lead} from './jerome-facets.ts'

export function gardens(g:Studio,i:number){
  const {poly,rect,oval,stem,fade,bird,blossom,building,rng}=g
  fade('#3faee8','#fff7bb')
  oval(sun,75+129*(i%2),64,39)
  for(let j=0;j<5;j++)building(j*64,63+Math.round(38*rng()),65,[red,'#c87f46',gold,'#8e6755'][j%4])
  poly(fir,-4,171,53,122,152,132,231,98,302,171,302,307,-4,307)
  poly(leaf,-4,204,82,137,201,181,256,166,304,204,306,306,-4,306)
  const bend=i%2?-1:1
  stem(red,14,-7,58,49,58+18*bend,112,58+25*bend,178,58+17*bend,249,58-19*bend,307,58)
  stem('#945732',14,-14,226,46,204,112,224,177,209,234,214,312,226)
  for(let j=0;j<17;j++){
    const v=21+rng()*79,u=j%2?3+rng()*43:256+rng()*49
    oval([fir,leaf,'#b6dd48'][j%3],u,199-v,22,10,rng()*3)
    oval(j%2?fir:leaf,10+rng()*280,222+rng()*69,25,10,-rng()*2)
  }
  if(i===0||i===10){
    const c=i===0?snow:'#e6a354'
    stem(c,17,130,221,76,223,44,197,59,172)
    oval(c,137,193,58,66,-.2)
    for(const k of [-1,1]){
      oval(c,177+19*k,242,23,10)
      oval(c,174+16*k,205,16,42)
      const x=181+39*k
      if(i===0)oval('#925739',x,142,18,44,-k*.38)
      else poly(c,x-23,108,x,67,x+23,113)
    }
    oval(c,181,135,47,45)
    for(const k of [-1,1])oval(lead,181+17*k,126,5,7)
    oval(snow,186,152,25,17);oval(lead,186,144,11,7)
    stem(red,8,147,176,176,189,202,181)
    oval(gold,181,192,9)
  }else if(i===1||i===7){
    bird(137,139,i===1?'#b17742':blue)
    if(i===1){
      for(const x of [119,155,191])oval(snow,x,189,17,24,.22)
      for(let n=0;n<5;n++)stem(n%2?'#9b5826':'#dbc379',5,72+n*6,196+n*5,135,205+n*6,231-n*6,192+n*5)
    }
  }else if(i===2||i===11){
    oval(i===2?'#ed7224':snow,148,171,81)
    for(const s of [-1,1]){
      const c=i===2?lead:red
      stem(c,2,148+s*48,113,148+s*25,144,148+s*27,169,148+s*54,208)
      if(i===11)for(let j=0;j<6;j++){
        const x=148+s*(28+Math.pow(j-2.35,2)*3)
        stem(red,1,x-3,123+j*14,x+6,131+j*14)
      }
    }
    if(i===2){
      stem(lead,2,130,92,172,249)
      stem(lead,2,70,186,103,176,177,154,225,150)
    }
  }else if(i===3){
    rect(blue,35,124,226,84)
    rect(snow,36,122,224,55)
    rect(sun,35,117,224,11)
    for(let j=0;j<6;j++)rect(sea,43+j*36,134,28,33)
    for(const x of [74,221]){oval(lead,x,211,21);oval(snow,x,211,11)}
    rect(snow,107,183,59,16)
  }else if(i===4||i===9){
    for(const s of [-1,1]){
      const x=147+s*44,c=i===4?violet:red
      oval(c,x,126,62,31,-s*.61)
      oval(gold,x,127,33,18,-s*.61)
      oval(pink,x,176,36,28,s*.78)
      oval(snow,x,174,14)
      stem(lead,2,147,121,147+s*27,85)
    }
    oval(lead,147,144,7,44)
    blossom(123,229,14)
  }else if(i===5){
    oval(snow,211,164,39,30)
    oval(fir,211,164,25,16)
    oval(snow,145,214,88,12)
    poly(blue,69,127,210,127,187,210,111,210)
    oval(snow,140,127,70,18);oval('#693921',140,128,56,12)
    for(const x of [116,157])stem(snow,5,x,124,x-9,105,x+12,91,x+7,76)
    poly(red,140,188,111,165,121,150,141,156,161,151,168,166)
  }else if(i===6){
    building(71,105,157,red,34)
    rect('#432d76',133,233,41,67)
    for(let j=0;j<3;j++){
      rect(lead,68,135+j*35,87,4)
      stem(lead,2,71,134+j*35,150,172+j*35)
    }
  }else{
    poly(snow,65,147,163,103,175,133,201,157,261,177,258,208,74,206)
    poly(red,65,147,94,133,131,173,166,168,231,171,253,189,71,189)
    for(let j=0;j<4;j++)stem(blue,4,153+10*j,112+j*11,137+10*j,139+j*9)
  }
  blossom(46,257,11);blossom(243,241,9)
}

export function lights(g:Studio,i:number){
  const {poly,rect,oval,stem,fade,bird,building,blossom}=g
  const palette=[gold,pink,leaf,violet,sea,red,snow,blue]
  fade(i%3===1?blue:sun,i%2?fir:night)
  if(i===0||i===5){
    for(let n=6;n>0;n--)oval(palette[(n+i)%8],150,150,22*n)
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8
      oval(palette[(i+j)%8],150+103*Math.cos(a),150+103*Math.sin(a),20,11,a+.47)
    }
    if(i===0){
      poly(red,150,43,213,76,136,110,202,154,149,213,88,166,151,161,91,103)
      for(const x of [122,172]){oval(sun,x,130,19);oval(lead,x,134,8)}
      poly(gold,126,152,164,152,149,174)
    }else{
      oval(snow,150,150,62)
      stem('#703918',14,150,211,149,166,127,134)
      stem('#703918',8,149,163,171,129)
      for(const s of [-1,1])oval(leaf,149+s*23,129,14,29,.6*s)
    }
  }else if(i===1){
    poly(night,0,300,0,205,300,210,300,300)
    for(let j=0;j<23;j++){
      const t=j*.273
      const r=j%2?167:111
      stem([sea,fir,night][j%3],14,150,152,150+Math.cos(t)*r,152+Math.sin(t)*r)
    }
    oval('#a4ffff',150,155,72)
    poly(blue,159,81,143,142,188,178,121,265,152,182,120,146)
  }else if(i===2||i===3){
    if(i===2)bird(135,135,gold)
    else{
      poly(violet,50,168,91,97,201,104,267,70,231,153,268,221,172,194,83,205)
      oval(snow,96,137,20);oval(lead,91,140,9)
      for(let j=0;j<7;j++)oval(palette[j],137+(j%3)*29,121+Math.floor(j/3)*30,16)
    }
    for(const x of [58,151,240])blossom(x,235,18)
  }else if(i===4){
    for(let y=0;y<6;y++)for(let x=0;x<6;x++){
      const n=6*y+x
      rect(palette[(x+y*3)%8],x*50,y*50,50,50)
      oval(palette[(n+5)%8],x*50+25,y*50+25,16)
    }
  }else if(i===6||i===7){
    fade('#a9e1ff',snow)
    const palm=i===7
    stem('#ad6037',23,palm?118:0,300,142,224,144,palm?112:179)
    if(palm){
      for(let n=0;n<7;n++){
        const t=n*.897
        oval(n%2?leaf:fir,145+61*Math.cos(t),111+52*Math.sin(t),70,19,t)
      }
      for(let j=0;j<3;j++)oval(gold,124+j*19,123+j*8,12,16)
    }else{
      oval(fir,87,171,40,99,-.624)
      oval(leaf,202,122,34,111,.625)
      stem(sun,4,141,196,247,61)
    }
  }else if(i===8||i===9){
    fade(i===8?violet:'#99e9fc',gold)
    for(let n=4;n>=0;n--)oval(palette[n+i-8],151,150,62+n*20,65+n*19,n*.22)
    if(i===8){building(87,117,124,blue);poly(red,71,114,141,54,231,117)}
    else bird(141,149,red)
  }else if(i===10){
    fade(blue,sea)
    oval(gold,155,93,58)
    for(let n=0;n<8;n++)stem([snow,blue,sea][n%3],14,0,137+n*16,93,149+n*16,234,139+n*16,300,151+n*16)
    for(let j=0;j<5;j++)building(60*j,233+(j%3)*16,60,red)
  }else{
    fade(pink,violet)
    poly(night,0,300,0,271,300,48,300,300)
    for(let n=0;n<14;n++)oval(gold,(n*61)%300,(n*137)%300,6)
    poly(sea,25,208,97,138,118,76,141,103,224,59,260,104,197,105,158,132,234,225,151,197,113,164)
    oval(snow,222,84,10)
  }
}
