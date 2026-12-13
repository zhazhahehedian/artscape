import * as T from 'three'
import { solidVert,solidFrag,brushVert,brushFrag } from './shaders.js'

const pigments=new Map()
export function rgb(hex){
  if(Array.isArray(hex))return hex
  if(!pigments.has(hex)){
    const col=parseInt(hex.slice(1),16)
    pigments.set(hex,[(col>>16)/255,((col>>8)&255)/255,(col&255)/255])
  }
  return pigments.get(hex)
}
const add=(a,b)=>a.map((x,i)=>x+b[i])
const mul=(v,s)=>v.map(x=>x*s)
function cross([x,y,z],[a,b,c]){
  return [y*c-z*b,z*a-x*c,x*b-y*a]
}
const unit=v=>mul(v,1/(Math.hypot(...v)||1))

// A single batch of solid surfaces and a single instanced batch of paint.
// The two use the same palette and fog, with no per-object material changes.
export function painter(scene,uniforms){
  const xyz=[],tints=[],anchors=[],shapes=[],colors=[],phases=[]
  const egg=new T.IcosahedronGeometry(1,0)
  const vertices=egg.attributes.position.array
  function tri(a,b,c,col){
    const tone=rgb(col)
    xyz.push(...a,...b,...c)
    tints.push(...tone,...tone,...tone)
  }
  function quad(a,b,c,d,col){
    tri(a,b,c,col);tri(a,c,d,col)
  }
  // Smooth pigment gradients on continuous surfaces, in the same draw call.
  function shadedQuad(a,b,c,d){
    for(const v of [a,b,c,a,c,d]){
      xyz.push(...v.p)
      tints.push(...v.tone)
    }
  }
  function dot(p,r,col){
    for(let i=0;i<vertices.length;i+=3){
      for(let j=0;j<3;j++)xyz.push(p[j]+r[j]*vertices[i+j])
      tints.push(...rgb(col))
    }
  }
  function line(a,b,diameter,col){
    const v=unit(add(b,mul(a,-1)))
    const x=mul(unit(cross(v,Math.abs(v[1])>.94?[1,0,0]:[0,1,0])),diameter*.5)
    const y=cross(v,x)
    const axes=[x,y,mul(x,-1),mul(y,-1),x]
    for(let i=0;i<4;i++){
      const m=axes[i],n=axes[i+1]
      quad(add(a,m),add(a,n),add(b,n),add(b,m),col)
    }
    quad(add(a,x),add(a,y),add(a,axes[2]),add(a,axes[3]),col)
    quad(add(b,x),add(b,y),add(b,axes[2]),add(b,axes[3]),col)
  }
  function stroke(x,y,z,width,length,angle,col,wind=0,flat=0){
    anchors.push(x,y,z)
    shapes.push(width,length,angle,wind)
    colors.push(...rgb(col),flat)
    phases.push((anchors.length*1.381966)%6.28318)
  }
  function batch(geometry,vertexShader,fragmentShader){
    const mesh=new T.Mesh(geometry,new T.ShaderMaterial({
      uniforms,vertexShader,fragmentShader,side:T.DoubleSide
    }))
    mesh.frustumCulled=false
    scene.add(mesh)
    return mesh
  }
  function finish(){
    const solids=new T.BufferGeometry()
    solids.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    solids.setAttribute('tint',new T.Float32BufferAttribute(tints,3))
    const body=batch(solids,solidVert,solidFrag)
    egg.dispose()
    if(!anchors.length)return body
    const geo=new T.InstancedBufferGeometry(),plane=new T.PlaneGeometry()
    geo.index=plane.index
    geo.attributes=plane.attributes
    for(const [name,data,size] of [['anchor',anchors,3],['shape',shapes,4],['pigment',colors,4],['phase',phases,1]]){
      geo.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(data),size))
    }
    geo.instanceCount=anchors.length/3
    batch(geo,brushVert,brushFrag)
    return body
  }
  return {tri,quad,shadedQuad,line,dot,stroke,finish,vertexCount:()=>xyz.length/3}
}
