import { createPaint } from './paint.js'

export function animateGallery(canvas,slides,active,onSwipe,onNote){
  const ctx=canvas.getContext('2d'),layer=canvas.parentElement
  const paint=createPaint(document.getElementById('paint'))
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let width,height,dx=0,dy=0,tx=0,ty=0,last=0,start,prev,light=0
  let lastNote=0,travel=0
  const motes=Array.from({length:85},() => ({
    x:Math.random(),y:Math.random(),f:Math.random()*6,s:Math.random()**3,a:Math.random()+.3
  }))
  function release(){
    if(start&&layer.hasPointerCapture(start.pointerId))layer.releasePointerCapture(start.pointerId)
    start=prev=null
    travel=0
    if(reduced.matches)paint.clear()
    layer.classList.remove('pressing')
  }
  function reset(){
    release()
    paint.clear()
    tx=ty=dx=dy=light=0
    slides.style.transform=''
    ctx.clearRect(0,0,width,height)
  }
  function resize(){
    width=innerWidth;height=innerHeight
    const d=Math.min(devicePixelRatio,1.5)
    canvas.width=width*d;canvas.height=height*d;ctx.setTransform(d,0,0,d,0,0)
    paint.reset()
    reset()
  }
  resize()
  addEventListener('resize',resize)
  addEventListener('blur',reset)
  reduced.addEventListener('change',reset)
  layer.onpointerdown=e=>{
    if(!active()||!e.isPrimary||e.button!==0)return
    start=prev=e
    layer.setPointerCapture(e.pointerId)
    layer.classList.add('pressing')
    onNote(e.clientX/width,e.clientY/height,.46)
    lastNote=e.timeStamp
  }
  layer.onpointermove=e=>{
    if(!active()||!e.isPrimary||start&&e.pointerId!==start.pointerId)return
    if(reduced.matches&&!start)return
    const x=e.clientX,y=e.clientY
    tx=x/width-.5;ty=y/height-.5;light=1
    const old=prev
    prev=e
    if(!old||old.pointerId!==e.pointerId)return
    const vx=x-old.clientX,vy=y-old.clientY,dist=Math.hypot(vx,vy)
    if(!dist)return
    travel+=dist
    if(travel>Math.max(32,width*.045)&&e.timeStamp-lastNote>(start?135:235)){
      onNote(x/width,y/height,Math.min(1,.23+dist/35)*(start?1:.55))
      lastNote=e.timeStamp;travel=0
    }
    const img=slides.querySelector('.slide.show')
    if(!img||img.alt!==active().name)return
    const rect=slides.getBoundingClientRect()
    if(!rect.width||!rect.height)return
    const sx=width/rect.width,sy=height/rect.height
    const hit=paint.stroke(img,(x-rect.left)*sx,(y-rect.top)*sy,vx*sx,vy*sy,!!start)
    if(start&&hit)layer.classList.add('tried')
  }
  layer.onpointerleave=()=>{if(!start){tx=ty=0;prev=null}}
  layer.onpointerup=e=>{
    if(!start||e.pointerId!==start.pointerId)return
    const x=e.clientX-start.clientX,y=e.clientY-start.clientY
    const swipe=e.pointerType==='touch'&&e.timeStamp-start.timeStamp<360&&
      Math.abs(x)>width*.28&&Math.abs(x)>Math.abs(y)*2
    release()
    if(swipe)onSwipe(x<0?1:-1)
  }
  layer.onlostpointercapture=layer.onpointercancel=e=>{
    if(start?.pointerId===e.pointerId)release()
  }
  function frame(t){
    requestAnimationFrame(frame)
    const work=active()
    if(!work)return
    paint.draw(t,!!start)
    if(reduced.matches||t-last<32)return
    last=t
    if(work.flat){slides.style.transform='';return}
    dx+=(tx-dx)*.07;dy+=(ty-dy)*.07;light*=.975
    slides.style.transform='scale(1.025) translate('+(-dx*1.8)+'%,'+(-dy*1.8)+'%)'
    ctx.clearRect(0,0,width,height)
    ctx.globalCompositeOperation='lighter'
    if(light>.01){
      const x=width*(tx+.5),y=height*(ty+.5)
      const lamp=ctx.createRadialGradient(x,y,0,x,y,width*.18)
      lamp.addColorStop(0,'rgba(255,224,160,'+(.085*light)+')')
      lamp.addColorStop(1,'rgba(255,228,172,0)')
      ctx.fillStyle=lamp;ctx.fillRect(0,0,width,height)
    }
    for(const m of motes){
      const beat=t*.00065*m.a+m.f
      const px=((m.x*width+Math.sin(beat)*16+width)%width)-dx*m.s*35
      const py=(m.y*height+(height-(t*.005*m.a)%height))%height-dy*m.s*30
      ctx.globalAlpha=(.5+.46*Math.sin(beat))*(.32+m.s*.48)
      ctx.fillStyle='#ffe4a1';ctx.beginPath();ctx.arc(px,py,.58+1.41*m.s,0,Math.PI*2);ctx.fill()
    }
    ctx.globalAlpha=1
  }
  requestAnimationFrame(frame)
  return reset
}
