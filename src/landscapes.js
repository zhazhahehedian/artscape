import { buildArchitecture } from './architecture.js'

const {sin,cos,PI,abs,sqrt}=Math
const TAU=PI*2
const nightLeaves=['#0b2331','#133444','#224859','#2c5c6a','#397785','#577f83','#95a767']
const olives=['#1b4147','#245359','#437465','#659567','#8fae60','#c6c85f','#e4d466']
const willow=['#143d37','#21493d','#175c4f','#3a795c','#74a151','#a4b455','#f1da6f']
const blues=['#122c52','#203675','#274984','#396699','#5682aa','#759aa8']
const silks=['#1d5362','#296774','#297e88','#489693','#78b19a','#a2b999','#e5cf8f']
export function landscape(id,pen){
  const {stroke,dot,quad,tri,line}=pen
  let seed=971023
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const pick=a=>a[Math.floor(rand()*a.length)]
  const between=(a,b)=>a+(b-a)*rand()
  const centered=()=>rand()*2-1
  const night=id==='starry',wheat=id==='wheat',pond=id==='pond',jade=id==='jade'
  const leaves=night?nightLeaves:pond?willow:jade?silks:olives
  const bark=night?'#142832':jade?'#594c37':'#423f35'
  const pi=PI
  buildArchitecture(id,pen)

  // Colour variation follows the crown's local normal. The opaque heart is
  // surrounded by individually bending strokes extending past its silhouette.
  function bush(x,y,z,rx,ry,rz,n=200,pal=leaves){
    dot([x,y,z],[rx,ry,rz],pal[1])
    for(let i=0;i<n;i++){
      const a=TAU*rand(),b=centered(),r=sqrt(1-b*b)*between(.76,1.07)
      const h=r*cos(a),d=r*sin(a)
      const shade=Math.min(.999,Math.max(0,.41+b*.29+h*.14+centered()*.29))
      const angle=h*-.81+.48*centered()+.22*sin(d*6)
      stroke(x+h*rx,y+b*ry,z+d*rz,rx*between(.09,.26),ry*between(.21,.55),angle,pal[Math.floor(shade*pal.length)],.031)
    }
  }
  function tree(x,z,h,base=0){
    line([x,base,z],[x-.13,base+h*.71,z+.12],h*.071,bark)
    for(let i=0;i<6;i++){
      const a=i*2.4,b=between(.13,.29)*h
      const pt=[x+cos(a)*b,base+h*between(.56,.85),z+sin(a)*b]
      line([x,base+h*.31,z],pt,h*.036,bark)
      bush(...pt,h*.26,h*.24,h*.24,110)
    }
    bush(x,base+h*.91,z,h*.32,h*.23,h*.25,180)
  }
  function cypress(x,z,h,r){
    const pal=night?['#070f21','#0d1a28','#0b2c33','#163541','#274852','#36656b','#79763d']:
      ['#112d38','#162e39','#17453b','#185948','#286848','#40853c','#99a846']
    const drift=t=>.18*r*sin(7*t+x)+.31*r*sin(3.2*t+x*.2)
    for(let k=0;k<9;k++){
      const t=(k+.5)/10
      const w=(1-t*.82)*r
      dot([x+drift(t),h*t,z],[w,h*.22,w*.85],pal[1])
    }
    for(let i=0;i<1150;i++){
      const t=rand(),a=rand()*TAU,w=r*(1-t**1.55)*between(.6,1.19),nx=cos(a)
      const light=Math.min(.99,.25+nx*.14+rand()*.41)
      stroke(x+drift(t)+w*nx,t*h,z+w*sin(a),r*between(.06,.27)*(1.-t*.7),h*between(.054,.23),.25*sin(14*t+3*x)+.32*nx+.17*centered(),pal[Math.floor(light*pal.length)],.025)
    }
  }
  function mountains(inner,height,pal,spires=false){
    const n=spires?256:164,m=9
    function pos(i,j){
      const a=i*TAU/n,v=j/m
      const h=.63+.13*sin(a*5.0+1.7)+.14*cos(a*12)+.068*sin(25*a)+.046*sin(37*a+1.1)
      const rise=spires?(.31+.83*Math.pow(.5+.5*sin(a*13+3*cos(a*3)),2)):1
      const radius=inner+v*12+3*cos(a*8)+1.4*sin(a*16)
      return [sin(a)*radius,(height*h*rise+.8)*v-.63,cos(a)*radius]
    }
    for(let i=0;i<n;i++){
      for(let j=0;j<m;j++){
        const a=pos(i,j),b=pos(i+1,j),c=pos(i+1,j+1),d=pos(i,j+1)
        const shade=.39+.25*sin(i*.45)+.17*cos(i*.97)+.09*j/m
        const col=pal[Math.max(0,Math.min(pal.length-1,Math.floor(shade*pal.length)))]
        quad(a,b,c,d,col)
        for(let k=0;k<4;k++){
          const u=rand(),v=rand(),t=.993
          const p=a.map((x,l)=>x+(b[l]-x)*u+(d[l]-x)*v)
          stroke(p[0]*t,p[1]+.05,p[2]*t,between(.18,.68),between(.5,1.8),spires?sin(i*.5)*.28:1.3+sin(i*.43)*.3,rand()>.48?pick(pal):col)
        }
      }
    }
  }
  function fields(){
    const soil=night?'#153047':'#bf843b',road=night?'#50607e':'#edbe6b'
    quad([-100,-.05,-100],[100,-.05,-100],[100,-.05,100],[-100,-.05,100],soil)
    const center=z=>night?Math.sin(z*.4)*.45+.2:.95*sin(z*.31)-.35
    const radius=z=>night?1.3+.19*cos(z*.34):.85+.12*sin(z*.44)
    for(let z=-42;z<42;z+=.5){
      const l=t=>[center(t)-radius(t),-.015,t],r=t=>[center(t)+radius(t),-.015,t]
      quad(l(z),l(z+.5),r(z+.5),r(z),road)
    }
    for(let i=0;i<6400;i++){
      const z=between(-32,31),x=center(z)+centered()*radius(z)*1.06
      const palette=night?['#334867','#2c4764','#3a5070','#64789a','#697d8f','#88999c','#505978']:
       ['#e7c075','#cc8a43','#e6b54d','#f7d487','#f5d269','#cfa755']
      stroke(x,.003+rand()*.021,z,between(.057,.23),between(.13,.65),.43*centered()+.47*cos(z*1.8+x*4),pick(palette),0,1)
    }
    const grain=night?['#0e2636','#1a3847','#244958','#2d586c','#155057','#417372','#69897b','#5c8473']:
      ['#b96d22','#c98728','#cc8022','#eaa634','#df9f31','#f8be46','#f6cd53','#fbdb7a','#fae28f']
    for(let i=0;i<(night?26000:47000);i++){
      const z=between(night?-6:-28,24)
      const x=centered()*(rand()>.5?8:28)
      if(abs(x-center(z))<radius(z)*between(.92,1.15))continue
      const f=.22*cos(.8*x+.55*z)+.13*sin(1.73*z+.92*x)
      const h=night?between(.13,.52)+.12*f:between(.66,1.12)+.35*f
      const a=f+.18*centered()+.17
      const col=Math.min(.999,Math.max(0,.47+.9*f+centered()*.39))
      const blade=grain[Math.floor(col*grain.length)]
      stroke(x,h*.42,z,between(.055,.21),h*1.31,a,blade,night?.052:.11)
      if(wheat){
        stroke(x-sin(a)*h*.44,h*.89,z,.05+rand()*.046,h*between(.14,.32),a+.21,rand()<.42?'#ffe48a':blade,.11)
      }
      if(rand()<.028){
        const red=night?pick(['#94b8ef','#ead76b','#85babc']):pick(['#c53918','#e24d1d','#fbf4c4','#5885ba'])
        for(let j=0;j<4;j++)stroke(x+.043*cos(1.57*j),h+.038*sin(1.57*j),z,.074,.115,1.57*j,red,.058)
      }
    }
    if(night){
      mountains(31,8.2,blues)
      for(const [x,z,h,r] of [[-5,3,11,1.57],[-6.9,1.4,7.8,1.33],[7,-3,7,1.23],[8.5,-2.4,5.8,.89],[-3.1,-12,8,.93],[3,21,9,1.4],[-7,18,8,1.1]])cypress(x,z,h,r)
    }else{
      mountains(35,10.3,['#527994','#6988a4','#81a8bd','#8fb3cb','#b0c9d1'])
      for(const v of [[6,1,10,1.44],[7.75,.6,7.2,1.23],[-13,-18,8,1.3],[-10.6,-20,6.7,1],[15,18,9,1.55]])cypress(...v)
      tree(-5,-4,4.7);tree(-7,-6.5,4.2);tree(-11,7,5.1)
    }
    for(let j=0;j<45;j++){
      const a=j*TAU/45,r=between(21,29)
      if(j%5===0)tree(cos(a)*r,sin(a)*r,between(3.5,7.5))
      else bush(cos(a)*r,1,sin(a)*r,3.5,between(1.7,4),3,170)
    }
    for(let i=0;i<34;i++){
      const x=between(3.1,19)*(i%2?1:-1),z=between(-4,19)
      if(wheat&&abs(x)<10)continue
      bush(x,.47,z,between(.97,2.2),between(.81,1.94),1.34,180)
    }
    if(night){
      for(let i=0;i<250;i++){
        const size=between(.012,.051)
        stroke(centered()*13,between(.45,5),between(-19,21),size,size*1.3,.23,'#ffe586',-1)
      }
    }
  }
  function lilyGarden(){
    for(const side of [-1,1]){
      for(let j=0;j<20;j++){
        const x=side*between(7.9,12.6),z=-23+j*2.4
        dot([x,-.26,z],[3.7,1.3,3.5],'#345c3e')
        bush(x,.85,z,3.2,between(1.4,2.5),2.8,170)
        tree(x,z,between(5.4,10))
        if(j%3===0){
          for(let k=0;k<51;k++){
            const dx=x+centered()*3.7,dz=z+centered()*3.6
            const min=between(.87,5.3)
            for(let b=min;b<7.2;b+=.24){
              stroke(dx+.24*sin(b*1.24+dz),b,dz+.28*cos(b+dx),.15,.61,.16*sin(b*2.3),pick(willow),.08)
            }
          }
        }
      }
    }
    for(let i=-6;i<=6;i++){
      const z=-23+centered()*1.35
      tree(i*2,z,between(6,11));bush(i*2,1.3,z,2.5,2.7,3)
      tree(i*2,22,between(5,10))
    }
    const pads=['#315f57','#649269','#93ba78','#a1b066','#669886','#799774','#447955']
    for(let i=0;i<200;i++){
      const cx=between(1,6.8)*pick([-1,1]),cz=between(-20,21)
      for(let j=0;j<10;j++){
        const x=cx+centered()*1.1,z=cz+centered()*.84,w=between(.16,.66),y=between(.026,.059)
        if(abs(x)<.79||abs(z+2)<1.3)continue
        const tone=pick(pads)
        stroke(x,y,z,w,w*.81,rand()*TAU,tone,0,1)
        stroke(x+.1*w,y+.004,z-.2*w,.074,w*.51,.88,'#a9c58b',0,1)
        if(rand()<.108){
          const pink=rand()<.71
          const petals=pink?['#d75786','#eb7596','#f4a0b2','#ffccd4']:['#ffcf90','#ffe9ab','#fff7e0','#fff4ec']
          for(let n=0;n<15;n++){
            const a=n*2.4,d=1-n/20
            stroke(x+.108*d*cos(a),y+.094-.013*d,z+.104*d*sin(a),.081,.082+.115*d,-cos(a)*d*1.42,petals[Math.floor(n/4)])
          }
          stroke(x,y+.14,z,.057,.074,.2,'#f7b636')
        }
      }
    }
  }
  function karst(){
    mountains(29,21,silks,true)
    for(let j=0;j<26;j++){
      const t=j*TAU/26,r=between(15,25),x=r*sin(t),z=r*cos(t)
      if(abs(x)<6)continue
      const h=between(3,10)
      dot([x,-1,z],[6,h,5],pick(silks.slice(1,4)))
      for(let k=0;k<430;k++){
        const a=rand()*TAU,v=rand(),rad=sqrt(1-v*v),b=rad*sin(a)
        stroke(x+5.8*b,-.72+h*v,z+4.8*rad*cos(a),between(.2,1.1),between(.65,2.3),b*.56,pick(silks))
      }
      tree(x-1,z,3.1,h*.74-1)
      tree(x-2,z+.3,2.3,h*.71-1)
    }
    for(let i=0;i<29;i++){
      const a=rand()*TAU,r=between(2.1,4.3)
      dot([6+r*sin(a),-.22,-4+r*cos(a)],[1,between(.3,1.2),.91],pick(silks))
    }
    tree(9.8,-6,6.3)
    tree(10.7,-3.2,4)
    tree(4,-7.4,3.7)
    for(let i=0;i<14;i++){
      const x=between(-9,-5.7),z=between(-14,-7)
      dot([x,-.36,z],[1.5,1.5,2],pick(silks))
      if(i%3===0)tree(x,z,between(2.6,4.9),.4)
    }
  }
  if(night||wheat)fields()
  else{
    if(pond)lilyGarden()
    if(jade)karst()
    const tones=pond?['#add18e','#d8d89b','#92acc4','#8bb9ac','#6d87a4']:
      jade?['#8fbcaa','#e6ce95','#aba66b','#417a7e']:['#72a7b8','#92adb6','#b1c1ba','#eea975','#ff9a53']
    for(let i=0;i<4800;i++){
      const x=centered()*(pond?8:36),z=between(-44,29)
      stroke(x,between(.008,.025),z,between(.019,.093),between(.08,.81),pi*.5+.13*centered(),pick(tones),0,1)
    }
    if(id==='dawn'){
      for(const [x,y,z] of [[-30.5,10,-56],[23,8.5,-56],[34,10.6,-56]]){
        for(let j=0;j<320;j++){
          const v=rand()
          stroke(x+v*13+centered()*v*2,y+v*5+centered()*v*1.8,z+centered(),.23+v,between(.7,2.4),1.23,pick(['#77888b','#81989a','#91a0a2','#a7aca7']),.09)
        }
      }
    }
  }
  pen.finish()
}
