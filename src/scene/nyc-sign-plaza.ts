// Queensboro Plaza as seen from either of its two lines. A change of
// level reverses the direction of service but never swaps the tracks.
// December 2024 platform photographs and sources in Platform-Signage.md.
import {drawBullet} from '../nyc-brand.ts'
import {accessibility,arrow,bullets,center,dot,exitModule,field,lines,panel,textLine,top} from './nyc-sign-graphics.ts'

export const atPlaza=(id:string)=>id==='718'||id==='R09'

// The narrow landing plates sit between the transom and EL479's
// equipment number. They list the other two stops from this level.
export function plazaLanding(title:string){
  return panel((p,w)=>{
    accessibility(p,5.911,center,5.114)
    if(title==='To Manhattan trains & exit'){
      textLine(p,'To Manhattan',12.683,top,w-31.427,4.081)
      bullets(p,'NW7',w-9.262,top+2.583,2.583)
      textLine(p,'& Mezzanine',12.683,top+5.573,w-13.411,4.081)
      return
    }
    const lobby=title==='To both platforms'
    textLine(p,lobby?'To Manhattan':'To Main Street',12.683,top,w-32.101,3)
    bullets(p,lobby?'NW7':'7',w-9.869,top+1.515,1.686)
    textLine(p,lobby?'Astoria Ditmars':'Astoria Ditmars Blvd',12.683,top+3.86,w-28.133,3)
    bullets(p,'NW',w-8.052,top+5.378,1.686)
    textLine(p,lobby?'& Main Street':'& Mezzanine',12.683,top+7.721,w-25.231,3)
    if(lobby)drawBullet(p,'7',w-9.869,top+9.231,1.686)
  })
}

export const linkSubway=panel((p,w)=>{
  textLine(p,'Queensboro Plaza Subway Station',.814,3.822,w-45.38,6.673)
  bullets(p,'NW7',w-26.628,center,4.715,10.541)
  accessibility(p,w-5.536,center,4.37)
})

export const plazaPole=panel((p,w,h)=>{
  lines(p,['Queens-','boro','Plaza'],.42,w-.84,2.88)
  for(const x of [.28,w-.28])for(const y of [.68,h-.52])dot(p,x,y,.113,'#9b9a98')
})

// Plate sizes in feet. Keep the local and diamond 7 side by side, even
// while a particular train on that track is running the other pattern.
export function plazaEdge(seven:boolean,upper:boolean){
  if(seven&&upper)return {feet:10,paint:panel(p=>{
    lines(p,['To Main','Street,','Flushing'],.5,31,3)
    drawBullet(p,'7',37,top+2.65,2.65)
    lines(p,['Local','all times'],40.6,26.3,3.25)
    drawBullet(p,'7X',71,top+2.65,2.65)
    lines(p,['Express','weekday afternoons','and evenings'],75,44.4,3)
  })}
  if(seven)return {feet:8,paint:panel(p=>{
    lines(p,['Manhattan','via 42 St'],.5,35.5,3.7)
    drawBullet(p,'7',41,top+2.75,2.75)
    lines(p,['To 34 St–Hudson Yards','all times'],45,50.5,3)
  })}
  if(upper)return {feet:8,paint:panel(p=>{
    bullets(p,'NW',11,center,4.85,11)
    lines(p,['To Astoria–Ditmars Blvd','via 31 Street'],23,72,4.12)
  })}
  return {feet:12,paint:panel(p=>{
    lines(p,['Manhattan','& Brooklyn'],.5,29.8,3.15)
    drawBullet(p,'N',34,top+2.43,2.43)
    lines(p,['To Coney Island via Manhattan Bridge','Weekdays express, weekends local','Late nights local via Lower Manhattan'],37,55,3)
    drawBullet(p,'W',95.5,top+2.43,2.43)
    lines(p,['Local to Whitehall St','via Lower Manhattan','weekdays only'],99,44.5,3)
  })}
}

// A sign over the descent to the lower island also directs riders
// toward the street. Only the next flight descends to fare control.
export function plazaStair(street:boolean,down:boolean,lookingEast:boolean){
  return panel((p,w)=>{
    arrow(p,6,center,4.95,0,down)
    if(street){
      exitModule(p,12)
      textLine(p,'Queens Plaza',37,top,w-37.5,4.25)
      return
    }
    if(down)exitModule(p,12,20)
    const start=down?33:12.5,slot=(w-start)/2
    for(const j of [0,1]){
      const nw=(j===0)===lookingEast
      const x=start+j*slot
      const title=down?nw?['Manhattan &','Brooklyn']:['Manhattan']:
        nw?['Astoria','Ditmars Blvd']:['Flushing','Main St']
      lines(p,title,x,slot-.75,2.8)
      bullets(p,nw?'NW':'7',x+(nw?4.33:2.04),field+(title.length>1?9.5:6),2.01,4.52)
    }
  })
}

export function plazaSides(upper:boolean,lookingEast:boolean){
  return panel((p,w)=>{
    for(const j of [0,1]){
      const nw=(j===0)===lookingEast
      const x=j?w/2+4:12.35
      const title=upper?nw?['Astoria','Ditmars Blvd']:['Flushing','Main St']:
        nw?['Manhattan &','Brooklyn']:['Manhattan']
      arrow(p,j?w-6:6,center,4.91,j?1:-1)
      lines(p,title,x,w/2-16.1,2.84)
      bullets(p,nw?'NW':'7',x+(nw?4.33:2.04),field+(title.length>1?9.5:6),2.01,4.52)
    }
  })
}

export function plazaBoarding(seven:boolean){
  return panel((p,w)=>{
    p.fillStyle='#16428a';p.fillRect(0,field,w,12)
    accessibility(p,5.8,center,5)
    const end=seven?w-8.7:w-14.7
    textLine(p,'Boarding Area',12,top+.47,end-12.5,6.44)
    bullets(p,seven?'7':'NW',(w+end)/2,center,3.07,6.5)
  })
}

export const plazaLift=panel(p=>{
  arrow(p,6,center,5)
  accessibility(p,17,center,4.9)
  // White lift square, opposing arrows above the car and two occupants.
  p.fillStyle='#fffefa';p.fillRect(23.7,center-5,10,10)
  for(const x of [27.35,30.11]){
    arrow(p,x,center-3.19,1.27,0,x>29,'#111213')
    dot(p,x,center-.22,.82,'#111213')
    p.fillStyle='#111213';p.fillRect(x-.95,center+.78,1.9,2.83)
  }
})
