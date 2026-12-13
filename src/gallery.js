// The cover stays on the original scan. Only the light and airborne flecks move.
export function animateGallery(canvas, slides, active, onSwipe) {
  const ctx=canvas.getContext('2d'), layer=canvas.parentElement
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let width,height,dx=0,dy=0,tx=0,ty=0,last=0,start=null,light=0
  const motes=Array.from({length:85},()=>({
    x:Math.random(), y:Math.random(), f:Math.random()*6, s:Math.random()**3, a:Math.random()+.3
  }))
  function resize(){
    width=innerWidth;height=innerHeight
    const d=Math.min(devicePixelRatio,1.5)
    canvas.width=width*d;canvas.height=height*d;ctx.setTransform(d,0,0,d,0,0)
  }
  resize()
  addEventListener('resize',resize)
  layer.onpointermove=e=>{
    tx=e.clientX/width-.5;ty=e.clientY/height-.5;light=1
  }
  layer.onpointerleave=()=>{tx=ty=0}
  layer.onpointerdown=e=>{start=e;layer.setPointerCapture(e.pointerId)}
  layer.onpointerup=e=>{
    if(!start)return
    const x=e.clientX-start.clientX,y=e.clientY-start.clientY
    if(Math.abs(x)>40&&Math.abs(x)>Math.abs(y)*1.3)onSwipe(x<0?1:-1)
    start=null
  }
  function frame(t){
    requestAnimationFrame(frame)
    if(t-last<32||!active()||reduced.matches)return
    last=t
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
}
