import type {BayContext} from './nyc-bay.ts'
import type {Axis} from './outdoor-frame.ts'
import {concourse,enclosedHall,stationBooth} from './outdoor-concourse.ts'
import {gateLine} from './outdoor-vestibule.ts'
import {controlEntry,gateArrow,plate,transferFace} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {vendor} from './jerome-steel.ts'
import {enclosure} from './wpr-street.ts'
import {wprTrain,spruce} from './wpr-plan.ts'
import {east,hoists,gate,front,baseWidth,exit,upper,half,entrance,streetCut} from './wpr-gun-hill.ts'

const iron=0x224348,gray=0x93897a,teal=0x49706c

function wall(a:Axis,w:number){
  const {box}=a,n=Math.ceil(w/1.762),glass=0x92b5b0
  box('paint',0,0,.61,w,1.222,.173,teal)
  box('glass',0,0,3.853,w,5.285,.108,glass)
  box('column',0,0,7.378,w,1.764,.129,iron)
  box('paint',0,0,8.661,w,.947,.162,0x995938)
  for(let i=0;i<=n;i++)box('column',0,w*(i/n-.5),4.178,.121,8.361,.281,iron)
  for(let j=0;j<7;j++)box('column',0,0,1.171+j*.897,w,.106,.225,teal)
  for(let t=0;t<12;t++)box('steel',0,0,6.642+t*.133,w,.066,.244,teal)
  for(let i=0;i<n;i+=4){
    const x=((i+.5)/n-.5)*w
    box('glass',0,x,3.82,w/n,5.379,.195,0xb5cac3)
    for(let j=-3;j<=3;j++)box('chrome',0,x+w*j/(8*n),3.814,.035,5.341,.207,0xa5b0a4)
    for(let j=0;j<21;j++)box('chrome',0,x,1.34+j*.244,w/n,.032,.209,0xa5b0a4)
  }
}

function interior(ctx:BayContext){
  const {b}=ctx
  const {along,out,h,rect}=concourse(ctx,entrance)
  const rear=7.71,len=rear-front,w=baseWidth
  const {a,z,l,r}=rect(front,rear,-w,w)
  b.sweep('cement',a,z,[[l,h-.817],[l,h-.038],[r,h-.038],[r,h-.817]],gray,1.529)
  b.sweep('granite',a,z,[[l,h],[r,h]],0xaba596,1.38)
  for(const s of [-1,1]){
    wall(out((front+rear)/2,s*w,s),len)
    wall(along(s>0?rear:front,0,s),w*2)
  }
  const top=entrance-upper-.531
  const lid=along((front-43.937)/2,0)
  lid.box('paint',0,0,top,w*2,.335,-43.937-front,0x9d8568)
  for(const d of [front+2.172,gate+1.637,-37.778,-31.627,3.138]){
    for(const x of [-6.941,0,6.941]){
      const a=along(d,x)
      a.box('column',0,0,(top+4.486)/2,.055,top-4.437,.059,iron)
      a.box('steel',0,0,4.508,1.113,.176,1.123,0x918376)
      for(const t of [-.337,.337])for(const u of [-.337,.337])
        a.box('lamp',t,u,4.326,.313,.262,.316,0xffefca)
    }
  }
  const row=along(gate,0,-1)
  gateLine(row,0,0,2*w,4,controlEntry(b,'25'),gateArrow(b,exit,0,true))
  stationBooth(row,2.399,5.123,teal)
  for(let i=0;i<2;i++)vendor(row,5.392,-5.22+i*1.053)
  for(const s of [-1,1]){
    const a=along(front+.173,s*4.936)
    for(const j of [-1,0,1]){
      a.box('glass',0,j*1.046,1.431,.949,2.228,.171,0x8cb7ae)
      a.box('column',0,j*1.046+.49,1.281,.128,2.581,.187,spruce)
      a.box('steel',.117,j*1.046,1.153,.934,.073,.171,0xaba69a)
    }
    a.box('paint',0,0,2.731,3.224,.361,.343,teal)
  }
  for(const {d,s,code} of hoists){
    const a=concourse(ctx,0).along(d,east*s)
    enclosure(a,entrance,1,wayfinding(b,wprTrain('208',s),'25',code),
      gateArrow(b,exit,0,true))
    const arrows=along(d+3.771,east*s,-1)
    const name=wprTrain('208',s)
    const key=plate(b,'gun-hill-'+name,1152,201,transferFace(name,'25'))
    arrows.box('rubber',0,0,2.811,2.941,.578,.131,0x151b1a)
    arrows.sign(key,-.076,0,2.811,2.841,.493,-1)
    for(const k of [-1,1])arrows.box('column',0,k*.951,5.761,.038,5.485,.039,iron)
  }
}

function landing(ctx:BayContext){
  const {along}=concourse(ctx,half)
  const d=-10.287,w=2.102,length=4.819
  const p=along(d,-1.252)
  p.box('granite',0,0,-.142,w,.284,length+.133,0xa39b8e)
  for(const side of [-1,1]){
    p.box('column',0,side*w/2,-.286,.158,.304,length+.173,teal)
    p.box('glass',0,side*w/2,.564,.069,1.066,length,0x9cbcb9)
    p.box('chrome',0,side*w/2,1.086,.067,.078,length+.055,0xb2aca4)
    for(const j of [-1,0,1])p.box('column',j*length/2,side*w/2,.458,.084,1.402,.116,teal)
    for(const j of [-1,1])p.box('steel',j*length*.438,side*w/2,1.416,.079,3.217,.103,teal)
  }
  p.box('lamp',0,0,2.644,.109,.056,length-.289,0xfff4dd)
  for(const u of [-1,1])p.box('column',u*1.582,0,2.793,.037,.279,.029,iron)
}

export function gunHouse(ctx:BayContext){
  interior(ctx)
  landing(ctx)
  const cuts=streetCut(ctx.b).concat(ctx.openings.filter(q=>q.opening==='both'))
  enclosedHall(ctx,upper,{start:-43.937,end:24.576,left:-8.347,right:8.347,
    door:[],color:teal,pane:0x99bdc1,base:0xc6c4ad},cuts)
  const {out,along}=concourse(ctx,upper)
  for(const s of [-1,1]){
    const side=out(5.118,s*1.871,s)
    const key=wayfinding(ctx.b,wprTrain('208',s),'25')
    side.box('rubber',0,0,2.221,2.586,.431,.131,0x18191a)
    side.sign(key,-.078,0,2.227,2.527,.398,-1)
    side.sign(wayfinding(ctx.b,wprTrain('208',-s),'25'),.078,0,2.227,2.527,.398,1)
    for(const j of [-1,1])side.box('column',0,j*.904,2.526,.042,.259,.042,iron)
  }
  const lower=along(-29.672,0,1)
  lower.box('rubber',0,0,2.226,3.179,.429,.169,0x23272a)
  lower.sign(wayfinding(ctx.b,'Trains','25'),-.093,0,2.226,3.086,.391,-1)
}
