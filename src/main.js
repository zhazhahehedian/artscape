import { inspectArtwork } from './inspection.js'
import { works } from './catalog.js'
import { setupMusic } from './music.js'
import { animateGallery } from './gallery.js'

const $=id=>document.getElementById(id)
const app=$('app'), gallery=$('slides'), modal=$('modal'), audio=setupMusic(works,notify)
const mobile=matchMedia('(max-aspect-ratio: 4/5)')
const touch=matchMedia('(pointer: coarse)')
const number=n=>String(n).padStart(2,'0')
const buttons=[],images=[]
$('total').textContent=number(works.length)
let index=-1,walking=false,loading=false,world,noticeTimer,material=0
const styles=['厚涂','点彩','柔彩']
const work=()=>works[index]
const url=(w,preview=false)=>'./art/'+(w.file||w.id)+(preview?'-sm':'')+'.webp'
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
  b.innerHTML='<img draggable="false" src="'+url(w,true)+'" alt="">'
  b.onclick=()=>select(i)
  $('picks').append(b)
  buttons.push(b)
  const img=new Image()
  img.alt=w.name
  img.className=w.portrait?'slide portrait':'slide'
  img.draggable=false
  img.style.filter=w.filter||'none'
  images.push(img)
  gallery.append(img)
}
position()
mobile.addEventListener('change',position)
const resetGallery=animateGallery($('dust'),gallery,
  ()=>!walking&&!loading&&!modal.open&&!app.inert&&work(),
  n=>select(index+n),(x,y,force)=>audio.strike(x,y,force))
if(touch.matches)$('dragHint').querySelector('span').textContent='慢划拨动笔触'
function select(i){
  if(loading||walking)return
  i=(i+works.length)%works.length
  if(i===index)return
  resetGallery()
  index=i
  const w=work(),img=images[i]
  if(!img.hasAttribute('src'))img.src=url(w)
  if(i!==0)gallery.dataset.bright='true'
  else delete gallery.dataset.bright
  const show=()=>{
    if(index!==i)return
    images.forEach((image,j)=>image.classList.toggle('show',i===j))
  }
  img.decode().then(show,()=>{
    if(!img.src.endsWith('-sm.webp'))img.src=url(w,true)
    show()
  })
  gallery.style.backgroundImage='url("'+url(w,!w.portrait)+'")'
  $('name').textContent=w.name
  $('name').classList.toggle('long',w.name.length>4)
  $('name').classList.toggle('epic',w.name.length>6)
  app.dataset.active=w.id
  app.classList.toggle('flat',!!w.flat)
  const action=w.flat?'欣赏全画':'走进画中'
  $('enter').querySelector('span').textContent=action
  $('enter').title=action+' (Enter)'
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
function selectFromHash(){
  if(app.inert)document.querySelector('.inspect-tools button:last-child').click()
  if(modal.open)modal.close()
  if(walking)leave()
  select(Math.max(0,works.findIndex(w=>w.id===location.hash.slice(1))))
}
selectFromHash()
addEventListener('hashchange',selectFromHash)
$('prev').onclick=()=>select(index-1)
$('next').onclick=()=>select(index+1)
let wheelTime=-1000
$('gallery').addEventListener('wheel',e=>{
  const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
  if(Math.abs(delta)<20||performance.now()-wheelTime<850||e.ctrlKey)return
  wheelTime=performance.now()
  select(index+Math.sign(delta))
})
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
  resetGallery()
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
  const credit=w.source?'<a href="'+w.source+'" target="_blank" rel="noopener noreferrer">'+w.inspiration+' ↗</a>':w.inspiration
  openPanel(`<small>${w.en}</small><h2 id="dialogTitle">${w.name}</h2>
    <img src="${images[index].src}" alt="${w.name}">
    <p class="meta">${w.artist} · ${w.date} · ${w.style}</p>
    <p>${w.note}</p><p class="source">${w.flat?credit+'<span> · AI 绘制</span>':w.museum+'藏'}</p>
    <button class="option" id="inspect">${w.flat?'欣赏全画':'放大看原作'}</button>`)
  $('inspect').onclick=()=>{modal.close();inspect()}
}
$('guide').onclick=()=>{
  const rows=work().flat?(touch.matches?
    [['切换画作','左右快速轻扫'],['查看完整画面','轻触「欣赏全画」'],['缩放','双指捏合或双击'],['移动画面','放大后拖动'],['保存图片','轻触「保存」']]:
    [['切换画作','← →　或滚轮'],['欣赏全画 / 返回','Enter　/　Esc'],['缩放','双击、滚轮或 + −'],['移动画面','放大后拖动或方向键'],['适应窗口','0']]):
    touch.matches?
    [['切换作品','左右快速轻扫'],['移动','拖动摇杆'],['转动视角','滑动画面'],['放大或缩小','双指捏合'],['漫游与笔触','屏幕下方工具栏']]:
    [['切换画作','← →　或滚轮'],['走进画中 / 返回','Enter　/　Esc'],['向前后左右移动','W　A　S　D'],['环顾四周','按住拖动或方向键'],['调整视野','滚轮'],['自动漫游 / 回到起点','R　/　0'],['切换笔触 / 保存画面','V　/　E'],['隐藏工具栏','H'],['声音 / 全屏','M　/　F']]
  rows.unshift(['拨动笔触',touch.matches?'在画面上慢慢划动':'按住鼠标拖动'],['选曲与音量','点声音旁的箭头'])
  openPanel(`<small>Visitor guide</small><h2 id="dialogTitle">观展指南</h2>
    <p>${work().flat?'两幅奶蛙特别篇以平面画作展出。打开全画后，可以放大看细节，也可以保存无文字的图片。':work().route+' 在画里轻点一下，惊起飞鸟、唤出流萤，或让水面泛起涟漪。'}</p>
    <dl>${rows.map(([a,b])=>'<dt>'+a+'</dt><dd>'+b+'</dd>').join('')}</dl>
    <p class="source">开启声音后，划过画面可拨响琴弦。音乐默认随画切换。两幅奶蛙可以各配一首本地音乐，在声音菜单中选择，文件仅保存在本机浏览器。</p>`)
}
function inspect(){resetGallery();inspectArtwork(app,images[index])}
function tourUI(on){
  $('auto').setAttribute('aria-pressed',on)
  $('auto').querySelector('use').setAttribute('href',on?'#pause':'#tour')
  $('auto').querySelector('span').textContent=on?'暂停漫游':'自动漫游'
}
async function enter(){
  if(walking||loading)return
  if(work().flat){inspect();return}
  resetGallery()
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
    notify(hint,4100)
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
    if(walking&&!modal.open&&$('mixer').hidden)app.classList.add('quiet')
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
  if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||modal.open||e.target.matches?.('input,select'))return
  const key=e.key.toLowerCase()
  if(loading)return
  if(walking&&key==='h'){notify('');app.classList.toggle('quiet');return}
  if(app.inert)return
  if(key==='enter'&&keyboardFocus&&e.target.closest?.('button'))return
  if(e.repeat&&!walking)return
  const globalKeys={f:'fullscreen','?':'guide'}
  const keys=walking?{escape:'leave',r:'auto',v:'style',e:'capture','0':'resetView'}:
    {enter:'enter',arrowleft:'prev',arrowright:'next',i:'details'}
  const id=globalKeys[key]||keys[key]
  if(id){e.preventDefault();if(!e.repeat)$(id).click()}
})
document.addEventListener('visibilitychange',()=>{
  if(walking)world.pause(document.hidden||modal.open)
  if(document.hidden)resetGallery()
})
