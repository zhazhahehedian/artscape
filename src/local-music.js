// Each painting keeps a File, never a temporary blob URL or a path to the
// user's filesystem. Read and write failures still allow session playback.
let db
function library(){
  if(!db)db=new Promise((resolve,reject)=>{
    const open=indexedDB.open('artscape-music',1)
    open.onupgradeneeded=()=>open.result.createObjectStore('songs')
    open.onerror=()=>reject(open.error)
    open.onblocked=()=>reject(new Error('Storage unavailable'))
    open.onsuccess=()=>resolve(open.result)
  })
  return db
}
async function record(id,file){
  const conn=await library()
  return new Promise((resolve,reject)=>{
    const read=file===undefined
    const tx=conn.transaction('songs',read?'readonly':'readwrite')
    const store=tx.objectStore('songs')
    const req=read?store.get(id):file?store.put(file,id):store.delete(id)
    tx.oncomplete=()=>resolve(req.result)
    tx.onabort=()=>reject(tx.error)
  })
}
function release(song){
  song.pause()
  URL.revokeObjectURL(song.src)
  song.removeAttribute('src')
  song.load()
}
function decode(file){
  return new Promise((resolve,reject)=>{
    const song=new Audio()
    const timeout=setTimeout(()=>finish(false),15000)
    function finish(ok){
      clearTimeout(timeout)
      song.oncanplay=song.onerror=null
      if(ok)resolve(song)
      else{release(song);reject(new Error('Unreadable audio'))}
    }
    song.oncanplay=()=>finish(true)
    song.onerror=()=>finish(false)
    song.preload='auto'
    song.loop=true
    song.src=URL.createObjectURL(file)
  })
}

export function localMusic(change){
  const $=id=>document.getElementById(id)
  const picker=$('musicFile'),restore=$('restoreMusic')
  const slots=new Map()
  let active
  function render(){
    const slot=slots.get(active)
    $('localMusic').hidden=!slot
    if(!slot)return
    $('localFor').textContent='仅用于《'+slot.name+'》'
    $('pickText').textContent=slot.song?'更换音乐':'用本地音乐'
    restore.hidden=!slot.song&&!slot.unreadable
    picker.disabled=restore.disabled=slot.busy
    $('localNote').textContent=slot.message||(slot.temporary?'浏览器无法保存，音乐仅本次有效。':'文件仅保存在此浏览器，不会上传。')
  }
  async function set(id,file,initial=false){
    const slot=slots.get(id)
    if(slot.busy)return
    slot.busy=true
    slot.message=initial?'正在读取…':file?'正在检查音频…':'正在恢复原声…'
    render()
    try{
      if(initial){
        try{file=await record(id)}
        catch{slot.temporary=true;return}
        if(!file)return
      }
      const song=file?await decode(file):null
      const old=slot.song
      if(old)setTimeout(()=>release(old),4000)
      slot.song=song
      slot.title=file?.name
      slot.unreadable=false
      slot.message=''
      if(active===id)change(!initial,!!song)
      if(!initial){
        try{
          await record(id,file)
          slot.temporary=false
        }catch{
          slot.temporary=true
          if(!file)slot.message='已恢复原声，但浏览器未能清除本地记录。'
        }
      }
    }catch{
      slot.unreadable=initial
      slot.message=initial?'已保存的音乐无法读取，请重新选择。':'无法播放这个文件，请换一首 MP3 或 WAV。'
    }finally{
      slot.busy=false
      if(initial&&!slot.song&&!slot.unreadable)slot.message=''
      render()
    }
  }
  picker.onchange=()=>{
    const file=picker.files[0]
    picker.value=''
    if(file)set(active,file)
  }
  restore.onclick=()=>set(active,null)
  return {
    show(work){
      active=work.id
      if(work.flat&&!slots.has(active)){
        slots.set(active,{name:work.name})
        set(active,undefined,true)
      }
      render()
    },
    get(){return slots.get(active)},
    error(song){
      const slot=slots.get(active)
      if(slot?.song===song){
        slot.message='浏览器未能开始播放。请点声音按钮重试，或更换音乐。'
        render()
      }
    }
  }
}
