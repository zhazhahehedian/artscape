import { Soundscape } from './audio.js'
import { localMusic } from './local-music.js'

const tracks={
  starry:['圣雷米的晚钟','夜虫 · 远钟 · 玻璃琴'],
  wheat:['风起麦浪','云雀 · 麦浪 · 拨弦'],
  pond:['睡莲微雨','水滴 · 清澈琴音'],
  jade:['青山入云','古琴 · 洞箫 · 山谷回声'],
  dawn:['雾港晨光','海鸥 · 雾号 · 潮声'],
  qingming:['汴河春市','拨弦 · 木橹 · 市井人声'],
  galilee:['风浪中的圣咏','海浪 · 鼓声 · 合唱'],
  snow:['雪夜独行','风雪 · 低弦 · 孤笛']
}

export function setupMusic(works,notify){
  const audio=new Soundscape()
  const $=id=>document.getElementById(id)
  const sound=$('sound'),toggle=$('mixToggle'),mixer=$('mixer'),list=$('playlist')
  const volume=$('volume'),music=$('music')
  let scene,enabled=false,request=0
  const local=localMusic((manual,hasSong)=>{
    if(manual)list.value=''
    update()
    if(manual&&hasSong&&(!enabled||!+volume.value))play(true)
  })
  audio.onSongError=song=>{
    if(list.value||local.get()?.song!==song)return
    local.error(song)
    play(false)
    notify('无法播放本地音乐，请重试或更换文件')
  }
  for(const w of works)list.add(new Option(tracks[w.id][0]+' · '+w.name,w.id))
  function update(){
    const id=list.value||scene
    const slot=list.value?null:local.get()
    audio.setScene(id,slot?.song||null)
    const [name,description]=slot?.song?[slot.title,'本地音乐 · 循环播放']:tracks[id]
    $('trackName').textContent=name
    $('trackName').title=name
    $('ambience').textContent=description
    $('playState').textContent=enabled?(+volume.value?'播放中':'已静音'):'已暂停'
    $('soundLabel').textContent=enabled&&+volume.value?name:'声音关'
    sound.setAttribute('aria-pressed',enabled&&+volume.value>0)
    sound.title=(enabled&&+volume.value?'暂停':'播放')+'《'+name+'》 (M)'
    sound.setAttribute('aria-label',sound.title)
    toggle.title='选曲与音量 · '+name
  }
  function level(){
    audio.setVolume(volume.valueAsNumber/100)
    $('level').textContent=volume.value+'%'
    volume.style.setProperty('--level',volume.value+'%')
  }
  async function play(value){
    const id=++request
    enabled=value
    if(value&&!+volume.value){volume.value=65;level()}
    let playing=false
    try{playing=await audio.setEnabled(value)}catch{}
    if(id!==request)return
    enabled=playing
    update()
    if(value&&!enabled)notify('声音暂时无法播放，请再次点按声音按钮')
  }
  function panel(open){
    mixer.hidden=!open
    toggle.setAttribute('aria-expanded',open)
  }
  sound.onclick=()=>play(!enabled||!+volume.value)
  toggle.onclick=()=>panel(mixer.hidden)
  volume.oninput=()=>{level();update()}
  list.onchange=()=>{
    update()
    if(!enabled)play(true)
  }
  function dismiss(e){if(!music.contains(e.target))panel(false)}
  document.addEventListener('pointerdown',dismiss,true)
  document.addEventListener('focusin',dismiss)
  addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return
    if(!mixer.hidden&&e.key==='Escape'){
      panel(false);toggle.focus();e.preventDefault()
    }else if(e.key.toLowerCase()==='m'&&!e.repeat&&e.target!==list){
      e.preventDefault();sound.click()
    }else if(e.key==='Enter'&&music.contains(e.target)){
      e.stopImmediatePropagation()
    }
  })
  document.addEventListener('visibilitychange',()=>{
    if(enabled)audio.setEnabled(!document.hidden)
  })
  level()
  return {
    setScene(id){scene=id;local.show(works.find(w=>w.id===id));update()},
    strike:(...args)=>audio.strike(...args),
    chime:()=>audio.chime()
  }
}
