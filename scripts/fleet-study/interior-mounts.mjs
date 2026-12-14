import {Vector3} from 'three'

// The runtime combines identical inserts into a single draw. Array order
// follows the generator (often all the left, then all the right). Read
// physical quads in car space and present them in walking order.
function inserts(car,name){
  const obj=car.getObjectByName(name)
  if(!obj)return []
  const {index,attributes:{position,normal}}=obj.geometry
  const point=i=>new Vector3().fromBufferAttribute(position,index.getX(i))
  const mounts=[]
  for(let i=0;i<index.count;i+=6){
    const a=point(i),width=a.distanceTo(point(i+1))
    const center=a.lerp(point(i+2),.5).add(obj.position)
    mounts.push({center,width,normal:new Vector3().fromBufferAttribute(normal,index.getX(i))})
  }
  return mounts
}

export function interiorMounts(car,view,layout,open){
  let panels=[]
  const board=view==='display'&&car.getObjectByName('display_door')
  if(board){
    const legends=inserts(car,'strip_map')
    panels=inserts(car,'display_door')
    for(const [i,p] of panels.entries()){
      // A 2:1 legend and 6:1 station list form one 8:1 housing.
      if(legends[i])p.center.lerp(legends[i].center,.25)
    }
  }else if(view==='maps'||view==='display'){
    panels=[...inserts(car,'rider_map_screen'),...inserts(car,'rider_map')]
  }else if(view==='window'){
    for(const key of ['display_ad','ad_screen','rider_art','rider_art_short','sign_side_destination_in']){
      panels=inserts(car,key)
      if(panels.length)break
    }
  }else if(['rack','seats','vestibule','reveal','armrest'].includes(view)){
    // Start each pair of bays with the uninterrupted ad rack. Look up
    // the actual housing because the first signed wall differs by series.
    const boards=view==='rack'?inserts(car,'display_door'):
      view==='reveal'?inserts(car,'sign_side_destination'):[]
    for(const side of [-1,1]){
      const row=side===-1?layout.left:layout.right
      const positions=view==='vestibule'?row:row.slice(1).map((z,i)=>(z+row[i])*.5)
      for(const [bay,z] of positions.entries()){
        const signed=boards.some(({center:p})=>p.x*side>.5&&Math.abs(p.z-z)<.85)
        const center=new Vector3(side,0,z)
        if(view==='armrest'){
          // One elbow pocket for each half of the back-to-back seats.
          for(const direction of [-1,1]){
            panels.push({center:new Vector3(side,0,z+direction*.37),bay,direction})
          }
        }else panels.push({center,bay,signed})
      }
    }
  }else if(view==='bulkhead'){
    if(open)return layout.cab?[{end:-1,label:'Cab wall'}]:[]
    const front={end:-1,label:layout.cab?'Cab wall':'End 1'},back={end:1,label:'End 2'}
    return layout.cab?[front,back]:[back,front]
  }else if(view==='inside'){
    return [{label:'Rear',aisle:1},{label:'Centre',aisle:0},{label:'Front',aisle:-1}]
  }
  const result=panels.map(p=>{
    const {x,z}=p.center,side=Math.abs(x)<.08?0:Math.sign(x)
    const label=side===0?(z<0?'End 1':'End 2'):side<0?'Left':'Right'
    return {...p,side,label}
  })
  if(view==='rack'||view==='reveal')return result.sort((a,b)=>a.bay-b.bay||Number(a.signed)-Number(b.signed)||a.center.z-b.center.z)
  return result.sort((a,b)=>a.center.z-b.center.z||a.side-b.side)
}
