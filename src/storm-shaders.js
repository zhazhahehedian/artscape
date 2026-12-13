import { noise } from './shaders.js'

const weather=/* glsl */`
uniform float time, flash, focus;
${noise}
float clouds(vec2 p){
 float f=0.;
 mat2 warp=mat2(1.69,-1.16,1.16,1.69);
 f+=.52*noise2(p);p=warp*p+.41;
 f+=.27*noise2(p);p=warp*p+.32;
 f+=.135*noise2(p);p=warp*p+.26;
 f+=.067*noise2(p);p=warp*p;
 f+=.034*noise2(p);
 return f;
}
vec3 sun=normalize(vec3(-.56,.53,-1.));
`
export const heavens=/* glsl */`
${weather}
varying vec3 direction;
void main(){
 vec3 d=normalize(direction);
 float dist=length(d-sun);
 vec2 q=d.xz/(abs(d.y)+.28);
 vec2 p=q*1.24+time*vec2(.026,.01);
 float cloud=clouds(p+clouds(.78*p+1.58)*.74);
 float body=clouds(p*1.76-.36+cloud*.36);
 float blaze=exp(-dist*3.1);
 float wisps=clouds(p*4.4-.06*time+cloud);
 float opening=smoothstep(.50,.94,blaze*.79+(1.-cloud)*.85-body*.27+.32*(wisps-.48));
 vec3 sky=mix(vec3(.032,.054,.081),vec3(.39,.405,.40),.1+.87*(1.-cloud));
 sky*=.24+.89*body;
 sky+=.24*(wisps-.55)*(.54+blaze);
 sky+=vec3(.135,.076,.026)*smoothstep(.41,.73,body)*blaze;
 sky+=vec3(.46,.28,.12)*blaze*(.56+body);
 sky=mix(sky,vec3(1.,.73,.369),opening);
 sky+=vec3(.32,.265,.128)*smoothstep(.62,1.08,opening+body*.26);
 sky*=.80+.21*wisps;
 float ray=(d.x-sun.x)/max(.032,sun.y-d.y);
 float shafts=exp(-abs(ray-.51)*1.51)*smoothstep(.0,.064,sun.y-d.y)*clamp(.28+body,.0,1.);
 sky+=vec3(.86,.64,.395)*shafts*(.32+.69*noise2(vec2(ray*8.,.025*time))+.23*noise2(vec2(ray*36.,.046*time)));
 sky+=vec3(.21,.15,.071)*exp(-abs(ray-.32)*18.)*smoothstep(.09,.28,sun.y-d.y);
 sky=mix(sky,vec3(.369,.361,.32)+.2*blaze,(1.-smoothstep(-.02,.135,d.y))*.57);
 float channel=d.x-.42+sin(d.y*29.)*.016+.050*(noise2(vec2(d.y*27.,32.))-.5)+.012*(noise2(vec2(d.y*160.,.31))-.5);
 float bolt=(1.-smoothstep(.001,.005,abs(channel)))*smoothstep(.05,.22,d.y)*(1.-smoothstep(.35,.65,d.y));
 sky+=flash*(vec3(.51,.65,.75)*(.18+.9*body)+bolt*vec3(.85,.93,1.));
 gl_FragColor=vec4(sky*(1.-focus*.93),1.);
}`

export const swellVert=/* glsl */`
uniform float time;
varying vec3 sea,normalWave;
varying float crest;
void swell(inout vec3 surface,inout vec2 slope,inout float foam,vec2 direction,float amplitude,float k,float speed,float phase){
 float a=dot(position.xz,direction)*k-time*speed+phase;
 float s=sin(a),c=cos(a);
 surface.y+=amplitude*(s+.14*s*s);
 surface.xz+=direction*amplitude*c*.31;
 slope+=direction*(amplitude*k*c*(1.+.28*s));
 foam+=amplitude*k*s;
}
void main(){
 sea=position;vec2 grad=vec2(0.);crest=0.;
 swell(sea,grad,crest,vec2(.88,.475),.87,.423,1.02,3.02);
 swell(sea,grad,crest,vec2(-.31,.951),.43,.76,1.49,1.78);
 swell(sea,grad,crest,vec2(.97,-.242),.21,1.63,1.97,3.6);
 swell(sea,grad,crest,vec2(-.44,.89),.081,3.86,2.69,.74);
 normalWave=normalize(vec3(-grad.x,1.,-grad.y));
 gl_Position=projectionMatrix*viewMatrix*vec4(sea,1.);
}`
export const swellFrag=/* glsl */`
${weather}
uniform vec3 impulse;
varying vec3 sea,normalWave;
varying float crest;
void main(){
 vec3 eye=cameraPosition-sea;
 float dist=length(eye);
 vec2 p=sea.xz+vec2(-.79,-.25)*time;
 float f=clouds(p*vec2(.8,1.92));
 float bristle=noise2(p*vec2(6.,16.)+vec2(f*5.));
 vec3 n=normalize(normalWave+vec3(.42*(f-.5),0.,.23*(bristle-.52)));
 vec3 reflected=reflect(-normalize(eye),n);
 float sunPath=max(.0,dot(reflected,sun));
 float fres=pow(1.-max(0.,dot(n,normalize(eye))),3.);
 vec3 col=mix(vec3(.017,.057,.086),vec3(.084,.246,.248),clamp((n.x+n.y-.46)*.56+f*.45,.0,1.));
 col+=vec3(.209,.22,.24)*fres*(.57+f);
 col*=.76+.33*bristle;
 float wake=length((sea.xz-vec2(-.44,.03))*vec2(.32,1.));
 float edge=exp(-abs(wake-1.55)*2.9);
 float white=smoothstep(1.17,1.63,crest*.77+f*1.16+bristle*.33+edge*.86);
 vec3 foam=mix(vec3(.61,.678,.68),vec3(1.,.86,.61),sunPath);
 col=mix(col,foam,white*(.78+.28*bristle));
 col+=vec3(.75,.51,.29)*(pow(sunPath,19.)+.60*pow(sunPath,87.))*(.53+f);
 col*=.77+.29*bristle;
 col+=flash*(.09+.38*white+.16*fres)*vec3(.68,.82,.91);
 float age=time-impulse.z;
 float r=length(sea.xz-impulse.xy)-age*3.6;
 col+=.55*exp(-1.66*r*r)*max(0.,1.-.48*age);
 col=mix(col,vec3(.292,.291,.273),smoothstep(17.,67.,dist));
 gl_FragColor=vec4(col*(1.-.92*focus),1.);
}`
export const vesselVert=/* glsl */`
uniform float time, focus, lift, glance;
attribute vec3 tint;
attribute float crew, pupil;
varying vec3 localPos,ink;
varying float human;
void main(){
 vec3 p=position;
 if(crew>.5){
    float upper=smoothstep(1.32,2.91,p.y);
    float hero=1.-step(.45,abs(crew-5.));
    float sway=sin(2.6*time+crew*.64);
    p.x+=upper*(1.-hero)*.067*sway;
    p.y+=upper*.023*sin(1.95*time+crew*.27);
    p.z+=upper*.044*sin(time*1.4+crew*.67);
    if(pupil>.5){
      float vertical=hero>.5 ? focus*(-.014+.03*glance-.01*lift) : .005*sin(1.75*time+crew);
      p.y+=vertical;
      p.x+=hero>.5 ? -.004*(1.-glance) : .007*cos(1.21*time+crew);
    }
    if(crew==4.){
      // Look toward the bow as the vessel crests the wave.
      vec2 neck=vec2(-.29,.89);
      float angle=smoothstep(2.37,2.65,p.y)*(.26+.29*sin(.92*time));
      p.xz=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*(p.xz-neck)+neck;
    }
    if(hero>.5){
      float pitch=focus*(.49-.71*lift)*smoothstep(2.33,2.61,p.y);
      vec2 center=vec2(2.53,.71);
      p.yz=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch))*(p.yz-center)+center;
      p.y-=smoothstep(1.2,2.27,p.y)*(.32-.15*lift*focus);
    }
    if(crew<1.5){
      // The bow hand and its entire line move together under tension.
      float strain=sin(time*3.49);
      float weight=smoothstep(1.25,2.78,p.y)*(1.-smoothstep(3.26,6.49,p.y));
      p.y+=.056*weight*strain;
      p.x+=.101*weight*strain;
    }
 }else{
    float cloth=smoothstep(3.25,6.,p.y)*smoothstep(.14,1.55,p.x+.44);
    p.z+=.124*cloth*sin(p.x*1.3-time*3.85+p.y*2.);
 }
 localPos=p;ink=tint;human=crew;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
export const vesselFrag=/* glsl */`
${weather}
varying vec3 localPos,ink;
varying float human;
void main(){
 vec3 p=localPos;
 vec2 uv=p.xy+p.z*vec2(.63,.2);
 float a=noise2(uv*vec2(11.,22.));
 float b=noise2(uv*vec2(47.,95.)+a*2.2);
 float across=length((p.xz-vec2(1.1,.68))*vec2(1.,.91));
 float halo=1.-smoothstep(.34,1.2,across);
 float above=smoothstep(1.09,2.87,p.y);
 vec3 color=ink*(.72+.28*a+.13*b);
 if(human>.5){
   color*=vec3(1.,.982,.92);
   color+=vec3(.038,.023,.006)*above*b;
   color*=.708+.196*above;
   vec3 facing=normalize(cross(dFdx(p),dFdy(p)));
   float edgeLight=smoothstep(.35,.97,dot(facing,normalize(vec3(-.73,.66,.03))));
   color+=vec3(.124,.091,.05)*edgeLight*(.23+.77*b);
   color+=focus*halo*vec3(.19,.135,.084)*edgeLight*above;
   color*=.94+.07*a;
 }else{
   color*=.63+.22*above;
   color+=vec3(.17,.116,.062)*a*smoothstep(3.3,7.2,p.y);
 }
 color*=1.-focus*(1.-halo)*(human>.5 ? .86 : .966);
 color+=vec3(1.,.79,.52)*focus*halo*above*(.011+.086*ink);
 color+=vec3(.31,.37,.5)*flash*(.16+ink);
 gl_FragColor=vec4(color,1.);
}`
export const sprayVert=/* glsl */`
attribute float seed;
uniform vec2 resolution;
uniform float time;
varying float intensity;
void main(){
 float age=fract(time*(.5+seed*.65)+position.x);
 vec3 p=vec3(-4.26+position.y*2.25,.12+age*(1.-age)*(3.+position.z*10.),sign(position.x)*(.82+age*2.*seed));
 p.x+=age*2.35;
 vec4 cam=modelViewMatrix*vec4(p,1.);
 intensity=(1.-age)*(.54+.56*seed)*(.89+.26*cos(time*2.04));
 gl_Position=projectionMatrix*cam;
 gl_PointSize=clamp(.052*resolution.y*(.47+seed)/max(.5,-cam.z),1.,12.);
}`
export const sprayFrag=/* glsl */`
varying float intensity;
void main(){
 float r=length(gl_PointCoord-.5);
 gl_FragColor=vec4(1.,.91,.73,(1.-smoothstep(.19,.51,r))*intensity);
}`
