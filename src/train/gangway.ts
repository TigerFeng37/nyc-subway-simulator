import {Group,Material,Matrix4,Mesh,MeshDepthMaterial,MeshDistanceMaterial,Vector2} from 'three'

/** Join the two halves of each R211T connector without making a private
 * copy of the GLB vertices. Both cars move their last ring halfway toward
 * the opposing ring, including the walking surface and its grip strips. */
export function createGangways(cars:Group[],length:number,floor:number){
  const owned:Material[]=[]
  // In r211_passage.py the rubber skirt runs down to 180 mm below the railcar floor.
  // Spread the bend over 500 mm, including the sliding plates. The rigid
  // ends can overlap by more than the 402 mm of folds on a tight curve.
  const limits=new Vector2(length/2,floor-.181)
  const joints=cars.map((car,i)=>{
    const model=car.children[0]
    model.updateMatrix()
    // The facing cab model is turned inside its root. Car roots themselves
    // always run from negative Z (front) to positive Z (back).
    const reversed=model.matrix.elements[10]<0
    // Facing cabs between units have no bellows across their couplers.
    const joinsFront=car.userData.carType!=='A'||reversed
    const joinsBack=car.userData.carType!=='A'||!reversed
    const front=new Matrix4(),back=new Matrix4()
    const previous=reversed?back:front,next=reversed?front:back
    // Shift by one pitch in the neighboring car's frame. On straight track
    // the inverse pose below cancels this translation exactly.
    const ahead=new Matrix4().makeTranslation(0,0,length).multiply(model.matrix)
    const behind=new Matrix4().makeTranslation(0,0,-length).multiply(model.matrix)
    const inverse=new Matrix4()

    // Per-car materials let Three refresh the two matrices on each draw.
    // Reuse the original lighting hook and share compiled programs and maps.
    function bend<T extends Material>(material:T,source:Material=material){
      const compile=source.onBeforeCompile,key=source.customProgramCacheKey()
      material.customProgramCacheKey=()=>key+'-r211t-joint'
      material.onBeforeCompile=(shader,renderer)=>{
        compile.call(source,shader,renderer)
        shader.uniforms.jointFront={value:front}
        shader.uniforms.jointBack={value:back}
        shader.uniforms.jointLimits={value:limits}
        shader.vertexShader='uniform mat4 jointFront, jointBack; uniform vec2 jointLimits;\n'+
          shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
            float inset = jointLimits.x - abs(position.z);
            if (inset < 0.5 && position.y >= jointLimits.y) {
              mat4 across = position.z < 0.0 ? jointFront : jointBack;
              vec3 other = (across * vec4(position, 1.0)).xyz;
              transformed = mix(transformed, other, 0.5 - max(inset, 0.0));
            }`)
      }
      owned.push(material)
      return material
    }
    const depth=bend(new MeshDepthMaterial()),distance=bend(new MeshDistanceMaterial())
    for(const part of model.getObjectByName('body')!.children){
      if(!(part instanceof Mesh)||part.material.transparent)continue
      part.material=bend(part.material.clone(),part.material)
      part.customDepthMaterial=depth
      part.customDistanceMaterial=distance
    }
    return ()=>{
      inverse.multiplyMatrices(car.matrix,model.matrix).invert()
      if(joinsFront&&car.visible&&cars[i-1]?.visible)previous.multiplyMatrices(inverse,cars[i-1].matrix).multiply(ahead)
      else previous.identity()
      if(joinsBack&&car.visible&&cars[i+1]?.visible)next.multiplyMatrices(inverse,cars[i+1].matrix).multiply(behind)
      else next.identity()
    }
  })
  return {
    update(){
      // Called after track placement but before the renderer updates matrices.
      for(let i=0;i<cars.length;i++)cars[i].updateMatrix()
      for(let i=0;i<joints.length;i++)joints[i]()
    },
    dispose(){
      for(const material of owned)material.dispose()
      owned.length=0
    }
  }
}
