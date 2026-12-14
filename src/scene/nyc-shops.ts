import type {Districts} from './nyc-districts.ts'

// Precompute the first shop on each retail lot in survey order. Going
// the other direction, revisiting a district or unloading a neighbour
// must never re-roll a shop. Coordinates are in quarter metres.
const assigned=new WeakMap<Districts,Uint8Array>()
export const merchant={chain:12,deli:16,smoke:20,nails:24,count:28}
const stride=11,choices=merchant.count,range=192
const series=(first:number,i:number)=>(first+i*stride)%choices
export function shopsAlongBlock(t:Districts){
  const cached=assigned.get(t)
  if(cached)return cached
  const a=t.blocks,index=new Uint8Array(a.length/8)
  const groups=new Map<number,number[]>()
  const nearby=new Float32Array(choices)
  for(let i=0;i<a.length;i+=8){
    const kind=t.storeys[i/4+1]
    if(kind!==75&&kind!==83||a[i+5]>=350)continue  // K, S
    const x=a[i],z=a[i+1]
    const cell=Math.floor(x/range)*65536+Math.floor(z/range)
    nearby.fill(0)
    for(let r=-1;r<=1;r++)for(let c=-1;c<=1;c++){
      const list=groups.get(cell+r*65536+c)
      if(list)for(const j of list){
        const d=(a[j]-x)**2+(a[j+1]-z)**2
        if(d>range*range)continue
        const n=Math.max(1,Math.round(Math.min(a[j+2],a[j+3])/95.4))
        for(let k=0;k<n;k++){
          const shop=series(index[j/8],k)
          nearby[shop]+=1/(d+4)
          if(shop>=merchant.chain){
            // Prefer a varied retail mix within a street block.
            const family=shop-shop%4
            for(let m=family;m<family+4;m++)nearby[m]+=.28/(d+4)
          }
          // The closed shutters on the two sheets read alike.
          if(shop===3||shop===7)nearby[10-shop]+=.72/(d+4)
        }
      }
    }
    const seed=(Math.imul(x,3317)^Math.imul(z,9199))>>>0
    const start=(seed>>>7)%choices
    const narrow=Math.min(a[i+2],a[i+3])<76
    let choice=start,best=Infinity
    for(let k=0;k<choices;k++){
      const candidate=series(start,k)
      let cost=nearby[candidate]*1350+k*.014
      // Fit broad chain signage to wider sites. Compact salons and
      // corner groceries occupy narrower bays. Keep some shutters.
      if(candidate>=12&&candidate<16&&narrow)cost+=.063
      if((candidate===3||candidate===7||candidate===21||candidate===23)&&seed%4)cost+=.078
      if(candidate>=16&&candidate<20&&narrow)cost-=.03
      if(cost<best){best=cost;choice=candidate}
    }
    index[i/8]=choice
    const group=groups.get(cell)
    if(group)group.push(i)
    else groups.set(cell,[i])
  }
  assigned.set(t,index)
  return index
}

export function shopNumber(first:number,i:number,trades:boolean){
  return series(first,i)%(trades?choices:12)
}
