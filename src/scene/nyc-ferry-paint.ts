import * as T from 'three'
import {canvasMap,type Surfaces} from './materials.ts'
import {random} from './geometry.ts'
import {softenShadowBoundary} from './sun-shadow.ts'
import {atlasHeight,atlasWidth,part as f,type Decal} from './ferry-mesh.ts'
import type {FerryReach} from './nyc-ferry-course.ts'

export const vessels={
  manhattan:['Lunch Box','River Sprinter'],
  williamsburg:['Time Traveler','Bay Hopper'],
  coney:['Cyclone Shark','White Sands']
}
export const logo:Decal=[6,6,380,502],nameplate:Decal=[408,12,512,78]
export const destination:Decal=[953,12,568,91],flag:Decal=[410,219,292,154]
export const draft:Decal=[772,217,89,202],grille:Decal=[959,217,555,202]
export const interior:Decal=[8,528,1520,228]

// Painted from paths and type. The lower strip represents what is visible
// through the saloon glazing, with the actual mullions modelled separately.
export function ferryMarks(reach:FerryReach){
  return canvasMap(atlasWidth,atlasHeight,(p,w,h)=>{
    const paper='#ecefeb',ink='#14223a',cyan='#33a7d6'
    const rect=(c:string,x:number,y:number,a:number,b:number)=>{p.fillStyle=c;p.fillRect(x,y,a,b)}
    const word=(s:string,c:string,x:number,y:number,height:number,width:number,weight=700)=>{
      p.fillStyle=c;p.textBaseline='middle';p.textAlign='center'
      p.font=weight+' '+height+'px Arial, sans-serif'
      p.fillText(s,x,y,width)
    }
    rect(paper,0,0,w,h)
    p.fillStyle=cyan;p.beginPath();p.arc(196,196,181,0,2*Math.PI);p.fill()
    rect(paper,166,54,60,16)
    p.fillStyle=paper;p.beginPath()
    p.moveTo(131,124);p.lineTo(147,87);p.lineTo(245,87);p.lineTo(261,124)
    p.lineTo(196,106);p.closePath();p.fill()
    p.beginPath()
    p.moveTo(83,169);p.lineTo(196,132);p.lineTo(309,169)
    p.lineTo(285,241);p.lineTo(108,241);p.closePath();p.fill()
    for(const y of [244,297]){
      p.beginPath()
      p.moveTo(49,y+22);p.quadraticCurveTo(119,y-22,196,y+22)
      p.quadraticCurveTo(271,y-22,343,y+22)
      p.lineWidth=48;p.strokeStyle=cyan;p.stroke()
      p.lineWidth=23;p.strokeStyle=paper;p.stroke()
    }
    word('NYC',ink,196,452,137,340,1000)
    for(const [i,s] of vessels[reach].entries())word(s.toUpperCase(),ink,664,52+i*100,67,492,800)
    rect('#141716',938,0,598,125)
    word(reach==='coney'?'CONEY ISLAND':'EAST RIVER','#ffa438',1237,63,83,550,800)
    for(let x=943;x<w;x+=6)rect('#21171091',x,0,1.1,120)
    for(let y=0;y<120;y+=6)rect('#21171091',946,y,591,1.1)
    for(let i=0;i<13;i++)rect(i%2?paper:'#aa2635',410,219+i*154/13,292,154/13+.15)
    rect('#1f3b60',410,219,122,83)
    for(let i=0;i<9;i++)for(let j=0;j<6-i%2;j++)rect(paper,417+20*j+10*(i%2),224+8.5*i,4,4)
    rect('#303a43',759,205,116,233)
    for(let i=0;i<3;i++)word(String(6-i),paper,816,248+68*i,62,71)
    rect('#252e37',942,199,594,232)
    for(let i=0;i<14;i++)rect('#68757e',954,215+i*15,568,5)
    const rng=random(16019)
    // Use a continuous ceiling and offset the rows on the far side.
    // Some daylight and reflections remain in the glass after dark.
    const wash=p.createLinearGradient(0,520,0,h)
    for(const [at,tint] of [[0,'#918d84'],[.1,'#e1d9c6'],[.29,'#ada99e'],
      [.72,'#827a69'],[1,'#3a4246']] as const)wash.addColorStop(at,tint)
    p.fillStyle=wash;p.fillRect(0,514,w,h-514)
    for(const y of [536,541,553,575,581])rect('#383b4057',0,y,w,2)
    for(let i=0;i<15;i++){
      const x=i*106-11
      rect('#9c978b',x,582,103,105)
      rect('#534e47',x+6,589,90,77)
      rect('#454651',x+10,592,82,69)
      rect('#696c72',x+10,595,82,4)
      rect('#fffcf0',x,545,99,6)
      rect('#fff7dc',x+8,566,92,3)
      if(i%4===1)rect('#73818a',x+21,595,26,27)
      if(i%4===0)rect('#a2abb0',x+59,608,24,42)
      rect('#484441',x,524,1.7,48)
      for(let j=0;j<2;j++){
        const a=x+53*j
        rect('#41434a',a,648,45,78)
        rect('#5d6570',a+3,646,43,6)
      }
    }
    for(let j=0;j<21;j++){
      const x=j*76-4+rng()*8
      if(rng()>.24){
        const y=648+rng()*29
        p.save();p.translate(x,y)
        p.scale(rng()<.5?-1:1,.94+.17*rng())
        p.rotate(rng()*.28-.105)
        const shirt=['#282b30','#39383a','#494139','#4d5759','#505050'][Math.floor(rng()*5)]
        const hair=rng()<.7?'#242628':'#54504b'
        rect('#765741',-6,6,12,14)
        p.fillStyle=shirt;p.beginPath()
        p.moveTo(-21,92);p.lineTo(-23,35)
        p.quadraticCurveTo(-22,21,-8,17);p.lineTo(5,16)
        p.quadraticCurveTo(19,20,19,34);p.lineTo(30,83);p.closePath();p.fill()
        p.fillStyle='#806552';p.beginPath();p.ellipse(1,0,12,15,0,0,2*Math.PI);p.fill()
        p.beginPath();p.moveTo(11,-3);p.lineTo(15,3);p.lineTo(10,5);p.fill()
        p.fillStyle=hair;p.beginPath()
        p.moveTo(12,-6);p.quadraticCurveTo(11,-18,-3,-16)
        p.bezierCurveTo(-18,-14,-15,3,-10,rng()>.35?12:35)
        p.lineTo(2,8);p.lineTo(6,-5);p.fill()
        p.restore()
      }
      rect('#28303a',x-36,682,17,86)
      rect('#42474f',x-36,682,3,84)
      rect('#343941',x-33,681,13,5)
    }
    for(let i=0;i<9;i++){
      const x=i*185+37
      rect('#606665',x,553,5,204);rect('#b3b2a8',x+2,553,2,204)
    }
  })
}

export const radarZ=-3.86
const varying=`
  varying vec3 shipPanel;
  uniform vec3 voyage;
`
export function ferryPaint(kit:Surfaces,atlas:T.Texture,params:T.Vector3){
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.112,roughness:.316})
  m.name='NYC Ferry • aluminium and glazing'
  m.customProgramCacheKey=()=> 'nyc-ferry'
  m.onBeforeCompile=shader=>{
    shader.uniforms.voyage={value:params}
    shader.uniforms.shipAtlas={value:atlas}
    shader.vertexShader=varying+'attribute float fitting;\n'+shader.vertexShader
      .replace('#include <beginnormal_vertex>',`
        #include <beginnormal_vertex>
        float angle=voyage.x;
        mat2 sweep=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
        if(fitting==${f.scanner}.)objectNormal.xz=sweep*objectNormal.xz;
      `)
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        shipPanel=vec3(uv,fitting);
        if(fitting==${f.name}.)shipPanel.y-=voyage.z*100./${atlasHeight}.;
        if(fitting==${f.scanner}.){
          vec2 axis=vec2(0.,${radarZ});
          transformed.xz=sweep*(position.xz-axis)+axis;
        }
      `)
    shader.fragmentShader=varying+'uniform sampler2D shipAtlas;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        float fixture=floor(.5+shipPanel.z);
        float dark=voyage.y;
        vec3 mark=texture2D(shipAtlas,shipPanel.xy).rgb;
        if(shipPanel.x>=0.)diffuseColor.rgb*=mark;
        if(fixture==${f.glazing}.)diffuseColor.rgb=vec3(.008,.021,.033)+mark*vec3(.013,.026,.036);
      `)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        if(fixture==${f.glazing}.||fixture==${f.bridge}.)roughnessFactor=.092;
        if(fixture==${f.metal}.)roughnessFactor=.228;
        if(fixture==${f.seat}.)roughnessFactor=.78;
      `)
      .replace('#include <metalnessmap_fragment>',`
        #include <metalnessmap_fragment>
        if(fixture==${f.metal}.)metalnessFactor=.71;
        if(fixture==${f.glazing}.||fixture==${f.bridge}.)metalnessFactor=.148;
      `)
      .replace('#include <emissivemap_fragment>',`
        if(fixture==${f.glazing}.)totalEmissiveRadiance=mark*vec3(1.02,.748,.464)*(.011+dark);
        if(fixture==${f.lamp}.)totalEmissiveRadiance=diffuseColor.rgb*(.16+8.1*dark);
        if(fixture==${f.board}.)totalEmissiveRadiance=mark*1.48;
      `)
  }
  softenShadowBoundary(m,kit.structureLight)
  return m
}
