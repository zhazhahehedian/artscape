// A soft, reversible displacement field. Store offsets on a coarse mesh in
// CSS pixels and let the GPU interpolate the original brushwork between them.
const vertex=`#version 300 es
layout(location=0) in vec2 pull;
uniform vec2 size;
uniform int stride;
out vec2 uv;
out vec2 shift;
void main(){
  uv=vec2(gl_VertexID%stride,gl_VertexID/stride)/vec2(stride-1,int(round(float(stride-1)*size.y/size.x)));
  gl_Position=vec4(uv.x*2.-1.,1.-uv.y*2.,0.,1.);
  shift=pull/size;
}`
const fragment=`#version 300 es
precision highp float;
uniform sampler2D painting;
uniform vec2 size;
in vec2 uv;
in vec2 shift;
out vec4 color;
void main(){
  float motion=length(shift*size);
  if(motion<.06) discard;
  vec2 edge=min(uv,1.-uv)*size;
  vec2 delta=shift*smoothstep(0.,motion+6.,min(edge.x,edge.y));
  // A grazing highlight catches the two edges of a wet stroke.
  vec2 p=uv-delta;
  float relief=clamp(dot(dFdx(delta*size)+dFdy(delta*size),vec2(.62,.38)),-.7,.7);
  vec3 pigment=texture(painting,p).rgb;
  color=vec4(pigment+vec3(.14,.123,.088)*relief,smoothstep(.06,1.6,motion));
}`

function renderer(canvas){
  const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:false,depth:false})
  if(!gl)return null
  const program=gl.createProgram()
  for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type)
    gl.shaderSource(shader,code)
    gl.compileShader(shader)
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
    gl.deleteProgram(program)
    return null
  }
  gl.useProgram(program)
  const size=gl.getUniformLocation(program,'size'), stride=gl.getUniformLocation(program,'stride')
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  for(const [param,value] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],
    [gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]]){
    gl.texParameteri(gl.TEXTURE_2D,param,value)
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
  return {
    prepare(surface,w,h,n,m){
      const indices=new Uint16Array(n*m*6)
      let i=0
      for(let y=0;y<m;y++)for(let x=0;x<n;x++){
        const a=y*(n+1)+x,b=a+n+1
        indices[i++]=a;indices[i++]=b;indices[i++]=a+1
        indices[i++]=a+1;indices[i++]=b;indices[i++]=b+1
      }
      canvas.width=surface.width;canvas.height=surface.height
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.uniform2f(size,w,h)
      gl.uniform1i(stride,n+1)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,surface)
    },
    draw(field,n,m){
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.bufferData(gl.ARRAY_BUFFER,field,gl.STREAM_DRAW)
      gl.drawElements(gl.TRIANGLES,n*m*6,gl.UNSIGNED_SHORT,0)
    }
  }
}

// Canvas fallback. Read the clean cover once, then resample only the area
// around moving grid points. The original image never accumulates edits.
function software(canvas){
  const ctx=canvas.getContext('2d')
  if(!ctx)return null
  let pixels,frame,width,height,rx,ry
  const smooth=t=>t>=1?1:t*t*(3-2*t)
  return {
    cpu:true,
    prepare(surface,w,h){
      width=canvas.width=surface.width
      height=canvas.height=surface.height
      rx=width/w;ry=height/h
      pixels=surface.getContext('2d').getImageData(0,0,width,height).data
      frame=ctx.createImageData(width,height)
    },
    draw(field,n,m){
      const row=(n+1)*2, out=frame.data
      let left=n,top=m,right=0,bottom=0
      for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
        const k=j*row+2*i
        if(field[k]*field[k]+field[k+1]*field[k+1]<.0036)continue
        left=Math.min(left,i-1);right=Math.max(right,i+1)
        top=Math.min(top,j-1);bottom=Math.max(bottom,j+1)
      }
      ctx.clearRect(0,0,width,height)
      if(right<=left||bottom<=top)return
      const x0=Math.max(0,Math.floor(left*width/n)),x1=Math.min(width,Math.ceil(right*width/n))
      const y0=Math.max(0,Math.floor(top*height/m)),y1=Math.min(height,Math.ceil(bottom*height/m))
      for(let y=y0;y<y1;y++){
        const v=(y+.5)*m/height,j=Math.floor(v),ty=v-j
        const edgeY=Math.min(y+.5,height-y-.5)/ry
        for(let x=x0;x<x1;x++){
          const u=(x+.5)*n/width,i=Math.floor(u),tx=u-i
          const a=j*row+2*i,b=a+row,p=(y*width+x)*4
          const dx=(field[a]*(1-tx)+field[a+2]*tx)*(1-ty)+(field[b]*(1-tx)+field[b+2]*tx)*ty
          const dy=(field[a+1]*(1-tx)+field[a+3]*tx)*(1-ty)+(field[b+1]*(1-tx)+field[b+3]*tx)*ty
          const motion=Math.sqrt(dx*dx+dy*dy)
          if(motion<.06){out[p+3]=0;continue}
          const edge=Math.min(edgeY,Math.min(x+.5,width-x-.5)/rx)
          const taper=smooth(edge/(motion+6))
          const sx=Math.max(0,Math.min(width-1,x-dx*taper*rx))
          const sy=Math.max(0,Math.min(height-1,y-dy*taper*ry))
          const ix=Math.floor(sx),iy=Math.floor(sy),fx=sx-ix,fy=sy-iy
          const q=(iy*width+ix)*4,r=ix<width-1?4:0,t=iy<height-1?4*width:0
          for(let c=0;c<3;c++){
            const k=q+c
            out[p+c]=(pixels[k]*(1-fx)+pixels[k+r]*fx)*(1-fy)
              +(pixels[k+t]*(1-fx)+pixels[k+t+r]*fx)*fy
          }
          out[p+3]=255*smooth((motion-.06)/1.54)
        }
      }
      ctx.putImageData(frame,0,0,x0,y0,x1-x0,y1-y0)
    }
  }
}

// Match object-fit:cover and the snowy wash behind the portrait. Never
// sample gallery controls, and never draw back into the original image.
function cover(img,w,h,cpu){
  const surface=document.createElement('canvas')
  const ratio=Math.min(devicePixelRatio,cpu?1:2,Math.sqrt((cpu?1200000:3000000)/(w*h)))
  surface.width=Math.round(w*ratio);surface.height=Math.round(h*ratio)
  const ctx=surface.getContext('2d')
  ctx.scale(surface.width/w,surface.height/h)
  const iw=img.naturalWidth,ih=img.naturalHeight
  const [x,y]=img.style.objectPosition.split(' ').map(v=>parseFloat(v)/100)
  const left=img.offsetLeft, width=img.offsetWidth, scale=Math.max(width/iw,h/ih)
  if(left>0){
    const bw=Math.max(w*1.22,h*2.4)
    ctx.drawImage(img,0,0,bw,bw*ih/iw)
    const wash=ctx.createLinearGradient(0,0,0,h)
    wash.addColorStop(0,'#6996d72b');wash.addColorStop(.42,'#abc5f185');wash.addColorStop(.77,'#dee9fc')
    ctx.fillStyle=wash;ctx.fillRect(0,0,w,h)
    const mask=ctx.createLinearGradient(left,0,left+width*.18,0)
    mask.addColorStop(0,'transparent');mask.addColorStop(1,'black')
    ctx.globalCompositeOperation='destination-out'
    ctx.fillStyle=mask;ctx.fillRect(left,0,width,h)
    ctx.globalCompositeOperation='destination-over'
  }
  ctx.drawImage(img,left+(width-iw*scale)*x,(h-ih*scale)*y,iw*scale,ih*scale)
  return surface
}

export function createPaint(canvas){
  let backend,source,field,prior,w,h,n,m,last=0,until=0,held=false,dirty=false
  function clear(){
    canvas.hidden=true
    held=dirty=false
    until=0
    field?.fill(0)
  }
  function reset(){
    clear()
    source=null
  }
  function fallback(){
    const cpu=software(canvas)
    if(cpu)return cpu
    // A canvas that already acquired WebGL cannot switch context types.
    const fresh=canvas.cloneNode(false)
    canvas.replaceWith(fresh)
    canvas=fresh
    return software(canvas)
  }
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault()
    reset()
    backend=fallback()
  },{once:true})
  function prepare(img){
    if(!img?.naturalWidth)return false
    if(backend===undefined){
      try{backend=renderer(canvas)}catch{backend=null}
      backend??=fallback()
    }
    if(!backend)return false
    if(img===source)return true
    w=canvas.parentElement.clientWidth;h=canvas.parentElement.clientHeight
    if(!w||!h)return false
    n=Math.max(1,Math.round(190*w/Math.max(w,h)))
    m=Math.max(1,Math.round(n*h/w))
    field=new Float32Array((n+1)*(m+1)*2)
    prior=new Float32Array(field.length)
    backend.prepare(cover(img,w,h,backend.cpu),w,h,n,m)
    canvas.style.filter=img.style.filter
    source=img
    return true
  }
  function stroke(img,x,y,dx,dy,pressed){
    if(!prepare(img))return false
    const radius=Math.max(68,Math.min(230,Math.min(w,h)*.20))*(pressed?1:.77)
    const length=Math.hypot(dx,dy)
    // Backtrace each little push through the previous field. A curved stroke
    // carries the paint already under the brush, without stretching a single
    // column of colour all the way across the painting.
    const steps=Math.max(1,Math.ceil(length/(radius*.15)))
    const sx=dx/steps,sy=dy/steps,step=length/steps
    const gain=pressed?.94:.21
    for(let s=steps-1;s>=0;s--){
      const cx=x-(s+.4)*sx,cy=y-(s+.4)*sy
      const x0=Math.max(0,Math.floor((cx-radius)*n/w))
      const x1=Math.min(n,Math.ceil((cx+radius)*n/w))
      const y0=Math.max(0,Math.floor((cy-radius)*m/h))
      const y1=Math.min(m,Math.ceil((cy+radius)*m/h))
      prior.set(field)
      for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
        const a=(cx-i*w/n)/radius,b=(cy-j*h/m)/radius
        const r2=a*a+b*b
        if(r2>=1)continue
        const weight=gain*(1-r2)**3
        const twist=(sx*b-sy*a)*.85
        const fx=(sx-b*twist)*weight,fy=(sy+a*twist)*weight
        const u=Math.max(0,Math.min(n-.0001,i-fx*n/w))
        const v=Math.max(0,Math.min(m-.0001,j-fy*m/h))
        const ix=Math.floor(u),iy=Math.floor(v),tx=u-ix,ty=v-iy
        const k=(j*(n+1)+i)*2
        const top=(iy*(n+1)+ix)*2,bot=top+(n+1)*2
        const keep=1-step/radius*weight*1.12
        for(let c=0;c<2;c++){
          const lo=prior[top+c]*(1-tx)+prior[top+c+2]*tx
          const hi=prior[bot+c]*(1-tx)+prior[bot+c+2]*tx
          field[k+c]=(c?fy:fx)+keep*(lo*(1-ty)+hi*ty)
        }
      }
    }
    if(canvas.hidden)last=performance.now()
    dirty=true
    if(pressed)held=true
    else if(!held)until=performance.now()+1200
    return true
  }
  function draw(now,pressed){
    if(canvas.hidden&&!dirty)return
    // Hold a stroke still under the pointer, no matter how long the user
    // pauses. The return timer begins on release, not on the last move.
    if(pressed){
      held=true
      if(!dirty)return
    }else if(held){
      held=false
      last=now
      until=now+1650
    }else if(now>until){clear();return}
    if(backend.cpu&&!canvas.hidden&&now-last<30)return
    if(!pressed){
      const fade=Math.exp(-Math.max(0,now-last)/265)
      for(let i=0;i<field.length;i++)field[i]*=fade
    }
    last=now
    backend.draw(field,n,m)
    dirty=false
    canvas.hidden=false
  }
  return {stroke,draw,clear,reset}
}
