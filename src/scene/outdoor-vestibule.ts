// Components measured from the local floor and the centreline of a
// pedestrian entrance. The axis may cross the railway at any angle.
import {SphereGeometry,Matrix4} from 'three'
import type {Batch} from './geometry.ts'
import {type Axis,member} from './outdoor-frame.ts'
import {center,directions} from './outdoor-members.ts'
import {plate,entranceFace} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'

const green=0x2a554d,dark=0x191c1c,graphite=0x353a3b,chrome=0xa49f96,chromeHi=0xc7c6bb
const milky=0x80a9bc,glass=0x87b2b9
const globe=new SphereGeometry(.183,12,10),hood=new SphereGeometry(.191,12,6,0,2*Math.PI,0,Math.PI/2)
export function globePost(a:Axis,d:number,x:number,h:number,tint=green){
  const {at,b,box}=a
  b.rod('column',at(d,x,h),at(d,x,h+3.03),.064,tint)
  for(const [y,w,t] of [[.166,.192,.33],[.356,.218,.064],[2.862,.166,.125],[2.969,.205,.063]])
    box('paint',d,x,h+y,w,t,w,tint)
  const matrix=new Matrix4().setPosition(at(d,x,h+3.159))
  b.add(globe,'lamp',matrix,0xeef2d8);b.add(hood,'paint',matrix,0x20814c)
}

export function entryBoard(b:Batch,name:string,routes:string,access=false){
  return plate(b,'outdoor-door-'+name+'-'+routes+'-'+access,1392,272,entranceFace(name,routes,access))
}

// A row of tripod gates bounded by two heavier posts. Bars remain clear
// of the route from either platform to the paid side of the mezzanine.
export function gateLine(a:Axis,d:number,x:number,width:number,n:number,title:string,header:string,headerY=2.378){
  const {box,at,sign,b}=a
  const pitch=Math.min(.951,width/(n+.62)),edge=width*.5
  for(let i=0;i<=n;i++){
    const u=x+(i-n/2)*pitch
    box('steel',d,u,.516,.234,1.021,1.228,chrome)
    box('steel',d,u,.112,.289,.206,1.272,chromeHi)
    box('paint',d,u,1.053,.264,.137,1.314,graphite)
    box('steel',d+.382,u,1.287,.152,.528,.188,chrome)
    box('rubber',d+.504,u,1.347,.121,.287,.069,dark)
    box('strip',d+.543,u,1.357,.068,.092,.023,0x23bd7a)
    box('rubber',d-.427,u,1.256,.182,.294,.135,dark)
    box('strip',d-.501,u,1.248,.109,.122,.023,0x6cced6)
    if(i===n)continue
    for(let j=0;j<3;j++){
      const t=2*Math.PI*j/3
      b.rod('steel',at(d,u+.09,.709),at(d+.452*Math.sin(t),u+pitch*.683,.627+.366*Math.cos(t)),.027,chromeHi)
    }
  }
  for(const k of directions){
    const v=x+k*(edge-.091)
    box('paint',d,v,1.208,.155,2.43,.179,green)
    const gap=edge-n*pitch*.5-.051,q=v-k*gap/2
    if(gap<.12)continue
    for(const y of [.14,1.062,2.224])box('paint',d,q,y,gap,.064,.078,green)
    for(let i=.133;i<gap;i+=.123)box('paint',d,v-k*i,1.164,.032,2.135,.036,green)
    if(gap>.819)box('steel',d-.09,q,1.057,gap-.172,.114,.141,chrome)
  }
  const h=headerY
  box('rubber',d,x,h,width,.365,.071,dark)
  sign(title,d+.04,x,h,2.134,.346,1)
  sign(header,d-.04,x,h,2.134,.346,-1)
}

// Contemporary stainless hoistway, with one entrance on each landing.
// In wall-side installations 'front' places the street face to one side.
export function streetLift(a:Axis,d:number,x:number,ground:number,top:number,code:string,title:string,exit:string,front=1,
                            operating=false){
  const {b,box,at,sign}=a,h=top+2.993,shade=0x4f5d5f
  if(!operating)box('cement',d,x,ground+.066,2.641,.142,2.706,chrome)
  box('steel',d,x,h,2.839,.177,2.914,chrome)
  for(const k of directions){
    box('glass',d,x+k*1.217,center(h,ground),.104,h-ground,2.447,milky)
    box('steel',d,x+k*1.099,center(h,ground),.066,h-ground,.087,graphite)
    for(const s of directions)box('steel',d+s*1.229,x+k*1.186,center(h,ground),.154,h-ground,.169,chromeHi)
    for(let u=ground+.181;u<h;u+=1.355)box('steel',d,x+k*1.231,u,.112,.119,2.396,chromeHi)
  }
  for(const s of directions){
    const side=s===front,low=side?ground:top
    const v=d+s*1.245
    if(side)box('glass',v,x,center(h,ground+2.769),2.323,h-ground-2.769,.099,glass)
    else box('glass',v,x,center(top,ground),2.321,top-ground,.094,glass)
    if(operating){
      box('steel',v+s*.082,x,low+.005,1.24,.01,.175,shade)
      box('lamp',v+s*.116,x,low+2.228,1.26,.039,.075,0xfff6e2)
    }else{
      box('steel',d,x,low+.025,2.442,.055,2.664,shade)
      box('lamp',d,x,low+2.22,1.753,.085,1.934,0xfff6e2)
    }
    const under=operating&&side,header=low+(under?2.412:2.558)
    box('steel',v,x,header-.011,2.371,under?.367:.636,.161,chrome)
    box('rubber',v+s*.109,x,header,2.324,under?.343:.499,.072,dark)
    const words=side?title:wayfinding(b,exit,'',code)
    sign(words,v+s*.154,x,header,2.264,under?.321:.467,s)
    for(const k of directions){
      box('steel',v,x+k*.901,low+1.127,.511,2.266,.123,chrome)
      box('steel',v,x+k*.605,low+1.136,.042,2.258,.137,chrome)
      if(operating)continue
      box('glass',v,x+k*.309,low+1.136,.592,2.216,.088,glass)
      box('steel',v,x+k*.023,low+1.136,.032,2.258,.139,chrome)
      box('steel',v,x+k*.313,low+.136,.59,.262,.092,chrome)
      b.rod('steel',at(d,x+k*.947,low+.986),at(d+s*1.1,x+k*.947,low+.986),.029,chromeHi)
    }
    box('rubber',v+s*.089,x-.894,low+1.358,.159,.493,.069,dark)
    box('light',v+s*.134,x-.891,low+1.194,.092,.092,.039,0xffd695)
  }
}

export function streetStair(a:Axis,start:number,end:number,x:number,w:number,top:number,base:number,
                            paint=green,sections=2){
  const {b,box,at}=a,dir=Math.sign(end-start)
  const n=Math.max(2,Math.round((top-base)/(.175*sections)))
  const rise=(top-base)/(n*sections)
  const flat=1.354,length=(Math.abs(end-start)-(sections-1)*flat)/sections,run=length/n
  for(let i=0;i<sections;i++){
    const u=start+dir*i*(length+flat),z=u+dir*length,h=top-i*n*rise,low=h-n*rise
    for(let j=0;j<n;j++){
      const d=u+dir*(j+.5)*run,y=h-(j+1)*rise
      box('cement',d,x,y-.116,w,.219,run+.023,0x999287)
      box('steel',d+dir*(run/2-.021),x,y-.008,w-.125,.025,.048,chromeHi)
      box(j===n-1||j===0?'paint':'base',d+dir*(run/2-.074),x,y+.002,w-.223,.013,.056,j===n-1||j===0?0xf6be18:0x625e52)
    }
    if(i+1<sections)box('cement',z+dir*flat/2,x,low-.131,w,.258,flat+.167,0x968976)
    for(const k of directions){
      const edge=x+k*(w/2-.052)
      member(b,'column',at(u,edge,h-.202),at(z,edge,low-.202),.158,.442,paint)
      for(const y of [.238,.655,1.056]){
        b.rod('steel',at(u,edge,h+y),at(z,edge,low+y),.034,chromeHi)
        if(i+1<sections)b.rod('steel',at(z,edge,low+y),at(z+dir*flat,edge,low+y),.034,chromeHi)
      }
      const count=Math.ceil(length/.134)
      for(let j=0;j<=count;j++){
        const t=j/count,d=u+(z-u)*t,y=h+(low-h)*t
        b.rod('steel',at(d,edge,y-.107),at(d,edge,y+1.056),j%7?.016:.031,chrome)
      }
    }
  }
}
