import * as T from 'three'
import { skyVert } from './shaders.js'
import { painter } from './painter.js'
import { buildVessel } from './vessel.js'
import { mariners } from './mariners.js'
import * as S from './storm-shaders.js'

const {cos,sin,abs,min,max,atan2,hypot}=Math
const ease=x=>{const u=min(1,max(0,x));return u*u*(3-2*u)}
// The wave phases also drive the hull, sampling the water at the keel
// and at the four sides. Damped turning simulates the boat's inertia.
function swell(x,z,t){
  const wave=(a,b,k,s,p,h)=>{
    const v=sin((a*x+b*z)*k-s*t+p)
    return h*(v+.14*v*v)
  }
  return wave(.88,.475,.423,1.02,3.02,.87)+wave(-.31,.951,.76,1.49,1.78,.43)
    +wave(.97,-.242,1.63,1.97,3.6,.21)
}

// 2.3 seconds between keys. Each contains a camera, its point of interest,
// a lens angle, and how tightly the shot is locked to the moving deck.
export const film=[
  [1.8,4.75,14.45,-.62,3.89,0,47,0],
  [4.85,5.23,17.1,-.28,3.31,0,49,0],
  [7.11,4.27,9.3,-.52,2.74,0,52,.1],
  [1.76,2.98,10.58,-.74,3.11,0,51,.05],
  [-3.68,3.36,4.44,-3.02,2.605,.37,46,.84],
  [-3.21,3.2,2.38,-3.518,2.935,.3,41,1],
  [1.14,2.52,4.56,1.1,2.165,.68,42,1],
  [1.145,2.8,3.98,1.1,2.424,.68,40,1],
  [1.12,2.88,4.02,1.1,2.414,.68,40,1],
  [5.9,7.1,23.25,-1.22,2.69,0,54,0],
  [4.3,3.34,14.28,-.39,3.31,0,48,0],
  [1.9,4.4,13.27,-.62,3.83,0,47,0],
  [1.8,4.75,14.45,-.62,3.89,0,47,0]
]
export function storm(scene,uniforms){
  const mesh=(geometry,vertexShader,fragmentShader)=>{
    const object=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:T.DoubleSide}))
    object.frustumCulled=false
    scene.add(object)
    return object
  }
  const sky=mesh(new T.SphereGeometry(166,48,28),skyVert,S.heavens)
  sky.material.depthWrite=false;sky.renderOrder=-20
  // Dense geometry around the hull, gradually sparser toward the horizon.
  const surface=new T.PlaneGeometry(2,2,360,360).rotateX(-Math.PI*.5)
  const coords=surface.attributes.position
  const stretch=x=>22*x+95*x**5
  for(let i=0;i<coords.count;i++)coords.setXYZ(i,stretch(coords.getX(i)),0,stretch(coords.getZ(i)))
  mesh(surface,S.swellVert,S.swellFrag)

  const ship=new T.Group()
  scene.add(ship)
  const pen=painter(ship,uniforms)
  buildVessel(pen)
  const deck=pen.vertexCount()
  const {ends,pupils}=mariners(pen)
  const body=pen.finish()
  const cast=new Uint8Array(pen.vertexCount())
  ends.forEach((end,i)=>cast.fill(i+1,i===0?deck:ends[i-1],end))
  body.geometry.setAttribute('crew',new T.BufferAttribute(cast,1))
  const eyes=new Uint8Array(cast.length)
  for(const [from,to] of pupils)eyes.fill(1,from,to)
  body.geometry.setAttribute('pupil',new T.BufferAttribute(eyes,1))
  uniforms.lift={value:0}
  uniforms.glance={value:0}
  body.material.vertexShader=S.vesselVert
  body.material.fragmentShader=S.vesselFrag

  const droplets=new T.BufferGeometry(),pos=[],seed=[]
  for(let j=0;j<2650;j++){
    pos.push(Math.random()*2-1,Math.random()-.5,Math.random()**2)
    seed.push(Math.random())
  }
  droplets.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  droplets.setAttribute('seed',new T.Float32BufferAttribute(seed,1))
  const spray=new T.Points(droplets,new T.ShaderMaterial({
    uniforms,vertexShader:S.sprayVert,fragmentShader:S.sprayFrag,
    depthWrite:false,transparent:true
  }))
  spray.frustumCulled=false
  ship.add(spray)
  const from=new T.Vector3(),aim=new T.Vector3(),temp=new T.Vector3()
  let strike=-5
  function update(time,route,auto,still){
    const t=still?0:time
    const height=swell(0,0,t)
    const tilt=atan2(swell(3.4,0,t)-swell(-3.4,0,t),6.8)
    const roll=atan2(swell(0,-1.6,t)-swell(0,1.6,t),3.2)
    ship.position.y=.58*height+.12
    ship.rotation.set(roll*.49,-.31+.13*sin(t*.47),tilt*.89-.09,'YXZ')
    ship.updateMatrixWorld()
    const sec=route*27.6
    uniforms.focus.value=auto?ease((sec-12.45)/1.33)*ease((19.28-sec)/1.19):0
    // A glance toward the light precedes the captain's head by half a beat.
    uniforms.glance.value=auto?ease((sec-13.72)/.62):0
    uniforms.lift.value=auto?ease((sec-14.24)/1.81):0
    const lightning=still?0:max(0,1-(time-strike)*2.25)
    const clearing=auto&&!still ? .36*ease((sec-17.87)/.51)*ease((19.16-sec)/.78):0
    uniforms.flash.value=max(lightning*lightning,clearing)
    spray.visible=!still
  }
  function frame(row,portrait){
    const [x,y,z,tx,ty,tz,angle,lock]=row
    const r=min(1,max(0,lock))
    const mult=portrait?1.42-.22*r:1
    from.set(x,y,z*mult)
    aim.set(tx,ty,tz)
    from.lerp(temp.copy(from).applyMatrix4(ship.matrixWorld),r)
    aim.lerp(temp.copy(aim).applyMatrix4(ship.matrixWorld),r)
    const dx=aim.x-from.x,dy=aim.y-from.y,dz=aim.z-from.z
    return [from.x,from.y,from.z,atan2(dx,-dz),atan2(dy,hypot(dx,dz)),angle+(portrait?13:0)]
  }
  function height(x,z,elapsed){
    if(abs(x)<5.24&&abs(z)<1.88)return max(3.1,ship.position.y+2.56+ship.rotation.z*x)
    return max(1.9,2.56+.43*swell(x,z,elapsed))
  }
  return {update,frame,height,flash:t=>{strike=t}}
}
