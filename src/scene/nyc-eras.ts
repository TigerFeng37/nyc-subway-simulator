// These are art direction ranges, not landmark designations. A date of
// zero is missing in the footprint survey and must stay out of the counts.
import {districtAt,type Districts} from './nyc-districts.ts'

export const eras=['Through 1918','1919–45','1946–69','1970–99','2000 onward','Undated']
export function constructionEra(year:number){
  return year<=0?5:year<1919?0:year<1946?1:year<1970?2:year<2000?3:4
}

// Infer only the visual family for a missing date. A nearby building
// of similar scale and use is a better guide than a citywide lottery.
// Never write a value back into the survey or the reported year.
export function localEra(t:Districts,i:number){
  const a=t.blocks
  if(a[i+7])return constructionEra(a[i+7])
  const x=a[i],z=a[i+1],use=t.storeys[i/4+1]
  const sites=t.all.get(districtAt(x*.25,z*.25))
  let radius=(92*4)**2,era=5
  if(sites)for(const j of sites){
    if(!a[j+7]||use&&t.storeys[j/4+1]!==use)continue
    if(a[j+5]>a[i+5]*1.6||a[i+5]>a[j+5]*1.6)continue
    const d=(a[j]-x)**2+(a[j+1]-z)**2
    if(d<radius){radius=d;era=constructionEra(a[j+7])}
  }
  return era
}

// The first eight are the quadrants of nyc-prewar and nyc-modern,
// the rest the existing brick, limestone and loft bays of nyc-facades.
export const front={
  brownstone:0,red:1,ochre:2,deco:3,buff:4,housing:5,ribbon:6,panel:7,
  walkup:8,stone:9,loft:10
} as const
export const moduleWidth=[2.24,2.43,3.05,3.35,3.38,3.17,4.14,3.49,3.01,3.23,3.92]

export function facadeStyle(era:number,kind:string,h:number,seed:number){
  const k=seed%100
  const office=kind==='O'
  const row=(kind==='A'||kind==='B'||kind==='C'||kind==='S')&&h<18
  if('EFGJ'.includes(kind))return front.loft
  switch(era){
    case 0:
      if(row&&k<34)return front.brownstone
      return k<39||office&&k<74?front.stone:k<84?front.red:front.walkup
    case 1:
      if(k<23)return front.red
      if(k<46)return front.walkup
      if(!row&&k<69)return front.deco
      return k<84?front.ochre:front.stone
    case 2:
      if(office&&k<69)return front.ribbon
      return k<40?front.housing:k<83?front.buff:k<93?front.ochre:front.stone
    case 3:
      if(office||!row&&k<28)return front.ribbon
      return k<48?front.housing:k<76?front.buff:k<94?front.walkup:front.panel
    case 4:
      if(office)return k<28?front.ribbon:front.panel
      return k<53?front.panel:k<69?front.walkup:k<89?front.buff:front.housing
    default:return office?front.ribbon:k<54?front.walkup:front.stone
  }
}
