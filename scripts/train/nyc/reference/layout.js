const sort=byId('sort'),merge=byId('merge'),guides=byId('guides'),scrub=byId('scrub')
const edition=byId('edition')
edition.hidden=!rows[0].before
const addText=(id,value)=>{byId(id).textContent=value}
const pressed=button=>button.getAttribute('aria-pressed')==='true'
const flip=(button,on)=>button.setAttribute('aria-pressed',String(on))
const pct=n=>(n*100)+'%'
const kindName=kind=>kind==='cab'?'Cab car':'Coach'
const sheetURL=code=>'https://images.cf.nycsubway.org/images/cars/sheet-'+code.toLowerCase()+'.jpg'
const photoMap=new Map(rows.flatMap(r=>r.photos).map(p=>[p.filename,p]))
const current=()=>rows[picker.selectedIndex]
function setTab(wall){
 flip(byId('wallTab'),wall)
 flip(byId('picturesTab'),!wall)
 byId('modes').hidden=byId('walls').hidden=!wall
 byId('photosTabContent').hidden=wall
}
function zoomImage(img,title,sheet=false){
 const target=byId('preview')
 target.classList.toggle('sheet',sheet)
 target.classList.remove('big')
 target.setAttribute('aria-label',sheet?'Toggle full resolution':'Close enlarged view')
 target.replaceChildren(img)
 addText('imageTitle',title)
 modal.showModal()
 target.scrollTop=target.scrollLeft=0
}
function fullSheet(key){
 const im=new Image()
 im.src=sheets[key].src
 im.alt=key+' NYCT car drawing'
 zoomImage(im,key+'   /   NYCT via nycsubway.org   /   Select the sheet to toggle full resolution',true)
}
function photoBlock(button,info,p){
 frame(byId(button),picture(p))
 byId(info).replaceChildren(ext(p.label,p.url),'  /  '+p.author+'  /  ',ext(...p.rights))
 byId(button).onclick=()=>zoomImage(picture(p),p.label+'  /  '+p.author+'  /  '+p.rights[0])
}
function ticks(layer,doors,windows,sign,model){
 const m=document.createElement('div')
 m.className='markers'
 m.setAttribute('aria-hidden','true')
 function mark(x,type){
   const line=document.createElement('i')
   line.className='tick '+type+(model?' model':'')
   line.style.setProperty('--hue',model?'#bf4709':'#007278')
   line.style.setProperty('--left',pct(x))
   m.appendChild(line)
 }
 doors.forEach(x=>mark(x,'door'))
 windows.forEach(x=>mark(x,Math.abs(x-(sign??-2))<.01?'sign':'glass'))
 layer.querySelector('.markers')?.remove()
 layer.appendChild(m)
 return Array.from(m.children,i=>i.cloneNode())
}
function planView(walls,m,kind){
 byId('plan').hidden=!walls
 if(!walls)return
 const rows=byId('planRows'),dims=byId('wallDims')
 rows.replaceChildren()
 dims.replaceChildren()
 // Both rows face the same way as the elevation. Mirroring each one
 // independently makes staggered doors look directly opposite each other.
 const dir=m.side==='L'?1:-1
 const mm=x=>Math.round(x*1000)
 const position=z=>pct(.5+dir*z/m.length)
 const seq=values=>dir===1?values:values.slice().reverse()
 const label=x=>(x<0?'−':x>0?'+':'')+Math.abs(x).toFixed(3)
 for(const side of ['L','R']){
   const name=side==='L'?'Left':'Right',w=walls[side]
   const wall=document.createElement('div'),title=document.createElement('span')
   wall.className='wall'
   title.textContent=name
   rows.append(title,wall)
   function span(type,z,width){
     const bar=document.createElement('i')
     bar.className=type
     bar.style.left=position(z-dir*width/2)
     if(width)bar.style.width=pct(width/m.length)
     wall.appendChild(bar)
   }
   for(const z of w.door_center_z_m)span('opening',z,w.opening_width_m)
   for(const [a,b] of w.fixed_glass_z_intervals_m)span('pane',(a+b)/2,b-a)
   span('destination',w.sign_center_z_m,0)
   const dt=document.createElement('dt'),centers=document.createElement('dd'),windows=document.createElement('dd')
   dt.textContent=name+' side'
   centers.textContent='Door centers at '+seq(w.door_center_z_m).map(label).join(' / ')+' m. Sign at '+label(w.sign_center_z_m)+' m.'
   windows.textContent='Fixed glass widths of '+seq(w.fixed_glass_widths_m).map(mm).join(' / ')+' mm.'
   dims.append(dt,centers,windows)
 }
 const offsets=walls.R.door_center_z_m.map((z,i)=>mm(z-walls.L.door_center_z_m[i]))
 const even=offsets.every(v=>v===offsets[0])
 addText('stagger',!even?'Door offsets vary':offsets[0]?Math.abs(offsets[0])+' mm stagger':'Doors line up')
 const toward=dir===1?'left':'right'
 const origin=kind==='cab'?'The cab is on the '+toward+'.':'The negative Z end is on the '+toward+'.'
 addText('direction','Both rows follow the '+(m.side==='L'?'left':'right')+' side view above. '+origin+' Positions are measured from the car midpoint.')
}
function measurements(m){
 const box=byId('dims'),dir=m.side==='L'?1:-1,seq=values=>dir===1?values:values.slice().reverse()
 const note=(term,definition)=>{
   const dt=document.createElement('dt'),dd=document.createElement('dd')
   dt.textContent=term;dd.textContent=definition;box.append(dt,dd)
 }
 box.replaceChildren()
 note('View in the exported model',(m.side==='L'?'Left side':'Right side')+'   /   '+kindName(sort.value)+'   /   '+m.length.toFixed(3)+' m car pitch')
 if(m.width)note('Body and thresholds',Math.round(m.width*1000)+' mm body'+(m.thresholdWidth?'   /   '+Math.round(m.thresholdWidth*1000)+' mm over thresholds':''))
 note('Door centers from the car midpoint',seq(m.centers).map(n=>(n>0?'+':'')+n.toFixed(3)).join('  /  ')+' m, shown left to right. Negative is toward the cab end.')
 note('Door opening and glass',Math.round(m.opening*1000)+' mm clear opening. Each leaf has '+m.leaf.map(n=>Math.round(n*1000)).join(' × ')+' mm of glass.')
 note('Body glass widths from left to right',seq(m.widths).map(n=>Math.round(n*1000)).join('  /  ')+' mm')
 note('Side destination center',(m.sign>0?'+':'')+m.sign.toFixed(3)+' m from the car midpoint.')
}
function markers(){
 const rec=current().layout.reference[sort.value]
 const overlay=!!rec&&pressed(merge)
 byId('comparison').classList.toggle('merged',overlay)
 byId('comparison').classList.toggle('clean',!pressed(guides))
 byId('legend').hidden=!pressed(guides)
 byId('legend').firstElementChild.hidden=!rec
 byId('mix').hidden=!overlay
 byId('comparison').style.setProperty('--alpha',String(scrub.value/100))
}
function wallView(){
 const d=current(),previous=edition.value==='before',source=previous?d.before:d
 const l=source.layout,k=sort.value,m=l[k],ref=l.reference[k],p=k==='cab'?l.pitch:l.coachPitch
 const el=byId('official'),side=byId('sideImage')
 const idx=k==='cab'?0:1
 let extra=photoMap.get(l.example)
 if(d.code.startsWith('R160'))extra=photoMap.get(rows.find(r=>r.code===(idx?'R160A':'R160B')).layout.example)
 const modelKey=k==='cab'?'wallCab':'wallCoach'
 const revision=edition.hidden?'Model':previous?'Before revision':'After revision'
 side.src=source.images[modelKey];side.alt=d.code+' '+kindName(k)+' / '+revision
 byId('modelFull').onclick=()=>zoomImage(side.cloneNode(),side.alt)
 addText('modelCaption',revision+'   /   '+d.code+' '+kindName(k).toLowerCase())
 addText('modelVersion',revision)
 addText('topic',d.code+'   /   '+kindName(k))
 addText('result',l.notes[idx])
 addText('checkNote',l.notes[2])
 addText('refHead','Reference')
 addText('stepReal',ref?p.real:'—')
 addText('stepSim',p.model)
 addText('pitchHead','Door spacing')
 addText('doorsReal',l.doorSpec.pairs)
 byId('openingReal').replaceChildren(ext(l.doorSpec.inches+' in',l.doorSpec.url))
 addText('openingSim',Math.round(m.opening*1000)+' mm')
 addText('windowReal',ref?ref.windows.length:d.code==='R179'&&!idx?'4 in photo':'—')
 addText('doorsSim',m.centers.length)
 addText('windowSim',m.widths.length)
 byId('fullscan').hidden=merge.hidden=el.hidden=!ref
 byId('photoOnly').hidden=!!ref
 const norm=z=>.5+(m.side==='R'?-z:z)/m.length
 const simulated=ticks(byId('modelSide'),m.centers.map(norm),m.windows.map(([a,b])=>norm((a+b)/2)),norm(m.sign),true)
 byId('imageEvidence').hidden=false
 if(ref){
   const info=sheets[l.scan]
   const [left,top,right,bottom]=ref.rect
   const img=byId('plate')
   const width=right-left,height=bottom-top
   el.style.aspectRatio=width+' / '+height
   img.style.width=pct(info.size[0]/width)
   img.style.left=pct(-left/width)
   img.style.top=pct(-top/height)
   img.src=info.src;img.alt=l.scan+' NYCT side elevation'
   addText('scanCaption','NYCT   /   '+l.scan+(ref.proxy?' proxy':'')+'   /   '+(ref.shared?'Shared elevation':idx?'B car':'A car'))
   const actual=ticks(el,ref.doors,ref.windows,ref.sign,false)
   byId('overlayGuide').replaceChildren(...actual,...simulated)
   byId('fullscan').onclick=()=>fullSheet(l.scan)
   photoBlock('proofZoom','evidenceBy',extra)
   const evidence=ref.proxy?'The R142A sheet from nycsubway.org is a proxy for the R188. Door width and count use R188 specifications.':ref.shared?'NYCT via nycsubway.org gives one elevation for both comparisons.':'The original scan is from NYCT via nycsubway.org.'
   addText('basis',evidence+' Images share the same overall width. Compare horizontal positions only. Vertical proportions and scan skew vary. Window counts include the cab sash and exclude door glass.')
   addText('spaceNote',p.method==='Printed'?p.basis+'. Model minus drawing '+p.delta+'.':p.method==='Proxy'?'The '+p.model+' spacing follows the model estimate. Actual R188 spacing is unverified.':p.basis+' drawing. Use this estimate for a visual check only.')
 }else{
   const pick={R179:[0,3],R211A:[3,4],R211T:[4,3],R211S:[3,4]}[d.code]
   const primary=d.photos[pick[idx]]
   addText('scanCaption','Photograph   /   '+primary.label)
   photoBlock('photoFrame','photoOnlyBy',primary)
   photoBlock('proofZoom','evidenceBy',d.photos[pick[1-idx]])
   addText('basis','Perspective varies in the photographs. The markers show measured positions on the model. Window counts include the cab sash and exclude the glass in each door leaf.')
   addText('spaceNote','Door count and width come from the class specifications. A dash marks an unverified value. No matching car sheet appears in the archive index.')
 }
 markers()
 measurements(m)
 planView(source.walls?.[k],m,k)
}
byId('wallTab').onclick=()=>setTab(true)
byId('picturesTab').onclick=()=>setTab(false)
edition.onchange=sort.onchange=wallView
merge.onclick=()=>{flip(merge,!pressed(merge));markers()}
guides.onclick=()=>{flip(guides,!pressed(guides));markers()}
scrub.oninput=markers
byId('preview').onclick=e=>{
 const el=byId('preview')
 if(!el.classList.contains('sheet'))return modal.close()
 const box=el.getBoundingClientRect()
 const x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height
 if(el.classList.toggle('big')){
  el.scrollLeft=x*(el.scrollWidth-box.width)
  el.scrollTop=y*(el.scrollHeight-box.height)
 }
}
modal.addEventListener('close',()=>{
 byId('preview').classList.remove('sheet','big')
 byId('preview').setAttribute('aria-label','Close enlarged view')
 byId('preview').replaceChildren()
})
for(const [key,sheet] of Object.entries(sheets)){
 const fig=document.createElement('figure'),btn=document.createElement('button'),im=new Image(),cap=document.createElement('figcaption')
 im.alt=key+' full drawing';im.src=sheet.src;btn.appendChild(im)
 btn.onclick=()=>fullSheet(key)
 const jump=document.createElement('button')
 jump.textContent='Compare '+key;jump.className='aslink'
 jump.onclick=()=>{setTab(true);selectCar(rows.findIndex(r=>r.code===key));location.hash='top';window.scrollTo(0,0)}
 cap.append(jump,ext('Original scan ↗',sheetURL(key)));fig.append(btn,cap);byId('scans').appendChild(fig)
}
setTab(true)
selectCar(rows.findIndex(d=>d.code==='R160A'))
