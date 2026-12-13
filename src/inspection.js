// The artwork is fitted without the cover crop, display filter or parallax.
// All offsets are in screen pixels relative to the centre of the viewport.
export function inspectArtwork(app,source){
  if(app.inert)return
  const previous=document.activeElement
  const pane=document.createElement('div')
  pane.className='inspection'
  pane.setAttribute('role','dialog')
  pane.setAttribute('aria-modal','true')
  pane.setAttribute('aria-label',source.alt)
  const img=source.cloneNode()
  img.className='inspect'
  img.removeAttribute('style')
  pane.innerHTML=`<div class="inspect-tools">
    <button class="glass circle" aria-label="缩小" title="缩小 (−)">−</button>
    <button class="glass circle" aria-label="放大" title="放大 (+)">+</button>
    <button class="glass fit" title="适应窗口 (0)" aria-label="适应窗口">100%</button>
    <a class="glass" title="保存图片"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v4q0 1 1 1h14q1 0 1-1v-4"/></svg>保存</a>
    <button class="glass" title="返回画廊 (Esc)">返回</button>
  </div>`
  const [less,more,fit,back]=pane.querySelectorAll('button')
  const save=pane.querySelector('a')
  save.href=source.src
  save.download='画境-'+source.alt+'.webp'
  const music=document.getElementById('music')
  const home=music.parentElement
  pane.prepend(img)
  pane.append(music)
  const pointers=new Map()
  let scale=1,x=0,y=0,tap,lastTap
  function apply(){
    const w=pane.clientWidth,h=pane.clientHeight
    const fitScale=Math.min(w/img.naturalWidth,h/img.naturalHeight)
    if(!Number.isFinite(fitScale))return
    const dx=Math.max(0,(img.naturalWidth*fitScale*scale-w)/2)
    const dy=Math.max(0,(img.naturalHeight*fitScale*scale-h)/2)
    x=Math.min(dx,Math.max(-dx,x))
    y=Math.min(dy,Math.max(-dy,y))
    img.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')'
    img.style.cursor=scale>1?'grab':'zoom-in'
    fit.textContent=Math.round(scale*100)+'%'
  }
  function zoom(amount,cx=0,cy=0,moveX=0,moveY=0){
    const next=Math.max(1,Math.min(6,scale*amount))
    x=cx+(x-cx)*next/scale+moveX
    y=cy+(y-cy)*next/scale+moveY
    scale=next
    apply()
  }
  less.onclick=()=>zoom(1/1.5)
  more.onclick=()=>zoom(1.5)
  fit.onclick=()=>zoom(1/scale)
  img.onwheel=e=>{
    e.preventDefault()
    zoom(e.deltaY<0?1.18:1/1.18,e.clientX-innerWidth/2,e.clientY-innerHeight/2)
  }
  img.onpointerdown=e=>{
    if(e.button!==0)return
    img.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,e)
    tap=pointers.size===1?e:null
  }
  const distance=(a,b)=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
  img.onpointermove=e=>{
    const prev=pointers.get(e.pointerId)
    if(!prev)return
    if(tap&&distance(tap,e)>6)tap=null
    pointers.set(e.pointerId,e)
    const dx=e.clientX-prev.clientX,dy=e.clientY-prev.clientY
    if(pointers.size===1)zoom(1,0,0,dx,dy)
    if(pointers.size===2){
      const other=[...pointers.values()].find(p=>p.pointerId!==e.pointerId)
      const factor=distance(other,e)/Math.max(1,distance(other,prev))
      zoom(factor,(prev.clientX+other.clientX-innerWidth)/2,
        (prev.clientY+other.clientY-innerHeight)/2,dx/2,dy/2)
    }
  }
  img.onpointercancel=img.onlostpointercapture=e=>{
    if(pointers.delete(e.pointerId))tap=null
  }
  img.onpointerup=e=>{
    pointers.delete(e.pointerId)
    if(tap&&e.timeStamp-tap.timeStamp<330){
      if(lastTap&&e.timeStamp-lastTap.timeStamp<330&&distance(e,lastTap)<26){
        zoom(scale>1?1/scale:2.5,e.clientX-innerWidth/2,e.clientY-innerHeight/2)
        lastTap=null
      }else lastTap=e
    }else lastTap=null
    tap=null
  }
  // Leave the painted area unobstructed while the viewer is still.
  let idle
  function reveal(){
    clearTimeout(idle)
    pane.classList.remove('idle')
    idle=setTimeout(()=>{if(document.getElementById('mixer').hidden)pane.classList.add('idle')},3600)
  }
  for(const event of ['pointermove','pointerdown','wheel','focusin']){
    pane.addEventListener(event,reveal,{passive:true})
  }
  back.onclick=()=>{
    clearTimeout(idle)
    removeEventListener('resize',apply)
    removeEventListener('keydown',onKey)
    home.prepend(music)
    pane.remove()
    app.inert=false
    previous?.focus()
  }
  function onKey(e){
    if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||e.target.matches?.('input,select'))return
    reveal()
    const key=e.key
    if(key==='Escape')back.click()
    else if(key==='+'||key==='=')more.click()
    else if(key==='-')less.click()
    else if(key==='0')fit.click()
    else if(key.startsWith('Arrow')){
      zoom(1,0,0,(Number(key==='ArrowLeft')-Number(key==='ArrowRight'))*80,
        (Number(key==='ArrowUp')-Number(key==='ArrowDown'))*80)
    }else return
    e.preventDefault()
    e.stopPropagation()
  }
  app.inert=true
  document.body.append(pane)
  img.onload=apply
  addEventListener('resize',apply)
  addEventListener('keydown',onKey)
  apply()
  back.focus()
  reveal()
}
