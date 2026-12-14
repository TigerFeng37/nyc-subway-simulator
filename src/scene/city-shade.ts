// Extrude a surveyed footprint towards the ground along the sun vector.
// Keep all polygons wound the same way, including overlapping shadows.
export function footprintShadow(contact:Path2D,shadow:Path2D,i:number,j:number,w:number,l:number,
  yaw:number,dx:number,dz:number,height:number){
  const cs=Math.cos(yaw),sn=Math.sin(yaw)
  let ux=cs*w*.5,uz=-sn*w*.5,vx=sn*l*.5,vz=cs*l*.5
  contact.moveTo(i-ux-vx,j-uz-vz);contact.lineTo(i+ux-vx,j+uz-vz)
  contact.lineTo(i+ux+vx,j+uz+vz);contact.lineTo(i-ux+vx,j-uz+vz);contact.closePath()
  if(!height)return
  const sx=height*dx,sz=height*dz
  const flipU=ux*dx+uz*dz<0,flipV=vx*dx+vz*dz<0
  if(flipU){ux=-ux;uz=-uz}
  if(flipV){vx=-vx;vz=-vz}
  if(flipU!==flipV)[ux,uz,vx,vz]=[vx,vz,ux,uz]
  shadow.moveTo(i-ux-vx,j-uz-vz);shadow.lineTo(i+ux-vx,j+uz-vz)
  shadow.lineTo(i+ux-vx+sx,j+uz-vz+sz);shadow.lineTo(i+ux+vx+sx,j+uz+vz+sz)
  shadow.lineTo(i-ux+vx+sx,j-uz+vz+sz);shadow.lineTo(i-ux+vx,j-uz+vz);shadow.closePath()
}
