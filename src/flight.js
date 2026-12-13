import * as T from 'three'

// A small articulated flock takes off from the clicked patch of field or water.
// Each wing has a hinged inner section and a lagged outer primary.
export function flight(scene,id){
  const fireflies=id==='starry'||id==='pond'
  const light=id==='jade'||id==='dawn'
  const geometry=new T.BufferGeometry()
  const verts=[],seeds=[]
  for(let i=0;i<(fireflies?96:11);i++){
    const vertex=(...v)=>{verts.push(...v);seeds.push(i+.5)}
    if(fireflies){
      vertex(-.7,-.7,0);vertex(.7,-.7,0);vertex(0,1,0)
      vertex(-.7,.7,0);vertex(.7,.7,0);vertex(0,-1,0)
      continue
    }
    for(const sign of [-1,1]){
      const shoulder=[.04*sign,0,-.026],root=[.04*sign,0,.11]
      const elbow=[.32*sign,.03,-.108],wrist=[.34*sign,.03,.048]
      const tip=[.68*sign,0,.138]
      vertex(...shoulder);vertex(...root);vertex(...elbow)
      vertex(...root);vertex(...elbow);vertex(...wrist)
      vertex(...elbow);vertex(...wrist);vertex(...tip)
      vertex(.048*sign,0,0);vertex(0,-.03,-.27);vertex(-.095*sign,.04,.29)
    }
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geometry.setAttribute('seed',new T.Float32BufferAttribute(seeds,1))
  const uniforms={
    pos:{value:new T.Vector3()},heading:{value:0},age:{value:20},
    fireflies:{value:fireflies},
    pigment:{value:fireflies?new T.Vector3(1,.91,.48):light?new T.Vector3(1,.95,.79):new T.Vector3(.08,.11,.17)}
  }
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      attribute float seed;
      uniform vec3 pos;
      uniform float heading,age;
      uniform bool fireflies;
      varying float visibility;
      void main(){
        float phi=seed*2.4;
        float offset=fract(seed*.618);
        float t=age-offset*.42;
        vec3 p=position;
        vec3 drift;
        visibility=smoothstep(0.,.18,t);
        if(fireflies){
          float a=t*.42+phi;
          visibility*=(1.-smoothstep(1.,4.,t))*(.76+.24*sin(5.*t+phi));
          drift=vec3(cos(a),.42+.64*offset,sin(a))*(.64+offset)*(1.-exp(-t*2.1));
          drift.y+=.4*t+.18*sin(3.*t+phi);
          drift.x+=sin(t+phi)*.3;
          p=vec3(viewMatrix[0].x,0.,viewMatrix[2].x)*p.x+vec3(0.,p.y,0.);
          p*=.041+.049*offset;
        }else{
          visibility*=1.-smoothstep(5.,8.,t);
          float a=heading+.55*sin(phi)+.42*sin(.48*t);
          float beat=14.*t+phi+sin(t*4.)*.9;
          float span=abs(p.x);
          float lift=sin(beat)*min(span,.32)+sin(beat-.94)*max(0.,span-.32);
          p.y+=lift*(.93-.51*smoothstep(.2,3.,t));
          p.x*=1.-.35*abs(cos(beat));
          p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz*(.9+.42*offset);
          drift=vec3(sin(a),0.,-cos(a))*(1.+t*(2.7+offset*1.2));
          drift.y=.43+1.48*t+.49*sin(phi+t)-.072*t*t;
          drift.x+=cos(phi);drift.z+=sin(phi);
        }
        gl_Position=projectionMatrix*viewMatrix*vec4(pos+drift+p,1.);
      }`,
    fragmentShader:`
      varying float visibility;
      uniform vec3 pigment;
      void main(){gl_FragColor=vec4(pigment,visibility);}`
  })
  const mesh=new T.Mesh(geometry,material)
  mesh.frustumCulled=false
  mesh.visible=false
  scene.add(mesh)
  return {
    release(p,yaw){uniforms.pos.value.copy(p);uniforms.heading.value=yaw;uniforms.age.value=0;mesh.visible=true},
    tick(dt){uniforms.age.value+=dt;if(uniforms.age.value>9)mesh.visible=false},
    clear(){mesh.visible=false}
  }
}
