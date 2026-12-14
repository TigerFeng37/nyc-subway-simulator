import {Euler,Matrix4,Quaternion,Vector3} from 'three'

const {sin,cos,sqrt,min,max,PI}=Math
const q=new Quaternion(),rot=new Euler(),m=new Matrix4(),offset=new Vector3()
const aim=new Vector3(),axis=new Vector3(),pole=new Vector3(),dir=new Vector3()
const root=new Vector3(),bend=new Vector3(),end=new Vector3(),line=new Vector3()

export type Motion={
  seed:number
  /** Distance travelled, measured in two-step cycles. */
  stride:number
  pace:number
  seat:number
  phone:boolean
  bag:boolean
  gaze:number
}

/** One pose solver per body. Each sample writes the skinning matrices
 * straight to its row of the crowd's texture. Coordinates are metres
 * from the ground with +Z ahead and +X to the person's left. */
export class CommuterRig{
  private rest:Vector3[]
  private joints:Vector3[]
  private rotations:Quaternion[]
  private length:number[]
  private unit:Vector3[]
  private feet=[new Vector3(),new Vector3()]
  private pitch=[0,0]
  private cushion=.088
  private knee=.14
  private out!:Float32Array
  private row=0
  readonly phone=new Vector3()
  readonly bag=new Vector3()
  readonly shoulder=new Vector3()
  readonly height:number
  constructor(data:Float32Array){
    const rest=this.rest=Array.from({length:20},(_,i)=>new Vector3().fromArray(data,i*3))
    this.joints=rest.map(v=>v.clone())
    this.rotations=rest.map(()=>new Quaternion())
    this.unit=rest.map((v,i)=>v.clone().sub(rest[Math.max(0,i-1)]))
    this.length=this.unit.map(v=>v.length())
    this.unit.forEach(v=>v.normalize())
    this.height=rest[5].y+.187
  }
  /** Fit each outfit to a standard wooden seat. Measure the underside
   * of the posed trousers above the seat pan and the lap at the knees. */
  fitSeat(vertices:Float32Array,indices:Uint8Array,weights:Uint8Array,tags:Int8Array){
    const data=new Float32Array(256)
    const sample={seed:0,stride:0,pace:0,seat:.46,phone:false,bag:false,gaze:0}
    this.pose(data,0,sample,0)
    let low=1,high=0
    for(let i=0;i<vertices.length/3;i++){
      if(tags[4*i+3]!==3)continue
      const a=vertices[3*i],b=vertices[3*i+1],c=vertices[3*i+2]
      if(b>1.21||b<.4)continue
      let z=0,y=0
      for(let j=4*i;j<4*i+4&&weights[j];j++){
        const p=12*indices[j],w=weights[j]/255
        y+=w*(data[p+4]*a+data[p+5]*b+data[p+6]*c+data[p+7])
        z+=w*(data[p+8]*a+data[p+9]*b+data[p+10]*c+data[p+11])
      }
      if(Math.abs(z)<.18)low=min(low,y)
      if(z>.24&&z<.50)high=max(high,y)
    }
    this.cushion+=min(.058,max(-.015,.456-low))
    this.knee=min(.224,max(.13,high-.46))
  }
  head(target:Matrix4){
    return target.makeRotationFromQuaternion(this.rotations[5]).setPosition(this.joints[5])
  }
  private put(i:number,rotation:Quaternion){
    const r=this.rotations[i].copy(rotation),v=this.joints[i]
    offset.copy(v).sub(aim.copy(this.rest[i]).applyQuaternion(r))
    const e=m.makeRotationFromQuaternion(r).elements
    let j=this.row+i*12
    const out=this.out
    out[j++]=e[0];out[j++]=e[4];out[j++]=e[8];out[j++]=offset.x
    out[j++]=e[1];out[j++]=e[5];out[j++]=e[9];out[j++]=offset.y
    out[j++]=e[2];out[j++]=e[6];out[j++]=e[10];out[j]=offset.z
  }
  private inherit(i:number,parent:number){
    return this.joints[i].copy(this.rest[i]).sub(this.rest[parent])
      .applyQuaternion(this.rotations[parent]).add(this.joints[parent])
  }
  private rotate(i:number,x:number,y:number,z:number){
    this.put(i,q.setFromEuler(rot.set(x,y,z,'YXZ')))
  }
  // Solve a rigid pair of links with a preferred bending plane. Transfer
  // the first bone's rotation to the second before correcting the aim,
  // preserving the twist of sleeves, fingers and trouser cuffs.
  private reach(i:number,target:Vector3,x:number,y:number,z:number){
    const start=this.joints[i],mid=this.joints[i+1],last=this.joints[i+2]
    const a=this.length[i+1],b=this.length[i+2]
    axis.subVectors(target,start)
    const span=max(Math.abs(a-b)+.0001,min(a+b-.00005,axis.length()))
    axis.normalize()
    pole.set(x,y,z)
    pole.addScaledVector(axis,-axis.dot(pole)).normalize()
    const u=(a*a-b*b+span*span)/(2*span)
    mid.copy(start).addScaledVector(axis,u).addScaledVector(pole,sqrt(max(0,a*a-u*u)))
    last.copy(start).addScaledVector(axis,span)
    dir.subVectors(mid,start).normalize()
    this.put(i,q.setFromUnitVectors(this.unit[i+1],dir))
    dir.subVectors(last,mid).normalize()
    line.copy(this.unit[i+2]).applyQuaternion(this.rotations[i])
    this.put(i+1,q.setFromUnitVectors(line,dir).multiply(this.rotations[i]))
  }
  pose(out:Float32Array,row:number,state:Motion,time:number){
    this.out=out
    this.row=row*256
    const {seed,pace,seat,phone,bag,gaze,stride}=state
    const r=this.rest,sitting=seat>0
    const wave=2*PI*stride,walk=sitting?0:pace
    const clock=time*(.88+.22*sin(seed*23))+seed*25
    const breathe=sin(clock*1.54),shift=sin(clock*.56)*.56+.44*sin(seed*31)
    const head=sin(clock*.45)+.32*sin(clock*.92)
    const sway=shift*(1-walk),lean=sin(2*wave)*walk
    // Feet are planted for 58% of a stride. During swing the trailing
    // foot lifts, comes past the planted leg and rolls back onto the heel.
    let drop=0
    root.copy(r[0])
    root.x+=sitting?.006*sway:.027*sway+.021*walk*sin(wave)
    root.z+=sitting?.015:.009*breathe
    if(sitting)root.y=seat+(r[0].y-r[10].y)+this.cushion
    for(let j=0;j<2;j++){
      const i=10+j*7,s=j?-1:1,u=((stride+.5*j)%1+1)%1
      const t=max(0,(u-.58)/.42),lift=sin(t*PI)
      const step=u<.58?.29-u:-.29+.58*t*t*(3-2*t)
      const pitch=walk*(.58*sin(t*PI*1.65)+.1*cos(wave)*s)
      this.pitch[j]=pitch
      const foot=this.feet[j]
      const spread=.116+.028*sin(seed*18)
      foot.x=s*(sitting?.119:(1-walk)*spread+walk*.067)
      foot.y=r[i+2].y+walk*.093*lift+max(.085*pitch,-.025*pitch)
      foot.z=sitting?this.length[i+1]+.048+.055*s*cos(seed*7):
        (1-walk)*(.04*s*sin(seed*21)+.035)+walk*step*1.28
      if(!sitting){
        const dx=foot.x-(r[i].x+root.x),dz=foot.z-root.z
        const span=this.length[i+1]+this.length[i+2]-.001
        drop=max(drop,r[i].y-foot.y-sqrt(max(.02,span*span-dx*dx-dz*dz)))
      }
    }
    if(!sitting)root.y-=drop+.004+(.009+.006*lean)*walk
    this.joints[0].copy(root)
    this.rotate(0,sitting?-.2:.013,-walk*.118*cos(wave),-.038*sway+.028*walk*sin(wave))
    const turn=walk*.114*cos(wave)+.059*sway
    const forward=.012+.04*walk+(sitting?.17+.07*shift:0)+(phone?.084:0)+.014*breathe
    for(let i=1;i<=5;i++){
      this.inherit(i,i-1)
      const upper=i>=4
      const look=gaze+head*(phone?.026:.236)*(1-.62*walk)
      this.rotate(i,forward*min(1,i*.38)+(upper?(phone?.56:.046+.053*breathe)*(i===4?.51:1):0),
        turn*(i-1)*.43+(upper?look*(i===4?.4:1):0),
        .035*sway+.017*walk*sin(wave)+(upper?.027*sin(clock*.7):0))
    }
    this.shoulder.copy(this.joints[3]).lerp(this.joints[4],.47)
    for(let j=0;j<2;j++){
      const s=j?-1:1,leg=10+j*7,arm=leg-3
      this.inherit(leg,0)
      this.reach(leg,this.feet[j],s*(sitting?.11:.07),sitting?1:.13,sitting?.34:1)
      this.rotate(leg+2,this.pitch[j],s*(.157-.099*walk+.062*shift),0)
      this.inherit(arm-1,3)
      this.put(arm-1,this.rotations[3])
      const shoulder=this.inherit(arm,arm-1)
      const len=this.length[arm+1]+this.length[arm+2]
      const swing=.35*walk*cos(wave)*s
      const holding=phone&&j===1,gripping=bag&&j===0
      if(holding){
        end.set(-.092,shoulder.y-len*.335+.009*breathe,shoulder.z+len*.62)
        bend.set(-.56,-1,-.77)
      }else if(sitting){
        end.set(s*(.11+.021*shift),seat+this.knee+.063+.009*sway,this.length[leg+1]*.78)
        bend.set(.7*s,-.29,-1)
      }else{
        const reach=gripping?.03:.157-swing+.076*shift*s
        end.set(shoulder.x+s*(gripping?.137:.073+.022*sway*s),
          shoulder.y-len*(.938-.49*reach*reach),shoulder.z+reach*len)
        bend.set(.43*s,-.17,-1)
      }
      this.reach(arm,end,bend.x,bend.y,bend.z)
      const wrist=this.joints[arm+2]
      if(holding){
        this.phone.copy(wrist).add(offset.set(.045,.076,.062))
        dir.set(.24,.58,.82)
      }else if(gripping){
        this.bag.copy(wrist).add(offset.set(.019,-.066,.035))
        dir.set(.04,-.93,.38)
      }else if(sitting)dir.set(-.11*s,-.45,1)
      else dir.set(-.05*s,-1,.189-swing+.076*shift*s)
      line.set(.32*s,-.67,.78).normalize().applyQuaternion(this.rotations[arm+1])
      this.put(arm+2,q.setFromUnitVectors(line,dir.normalize()).multiply(this.rotations[arm+1]))
    }
  }
}
