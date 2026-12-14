// Send the first exterior page to review_signs.py without a browser or
// native canvas dependency. Each row is a rectangle or a circular lamp.
import {r160Front,r160Side,r160Messages,R160_SIDE_WIDTH} from '../../../src/train/r160-led.ts'

function proof(width,height,paint){
  const shapes=[]
  paint({
    fillRect(x,y,w,h){shapes.push([this.fillStyle,x,y,w,h])},
    beginPath(){},
    moveTo(){},
    arc(x,y,r){shapes.push([this.fillStyle,x,y,r])},
    fill(){}
  })
  return {width,height,shapes}
}

const [route,destination]=process.argv.slice(2)
const [message]=r160Messages(route,destination,'LOCAL')
process.stdout.write(JSON.stringify([
  proof(256,256,c=>r160Front(c,route)),
  proof(R160_SIDE_WIDTH,128,c=>r160Side(c,route,message))
]))
