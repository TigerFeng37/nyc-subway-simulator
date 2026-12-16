// Survey grid, in metres north of the stop and east of the middle road.
export const bedford='Bedford Park Blvd & Jerome Av'
export const bainbridge='Jerome Av & Bainbridge Av'
export const parkway=(d:number)=>'Mosholu Pkwy '+(d>0?'North':'South')
export const woodlawnDrop=4.431,bedfordDrop=6.511
export const parkwayDrop=4.4069,streetRise=9.14559 // MTA EL524 and EL523
type House={start:number;end:number;left:number;right:number}
type Site={drop:number;houses:House[];stairs:number[][];street:string}
export const northPlans:Record<string,Site>={
  '405':{drop:bedfordDrop,street:bedford,stairs:[[-16.793,-1],[7.632,1]],
    houses:[{start:-24.053,end:16.326,left:-9.351,right:9.351}]},
  '402':{drop:parkwayDrop,street:'Jerome Av & Mosholu Pkwy',stairs:[[-41.511,-1],[22.49,-1],[45.733,1]],
    houses:[{start:-47.316,end:-29.005,left:-10.886,right:10.886},
      {start:16.845,end:52.035,left:-15.652,right:15.652}]},
  '401':{drop:woodlawnDrop,street:bainbridge,stairs:[[22.624,-1],[45.115,-1],[65.792,-1]],
    houses:[{start:16.134,end:88.562,left:-8.917,right:8.917}]}
}
export const mosholuLift=(s:number)=>{
  const d=s>0?38.24:32.6
  return {d,x:s>0?14.1:-13.721,code:s>0?'EL523':'EL524',entry:d-5.038,door:d-1.245}
}
export const parkwayArt=[-13.931,1.214,12.582]
export function northOpening(id:string,d:number){
  if(id!=='402')return false
  return parkwayArt.some(u=>Math.abs(d-u)<5.91)||[-1,1].some(s=>{
    const {entry,door}=mosholuLift(s)
    return d>entry-1.879&&d<door+1.86
  })
}
export function northBent(id:string,d:number){
  return northPlans[id]?.houses.some(q=>d>=q.start-1.216&&d<=q.end+(id==='405'?10:1.216))
}
