import {services,type Service} from './nyc-services.ts'
import type {Line,Network} from './lines.ts'
import {getTrainSpec,type TrainSpec} from './train/fleet.ts'

// These are simulator assignments. Do not infer eligibility from car width
// or the presence of CBTC equipment alone. Each key names a service family
// and each entry reuses one of the measured fleet profiles.
type Choice=[profile:string,cars:number,lead?:string]
const eighthAvenue:Choice[]=[['G',10],['R179',10,'3010'],['R46',8]]
const broadway:Choice[]=[['Z',8]]
const changes:Partial<Record<Service,Choice[]>>={
  '1':[['Y',10]],'6':[['Y',10]],
  // The R143 has a shared L and J/Z stop mask in both four-car units.
  J:[['I',8]],Z:[['I',8]],
  // Keep the refurbished R160 as the default. These original cove
  // layouts use the same M and F assignments as the fleet inspector.
  F:[['R179',10,'3010'],['R160B',10]],M:[['R179',8],['R160A',8]],
  Q:[['A',10],...broadway],E:[['A',10]],G:[['A',5]],
  A:eighthAvenue,C:[['G',10],['R179',8],['R46',8]],
  B:[['R46',8],['Z',8]],D:[['R46',8]],N:broadway,W:broadway
}
const route=(code:string)=>code.replace(/^NYC/,'') as Service
function family(code:string):Service{
  const id=route(code)
  return id==='A2'?'A':id==='6X'?'6':id==='FX'?'F':id
}
export const canChangeStock=(line:Line)=>!!changes[family(line.code)]

// Start with the service's own default. The fleet key identifies the base
// model, never its public route. A 10-car R179 uses two five-car units from
// the 3010 series, while the eight-car trains use two four-car units.
export function stockOptions(line:Line):TrainSpec[]{
  const [,profile,count]=services[route(line.code)]
  const choices:Choice[]=[[profile,count],...changes[family(line.code)]??[]]
  return choices.map(([key,cars,lead])=>{
    const train=getTrainSpec(key)
    train.count=cars
    train.band=parseInt(line.color.slice(1),16)
    if(lead)train.number=lead
    return train
  })
}

// Lines are stable keys for map paths, transfer groups and the search
// index. Replace only their train specs. A game holds its own snapshot.
export function selectStock(net:Network,line:Line,series:string){
  const key=family(line.code)
  const train=stockOptions(line).find(t=>t.series===series)
  if(!train)return false
  for(const other of Object.values(net)){
    if(family(other.code)!==key)continue
    const selected=other===line?train:stockOptions(other).find(t=>t.series===series)
    if(!selected)continue
    other.train=selected
    other.model=selected.series
  }
  return true
}
