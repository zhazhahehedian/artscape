import * as T from 'three'
import * as S from './shaders.js'
import { painter, rgb } from './painter.js'
import { landscape } from './landscapes.js'
import { flight } from './flight.js'
import { river } from './river.js'
import { storm, film } from './storm.js'
import { works } from './catalog.js'

// Each route is a sequence of [x, eye height, z, yaw, pitch] in metres/radians.
// The shared spline lets the viewer pause a tour, look around, then resume it.
const settings={
  starry:{
    fog:'#466195',fade:[7,54],limit:[16,-26,22],
    path:[[0,2.25,12,.015,.165],[.24,1.91,6,-.08,.14],[-.24,1.69,1,.07,.13],[-.38,1.73,-4,.31,.24],[.1,4.8,-10,1.23,.18],[.3,8.4,-15,2.31,-.06],[0,8.8,-21,2.97,-.15]]
  },
  wheat:{
    fog:'#b4cee1',fade:[9,57],limit:[17,-16,18],
    path:[[0,1.96,12,0,.033],[.52,1.66,7,.14,.05],[.36,1.48,2,-.02,.03],[-1,1.59,-3,-.21,.075],[-.77,1.7,-9,.34,.061],[0,2.45,-12,1.4,.042],[-.2,2.05,-14,3.12,.018]]
  },
  pond:{
    fog:'#82a38c',fade:[6,39],limit:[5.35,-19,19],
    path:[[0,1.8,12,0,-.105],[.35,1.25,7,-.12,-.11],[-.43,.79,3,.06,-.064],[.16,.86,-1.7,.05,.017],[.62,.94,-5,.42,-.11],[.1,1.44,-9,1.92,-.1],[0,1.47,-14,3.142,-.064]]
  },
  jade:{
    fog:'#dbbc82',fade:[8,46],limit:[12,-24,22],
    path:[[0,2.1,12,.009,.084],[-.58,1.42,6,.095,.08],[-1.37,1.39,1,.68,.13],[-2.15,1.36,-2.4,1.31,.135],[-.42,1.62,-8,.33,.14],[-.8,2,-15,-.29,.075],[0,2.4,-20,0,.135]]
  },
  galilee:{fog:'#96816c',fade:[8,60],limit:[28,-28,28],duration:27.6,path:film},
  qingming:{
    fog:'#d2b68a',fade:[7,53],limit:[8.1,-37,24],duration:52,
    path:[[.15,3.48,19,0,-.055],[-1.3,2.85,12.5,.22,-.009],[-1.2,1.78,6.6,.27,.036],[.18,1.48,1,0,.032],[1.24,2.18,-5.2,-.48,.021],[1.39,3.65,-12,-1.65,-.116],[-.4,7.2,-18,-2.76,-.218],[-1.1,11.3,-21,-3.23,-.326]]
  },
  dawn:{
    fog:'#94adb0',fade:[5,76],limit:[34,-43,27],
    path:[[0,1.97,12,0,-.049],[-.82,1.42,6,.22,-.052],[-1.44,1.25,1,.33,-.027],[-1.8,1.29,-5,-.18,-.06],[-.2,1.51,-12,.06,.004],[3.1,1.7,-21,.07,.01],[3,2,-34,.16,.035]]
  }
}
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
function along(path,s){
  const t=clamp(s,0,1)*(path.length-1),k=Math.floor(t)
  const row=d=>path[clamp(k+d,0,path.length-1)]
  const u=t-k
  return row(0).map((p,i)=>{
    const q=row(1)[i]
    let m=(q-row(-1)[i])*.5,n=(row(2)[i]-p)*.5
    if(path===film){
      // Monotone tangents keep the lens outside the hull as the film jumps
      // between a tight portrait and the distant storm establishing shot.
      const tangent=(a,b)=>a*b>0?2*a*b/(a+b):0
      m=tangent(p-row(-1)[i],q-p)
      n=tangent(q-p,row(2)[i]-q)
    }
    return p+u*(m+u*(3*(q-p)-2*m-n+u*(2*(p-q)+m+n)))
  })
}

export function createWorld(canvas,stick,onTour){
  const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'})
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(60,1,.055,290)
  const mirror=new T.PerspectiveCamera(60,1,.055,290)
  const buffer=new T.WebGLRenderTarget(1,1)
  const reflected=new T.WebGLRenderTarget(1,1)
  const uniforms={
    focus:{value:0},flash:{value:0},impulse:{value:new T.Vector3(0,0,-16)},index:{value:0},time:{value:0},fog:{value:null},visibility:{value:null},
    art:{value:null},reflection:{value:reflected.texture},scene:{value:buffer.texture},
    medium:{value:0},resolution:{value:new T.Vector2()}
  }
  function surface(geometry,vertexShader,fragmentShader){
    const m=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:T.DoubleSide}))
    m.frustumCulled=false
    return m
  }
  const sky=surface(new T.SphereGeometry(173,40,24),S.skyVert,S.skyFrag)
  sky.material.depthWrite=false
  sky.renderOrder=-10
  const water=surface(new T.PlaneGeometry(340,340).rotateX(-Math.PI*.5),S.waterVert,S.waterFrag)
  const post=new T.Scene()
  const pass=surface(new T.PlaneGeometry(2,2),S.finalVert,S.finalFrag)
  post.add(pass)
  const postCamera=new T.Camera()
  const keys=new Set(),pointers=new Map()
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let id,cfg,flock,tap,sea,zoomBias=0,running=false,paused=false,auto=false,route=0,customLook=[0,0],rejoin=0
  let cam=[0,2,12,0,0],axis=[0,0],fov=60,goalFov=60,frameId,last,ratio=1
  let nFrames=0,frameStart=0,elapsed=0,walkDistance=0
  function build(name,img){
    if(id===name)return
    for(const child of [...scene.children]){
      scene.remove(child)
      if(child!==sky&&child!==water){
        child.traverse(part=>{
          part.material?.dispose()
          part.geometry?.dispose()
        })
      }
    }
    uniforms.art.value?.dispose()
    cfg=settings[name]
    uniforms.index.value=works.findIndex(w=>w.id===name)
    const tex=new T.Texture(img)
    tex.needsUpdate=true
    uniforms.art.value=tex
    uniforms.fog.value=new T.Vector3(...rgb(cfg.fog))
    uniforms.visibility.value=new T.Vector2(...cfg.fade)
    sea=null
    uniforms.focus.value=0;uniforms.flash.value=0
    if(name==='galilee')sea=storm(scene,uniforms)
    else scene.add(sky)
    if(['pond','dawn','jade','qingming'].includes(name))scene.add(water)
    if(name==='qingming')river(painter(scene,uniforms))
    else if(!sea)landscape(name,painter(scene,uniforms))
    flock=flight(scene,name)
    id=name
  }
  function dimensions(w,h){
    renderer.setSize(w,h,false)
    uniforms.resolution.value.set(w,h)
    buffer.setSize(w,h)
    if(water.parent)reflected.setSize(Math.ceil(w*.58),Math.ceil(h*.58))
    camera.aspect=w/h
    camera.updateProjectionMatrix()
  }
  function fit(){
    if(!running)return
    const pixelRatio=Math.min(devicePixelRatio,1.65,Math.sqrt(2400000/(innerWidth*innerHeight)))*ratio
    dimensions(Math.round(innerWidth*pixelRatio),Math.round(innerHeight*pixelRatio))
    if(paused)render()
  }
  function render(){
    if(water.parent){
      water.visible=false
      mirror.copy(camera)
      mirror.position.y*=-1
      mirror.rotation.x*=-1
      renderer.setRenderTarget(reflected)
      renderer.render(scene,mirror)
      water.visible=true
    }
    renderer.setRenderTarget(buffer)
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    renderer.render(post,postCamera)
  }
  function setAuto(value){
    auto=value
    onTour(value)
  }
  function toggleTour(){
    if(!auto){
      if(sea){
        if(route>=1)reset()
        customLook=[0,0];rejoin=1
        setAuto(true)
        return
      }
      let best=Infinity
      for(let j=0;j<=96;j++){
        const p=along(cfg.path,j/96),dist=Math.hypot(cam[0]-p[0],cam[2]-p[2])
        if(dist<best){best=dist;route=j/96}
      }
      if(route>.982){reset();route=0}
      rejoin=1
      customLook=[0,0]
    }
    setAuto(!auto)
  }
  function reset(){
    setAuto(false)
    route=0
    flock.clear()
    cam=[...cfg.path[0]]
    customLook=[0,0]
    rejoin=0
    zoomBias=0
    if(sea){
      sea.update(elapsed,0,false,reduced.matches)
      cam=sea.frame(cam,innerWidth<innerHeight)
    }
    fov=goalFov=sea?cam[5]:innerWidth<innerHeight?72:60
    step(0)
  }
  function turn(yaw,pitch){
    if(auto){
      customLook[0]+=yaw;customLook[1]=clamp(customLook[1]+pitch,-1.21,1.17)
    }else{
      cam[3]+=yaw;cam[4]=clamp(cam[4]+pitch,-1.28,1.28)
    }
  }
  function step(dt){
    const held=k=>+keys.has(k)
    const dx=held('d')-held('a')+axis[0],dz=held('w')-held('s')-axis[1]
    const speed=Math.hypot(dx,dz),moving=speed>.01
    if(auto&&moving)setAuto(false)
    turn((held('arrowright')-held('arrowleft'))*dt*1.04,(held('arrowup')-held('arrowdown'))*dt*.84)
    if(auto){
      route=Math.min(1,route+dt/(cfg.duration||(id==='dawn'?45:36)))
      let next=along(cfg.path,route)
      if(sea){
        sea.update(elapsed,route,auto,reduced.matches)
        next=sea.frame(next,innerWidth<innerHeight)
        goalFov=clamp(next[5]+zoomBias,29,91)
      }
      next[3]+=customLook[0];next[4]=clamp(next[4]+customLook[1],-1.28,1.28)
      if(rejoin>0){
        const yaw=next[3]-cam[3]
        next[3]=cam[3]+Math.atan2(Math.sin(yaw),Math.cos(yaw))
        cam=cam.map((v,i)=>v+(next[i]-v)*(1-Math.exp(-dt*4)))
        rejoin-=dt*.52
      }else cam=next
      if(route===1)setAuto(false)
    }else if(moving){
      const stride=(held('shift')?5.5:2.85)*dt/Math.max(1,speed)
      const s=Math.sin(cam[3]),c=Math.cos(cam[3])
      const [xbound,zmin,zmax]=cfg.limit
      let x=clamp(cam[0]+(s*dz+c*dx)*stride,-xbound,xbound)
      let z=clamp(cam[2]+(-c*dz+s*dx)*stride,zmin,zmax)
      if(id==='starry'&&z<-4.1&&z>-24){
        if(cam[0]<-1.55||cam[0]>1.45)z=cam[2]
        else x=clamp(x,-1.55,1.45)
      }
      if(id==='jade'&&z<-.2&&z>-8){
        if(cam[0]>1.6)z=cam[2]
        else x=Math.min(x,1.6)
      }
      if(id==='qingming'){
        for(const [cx,cz] of [[5.65,7],[-5.75,-8]]){
          if(Math.abs(x-cx)<2.34&&Math.abs(z-cz)<5.2){
            if(Math.abs(cam[0]-cx)<2.34)z=cam[2]
            else x=cam[0]
          }
        }
        if(Math.abs(z)<3.2)x=clamp(x,-6.4,6.4)
      }
      cam[0]=x;cam[2]=z
      walkDistance+=stride
      const target=sea?sea.height(x,z,elapsed):water.parent?(id==='pond'?.91:id==='qingming'?1.72:1.43):1.74
      cam[1]+=(target-cam[1])*(1-Math.exp(-dt*2.8))
    }
    if(sea&&!auto)sea.update(elapsed,route,false,reduced.matches)
    fov+=(goalFov-fov)*(1-Math.exp(-dt*9))
    camera.fov=fov
    camera.updateProjectionMatrix()
    const bob=reduced.matches?0:water.parent?.032*Math.sin(elapsed*1.5):moving?.029*Math.sin(walkDistance*3.5):0
    camera.position.set(cam[0],cam[1]+bob,cam[2])
    camera.rotation.set(cam[4],-cam[3],0,'YXZ')
    uniforms.time.value=elapsed
    flock.tick(dt)
  }
  function loop(now){
    if(!running||paused)return
    if(now-last<10){frameId=requestAnimationFrame(loop);return}
    const dt=Math.min(.1,(now-last)*.001)
    last=now;elapsed+=dt
    step(dt)
    render()
    // Reduce resolution on sustained slow frames. Screenshots always render
    // directly into a target of the requested size, independent of this cap.
    nFrames++
    if(now-frameStart>1650&&nFrames>3){
      const fps=nFrames*1000/(now-frameStart)
      if(fps<30&&ratio>.55){ratio=Math.max(.55,ratio*.78);fit()}
      else if(fps>56&&ratio<.99){ratio=Math.min(1,ratio+.06);fit()}
      frameStart=now;nFrames=0
    }
    frameId=requestAnimationFrame(loop)
  }
  function release(){
    keys.clear();axis=[0,0];pointers.clear()
    stick.firstElementChild.style.transform=''
  }
  function resume(){
    cancelAnimationFrame(frameId)
    last=frameStart=performance.now()
    nFrames=0
    frameId=requestAnimationFrame(loop)
  }
  function pause(value){
    paused=value
    release()
    if(value)cancelAnimationFrame(frameId)
    else if(running)resume()
  }
  async function start(name,img){
    build(name,img)
    running=true;paused=false
    ratio=1;elapsed=0;uniforms.medium.value=0
    reset();setAuto(!reduced.matches)
    fit()
    uniforms.impulse.value.z=-16
    step(0)
    render()
    // Let the GPU finish its first complete frame before fading the scan out.
    const gl=renderer.getContext()
    const ready=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
    gl.flush()
    if(ready){
      while(gl.clientWaitSync(ready,0,0)===gl.TIMEOUT_EXPIRED&&!gl.isContextLost()){
        await new Promise(r=>requestAnimationFrame(r))
      }
      gl.deleteSync(ready)
    }
    if(gl.isContextLost()){stop();throw Error('WebGL context lost')}
    render()
    resume()
  }
  function stop(){
    running=false
    cancelAnimationFrame(frameId)
    release()
  }
  function capture(w,h){
    return new Promise((resolve,reject)=>{
      try{
        dimensions(w,h)
        render()
        if(canvas.width!==w||canvas.height!==h)throw Error('Render size unavailable')
        canvas.toBlob(data=>data?resolve(data):reject(Error('Image encoding failed')),'image/jpeg',.96)
      }finally{fit()}
    })
  }
  addEventListener('resize',fit)
  addEventListener('blur',release)
  addEventListener('keydown',e=>{
    if(!running||paused||e.metaKey||e.ctrlKey||e.altKey)return
    const k=e.key.toLowerCase()
    if(['w','s','a','d','shift','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){
      keys.add(k);e.preventDefault()
    }
  })
  addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
  canvas.addEventListener('wheel',e=>{
    if(!running||paused)return
    e.preventDefault()
    if(sea&&auto)zoomBias=clamp(zoomBias+e.deltaY*.031,-14,25)
    else goalFov=clamp(goalFov+e.deltaY*.031,29,91)
  },{passive:false})
  canvas.onpointerdown=e=>{
    if(!running||paused)return
    tap=pointers.size?null:e
    pointers.set(e.pointerId,e)
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
    const prev=pointers.get(e.pointerId)
    if(!prev)return
    if(tap&&Math.hypot(tap.clientX-e.clientX,tap.clientY-e.clientY)>7)tap=null
    if(pointers.size>1){
      const other=[...pointers.values()].find(p=>p.pointerId!==e.pointerId)
      const span=p=>Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY)
      const change=(span(prev)-span(e))*.12
      if(sea&&auto)zoomBias=clamp(zoomBias+change,-14,25)
      else goalFov=clamp(goalFov+change,29,91)
    }else{
      const s=fov*.026/Math.min(innerHeight,innerWidth)
      turn((prev.clientX-e.clientX)*s,(e.clientY-prev.clientY)*s)
    }
    pointers.set(e.pointerId,e)
  }
  canvas.onlostpointercapture=canvas.onpointercancel=e=>pointers.delete(e.pointerId)
  canvas.onpointerup=e=>{
    pointers.delete(e.pointerId)
    if(!tap||!running||paused||e.timeStamp-tap.timeStamp>600)return
    tap=null
    const ray=new T.Raycaster()
    ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera)
    const {origin,direction}=ray.ray
    const dist=direction.y<-.03?-origin.y/direction.y:8
    const hit=ray.ray.at(Math.min(22,dist),new T.Vector3())
    if(sea){sea.flash(elapsed);uniforms.impulse.value.set(hit.x,hit.z,elapsed);return}
    if(water.parent&&direction.y<-.03)uniforms.impulse.value.set(hit.x,hit.z,elapsed)
    if(id==='wheat')hit.y=Math.max(.81,hit.y)
    flock.release(hit,cam[3])
  }
  function joystick(e){
    const rect=stick.getBoundingClientRect(),r=rect.width/2
    const x=e.clientX-rect.x-r,y=e.clientY-rect.y-r
    const d=Math.max(r*.61,Math.hypot(x,y))
    axis=[x/d,y/d]
    stick.firstElementChild.style.transform='translate('+axis[0]*r*.6+'px,'+axis[1]*r*.6+'px)'
  }
  stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);joystick(e)}
  stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))joystick(e)}
  stick.onlostpointercapture=stick.onpointerup=stick.onpointercancel=()=>{
    axis=[0,0];stick.firstElementChild.style.transform=''
  }
  return {start,stop,pause,toggleTour,reset,capture,style:i=>{uniforms.medium.value=i}}
}
