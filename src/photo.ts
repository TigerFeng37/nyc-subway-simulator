import {CubeTexture} from 'three'
import {stationName} from './i18n.ts'
import {$,icon,badge,escape} from './ui.ts'
import type {RailWorld} from './scene/world.ts'
import type {PhotoRender} from './scene/photo-render.ts'
import './photo.css'

function nextFrame(){return new Promise<void>(done=>requestAnimationFrame(()=>done()))}

// Keep at most one sample in flight. Without a fence a slow GPU can queue
// seconds of work before the browser next lets the rider stop the render.
async function frameReady(gl:WebGL2RenderingContext,signal:AbortSignal){
  const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  gl.flush()
  try{
    do{
      await nextFrame()
      signal.throwIfAborted()
      if(!sync)return
      const result=gl.clientWaitSync(sync,0,0)
      if(result===gl.WAIT_FAILED)throw Error('Photo frame failed')
      if(result!==gl.TIMEOUT_EXPIRED)return
    }while(true)
  }finally{if(sync)gl.deleteSync(sync)}
}

export async function openPhoto(world:RailWorld,owner:AbortSignal){
  owner.throwIfAborted()
  const {renderer,scene,sim}=world,gl=renderer.getContext() as WebGL2RenderingContext
  const line=sim.course.line
  const room=sim.cityHall?.room(world.listenerPosition.ear)
  const location=room?.old&&room.clearance<=0?'Old City Hall':stationName(sim.current.stop)
  const dialog=document.createElement('dialog')
  dialog.className='photo-mode'
  dialog.setAttribute('aria-labelledby','photo-title')
  dialog.innerHTML=`
    <header>
      ${badge(line)}
      <div><h2 id="photo-title">Photo mode</h2>
      <small>${escape(line.train.series)} · ${escape(location)}</small></div>
      <button class="btn photo-back" autofocus>${icon('ArrowLeft',18)}Back</button>
    </header>
    <div class="photo-image"><canvas aria-label="Photo preview"></canvas></div>
    <div class="photo-controls">
      <div class="photo-state">
        <div><b role="status"></b><span></span></div>
        <progress aria-label="Rendering progress"></progress>
        <small></small>
      </div>
      <button class="btn light photo-toggle" disabled>${icon('Pause',16)}Pause</button>
      <button class="btn amber photo-save" disabled>${icon('Camera',18)}Save PNG</button>
    </div>`
  const canvas=$('canvas',dialog) as HTMLCanvasElement,context=canvas.getContext('2d')!
  const status=$('[role=status]',dialog),counter=$('.photo-state span',dialog),detail=$('.photo-state small',dialog)
  const progress=$<HTMLProgressElement>('progress',dialog)
  const save=$<HTMLButtonElement>('.photo-save',dialog),toggle=$<HTMLButtonElement>('.photo-toggle',dialog)
  const job=new AbortController(),signal=job.signal
  let photo:PhotoRender|undefined,paused=false,rendering=false,limit=24,completed=0
  const size=()=>canvas.width+' × '+canvas.height
  const done=new Promise<void>(resolve=>signal.addEventListener('abort',()=>resolve(),{once:true}))
  function close(){
    if(signal.aborted)return
    job.abort()
    photo?.dispose()
    if(dialog.open)dialog.close()
    dialog.remove()
  }
  dialog.addEventListener('keydown',e=>e.stopPropagation(),{signal})
  dialog.addEventListener('cancel',e=>{e.preventDefault();close()},{signal})
  $('.photo-back',dialog).onclick=close
  owner.addEventListener('abort',close,{once:true,signal})
  save.onclick=()=>{
    save.disabled=true
    canvas.toBlob(blob=>{
      if(signal.aborted)return
      save.disabled=false
      if(!blob){detail.textContent='Couldn’t save the photo. Please try again.';return}
      const link=document.createElement('a')
      link.href=URL.createObjectURL(blob)
      link.download='subway-'+line.train.series+'-'+Date.now()+'.png'
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),30000)
    },'image/png')
  }
  function update(){
    if(!photo)return
    const count=completed,finished=count>=limit
    const label=finished?'Photo ready':paused?'Paused':'Path tracing'
    counter.textContent=count+' / '+limit
    progress.value=count
    if(status.textContent===label)return
    status.textContent=label
    detail.textContent=size()+' · Lighting passes'
    toggle.disabled=finished&&limit>=192
    toggle.innerHTML=finished?icon('Plus',17)+'Refine':paused?icon('Play',16)+'Continue':icon('Pause',16)+'Pause'
  }
  async function render(){
    if(rendering)return
    rendering=true
    let last=0
    while(!paused&&photo&&photo.samples<limit&&!signal.aborted){
      photo.sample()
      await frameReady(gl,signal)
      completed=photo.samples
      if(completed===1||completed===limit||paused||performance.now()-last>250){
        if(canvas.width!==photo.width||canvas.height!==photo.height){
          canvas.width=photo.width;canvas.height=photo.height
        }
        photo.show(context)
        if(completed===1)save.disabled=false
        last=performance.now()
      }
      update()
    }
    rendering=false
  }
  function fallback(error?:unknown){
    if(signal.aborted)return
    if(error)console.warn('Photo renderer unavailable',error)
    photo?.dispose();photo=undefined
    save.disabled=false
    progress.hidden=toggle.hidden=true
    status.textContent='Standard photo'
    counter.textContent=size()
    detail.textContent='Path tracing is unavailable on this device.'
  }
  async function start(){
    status.textContent='Preparing scene'
    detail.textContent='The train and camera are paused.'
    if(!renderer.extensions.has('EXT_color_buffer_float')||!(scene.environment instanceof CubeTexture))return fallback()
    const {PhotoRender}=await import('./scene/photo-render.ts')
    signal.throwIfAborted()
    const camera=world.camera.clone()
    const edge=matchMedia('(pointer: coarse)').matches?1280:1920
    photo=new PhotoRender(renderer,scene,camera,world.film.exposure,edge)
    await photo.prepare(scene,camera,signal)
    signal.throwIfAborted()
    progress.max=limit
    toggle.disabled=false
    toggle.onclick=()=>{
      if(!photo)return
      if(completed===limit){limit*=2;progress.max=limit;paused=true}
      paused=!paused
      update()
      if(!paused)void render().catch(fallback)
    }
    await render()
  }
  document.body.append(dialog)
  try{
    dialog.showModal()
    // Keep an immediate, clean preview and PNG fallback even on SDR devices.
    world.render()
    canvas.width=renderer.domElement.width;canvas.height=renderer.domElement.height
    context.drawImage(renderer.domElement,0,0)
    void start().catch(fallback)
    await done
  }finally{close()}
}
