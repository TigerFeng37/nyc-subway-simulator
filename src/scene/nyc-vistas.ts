import * as T from 'three'
import type {Course} from '../course.ts'
import {citySpans,waterLevel} from '../nyc-land.ts'
import {domino,inDomino,inDominoPlanting} from './domino.ts'
import {marcy,inMarcy} from './marcy-vista.ts'
import {dumboPark} from './dumbo-park.ts'
import {parkGround,parkBuilding} from './dumbo-bank.ts'
import {empireStores,inEmpireStores} from './empire-stores.ts'
import {eastManhattan,inEastManhattan} from './east-manhattan.ts'
import {surveyOrigin,riverOrigin} from './nyc-survey.ts'
import type {Surfaces} from './materials.ts'
import {silvercupStudios,isSilvercup} from './silvercup-studios.ts'
import {queensPlazaSouth} from './queens-plaza-south.ts'
import {astoriaParkway} from './astoria-parkway.ts'
import type {Buildings} from './yard-light.ts'
import type {solarPosition} from './solar.ts'
import {isYardBuilding,sunnyside} from './sunnyside.ts'
import {coneySite,coneyAnchor} from '../nyc-coney.ts'
import {coneyYard} from './outdoor-coney.ts'
import {inConeyPark,inConeyYard} from './outdoor-coney-data.ts'
import {yardInset} from './sunnyside-ground.ts'
import {irtYard,type YardFootprint} from '../nyc-irt-yards.ts'
import {smithVista,onCourtStreet} from './smith-vista.ts'
import {citiField,inCitiField} from './willets-citi.ts'
import {tennisCenter,inTennisCenter} from './willets-tennis.ts'
import {aquariumLot,inAquariumLot} from './aquarium-lot.ts'
import {worldsFair,fairBuilding} from './willets-fair.ts'
import {willets} from './willets.ts'
import {vanWyck,inVanWyck} from './willets-van-wyck.ts'
import {coronaPaving,coronaBuilding} from './willets-ground.ts'
import {woodsideCanopy} from '../nyc-woodside.ts'
import {yankeePlaza,inYankeePlaza} from './yankee-plaza.ts'
import {arverneEast,arverneBuilding,arvernePlanting} from './arverne-east.ts'
import {manhattanville,inManhattanville} from './manhattanville-vista.ts'
import {queensBoulevard,isCityView} from './queens-boulevard.ts'

export {surveyOrigin}

type Model={group:T.Group;update:(seconds:number,night:number,sun?:ReturnType<typeof solarPosition>,buildings?:Buildings)=>void;dispose:()=>void}
type Site={d:number;origin?:T.Vector3;make:(c:Course,kit:Surfaces)=>Model;model?:Model;covers?:(x:number,z:number)=>boolean}
export const landmarkRange=1650

export class StationViews{
  private sites:Site[]=[]
  private yard=false
  private irt?:YardFootprint
  private coney=false
  private willets=false
  private bronx=false
  private arverne=false
  private williamsburg=false
  private manhattan=false
  private scene:T.Scene
  private c:Course
  private kit:Surfaces
  constructor(scene:T.Scene,c:Course,kit:Surfaces){
    this.scene=scene;this.c=c;this.kit=kit
    this.irt=irtYard(c)
    for(const span of citySpans(c)){
      if(span.kind!=='manhattan'&&span.kind!=='williamsburg')continue
      const d=(span.shore+span.farShore)/2,origin=riverOrigin(c,d,waterLevel(span.kind))
      this.sites.push({d,origin,make:eastManhattan,covers:inEastManhattan})
      if(span.kind==='manhattan'){
        this.manhattan=true
        this.sites.push({d,origin,make:dumboPark,covers:parkBuilding})
        this.sites.push({d,origin,make:empireStores,covers:inEmpireStores})
      }else{
        this.williamsburg=true
        this.sites.push({d,origin,make:domino,covers:inDomino})
      }
    }
    for(const st of c.scenery){
      const id=st.nyc?.id,d=st.d
      if(id==='M16')this.sites.push({d,make:marcy,covers:inMarcy})
      if(id==='116')this.sites.push({d,make:manhattanville,covers:inManhattanville})
      if(id==='715')this.sites.push({d,make:queensBoulevard,covers:isCityView})
      if(id==='H08'){
        this.arverne=true
        this.sites.push({d,make:arverneEast,covers:arverneBuilding})
      }
      if(id==='414'){
        this.bronx=true
        this.sites.push({d,make:yankeePlaza})
      }
      if(id==='D43'){
        this.coney=true
        this.sites.push({d:d-c.dir*665,make:coneyYard,covers:(x,z)=>inConeyYard(x,z)||inConeyPark(x,z)})
        this.sites.push({d:d-c.dir*565,make:aquariumLot,covers:inAquariumLot})
      }
      if(id==='R03'){
        this.sites.push({d,make:astoriaParkway,covers:(x,z)=>x===5955.75&&z===-4019})
      }
      if(id==='F22'){
        this.sites.push({d,make:smithVista,covers:onCourtStreet})
      }
      if(id==='702'){
        this.willets=true
        this.sites.push({d,make:citiField,covers:inCitiField})
        this.sites.push({d,make:tennisCenter,covers:inTennisCenter})
        this.sites.push({d,make:worldsFair,covers:fairBuilding})
        this.sites.push({d,make:willets,covers:coronaBuilding})
        this.sites.push({d,make:vanWyck})
      }
      if(id==='716'||id==='R09'){
        this.yard=true
        this.sites.push({d:d+c.dir*(id==='716'?456:-509),make:sunnyside,covers:isYardBuilding})
      }
      if(id==='718'||id==='R09'){
        this.sites.push({d,make:silvercupStudios,covers:isSilvercup})
        this.sites.push({d,make:queensPlazaSouth,covers:(x,z)=>x===3990.5&&z===-1802.75||x===4043.75&&z===-1765})
      }
    }
  }
  inYard(x:number,z:number){
    if(this.irt?.inside(x,z))return true
    if(this.manhattan&&parkGround(x,z))return true
    if(this.williamsburg&&inDominoPlanting(x,z))return true
    if(this.arverne&&arvernePlanting(x,z))return true
    if(this.bronx&&inYankeePlaza(x,z))return true
    if(this.willets&&(inCitiField(x,z)||inTennisCenter(x,z)||coronaPaving(x,z)||inVanWyck(x,z)||woodsideCanopy(x,z)))return true
    return this.yard&&yardInset(x,z)>-1||this.coney&&(inConeyYard(x,z)||inConeyPark(x,z)||inAquariumLot(x,z))
  }
  owner(x:number,z:number){
    for(const site of this.sites)if(site.covers?.(x,z))return site.d
  }
  replaces(x:number,z:number,d?:number){
    if(this.irt?.inside(x,z))return true
    const at=this.owner(x,z)
    return at!==undefined&&(d===undefined||Math.abs(d-at)<=landmarkRange)
  }
  // Change the horizon's draw list on the frame a custom site arrives
  // or leaves, even if the train is still in the same district.
  coverage(d:number){
    let mask=0
    for(let i=0;i<this.sites.length;i++)if(Math.abs(this.sites[i].d-d)<=landmarkRange)mask|=1<<i
    return mask
  }
  update(d:number,active:boolean,seconds:number,night:number,sun?:ReturnType<typeof solarPosition>,buildings?:Buildings){
    for(const site of this.sites){
      const range=Math.abs(site.d-d)
      if(!active||range>landmarkRange){
        if(site.model)site.model.group.visible=false
        if(range>2300){site.model?.dispose();site.model=undefined}
        continue
      }
      if(!site.model){
        site.model=site.make(this.c,this.kit)
        site.model.group.position.copy(site.origin??surveyOrigin(this.c,site.d))
        if(site.make===queensBoulevard)site.model.group.position.set(0,0,0)
        if(site.make===sunnyside)site.model.group.position.y=0
        if(site.make===coneyYard||site.make===aquariumLot){
          const anchor=coneyAnchor(this.c,coneySite(this.c)!)
          site.model.group.position.set(anchor.x,0,anchor.z)
        }
        site.model.group.userData.noSSR=true
        this.scene.add(site.model.group)
      }
      site.model.group.visible=true
      site.model.update(seconds,night,sun,buildings)
    }
  }
  dispose(){
    for(const site of this.sites){site.model?.dispose();site.model=undefined}
  }
}
