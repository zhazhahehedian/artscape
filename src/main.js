import { works } from './catalog.js'
import { Soundscape } from './audio.js'
import { animateGallery } from './gallery.js'

const $=id=>document.getElementById(id)
const app=$('app'), gallery=$('slides'), modal=$('modal'), audio=new Soundscape()
const mobile=matchMedia('(max-aspect-ratio: 4/5)')
const touch=matchMedia('(pointer: coarse)')
const number=n=>String(n).padStart(2,'0')
const buttons=[],images=[]
$('total').textContent=number(works.length)
let index=-1,walking=false,loading=false,world,sound=false,noticeTimer,material=0
const styles=['厚涂','点彩','柔彩']
const work=()=>works[index]
const url=(id,preview=false)=>'./art/'+id+(preview?'-sm':'')+'.webp'
function notify(text,ms=2800){
  clearTimeout(noticeTimer)
  $('notice').textContent=text
  $('notice').classList.toggle('visible',!!text)
  noticeTimer=setTimeout(()=>$('notice').classList.remove('visible'),ms)
}
function position(){
  images.forEach((img,i)=>img.style.objectPosition=mobile.matches?works[i].mobile:works[i].focus)
}
for(const [i,w] of works.entries()){
  const b=document.createElement('button')
  b.className='pick'
  b.title=w.name
  b.setAttribute('aria-label',w.name)
  b.innerHTML='<img draggable="false" src="'+url(w.id,true)+'" alt="">'
  b.onclick=()=>select(i)
  $('picks').append(b)
  buttons.push(b)
  const img=new Image()
  img.alt=w.name
  img.className='slide'
  img.draggable=false
  img.style.filter=w.filter
  images.push(img)
  gallery.append(img)
}
position()
mobile.addEventListener('change',position)
function select(i){
  if(loading||walking)return
  i=(i+works.length)%works.length
  if(i===index)return
  index=i
  const w=work(),img=images[i]
  if(!img.hasAttribute('src'))img.src=url(w.id)
  if(i!==0)gallery.dataset.bright='true'
  else delete gallery.dataset.bright
  const show=()=>{
    if(index!==i)return
    images.forEach((image,j)=>image.classList.toggle('show',i===j))
  }
  img.decode().then(show,()=>{
    if(!img.src.endsWith('-sm.webp'))img.src=url(w.id,true)
    show()
  })
  gallery.style.background='center / cover url("'+url(w.id,true)+'")'
  $('name').textContent=w.name
  $('name').classList.toggle('long',w.name.length>4)
  $('name').classList.toggle('epic',w.name.length>6)
  app.dataset.active=w.id
  $('english').textContent=w.en
  $('artist').textContent=w.artist
  $('date').textContent=w.date
  $('current').textContent=number(i+1)
  $('place').textContent=w.name
  app.style.setProperty('--progress',((i+1)*100/works.length)+'%')
  buttons.forEach((b,j)=>b.setAttribute('aria-current',j===i?'true':'false'))
  $('identity').classList.remove('in')
  void $('identity').offsetWidth
  $('identity').classList.add('in')
  audio.setScene(w.id)
  document.title=w.name+' · 画境 ARTSCAPE'
  history.replaceState(null,'',i||location.hash?'#'+w.id:location.pathname+location.search)
}
select(Math.max(0,works.findIndex(w=>w.id===location.hash.slice(1))))
$('prev').onclick=()=>select(index-1)
$('next').onclick=()=>select(index+1)
animateGallery($('dust'),gallery,()=>!walking&&!modal.open,n=>select(index+n))
let wheelTime=-1000
$('gallery').addEventListener('wheel',e=>{
  const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
  if(Math.abs(delta)<20||performance.now()-wheelTime<850||e.ctrlKey)return
  wheelTime=performance.now()
  select(index+Math.sign(delta))
})
$('sound').onclick=async()=>{
  try{sound=await audio.setEnabled(!sound)}catch{notify('当前设备无法开启声音');return}
  $('sound').setAttribute('aria-pressed',sound)
  $('soundLabel').textContent=sound?'声音开':'声音关'
  $('sound').title=(sound?'关闭':'开启')+'声音 (M)'
  $('sound').setAttribute('aria-label',$('sound').title)
}
if(!document.fullscreenEnabled)$('fullscreen').hidden=true
$('fullscreen').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }catch{notify('浏览器未允许全屏')}
}
document.addEventListener('fullscreenchange',()=>{
  $('fullscreen').querySelector('use').setAttribute('href',document.fullscreenElement?'#shrink':'#expand')
  $('fullscreen').title=document.fullscreenElement?'退出全屏 (F)':'全屏 (F)'
})
function openPanel(html){
  $('contents').innerHTML=html
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
  notify('')
  if(walking){wake();world.pause(true)}
}
modal.onclose=()=>{if(walking){wake();world.pause(false)}}
modal.onclick=e=>{if(e.target===modal)modal.close()}
$('dismiss').onclick=()=>modal.close()
$('details').onclick=()=>{
  const w=work()
  openPanel(`<small>${w.en}</small><h2 id="dialogTitle">${w.name}</h2>
    <img src="${images[index].src}" alt="${w.name}">
    <p class="meta">${w.artist} · ${w.date} · ${w.style}</p>
    <p>${w.note}</p><p class="source">${w.original?'<a href="'+w.source+'" target="_blank" rel="noopener noreferrer">灵感来自掂cc的同名短片 ↗</a> · 封面由 AI 绘制':w.museum+'藏'}</p>
    <button class="option" id="inspect">放大看${w.original?'画作':'原作'}</button>`)
  $('inspect').onclick=()=>{modal.close();inspect()}
}
$('guide').onclick=()=>{
  const rows=touch.matches?
    [['切换作品','左右轻扫'],['移动','拖动摇杆'],['转动视角','滑动画面'],['放大或缩小','双指捏合'],['漫游与笔触','屏幕下方工具栏']]:
    [['切换画作','← →　或滚轮'],['走进画中 / 返回','Enter　/　Esc'],['向前后左右移动','W　A　S　D'],['环顾四周','按住拖动或方向键'],['调整视野','滚轮'],['自动漫游 / 回到起点','R　/　0'],['切换笔触 / 保存画面','V　/　E'],['隐藏工具栏','H'],['声音 / 全屏','M　/　F']]
  openPanel(`<small>Visitor guide</small><h2 id="dialogTitle">观展指南</h2>
    <p>${work().route} ${work().id==='galilee'?'轻点海面呼唤雷光。开启声音，听风声里浮现的合唱。':'在画里轻点一下，惊起飞鸟、唤出流萤，或让水面泛起涟漪。'}</p>
    <dl>${rows.map(([a,b])=>'<dt>'+a+'</dt><dd>'+b+'</dd>').join('')}</dl>
    <p class="source">画廊收录六幅古典画作和一部原创特别篇。漫游空间依据画中景物重新构建。</p>`)
}
function inspect(){
  const img=images[index].cloneNode()
  img.className='inspect';img.removeAttribute('style')
  let scale=1,x=0,y=0,drag=null
  const apply=()=>{
    x=Math.min(innerWidth*(scale-1)/2,Math.max(-innerWidth*(scale-1)/2,x))
    y=Math.min(innerHeight*(scale-1)/2,Math.max(-innerHeight*(scale-1)/2,y))
    img.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')'
  }
  const zoom=amount=>{scale=Math.max(1,Math.min(6,scale*amount));apply()}
  img.onwheel=e=>zoom(e.deltaY<0?1.18:.85)
  img.onpointerdown=e=>{drag=e;img.setPointerCapture(e.pointerId)}
  img.onpointermove=e=>{if(drag){x+=e.clientX-drag.clientX;y+=e.clientY-drag.clientY;drag=e;apply()}}
  img.onpointerup=img.onpointercancel=()=>drag=null
  const pane=document.createElement('div')
  pane.className='inspection'
  pane.innerHTML='<div><button class="glass circle" aria-label="缩小">−</button><button class="glass circle" aria-label="放大">+</button><button class="glass">返回</button></div>'
  const controls=pane.querySelectorAll('button')
  controls[0].onclick=()=>zoom(1/1.5)
  controls[1].onclick=()=>zoom(1.5)
  controls[2].onclick=()=>{pane.remove();app.inert=false}
  pane.prepend(img)
  app.inert=true
  document.body.append(pane)
  controls[2].focus()
}
function tourUI(on){
  $('auto').setAttribute('aria-pressed',on)
  $('auto').querySelector('use').setAttribute('href',on?'#pause':'#tour')
  $('auto').querySelector('span').textContent=on?'暂停漫游':'自动漫游'
}
async function enter(){
  if(walking||loading)return
  loading=true
  $('enter').disabled=true
  $('enter').querySelector('span').textContent='正在入画'
  try{
    const [module]=await Promise.all([import('./world.js'),images[index].decode()])
    world??=module.createWorld($('world'),$('stick'),tourUI)
    await world.start(work().id,images[index])
    walking=true
    material=0
    $('style').querySelector('span').textContent=styles[0]
    app.classList.add('walk')
    wake()
    audio.chime()
    const hint=touch.matches?'拖动摇杆移动，滑动画面环顾四周':'W A S D 移动　·　拖动环顾四周　·　滚轮调整视野'
    notify(work().id==='galilee'?'轻点海面呼唤雷光　·　拖动环顾四周':hint,4100)
  }catch(error){
    console.error(error)
    openPanel('<small>Art viewer</small><h2 id="dialogTitle">原作细看</h2><p>立体漫游暂时无法启动。请确认浏览器已开启硬件加速并支持 WebGL 2，也可以先放大原作欣赏笔触。</p><button class="option" id="flat">放大看原作</button>')
    $('flat').onclick=()=>{modal.close();inspect()}
  }finally{
    loading=false
    $('enter').disabled=false
    $('enter').querySelector('span').textContent='走进画中'
  }
}
let idleTimer
function wake(){
  if(!walking)return
  app.classList.remove('quiet')
  clearTimeout(idleTimer)
  idleTimer=setTimeout(()=>{
    if(walking&&!modal.open)app.classList.add('quiet')
  },7400)
}
for(const type of ['pointerdown','pointermove','wheel','focusin']){
  addEventListener(type,wake,{passive:true})
}
addEventListener('keydown',e=>{if(e.key.toLowerCase()!=='h')wake()})
function leave(){
  if(!walking)return
  walking=false
  app.classList.remove('walk','quiet')
  world.stop()
  notify('')
}
$('enter').onclick=enter
$('leave').onclick=leave
$('auto').onclick=()=>world.toggleTour()
$('resetView').onclick=()=>world.reset()
$('style').onclick=()=>{
  material=(material+1)%styles.length
  world.style(material)
  $('style').querySelector('span').textContent=styles[material]
}
$('capture').onclick=()=>{
  openPanel(`<small>Postcard</small><h2 id="dialogTitle">保存画面</h2>
    <p>将当前视角重绘为一张无界面的壁纸。</p>
    <button class="option" id="wide">电脑横屏　3840 × 2160</button>
    <button class="option" id="tall">手机竖屏　2160 × 3840</button>`)
  for(const key of ['wide','tall'])$(key).onclick=async()=>{
    const size=key==='wide'?[3840,2160]:[2160,3840]
    $('wide').disabled=$('tall').disabled=true
    $(key).textContent='正在绘制…'
    try{
      const data=await world.capture(...size)
      const link=document.createElement('a')
      link.href=URL.createObjectURL(data)
      link.download='画境-'+work().name+'-'+styles[material]+'-'+key+'.jpg'
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),60000)
      modal.close();notify('已生成壁纸')
    }catch(error){console.error(error);modal.close();notify('当前设备无法绘制 4K 画面')}
  }
}
let keyboardFocus=false
addEventListener('pointerdown',()=>keyboardFocus=false,true)
addEventListener('keydown',e=>{
  if(e.key==='Tab')keyboardFocus=true
  if(e.altKey||e.metaKey||e.ctrlKey||modal.open)return
  const key=e.key.toLowerCase()
  if(loading)return
  if(walking&&key==='h'){notify('');app.classList.toggle('quiet');return}
  if(app.inert){if(key==='escape')document.querySelector('.inspection button:last-child').click();return}
  if(key==='enter'&&keyboardFocus&&e.target.closest?.('button'))return
  if(e.repeat&&!walking)return
  const globalKeys={m:'sound',f:'fullscreen','?':'guide'}
  const keys=walking?{escape:'leave',r:'auto',v:'style',e:'capture','0':'resetView'}:
    {enter:'enter',arrowleft:'prev',arrowright:'next',i:'details'}
  const id=globalKeys[key]||keys[key]
  if(id){e.preventDefault();if(!e.repeat)$(id).click()}
})
document.addEventListener('visibilitychange',()=>{
  if(walking)world.pause(document.hidden||modal.open)
  if(sound)audio.setEnabled(!document.hidden)
})
