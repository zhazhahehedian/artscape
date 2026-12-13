// All brush colours are mixed in the same display space as the scans.
// Intermediate targets are untagged, so no separate tone map is applied.
export const noise = /* glsl */`
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise2(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
    mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
}
`
export const atmosphere = /* glsl */`
uniform vec3 fog;
uniform vec2 visibility;
varying float vDepth;
vec3 mist(vec3 c){
  float fade=smoothstep(visibility.x,visibility.y,vDepth);
  return mix(c,fog,fade*.84);
}
`
export const skyVert = /* glsl */`
varying vec3 direction;
void main(){
 direction=position;
 gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
 gl_Position.z=gl_Position.w;
}`
export const skyFrag = /* glsl */`
uniform sampler2D art;
uniform int index;
uniform float time;
varying vec3 direction;
${noise}
void main(){
  vec3 d=normalize(direction);
  float az=atan(d.x,-d.z), alt=asin(clamp(d.y,-1.,1.));
  // Ping-pong the outer panels around a full turn, leaving the front intact.
  float u=1.-abs(mod(az*.63662+.5,2.)-1.);
  if(index==5){
    vec2 p=d.xz*6.+vec2(0.,time*.012);
    float cloud=noise2(p)*.37+noise2(p*2.)*.25+noise2(p*6.)*.16+noise2(p*12.)*.08;
    vec3 col=mix(vec3(.96,.848,.647),vec3(.62,.67,.58),smoothstep(.0,.92,d.y));
    gl_FragColor=vec4(col+.15*(cloud-.37),1.);
    return;
  }
  float panel=atan(d.y,max(.001,length(d.xz)*cos((u-.5)*1.5708)));
  float v=.78-panel*1.01-.106*smoothstep(.0,.40,panel);
  if(index==0)u=.5+tan((u-.5)*1.5708)*.5;
  vec3 zenith=vec3(.059,.12,.30);
  if(index==1){v=.715-alt*1.09;zenith=vec3(.35,.63,.85);}
  if(index==2){v=.205-alt*.27;zenith=vec3(.27,.48,.38);}
  if(index==3){v=.87-panel*1.36;zenith=vec3(.53,.56,.48);}
  if(index==4){v=.421-alt*.92;zenith=vec3(.35,.57,.69);}
  vec2 uv=vec2(u,1.-v);
  if(index==0){
    vec2 dist=uv-vec2(.495,.674);
    float r=length(dist);
    uv+=vec2(-dist.y,dist.x)*.044*sin(20.*r-time*.28)*(1.-smoothstep(.06,.34,r));
    uv.y+=.0019*sin(34.*uv.x+time*.42+uv.y*21.);
  }else if(index==1){uv.x+=.005*sin(time*.22+uv.y*4.);}
  // Extend the zenith with the upper paint band. On the far side of
  // the horizon sample cloud and foliage so the moon and sun occur once.
  float beyond=smoothstep(.747,.816,abs(az));
  float across=uv.x;
  if(index==0 || index==1 || index==4){
    across=.256+.5*u;
    if(index==4)across=.048+.464*u;
  }
  if(uv.y>1.){
    uv.y=1.-.082*abs(sin((uv.y-1.)*11.));
  }
  uv.y=clamp(uv.y,.004,.997);
  float farY=index==0 ? .154+.846*uv.y : uv.y;
  vec3 rgb=mix(texture2D(art,uv).rgb,texture2D(art,vec2(across,farY)).rgb,beyond);
  if(index==0 && v<.035){
    // The sky above the painting is continuous brush texture. Avoid
    // reflecting the crescent back into the upper corners of wide shots.
    vec2 cap=vec2(.48+.24*d.x,.73+.13*d.z);
    rgb=mix(rgb,texture2D(art,cap).rgb*.76,1.-smoothstep(-.075,.035,v));
  }
  if(index==0){
    rgb=pow(rgb,vec3(1.15,1.07,.92))*vec3(1.11,1.11,1.27);
    rgb+=smoothstep(.61,.95,rgb.r)*vec3(.32,.20,.025)*(.76+.2*sin(time*1.2+u*21.));
  }
  if(index==1)rgb=rgb*vec3(1.02,1.04,1.07);
  if(index==2)rgb*=vec3(.96,1.12,1.09);
  if(index==3)rgb=rgb*vec3(1.16,1.34,1.52)+vec3(.03,.012,.015);
  if(index==4){
    float sun=length((uv-vec2(.608,.695))*vec2(1.28,1.));
    rgb=rgb*vec3(1.04,1.15,1.34)+vec3(.09,.026,.003);
    rgb=mix(rgb,vec3(1.,.29,.065),(1.-beyond)*.95*(1.-smoothstep(.017,.024,sun)));
    rgb+=vec3(.23,.087,.018)*exp(-sun*10.)*(1.-beyond);
  }
  rgb=mix(rgb,zenith,smoothstep(.025,.75,-v));
  if(index==0){
    vec2 starCell=d.xz*90.;
    float sparkle=hash(floor(starCell));
    float dots=1.-smoothstep(.015,.18,length(fract(starCell)-.5));
    rgb+=vec3(.86,.69,.35)*dots*step(.96,sparkle)*smoothstep(.52,.82,d.y);
  }
  gl_FragColor=vec4(rgb,1.);
}`
export const solidVert = /* glsl */`
attribute vec3 tint;
#ifdef RIVER
attribute vec3 motion;
uniform float time;
#endif
varying vec3 vColor;
varying vec3 world;
varying float vDepth;
void main(){
 world=position;vColor=tint;
 #ifdef RIVER
 if(motion.z>0.){
   float upper=smoothstep(.28,1.67,world.y-motion.y);
   world.xz+=upper*vec2(.047*sin(time*1.45+motion.z),.059*cos(time*1.89+motion.z));
 }
 if(motion.x!=0.){
   float phase=time*1.24+motion.x;
   world.y+=.053*sin(phase)-.012*(position.z-motion.x)*cos(phase);
   world.z+=.123*sin(phase*.69);
 }
 #endif
 vec4 p=modelViewMatrix*vec4(world,1.);
 vDepth=-p.z;
 gl_Position=projectionMatrix*p;
}`
export const solidFrag = /* glsl */`
varying vec3 vColor;
varying vec3 world;
uniform sampler2D art;
${atmosphere}
${noise}
void main(){
 vec3 n=normalize(cross(dFdx(world),dFdy(world)));
 vec2 uv=world.xz;
 if(abs(n.y)<.55)uv=vec2(world.x+world.z,world.y);
 float stain=noise2(uv*vec2(4.,11.)+noise2(uv*3.)*2.);
 float fine=noise2(uv*vec2(15.,47.));
 vec3 local=texture2D(art,abs(fract(uv*.077)*2.-1.)).rgb;
 vec3 c=vColor*(.81+.20*stain+.15*fine)+.09*(local-.32);
 gl_FragColor=vec4(mist(c),1.);
}`
export const brushVert = /* glsl */`
attribute vec3 anchor;
attribute vec4 shape;
attribute vec4 pigment;
attribute float phase;
uniform float time;
varying vec2 vUV;
varying vec3 vColor;
varying float vDepth;
varying float rand;
void main(){
 float wind=shape.w;
 vec3 p=anchor;
 float t=time*1.28+p.x*.62+p.z*.52+phase*.2;
 float wave=sin(t)+.35*sin(t*2.4+phase);
 if(wind<0.){
   p+=vec3(sin(t*.57)*.54,.29*cos(t*.67),.27*sin(t*.4));
 }
 vec2 q=position.xy;
 q*=shape.xy;
 float a=shape.z+max(wind,0.)*wave;
 float c=cos(a),s=sin(a);
 q=mat2(c,s,-s,c)*q;
 float planar=pigment.w;
 vec3 right=vec3(viewMatrix[0].x,0.,viewMatrix[2].x);
 p+=mix(right*q.x+vec3(0.,q.y,0.),vec3(q.x,0.,q.y),planar);
 p.x+=max(wind,0.)*wave*.46;
 vec4 cam=viewMatrix*vec4(p,1.);
 vDepth=-cam.z;
 vUV=uv*2.-1.;
 vColor=pigment.rgb;
 if(wind<0.)vColor*=.89+.35*cos(t*1.43);
 rand=phase;
 gl_Position=projectionMatrix*cam;
}`
export const brushFrag = /* glsl */`
varying vec2 vUV;
varying vec3 vColor;
varying float rand;
${atmosphere}
void main(){
 vec2 p=vUV;
 p.x+=.21*(p.y*p.y-.4)*sin(rand*32.);
 float flute=sin(15.*p.x+rand+p.y*1.2);
 float edge=p.x*p.x+.87*p.y*p.y+flute*.1;
 if(edge>.95)discard;
 float rake=.97+.057*flute+.035*sin(36.*p.x+p.y+rand);
 vec3 paint=vColor*(rake-.085*p.x+.046*p.y)+.036*smoothstep(.59,.78,edge);
 gl_FragColor=vec4(mist(paint),1.);
}`
export const waterVert = /* glsl */`
varying vec3 world;
varying vec4 projected;
void main(){
 world=position;
 projected=projectionMatrix*modelViewMatrix*vec4(world,1.);
 gl_Position=projected;
}`
export const waterFrag = /* glsl */`
uniform sampler2D reflection;
uniform vec3 impulse;
uniform sampler2D art;
uniform int index;
uniform float time;
varying vec3 world;
varying vec4 projected;
${noise}
void main(){
 vec2 uv=projected.xy/projected.w*.5+.5;
 vec2 p=world.xz;
 float dist=distance(cameraPosition,world);
 float falloff=1.-smoothstep(5.,65.,dist);
 float wave=noise2(p*vec2(1.4,8.)+vec2(.12,-.4)*time);
 float crest=noise2(p*vec2(4.8,24.)+vec2(.26,.45)*time);
 float age=time-impulse.z;
 float r=length(p-impulse.xy);
 float ring=sin(16.*r-28.*age)*exp(-2.72*(r-age*1.7)*(r-age*1.7))*max(0.,1.-age*.33);
 wave+=ring*.43;
 vec2 ref=vec2(uv.x,1.-uv.y);
 ref+=vec2(.011,.061)*(wave+.44*crest-.72)*falloff;
 vec3 sheen=texture2D(reflection,ref).rgb;
 vec3 base=vec3(.24,.46,.51);
 if(index==3)base=vec3(.16,.48,.51);
 if(index==4)base=vec3(.29,.52,.64);
 if(index==5)base=vec3(.57,.54,.37);
 vec2 grain=abs(fract(p*vec2(.04,.092)+wave*.009)*2.-1.);
 vec3 paint=texture2D(art,grain).rgb;
 vec3 color=mix(base,sheen,index==5?.46:.79-.26*falloff);
 color+=.23*(paint-.36);
 color+=(wave-.5)*.14+(crest-.5)*.08;
 float speck=smoothstep(.81,.98,wave*.6+crest*.56);
 color+=vec3(.45,.44,.26)*speck*falloff+.26*ring;
 if(index==4){
   float a=atan(world.x-cameraPosition.x,cameraPosition.z-world.z);
   float strip=exp(-abs(a-.17+(wave-.5)*.137)*19.);
   color+=vec3(.71,.18,-.03)*strip*(.2+smoothstep(.35,.68,wave));
 }
 gl_FragColor=vec4(color,1.);
}`
export const finalVert = /* glsl */`
varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
`
export const finalFrag = /* glsl */`
varying vec2 vUv;
uniform sampler2D scene;
uniform vec2 resolution;
uniform int medium;
uniform float focus;
uniform int index;
${noise}
float lum(vec3 col){return dot(col,vec3(.27,.59,.14));}
void main(){
 vec2 px=1./resolution;
 float scale=max(.78,min(resolution.x,resolution.y)/820.);
 vec2 point=vUv*resolution/scale;
 vec2 brush=px*scale;
 vec2 grain=vec2(noise2(point*.204),noise2(point*.193+18.))-.5;
 vec2 fields=vec2(noise2(point*.036),noise2(point*.042-12.))-.5;
 vec2 coord=vUv+brush*(grain*2.85+fields*3.7)*(index==5?.41:index==6?mix(.49,.23,focus):1.);
 vec3 color=texture2D(scene,coord).rgb;
 if(medium==1){
   // Staggered daubs, offset and coloured independently.
   vec2 g=point/5.;
   g.x+=mod(floor(g.y),2.)*.5;
   vec2 c=floor(g);
   vec2 pt=fract(g)-.5;
   vec2 dr=vec2(hash(c),hash(c+7.2))-.5;
   vec2 sampleUV=vUv+(dr-pt)*brush*5.;
   vec3 pig=texture2D(scene,sampleUV).rgb;
   color=mix(color*.74,pig*(.93+.23*hash(c+60.)),1.-smoothstep(.36,.59,length(pt+dr*.16)));
 }else{
   // Estimate the local tangent and lay bristles along the colour contour.
   vec2 x=vec2(brush.x*3.,0.),y=vec2(0.,brush.y*3.);
   float gx=lum(texture2D(scene,coord+x).rgb-texture2D(scene,coord-x).rgb);
   float gy=lum(texture2D(scene,coord+y).rgb-texture2D(scene,coord-y).rgb);
   vec2 tangent=normalize(vec2(-gy,gx)+.13*fields+.0001);
   vec2 stepUv=tangent*brush*(medium==0?1.5:3.1);
   vec3 a=texture2D(scene,coord+stepUv).rgb,b=texture2D(scene,coord-stepUv).rgb;
   vec3 surround=texture2D(scene,coord+stepUv*2.).rgb+texture2D(scene,coord-stepUv*2.).rgb;
   color=mix(color,(a+b+surround)*.25,medium==0?.45:.79);
   if(medium==0){
     float tooth=noise2((point+grain*2.)*vec2(.36,.85));
     float relief=lum(a-b)*.25+dot(vec2(gx,gy),vec2(-.2,.24));
     color+=clamp(relief,-.066,.094)+(tooth-.5)*.059+grain.x*.042;
   }else color=mix(color,vec3(.72,.70,.63),.12);
 }
 if(index==5){
   vec2 t=brush*.95;
   float edge=length(vec2(
     lum(texture2D(scene,coord+vec2(t.x,0.)).rgb-texture2D(scene,coord-vec2(t.x,0.)).rgb),
     lum(texture2D(scene,coord+vec2(0.,t.y)).rgb-texture2D(scene,coord-vec2(0.,t.y)).rgb)
   ));
   color=mix(color,vec3(1.,.83,.56)*(.36+.68*lum(color)),.28);
   color-=min(.14,.43*edge);
 }
 if(index==6&&focus>.0){
   float width=.057+.31*(1.-vUv.y);
   float dx=(vUv.x-.5)*resolution.x/resolution.y;
   float shaft=dx/width;
   float beam=exp(-shaft*shaft)*smoothstep(.08,1.,vUv.y);
   float mote=noise2(vec2(shaft*12.,.4));
   color+=focus*beam*vec3(.85,.64,.35)*(.31+.16*mote);
   color*=1.-focus*.5*smoothstep(.13,.74,length(vUv-.5));
 }
 float vignette=smoothstep(.31,.74,length(vUv-.5));
 color=mix(vec3(lum(color)),color,index==5?.9:index==6?1.09:1.21);
 color=(color-.45)*1.06+.46;
 color*=1.-.18*vignette;
 color+=(hash(point)-.5)*.044;
 gl_FragColor=vec4(color,1.);
}`
